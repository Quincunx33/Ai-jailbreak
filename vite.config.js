import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function staticRootAssetsPlugin() {
  return {
    name: 'static-root-assets',
    generateBundle() {
      const rootFiles = [
        'favicon.png',
        'apple-touch-icon.png',
        'og-image.png',
        'pwa-192x192.png',
        'pwa-512x512.png',
        'pwa-maskable-512x512.png',
        'robots.txt',
        'sitemap.xml',
        'manifest.webmanifest'
      ];
      for (const file of rootFiles) {
        if (fs.existsSync(file)) {
          this.emitFile({
            type: 'asset',
            fileName: file,
            source: fs.readFileSync(file)
          });
        }
      }
      const proofsDir = 'proofs';
      if (fs.existsSync(proofsDir)) {
        for (const entry of fs.readdirSync(proofsDir)) {
          const fullPath = path.join(proofsDir, entry);
          if (fs.statSync(fullPath).isFile()) {
            this.emitFile({
              type: 'asset',
              fileName: `proofs/${entry}`,
              source: fs.readFileSync(fullPath)
            });
          }
        }
      }
    }
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  // Using relative base ensures static assets load properly on GitHub Pages
  // regardless of custom domain or subpath (e.g. /Ai-jailbreak/)
  base: './',
  publicDir: false,
  plugins: [
    staticRootAssetsPlugin(),
    VitePWA({
      injectRegister: 'auto',
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        id: './',
        name: 'AI Jailbreak Research Explorer',
        short_name: 'AI Jailbreak',
        description: 'Interactive archive cataloging empirical adversarial AI prompts, system prompt leakage, and alignment stress-testing techniques.',
        theme_color: '#0a0a0a',
        background_color: '#0a0a0a',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,woff,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      },
      devOptions: {
        enabled: true,
        type: 'module'
      }
    })
  ],
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {}
  },
  preview: {
    allowedHosts: true
  }
});
