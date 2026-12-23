# Stadium 3D Viewer

## Live Demo

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20Stadium-amber?style=for-the-badge)](https://stadium-3d-viewer.vercel.app/)

Open the [live stadium viewer](https://stadium-3d-viewer.vercel.app/).

## Repository

GitHub: [Soban77/stadium-3d-seat-viewer](https://github.com/Soban77/stadium-3d-seat-viewer) (current remote repository name).

Arena Core is a stadium seat viewer and booking-flow demo built with React, React Three Fiber, and Three.js. It includes 3D seat selection and eye-level View From Seat views, three fixtures, and four pricing windows. Per-match seat drafts and demo bookings persist in browser `localStorage`; stored JSON is parsed safely and shape-validated, and the Inspector provides a current-match demo booking reset. This is client-side demo persistence, not a server booking service.

## Local setup

```sh
npm install
npm run dev
```

Create a production build with:

```sh
npm run build
```

## Optional PBR textures

`src/components/SurfaceMaps.jsx` loads external PBR maps optionally. Put JPG files under `public/textures/` using these paths:

```text
public/textures/concrete/{albedo,normal,roughness,ao}.jpg
public/textures/apron/{albedo,normal,roughness,ao}.jpg
public/textures/turf/{albedo,normal,roughness,ao}.jpg
```

Each map loads independently; missing files fall back to generated procedural textures. Albedo maps use sRGB. Normal, roughness, and AO maps use linear color space. Keep maps tileable and reasonably sized; the turf albedo can replace the generated mowing stripe map.

## Deploy to Vercel

1. Push the repository to GitHub.
2. Import the repository in Vercel and keep the detected Vite settings (build command `npm run build`, output directory `dist`).
3. Deploy. `vercel.json` rewrites app routes to `index.html` for Vite SPA routing. No `.env` file or environment variables are required by this app.

Seat selections and demo bookings live in each browser's localStorage and are not shared between visitors or devices.
