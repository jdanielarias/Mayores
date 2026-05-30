import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'logo-kankuamo.png'],
      manifest: {
        name: 'JEI Kankuamo — Consejo de Mayores',
        short_name: 'JEI Kankuamo',
        description: 'Sistema de registro de casos de la Jurisdicción Especial Indígena Kankuamo',
        theme_color: '#8B4513',
        background_color: '#F5E6C8',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        // Cachea el app shell (todos los archivos estáticos del build)
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Estrategia para las llamadas a la API
        runtimeCaching: [
          {
            // Solo cachea GET de la API — POST/PUT/DELETE van directo a la red
            urlPattern: ({ url, request }) =>
              url.pathname.startsWith('/api/') ||
              (url.port === '3001' && request.method === 'GET'),
            handler: 'NetworkFirst',
            method: 'GET',
            options: {
              cacheName: 'api-cache',
              expiration: { maxEntries: 200, maxAgeSeconds: 7 * 24 * 60 * 60 },
              networkTimeoutSeconds: 5,
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
