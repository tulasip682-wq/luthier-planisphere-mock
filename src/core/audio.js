/**
 * Web Audio API synthesizer for plucked string harmonics and mechanical clicks.
 */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
  }

  _ensureContext() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted && this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    } else if (!muted) {
      this.startAmbientMusic();
    }
  }

  startAmbientMusic() {
    if (this.muted || this.bgmTimer || typeof window === 'undefined') return;
    const notes = [196.0, 246.94, 293.66, 329.63, 293.66, 246.94];
    let step = 0;
    this.bgmTimer = setInterval(() => {
      if (this.muted) return;
      this.playPluck(notes[step % notes.length], 1.6, 0.035);
      step += 1;
    }, 1800);
  }

  /**
   * Subtle mechanical brass tick when rotating a ring.
   */
  playTick(pitch = 620) {
    if (this.muted) return;
    this._ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.6, now + 0.03);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /**
   * Plucked string harmonic note.
   */
  playPluck(freq = 220, duration = 1.1, volume = 0.16) {
    if (this.muted) return;
    this._ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now); // octave overtone

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 6, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.4, now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration);
    osc2.stop(now + duration);
  }

  /**
   * Chord played when a commission is completed.
   */
  playHarmonicChord(frequencies = [220, 277.18, 329.63, 440]) {
    frequencies.forEach((f, idx) => {
      setTimeout(() => this.playPluck(f, 1.8, 0.12), idx * 75);
    });
  }
}

export const audio = new AudioEngine();
