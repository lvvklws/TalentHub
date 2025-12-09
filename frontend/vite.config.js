// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Настройте прокси для перенаправления всех запросов, начинающихся с /api
    proxy: {
      '/api': {
        // Укажите порт вашего Express-сервера (например, 3000)
        target: 'http://localhost:5000', 
        changeOrigin: true,
        // (Опционально) Перезапись пути, если ваш Express-сервер не ожидает префикс /api
        // rewrite: (path) => path.replace(/^\/api/, ''), 
      },
    },
  },
});