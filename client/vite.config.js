import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  /* ── Dev server proxy ─────────────────────────────────────────
     Forwards /api/* requests to the Express backend.
     This eliminates CORS issues in development entirely.
  ──────────────────────────────────────────────────────────── */
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target:       "http://localhost:5000",
        changeOrigin: true,
        secure:       false,
      },
    },
  },
});