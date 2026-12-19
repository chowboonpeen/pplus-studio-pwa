import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Pplus Design Atelier Studio',
        short_name: 'Pplus Studio',
        description: 'Interior Design Workflow, Leave, Claims & Payroll PWA',
        theme_color: '#111315',
        background_color: '#111315',
        display: 'standalone',
        icons: [
          {
            src: '/logo-192.png.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/logo-512.png.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ]
});
