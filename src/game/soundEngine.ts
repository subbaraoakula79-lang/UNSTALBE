/**
 * Single-player Lobby-only BGM controller & independent SFX engine for UNSTABLE (Web).
 *
 * Music Rules (Strict — synchronized with Godot AudioManager.gd):
 * - NEVER generates or plays procedural/fake replacement background music.
 * - Loads ONLY a real supplied Lobby music asset when explicitly supplied or placed at:
 *     /assets/audio/lobby_music.ogg | .mp3 | .wav
 * - Plays & loops ONLY in screen context 'lobby' (Main Lobby / Main Menu).
 * - Fades out and stops on every other screen (loading, gameplay, level_select,
 *   character_select, settings, touch_studio, progress, pause, game_over, level_complete).
 * - Prevents duplicate playback and pauses cleanly on tab/window hide or focus loss.
 * - musicVolume controls Lobby BGM only; sfxVolume independently controls all SFX.
 */

export type AudioScreenContext =
  | 'loading'
  | 'lobby'
  | 'level_select'
  | 'character_select'
  | 'settings'
  | 'touch_studio'
  | 'progress'
  | 'gameplay'
  | 'pause'
  | 'game_over'
  | 'level_complete';

export interface LobbyMusicDecisionInput {
  screenContext: AudioScreenContext;
  appPaused: boolean;
  isMuted: boolean;
  musicVolume: number;
  lobbyMusicAssetReady: boolean;
}

export const SUPPLIED_LOBBY_MUSIC_URL =
  '/assets/aistudio/the_geometry_of_stone_20261214123254_72c98d2b.mp3';

export const LOBBY_MUSIC_CANDIDATE_URLS: readonly string[] = [
  SUPPLIED_LOBBY_MUSIC_URL,
  '/assets/audio/lobby_music.ogg',
  '/assets/audio/lobby_music.mp3',
  '/assets/audio/lobby_music.wav',
];

export const SUPPLIED_JUMP_SFX_URL = '/assets/audio/jump_sfx.wav';

export const JUMP_SFX_CANDIDATE_URLS: readonly string[] = [
  SUPPLIED_JUMP_SFX_URL,
  '/assets/audio/jump_sfx.mp3',
  '/assets/audio/jump_sfx.ogg',
];

export const SUPPLIED_DEATH_SFX_URL = '/assets/audio/death_sfx.mp3';

export const DEATH_SFX_CANDIDATE_URLS: readonly string[] = [
  SUPPLIED_DEATH_SFX_URL,
  '/assets/audio/death_sfx.ogg',
  '/assets/audio/death_sfx.wav',
];

export const SUPPLIED_BUTTON_TAP_SFX_URL = '/assets/audio/button_tap.mp3';

export const BUTTON_TAP_SFX_CANDIDATE_URLS: readonly string[] = [
  SUPPLIED_BUTTON_TAP_SFX_URL,
  '/assets/audio/button_tap.ogg',
  '/assets/audio/button_tap.wav',
];

export function shouldLobbyMusicPlay(state: LobbyMusicDecisionInput): boolean {
  if (state.appPaused || state.isMuted) return false;
  if (state.screenContext !== 'lobby') return false;
  if (!state.lobbyMusicAssetReady) return false;
  return state.musicVolume > 0.01;
}

export function resolveAudioScreenContext(
  isBootLoading: boolean,
  shellState: 'title' | 'playing' | 'paused' | 'gameover' | 'level_clear',
  activeModal:
    | 'NONE'
    | 'WORLD_LEVEL_SELECT'
    | 'WORLD_MAP'
    | 'CHARACTER_SELECT'
    | 'SETTINGS'
    | 'TOUCH_STUDIO'
    | 'PROGRESS'
    | 'APK_DOWNLOAD'
): AudioScreenContext {
  if (isBootLoading) return 'loading';
  if (activeModal === 'TOUCH_STUDIO') return 'touch_studio';
  if (activeModal === 'SETTINGS') return 'settings';
  if (activeModal === 'WORLD_LEVEL_SELECT' || activeModal === 'WORLD_MAP') {
    return 'level_select';
  }
  if (activeModal === 'CHARACTER_SELECT') return 'character_select';
  if (activeModal === 'PROGRESS' || activeModal === 'APK_DOWNLOAD') {
    return 'progress';
  }
  if (shellState === 'title') return 'lobby';
  if (shellState === 'paused') return 'pause';
  if (shellState === 'gameover') return 'game_over';
  if (shellState === 'level_clear') return 'level_complete';
  return 'gameplay';
}

