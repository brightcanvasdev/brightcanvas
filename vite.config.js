import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // scripts/prerender.mjs reads the manifest, then deletes it
  build: { manifest: true, assetsInlineLimit: 1024 },
});
