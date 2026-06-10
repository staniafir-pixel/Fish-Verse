import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Konfigurasi Vite untuk Aquavi web.
// Proxy /api diarahkan ke Laravel (http://localhost:8000) saat tahap integrasi backend.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
