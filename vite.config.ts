/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// SignBridge is offline-first: the app shell, pictograms and the MediaPipe
// runtime are precached so a consultation works without any network.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'SignBridge — visual consultations',
        short_name: 'SignBridge',
        description:
          'Helps Deaf and non-literate patients show their symptoms to a doctor with pictures, touch and gestures.',
        theme_color: '#0F5E59',
        background_color: '#F8F5EE',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,wasm,task}'],
        maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
        runtimeCaching: [
          {
            // Fallback when models are not vendored locally: cache them after first use.
            urlPattern: /^https:\/\/(storage\.googleapis\.com|cdn\.jsdelivr\.net)\/.*/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'mediapipe-remote',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 90 },
            },
          },
        ],
      },
    }),
  ],
  server: { host: true },
  test: { environment: 'node' },
})
