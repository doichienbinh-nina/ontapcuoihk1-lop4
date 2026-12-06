/**
 * Web Audio API synthesized game sound effects for Sky Lab Lớp 4.
 * Lightweight, zero external audio file dependencies, respects user mute toggle.
 */

class SkyLabSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click(): void {
    this.playTone(540, 0.06, 'triangle', 0.08);
    this.playTone(720, 0.05, 'sine', 0.05, 0.02);
  }

  public correct(): void {
    // Cheerful ascending Sky Lab chime (C5 -> E5 -> G5 -> C6)
    this.playTone(523.25, 0.14, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.12, 0.07);
    this.playTone(783.99, 0.16, 'triangle', 0.13, 0.14);
    this.playTone(1046.5, 0.28, 'sine', 0.14, 0.21);
  }

  public wrong(): void {
    // Gentle cartoon boing (non-harsh for elementary students)
    this.playTone(310, 0.16, 'triangle', 0.11, 0);
    this.playTone(235, 0.24, 'sine', 0.11, 0.11);
  }

  public unlock(): void {
    // Magical crystal unlock shimmer for 3-step AI guide
    this.playTone(587.33, 0.12, 'sine', 0.1, 0);
    this.playTone(880, 0.16, 'triangle', 0.11, 0.08);
    this.playTone(1174.66, 0.25, 'sine', 0.1, 0.16);
  }

  public victory(): void {
    // Joyful fanfare melody
    const notes = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.11 },
      { f: 783.99, d: 0.14, t: 0.22 },
      { f: 1046.5, d: 0.35, t: 0.35 },
      { f: 783.99, d: 0.12, t: 0.56 },
      { f: 1046.5, d: 0.45, t: 0.68 },
    ];
    for (const n of notes) {
      this.playTone(n.f, n.d, 'triangle', 0.13, n.t);
    }
  }

  public fireworks(): void {
    // Festive celebratory fanfare + shimmering firework burst arpeggios for perfect score
    this.victory();
    const sparkles = [
      { f: 1046.5, d: 0.14, t: 0.88 },
      { f: 1318.5, d: 0.16, t: 0.98 },
      { f: 1567.98, d: 0.2, t: 1.08 },
      { f: 2093.0, d: 0.35, t: 1.2 },
      { f: 1567.98, d: 0.16, t: 1.48 },
      { f: 2093.0, d: 0.42, t: 1.62 },
    ];
    for (const s of sparkles) {
      this.playTone(s.f, s.d, 'sine', 0.09, s.t);
    }
  }
}

export const soundFx = new SkyLabSoundEngine();
