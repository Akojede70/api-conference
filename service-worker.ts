// src-sw.ts
import { precacheAndRoute } from "workbox-precaching";

// The precache manifest will be injected by Vite PWA
// @ts-expect-error: self.__WB_MANIFEST is injected by the Workbox build process
precacheAndRoute(self.__WB_MANIFEST || []);
