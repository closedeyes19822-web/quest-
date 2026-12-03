# WordQuest implementation plan

## Product approach
Build a responsive, mobile-first React application for the uploaded CASCO New 1000 Vocabulary 4 workbook. Keep the supplied 120-page PDF intact in the project and expose it inside an in-app workbook reader with page navigation and worksheet landmarks. The scan is the complete source of truth; do not claim that any worksheet is transcribed unless it is independently verified. The known first six worksheet pages will be encoded as exact-source practice items, with supplemental review kept clearly separate and identified as newly composed. Local storage will save player name, current worksheet/page, challenge results, XP, coins, streak, achievements, inventory, sound/theme settings, and bookmarks. No account, cloud synchronization, external AI tutor, or live multiplayer leaderboard will be represented as implemented.

The learning loop is: select an expedition zone; choose a worksheet stop; read or open the matching scan; attempt a source-verified challenge; receive immediate answer feedback; earn a bounded reward; and continue. The map will expose each worksheet landmark present in the 120-page scan and preserve access to all source pages. The reward shop will use earned coins for functional cosmetics, while XP and achievements are earned from meaningful completion events rather than repeat-click farming. Accessible controls, reduced-motion styling, responsive layout, keyboard-friendly actions, and user-initiated audio complete the baseline.

## Technical structure
Use Vite + React with a small dependency surface and a pinned package manager. `public/casco1000-vocabulary-4.pdf` stores the unmodified user-provided source; `public/manifest.webmanifest`, `public/sw.js`, and `public/icons/` provide offline shell support; `public/manus-routes.json` declares routes before preview. `src/data/workbook.js` defines worksheet metadata and explicitly sourced questions. `src/lib/progress.js` validates and persists local player state. `src/components/` contains the adventure map, reading panel, challenge, rewards, shop, and settings. `src/App.jsx` connects view state and business rules; `src/styles.css` supplies the design system. The Vite frontend is served on the initialized port 3000.

## Design direction
Considered styles: **storybook cartography** (0.07): richly layered illustrated atlas with parchment and brass; **modern arcade field guide** (0.06): crisp cards and vivid score accents; **soft botanical classroom** (0.05): airy pastel reading surfaces and plant motifs. Chosen: **storybook cartography**.

- **Design Movement:** Modern storybook cartography, mixing engraved field-guide lines with warm, tactile game interfaces.
- **Core Principles:** Make learning progress legible at a glance; keep the book one tap away; turn every reward into a transparent, earned outcome; make the interface calm enough for sustained reading.
- **Color Philosophy:** Deep spruce and ink set an exploratory mood. Parchment is the reading surface, while warm marigold marks discoveries and coral distinguishes action and feedback.
- **Layout Paradigm:** An atlas-like expedition map and a compact persistent navigation rail lead into focused worksheet and challenge panels; on narrow screens the map collapses into a horizontal route and bottom navigation.
- **Signature Elements:** A winding dotted trail connecting numbered worksheet seals; layered paper cards with brass edge details; small compass/star progress markers.
- **Interaction Philosophy:** Every control changes state, opens a view, records progress, spends currency, or adjusts a real preference. Show feedback inline and make reading and practice equally accessible.
- **Animation:** Brief trail glow and coin/reward pulses on completion; gentle view transitions; respect reduced motion and never block interaction behind animation.
- **Typography System:** Fraunces for expressive titles, DM Sans for controls and body copy, and a readable system fallback. Use high contrast and comfortable line spacing.
- **Brand Essence:** An illustrated expedition that turns a real vocabulary workbook into a playable, self-paced study journey. Personality: curious, encouraging, dependable.
- **Brand Voice:** Warm, precise, and quietly adventurous. Examples: “The next trail marker is waiting.” “A good guess becomes a stronger word when you learn why.”
- **Wordmark & Logo:** Compass rose nested inside an open-book outline, paired with the WordQuest name in an editorial serif.
- **Signature Brand Color:** Spruce green, `#1F5A4A`.

## Material constraints
The book is a scanned PDF, not machine-readable text. The application must preserve that scan and make its pages reachable rather than implying full OCR conversion. Exact-answer activities are limited to items verified from visible pages; other activities remain readable in the source viewer. Browser storage is local to the current browser/device and can be cleared by the user. This is a functional first version rather than a cloud-account/social platform: no cloud AI, synchronized profiles, shared leaderboard, narrator, or multiplayer is advertised as live.