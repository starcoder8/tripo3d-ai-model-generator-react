import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/tripo3d-ai-model-generator-react/',
  server: {
    proxy: {
      '/functions': {
        target: 'http://localhost:54321',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/functions/, '/functions/v1'),
      },
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
