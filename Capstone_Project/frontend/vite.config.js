import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Local dev stays at '/'; GitHub Pages build sets VITE_BASE_PATH=/WTN_Phase2_2300032342/
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  server: { port: 5173, host: true },
  preview: { port: 5173 },
});
