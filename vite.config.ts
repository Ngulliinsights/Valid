import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { VitePWA } from "vite-plugin-pwa";
// Optional: swap in `vite-plugin-inspect` for transform-pipeline debugging
// import Inspect from "vite-plugin-inspect";

// https://vite.dev/config/
export default defineConfig({
  base: "./",
  plugins: [
    // Inspect(),  // ← uncomment + `pnpm add -D vite-plugin-inspect` to debug transforms
    react(),
    // Offline-capable and installable. 'prompt' means a new version never reloads a page mid-session:
    // it waits until the app is next opened, which matters for a facilitated pilot.
    VitePWA({
      registerType: "prompt",
      includeAssets: ["favicon.svg", "icons/*.png"],
      manifest: {
        name: "VALID",
        short_name: "VALID",
        description: "Practise the response that holds: Red Flags, Real Talk and Therapeutic Connections.",
        theme_color: "#0d0d0d",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "./",
        scope: "./",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,woff2,webp,svg,png}"],
        navigateFallback: "index.html",
        maximumFileSizeToCacheInBytes: 3_000_000,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  server: {
    port: 5000,
    host: "0.0.0.0",
    allowedHosts: true,
  },
  test: { environment: "jsdom", globals: true, setupFiles: ["./src/test/setup.ts"] },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});