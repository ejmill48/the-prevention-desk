# The Prevention Desk — Design System

**Direction (Eric, Oct 15, 2026):** the audience is *aspiring* firefighters, inspectors, and EMTs — people reaching for the job. The look must be **eye-catching and fun** for them, while staying credible enough that a fire marshal trusts the content. Energy up front, accuracy underneath.

## Core palette (brand — unchanged)
- **Ember** `#B3271E` — primary. **Ember Dark** `#8C1D15`.
- **Ink** `#22262A` — text/dark sections. **Slate** `#5A6570` — secondary text.
- **Paper** `#F7F4EE` — background. **Amber** `#E39B2D` — highlights, PLUS. ⚠️ **Paper as the site/app GROUND is SUPERSEDED (Eric, Oct 19, 2026 — "I am not liking the cream background"): the ruled ground is Direction C "Signal Colors," steel-gray `#E8ECF0`, per `files/Visual Redesign - Palette and Homepage - 2026-10-19.md`, which governs palette from Oct 19, 2026 (build lane applies it estate-wide). Paper survives as a print/garment ink name in the brand system. *(Note added Oct 19, 2026 — Mistakes Cleanup Ledger M-08.)*

## Energy layer (added Oct 15)
- **Flame** `#E4572E` — gradient partner to Ember.
- **Heat gradient:** `linear-gradient(100deg, #8C1D15, #B3271E 45%, #E4572E 80%, #E39B2D)` — used on the header rule, hero, stats/facts strips, and primary buttons. This is the signature visual: dark-to-flame, like a burn-over.
- **Hero:** near-black ink melting into ember, with an amber glow top-right. Big display type (Archivo 800, clamp 2.3–3.7rem, tight leading).

## Track colors (one accent per certification — wayfinding + personality)
| Track | Accent | Feel |
|---|---|---|
| ICC Fire Inspector II | Ember `#B3271E` | flagship red |
| ICC Fire Inspector I | Flame `#E4572E` | hot orange |
| NFPA CFI | Blueprint `#2563EB` | standards blue |
| Firefighter I | Amber `#E39B2D` | academy gold |
| Firefighter II | Steel `#3E5C7A` | senior slate-blue |
| NREMT EMT | Teal `#0E7C7B` | medical teal |

Used on: cert-bar underlines, card top borders, per-track badges/progress. One accent per context — never rainbow within a single component.

## Components
- **Cards:** white, 6px colored top border, soft shadow, hover lift.
- **Buttons:** heat-gradient fill, 10px radius, lift + deepen shadow on hover. Nothing flat grey.
- **Section titles:** Archivo 800 with a 7px ember bar on the left.
- **Games:** warm ivory panels, deep shadows, ember headings — they should feel like arcade cabinets on a study desk.
- **QOTD:** amber-bordered, warm gradient wash — the daily ritual gets the friendliest surface.
- **Tabs:** dark pills; the App tab carries the heat gradient.

## Fun, dosed correctly
- Gamification visuals belong in the product: streaks, score readouts, "Question X of N" progress, domain bars, rank-style badges.
- Copy stays direct and grown-up (these are certification candidates, not kids): challenge framing ("One of the most-missed numbers on Exam 67"), never cartoonish.
- Emoji: sparing, functional (🔥 streaks, track icons). No confetti, no clip-art.

## Rules that don't bend
- Locked content still reads as a *teaser* (dimmed, unclickable) — the energy pass never weakens tier gating.
- Accessibility: body text stays Ink on the ground (high contrast; the ground is Direction C steel-gray from Oct 19, 2026 — see the token list above); track colors are accents only, never body text on white except Blueprint/Steel/Teal at bold weights.
- The logo, wordmark, and taglines are untouched. Tagline scope (Team Brand Decision, Oct 18, 2026 — `files/Brand Playbook.md` governs): the standing tagline is **T2 "Find it fast. Know why. Walk in ready."**; **T1 "Built by professionals. Backed by the code."** prints at trust-close surfaces only (and on the CORE-1 merch lockup). *(Scope note added Oct 19, 2026 — Mistakes Cleanup Ledger M-07.)*

## Where it lives
- Static preview: `files/site/styles.css` (v2 ENERGY PASS block) + mirrored into `files/app/styles.css`.
- The Next.js build ports this file 1:1 into its theme tokens before any component work.
