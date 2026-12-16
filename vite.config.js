import { defineConfig } from "vite";

// base "./" = all links are relative, so the built site works in any folder.
// es2022: the modules use top-level await (renderer start, tree data, glow texture).
export default defineConfig({
  base: "./",
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 1500,   // kB: three.js and the game make one ~1.1 MB file (330 kB gzipped), expected
    rollupOptions: { input: { main: "index.html" } },   // characters.html is a dev page: served by `npm run dev`, left out of the build
  },
  // checks files on a timer: the folder's change notifications don't reach Vite here, so the page wouldn't reload
  server: { watch: { usePolling: true, interval: 200 } },
});
