# WordQuest 2.0 — Change Log

## Pre-release validation continuation — 2026-12-03

- Tightened calendar-date validation to reject impossible dates.
- Added an Update Survival regression test for existing version-1 local saves.
- Added a check that every Service Worker precache asset exists in `public/`.
- Re-ran the automated test suite: 17 passed, 0 failed.
- Re-ran JavaScript syntax checks successfully.
- Attempted the Vite production build; blocked because Vite dependencies are not installed (`vite: not found`).
- Kept release status at NOT READY FOR RELEASE pending dependency installation, production build, and browser/device validation.

## Previous stabilization work

- Prevented repeat worksheet XP and coin farming.
- Switched daily reward/streak date keys to local calendar dates.
- Added save normalization and backup import validation.
- Guarded local storage operations.
- Isolated Service Worker cache cleanup to WordQuest-owned caches.
- Added bundled illustrations and standard PWA raster icons.
- Preserved the original 120-page workbook PDF unchanged.

## 2026-12-03 — Continued validation
- Re-ran the full Node test suite: 17 passed, 0 failed.
- Parsed/transpiled all four JS/JSX source files with zero syntax diagnostics.
- Verified PWA manifest JSON, icon references and exact 192x192 / 512x512 PNG dimensions.
- Verified original PDF metadata reports 120 pages.
- Verified final validation ZIP integrity.
- Confirmed production build remains blocked (`vite: not found`); Corepack cannot download pinned pnpm because npm registry DNS returns `EAI_AGAIN`.
- Attempted Chromium smoke test; local navigation was blocked by the environment (`ERR_BLOCKED_BY_ADMINISTRATOR`). No browser/device/offline test is marked passed.

## Additional validation pass — 2026-12-03
- Added `tests/service-worker.test.js` with a Node VM harness for Service Worker lifecycle and fetch behavior.
- Verified app-shell/PDF precaching, WordQuest-only cache cleanup, offline navigation fallback, and pass-through of cross-origin/non-GET requests.
- Automated suite now reports 22 passed, 0 failed.
- Production build remains blocked by DNS resolution failure for registry.npmjs.org; no production-build pass is claimed.
