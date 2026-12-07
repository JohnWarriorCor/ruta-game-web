import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundEffectsService } from './sound-effects.service';

describe('SoundEffectsService', () => {
  const originalAudio = globalThis.Audio;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    globalThis.Audio = originalAudio;
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('habilita la música de fondo por defecto y permite desactivarla con persistencia', () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    const audioStub = {
      loop: false,
      volume: 1,
      preload: '',
      paused: true,
      play: () => {
        audioStub.paused = false;
        return playMock();
      },
      pause: () => {
        audioStub.paused = true;
        pauseMock();
      }
    };
    globalThis.Audio = vi.fn(function () {
      return audioStub;
    }) as unknown as typeof Audio;

    const service = TestBed.inject(SoundEffectsService);

    expect(service.musicEnabled()).toBe(true);
    expect(audioStub.loop).toBe(true);
    expect(playMock).toHaveBeenCalledTimes(1);

    service.toggleMusic();
    expect(service.musicEnabled()).toBe(false);
    expect(localStorage.getItem('ruta_colombia_music_v1')).toBe('false');
    expect(pauseMock).toHaveBeenCalledTimes(1);

    service.toggleMusic();
    expect(service.musicEnabled()).toBe(true);
    expect(localStorage.getItem('ruta_colombia_music_v1')).toBe('true');
    expect(playMock).toHaveBeenCalledTimes(2);
  });

  it('respeta la preferencia guardada de música desactivada y persiste silencio de efectos', () => {
    localStorage.setItem('ruta_colombia_music_v1', 'false');
    const audioCtor = vi.fn();
    globalThis.Audio = audioCtor as unknown as typeof Audio;

    const service = TestBed.inject(SoundEffectsService);

    expect(service.musicEnabled()).toBe(false);
    expect(audioCtor).not.toHaveBeenCalled();

    expect(service.muted()).toBe(false);
    service.toggleMute();
    expect(service.muted()).toBe(true);
    expect(localStorage.getItem('ruta_colombia_muted_v1')).toBe('true');
  });
});
