import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon-192.png", "icon-512.png"],
      manifest: {
        name: "Athan — Prayer Times",
        short_name: "Athan",
        description: "Prayer times, Qibla, Hijri calendar and Adhan.",
        theme_color: "#0c0e1a",
        background_color: "#07080f",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
        ]
      },
      workbox: {
        // cache the app shell + city database so search works offline
        globPatterns: ["**/*.{js,css,html,png,svg,woff2,json}"],
        // cities1000.json can be ~13MB — raise the precache size limit
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024
      }
    })
  ]
});
