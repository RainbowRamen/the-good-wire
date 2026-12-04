import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  root: 'src/app',
  publicDir: '../../public',
  plugins: [svelte()],
  build: { outDir: '../../dist', emptyOutDir: true },
  server: {
    port: 5173,
    // During development the app talks to the local server (wrangler dev).
    proxy: { '/api': 'http://localhost:8787' },
  },
  test: {
    root: '.',
    include: ['tests/**/*.test.ts'],
  },
});
