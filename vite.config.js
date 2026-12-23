import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: {
    host: "::",
    port: 8080,
  },
});
