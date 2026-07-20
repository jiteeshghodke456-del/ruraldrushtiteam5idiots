// Deterministic PRNG so the simulated dataset is identical on every load —
// essential for a stable demo and for reproducible risk scores.

export function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32 — small, fast, seedable PRNG returning floats in [0,1). */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Gaussian-ish noise via averaging (central limit), mean 0, given stdev. */
export function noise(rng: () => number, stdev: number): number {
  const g = (rng() + rng() + rng() + rng() - 2) / 2; // ~N(0,~0.29)
  return g * stdev * 3.4;
}
