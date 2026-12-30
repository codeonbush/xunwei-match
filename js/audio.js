// Zero-dependency Web Audio engine:
// 1. Tactile wooden & marimba sound effects (SFX)
// 2. Light, cozy, relaxing Tea-House Kalimba & Acoustic Harp background music (BGM)

const NOTE_FREQ = {
  E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, C6: 1046.50
};

// 16-bar cozy progression (8 eighth-note steps per bar = 128 steps per full A+B cycle)
const CHORDS_A = [
  ['C3', 'G3', 'E4', 'B3'], // Cmaj7
  ['C3', 'G3', 'E4', 'D4'], // Cadd9
  ['A2', 'E3', 'C4', 'G3'], // Am7
  ['A2', 'E3', 'C4', 'B3'], // Am9
  ['F2', 'C3', 'A3', 'E3'], // Fmaj7
  ['F2', 'C3', 'A3', 'G3'], // Fadd9
  ['G2', 'D3', 'B3', 'E3'], // G6
  ['G2', 'D3', 'B3', 'A3']  // Gadd9
];

const CHORDS_B = [
  ['E2', 'B2', 'G3', 'D3'], // Em7
  ['A2', 'E3', 'C4', 'G3'], // Am7
  ['D3', 'A3', 'F4', 'C4'], // Dm7
  ['G2', 'D3', 'B3', 'F3'], // G7
  ['C3', 'G3', 'E4', 'B3'], // Cmaj7
  ['F2', 'C3', 'A3', 'E3'], // Fmaj7
  ['D3', 'A3', 'C4', 'G3'], // Dm11
  ['G2', 'D3', 'G3', 'B3']  // G
];

// Gentle, spacious pentatonic kalimba melody (8 steps per bar, null = breathing rest)
const MELODY_A = [
  ['E5', null, 'G5', null, 'A5', 'G5', 'E5', null],
  ['D5', null, 'E5', null, 'C5', null, null, null],
  ['E5', null, 'G5', null, 'C6', 'A5', 'G5', null],
  ['E5', null, 'D5', 'C5', 'E5', null, null, null],
  ['A5', null, 'G5', 'E5', 'D5', null, 'C5', null],
  ['D5', 'E5', 'G5', null, 'A5', null, null, null],
  ['G5', null, 'E5', 'D5', 'E5', null, 'G5', null],
  ['D5', null, null, 'E5', 'D5', null, null, null]
];

