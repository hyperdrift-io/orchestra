import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  // Next compiles JSX with the automatic runtime; tests render page components the same way.
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
});
