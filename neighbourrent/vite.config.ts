import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { createPaymentMiddleware } from './server/paymentMiddleware.js';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'payment-api-plugin',
      configureServer(server) {
        server.middlewares.use(createPaymentMiddleware());
      },
      configurePreviewServer(server) {
        server.middlewares.use(createPaymentMiddleware());
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    host: true,
  },
});
