import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./", // Ensures relative paths for assets in the built zip
  server: {
    host: "0.0.0.0",
    port: 3000,
    hmr: {
      // Suppress the HMR websocket error in the preview environment
      clientPort: 443,
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  optimizeDeps: {
    include: ['react', 'react-dom']
  }
});
