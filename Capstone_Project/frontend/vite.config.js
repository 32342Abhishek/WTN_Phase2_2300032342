import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Local dev stays at '/'; GitHub Pages build sets VITE_BASE_PATH=/WTN_Phase2_2300032342/
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    // Dev proxy to the API Gateway, so relative /api calls also work.
    // (src/api.js calls http://localhost:8080 directly; the gateway
    // CORS config allows http://localhost:5173 - both paths connect.)
    proxy: { '/api': 'http://localhost:8080' },
  },
  preview: { port: 5173 },
});
