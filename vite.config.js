
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/AI-Smart-Energy-Saver/',
  server: {
    port: 5173,
    open: true
  }
});
