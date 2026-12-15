import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

// Tests of pure logic (a12): without the site's plugins or the vault build
export default defineConfig({
  test: {
    include: [
      'src/**/*.test.ts',
      'functions/**/*.test.ts',
      'scripts/**/*.test.mjs',
    ],
    environment: 'node',
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
