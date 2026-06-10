import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
const proxyTarget = process.env.VITE_PROXY_TARGET || "http://localhost:5000";
export default defineConfig({
  define: {
    "import.meta.env.VITE_APP_MODE": JSON.stringify("site")
  },
  plugins: [react(), babel({
    presets: [reactCompilerPreset()]
  })],
  build: {
    outDir: "dist-site",
    rollupOptions: {
      input: {
        index: "index.site.html"
      }
    }
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: proxyTarget,
        changeOrigin: true,
        headers: {
          "X-App-Mode": "site"
        }
      }
    }
  }
});