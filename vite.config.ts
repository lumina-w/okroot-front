import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  base: '/root/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['images/logo.webp', 'robots.txt'],
      manifest: {
        name: 'Root — Nutrición personalizada',
        short_name: 'Root',
        description: 'Nutrición personalizada para celíacas, diabéticas e intolerantes a la lactosa. Escanea etiquetas, lleva tu diario y descubre recetas seguras.',
        theme_color: '#FAF8F4',
        background_color: '#2A1650',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/root/',
        start_url: '/root/',
        lang: 'es-CO',
        categories: ['health', 'food'],
        icons: [
          {
            src: '/root/images/logo.webp',
            sizes: '192x192',
            type: 'image/webp',
          },
          {
            src: '/root/images/logo.webp',
            sizes: '512x512',
            type: 'image/webp',
          },
          {
            src: '/root/images/logo.webp',
            sizes: '512x512',
            type: 'image/webp',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/root-api\.wavival\.dev\/api\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60, // 1 hour
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: true,
    headers: {
      'X-Content-Type-Options': 'nosniff',
    },
  },
  build: {
    target: 'es2022',
    outDir: 'dist/root',
    emptyOutDir: true,
  },
});
