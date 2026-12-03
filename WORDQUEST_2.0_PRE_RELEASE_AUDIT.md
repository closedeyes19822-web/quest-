# WordQuest 2.0 — Pre-Release Audit & Validation Report

Date: 2026-12-03

## Release decision

**NOT READY FOR RELEASE** — source-level fixes and automated regression tests pass, but the Vite production build and browser/device checks remain blocked because the project dependencies are not installed and the package registry was unavailable during this run.

## Approved configuration

- PWA
- Local-only progress storage
- JSON export/import
- AI Tutor deferred
- No Java / Android Native layer

## Source baseline

- Original PDF: 120 pages, 10,228,006 bytes.
- SHA-256: `fcd1be699d19628649175f9380b2369fab36639cdb16444bbbb2a451e632ebe0`
- Workbook map: 110 worksheet destinations.
- Navigation: 11 zones.
- Interactive source content: worksheets 1–6 only, 54 prompts.
- No questions were added for worksheets 7–110.

## Implemented fixes and checks

1. Daily claims and streaks use local calendar dates.
2. Replay completions award no repeat XP or Learning Coins; first-completion and perfect-score rewards remain bounded.
3. Worksheet identifiers and score inputs are validated.
4. Existing version-1 local saves are normalized and retained.
5. Backup import rejects malformed JSON, unsupported versions, invalid core balances, and files larger than 2 MiB.
6. Local storage access failures do not crash the progress module.
7. Date validation rejects impossible calendar dates such as `2026-02-31`.
8. Service Worker cleanup is restricted to cache names beginning with `wordquest-`.
9. Service Worker precache assets are checked for existence; runtime requests are isolated to the WordQuest cache.
10. Offline navigation uses a network-first strategy with cached-shell fallback; the source PDF is precached.
11. Missing hosted illustration references were replaced with bundled SVG assets.
12. PWA manifest includes 192px and 512px raster icons.
13. Service Worker registration uses `updateViaCache: 'none'`.
14. Added an Update Survival regression test covering XP, coins, completion history, best scores, owned/equipped items, bookmarks, and last-read page across a simulated version-1 save reload.

## Automated validation

`npm test` — **17 tests passed, 0 failed** in the latest run.

Also passed:
- `node --check src/lib/progress.js`
- `node --check src/data/workbook.js`
- `node --check public/sw.js`
- PDF SHA-256 comparison against the original uploaded archive
- Workbook integrity checks (120-page PDF, 110 worksheet destinations, 11 zones)
- Verified practice content count (54 prompts across worksheets 1–6)
- Local asset reference checks
- Service Worker cache isolation and precache file checks
- PWA icon checks

## Build and runtime checks

Attempted `npm run build`; it failed immediately with `vite: not found` because `node_modules` is absent. `pnpm` is also not installed in this execution environment. Dependency installation cannot be completed without package registry access.

Therefore, the following remain **NOT TESTED**:
- Vite production build
- Browser launch and console/network inspection
- Android Chrome installation
- Real offline relaunch and PDF navigation
- Service Worker update activation on a deployed origin
- Lighthouse performance/accessibility/PWA audits
- Dependency vulnerability audit
- Physical device responsive testing

## Required commands in a network-enabled environment

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

Then perform a real device check:
1. Open the deployed app online and install it on Android Chrome.
2. Complete a verified worksheet and confirm XP, coins, badge, and streak.
3. Export a JSON backup.
4. Deploy the new version without clearing site data; confirm the same profile survives.
5. Import the backup into a clean test profile and compare XP, coins, bookmarks, owned items, and completion history.
6. Enable airplane mode, relaunch, navigate between app screens, and open the original PDF.
7. Restore connectivity, deploy a newer service worker, and confirm the update activates without losing progress.
8. Inspect browser console, network requests, and Lighthouse results.

## Final status

**NOT READY FOR RELEASE.** The source fixes and automated tests pass, but the app has not yet passed a production build or real browser/device validation. Do not publish this archive as a production-certified release until those checks pass.
