import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

declare const process: { env: Record<string, string | undefined> };

export default defineConfig({
  // GitHub Pages project sites are served from /<repo>/, so CI sets BASE_PATH.
  // Locally (and on a custom domain or a user site) it defaults to '/'.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
