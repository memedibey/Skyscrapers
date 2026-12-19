export type HapticKind = 'pickup' | 'place' | 'rotate' | 'slider' | 'invalid' | 'victory';

const HAPTIC_PATTERNS: Record<HapticKind, number | number[]> = {
  pickup: 6,
  place: 11,
  rotate: 5,
  slider: 7,
  invalid: [14, 28, 14],
  victory: [14, 32, 18, 32, 28],
};

export function triggerHaptic(kind: HapticKind): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(HAPTIC_PATTERNS[kind]);
  } catch {
    // Sessizce yok say (masaüstü, iOS, headless güvenli)
  }
}
