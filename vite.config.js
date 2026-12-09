import { defineConfig } from "vite";

// base "./" = all links are relative, so the built site works in any folder.
// es2022: the modules use top-level await (renderer start, star data, glow texture).
export default defineConfig({
  base: "./",
  build: { target: "es2022" },
});