const BGM_FADE_IN_MS = 350;
const BGM_FADE_OUT_MS = 250;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted = false;
  private musicVolume = 0.8;
  private sfxVolume = 0.9;
  private vibrationEnabled = true;

  private screenContext: AudioScreenContext = 'loading';
  private appPaused = false;
  private lobbyMusicAssetReady = false;
  private lobbyMusicAssetUrl: string | null = null;
  private lobbyAudio: HTMLAudioElement | null = null;
  private fadeRafId: number | null = null;
  private pendingGestureUnlock = false;
  private jumpAudioBuffer: AudioBuffer | null = null;
  private jumpAudioLoading = false;
  private jumpAudioUrl: string = SUPPLIED_JUMP_SFX_URL;
  private deathAudioBuffer: AudioBuffer | null = null;
  private deathAudioLoading = false;
  private deathAudioUrl: string = SUPPLIED_DEATH_SFX_URL;
  private buttonTapAudioBuffer: AudioBuffer | null = null;
  private buttonTapAudioLoading = false;
  private buttonTapRawBytes: ArrayBuffer | null = null;
  private buttonTapAudioUrl: string = SUPPLIED_BUTTON_TAP_SFX_URL;

  private playHtmlAudioOneShot(url: string, volume: number): void {
    if (typeof Audio === 'undefined') return;
    try {
      const el = new Audio(url);
      el.volume = Math.max(0, Math.min(1, volume));
      el.preload = 'auto';
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Ignore in headless/non-audio environments
    }
  }

  public prefetchSfxAssets(): void {
    if (typeof fetch !== 'function') return;
    if (!this.buttonTapRawBytes && !this.buttonTapAudioBuffer) {
      fetch(this.buttonTapAudioUrl)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => {
          if (buf) {
            this.buttonTapRawBytes = buf;
            if (this.ctx) {
              this.preloadButtonTapSfx(this.ctx);
            }
          }
        })
        .catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public configure(musicVol: number, sfxVol: number, vibrate: boolean): void {
    this.musicVolume = Math.max(0, Math.min(1, musicVol));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    this.vibrationEnabled = vibrate;
    this.syncLobbyMusicState(false);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.syncLobbyMusicState(true);
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getScreenContext(): AudioScreenContext {
    return this.screenContext;
  }

  public isLobbyMusicAssetReady(): boolean {
    return this.lobbyMusicAssetReady;
  }

  public getLobbyMusicAssetUrl(): string | null {
    return this.lobbyMusicAssetUrl;
  }

  public shouldPlayLobbyMusicNow(): boolean {
    return shouldLobbyMusicPlay({
      screenContext: this.screenContext,
      appPaused: this.appPaused,
      isMuted: this.isMuted,
      musicVolume: this.musicVolume,
      lobbyMusicAssetReady: this.lobbyMusicAssetReady,
    });
  }

  /**
   * Registers the user's supplied Lobby music asset URL without generating any fake music.
   */
  public registerSuppliedLobbyMusic(assetUrl: string | null): void {
    this.cancelFade();
    if (!assetUrl) {
      this.lobbyMusicAssetReady = false;
      this.lobbyMusicAssetUrl = null;
      if (this.lobbyAudio) {
        this.lobbyAudio.pause();
        this.lobbyAudio.currentTime = 0;
        this.lobbyAudio.removeAttribute('src');
        this.lobbyAudio.load();
      }
      return;
    }

    const isSameUrl = this.lobbyMusicAssetUrl === assetUrl;
    this.lobbyMusicAssetUrl = assetUrl;
    this.lobbyMusicAssetReady = true;

    if (typeof Audio !== 'undefined') {
      if (!this.lobbyAudio) {
        this.lobbyAudio = new Audio();
        this.lobbyAudio.loop = true;
        this.lobbyAudio.preload = 'auto';
      }
      if (!isSameUrl || !this.lobbyAudio.getAttribute('src')) {
        this.lobbyAudio.pause();
        this.lobbyAudio.src = assetUrl;
        this.lobbyAudio.loop = true;
        this.lobbyAudio.currentTime = 0;
      }
    }
    this.syncLobbyMusicState(false);
  }

  public setScreenContext(nextContext: AudioScreenContext, immediate = false): void {
    this.screenContext = nextContext;
    this.syncLobbyMusicState(immediate);
  }

  public setAppPaused(paused: boolean): void {
    this.appPaused = paused;
    if (paused) {
      this.cancelFade();
      if (this.lobbyAudio && !this.lobbyAudio.paused) {
        this.lobbyAudio.pause();
      }
    } else {
      this.syncLobbyMusicState(false);
    }
  }

  public notifyUserGesture(): void {
    const ctx = this.ensureContext();
    if (ctx) {
      this.preloadJumpSfx(ctx);
      this.preloadDeathSfx(ctx);
      this.preloadButtonTapSfx(ctx);
    }
    if (
      this.shouldPlayLobbyMusicNow() &&
      (this.pendingGestureUnlock || (this.lobbyAudio && this.lobbyAudio.paused))
    ) {
      this.pendingGestureUnlock = false;
      this.syncLobbyMusicState(false);
    }
  }

  public getJumpSfxUrl(): string {
    return this.jumpAudioUrl;
  }

  public getDeathSfxUrl(): string {
    return this.deathAudioUrl;
  }

  public getButtonTapSfxUrl(): string {
    return this.buttonTapAudioUrl;
  }

  private preloadJumpSfx(ctx: AudioContext): void {
    if (this.jumpAudioBuffer || this.jumpAudioLoading || typeof fetch !== 'function') {
      return;
    }
    this.jumpAudioLoading = true;
    fetch(this.jumpAudioUrl)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf ? ctx.decodeAudioData(buf.slice(0)) : null))
      .then((decoded) => {
        if (decoded) {
          this.jumpAudioBuffer = decoded;
        }
      })
      .catch(() => {
        // Gracefully use bouncy Web Audio fallback if decode fails
      })
      .finally(() => {
        this.jumpAudioLoading = false;
      });
  }

  private preloadDeathSfx(ctx: AudioContext): void {
    if (this.deathAudioBuffer || this.deathAudioLoading || typeof fetch !== 'function') {
      return;
    }
    this.deathAudioLoading = true;
    fetch(this.deathAudioUrl)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf ? ctx.decodeAudioData(buf.slice(0)) : null))
      .then((decoded) => {
        if (decoded) {
          this.deathAudioBuffer = decoded;
        }
      })
      .catch(() => {
        // Gracefully fall back to mechanical impact synth if decode fails
      })
      .finally(() => {
        this.deathAudioLoading = false;
      });
  }

  private preloadButtonTapSfx(ctx: AudioContext): void {
    if (this.buttonTapAudioBuffer || this.buttonTapAudioLoading) {
      return;
    }
    this.buttonTapAudioLoading = true;
    const rawPromise = this.buttonTapRawBytes
      ? Promise.resolve(this.buttonTapRawBytes)
      : typeof fetch === 'function'
      ? fetch(this.buttonTapAudioUrl).then((res) => (res.ok ? res.arrayBuffer() : null))
      : Promise.resolve(null);

    rawPromise
      .then((buf) => {
        if (!buf) return null;
        this.buttonTapRawBytes = buf;
        return ctx.decodeAudioData(buf.slice(0));
      })
      .then((decoded) => {
        if (decoded) {
          this.buttonTapAudioBuffer = decoded;
        }
      })
      .catch(() => {
        // Gracefully fall back if decode fails
      })
      .finally(() => {
        this.buttonTapAudioLoading = false;
      });
  }

  private cancelFade(): void {
    if (this.fadeRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.fadeRafId);
    }
    this.fadeRafId = null;
  }

  private animateAudioVolume(
    audio: HTMLAudioElement,
    targetVol: number,
    durationMs: number,
    onDone?: () => void
  ): void {
    this.cancelFade();
    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    if (durationMs <= 0 || typeof requestAnimationFrame !== 'function') {
      audio.volume = clampedTarget;
      onDone?.();
      return;
    }

    const startVol = audio.volume;
    const startTs = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - startTs) / durationMs);
      audio.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * t));
      if (t < 1) {
        this.fadeRafId = requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        onDone?.();
      }
    };
    this.fadeRafId = requestAnimationFrame(step);
  }

  private syncLobbyMusicState(immediate: boolean): void {
    const audio = this.lobbyAudio;
    if (!audio) return;

    if (!this.shouldPlayLobbyMusicNow()) {
      this.pendingGestureUnlock = false;
      if (audio.paused) {
        this.cancelFade();
        audio.volume = 0;
        return;
      }
      if (immediate) {
        this.cancelFade();
        audio.volume = 0;
        audio.pause();
        audio.currentTime = 0;
      } else {
        this.animateAudioVolume(audio, 0, BGM_FADE_OUT_MS, () => {
          if (!this.shouldPlayLobbyMusicNow() && this.lobbyAudio) {
            this.lobbyAudio.pause();
            this.lobbyAudio.currentTime = 0;
          }
        });
      }
      return;
    }

    const targetVol = Math.max(0, Math.min(1, this.musicVolume));
    audio.loop = true;

    if (audio.paused) {
      audio.volume = immediate ? targetVol : 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!this.shouldPlayLobbyMusicNow()) {
              audio.pause();
              audio.volume = 0;
              return;
            }
            if (!immediate) {
              this.animateAudioVolume(audio, targetVol, BGM_FADE_IN_MS);
            }
          })
          .catch(() => {
            // Browser blocked autoplay until first user gesture
            this.pendingGestureUnlock = true;
          });
      } else if (!immediate) {
        this.animateAudioVolume(audio, targetVol, BGM_FADE_IN_MS);
      }
    } else {
      // Already playing seamlessly — adjust volume without restarting or duplicating
      this.animateAudioVolume(audio, targetVol, immediate ? 0 : 140);
    }
  }

  private vibrate(ms: number): void {
    if (!this.vibrationEnabled || this.isMuted) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(ms);
      } catch {
        // Ignore on unsupported browsers
      }
    }
  }

  private noiseBuffer: AudioBuffer | null = null;

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  public playEvent(eventName: string): void {
    if (this.isMuted || this.sfxVolume <= 0.01) return;
    if (eventName === 'spike_spark') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pitchJitter = 1 + (Math.random() * 0.1 - 0.05);
    const vol = this.sfxVolume * 0.22;

    switch (eventName) {
      case 'ui_click': {
        if (this.buttonTapAudioBuffer && ctx.state === 'running') {
          const src = ctx.createBufferSource();
          src.buffer = this.buttonTapAudioBuffer;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(Math.max(0.0001, this.sfxVolume * 0.9), now);
          src.connect(gain);
          gain.connect(ctx.destination);
          src.start(now);
        } else {
          this.preloadButtonTapSfx(ctx);
          this.playHtmlAudioOneShot(this.buttonTapAudioUrl, this.sfxVolume * 0.9);
        }
        break;
      }
      case 'ui_back': {
        if (this.buttonTapAudioBuffer && ctx.state === 'running') {
          const src = ctx.createBufferSource();
          src.buffer = this.buttonTapAudioBuffer;
          src.playbackRate.setValueAtTime(0.94, now);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(Math.max(0.0001, this.sfxVolume * 0.85), now);
          src.connect(gain);
          gain.connect(ctx.destination);
          src.start(now);
        } else {
          this.preloadButtonTapSfx(ctx);
          this.playHtmlAudioOneShot(this.buttonTapAudioUrl, this.sfxVolume * 0.85);
        }
        break;
      }
      case 'jump': {
        if (this.jumpAudioBuffer) {
          const src = ctx.createBufferSource();
          src.buffer = this.jumpAudioBuffer;
          src.playbackRate.setValueAtTime(1 + (Math.random() * 0.06 - 0.03), now);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(Math.max(0.001, this.sfxVolume * 0.65), now);
          src.connect(gain);
          gain.connect(ctx.destination);
          src.start(now);
        } else {
          this.preloadJumpSfx(ctx);
          // Matching bouncy upward jump fallback while WAV decodes
          this.tone(ctx, 'sine', 220 * pitchJitter, 860 * pitchJitter, 0.21, vol * 1.15, now);
          this.tone(ctx, 'triangle', 440 * pitchJitter, 1120 * pitchJitter, 0.14, vol * 0.35, now + 0.02);
        }
        break;
      }
      case 'land': {
        this.tone(ctx, 'triangle', 155 * pitchJitter, 62 * pitchJitter, 0.038, vol * 0.55, now);
        this.noiseBurst(ctx, 0.03, vol * 0.14, now, 350);
        break;
      }
      case 'respawn':
      case 'restart': {
        this.tone(ctx, 'triangle', 260, 540, 0.095, vol * 0.62, now);
        break;
      }
      case 'bounce': {
        this.tone(ctx, 'triangle', 260 * pitchJitter, 720 * pitchJitter, 0.12, vol * 0.85, now);
        this.vibrate(15);
        break;
      }
      case 'crumble': {
        this.tone(ctx, 'triangle', 175, 64, 0.11, vol * 0.68, now);
        this.noiseBurst(ctx, 0.09, vol * 0.34, now, 420);
        break;
      }
      case 'crush_slam': {
        this.tone(ctx, 'triangle', 140, 45, 0.16, vol * 1.15, now);
        this.noiseBurst(ctx, 0.11, vol * 0.48, now, 280);
        this.vibrate(35);
        break;
      }
      case 'teleport': {
        this.tone(ctx, 'sine', 340, 880, 0.12, vol * 0.85, now);
        break;
      }
      case 'warning':
      case 'chaos_warning': {
        this.tone(ctx, 'sawtooth', 260, 380, 0.11, vol * 0.85, now);
        this.tone(ctx, 'sawtooth', 280, 420, 0.11, vol * 0.85, now + 0.12);
        break;
      }
      case 'chaos_shift': {
        this.tone(ctx, 'triangle', 190, 85, 0.16, vol * 1.0, now);
        this.vibrate(30);
        break;
      }
      case 'door_appear': {
        this.tone(ctx, 'sine', 420, 620, 0.11, vol * 0.78, now);
        this.tone(ctx, 'triangle', 620, 740, 0.11, vol * 0.55, now + 0.05);
        break;
      }
      case 'door_vanish': {
        this.tone(ctx, 'sawtooth', 420, 150, 0.13, vol * 0.75, now);
        this.noiseBurst(ctx, 0.08, vol * 0.25, now, 900);
        this.vibrate(18);
        break;
      }
      case 'door_open':
      case 'door_unlock': {
        this.tone(ctx, 'triangle', 320, 680, 0.095, vol * 0.82, now);
        this.tone(ctx, 'sine', 540, 880, 0.13, vol * 0.75, now + 0.07);
        this.vibrate(20);
        break;
      }
      case 'door_close': {
        this.tone(ctx, 'triangle', 260, 110, 0.12, vol * 0.8, now);
        this.noiseBurst(ctx, 0.055, vol * 0.28, now, 500);
        break;
      }
      case 'level_complete': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          this.tone(ctx, 'triangle', freq, freq * 1.01, 0.12, vol * 0.85, now + idx * 0.075);
        });
        this.vibrate(50);
        break;
      }
      case 'trap_warning': {
        this.tone(ctx, 'triangle', 520, 720, 0.065, vol * 0.75, now);
        this.vibrate(15);
        break;
      }
      case 'trap_activate': {
        this.tone(ctx, 'triangle', 310, 130, 0.085, vol * 0.85, now);
        this.noiseBurst(ctx, 0.05, vol * 0.26, now, 800);
        this.vibrate(20);
        break;
      }
      case 'spike_emerge': {
        this.tone(ctx, 'triangle', 940 * pitchJitter, 1420 * pitchJitter, 0.055, vol * 0.85, now);
        this.noiseBurst(ctx, 0.045, vol * 0.42, now, 1800);
        this.vibrate(20);
        break;
      }
      case 'trident_thrust': {
        this.tone(ctx, 'sawtooth', 380 * pitchJitter, 115 * pitchJitter, 0.11, vol * 0.9, now);
        this.noiseBurst(ctx, 0.08, vol * 0.42, now, 950);
        this.vibrate(30);
        break;
      }
      case 'blade_chase': {
        this.tone(ctx, 'sawtooth', 210 * pitchJitter, 620 * pitchJitter, 0.14, vol * 0.88, now);
        this.noiseBurst(ctx, 0.1, vol * 0.34, now, 1300);
        this.vibrate(30);
        break;
      }
      case 'room_rotate': {
        this.tone(ctx, 'triangle', 220, 440, 0.2, vol * 0.85, now);
        this.vibrate(25);
        break;
      }
      case 'checkpoint': {
        this.tone(ctx, 'sine', 523.25, 659.25, 0.09, vol * 0.8, now);
        this.tone(ctx, 'sine', 659.25, 783.99, 0.13, vol * 0.8, now + 0.075);
        break;
      }
      case 'player_death': {
        if (this.deathAudioBuffer) {
          const src = ctx.createBufferSource();
          src.buffer = this.deathAudioBuffer;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(Math.max(0.0001, this.sfxVolume * 0.85), now);
          src.connect(gain);
          gain.connect(ctx.destination);
          src.start(now);
        } else {
          this.preloadDeathSfx(ctx);
          this.tone(ctx, 'sawtooth', 210, 58, 0.135, vol * 1.1, now);
          this.tone(ctx, 'triangle', 120, 42, 0.15, vol * 0.95, now + 0.03);
          this.noiseBurst(ctx, 0.12, vol * 0.65, now, 650);
        }
        this.vibrate(55);
        break;
      }
      default:
        break;
    }
  }

  private noiseBurst(
    ctx: AudioContext,
    duration: number,
    gainPeak: number,
    startTime: number,
    hpFreq = 700
  ): void {
    if (gainPeak <= 0.0005) return;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(hpFreq, startTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }

  private tone(
    ctx: AudioContext,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    gainPeak: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }
}

export const soundEngine = new SoundEngine();
