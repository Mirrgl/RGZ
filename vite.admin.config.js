import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
const proxyTarget = process.env.VITE_PROXY_TARGET || "http://localhost:5000";
export default defineConfig({
  define: {
    "import.meta.env.VITE_APP_MODE": JSON.stringify("admin")
  },
  plugins: [react(), babel({
    presets: [reactCompilerPreset()]
  })],
  build: {
    outDir: "dist-admin",
    rollupOptions: {
      input: {
        index: "index.admin.html"
      }
    }
  },
  server: {
    port: 5174,
    proxy: {
      "/api": {
        target: proxyTarget,
        changeOrigin: true,
        headers: {
          "X-App-Mode": "admin"
        }
      }
    }
  }
});