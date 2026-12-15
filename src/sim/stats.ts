/** Small statistics helpers for the simulation report. Pure. */

export interface Summary {
  count: number;
  min: number;
  p10: number;
  median: number;
  mean: number;
  p90: number;
  max: number;
  stdDev: number;
}

/** Value at quantile q (0–1) of an already-sorted array, by linear interpolation. */
export const quantile = (sorted: number[], q: number): number => {
  if (sorted.length === 0) return NaN;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
};

export const summarize = (values: number[]): Summary => {
  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  if (count === 0) {
    return { count, min: NaN, p10: NaN, median: NaN, mean: NaN, p90: NaN, max: NaN, stdDev: NaN };
  }
  const mean = sorted.reduce((sum, v) => sum + v, 0) / count;
  const variance = sorted.reduce((sum, v) => sum + (v - mean) ** 2, 0) / count;
  return {
    count,
    min: sorted[0],
    p10: quantile(sorted, 0.1),
    median: quantile(sorted, 0.5),
    mean,
    p90: quantile(sorted, 0.9),
    max: sorted[count - 1],
    stdDev: Math.sqrt(variance),
  };
};

/** Target band: the bracket's expected turn ± tolerance (owner: ± 1 turn). */
export interface Band {
  low: number;
  high: number;
}

export const bandFor = (expectedTurns: number | null, tolerance = 1): Band | null =>
  expectedTurns === null ? null : { low: expectedTurns - tolerance, high: expectedTurns + tolerance };

/** Share of kill turns below, inside and above the band. Survived games count as "too slow". */
export const bandShares = (killTurns: (number | null)[], band: Band) => {
  const n = killTurns.length || 1;
  let fast = 0;
  let inside = 0;
  let slow = 0;
  for (const t of killTurns) {
    if (t === null || t > band.high) slow++;
    else if (t < band.low) fast++;
    else inside++;
  }
  return { tooFast: fast / n, inBand: inside / n, tooSlow: slow / n };
};

/** Mulberry32: tiny seeded PRNG so simulations are reproducible. */
export const seededRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
