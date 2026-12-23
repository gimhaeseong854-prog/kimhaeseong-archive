import type { TowerType } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastShotTime: Record<TowerType, number> = {
    neutrophil: 0,
    macrophage: 0,
    nk: 0,
    bcell: 0,
    dendritic: 0,
    tcell: 0,
    eosinophil: 0,
  };
  private lastHitTime = 0;
  private lastKillTime = 0;

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private ready(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.012, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playShot(kind: TowerType, level: 1 | 2 | 3 = 1): void {
    const ctx = this.ready();
    if (!ctx) return;
    const nowMs = performance.now();
    const minGap = kind === 'neutrophil' ? 65 : kind === 'eosinophil' ? 95 : 85;
    if (nowMs - this.lastShotTime[kind] < minGap) return;
    this.lastShotTime[kind] = nowMs;

    const pitchBoost = 1 + (level - 1) * 0.09;

    switch (kind) {
      case 'neutrophil':
        this.tone(540 * pitchBoost, 290 * pitchBoost, 0.075, 'triangle', 0.055);
        break;
      case 'macrophage':
        this.tone(240 * pitchBoost, 110, 0.14, 'sine', 0.075);
        this.tone(360 * pitchBoost, 180, 0.09, 'triangle', 0.035, 0.02);
        break;
      case 'nk':
        this.tone(880 * pitchBoost, 320, 0.13, 'sawtooth', 0.04);
        if (level === 3) {
          this.tone(1480, 740, 0.16, 'sine', 0.04, 0.02);
        } else {
          this.tone(1320 * pitchBoost, 660, 0.08, 'sine', 0.03);
        }
        break;
      case 'bcell':
        this.tone(680 * pitchBoost, 960 * pitchBoost, 0.11, 'sine', 0.045);
        break;
      case 'dendritic':
        this.tone(1120 * pitchBoost, 520, 0.09, 'sawtooth', 0.032);
        this.tone(760 * pitchBoost, 1280, 0.07, 'square', 0.018, 0.02);
        break;
      case 'tcell':
        this.tone(420 * pitchBoost, 660 * pitchBoost, 0.09, 'triangle', 0.045);
        this.tone(660 * pitchBoost, 340, 0.09, 'sine', 0.03, 0.04);
        break;
      case 'eosinophil':
        this.tone(480 * pitchBoost, 260, 0.08, 'sine', 0.05);
        this.tone(620 * pitchBoost, 340, 0.07, 'triangle', 0.035, 0.03);
        break;
    }
  }

  playSplash(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastHitTime < 60) return;
    this.lastHitTime = nowMs;
    this.tone(190, 75, 0.16, 'triangle', 0.085);
    this.tone(320, 120, 0.1, 'sine', 0.04);
  }

  playKill(isBoss = false): void {
    const nowMs = performance.now();
    if (!isBoss && nowMs - this.lastKillTime < 75) return;
    this.lastKillTime = nowMs;

    if (isBoss) {
      this.tone(330, 220, 0.22, 'sawtooth', 0.07);
      this.tone(523.25, 659.25, 0.18, 'triangle', 0.09, 0.08);
      this.tone(783.99, 1046.5, 0.34, 'triangle', 0.1, 0.2);
      return;
    }
    this.tone(587.33, 880, 0.09, 'sine', 0.055);
  }

  playPlace(): void {
    this.tone(320, 560, 0.1, 'triangle', 0.09);
    this.tone(520, 780, 0.09, 'sine', 0.06, 0.05);
  }

  playUpgrade(): void {
    this.tone(523.25, 523.25, 0.09, 'triangle', 0.085, 0);
    this.tone(659.25, 659.25, 0.09, 'triangle', 0.085, 0.07);
    this.tone(783.99, 1046.5, 0.18, 'triangle', 0.095, 0.14);
  }

  playSell(): void {
    this.tone(720, 540, 0.08, 'sine', 0.075, 0);
    this.tone(540, 420, 0.12, 'triangle', 0.065, 0.06);
  }

  playWaveStart(): void {
    this.tone(392, 523.25, 0.13, 'triangle', 0.085, 0);
    this.tone(523.25, 659.25, 0.18, 'triangle', 0.085, 0.11);
  }

  playBossWarning(): void {
    this.tone(240, 440, 0.24, 'sawtooth', 0.065, 0);
    this.tone(440, 220, 0.24, 'sawtooth', 0.055, 0.24);
    this.tone(240, 480, 0.26, 'sawtooth', 0.07, 0.52);
    this.tone(480, 200, 0.28, 'sawtooth', 0.055, 0.78);
  }

  playHeartDamage(): void {
    this.tone(180, 80, 0.2, 'sawtooth', 0.09, 0);
    this.tone(140, 65, 0.22, 'triangle', 0.09, 0.06);
  }

  playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.tone(f, f * 1.02, idx === 3 ? 0.42 : 0.14, 'triangle', 0.095, idx * 0.11);
    });
  }

  playDefeat(): void {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((f, idx) => {
      this.tone(f, f * 0.96, idx === 3 ? 0.45 : 0.16, 'triangle', 0.085, idx * 0.13);
    });
  }

  playClick(): void {
    this.tone(620, 740, 0.05, 'sine', 0.045);
  }

  playSelectEnemy(): void {
    this.tone(480, 640, 0.05, 'triangle', 0.045);
  }

  playError(): void {
    this.tone(210, 155, 0.11, 'square', 0.04);
  }
}

export const soundEngine = new SoundEngine();
