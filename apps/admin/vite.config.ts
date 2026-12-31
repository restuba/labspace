import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // 5173 is the site (apps/web).
    port: 5174,
    strictPort: true,
    // The dashboard calls the API through its own origin: /api/* goes to the
    // API (PORT in apps/api/.env). The session cookie is then first-party, so
    // there is no CORS to configure and no third-party cookie to be blocked.
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
