import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

// `npm run simulate`: runs only the simulation (kept out of `npm test`, which it would slow down).
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      include: ['src/sim/run.sim.ts'],
      testTimeout: 30 * 60 * 1000,
    },
  }),
);
