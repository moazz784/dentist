import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    base: "/dentist/",
    plugins: [react()],
    server: {
      port: 5173,
      // Dev proxy so the browser talks to /api without CORS problems.
      proxy: {
        "/api": { target: env.VITE_PROXY_TARGET || "http://localhost:5000", changeOrigin: true },
      },
    },
    test: { environment: "node" },
  };
});
