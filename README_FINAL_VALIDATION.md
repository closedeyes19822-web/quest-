# WordQuest 2.0 — Validation Package

This is a source-code package for continued pre-release validation, not a production-certified deployment.

## Approved configuration
- PWA
- Local-only storage
- JSON export/import
- AI Tutor deferred
- No Java/Android Native layer

## Run locally
Requires Node.js 22 and network access for dependency installation.

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

## Automated validation evidence
- Automated Node test suite: **22 passed, 0 failed** in the latest local run.
- JavaScript syntax checks: passed.
- JSX/JS parser-transpile: four source files, no syntax diagnostics (not a TypeScript type-check).
- PWA manifest and icon references: passed; raster icons are 192px and 512px.
- Service Worker behavior simulations: install/precache, activate/cache cleanup, offline navigation fallback, cross-origin requests, and non-GET requests passed.
- Original workbook PDF metadata: 120 pages; the workbook navigation retains 110 worksheet destinations.
- ZIP integrity: passed for the packaged source archive.

## Build and device validation status
- Production build: **not verified**. The current execution environment has no installed Vite dependency; dependency installation was blocked by npm registry DNS resolution (`EAI_AGAIN`).
- Browser smoke test: attempted, but navigation was blocked by the environment (`ERR_BLOCKED_BY_ADMINISTRATOR`).
- Real Android Chrome, PWA installation, device offline behavior, Lighthouse, and security audit: **not yet performed**.
- Release decision: **NOT READY FOR RELEASE** until the outstanding checks pass.

## Reproducible CI added
`.github/workflows/ci.yml` now defines a GitHub Actions workflow for pushes to `main`/`master`, pull requests, and manual runs. It uses Node.js 22 and pnpm 11.25.0, installs from the lockfile, runs `pnpm test`, runs `pnpm build`, and uploads `dist/` as a build artifact.

The workflow has been added to the source package but **has not been executed** in this environment. To run it, push this project to a GitHub repository with Actions enabled, then inspect the workflow run and its uploaded artifact. A green CI run still does not replace real-device PWA/offline and Lighthouse checks.

See `WORDQUEST_2.0_FINAL_VALIDATION.md` for the detailed audit and remaining release gates.
