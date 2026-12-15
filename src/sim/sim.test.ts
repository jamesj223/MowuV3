import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bandFor, bandShares, quantile, seededRandom, summarize } from './stats';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

describe('simulation stats', () => {
  it('summarizes a distribution', () => {
    const s = summarize([5, 7, 6, 8, 4]);
    expect(s).toMatchObject({ count: 5, min: 4, median: 6, mean: 6, max: 8 });
    expect(s.stdDev).toBeCloseTo(Math.sqrt(2));
    expect(quantile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 0.1)).toBe(2);
  });

  it('uses the expected turn ± 1 as the band, and counts survivors as too slow', () => {
    expect(bandFor(7)).toEqual({ low: 6, high: 8 });
    expect(bandFor(null)).toBeNull();
    expect(bandShares([5, 6, 7, 8, 9, null], { low: 6, high: 8 })).toEqual({
      tooFast: 1 / 6,
      inBand: 3 / 6,
      tooSlow: 2 / 6,
    });
  });

  it('seeded random is reproducible', () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe('brick-wall simulation', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('is reproducible for a given seed, and reports a kill turn and route', async () => {
    const { runSimulation } = await import('./report');
    const options = { games: 5, maxTurns: 25, seed: 1, brackets: ['b3' as const], commanders: ['warlord'] };
    const first = runSimulation(options);
    const second = runSimulation(options);
    expect(first).toEqual(second);
    expect(first[0]).toMatchObject({ bracket: 'b3', commanderId: 'warlord', games: 5 });
    expect(first[0].killed).toBeGreaterThan(0);
    expect(first[0].routes.damage).toBeGreaterThan(0);
  });

  it('restores Math.random afterwards', async () => {
    const { runSimulation } = await import('./report');
    const original = Math.random;
    runSimulation({ games: 1, maxTurns: 5, seed: 1, brackets: ['b2'], commanders: ['scholar'] });
    expect(Math.random).toBe(original);
  });
});
