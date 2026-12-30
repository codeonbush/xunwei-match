import { TILE_TYPE_MAP } from './icons.js';
import { sound } from './audio.js';
import {
  TOTAL_TILES,
  computeBlockedSet,
  generateLevel,
  shuffleArray
} from './level.js';

const SAVE_KEY = 'xunwei_match_save_v1';
const RECORD_KEY = 'xunwei_match_record_v1';
const DOCK_CAPACITY = 7;

class XunweiGame {
  constructor() {
    // DOM refs
    this.elBoard = document.getElementById('board-stage');
    this.elLeftStack = document.getElementById('left-stack');
    this.elRightStack = document.getElementById('right-stack');
    this.elLeftCount = document.getElementById('left-count');
    this.elRightCount = document.getElementById('right-count');
    this.elStagingSlots = document.getElementById('staging-slots');
    this.elDockTray = document.getElementById('dock-tray');
    this.elDockTiles = document.getElementById('dock-tiles');
    this.elRemaining = document.getElementById('remaining-label');
    this.elTimer = document.getElementById('timer-label');
    this.elProgressFill = document.getElementById('progress-fill');
    this.elProgressPct = document.getElementById('progress-pct');
    this.elCombo = document.getElementById('combo-banner');
    this.elFx = document.getElementById('fx-layer');
    this.elToast = document.getElementById('toast');

    this.elModalBackdrop = document.getElementById('modal-backdrop');
    this.elModalEmoji = document.getElementById('modal-emoji');
    this.elModalTitle = document.getElementById('modal-title');
    this.elModalBody = document.getElementById('modal-body');
    this.elModalActions = document.getElementById('modal-actions');

    this.btnMoveOut = document.getElementById('prop-moveout');
    this.btnUndo = document.getElementById('prop-undo');
    this.btnShuffle = document.getElementById('prop-shuffle');
    this.elCountMoveOut = document.getElementById('count-moveout');
    this.elCountUndo = document.getElementById('count-undo');
    this.elCountShuffle = document.getElementById('count-shuffle');

    this.btnBgm = document.getElementById('btn-bgm');
    this.btnSound = document.getElementById('btn-sound');
    this.btnHelp = document.getElementById('btn-help');
    this.btnRestart = document.getElementById('btn-restart');

    this.state = null;
    this.tileMap = new Map();

    // Persistent DOM caches (zero full-board rebuilds on click!)
    this.boardEls = new Map();        // tileId -> HTMLElement on main board
    this.boardBlocked = new Map();    // tileId -> boolean
    this.dockEls = new Map();         // tileId -> .dock-item HTMLElement

    this.clearingIds = new Set();
    this.pendingLandIds = new Set();
    this.timerInterval = null;
    this.toastTimer = null;
    this.comboTimer = null;
    this.saveDebounceTimer = null;
    this.comboCount = 0;
    this.lastMatchAt = 0;

    this.bindEvents();
    this.updateAudioIcons();

    if (!this.loadSavedGame()) {
      this.startNewGame();
      this.showWelcomeOnce();
    } else {
      this.rebuildTileMap();
      this.mountFullScene();
      this.startTimer();
      this.showToast('已为你恢复上次的对局进度');
    }
  }

