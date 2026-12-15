import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Em desenvolvimento, as chamadas /api vão para o backend.
// Para apontar para outro endereço: API_URL=http://IP:3000 npm start
const destinoApi = process.env.API_URL || 'http://127.0.0.1:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: { '/api': { target: destinoApi, changeOrigin: true } },
  },
});
