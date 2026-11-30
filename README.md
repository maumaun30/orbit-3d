# Orbit — 3D speaker configurator

An interactive product configurator for **Orbit One**, a fictional wireless speaker. Pick a body colour, grille, handle and size; the 3D model animates to match, the price updates live, and every build is shareable by URL, saveable, and comparable.

Built as a front-end portfolio piece to show modern **Vue 3 + Nuxt 3 + TypeScript + Pinia** architecture and **Three.js** (via TresJS) in a production-shaped app.

![Orbit configurator](docs/screenshot.png)

> Replace `docs/screenshot.png` with a fresh capture (or a GIF of the camera presets) before sharing.

## What it demonstrates

| Area | Where to look |
| --- | --- |
| **Vue 3 Composition API**, `<script setup>`, generics, `defineModel` | `components/options/RadioGroup.vue` (generic, typed radio group) |
| **Pinia** store with getters + actions | `stores/configurator.ts` — `price`, `summary`, `query`, `applyQuery()` |
| **Composables** with clear ownership | `useCameraPresets`, `useShareLink`, `useSavedBuilds`, `useConfigUrlSync`, `useSceneCapture`, `useReducedMotion`, `useWebGLSupport` |
| **Typed config as single source of truth** | `utils/options.ts` — options, prices, material params, URL parsing all derive from one `as const` table |
| **Three.js / TresJS** | `components/scene/*` — procedural model, IBL lighting, contact shadows, orbit controls, frame-rate-independent lerps, spherical camera animation |
| **Nuxt server route** | `server/api/specs.get.ts` + `useFetch` with loading / error / retry states |
| **Performance** | 3D canvas is a `Lazy*` component inside `<ClientOnly>`; three.js (~870 kB) is a separate chunk that is never preloaded, so the SSR'd panel + skeleton paint first |
| **Accessibility** | Native radio inputs in `fieldset`/`legend` (arrow-key navigation for free), visible `:focus-visible` rings, `role="switch"`, live regions for price + toasts, skip link, one `h1` per page |
| **Testing** | `tests/configurator.store.test.ts` — Vitest, 19 tests for price calc and URL sync |

## Features

- **Configurator (`/`)**
  - Drag to rotate, scroll/pinch to zoom (with limits), soft studio lighting, contact shadow
  - Slow auto-rotate that stops the moment you grab the model
  - Body colour (5), grille (fabric / metal — different roughness, metalness and procedural texture), handle (none / leather / aluminum), size (mini / standard / max scales the model)
  - Smooth transitions: colour, scale, grille finish and handle pop-in are lerped in the render loop
  - Camera presets **Front / Side / Back** with eased animation along the orbit sphere (never cuts through the model)
  - Live price with a tweened counter
  - URL sync (`?color=ocean&grille=metal&handle=none&size=max`) — works server-side too, so shared links render the right build on first paint
  - **Copy share link** (Clipboard API with `execCommand` fallback)
- **Saved builds (`/builds`)** — saved to `localStorage` (every access in `try/catch`, data re-validated on read, quota-exceeded retry without thumbnails), thumbnails captured from the WebGL canvas, load back into the configurator, delete
- **Compare (`/compare`)** — pick two saved builds, side-by-side specs (from `/api/specs`), "differs" highlighting, price delta badges, "show differences only" toggle. Selection lives in the URL (`?a=…&b=…`)
- **Specs API (`/api/specs`)** — Nitro route with cache headers; `?fail=1` forces a 503 to demo the error UI
- **Light / dark theme** matching the design tokens, applied before first paint (no flash)

### Quality details

- **WebGL fallback**: if WebGL isn't available, a flat SVG illustration (that still reflects your options) replaces the canvas. Force it with `?webgl=off`.
- **`prefers-reduced-motion`**: disables auto-rotate, camera tweening, model lerps, price tween and CSS animations — changes snap instead.
- **Responsive**: full-bleed canvas on top with an options sheet and sticky price bar on mobile; side panel on desktop.
- **SEO**: `useSeoMeta` per page (dynamic OG title/description on the configurator), OG image, `lang`, theme-color.
- **GTM-ready analytics**: `window.dataLayer` pushes for `option_change`, `share_click` and `build_saved` (`utils/analytics.ts`). Add a GTM container snippet to go live.

## Architecture

```
utils/options.ts          ← typed options + prices; pure helpers (price, query ⇄ config)
stores/configurator.ts    ← Pinia: current config, getters (price, summary, query), actions
composables/
  useConfigUrlSync.ts     ← store ⇄ route.query (SSR-safe, router.replace)
  useCameraPresets.ts     ← preset state shared between DOM buttons and the in-canvas rig
  useShareLink.ts         ← share URL + clipboard + analytics + toast
  useSavedBuilds.ts       ← localStorage persistence, validation, analytics
  useSceneCapture.ts      ← bridge: DOM "Save" button → renderer-owned thumbnail capture
components/
  StageShell.vue          ← DOM around the 3D stage: skeleton, fallback, presets, hints
  scene/SpeakerCanvas.vue ← TresCanvas (lazy chunk): camera, controls, lights, shadows
  scene/SpeakerModel.vue  ← procedural model; targets set by props, lerped per frame
  scene/SceneCameraRig.vue← spherical-interpolated camera animation
  options/                ← OptionsPanel + generic RadioGroup
server/api/specs.get.ts   ← Nitro route
```

**Data flow.** UI writes go through `store.setOption()` (which validates against the config and reports whether anything changed, so analytics only fire on real changes). The scene receives the config as props and owns its own animation state — the store never knows about Three.js. Camera presets are the one place where DOM and canvas must talk, so they share state through `useState` and the rig (inside the canvas, where the camera lives) performs the animation.

**Why a procedural model?** No external assets, no licensing questions, tiny payload, and every option maps to a real material/geometry parameter. Grille textures are drawn on a 2D canvas at runtime; studio lighting comes from `RoomEnvironment` through PMREM (no HDR download).

## Setup

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # Vitest
npm run build        # production build (.output/)
npm run preview
```

Requires Node 22+.

### Deploy to Vercel

Import the repo — Nuxt is detected automatically, no config needed. OG tags use `VERCEL_PROJECT_PRODUCTION_URL` for absolute URLs; set `NUXT_PUBLIC_SITE_URL` to override (e.g. a custom domain).

## Stack

Nuxt 3 · Vue 3.5 · TypeScript · Pinia 3 · Tailwind CSS 3 · TresJS 4 (`@tresjs/core`, `@tresjs/cientos`) · Three.js r170 · Vitest

## Notes

Orbit is a fictional brand. The speaker design, name and copy are original and not modelled on any real product.
