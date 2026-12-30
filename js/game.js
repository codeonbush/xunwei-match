import { TILE_TYPE_MAP } from './icons.js';
import { DISHES, DISH_MAP, THEMES, getChefTitle } from './dishes.js';
import { sound } from './audio.js';
import {
  LEVEL_CONFIGS,
  getLevelConfig,
  getTileElevation,
  computeBlockedSet,
  generateLevel,
  shuffleArray
} from './level.js';

const SAVE_KEY = 'xunwei_match_save_v3';
const PROGRESS_KEY = 'xunwei_progress_v3';
const LEGACY_RECORD_KEY = 'xunwei_match_record_v1';
const DOCK_CAPACITY = 7;

class XunweiGame {
  constructor() {
    // DOM refs
    this.elBoard = document.getElementById('board-stage');
    this.elLeftGroup = document.getElementById('left-group');
    this.elRightGroup = document.getElementById('right-group');
    this.elLeftStack = document.getElementById('left-stack');
    this.elRightStack = document.getElementById('right-stack');
    this.elLeftCount = document.getElementById('left-count');
    this.elRightCount = document.getElementById('right-count');
    this.elStackHint = document.getElementById('stack-center-hint');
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

    this.btnLevelPill = document.getElementById('btn-level-pill');
    this.elLevelPillText = document.getElementById('level-pill-text');
    this.btnTitlePill = document.getElementById('btn-title-pill');
    this.elChefTitleText = document.getElementById('chef-title-text');
    this.elTotalStarsText = document.getElementById('total-stars-text');

    this.elModalBackdrop = document.getElementById('modal-backdrop');
    this.elModalEmoji = document.getElementById('modal-emoji');
    this.elModalTitle = document.getElementById('modal-title');
    this.elModalBody = document.getElementById('modal-body');
    this.elModalActions = document.getElementById('modal-actions');

    this.elHubBackdrop = document.getElementById('hub-backdrop');
    this.elHubSubtitle = document.getElementById('hub-subtitle');
    this.elHubContent = document.getElementById('hub-content');
    this.btnHubClose = document.getElementById('btn-hub-close');

    this.btnMoveOut = document.getElementById('prop-moveout');
    this.btnUndo = document.getElementById('prop-undo');
    this.btnShuffle = document.getElementById('prop-shuffle');
    this.elCountMoveOut = document.getElementById('count-moveout');
    this.elCountUndo = document.getElementById('count-undo');
    this.elCountShuffle = document.getElementById('count-shuffle');

    this.btnHub = document.getElementById('btn-hub');
    this.btnBgm = document.getElementById('btn-bgm');
    this.btnSound = document.getElementById('btn-sound');
    this.btnHelp = document.getElementById('btn-help');
    this.btnRestart = document.getElementById('btn-restart');

    this.progress = this.loadProgress();
    this.applyTheme(this.progress.theme || 'matcha');

    this.state = null;
    this.tileMap = new Map();
    this.boardEls = new Map();
    this.boardBlocked = new Map();
    this.dockEls = new Map();

    this.clearingIds = new Set();
    this.pendingLandIds = new Set();
    this.timerInterval = null;
    this.toastTimer = null;
    this.comboTimer = null;
    this.saveDebounceTimer = null;
    this.comboCount = 0;
    this.lastMatchAt = 0;
    this.activeHubTab = 'levels';

    this.bindEvents();
    this.updateAudioIcons();
    this.renderProfileHeader();

    if (!this.loadSavedGame()) {
      const startLv = Math.min(this.progress.unlockedLevel, LEVEL_CONFIGS.length);
      this.startNewGame(startLv);
      this.showWelcomeOnce();
    } else {
      this.rebuildTileMap();
      this.mountFullScene();
      this.startTimer();
      const cfg = getLevelConfig(this.state.levelId);
      this.showToast(`已恢复第 ${cfg.id} 关「${cfg.name}」进度`);
    }
  }

  /* ==================== Progress, Collectibles & Themes ==================== */

