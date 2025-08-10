import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';
import * as path from 'path';

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development';
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: '/',

    /* ---------- build ---------- */
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: !isDev,
    },

    /* ---------- dev-server ---------- */
    server: {
      host: '0.0.0.0',
      port: 8080,
      proxy: isDev
        ? {
            'https://www.nextmetal.org/api': {
              target: 'http://localhost:3001',
              changeOrigin: true,
            },
          }
        : undefined,
    },

    /* ---------- preview (vite preview / vercel static-build) ---------- */
    preview: {
      host: '0.0.0.0',
      port: 4173,
    },

    /* ---------- path aliases ---------- */
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },

    /* ---------- plugins ---------- */
    plugins: [
      react(),
    ],

  };
});