// @ts-check
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { AstroPWAIntegration as VitePWA } from '@vite-pwa/astro'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://oriz.in',
  base: '/apps/markdown/',
  output: 'static',
  integrations: [
    react(),
    sitemap(),
    VitePWA({
      base: '/apps/markdown/',
      scope: '/apps/markdown/',
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg', 'robots.txt', 'icons/icon-192.png', 'icons/icon-256.png', 'icons/icon-384.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/icon.svg', 'icons/maskable.svg'],
      manifest: {
        name: 'Oriz Markdown',
        short_name: 'Markdown',
        id: '/apps/markdown/',
        start_url: '/apps/markdown/',
        scope: '/apps/markdown/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        description: 'Markdown studio with local preview and export. Optional AI sends document text to eligible providers.',
        categories: ['productivity'],
        lang: 'en',
        dir: 'ltr',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-256.png', sizes: '256x256', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-384.png', sizes: '384x384', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
        screenshots: [
          { src: 'screenshots/desktop.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: 'oriz Markdown studio on desktop' },
          { src: 'screenshots/mobile.png', sizes: '390x844', type: 'image/png', label: 'oriz Markdown studio on mobile' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,woff2}', 'THIRD-PARTY-NOTICES.txt'],
        navigateFallback: '/apps/markdown/',
        navigateFallbackAllowlist: [/^\/apps\/markdown\//],
        navigateFallbackDenylist: [/^\/apps\/markdown\/(?:api|\.well-known)(?:[/?]|$)/, /^\/apps\/markdown\/THIRD-PARTY-NOTICES\.txt(?:\?|$)/],
      },
      devOptions: { enabled: false },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
})