  loadProgress() {
    const fallback = {
      unlockedLevel: 1,
      levels: {}, // { [id]: { cleared: true, stars: 1..3, bestSec: number } }
      theme: 'matcha'
    };
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.unlockedLevel === 'number') {
          return { ...fallback, ...parsed, levels: parsed.levels || {} };
        }
      }
      // Graceful migration if player previously beat the v1/v2 single-level edition
      const legacyRaw = localStorage.getItem(LEGACY_RECORD_KEY);
      if (legacyRaw) {
        const leg = JSON.parse(legacyRaw);
        if (leg && leg.wins > 0) {
          fallback.levels[4] = { cleared: true, stars: 2, bestSec: leg.bestSec || 960 };
        }
      }
    } catch (_) {}
    return fallback;
  }

  saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(this.progress));
    } catch (_) {}
  }

  getClearedLevelsCount() {
    return Object.values(this.progress.levels).filter((r) => r && r.cleared).length;
  }

  getTotalStars() {
    return Object.values(this.progress.levels).reduce((sum, r) => sum + ((r && r.stars) || 0), 0);
  }

  applyTheme(themeId) {
    const valid = THEMES.find((t) => t.id === themeId) ? themeId : 'matcha';
    document.body.dataset.theme = valid;
    this.progress.theme = valid;
    this.saveProgress();
  }

  renderProfileHeader() {
    const cleared = this.getClearedLevelsCount();
    const stars = this.getTotalStars();
    const title = getChefTitle(cleared, stars);
    this.elChefTitleText.textContent = title;
    this.elTotalStarsText.textContent = String(stars);
  }

  /* ==================== Event Binding ==================== */

  bindEvents() {
    const unlockAudio = () => {
      sound.unlockAndStartBgm();
      document.removeEventListener('pointerdown', unlockAudio, true);
    };
    document.addEventListener('pointerdown', unlockAudio, true);

    this.btnMoveOut.addEventListener('click', () => this.useMoveOut());
    this.btnUndo.addEventListener('click', () => this.useUndo());
    this.btnShuffle.addEventListener('click', () => this.useShuffle());

    this.btnLevelPill.addEventListener('click', () => this.openHub('levels'));
    this.btnTitlePill.addEventListener('click', () => this.openHub('dishes'));
    this.btnHub.addEventListener('click', () => this.openHub('dishes'));
    this.btnHubClose.addEventListener('click', () => this.closeHub());

    this.elHubBackdrop.addEventListener('click', (e) => {
      if (e.target === this.elHubBackdrop) this.closeHub();
    });

    document.querySelectorAll('.hub-tab').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        this.activeHubTab = tabBtn.dataset.tab;
        this.renderHub();
      });
    });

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
        this.startNewGame(this.state ? this.state.levelId : 1);
        this.showToast('已重新发牌，祝你好运！');
      }
    });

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

  startNewGame(levelId = 1, seed = Date.now()) {
    const cfg = getLevelConfig(levelId);
    this.stopTimer();
    this.closeModal();
    this.closeHub();
    this.clearingIds.clear();
    this.pendingLandIds.clear();
    this.comboCount = 0;

    const { seed: actualSeed, tiles, totalTiles } = generateLevel(cfg.id, seed);
    this.state = {
      version: 3,
      levelId: cfg.id,
      totalTiles,
      seed: actualSeed,
      tiles,
      dock: [],
      props: { ...cfg.props },
      propsUsed: 0,
      revivesTotal: cfg.revives,
      revivesLeft: cfg.revives,
      revivesUsed: 0,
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
    return this.state.totalTiles - this.getClearedCount();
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

  saveGameDebounced() {
    clearTimeout(this.saveDebounceTimer);
    this.saveDebounceTimer = setTimeout(() => this.saveGameNow(), 450);
  }

  saveGameNow() {
    clearTimeout(this.saveDebounceTimer);
    if (!this.state) return;
    try {
      if (this.state.status === 'playing') {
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
      if (!parsed || parsed.version !== 3 || !Array.isArray(parsed.tiles) || parsed.tiles.length !== parsed.totalTiles) {
        return false;
      }
      if (parsed.status !== 'playing') return false;
      this.state = parsed;
      return true;
    } catch (_) {
      return false;
    }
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

    if (this.getEffectiveDockIds().length >= DOCK_CAPACITY) return;

    sound.playTap();

    const startRect = sourceEl ? sourceEl.getBoundingClientRect() : null;
    const prevZone = tile.zone;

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

    tile.zone = 'dock';
    tile.stagingCol = -1;
    tile.stagingStack = -1;

    const insertIdx = this.findDockInsertIndex(tile.type);
    this.state.dock.splice(insertIdx, 0, tile.id);

    if (startRect) {
      this.pendingLandIds.add(tile.id);
    }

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

    if (startRect) {
      const visualSlot = this.getVisualDockSlot(tile.id);
      const targetRect = this.getDockSlotRect(visualSlot);
      this.animateTileFlight(tile.id, tile.type, startRect, targetRect);
    }

    const matchIds = this.findMatchTriple();
    if (matchIds) {
      this.triggerMatchClear(matchIds);
    } else {
      const effectiveLen = this.getEffectiveDockIds().length;
      if (effectiveLen === DOCK_CAPACITY - 1) {
        sound.playDanger();
      }
      if (effectiveLen >= DOCK_CAPACITY) {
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
    this.state.lastMove = null;
    matchIds.forEach((id) => this.clearingIds.add(id));

    const now = Date.now();
    if (now - this.lastMatchAt < 4500) {
      this.comboCount += 1;
    } else {
      this.comboCount = 1;
    }
    this.lastMatchAt = now;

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

    const sorted = pool.slice().sort(
      (a, b) => getTileElevation(b, this.state.levelId) - getTileElevation(a, this.state.levelId)
    );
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

    // Calculate stars: 1 = clear, 2 = no revive, 3 = no revive & props <= 3
    let stars = 1;
    if (this.state.revivesUsed === 0) {
      stars = this.state.propsUsed <= 3 ? 3 : 2;
    }

    const lvId = this.state.levelId;
    const prevRec = this.progress.levels[lvId];
    const isFirstClear = !prevRec || !prevRec.cleared;
    const prevClearedCount = this.getClearedLevelsCount();
    const prevTitle = getChefTitle(prevClearedCount, this.getTotalStars());

    this.progress.levels[lvId] = {
      cleared: true,
      stars: Math.max(stars, (prevRec && prevRec.stars) || 0),
      bestSec: prevRec && prevRec.bestSec != null
        ? Math.min(prevRec.bestSec, this.state.elapsedSec)
        : this.state.elapsedSec
    };

    if (lvId >= this.progress.unlockedLevel && lvId < LEVEL_CONFIGS.length) {
      this.progress.unlockedLevel = lvId + 1;
    }

    const newClearedCount = this.getClearedLevelsCount();
    const newTitle = getChefTitle(newClearedCount, this.getTotalStars());
    const newlyUnlockedTheme = THEMES.find(
      (t) => t.unlockCleared > prevClearedCount && t.unlockCleared <= newClearedCount
    );

    this.saveProgress();
    this.renderProfileHeader();

    setTimeout(() => {
      this.showWinModal({
        stars,
        isFirstClear,
        newlyUnlockedTheme,
        titleUpgraded: newTitle !== prevTitle ? newTitle : null,
        levelRecord: this.progress.levels[lvId]
      });
    }, 320);
  }

  /* ==================== Zero-Rebuild Persistent Rendering ==================== */

  mountFullScene() {
    const cfg = getLevelConfig(this.state.levelId);
    this.elLevelPillText.textContent = `第 ${cfg.id} 关 · ${cfg.name}`;

    const hasStacks = cfg.stackSize > 0;
    this.elLeftGroup.classList.toggle('hidden-stack', !hasStacks);
    this.elRightGroup.classList.toggle('hidden-stack', !hasStacks);
    this.elStackHint.textContent = hasStacks ? '' : '🍵 本关无盲盒堆 · 轻松热身';

    const blocked = computeBlockedSet(this.state.tiles);
    this.renderHud();
    this.mountBoardInitial(blocked);
    this.renderBlindStack('left', this.elLeftStack, this.elLeftCount, blocked);
    this.renderBlindStack('right', this.elRightStack, this.elRightCount, blocked);
    this.renderStaging(blocked);

    this.dockEls.clear();
    this.elDockTiles.innerHTML = '';
    this.syncDockDom();
    this.renderProps();
    this.renderProfileHeader();
  }

  createBoardTileEl(tile, isBlocked) {
    const el = document.createElement('div');
    el.className = isBlocked ? 'tile blocked' : 'tile';
    el.dataset.tileId = tile.id;
    el.style.left = `calc(${tile.x} * var(--u))`;
    const liftPx = Math.min(11, (tile.x === 0 || tile.x === 12) ? tile.layer * 0.95 : tile.layer * 0.62);
    el.style.top = `calc(${tile.y} * var(--u) + 11px - ${liftPx.toFixed(1)}px)`;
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

  syncBoardDiff(blocked) {
    for (const [id, el] of this.boardEls.entries()) {
      const tile = this.getTileById(id);
      if (!tile || tile.removed || tile.zone !== 'board') {
        el.remove();
        this.boardEls.delete(id);
        this.boardBlocked.delete(id);
      }
    }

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
    const total = this.state.totalTiles;
    const cleared = total - remaining;
    const pct = Math.round((cleared / total) * 100);
    this.elRemaining.innerHTML = `剩余 <strong>${remaining}</strong>/${total}`;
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
    const activeIds = this.getEffectiveDockIds();
    const activeIdx = activeIds.indexOf(tileId);
    if (activeIdx !== -1) return Math.min(activeIdx, DOCK_CAPACITY - 1);
    return Math.min(Math.max(0, this.state.dock.indexOf(tileId)), DOCK_CAPACITY - 1);
  }

  syncDockDom() {
    const activeSet = new Set(this.state.dock);

    for (const [id, itemEl] of this.dockEls.entries()) {
      if (!activeSet.has(id)) {
        itemEl.remove();
        this.dockEls.delete(id);
      }
    }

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
          const existing = this.dockEls.get(id);
          visualSlot = existing
            ? Number(existing.style.getPropertyValue('--slot') || Math.min(idx, DOCK_CAPACITY - 1))
            : Math.min(idx, DOCK_CAPACITY - 1);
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

  /* ==================== Hub Modal (7 Levels / Dish Album / Themes) ==================== */

  openHub(tab = 'levels') {
    this.activeHubTab = tab;
    this.renderHub();
    this.elHubBackdrop.classList.remove('hidden');
  }

  closeHub() {
    this.elHubBackdrop.classList.add('hidden');
  }

  renderHub() {
    const cleared = this.getClearedLevelsCount();
    const stars = this.getTotalStars();
    const totalLevels = LEVEL_CONFIGS.length;
    const title = getChefTitle(cleared, stars);
    this.elHubSubtitle.textContent = `${title} · 已通关 ${cleared}/${totalLevels} 关 · ⭐ ${stars}/${totalLevels * 3}`;

    document.querySelectorAll('.hub-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === this.activeHubTab);
    });

    if (this.activeHubTab === 'levels') {
      this.renderHubLevels();
    } else if (this.activeHubTab === 'dishes') {
      this.renderHubDishes();
    } else {
      this.renderHubThemes();
    }
  }

  renderHubLevels() {
    const list = document.createElement('div');
    list.className = 'level-list';

    for (const cfg of LEVEL_CONFIGS) {
      const rec = this.progress.levels[cfg.id];
      const unlocked = cfg.id <= this.progress.unlockedLevel || (rec && rec.cleared);
      const isCurrent = this.state && this.state.levelId === cfg.id;
      const dish = DISH_MAP[cfg.id];
      const starsCount = (rec && rec.stars) || 0;
      const starsHtml = rec && rec.cleared
        ? '⭐'.repeat(starsCount) + '☆'.repeat(3 - starsCount)
        : unlocked ? '☆☆☆' : '🔒';

      const row = document.createElement('div');
      row.className = `level-row${isCurrent ? ' current' : ''}${!unlocked ? ' locked' : ''}`;

      const bestText = rec && rec.bestSec != null ? ` · 最佳 ${this.formatTimeChinese(rec.bestSec)}` : '';
      const reviveText = cfg.revives > 1 ? ` · 复活×${cfg.revives}` : '';

      row.innerHTML = `
        <div class="level-dish-thumb${rec && rec.cleared ? '' : ' silhouette'}">${dish.svg}</div>
        <div class="level-info">
          <div class="level-info-top">
            <span class="level-num">第 ${cfg.id} 关</span>
            <span class="level-name">${cfg.name}</span>
            <span class="level-stars">${starsHtml}</span>
          </div>
          <div class="level-meta">${cfg.totalTiles}张 · ${cfg.formation} · ${cfg.durationHint}${reviveText}${bestText}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-action-btn';
      if (!unlocked) {
        btn.disabled = true;
        btn.textContent = '未解锁';
      } else if (isCurrent && this.state.status === 'playing') {
        btn.textContent = '继续';
        btn.addEventListener('click', () => this.closeHub());
      } else {
        btn.textContent = rec && rec.cleared ? '再战' : '挑战';
        btn.addEventListener('click', () => {
          this.startNewGame(cfg.id);
          this.showToast(`开始第 ${cfg.id} 关「${cfg.name}」`);
        });
      }

      row.appendChild(btn);
      list.appendChild(row);
    }

    this.elHubContent.innerHTML = '';
    this.elHubContent.appendChild(list);
  }

  renderHubDishes() {
    const grid = document.createElement('div');
    grid.className = 'dish-grid';

    for (const dish of DISHES) {
      const rec = this.progress.levels[dish.levelId];
      const unlocked = Boolean(rec && rec.cleared);
      const card = document.createElement('div');
      card.className = `dish-card${unlocked ? ' unlocked' : ''}`;

      const starsHtml = unlocked ? '⭐'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars) : '';
      card.innerHTML = `
        <div class="dish-card-art">${dish.svg}</div>
        <div class="dish-card-name">${unlocked ? dish.name : '？？？'}</div>
        <div class="dish-card-sub">${unlocked ? dish.blurb : `通关第 ${dish.levelId} 关解锁`}</div>
        ${unlocked ? `<div class="dish-card-rec">${starsHtml} · ${this.formatTimeChinese(rec.bestSec)}</div>` : ''}
      `;
      grid.appendChild(card);
    }

    this.elHubContent.innerHTML = '';
    this.elHubContent.appendChild(grid);
  }

  renderHubThemes() {
    const cleared = this.getClearedLevelsCount();
    const list = document.createElement('div');
    list.className = 'theme-list';

    for (const th of THEMES) {
      const unlocked = cleared >= th.unlockCleared;
      const active = this.progress.theme === th.id;

      const row = document.createElement('div');
      row.className = `theme-row${active ? ' active' : ''}${!unlocked ? ' locked' : ''}`;
      row.innerHTML = `
        <div class="theme-swatches">
          <span class="swatch" style="background:${th.swatches[0]}"></span>
          <span class="swatch" style="background:${th.swatches[1]}"></span>
          <span class="swatch" style="background:${th.swatches[2]}"></span>
        </div>
        <div class="theme-info">
          <div class="theme-name">${th.name}</div>
          <div class="theme-desc">${unlocked ? (active ? '当前正在使用' : '已解锁，点击即可切换') : th.desc}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-action-btn';
      if (!unlocked) {
        btn.disabled = true;
        btn.textContent = `需 ${th.unlockCleared} 关`;
      } else if (active) {
        btn.disabled = true;
        btn.textContent = '使用中';
      } else {
        btn.textContent = '使用';
        btn.addEventListener('click', () => {
          this.applyTheme(th.id);
          sound.playProp();
          this.renderHubThemes();
          this.showToast(`已切换为「${th.name}」主题`);
        });
      }

      row.appendChild(btn);
      list.appendChild(row);
    }

    this.elHubContent.innerHTML = '';
    this.elHubContent.appendChild(list);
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
    }, 1000);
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
      if (localStorage.getItem('xunwei_welcomed_v3')) return;
      localStorage.setItem('xunwei_welcomed_v3', '1');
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
          <li><strong>10 关循序渐进</strong>：从轻松的「晨光早茶」一路闯到巅峰「满汉全席」，难度与阵型层层升级！</li>
          <li><strong>收集招牌菜</strong>：每通关 1 关解锁 1 道手绘招牌大菜入谱，累计通关还能解锁<strong>暖木、夜茶、团圆红、御膳金</strong>桌面主题！</li>
          <li><strong>三星与复活</strong>：无复活通关得 2 星，且道具 ≤ 3 次得满 3 星；后期高难关卡贴心赠送 <strong>2～4 次免费复活</strong>。</li>
        </ul>
      `,
      actions: [
        {
          label: isFirstVisit ? '开始第 1 关挑战' : '继续游戏',
          className: 'btn-primary',
          onClick: () => this.closeModal()
        },
        {
          label: '📖 查看 10 关地图与图鉴',
          className: 'btn-secondary',
          onClick: () => {
            this.closeModal();
            this.openHub('levels');
          }
        }
      ]
    });
  }

  showConfirmRestartModal() {
    const cfg = getLevelConfig(this.state.levelId);
    this.openModal({
      emoji: '🔄',
      title: `重新挑战第 ${cfg.id} 关？`,
      bodyHtml: `<p>当前「${cfg.name}」已消除 <strong>${this.getClearedCount()} / ${this.state.totalTiles}</strong> 张牌，重新开始将生成一副新牌面。</p>`,
      actions: [
        {
          label: '重新发牌',
          className: 'btn-primary warm',
          onClick: () => {
            this.startNewGame(this.state.levelId);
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
    const cleared = this.getClearedCount();
    const total = this.state.totalTiles;
    const pct = Math.round((cleared / total) * 100);
    this.openModal({
      emoji: '😅',
      title: '卡槽满啦！',
      bodyHtml: `
        <p>目前已完成 <strong>${pct}%</strong>（消除 ${cleared}/${total} 张）！</p>
        <p style="margin-top:6px;">本关还剩 <strong>${this.state.revivesLeft} 次免费复活机会</strong>，把前 3 张牌移到暂存区继续挑战？</p>
      `,
      actions: [
        {
          label: `✨ 免费复活（剩余 ${this.state.revivesLeft} 次）`,
          className: 'btn-primary warm',
          onClick: () => {
            this.state.revivesLeft -= 1;
            this.state.revivesUsed += 1;
            this.state.status = 'playing';
            this.closeModal();
            this.useMoveOut(true);
            this.startTimer();
          }
        },
        {
          label: '重新开始本关',
          className: 'btn-secondary',
          onClick: () => this.startNewGame(this.state.levelId)
        }
      ]
    });
  }

  showLossModal() {
    const cfg = getLevelConfig(this.state.levelId);
    const cleared = this.getClearedCount();
    const total = this.state.totalTiles;
    const pct = Math.round((cleared / total) * 100);
    const shareText = `【寻味小馆】我刚挑战第 ${cfg.id} 关「${cfg.name}」（${total}张），坚持了 ${this.formatTimeChinese(this.state.elapsedSec)}，消除了 ${cleared}/${total} 张（${pct}%），就差一点点！你也来试试：${window.location.href}`;

    this.openModal({
      emoji: '💪',
      title: '差一点就通关啦！',
      bodyHtml: `
        <p>第 ${cfg.id} 关「${cfg.name}」确实很有挑战！下次记得提前消化左右盲盒堆，成功率会高很多。</p>
        <div class="summary-grid">
          <div class="summary-item"><span class="k">消除进度</span><span class="v">${cleared}/${total} (${pct}%)</span></div>
          <div class="summary-item"><span class="k">挑战用时</span><span class="v">${this.formatTimeChinese(this.state.elapsedSec)}</span></div>
        </div>
      `,
      actions: [
        {
          label: '再来一局',
          className: 'btn-primary',
          onClick: () => this.startNewGame(this.state.levelId)
        },
        {
          label: '📋 复制战绩发给家人',
          className: 'btn-secondary',
          onClick: () => this.copyShareText(shareText)
        }
      ]
    });
  }

  showWinModal({ stars, isFirstClear, newlyUnlockedTheme, titleUpgraded, levelRecord }) {
    const cfg = getLevelConfig(this.state.levelId);
    const dish = DISH_MAP[cfg.id];
    const nextCfg = cfg.id < LEVEL_CONFIGS.length ? getLevelConfig(cfg.id + 1) : null;
    const starsStr = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    const starTip = stars === 3
      ? '完美表现！达成满三星通关！'
      : stars === 2
        ? '无复活通关！道具 ≤ 3 次即可冲击 3 星'
        : '成功通关！无复活通关可获得 2～3 星';

    const totalLevels = LEVEL_CONFIGS.length;
    const totalCleared = this.getClearedLevelsCount();
    const chefTitle = getChefTitle(totalCleared, this.getTotalStars());
    const shareText = `【寻味小馆】${chefTitle}来报喜！我用时 ${this.formatTimeChinese(this.state.elapsedSec)} 通关第 ${cfg.id} 关「${cfg.name}」（${starsStr}），成功收入招牌菜「${dish.name}」（已收集 ${totalCleared}/${totalLevels} 道）！你也来挑战一下吧：${window.location.href}`;

    const unlockHtml = `
      <div class="unlock-dish-box">
        <div class="unlock-dish-icon">${dish.svg}</div>
        <div>
          <span class="unlock-dish-tag">${isFirstClear ? '🎊 新菜入谱' : '🏅 招牌珍藏'}</span>
          <div class="unlock-dish-name">${dish.name}</div>
          <div class="unlock-dish-sub">${dish.subtitle}</div>
        </div>
      </div>
    `;

    const bonusHtml = [
      newlyUnlockedTheme ? `<div class="bonus-pill">🎨 解锁新桌面主题「${newlyUnlockedTheme.name}」！</div>` : '',
      titleUpgraded ? `<div class="bonus-pill">🎖️ 厨神头衔晋升为：${titleUpgraded}</div>` : ''
    ].join('');

    const actions = [];
    if (nextCfg) {
      actions.push({
        label: `挑战第 ${nextCfg.id} 关 · ${nextCfg.name} →`,
        className: 'btn-primary warm',
        onClick: () => this.startNewGame(nextCfg.id)
      });
    } else {
      actions.push({
        label: `📖 欣赏满汉全席 ${totalLevels} 道图鉴`,
        className: 'btn-primary warm',
        onClick: () => {
          this.closeModal();
          this.openHub('dishes');
        }
      });
    }

    actions.push({
      label: '📋 复制战绩发给家人',
      className: 'btn-primary',
      onClick: () => this.copyShareText(shareText)
    });

    actions.push({
      label: `再刷一次第 ${cfg.id} 关`,
      className: 'btn-secondary',
      onClick: () => this.startNewGame(cfg.id)
    });

    this.openModal({
      emoji: cfg.id === totalLevels ? '👑' : '🏆',
      title: cfg.id === totalLevels ? '全十关大圆满！' : `第 ${cfg.id} 关通关！`,
      bodyHtml: `
        <div class="star-banner">${starsStr}</div>
        <div class="star-tip">${starTip}</div>
        ${unlockHtml}
        ${bonusHtml}
        <div class="summary-grid">
          <div class="summary-item"><span class="k">本局用时</span><span class="v">${this.formatTimeChinese(this.state.elapsedSec)}</span></div>
          <div class="summary-item"><span class="k">本关最佳</span><span class="v">${this.formatTimeChinese(levelRecord.bestSec)}</span></div>
          <div class="summary-item"><span class="k">道具 / 复活</span><span class="v">${this.state.propsUsed} / ${this.state.revivesUsed} 次</span></div>
          <div class="summary-item"><span class="k">菜谱收集</span><span class="v">${totalCleared} / ${totalLevels} 道</span></div>
        </div>
      `,
      actions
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
