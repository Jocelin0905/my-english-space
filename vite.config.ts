import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base 由环境变量决定：
//   默认 '/'                     → 本地开发、Vercel、任意根域部署
//   VITE_BASE=/my-english-space/ → GitHub Pages 这类子路径部署
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
  server: {
    port: 5178,
    host: '127.0.0.1',
  },
});
