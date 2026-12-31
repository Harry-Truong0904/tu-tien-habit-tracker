import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.GITHUB_ACTIONS === 'true' ? '/tu-tien-habit-tracker/' : '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-180.svg', 'icon-512.svg'],
      manifest: {
        name: 'Tu Tiên - Habit Tracker',
        short_name: 'Tu Tiên',
        description: 'Habit tracker tu tiên 2.5D phong cách thủy mặc, offline-first.',
        lang: 'vi',
        theme_color: '#f4efe2',
        background_color: '#f4efe2',
        display: 'standalone',
        orientation: 'any',
        start_url: base,
        icons: [
          {
            src: `${base}icon-180.svg`,
            sizes: '180x180',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: `${base}icon-512.svg`,
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
});
