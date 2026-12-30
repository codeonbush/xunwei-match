// Zero-dependency Web Audio synthesizer for crisp, cozy tabletop sound effects

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    try {
      const saved = localStorage.getItem('xunwei_sound');
      if (saved === 'off') this.enabled = false;
    } catch (_) {}
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem('xunwei_sound', this.enabled ? 'on' : 'off');
    } catch (_) {}
    if (this.enabled) this.playTap();
    return this.enabled;
  }

  playTone({ freq, endFreq, duration = 0.12, type = 'triangle', gain = 0.18, delay = 0 }) {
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
    g.gain.linearRampToValueAtTime(gain, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    // Crisp wooden tile click
    this.playTone({ freq: 520, endFreq: 310, duration: 0.065, type: 'triangle', gain: 0.18 });
    this.playTone({ freq: 980, endFreq: 680, duration: 0.035, type: 'sine', gain: 0.08 });
  }

  playBlocked() {
    this.playTone({ freq: 180, endFreq: 130, duration: 0.08, type: 'sine', gain: 0.12 });
  }

  playMatch(combo = 1) {
    // Cheerful ascending pentatonic marimba chime
    const boost = Math.min(combo - 1, 5) * 35;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((n, idx) => {
      this.playTone({
        freq: n + boost,
        duration: 0.16,
        type: 'triangle',
        gain: 0.16,
        delay: idx * 0.055
      });
    });
  }

  playProp() {
    this.playTone({ freq: 380, endFreq: 620, duration: 0.14, type: 'sine', gain: 0.15 });
    this.playTone({ freq: 540, endFreq: 810, duration: 0.12, type: 'triangle', gain: 0.1, delay: 0.05 });
  }

  playShuffle() {
    const freqs = [330, 440, 392, 523, 587];
    freqs.forEach((f, i) => {
      this.playTone({ freq: f, duration: 0.07, type: 'triangle', gain: 0.12, delay: i * 0.045 });
    });
  }

  playDanger() {
    this.playTone({ freq: 240, endFreq: 195, duration: 0.18, type: 'sawtooth', gain: 0.07 });
  }

  playFail() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => {
      this.playTone({ freq: n, duration: 0.22, type: 'triangle', gain: 0.15, delay: i * 0.11 });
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
        gain: 0.18,
        delay: delays[i]
      });
    });
  }
}

export const sound = new SoundEngine();
