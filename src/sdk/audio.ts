let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }

  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Ignore autoplay restriction errors until user gesture.
    });
  }

  return sharedAudioCtx;
}

export function playTone(
  frequency = 587.33,
  duration = 0.18,
  volume = 0.5,
  muted = false,
): void {
  if (muted || volume <= 0) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.02, now + duration);

    const peak = Math.min(Math.max(volume, 0), 1) * 0.12;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Gracefully skip audio playback if blocked or unavailable.
  }
}

export function playFestiveChime(volume = 0.5, muted = false): void {
  playTone(523.25, 0.22, volume, muted);
  setTimeout(() => playTone(659.25, 0.22, volume, muted), 70);
  setTimeout(() => playTone(783.99, 0.3, volume, muted), 140);
}
