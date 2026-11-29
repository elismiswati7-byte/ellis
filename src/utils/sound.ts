import { SoundSettings } from '../types/game';

class OceanSoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private noteIndex = 0;
  private settings: SoundSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.35,
    sfxVolume: 0.65,
  };

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateSettings(next: SoundSettings) {
    this.settings = { ...next };
    if (!this.settings.musicEnabled) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  public getSettings(): SoundSettings {
    return { ...this.settings };
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    slideToFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(Math.max(0.001, volume), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public startMusic() {
    if (!this.settings.musicEnabled || this.musicTimer !== null) return;

    // Cheerful sea-adventure pentatonic melody (C major / Nusantara marimba feel)
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99,
      659.25, 587.33, 523.25, 392.0,
    ];
    const bass = [
      261.63, 261.63, 196.0, 196.0,
      220.0, 220.0, 196.0, 196.0,
      174.61, 174.61, 261.63, 261.63,
      196.0, 196.0, 261.63, 196.0,
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.settings.musicEnabled) return;
      const ctx = this.getContext();
      if (!ctx || ctx.state !== 'running') return;

      const idx = this.noteIndex % melody.length;
      const vol = this.settings.musicVolume * 0.11;
      this.playTone(melody[idx], 0.28, 'triangle', vol);
      if (idx % 2 === 0) {
        this.playTone(bass[idx], 0.42, 'sine', vol * 0.7);
      }
      this.noteIndex++;
    }, 360);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public unlockAndStartMusic() {
    this.getContext();
    if (this.settings.musicEnabled) {
      this.startMusic();
    }
  }

  public playClick() {
    if (!this.settings.sfxEnabled) return;
    this.playTone(620, 0.08, 'sine', this.settings.sfxVolume * 0.18, 0, 780);
  }

  public playCoralTrigger() {
    if (!this.settings.sfxEnabled) return;
    const v = this.settings.sfxVolume * 0.22;
    this.playTone(523.25, 0.12, 'triangle', v, 0);
    this.playTone(783.99, 0.18, 'triangle', v, 0.08);
  }

  public playCorrect() {
    if (!this.settings.sfxEnabled) return;
    const v = this.settings.sfxVolume * 0.25;
    this.playTone(523.25, 0.12, 'triangle', v, 0);
    this.playTone(659.25, 0.12, 'triangle', v, 0.09);
    this.playTone(783.99, 0.14, 'triangle', v, 0.18);
    this.playTone(1046.5, 0.28, 'triangle', v, 0.27);
  }

  public playWrong() {
    if (!this.settings.sfxEnabled) return;
    const v = this.settings.sfxVolume * 0.22;
    this.playTone(300, 0.18, 'sawtooth', v * 0.65, 0, 220);
    this.playTone(210, 0.26, 'sawtooth', v * 0.65, 0.16, 150);
  }

  public playBoost() {
    if (!this.settings.sfxEnabled) return;
    const v = this.settings.sfxVolume * 0.2;
    this.playTone(320, 0.32, 'sine', v, 0, 880);
  }

  public playPirateAlert() {
    if (!this.settings.sfxEnabled) return;
    const v = this.settings.sfxVolume * 0.22;
    this.playTone(220, 0.18, 'square', v * 0.5, 0);
    this.playTone(260, 0.22, 'square', v * 0.5, 0.16);
  }

  public playVictory() {
    if (!this.settings.sfxEnabled) return;
    const v = this.settings.sfxVolume * 0.26;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.11, 0.22, 0.34, 0.52, 0.64];
    notes.forEach((n, i) => this.playTone(n, i === 5 ? 0.45 : 0.16, 'triangle', v, delays[i]));
  }

  public playDefeat() {
    if (!this.settings.sfxEnabled) return;
    const v = this.settings.sfxVolume * 0.22;
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => this.playTone(n, 0.26, 'sawtooth', v * 0.6, i * 0.2));
  }
}

export const soundEngine = new OceanSoundEngine();
