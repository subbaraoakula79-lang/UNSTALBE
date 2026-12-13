import { WorldId } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted = false;
  private musicVolume = 0.8;
  private sfxVolume = 0.9;
  private vibrationEnabled = true;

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
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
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

  public playEvent(eventName: string): void {
    if (this.isMuted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pitchJitter = 1 + (Math.random() * 0.14 - 0.07);
    const vol = this.sfxVolume * 0.22;

    switch (eventName) {
      case 'jump': {
        this.tone(ctx, 'square', 230 * pitchJitter, 490 * pitchJitter, 0.11, vol * 0.8, now);
        break;
      }
      case 'land': {
        this.tone(ctx, 'triangle', 140 * pitchJitter, 65 * pitchJitter, 0.07, vol * 0.7, now);
        break;
      }
      case 'bounce': {
        this.tone(ctx, 'triangle', 260 * pitchJitter, 690 * pitchJitter, 0.14, vol * 0.9, now);
        this.vibrate(15);
        break;
      }
      case 'crumble': {
        this.tone(ctx, 'sawtooth', 160, 72, 0.12, vol * 0.7, now);
        break;
      }
      case 'crush_slam': {
        this.tone(ctx, 'triangle', 140, 48, 0.18, vol * 1.15, now);
        this.vibrate(35);
        break;
      }
      case 'teleport': {
        this.tone(ctx, 'sine', 340, 880, 0.13, vol * 0.9, now);
        break;
      }
      case 'warning':
      case 'chaos_warning': {
        this.tone(ctx, 'sawtooth', 260, 380, 0.12, vol * 0.95, now);
        this.tone(ctx, 'sawtooth', 280, 420, 0.12, vol * 0.95, now + 0.13);
        break;
      }
      case 'chaos_shift': {
        this.tone(ctx, 'triangle', 190, 85, 0.18, vol * 1.1, now);
        this.vibrate(35);
        break;
      }
      case 'fragment': {
        this.tone(ctx, 'sine', 587.33, 880, 0.1, vol, now);
        this.tone(ctx, 'sine', 880, 1174.66, 0.16, vol, now + 0.08);
        break;
      }
      case 'door_appear': {
        this.tone(ctx, 'sine', 392, 587.33, 0.14, vol * 0.85, now);
        break;
      }
      case 'door_vanish': {
        this.tone(ctx, 'sawtooth', 420, 170, 0.18, vol * 0.85, now);
        this.vibrate(18);
        break;
      }
      case 'door_open':
      case 'door_unlock': {
        this.tone(ctx, 'square', 440, 554.37, 0.1, vol * 0.9, now);
        this.tone(ctx, 'square', 554.37, 659.25, 0.1, vol * 0.9, now + 0.08);
        this.tone(ctx, 'square', 659.25, 880, 0.16, vol, now + 0.16);
        this.vibrate(25);
        break;
      }
      case 'door_close': {
        this.tone(ctx, 'triangle', 320, 140, 0.15, vol * 0.85, now);
        break;
      }
      case 'level_complete': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          this.tone(ctx, 'square', freq, freq * 1.02, 0.14, vol, now + idx * 0.08);
        });
        this.vibrate(60);
        break;
      }
      case 'ability_pulse': {
        this.tone(ctx, 'sine', 360, 720, 0.18, vol * 0.75, now);
        break;
      }
      case 'trap_warning': {
        this.tone(ctx, 'sawtooth', 420, 580, 0.08, vol * 0.85, now);
        this.tone(ctx, 'sawtooth', 420, 580, 0.08, vol * 0.85, now + 0.09);
        this.vibrate(20);
        break;
      }
      case 'trap_activate':
      case 'spike_emerge': {
        this.tone(ctx, 'square', 180, 390, 0.11, vol, now);
        this.vibrate(25);
        break;
      }
      case 'trident_thrust':
      case 'blade_chase': {
        this.tone(ctx, 'sawtooth', 145 * pitchJitter, 680 * pitchJitter, 0.18, vol * 1.1, now);
        this.tone(ctx, 'sawtooth', 220 * pitchJitter, 860 * pitchJitter, 0.15, vol * 0.65, now + 0.03);
        this.tone(ctx, 'square', 340 * pitchJitter, 520 * pitchJitter, 0.14, vol * 0.65, now + 0.07);
        this.vibrate(35);
        break;
      }
      case 'room_rotate': {
        this.tone(ctx, 'triangle', 220, 440, 0.22, vol * 0.9, now);
        this.vibrate(25);
        break;
      }
      case 'checkpoint': {
        this.tone(ctx, 'sine', 523.25, 659.25, 0.1, vol * 0.85, now);
        this.tone(ctx, 'sine', 659.25, 783.99, 0.14, vol * 0.85, now + 0.08);
        break;
      }
      case 'boss_phase': {
        this.tone(ctx, 'sawtooth', 140, 280, 0.18, vol * 1.1, now);
        this.tone(ctx, 'square', 220, 110, 0.2, vol * 0.95, now + 0.12);
        this.vibrate(45);
        break;
      }
      case 'player_death': {
        this.tone(ctx, 'sawtooth', 320, 110, 0.18, vol * 1.15, now);
        this.tone(ctx, 'square', 160, 65, 0.22, vol * 1.1, now + 0.12);
        this.vibrate(75);
        break;
      }
      default:
        break;
    }
  }

  public playWorldChord(worldId: WorldId): void {
    if (this.isMuted || this.musicVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = this.musicVolume * 0.07;

    const chords: Record<WorldId, number[]> = {
      world_01: [261.63, 329.63, 392.0],
      world_02: [293.66, 349.23, 440.0],
      world_03: [246.94, 311.13, 369.99],
      world_04: [220.0, 277.18, 329.63],
    };
    const notes = chords[worldId] || chords.world_01;
    notes.forEach((f, i) => {
      this.tone(ctx, 'triangle', f, f, 0.35, vol, now + i * 0.06);
    });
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
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }
}

export const soundEngine = new SoundEngine();
