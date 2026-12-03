# WordQuest 2.0 — Pre-release audited source

## Configuration
- PWA
- Local-only progress storage
- JSON backup/restore
- AI Tutor deferred

## Requirements
- Node.js 20.19+ or 22.12+
- Corepack and pnpm 11.25.0 (as declared in package.json)

## Install and verify

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

Open the preview URL printed by Vite. For PWA and Service Worker testing, use localhost or HTTPS.

## Important release note
The automated source tests pass in the supplied environment, but a production build and browser/device validation could not be completed because dependencies were unavailable. See `WORDQUEST_2.0_PRE_RELEASE_AUDIT.md`. This archive is not yet production-certified.

## Source fidelity
The original 120-page PDF is preserved. Interactive practice remains limited to the 54 source-verified prompts from worksheets 1–6. Worksheets 7–110 remain available in the original scan until each is verified against the source and printed answer key.
