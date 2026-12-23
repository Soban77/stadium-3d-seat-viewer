# Complex3D — Arena Core

Arena Core is a stadium seat viewer and booking-flow demo built with React, React Three Fiber, and Three.js. It includes 3D seat selection, an eye-level View From Seat camera, three sample matches, four pricing windows, and per-match demo bookings and seat drafts persisted in browser `localStorage`. This is client-side demo persistence, not a server booking service.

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

External maps are optional. Put JPG files under `public/textures/` using these paths:

```text
public/textures/concrete/{albedo,normal,roughness,ao}.jpg
public/textures/apron/{albedo,normal,roughness,ao}.jpg
public/textures/turf/{albedo,normal,roughness,ao}.jpg
```

Each map loads independently; missing files fall back to generated procedural textures. Albedo maps use sRGB. Normal, roughness, and AO maps use linear color space. Keep maps tileable and reasonably sized; the turf albedo can replace the generated mowing stripe map.

## Deploy to Vercel

1. Push the repository to GitHub.
2. Import the repository in Vercel and keep the detected Vite settings (build command `npm run build`, output directory `dist`).
3. Deploy. No environment variables are required by this app.

Seat selections and demo bookings live in each browser's localStorage and are not shared between visitors or devices.
