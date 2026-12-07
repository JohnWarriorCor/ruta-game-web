import { Injectable, signal } from '@angular/core';

export type RutaSoundEvent =
  | 'draw'
  | 'play'
  | 'hazard'
  | 'remedy'
  | 'safety'
  | 'coup_fourre'
  | 'victory';

const MUTE_STORAGE_KEY = 'ruta_colombia_muted_v1';
const MUSIC_ENABLED_STORAGE_KEY = 'ruta_colombia_music_v1';
const BGM_TRACK_PATH = 'media/colombia8bit.mp3';
const BGM_VOLUME = 0.28;

/**
 * Sintetizador ligero de efectos sonoros retro (Web Audio API) y reproductor
 * opcional de la pista musical de fondo (`media/colombia8bit.mp3`).
 */
@Injectable({ providedIn: 'root' })
export class SoundEffectsService {
  readonly muted = signal<boolean>(this.loadBoolean(MUTE_STORAGE_KEY, false));
  readonly musicEnabled = signal<boolean>(this.loadBoolean(MUSIC_ENABLED_STORAGE_KEY, true));

  private ctx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private unlockListenersBound = false;

  private readonly handleUserUnlock = (): void => {
    if (!this.musicEnabled()) {
      this.unbindUnlockListeners();
      return;
    }
    this.tryPlayMusic();
  };

  constructor() {
    if (this.musicEnabled()) {
      this.bindUnlockListeners();
      this.tryPlayMusic();
    }
  }

  toggleMute(): void {
    const next = !this.muted();
    this.muted.set(next);
    this.saveBoolean(MUTE_STORAGE_KEY, next);
  }

  toggleMusic(): void {
    const next = !this.musicEnabled();
    this.musicEnabled.set(next);
    this.saveBoolean(MUSIC_ENABLED_STORAGE_KEY, next);

    if (next) {
      this.tryPlayMusic();
    } else {
      this.pauseMusic();
    }
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (!this.bgmAudio) {
      const audio = new Audio(BGM_TRACK_PATH);
      audio.loop = true;
      audio.volume = BGM_VOLUME;
      audio.preload = 'auto';
      this.bgmAudio = audio;
    }
    return this.bgmAudio;
  }

  private tryPlayMusic(): void {
    if (!this.musicEnabled()) {
      return;
    }
    const audio = this.ensureBgmAudio();
    if (!audio || !audio.paused) {
      return;
    }
    try {
      const result = audio.play();
      if (result && typeof result.then === 'function') {
        void result
          .then(() => {
            this.unbindUnlockListeners();
          })
          .catch(() => {
            // Autoplay bloqueado hasta la primera interacción del jugador
            this.bindUnlockListeners();
          });
      } else {
        this.unbindUnlockListeners();
      }
    } catch {
      this.bindUnlockListeners();
    }
  }

  private pauseMusic(): void {
    this.unbindUnlockListeners();
    if (this.bgmAudio && !this.bgmAudio.paused) {
      try {
        this.bgmAudio.pause();
      } catch {
        // Ignorar
      }
    }
  }

  private bindUnlockListeners(): void {
    if (this.unlockListenersBound || typeof window === 'undefined') {
      return;
    }
    this.unlockListenersBound = true;
    window.addEventListener('pointerdown', this.handleUserUnlock, { passive: true });
    window.addEventListener('keydown', this.handleUserUnlock, { passive: true });
  }

  private unbindUnlockListeners(): void {
    if (!this.unlockListenersBound || typeof window === 'undefined') {
      return;
    }
    this.unlockListenersBound = false;
    window.removeEventListener('pointerdown', this.handleUserUnlock);
    window.removeEventListener('keydown', this.handleUserUnlock);
  }

  play(event: RutaSoundEvent): void {
    if (this.muted() || typeof window === 'undefined') {
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      switch (event) {
        case 'draw':
          this.tone(420, 0.05, 'triangle', 0.08, now);
          break;
        case 'play':
          this.tone(520, 0.07, 'triangle', 0.1, now);
          this.tone(660, 0.07, 'triangle', 0.08, now + 0.05);
          break;
        case 'remedy':
          this.tone(440, 0.08, 'sine', 0.1, now);
          this.tone(587, 0.1, 'sine', 0.1, now + 0.07);
          break;
        case 'hazard':
          this.tone(240, 0.12, 'sawtooth', 0.08, now);
          this.tone(185, 0.15, 'sawtooth', 0.08, now + 0.1);
          break;
        case 'safety':
          this.tone(523.25, 0.09, 'triangle', 0.11, now);
          this.tone(659.25, 0.09, 'triangle', 0.11, now + 0.08);
          this.tone(783.99, 0.14, 'triangle', 0.11, now + 0.16);
          break;
        case 'coup_fourre':
          this.tone(587.33, 0.08, 'square', 0.09, now);
          this.tone(880, 0.1, 'square', 0.1, now + 0.07);
          this.tone(1046.5, 0.18, 'triangle', 0.12, now + 0.15);
          break;
        case 'victory':
          this.tone(523.25, 0.1, 'triangle', 0.12, now);
          this.tone(659.25, 0.1, 'triangle', 0.12, now + 0.1);
          this.tone(783.99, 0.1, 'triangle', 0.12, now + 0.2);
          this.tone(1046.5, 0.28, 'triangle', 0.14, now + 0.3);
          break;
      }
    } catch {
      // Ignorar silenciosamente si el navegador bloquea audio sin gesto previo
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number
  ): void {
    if (!this.ctx) {
      return;
    }
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private loadBoolean(key: string, fallback: boolean): boolean {
    try {
      if (typeof localStorage === 'undefined') {
        return fallback;
      }
      const raw = localStorage.getItem(key);
      if (raw === null) {
        return fallback;
      }
      return raw === 'true';
    } catch {
      return fallback;
    }
  }

  private saveBoolean(key: string, value: boolean): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, String(value));
      }
    } catch {
      // Ignorar
    }
  }
}