  bindEvents() {
    // Unlock Web Audio & begin cozy BGM on the very first tap anywhere
    const unlockAudio = () => {
      sound.unlockAndStartBgm();
      document.removeEventListener('pointerdown', unlockAudio, true);
    };
    document.addEventListener('pointerdown', unlockAudio, true);

    this.btnMoveOut.addEventListener('click', () => this.useMoveOut());
    this.btnUndo.addEventListener('click', () => this.useUndo());
    this.btnShuffle.addEventListener('click', () => this.useShuffle());

    this.btnBgm.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      const on = sound.toggleBgm();
      this.updateAudioIcons();
      this.showToast(on ? '背景音乐已开启' : '背景音乐已关闭');
    });

    this.btnSound.addEventListener('click', () => {
      sound.unlockAndStartBgm();
      const on = sound.toggleSfx();
      this.updateAudioIcons();
      this.showToast(on ? '按键音效已开启' : '按键音效已关闭');
    });

    this.btnHelp.addEventListener('click', () => this.showHelpModal());

    this.btnRestart.addEventListener('click', () => {
      if (this.state && this.state.status === 'playing' && this.getClearedCount() > 0) {
        this.showConfirmRestartModal();
      } else {
        this.startNewGame();
        this.showToast('已重新发牌，祝你好运！');
      }
    });

    // Pause timer & BGM cleanly when switching to WeChat / locking screen
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.saveGameNow();
        this.stopTimer();
        sound.pauseBgm();
      } else {
        if (this.state && this.state.status === 'playing') {
          this.startTimer();
        }
        sound.resumeBgm();
      }
    });
  }

  updateAudioIcons() {
    this.btnBgm.classList.toggle('muted', !sound.bgmEnabled);
    this.btnSound.textContent = sound.sfxEnabled ? '🔊' : '🔇';
    this.btnSound.classList.toggle('muted', !sound.sfxEnabled);
  }

  rebuildTileMap() {
    this.tileMap.clear();
    if (!this.state) return;
    for (const t of this.state.tiles) {
      this.tileMap.set(t.id, t);
    }
  }

  getTileById(id) {
    return this.tileMap.get(id);
  }

  startNewGame(seed = Date.now()) {
    this.stopTimer();
    this.closeModal();
    this.clearingIds.clear();
    this.pendingLandIds.clear();
    this.comboCount = 0;

    const { seed: actualSeed, tiles } = generateLevel(seed);
    this.state = {
      version: 1,
      seed: actualSeed,
      tiles,
      dock: [],
      props: {
        moveOut: 2,
        undo: 2,
        shuffle: 2
      },
      propsUsed: 0,
      revivesLeft: 1,
      revived: false,
      lastMove: null,
      elapsedSec: 0,
      status: 'playing'
    };

    this.rebuildTileMap();
    this.saveGameNow();
    this.mountFullScene();
    this.startTimer();
  }

  getClearedCount() {
    let n = 0;
    for (const t of this.state.tiles) {
      if (t.removed) n++;
    }
    return n;
  }

  getRemainingCount() {
    return TOTAL_TILES - this.getClearedCount();
  }

  getEffectiveDockIds() {
    return this.state.dock.filter((id) => !this.clearingIds.has(id));
  }

  startTimer() {
    this.stopTimer();
    this.updateTimerDisplay();
    this.timerInterval = setInterval(() => {
      if (this.state && this.state.status === 'playing' && !document.hidden) {
        this.state.elapsedSec += 1;
        this.updateTimerDisplay();
        if (this.state.elapsedSec % 15 === 0) {
          this.saveGameDebounced();
        }
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  formatTimeChinese(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    if (m === 0) return `${s}秒`;
    return `${m}分${String(s).padStart(2, '0')}秒`;
  }

  updateTimerDisplay() {
    this.elTimer.textContent = this.formatTime(this.state ? this.state.elapsedSec : 0);
  }

  // Debounce localStorage JSON serialization so fast tapping never blocks the main thread!
  saveGameDebounced() {
    clearTimeout(this.saveDebounceTimer);
    this.saveDebounceTimer = setTimeout(() => this.saveGameNow(), 450);
  }

  saveGameNow() {
    clearTimeout(this.saveDebounceTimer);
    if (!this.state) return;
    try {
      if (this.state.status === 'playing') {
        // Persist cleanly without transient clearingIds
        const cleanDock = this.state.dock.filter((id) => !this.clearingIds.has(id));
        const snapshot = { ...this.state, dock: cleanDock };
        localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
      } else {
        localStorage.removeItem(SAVE_KEY);
      }
    } catch (_) {}
  }

  loadSavedGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.tiles) || parsed.tiles.length !== TOTAL_TILES) {
        return false;
      }
      if (parsed.status !== 'playing') return false;
      this.state = parsed;
      return true;
    } catch (_) {
      return false;
    }
  }

  getRecord() {
    try {
      const raw = localStorage.getItem(RECORD_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { wins: 0, bestSec: null };
  }

  saveWinRecord(sec) {
    const rec = this.getRecord();
    rec.wins += 1;
    if (rec.bestSec === null || sec < rec.bestSec) {
      rec.bestSec = sec;
    }
    try {
      localStorage.setItem(RECORD_KEY, JSON.stringify(rec));
    } catch (_) {}
    return rec;
  }

  /* ==================== Core Gameplay (Zero-Lag, Non-Blocking) ==================== */

  handleTileTap(tileId, sourceEl) {
    if (!this.state || this.state.status !== 'playing') return;

    const tile = this.getTileById(tileId);
    if (!tile || tile.removed || tile.zone === 'dock') return;

    const blocked = computeBlockedSet(this.state.tiles);
    if (blocked.has(tile.id)) {
      sound.playBlocked();
      if (sourceEl) {
        sourceEl.classList.remove('shake-blocked');
        void sourceEl.offsetWidth;
        sourceEl.classList.add('shake-blocked');
      }
      return;
    }

    // Check capacity against non-clearing dock tiles (allows instant continuous tapping!)
    if (this.getEffectiveDockIds().length >= DOCK_CAPACITY) return;

    sound.playTap();

    const startRect = sourceEl ? sourceEl.getBoundingClientRect() : null;
    const prevZone = tile.zone;

    // Save undo record
    this.state.lastMove = {
      tileId: tile.id,
      prevZone: tile.zone,
      prevX: tile.x,
      prevY: tile.y,
      prevLayer: tile.layer,
      prevStackIndex: tile.stackIndex,
      prevStagingCol: tile.stagingCol,
      prevStagingStack: tile.stagingStack
    };

    // Move tile into dock grouped next to matching siblings
    tile.zone = 'dock';
    tile.stagingCol = -1;
    tile.stagingStack = -1;

    const insertIdx = this.findDockInsertIndex(tile.type);
    this.state.dock.splice(insertIdx, 0, tile.id);

    // Mark tile pending flight landing so dock slot stays hidden during 165ms flight
    if (startRect) {
      this.pendingLandIds.add(tile.id);
    }

    // Incremental zero-rebuild DOM sync!
    const nextBlocked = computeBlockedSet(this.state.tiles);
    if (prevZone === 'board') {
      this.syncBoardDiff(nextBlocked);
    } else if (prevZone === 'left') {
      this.renderBlindStack('left', this.elLeftStack, this.elLeftCount, nextBlocked);
    } else if (prevZone === 'right') {
      this.renderBlindStack('right', this.elRightStack, this.elRightCount, nextBlocked);
    } else if (prevZone === 'staging') {
      this.renderStaging(nextBlocked);
    }

    this.syncDockDom();

    // Launch GPU-composited flight animation from source to exact target dock slot
    if (startRect) {
      const visualSlot = this.getVisualDockSlot(tile.id);
      const targetRect = this.getDockSlotRect(visualSlot);
      this.animateTileFlight(tile.id, tile.type, startRect, targetRect);
    }

    // Check for match-3 (excluding tiles already clearing)
    const matchIds = this.findMatchTriple();
    if (matchIds) {
      this.triggerMatchClear(matchIds);
    } else {
      const effectiveLen = this.getEffectiveDockIds().length;
      if (effectiveLen === DOCK_CAPACITY - 1) {
        sound.playDanger();
      }
      if (effectiveLen >= DOCK_CAPACITY) {
        // Brief pause so the 7th tile finishes flying into the tray before showing revive modal
        setTimeout(() => {
          if (this.state.status === 'playing' && this.getEffectiveDockIds().length >= DOCK_CAPACITY && !this.findMatchTriple()) {
            this.handleDockFull();
          }
        }, 190);
      } else {
        this.saveGameDebounced();
      }
    }
  }

  findDockInsertIndex(type) {
    let lastSame = -1;
    for (let i = 0; i < this.state.dock.length; i++) {
      const id = this.state.dock[i];
      if (this.clearingIds.has(id)) continue;
      const t = this.getTileById(id);
      if (t && t.type === type) lastSame = i;
    }
    if (lastSame !== -1) return lastSame + 1;
    // Place after all non-clearing tiles (keeps active tiles cleanly packed left)
    let insertAt = 0;
    for (let i = 0; i < this.state.dock.length; i++) {
      if (!this.clearingIds.has(this.state.dock[i])) insertAt = i + 1;
    }
    return insertAt;
  }

  findMatchTriple() {
    const groups = new Map();
    for (const id of this.state.dock) {
      if (this.clearingIds.has(id)) continue;
      const t = this.getTileById(id);
      if (!t) continue;
      if (!groups.has(t.type)) groups.set(t.type, []);
      groups.get(t.type).push(id);
      if (groups.get(t.type).length === 3) {
        return groups.get(t.type);
      }
    }
    return null;
  }

  triggerMatchClear(matchIds) {
    // Non-blocking: player can immediately keep tapping next tiles!
    this.state.lastMove = null;
    matchIds.forEach((id) => this.clearingIds.add(id));

    const now = Date.now();
    if (now - this.lastMatchAt < 4500) {
      this.comboCount += 1;
    } else {
      this.comboCount = 1;
    }
    this.lastMatchAt = now;

    // Wait just until the 3rd tile lands (~155ms), then pop & sparkle!
    setTimeout(() => {
      if (!this.state) return;
      sound.playMatch(this.comboCount);

      matchIds.forEach((id) => {
        this.pendingLandIds.delete(id);
        const itemEl = this.dockEls.get(id);
        if (itemEl) {
          const inner = itemEl.firstElementChild;
          if (inner) {
            inner.classList.remove('pending-land', 'landed');
            inner.classList.add('matching');
            const rect = inner.getBoundingClientRect();
            const tile = this.getTileById(id);
            const color = tile ? TILE_TYPE_MAP[tile.type].accent : '#f4b740';
            this.spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, color);
          }
        }
      });

      if (this.comboCount >= 2) {
        this.showComboBanner(`🔥 ${this.comboCount} 连消！`);
      }

      setTimeout(() => {
        if (!this.state) return;
        matchIds.forEach((id) => {
          this.clearingIds.delete(id);
          const t = this.getTileById(id);
          if (t) {
            t.removed = true;
            t.zone = 'removed';
          }
        });
        this.state.dock = this.state.dock.filter((id) => !matchIds.includes(id));

        // Smoothly slide remaining dock tiles together & update HUD
        this.syncDockDom();
        this.renderHud();

        if (this.getRemainingCount() === 0) {
          this.handleVictory();
        } else {
          this.saveGameDebounced();
        }
      }, 230);
    }, 155);
  }

  /* ==================== Props ==================== */

  useMoveOut(isRevive = false) {
    if (!this.state) return;
    if (!isRevive && this.state.status !== 'playing') return;
    if (!isRevive && this.state.props.moveOut <= 0) {
      this.showToast('移出道具已用完');
      return;
    }

    const activeDock = this.getEffectiveDockIds();
    if (activeDock.length === 0) {
      this.showToast('卡槽为空，无需移出');
      return;
    }

    const count = Math.min(3, activeDock.length);
    const movingIds = activeDock.slice(0, count);
    this.state.dock = this.state.dock.filter((id) => !movingIds.includes(id));

    const colHeights = [0, 0, 0];
    for (const t of this.state.tiles) {
      if (t.zone === 'staging' && !t.removed) {
        colHeights[t.stagingCol] = Math.max(colHeights[t.stagingCol], t.stagingStack + 1);
      }
    }

    movingIds.forEach((id, idx) => {
      this.pendingLandIds.delete(id);
      const t = this.getTileById(id);
      if (!t) return;
      t.zone = 'staging';
      t.stagingCol = idx;
      t.stagingStack = colHeights[idx];
      colHeights[idx] += 1;
    });

    if (!isRevive) {
      this.state.props.moveOut -= 1;
      this.state.propsUsed += 1;
    }
    this.state.lastMove = null;

    sound.playProp();
    const blocked = computeBlockedSet(this.state.tiles);
    this.renderStaging(blocked);
    this.syncDockDom();
    this.renderProps();
    this.saveGameNow();
    this.showToast(isRevive ? '已复活！前 3 张牌移至暂存区' : `已移出 ${count} 张牌到暂存区`);
  }

  useUndo() {
    if (!this.state || this.state.status !== 'playing') return;
    if (this.state.props.undo <= 0) {
      this.showToast('撤回道具已用完');
      return;
    }
    const move = this.state.lastMove;
    if (!move || this.clearingIds.has(move.tileId)) {
      this.showToast('当前没有可撤回的一步');
      return;
    }

    const dockPos = this.state.dock.indexOf(move.tileId);
    if (dockPos === -1) {
      this.showToast('当前没有可撤回的一步');
      return;
    }

    const tile = this.getTileById(move.tileId);
    if (!tile) return;

    this.pendingLandIds.delete(tile.id);
    this.state.dock.splice(dockPos, 1);
    tile.zone = move.prevZone;
    tile.x = move.prevX;
    tile.y = move.prevY;
    tile.layer = move.prevLayer;
    tile.stackIndex = move.prevStackIndex;
    tile.stagingCol = move.prevStagingCol;
    tile.stagingStack = move.prevStagingStack;

    this.state.props.undo -= 1;
    this.state.propsUsed += 1;
    this.state.lastMove = null;

    sound.playProp();
    const blocked = computeBlockedSet(this.state.tiles);
    if (tile.zone === 'board') {
      this.syncBoardDiff(blocked);
    } else if (tile.zone === 'left') {
      this.renderBlindStack('left', this.elLeftStack, this.elLeftCount, blocked);
    } else if (tile.zone === 'right') {
      this.renderBlindStack('right', this.elRightStack, this.elRightCount, blocked);
    } else if (tile.zone === 'staging') {
      this.renderStaging(blocked);
    }
    this.syncDockDom();
    this.renderProps();
    this.saveGameNow();
    this.showToast('已撤回上一步');
  }

  useShuffle() {
    if (!this.state || this.state.status !== 'playing') return;
    if (this.state.props.shuffle <= 0) {
      this.showToast('洗牌道具已用完');
      return;
    }

    const pool = this.state.tiles.filter(
      (t) => !t.removed && (t.zone === 'board' || t.zone === 'left' || t.zone === 'right')
    );

    if (pool.length < 2) {
      this.showToast('场上剩余牌太少，无需洗牌');
      return;
    }

    // Stratified depth-preserving shuffle
    const getElev = (s) => {
      if (s.zone === 'left' || s.zone === 'right') return 0.22 + (s.layer / 23) * 0.82;
      if (s.x === 0 || s.x === 12) return 0.08 + (s.layer / 7) * 0.92;
      return s.layer / 11;
    };
    const sorted = pool.slice().sort((a, b) => getElev(b) - getElev(a));
    const STRATUM = 48;
    for (let i = 0; i < sorted.length; i += STRATUM) {
      const chunk = sorted.slice(i, i + STRATUM);
      const types = shuffleArray(chunk.map((t) => t.type));
      chunk.forEach((t, idx) => {
        t.type = types[idx];
      });
    }

    this.state.props.shuffle -= 1;
    this.state.propsUsed += 1;
    this.state.lastMove = null;

    sound.playShuffle();

    // Update SVG icons in-place on existing board DOM nodes + pop animation
    for (const [id, el] of this.boardEls.entries()) {
      const tile = this.getTileById(id);
      if (tile) {
        el.innerHTML = TILE_TYPE_MAP[tile.type].svg;
        el.classList.remove('shuffling');
        void el.offsetWidth;
        el.classList.add('shuffling');
      }
    }

    const blocked = computeBlockedSet(this.state.tiles);
    this.renderBlindStack('left', this.elLeftStack, this.elLeftCount, blocked, true);
    this.renderBlindStack('right', this.elRightStack, this.elRightCount, blocked, true);
    this.renderProps();
    this.saveGameNow();
    this.showToast('已重新洗牌！');
  }

  handleDockFull() {
    sound.playFail();
    if (this.state.revivesLeft > 0) {
      this.state.status = 'revive';
      this.stopTimer();
      this.showReviveModal();
    } else {
      this.state.status = 'lost';
      this.stopTimer();
      this.saveGameNow();
      this.showLossModal();
    }
  }

  handleVictory() {
    this.state.status = 'won';
    this.stopTimer();
    this.saveGameNow();
    sound.playWin();
    this.spawnConfetti();
    const record = this.saveWinRecord(this.state.elapsedSec);
    setTimeout(() => this.showWinModal(record), 320);
  }

  /* ==================== Zero-Rebuild Persistent Rendering ==================== */

  mountFullScene() {
    const blocked = computeBlockedSet(this.state.tiles);
    this.renderHud();
    this.mountBoardInitial(blocked);
    this.renderBlindStack('left', this.elLeftStack, this.elLeftCount, blocked);
    this.renderBlindStack('right', this.elRightStack, this.elRightCount, blocked);
    this.renderStaging(blocked);

    // Clear & mount persistent dock
    this.dockEls.clear();
    this.elDockTiles.innerHTML = '';
    this.syncDockDom();
    this.renderProps();
  }

  createBoardTileEl(tile, isBlocked) {
    const el = document.createElement('div');
    el.className = isBlocked ? 'tile blocked' : 'tile';
    el.dataset.tileId = tile.id;
    el.style.left = `calc(${tile.x} * var(--u))`;
    const liftPx = (tile.x === 0 || tile.x === 12) ? tile.layer * 1.35 : tile.layer * 0.85;
    el.style.top = `calc(${tile.y} * var(--u) + 9px - ${liftPx.toFixed(1)}px)`;
    el.style.zIndex = String(10 + tile.layer * 2);
    el.innerHTML = TILE_TYPE_MAP[tile.type].svg;
    el.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      this.handleTileTap(tile.id, el);
    });
    return el;
  }

  mountBoardInitial(blocked) {
    this.boardEls.clear();
    this.boardBlocked.clear();
    this.elBoard.innerHTML = '';

    const boardTiles = this.state.tiles
      .filter((t) => !t.removed && t.zone === 'board')
      .sort((a, b) => a.layer - b.layer || a.y - b.y || a.x - b.x);

    const frag = document.createDocumentFragment();
    for (const tile of boardTiles) {
      const isBlocked = blocked.has(tile.id);
      const el = this.createBoardTileEl(tile, isBlocked);
      this.boardEls.set(tile.id, el);
      this.boardBlocked.set(tile.id, isBlocked);
      frag.appendChild(el);
    }
    this.elBoard.appendChild(frag);
  }

  /**
   * Ultra-fast incremental board update: only touches the 1 removed/added tile
   * and the 1-4 tiles whose blocked state flipped!
   */
  syncBoardDiff(blocked) {
    // 1. Remove any DOM element whose tile is no longer on the board
    for (const [id, el] of this.boardEls.entries()) {
      const tile = this.getTileById(id);
      if (!tile || tile.removed || tile.zone !== 'board') {
        el.remove();
        this.boardEls.delete(id);
        this.boardBlocked.delete(id);
      }
    }

    // 2. Add any tile that returned to board (Undo) & flip blocked classes only where changed
    for (const tile of this.state.tiles) {
      if (tile.removed || tile.zone !== 'board') continue;
      const isBlocked = blocked.has(tile.id);
      let el = this.boardEls.get(tile.id);
      if (!el) {
        el = this.createBoardTileEl(tile, isBlocked);
        this.boardEls.set(tile.id, el);
        this.boardBlocked.set(tile.id, isBlocked);
        this.elBoard.appendChild(el);
      } else if (this.boardBlocked.get(tile.id) !== isBlocked) {
        el.classList.toggle('blocked', isBlocked);
        this.boardBlocked.set(tile.id, isBlocked);
      }
    }
  }

  renderHud() {
    const remaining = this.getRemainingCount();
    const cleared = TOTAL_TILES - remaining;
    const pct = Math.round((cleared / TOTAL_TILES) * 100);
    this.elRemaining.innerHTML = `剩余 <strong>${remaining}</strong>/${TOTAL_TILES}`;
    this.elProgressFill.style.width = `${pct}%`;
    this.elProgressPct.textContent = `${pct}%`;
    this.updateTimerDisplay();
  }

  renderBlindStack(zone, containerEl, badgeEl, blocked, animateShuffle = false) {
    const stackTiles = this.state.tiles
      .filter((t) => !t.removed && t.zone === zone)
      .sort((a, b) => a.stackIndex - b.stackIndex);

    badgeEl.textContent = `${zone === 'left' ? '左堆' : '右堆'} ${stackTiles.length}`;
    containerEl.innerHTML = '';

    if (stackTiles.length === 0) return;

    const visibleCount = Math.min(stackTiles.length, 10);
    const startIdx = stackTiles.length - visibleCount;
    const frag = document.createDocumentFragment();

    for (let i = startIdx; i < stackTiles.length; i++) {
      const tile = stackTiles[i];
      const depthFromTop = stackTiles.length - 1 - i;
      const isBlocked = blocked.has(tile.id);
      const el = document.createElement('div');
      el.className = `tile${isBlocked ? ' blocked' : ''}${animateShuffle && !isBlocked ? ' shuffling' : ''}`;
      el.dataset.tileId = tile.id;

      const offsetPx = (visibleCount - 1 - depthFromTop) * 3.5;
      if (zone === 'left') {
        el.style.left = `${offsetPx}px`;
      } else {
        el.style.right = `${offsetPx}px`;
      }
      el.style.zIndex = String(2 + (visibleCount - depthFromTop));
      el.innerHTML = TILE_TYPE_MAP[tile.type].svg;
      el.addEventListener('pointerdown', (e) => {
        if (e.button && e.button !== 0) return;
        this.handleTileTap(tile.id, el);
      });
      frag.appendChild(el);
    }

    containerEl.appendChild(frag);
  }

  renderStaging(blocked) {
    const cols = this.elStagingSlots.querySelectorAll('.staging-slot');
    cols.forEach((slotEl, colIdx) => {
      slotEl.querySelectorAll('.tile').forEach((n) => n.remove());

      const colTiles = this.state.tiles
        .filter((t) => !t.removed && t.zone === 'staging' && t.stagingCol === colIdx)
        .sort((a, b) => a.stagingStack - b.stagingStack);

      const placeholder = slotEl.querySelector('span');
      if (placeholder) placeholder.style.opacity = colTiles.length > 0 ? '0' : '1';

      colTiles.forEach((tile, idx) => {
        const isBlocked = blocked.has(tile.id);
        const el = document.createElement('div');
        el.className = `tile${isBlocked ? ' blocked' : ''}`;
        el.dataset.tileId = tile.id;
        const yOffset = Math.max(-10, -idx * 4);
        el.style.top = `${2 + yOffset}px`;
        el.style.zIndex = String(5 + idx);
        el.innerHTML = TILE_TYPE_MAP[tile.type].svg;
        el.addEventListener('pointerdown', (e) => {
          if (e.button && e.button !== 0) return;
          this.handleTileTap(tile.id, el);
        });
        slotEl.appendChild(el);
      });
    });
  }

  getVisualDockSlot(tileId) {
    if (this.state.dock.length <= DOCK_CAPACITY) {
      return Math.max(0, this.state.dock.indexOf(tileId));
    }
    // When rapid tapping during an active match-3 pop pushes total length > 7,
    // pack active non-clearing tiles cleanly into slots 0..6 so nothing overflows the tray.
    const activeIds = this.getEffectiveDockIds();
    const activeIdx = activeIds.indexOf(tileId);
    if (activeIdx !== -1) return Math.min(activeIdx, DOCK_CAPACITY - 1);
    return Math.min(Math.max(0, this.state.dock.indexOf(tileId)), DOCK_CAPACITY - 1);
  }

  /**
   * Persistent GPU-sliding dock: existing items smoothly glide horizontally
   * via transform: translate3d(calc(var(--slot) * 100%), 0, 0) whenever slots shift!
   */
  syncDockDom() {
    const activeSet = new Set(this.state.dock);

    // 1. Remove elements no longer in dock
    for (const [id, itemEl] of this.dockEls.entries()) {
      if (!activeSet.has(id)) {
        itemEl.remove();
        this.dockEls.delete(id);
      }
    }

    // 2. Position each dock tile by its visual slot (always bounded 0..6)
    const overflow = this.state.dock.length > DOCK_CAPACITY;
    let activeSlotCursor = 0;

    this.state.dock.forEach((id, idx) => {
      const tile = this.getTileById(id);
      if (!tile) return;

      const isClearing = this.clearingIds.has(id);
      let visualSlot = idx;
      if (overflow) {
        if (!isClearing) {
          visualSlot = Math.min(activeSlotCursor++, DOCK_CAPACITY - 1);
        } else {
          // Keep popping tiles frozen at their previous slot
          const existing = this.dockEls.get(id);
          visualSlot = existing ? Number(existing.style.getPropertyValue('--slot') || Math.min(idx, DOCK_CAPACITY - 1)) : Math.min(idx, DOCK_CAPACITY - 1);
        }
      }

      let itemEl = this.dockEls.get(id);
      if (!itemEl) {
        itemEl = document.createElement('div');
        itemEl.className = 'dock-item';
        itemEl.style.setProperty('--slot', String(visualSlot));

        const inner = document.createElement('div');
        inner.className = this.pendingLandIds.has(id) ? 'dock-tile pending-land' : 'dock-tile';
        inner.dataset.tileId = id;
        inner.innerHTML = TILE_TYPE_MAP[tile.type].svg;
        itemEl.appendChild(inner);

        this.elDockTiles.appendChild(itemEl);
        this.dockEls.set(id, itemEl);
      } else if (!isClearing) {
        itemEl.style.setProperty('--slot', String(visualSlot));
      }
    });

    const effectiveLen = this.getEffectiveDockIds().length;
    this.elDockTray.classList.toggle('danger', effectiveLen >= DOCK_CAPACITY - 1);
  }

  getDockSlotRect(slotIdx) {
    const bgSlots = this.elDockTray.querySelectorAll('.dock-bg-slot');
    const targetSlot = bgSlots[Math.min(slotIdx, DOCK_CAPACITY - 1)];
    return targetSlot ? targetSlot.getBoundingClientRect() : this.elDockTray.getBoundingClientRect();
  }

  renderProps() {
    this.elCountMoveOut.textContent = String(this.state.props.moveOut);
    this.elCountUndo.textContent = String(this.state.props.undo);
    this.elCountShuffle.textContent = String(this.state.props.shuffle);

    this.btnMoveOut.disabled = this.state.props.moveOut <= 0;
    this.btnUndo.disabled = this.state.props.undo <= 0;
    this.btnShuffle.disabled = this.state.props.shuffle <= 0;
  }

  /* ==================== Pure GPU Transform Animations & FX ==================== */

  animateTileFlight(tileId, type, fromRect, toRect) {
    const ghost = document.createElement('div');
    ghost.className = 'flying-tile';
    ghost.innerHTML = TILE_TYPE_MAP[type].svg;
    ghost.style.width = `${fromRect.width}px`;
    ghost.style.height = `${fromRect.height}px`;
    ghost.style.transform = `translate3d(${fromRect.left}px, ${fromRect.top}px, 0) scale(1, 1)`;
    this.elFx.appendChild(ghost);

    const sx = toRect.width / fromRect.width;
    const sy = toRect.height / fromRect.height;

    // Force single frame commit before launching GPU transform glide
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ghost.style.transform = `translate3d(${toRect.left}px, ${toRect.top}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      });
    });

    setTimeout(() => {
      ghost.remove();
      if (this.pendingLandIds.has(tileId)) {
        this.pendingLandIds.delete(tileId);
        const itemEl = this.dockEls.get(tileId);
        if (itemEl && itemEl.firstElementChild) {
          itemEl.firstElementChild.classList.remove('pending-land');
          itemEl.firstElementChild.classList.add('landed');
        }
      }
    }, 165);
  }

  spawnSparkles(x, y, accentColor) {
    const colors = [accentColor, '#ffd43b', '#fff4cc', '#74c67a'];
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('span');
      p.className = 'sparkle';
      const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.35;
      const dist = 22 + Math.random() * 24;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      this.elFx.appendChild(p);
      setTimeout(() => p.remove(), 480);
    }
  }

  spawnConfetti() {
    const colors = ['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7', '#ff8fab', '#ffa94d'];
    for (let i = 0; i < 60; i++) {
      const c = document.createElement('span');
      c.className = 'confetti';
      c.style.left = `${Math.random() * 100}vw`;
      c.style.top = `${-10 - Math.random() * 20}px`;
      c.style.background = colors[i % colors.length];
      c.style.setProperty('--dur', `${1.8 + Math.random() * 1.8}s`);
      c.style.setProperty('--rot', `${(Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540)}deg`);
      c.style.animationDelay = `${Math.random() * 0.55}s`;
      this.elFx.appendChild(c);
      setTimeout(() => c.remove(), 4200);
    }
  }

  showComboBanner(text) {
    this.elCombo.textContent = text;
    this.elCombo.classList.add('show');
    clearTimeout(this.comboTimer);
    this.comboTimer = setTimeout(() => {
      this.elCombo.classList.remove('show');
    }, 1000);
  }

  showToast(message) {
    this.elToast.textContent = message;
    this.elToast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.elToast.classList.remove('show');
    }, 1900);
  }

  /* ==================== Modals & Family Sharing ==================== */

  openModal({ emoji, title, bodyHtml, actions }) {
    this.elModalEmoji.textContent = emoji;
    this.elModalTitle.textContent = title;
    this.elModalBody.innerHTML = bodyHtml;
    this.elModalActions.innerHTML = '';

    actions.forEach((act) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = act.className || 'btn-primary';
      btn.textContent = act.label;
      btn.addEventListener('click', act.onClick);
      this.elModalActions.appendChild(btn);
    });

    this.elModalBackdrop.classList.remove('hidden');
  }

  closeModal() {
    this.elModalBackdrop.classList.add('hidden');
  }

  showWelcomeOnce() {
    try {
      if (localStorage.getItem('xunwei_welcomed_v1')) return;
      localStorage.setItem('xunwei_welcomed_v1', '1');
    } catch (_) {}
    this.showHelpModal(true);
  }

  showHelpModal(isFirstVisit = false) {
    this.openModal({
      emoji: '🍵',
      title: isFirstVisit ? '欢迎来到寻味小馆' : '玩法说明',
      bodyHtml: `
        <ul>
          <li><strong>三消规则</strong>：点击亮着的美食牌放入下方 7 格木槽，凑齐 <strong>3 张相同图案</strong>即可消除。</li>
          <li><strong>层层挑战</strong>：本关共 <strong>360 张牌</strong>（12 层主牌堆 + 左右盲盒牌堆），预计单局 15～20 分钟，需要提前观察下层牌面！</li>
          <li><strong>善用道具</strong>：每局配有 <strong>移出3张、撤回一步、随机洗牌</strong> 各 2 次，以及 <strong>1 次免费复活</strong>。</li>
          <li><strong>各自独立存档</strong>：进度保存在各自手机本地，切出去回消息再回来也不会丢失；右上角可随时开关背景音乐 🎵 和音效 🔊。</li>
        </ul>
      `,
      actions: [
        {
          label: isFirstVisit ? '开始挑战' : '继续游戏',
          className: 'btn-primary',
          onClick: () => this.closeModal()
        }
      ]
    });
  }

  showConfirmRestartModal() {
    this.openModal({
      emoji: '🔄',
      title: '确定重新开始吗？',
      bodyHtml: `<p>当前已消除 <strong>${this.getClearedCount()} / ${TOTAL_TILES}</strong> 张牌，重新开始将生成一局新的牌面。</p>`,
      actions: [
        {
          label: '重新发牌',
          className: 'btn-primary warm',
          onClick: () => {
            this.startNewGame();
            this.showToast('已重新发牌，祝你好运！');
          }
        },
        {
          label: '继续当前对局',
          className: 'btn-secondary',
          onClick: () => this.closeModal()
        }
      ]
    });
  }

  showReviveModal() {
    this.openModal({
      emoji: '😅',
      title: '卡槽满啦！',
      bodyHtml: `
        <p>目前已完成 <strong>${Math.round((this.getClearedCount() / TOTAL_TILES) * 100)}%</strong>（消除 ${this.getClearedCount()}/${TOTAL_TILES} 张）！</p>
        <p style="margin-top:6px;">每局赠送 <strong>1 次免费复活机会</strong>，把前 3 张牌移到暂存区继续挑战？</p>
      `,
      actions: [
        {
          label: '✨ 免费复活一次（移出前3张）',
          className: 'btn-primary warm',
          onClick: () => {
            this.state.revivesLeft -= 1;
            this.state.revived = true;
            this.state.status = 'playing';
            this.closeModal();
            this.useMoveOut(true);
            this.startTimer();
          }
        },
        {
          label: '重新开始一局',
          className: 'btn-secondary',
          onClick: () => this.startNewGame()
        }
      ]
    });
  }

  showLossModal() {
    const cleared = this.getClearedCount();
    const pct = Math.round((cleared / TOTAL_TILES) * 100);
    const shareText = `【寻味小馆】我刚挑战了进阶360张消消乐，坚持了 ${this.formatTimeChinese(this.state.elapsedSec)}，消除了 ${cleared}/360 张（${pct}%），就差一点点！你也来试试看能不能通关：${window.location.href}`;

    this.openModal({
      emoji: '💪',
      title: '差一点就通关啦！',
      bodyHtml: `
        <p>这关确实有点烧脑，下次提前留意左右两边的盲盒牌堆，成功率会高很多！</p>
        <div class="summary-grid">
          <div class="summary-item"><span class="k">消除进度</span><span class="v">${cleared}/${TOTAL_TILES} (${pct}%)</span></div>
          <div class="summary-item"><span class="k">挑战用时</span><span class="v">${this.formatTimeChinese(this.state.elapsedSec)}</span></div>
        </div>
      `,
      actions: [
        {
          label: '再来一局',
          className: 'btn-primary',
          onClick: () => this.startNewGame()
        },
        {
          label: '📋 复制战绩分享给家人',
          className: 'btn-secondary',
          onClick: () => this.copyShareText(shareText)
        }
      ]
    });
  }

  showWinModal(record) {
    const perfectBadge = !this.state.revived ? '🏅 完美无复活通关！' : '🎉 成功通关！';
    const shareText = `【寻味小馆】${perfectBadge}我用时 ${this.formatTimeChinese(this.state.elapsedSec)} 消完了全部 360 张牌（使用道具 ${this.state.propsUsed} 次）！你也来挑战一下我的记录吧：${window.location.href}`;

    this.openModal({
      emoji: '🏆',
      title: '太厉害了，全盘通关！',
      bodyHtml: `
        <p><strong>${perfectBadge}</strong></p>
        <div class="summary-grid">
          <div class="summary-item"><span class="k">本局用时</span><span class="v">${this.formatTimeChinese(this.state.elapsedSec)}</span></div>
          <div class="summary-item"><span class="k">道具使用</span><span class="v">${this.state.propsUsed} 次</span></div>
          <div class="summary-item"><span class="k">历史最佳</span><span class="v">${this.formatTimeChinese(record.bestSec)}</span></div>
          <div class="summary-item"><span class="k">累计通关</span><span class="v">${record.wins} 次</span></div>
        </div>
      `,
      actions: [
        {
          label: '📋 复制战绩发给家人',
          className: 'btn-primary warm',
          onClick: () => this.copyShareText(shareText)
        },
        {
          label: '再来一局新牌面',
          className: 'btn-secondary',
          onClick: () => this.startNewGame()
        }
      ]
    });
  }

  async copyShareText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        this.showToast('战绩已复制，快去微信粘贴给家人吧！');
        return;
      }
    } catch (_) {}

    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      this.showToast('战绩已复制，快去微信粘贴给家人吧！');
    } catch (_) {
      this.showToast('复制失败，请截图分享哦');
    }
    ta.remove();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new XunweiGame();
});
