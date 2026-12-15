/// <reference types="node" />
/**
 * Entry point for `npm run simulate` (runs under Vitest so the app's code and
 * path aliases work as-is). Options via environment variables:
 *   SIM_GAMES (default 500), SIM_MAX_TURNS (25), SIM_SEED (20261215),
 *   SIM_BRACKETS (e.g. "b3,b4"), SIM_COMMANDERS (e.g. "mecha,warlord").
 * Writes docs/SIMULATION-REPORT.md and prints it.
 */
import { test, vi } from 'vitest';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { CommanderBracket } from '@/types/game';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

test('simulate Mowu vs a brick wall', async () => {
  // Fake only timeouts (the store's badge timers), so the real clock still works for timing
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  // Imported after mocks are in place
  const { runSimulation, toMarkdown } = await import('./report');
  const env = process.env;
  const options = {
    games: Number(env.SIM_GAMES ?? 500),
    maxTurns: Number(env.SIM_MAX_TURNS ?? 25),
    seed: Number(env.SIM_SEED ?? 20261215),
    brackets: env.SIM_BRACKETS ? (env.SIM_BRACKETS.split(',') as CommanderBracket[]) : undefined,
    commanders: env.SIM_COMMANDERS ? env.SIM_COMMANDERS.split(',') : undefined,
  };
  const started = process.hrtime.bigint();
  const rows = runSimulation(options);
  const markdown = toMarkdown(rows, options, new Date().toISOString().slice(0, 10));
  writeFileSync(resolve(process.cwd(), 'docs/SIMULATION-REPORT.md'), markdown + '\n');
  process.stdout.write(`\n${markdown}\n`);
  process.stdout.write(`\nSimulated ${rows.length * options.games} games in ${(Number(process.hrtime.bigint() - started) / 1e9).toFixed(1)}s.\n`);
  vi.useRealTimers();
});
