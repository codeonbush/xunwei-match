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

    this.btnSound = document.getElementById('btn-sound');
    this.btnHelp = document.getElementById('btn-help');
    this.btnRestart = document.getElementById('btn-restart');

    this.state = null;
    this.clearingIds = new Set();
    this.enteringIds = new Set();
    this.busyLock = false;
    this.timerInterval = null;
    this.toastTimer = null;
    this.comboTimer = null;
    this.comboCount = 0;
    this.lastMatchAt = 0;

    this.bindEvents();
    this.updateSoundIcon();

    if (!this.loadSavedGame()) {
      this.startNewGame();
      this.showWelcomeOnce();
    } else {
      this.renderAll();
      this.startTimer();
      this.showToast('已为你恢复上次的对局进度');
    }
  }

  bindEvents() {
    this.btnMoveOut.addEventListener('click', () => this.useMoveOut());
    this.btnUndo.addEventListener('click', () => this.useUndo());
    this.btnShuffle.addEventListener('click', () => this.useShuffle());

    this.btnSound.addEventListener('click', () => {
      sound.toggle();
      this.updateSoundIcon();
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

    // Pause timer when tab hidden (family members switching to WeChat!)
    document.addEventListener('visibilitychange', () => {
      if (!this.state || this.state.status !== 'playing') return;
      if (document.hidden) {
        this.saveGame();
        this.stopTimer();
      } else {
        this.startTimer();
      }
    });
  }

  updateSoundIcon() {
    this.btnSound.textContent = sound.enabled ? '🔊' : '🔇';
  }

  startNewGame(seed = Date.now()) {
    this.stopTimer();
    this.closeModal();
    this.clearingIds.clear();
    this.enteringIds.clear();
    this.busyLock = false;
    this.comboCount = 0;

    const { seed: actualSeed, tiles } = generateLevel(seed);
    this.state = {
      version: 1,
      seed: actualSeed,
      tiles,
      dock: [], // array of tile ids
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
      status: 'playing' // 'playing' | 'revive' | 'won' | 'lost'
    };

    this.saveGame();
    this.renderAll();
    this.startTimer();
  }

  getTileById(id) {
    return this.state.tiles.find((t) => t.id === id);
  }

  getClearedCount() {
    return this.state.tiles.filter((t) => t.removed).length;
  }

  getRemainingCount() {
    return TOTAL_TILES - this.getClearedCount();
  }

  startTimer() {
    this.stopTimer();
    this.updateTimerDisplay();
    this.timerInterval = setInterval(() => {
      if (this.state && this.state.status === 'playing' && !document.hidden) {
        this.state.elapsedSec += 1;
        this.updateTimerDisplay();
        if (this.state.elapsedSec % 10 === 0) {
          this.saveGame();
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

  saveGame() {
    if (!this.state) return;
    try {
      if (this.state.status === 'playing') {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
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

  /**
   * Handle clicking a tile from the board, blind stacks, or staging area
   */
  handleTileClick(tileId, sourceEl) {
    if (!this.state || this.state.status !== 'playing' || this.busyLock) return;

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

    if (this.state.dock.length >= DOCK_CAPACITY) return;

    sound.playTap();

    // Capture source rect for smooth flight animation
    const startRect = sourceEl ? sourceEl.getBoundingClientRect() : null;

    // Record undo snapshot before modifying tile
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

    // Move tile into dock grouped next to same type
    tile.zone = 'dock';
    tile.stagingCol = -1;
    tile.stagingStack = -1;

    const insertIdx = this.findDockInsertIndex(tile.type);
    this.state.dock.splice(insertIdx, 0, tile.id);

    this.enteringIds.add(tile.id);
    setTimeout(() => this.enteringIds.delete(tile.id), 220);

    // Render updated board & dock
    this.renderAll();

    // Launch quick visual flight ghost from source to target dock slot
    if (startRect) {
      const targetSlotEl = this.elDockTiles.children[insertIdx];
      if (targetSlotEl) {
        this.animateTileFlight(tile.type, startRect, targetSlotEl.getBoundingClientRect());
      }
    }

    // Check for match-3
    const matchIds = this.findMatchTriple();
    if (matchIds) {
      this.triggerMatchClear(matchIds);
    } else {
      // Warning tone when 6 slots filled
      if (this.state.dock.length === DOCK_CAPACITY - 1) {
        sound.playDanger();
      }
      // Check loss / revive condition
      if (this.state.dock.length >= DOCK_CAPACITY) {
        this.handleDockFull();
      } else {
        this.saveGame();
      }
    }
  }

  findDockInsertIndex(type) {
    let lastSame = -1;
    for (let i = 0; i < this.state.dock.length; i++) {
      const t = this.getTileById(this.state.dock[i]);
      if (t && t.type === type) lastSame = i;
    }
    return lastSame === -1 ? this.state.dock.length : lastSame + 1;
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
    this.busyLock = true;
    // Once a clear happens, undo is cleared so player can't resurrect vanished tiles
    this.state.lastMove = null;
    matchIds.forEach((id) => this.clearingIds.add(id));

    const now = Date.now();
    if (now - this.lastMatchAt < 4500) {
      this.comboCount += 1;
    } else {
      this.comboCount = 1;
    }
    this.lastMatchAt = now;

    // Slight delay so the 3rd tile visibly arrives before popping
    setTimeout(() => {
      sound.playMatch(this.comboCount);
      this.renderDock();

      // Emit sparkle bursts at matched dock tiles
      matchIds.forEach((id) => {
        const el = this.elDockTiles.querySelector(`[data-tile-id="${id}"]`);
        if (el) {
          const rect = el.getBoundingClientRect();
          const tile = this.getTileById(id);
          const color = tile ? TILE_TYPE_MAP[tile.type].accent : '#f4b740';
          this.spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, color);
        }
      });

      if (this.comboCount >= 2) {
        this.showComboBanner(`🔥 ${this.comboCount} 连消！`);
      }

      setTimeout(() => {
        matchIds.forEach((id) => {
          this.clearingIds.delete(id);
          const t = this.getTileById(id);
          if (t) {
            t.removed = true;
            t.zone = 'removed';
          }
        });
        this.state.dock = this.state.dock.filter((id) => !matchIds.includes(id));
        this.busyLock = false;
        this.renderAll();

        if (this.getRemainingCount() === 0) {
          this.handleVictory();
        } else {
          this.saveGame();
        }
      }, 250);
    }, 110);
  }

  /**
   * Prop 1: Move first 3 dock tiles to staging area
   */
  useMoveOut(isRevive = false) {
    if (!this.state || this.busyLock) return;
    if (!isRevive && this.state.status !== 'playing') return;
    if (!isRevive && this.state.props.moveOut <= 0) {
      this.showToast('移出道具已用完');
      return;
    }
    if (this.state.dock.length === 0) {
      this.showToast('卡槽为空，无需移出');
      return;
    }

    const count = Math.min(3, this.state.dock.length);
    const movingIds = this.state.dock.splice(0, count);

    // Find current max stack height per staging column
    const colHeights = [0, 0, 0];
    for (const t of this.state.tiles) {
      if (t.zone === 'staging' && !t.removed) {
        colHeights[t.stagingCol] = Math.max(colHeights[t.stagingCol], t.stagingStack + 1);
      }
    }

    movingIds.forEach((id, idx) => {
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
    this.renderAll();
    this.saveGame();
    this.showToast(isRevive ? '已复活！前 3 张牌移至暂存区' : `已移出 ${count} 张牌到暂存区`);
  }

  /**
   * Prop 2: Undo last tile click
   */
  useUndo() {
    if (!this.state || this.state.status !== 'playing' || this.busyLock) return;
    if (this.state.props.undo <= 0) {
      this.showToast('撤回道具已用完');
      return;
    }
    const move = this.state.lastMove;
    if (!move) {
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
    this.renderAll();
    this.saveGame();
    this.showToast('已撤回上一步');
  }

  /**
   * Prop 3: Shuffle tile types across remaining board & blind-stack tiles
   */
  useShuffle() {
    if (!this.state || this.state.status !== 'playing' || this.busyLock) return;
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

    // Stratified depth-preserving shuffle: keeps wave balance fair while genuinely refreshing
    // the playable top & mid layers so洗牌 always helps without scattering triples to the bottom.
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
    this.renderAll(true);
    this.saveGame();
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
      this.saveGame();
      this.showLossModal();
    }
  }

  handleVictory() {
    this.state.status = 'won';
    this.stopTimer();
    this.saveGame();
    sound.playWin();
    this.spawnConfetti();
    const record = this.saveWinRecord(this.state.elapsedSec);
    setTimeout(() => this.showWinModal(record), 350);
  }

  /* ==================== Rendering ==================== */

  renderAll(animateShuffle = false) {
    const blocked = computeBlockedSet(this.state.tiles);
    this.renderHud();
    this.renderBoard(blocked, animateShuffle);
    this.renderBlindStack('left', this.elLeftStack, this.elLeftCount, blocked, animateShuffle);
    this.renderBlindStack('right', this.elRightStack, this.elRightCount, blocked, animateShuffle);
    this.renderStaging(blocked);
    this.renderDock();
    this.renderProps();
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

  renderBoard(blocked, animateShuffle = false) {
    const boardTiles = this.state.tiles
      .filter((t) => !t.removed && t.zone === 'board')
      .sort((a, b) => a.layer - b.layer || a.y - b.y || a.x - b.x);

    const frag = document.createDocumentFragment();
    for (const tile of boardTiles) {
      const el = document.createElement('div');
      const isBlocked = blocked.has(tile.id);
      el.className = `tile${isBlocked ? ' blocked' : ''}${animateShuffle ? ' shuffling' : ''}`;
      el.dataset.tileId = tile.id;
      el.style.left = `calc(${tile.x} * var(--u))`;
      // Subtle 3D stack elevation so multi-layer stacks visibly show their depth
      const liftPx = (tile.x === 0 || tile.x === 12) ? tile.layer * 1.35 : tile.layer * 0.85;
      el.style.top = `calc(${tile.y} * var(--u) + 9px - ${liftPx.toFixed(1)}px)`;
      el.style.zIndex = String(10 + tile.layer * 2);
      el.innerHTML = TILE_TYPE_MAP[tile.type].svg;
      el.addEventListener('click', () => this.handleTileClick(tile.id, el));
      frag.appendChild(el);
    }

    this.elBoard.innerHTML = '';
    this.elBoard.appendChild(frag);
  }

  renderBlindStack(zone, containerEl, badgeEl, blocked, animateShuffle = false) {
    const stackTiles = this.state.tiles
      .filter((t) => !t.removed && t.zone === zone)
      .sort((a, b) => a.stackIndex - b.stackIndex);

    badgeEl.textContent = `${zone === 'left' ? '左堆' : '右堆'} ${stackTiles.length}`;
    containerEl.innerHTML = '';

    if (stackTiles.length === 0) return;

    // Render up to the top 10 visible fanned edges for crisp visual depth
    const visibleCount = Math.min(stackTiles.length, 10);
    const startIdx = stackTiles.length - visibleCount;
    const frag = document.createDocumentFragment();

    for (let i = startIdx; i < stackTiles.length; i++) {
      const tile = stackTiles[i];
      const depthFromTop = stackTiles.length - 1 - i; // 0 = top card
      const isBlocked = blocked.has(tile.id);
      const el = document.createElement('div');
      el.className = `tile${isBlocked ? ' blocked' : ''}${animateShuffle && !isBlocked ? ' shuffling' : ''}`;
      el.dataset.tileId = tile.id;

      // Fan cards gently outward toward the edge; top card sits cleanly on the inner side
      const offsetPx = (visibleCount - 1 - depthFromTop) * 3.5;
      if (zone === 'left') {
        el.style.left = `${offsetPx}px`;
      } else {
        el.style.right = `${offsetPx}px`;
      }
      el.style.zIndex = String(2 + (visibleCount - depthFromTop));
      el.innerHTML = TILE_TYPE_MAP[tile.type].svg;
      el.addEventListener('click', () => this.handleTileClick(tile.id, el));
      frag.appendChild(el);
    }

    containerEl.appendChild(frag);
  }

  renderStaging(blocked) {
    const cols = this.elStagingSlots.querySelectorAll('.staging-slot');
    cols.forEach((slotEl, colIdx) => {
      // Remove existing tile nodes, preserve placeholder span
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
        // Slight vertical stack offset so stacked moved-out cards remain visibly layered
        const yOffset = Math.max(-10, -idx * 4);
        el.style.top = `${2 + yOffset}px`;
        el.style.zIndex = String(5 + idx);
        el.innerHTML = TILE_TYPE_MAP[tile.type].svg;
        el.addEventListener('click', () => this.handleTileClick(tile.id, el));
        slotEl.appendChild(el);
      });
    });
  }

  renderDock() {
    this.elDockTiles.innerHTML = '';
    const frag = document.createDocumentFragment();

    for (const id of this.state.dock) {
      const tile = this.getTileById(id);
      if (!tile) continue;
      const el = document.createElement('div');
      let cls = 'dock-tile';
      if (this.clearingIds.has(id)) cls += ' matching';
      else if (this.enteringIds.has(id)) cls += ' entering';
      el.className = cls;
      el.dataset.tileId = id;
      el.innerHTML = TILE_TYPE_MAP[tile.type].svg;
      frag.appendChild(el);
    }

    this.elDockTiles.appendChild(frag);

    // Toggle danger pulse at 6+ active tiles
    const effectiveLen = this.state.dock.filter((id) => !this.clearingIds.has(id)).length;
    this.elDockTray.classList.toggle('danger', effectiveLen >= DOCK_CAPACITY - 1);
  }

  renderProps() {
    this.elCountMoveOut.textContent = String(this.state.props.moveOut);
    this.elCountUndo.textContent = String(this.state.props.undo);
    this.elCountShuffle.textContent = String(this.state.props.shuffle);

    this.btnMoveOut.disabled = this.state.props.moveOut <= 0;
    this.btnUndo.disabled = this.state.props.undo <= 0;
    this.btnShuffle.disabled = this.state.props.shuffle <= 0;
  }

  /* ==================== Animations & FX ==================== */

  animateTileFlight(type, fromRect, toRect) {
    const ghost = document.createElement('div');
    ghost.className = 'flying-tile';
    ghost.innerHTML = TILE_TYPE_MAP[type].svg;
    ghost.style.left = `${fromRect.left}px`;
    ghost.style.top = `${fromRect.top}px`;
    ghost.style.width = `${fromRect.width}px`;
    ghost.style.height = `${fromRect.height}px`;
    this.elFx.appendChild(ghost);

    requestAnimationFrame(() => {
      ghost.style.left = `${toRect.left}px`;
      ghost.style.top = `${toRect.top}px`;
      ghost.style.width = `${toRect.width}px`;
      ghost.style.height = `${toRect.height}px`;
    });

    setTimeout(() => ghost.remove(), 190);
  }

  spawnSparkles(x, y, accentColor) {
    const colors = [accentColor, '#ffd43b', '#fff4cc', '#74c67a'];
    for (let i = 0; i < 9; i++) {
      const p = document.createElement('span');
      p.className = 'sparkle';
      const angle = (Math.PI * 2 * i) / 9 + (Math.random() - 0.5) * 0.4;
      const dist = 24 + Math.random() * 28;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      this.elFx.appendChild(p);
      setTimeout(() => p.remove(), 550);
    }
  }

  spawnConfetti() {
    const colors = ['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7', '#ff8fab', '#ffa94d'];
    for (let i = 0; i < 65; i++) {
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
    }, 1100);
  }

  showToast(message) {
    this.elToast.textContent = message;
    this.elToast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.elToast.classList.remove('show');
    }, 2000);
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
          <li><strong>自动存档</strong>：切出去回消息再回来，进度和计时都会自动保留。</li>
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

    // Fallback for older iOS Safari / WeChat webview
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