const MELODY_B = [
  ['G5', null, 'E5', null, 'D5', 'E5', 'G5', null],
  ['A5', null, 'G5', 'E5', 'C5', null, null, null],
  ['F5', null, 'E5', 'D5', 'C5', null, 'D5', null],
  ['E5', null, 'D5', null, 'B4', null, null, null],
  ['E5', null, 'G5', 'A5', 'G5', null, 'E5', null],
  ['A5', null, 'G5', 'E5', 'D5', null, 'C5', null],
  ['D5', null, 'E5', 'G5', 'E5', null, 'D5', null],
  ['C5', null, null, null, null, null, null, null]
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.bgmGain = null;
    this.bgmFilter = null;
    this.sfxEnabled = true;
    this.bgmEnabled = true;
    this.bgmRunning = false;
    this.bgmTimer = null;
    this.stepIndex = 0;
    this.nextStepTime = 0;
    this.unlocked = false;

    try {
      if (localStorage.getItem('xunwei_sfx') === 'off') this.sfxEnabled = false;
      if (localStorage.getItem('xunwei_bgm') === 'off') this.bgmEnabled = false;
    } catch (_) {}
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Warm low-pass bus for BGM so it feels velvety and cozy on phone speakers
      this.bgmFilter = this.ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.value = 2100;
      this.bgmFilter.Q.value = 0.6;

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmEnabled ? 0.55 : 0.0001;

      this.bgmFilter.connect(this.bgmGain);
      this.bgmGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlockAndStartBgm() {
    this.unlocked = true;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.bgmEnabled && !this.bgmRunning) {
      this.startBgmLoop();
    }
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    try {
      localStorage.setItem('xunwei_sfx', this.sfxEnabled ? 'on' : 'off');
    } catch (_) {}
    if (this.sfxEnabled) this.playTap();
    return this.sfxEnabled;
  }

  toggleBgm() {
    this.bgmEnabled = !this.bgmEnabled;
    try {
      localStorage.setItem('xunwei_bgm', this.bgmEnabled ? 'on' : 'off');
    } catch (_) {}

    const ctx = this.ensureContext();
    if (ctx && this.bgmGain) {
      const now = ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(this.bgmEnabled ? 0.55 : 0.0001, now, 0.08);
    }

    if (this.bgmEnabled) {
      this.startBgmLoop();
    } else {
      this.stopBgmLoop();
    }
    return this.bgmEnabled;
  }

  pauseBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.bgmRunning = false;
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resumeBgm() {
    if (!this.unlocked) return;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.bgmEnabled && !this.bgmRunning) {
      this.startBgmLoop();
    }
  }

  startBgmLoop() {
    if (!this.bgmEnabled || this.bgmRunning) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.bgmRunning = true;
    this.nextStepTime = ctx.currentTime + 0.08;

    // Lookahead scheduler for rock-solid tempo with near-zero CPU overhead
    const STEP_SEC = 0.315; // ~95 BPM eighth-note (leisurely, cheerful stroll)
    const schedule = () => {
      if (!this.bgmRunning || !this.ctx || this.ctx.state !== 'running') return;
      while (this.nextStepTime < this.ctx.currentTime + 0.25) {
        this.scheduleBgmStep(this.stepIndex, this.nextStepTime);
        this.stepIndex = (this.stepIndex + 1) % 128;
        this.nextStepTime += STEP_SEC;
      }
    };

    schedule();
    this.bgmTimer = setInterval(schedule, 90);
  }

  stopBgmLoop() {
    this.bgmRunning = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  scheduleBgmStep(step, when) {
    const bar = Math.floor(step / 8); // 0..15
    const beatInBar = step % 8;       // 0..7
    const isB = bar >= 8;
    const localBar = bar % 8;

    const chord = (isB ? CHORDS_B : CHORDS_A)[localBar];
    const melodyRow = (isB ? MELODY_B : MELODY_A)[localBar];

    // 1. Soft plucked acoustic accompaniment pattern (steps 0, 2, 3, 5, 6)
    if (beatInBar === 0) {
      this.playBgmVoice(NOTE_FREQ[chord[0]], when, 1.05, 'sine', 0.085);
      this.playBgmVoice(NOTE_FREQ[chord[2]], when + 0.025, 0.72, 'triangle', 0.042);
    } else if (beatInBar === 2) {
      this.playBgmVoice(NOTE_FREQ[chord[1]], when, 0.62, 'sine', 0.055);
    } else if (beatInBar === 4) {
      this.playBgmVoice(NOTE_FREQ[chord[2]], when, 0.68, 'triangle', 0.046);
      this.playBgmVoice(NOTE_FREQ[chord[3]], when + 0.02, 0.58, 'sine', 0.036);
    } else if (beatInBar === 6) {
      this.playBgmVoice(NOTE_FREQ[chord[1]], when, 0.52, 'sine', 0.044);
    }

    // 2. Light, cheerful kalimba melody
    const melNote = melodyRow[beatInBar];
    if (melNote && NOTE_FREQ[melNote]) {
      const freq = NOTE_FREQ[melNote];
      // Warm fundamental + tiny bell-like overtone for kalimba character
      this.playBgmVoice(freq, when, 0.58, 'triangle', 0.068);
      this.playBgmVoice(freq * 2, when, 0.14, 'sine', 0.016);
    }
  }

  playBgmVoice(freq, when, duration, type, peakGain) {
    if (!this.ctx || !this.bgmFilter) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);

    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peakGain, when + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    osc.connect(g);
    g.connect(this.bgmFilter);
    osc.start(when);
    osc.stop(when + duration + 0.03);
  }

  /* ==================== Crisp Tactile SFX ==================== */

  playTone({ freq, endFreq, duration = 0.12, type = 'triangle', gain = 0.18, delay = 0 }) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    this.playTone({ freq: 560, endFreq: 340, duration: 0.055, type: 'triangle', gain: 0.16 });
    this.playTone({ freq: 1080, endFreq: 760, duration: 0.03, type: 'sine', gain: 0.07 });
  }

  playBlocked() {
    this.playTone({ freq: 185, endFreq: 135, duration: 0.07, type: 'sine', gain: 0.11 });
  }

  playMatch(combo = 1) {
    const boost = Math.min(combo - 1, 5) * 35;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((n, idx) => {
      this.playTone({
        freq: n + boost,
        duration: 0.15,
        type: 'triangle',
        gain: 0.15,
        delay: idx * 0.05
      });
    });
  }

  playProp() {
    this.playTone({ freq: 390, endFreq: 640, duration: 0.13, type: 'sine', gain: 0.14 });
    this.playTone({ freq: 560, endFreq: 840, duration: 0.11, type: 'triangle', gain: 0.09, delay: 0.045 });
  }

  playShuffle() {
    const freqs = [330, 440, 392, 523, 587];
    freqs.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.065, type: 'triangle', gain: 0.11, delay: i * 0.042 });
    });
  }

  playDanger() {
    this.playTone({ freq: 240, endFreq: 195, duration: 0.16, type: 'sawtooth', gain: 0.06 });
  }

  playFail() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => {
      this.playTone({ freq: n, duration: 0.2, type: 'triangle', gain: 0.14, delay: i * 0.1 });
    });
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.09, 0.18, 0.28, 0.42, 0.52];
    notes.forEach((n, i) => {
      this.playTone({
        freq: n,
        duration: i === notes.length - 1 ? 0.45 : 0.18,
        type: 'triangle',
        gain: 0.17,
        delay: delays[i]
      });
    });
  }
}

export const sound = new SoundEngine();
