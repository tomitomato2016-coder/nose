let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0
): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors when muted or blocked
  }
}

export function playSoftClick(): void {
  playTone(520, 0.08, 'sine', 0.045);
}

export function playMatchChime(): void {
  playTone(587.33, 0.16, 'triangle', 0.065, 0);
  playTone(880, 0.22, 'triangle', 0.065, 0.08);
}

export function playCatchChime(): void {
  const jitter = 0.94 + Math.random() * 0.12;
  playTone(660 * jitter, 0.11, 'sine', 0.06, 0);
  playTone(990 * jitter, 0.14, 'triangle', 0.045, 0.05);
}

export function playRockThud(): void {
  playTone(170, 0.18, 'sawtooth', 0.055, 0);
  playTone(120, 0.2, 'sine', 0.06, 0.05);
}

export function playDiscreetCounterTone(step: number): void {
  if (step === 1) {
    playTone(523.25, 0.24, 'sine', 0.055, 0);
  } else if (step === 2) {
    playTone(523.25, 0.22, 'sine', 0.055, 0);
    playTone(659.25, 0.28, 'sine', 0.06, 0.11);
  } else {
    playTone(523.25, 0.2, 'triangle', 0.06, 0);
    playTone(659.25, 0.2, 'triangle', 0.06, 0.1);
    playTone(783.99, 0.24, 'triangle', 0.065, 0.2);
    playTone(1046.5, 0.45, 'sine', 0.08, 0.32);
  }
}

export function playRewardFanfare(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.38, 'triangle', 0.065, idx * 0.09);
  });
}
