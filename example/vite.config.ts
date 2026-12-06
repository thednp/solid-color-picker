import { resolve } from "node:path";
import { defineConfig } from "vite-plus";
import solid from "@solidjs/vite-plugin";

export default defineConfig({
  root: resolve(__dirname),
  plugins: [solid()],
  server: {
    port: 3030,
  },
  build: {
    target: "esnext",
  },
});
