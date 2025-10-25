import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // 👈 أضف هذا السطر
    proxy: {
      '/api': {
        target: 'http://192.168.0.56:3001', // 👈 استخدم IP جهازك بدل localhost
        changeOrigin: true,
      },
    },
  },
});
