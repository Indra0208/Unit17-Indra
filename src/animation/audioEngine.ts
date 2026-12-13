import { getSceneAtTime, SfxCue } from './timeline';

export interface AudioMixSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
}

export class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private masterDest: MediaStreamAudioDestinationNode | null = null;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private currentTimeProvider: (() => number) | null = null;
  private mix: AudioMixSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    voiceEnabled: false,
    musicVolume: 0.38,
    sfxVolume: 0.72,
  };
  private lastSpokenId: string | null = null;

  public init(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.masterDest = this.ctx.createMediaStreamDestination();

      this.musicGain.gain.value = this.mix.musicEnabled ? this.mix.musicVolume : 0;
      this.sfxGain.gain.value = this.mix.sfxEnabled ? this.mix.sfxVolume : 0;

      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.musicGain.connect(this.masterDest);
      this.sfxGain.connect(this.masterDest);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getRecordingStream(): MediaStream | null {
    this.init();
    return this.masterDest ? this.masterDest.stream : null;
  }

  public updateMix(next: Partial<AudioMixSettings>): void {
    this.mix = { ...this.mix, ...next };
    if (this.ctx && this.musicGain && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.setTargetAtTime(
        this.mix.musicEnabled ? this.mix.musicVolume : 0,
        now,
        0.04
      );
      this.sfxGain.gain.setTargetAtTime(
        this.mix.sfxEnabled ? this.mix.sfxVolume : 0,
        now,
        0.04
      );
    }
    if (!this.mix.voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public startMusicLoop(timeProvider: () => number): void {
    this.init();
    this.currentTimeProvider = timeProvider;
    if (this.stepTimer !== null) return;

    this.stepTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || !this.mix.musicEnabled || this.ctx.state !== 'running') {
        return;
      }
      const t = this.currentTimeProvider ? this.currentTimeProvider() : 0;
      const scene = getSceneAtTime(t);
      this.playSequencerStep(scene.mood, this.stepIndex);
      this.stepIndex = (this.stepIndex + 1) % 16;
    }, 225);
  }

  public stopMusicLoop(): void {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.lastSpokenId = null;
  }

  public speakCaption(id: string, speaker: string, text: string): void {
    if (!this.mix.voiceEnabled || id === this.lastSpokenId) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.lastSpokenId = id;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.98;
    utter.pitch = speaker === 'Пип' ? 1.32 : speaker === 'Мая' ? 1.18 : speaker === 'Сэм' ? 1.1 : 1.0;
    utter.volume = 0.85;
    window.speechSynthesis.speak(utter);
  }

  public triggerSfx(type: SfxCue['type']): void {
    if (!this.mix.sfxEnabled) return;
    const ctx = this.init();
    if (!this.sfxGain) return;
    const now = ctx.currentTime;

    switch (type) {
      case 'bell': {
        [0, 0.14].forEach((offset) => {
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const g = ctx.createGain();
          osc1.type = 'sine';
          osc2.type = 'triangle';
          osc1.frequency.setValueAtTime(1760, now + offset);
          osc2.frequency.setValueAtTime(2637, now + offset);
          g.gain.setValueAtTime(0.001, now + offset);
          g.gain.exponentialRampToValueAtTime(0.32, now + offset + 0.01);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.35);
          osc1.connect(g);
          osc2.connect(g);
          g.connect(this.sfxGain!);
          osc1.start(now + offset);
          osc2.start(now + offset);
          osc1.stop(now + offset + 0.36);
          osc2.stop(now + offset + 0.36);
        });
        break;
      }
      case 'click': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
        g.gain.setValueAtTime(0.38, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.07);
        break;
      }
      case 'boing': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(290, now + 0.28);
        g.gain.setValueAtTime(0.4, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.34);
        break;
      }
      case 'splat': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.24);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.27);
        break;
      }
      case 'shield': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(740, now + 0.11);
        osc.frequency.exponentialRampToValueAtTime(480, now + 0.26);
        g.gain.setValueAtTime(0.36, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.31);
        break;
      }
      case 'whoosh': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(720, now + 0.22);
        g.gain.setValueAtTime(0.01, now);
        g.gain.linearRampToValueAtTime(0.22, now + 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.28);
        break;
      }
      case 'chime': {
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);
          g.gain.setValueAtTime(0.24, now + idx * 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.28);
          osc.connect(g);
          g.connect(this.sfxGain!);
          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.3);
        });
        break;
      }
      case 'fanfare': {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.11);
          g.gain.setValueAtTime(0.28, now + idx * 0.11);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.52);
          osc.connect(g);
          g.connect(this.sfxGain!);
          osc.start(now + idx * 0.11);
          osc.stop(now + idx * 0.11 + 0.55);
        });
        break;
      }
    }
  }

  private playSequencerStep(mood: string, step: number): void {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    const melodies: Record<string, number[]> = {
      sunny: [523.25, 0, 659.25, 783.99, 659.25, 0, 880, 783.99, 698.46, 0, 659.25, 587.33, 523.25, 0, 587.33, 659.25],
      curious: [440, 0, 523.25, 0, 493.88, 0, 587.33, 0, 523.25, 0, 493.88, 440, 392, 0, 440, 0],
      science: [523.25, 587.25, 659.25, 0, 783.99, 0, 659.25, 587.25, 523.25, 0, 783.99, 880, 783.99, 0, 659.25, 0],
      upbeat: [523.25, 523.25, 783.99, 0, 880, 880, 783.99, 0, 698.46, 659.25, 587.33, 0, 523.25, 659.25, 783.99, 0],
      adventure: [659.25, 783.99, 880, 0, 1046.5, 0, 880, 783.99, 698.46, 783.99, 880, 659.25, 587.33, 0, 659.25, 783.99],
      warm: [523.25, 0, 659.25, 0, 587.33, 0, 783.99, 0, 698.46, 0, 659.25, 0, 587.33, 0, 523.25, 0],
      finale: [523.25, 659.25, 783.99, 1046.5, 880, 783.99, 880, 1046.5, 783.99, 659.25, 587.33, 659.25, 783.99, 880, 1046.5, 0],
    };

    const pattern = melodies[mood] || melodies.sunny;
    const note = pattern[step];

    if (note > 0) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = mood === 'curious' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(note, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.15, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.21);
    }

    if (step % 4 === 0) {
      const bassNotes = [130.81, 130.81, 174.61, 196.0];
      const bassFreq = bassNotes[Math.floor(step / 4)];
      const bass = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(bassFreq, now);
      bg.gain.setValueAtTime(0.001, now);
      bg.gain.linearRampToValueAtTime(0.17, now + 0.02);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      bass.connect(bg);
      bg.connect(this.musicGain);
      bass.start(now);
      bass.stop(now + 0.36);
    }
  }
}
