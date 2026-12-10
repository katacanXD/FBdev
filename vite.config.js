import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/*
  Bikes4all — конфигурация Vite.

  base:
    - локально и на Go-сервере сайт открывается из корня («/»);
    - для GitHub Pages репозитория FBdev сборка запускается с --mode pages,
      тогда ресурсы подключаются по адресу /FBdev/.

  server.proxy:
    В режиме разработки запросы к /api уходят на Go-бэкенд из папки server/.
    Без запущенного бэкенда форма заявки работает в демонстрационном режиме:
    об этом сообщает консоль, как и раньше.
*/
export default defineConfig(({ mode }) => ({
    base: process.env.VITE_BASE ?? (mode === 'pages' ? '/FBdev/' : '/'),
    plugins: [react()],
    server: {
        port: 5173,
        proxy: {
            '/api': {
                target: process.env.VITE_API_PROXY ?? 'http://127.0.0.1:8080',
                changeOrigin: true
            }
        }
    },
    preview: {
        port: 4173
    }
}));
