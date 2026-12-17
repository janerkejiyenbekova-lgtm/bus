import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev rejimida /api so'rovlari backendga yo'naltiriladi.
// Backend boshqa portda bo'lsa: API_PROXY_TARGET=http://localhost:4000 npm run dev
const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true },
    },
  },
});
