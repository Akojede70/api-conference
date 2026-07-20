import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "EaseReads",
        short_name: "EaseReads",
        start_url: "/",
        description: "Educational Site",
        theme_color: "#4650c7",
        icons: [
          {
            src: "64 by 64_20250715_095430_0000 (1).png",
            sizes: "64x64",
            type: "image/png",
          },
          {
            src: "180 by 180_20250715_095628_0000.png",
            sizes: "180x180",
            type: "image/png",
          },
          {
            src: "192 by 192_20250715_094245_0000 (1).png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "512 by 512_20250715_095518_0000.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "512 by 512_20250715_095518_0000.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 50 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ request }) =>
              request.destination === "style" ||
              request.destination === "script" ||
              request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "static-assets",
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 30 * 24 * 60 * 60,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
});

// import { defineConfig } from 'vite'
// import tailwindcss from '@tailwindcss/vite'
// export default defineConfig({
//   plugins: [
//     tailwindcss(),
//   ],
// })
