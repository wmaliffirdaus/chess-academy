/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves a project repository from /<repo>/. Override with VITE_BASE if needed.
const base = process.env.VITE_BASE ?? '/chess-academy/';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'icons/*.svg'],
      manifest: {
        name: 'Chess Academy',
        short_name: 'Chess Academy',
        description:
          'A complete interactive chess learning platform covering openings, middlegame strategy, endgames, tactical training and opponent prediction.',
        theme_color: '#303B43',
        background_color: '#303B43',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,wasm,json,webmanifest}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: `${base}index.html`,
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    exclude: process.env.ENGINE ? [] : ['tests/engine-verify.test.ts', 'node_modules/**'],
    testTimeout: 240000, // exhaustive mate-depth checks are slow on shared CI runners
  },
});
