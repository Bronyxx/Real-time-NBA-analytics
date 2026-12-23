import { defineConfig } from "vite";
const proxy = {
  "/api": {
    target: process.env.GATEWAY_URL || "http://localhost:3000",
    changeOrigin: true,
  },
};
export default defineConfig({ server: { proxy }, preview: { proxy } });
