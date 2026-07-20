import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Drishti is a fully client-side app: all data is bundled, no network calls at
// runtime. The service worker precaches the shell so it loads offline / on
// low network connections — a hard requirement in the NABARD problem statement.
// Production build is served from a GitHub Pages project subpath; dev stays at root.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/ruraldrushtiteam5idiots/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Drishti — Rural Cash Flow Foresight',
        short_name: 'Drishti',
        description: 'AI cash flow foresight and early warning for rural micro-enterprises',
        theme_color: '#0f766e',
        background_color: '#f8fafc',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}']
      }
    })
  ],
  build: {
    chunkSizeWarningLimit: 1200
  }
}))
