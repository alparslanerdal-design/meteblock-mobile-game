/**
 * Cozy Kalimba / Marimba Web Audio Synthesizer
 * Zero external audio files needed — instant response, tiny bundle size, relaxing tones.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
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

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPickup() {
    this.playTone(392, 0.09, 'sine', 0.09);
  }

  playPlace() {
    this.playTone(293.66, 0.11, 'triangle', 0.14);
    this.playTone(440, 0.08, 'sine', 0.07, 0.02);
  }

  playClear(lines: number, streak: number) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const count = Math.min(scale.length, 2 + lines + Math.min(streak, 2));
    for (let i = 0; i < count; i++) {
      this.playTone(scale[i], 0.28, 'sine', 0.13, i * 0.055);
    }
  }

  playBomb() {
    this.playTone(150, 0.25, 'triangle', 0.18);
    this.playTone(95, 0.3, 'sine', 0.16, 0.04);
    this.playTone(523.25, 0.16, 'sine', 0.09, 0.1);
  }

  playCoin() {
    this.playTone(987.77, 0.12, 'sine', 0.1);
    this.playTone(1318.51, 0.22, 'sine', 0.11, 0.07);
  }

  playGameOver() {
    this.playTone(392, 0.2, 'sine', 0.11, 0);
    this.playTone(329.63, 0.22, 'sine', 0.11, 0.14);
    this.playTone(261.63, 0.36, 'sine', 0.11, 0.28);
  }

  playClick() {
    this.playTone(580, 0.05, 'sine', 0.06);
  }
}

export const sound = new SoundEngine();
