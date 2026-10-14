# VISION PWA deployment

Upload these files to the root of the same Vercel project that currently hosts VISION.

Files:
- `index.html` — existing app with PWA metadata, install button, and service-worker registration added
- `manifest.webmanifest` — install metadata
- `sw.js` — app-shell caching for offline launch
- `icons/vision-icon.svg`, `icons/vision-icon-192.png`, `icons/vision-icon-512.png` — app icons

Important:
- Keep all files at the paths shown. `manifest.webmanifest` and `sw.js` must be at the site root.
- Deploy to HTTPS (Vercel provides HTTPS).
- This caches the app shell only. Supabase authentication, cloud sync, and network-dependent actions still require internet.
- After deploying, open the site once online. On supported browsers, use the “Install app” button when it appears, or browser menu → Install app / Add to Home Screen.
- If an older service worker is already installed, a refresh may be needed to receive the update.
