import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Vite configuration for NB Chocolates.
 * Splits React, Three.js, R3F, GSAP, and icon vendors into dedicated chunks.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (!normalized.includes('node_modules')) return undefined;
          if (normalized.includes('node_modules/three/')) return 'vendor-three';
          if (normalized.includes('node_modules/@react-three/')) return 'vendor-r3f';
          if (
            normalized.includes('node_modules/gsap/') ||
            normalized.includes('node_modules/@gsap/')
          ) {
            return 'vendor-gsap';
          }
          if (
            normalized.includes('node_modules/react/') ||
            normalized.includes('node_modules/react-dom/') ||
            normalized.includes('node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (normalized.includes('node_modules/lucide-react/')) return 'vendor-icons';
          return 'vendor-misc';
        },
      },
    },
  },
});
