import { resolve } from "node:path";
import { defineConfig } from "vite-plus";
import solid from "@solidjs/vite-plugin";

export default defineConfig({
  base: "./",
  root: resolve(__dirname),
  plugins: [solid()],
  server: {
    port: 3000,
  },
  build: {
    target: "esnext",
    outDir: resolve(__dirname, "../docs/app"),
    emptyOutDir: true,
  },
});
