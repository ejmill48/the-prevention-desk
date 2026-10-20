# The Prevention Desk — App

The installable web app for The Prevention Desk, built in the **same stack and style as the website** (static HTML/CSS/vanilla JS, same brand palette, type, and shield mark — no framework, no build step).

## Pages
| Page | What it is |
|---|---|
| `index.html` | **Landing page** — hero, trust strip, app pitch + install card, Question of the Day, product line, members overview, departments entry |
| `pricing.html` | **Pricing** — four shelves, all packets, bundles (Guides $82 / Systems $119 / Career Track $187 / All-Access $499), owner ladder ($39/$69), PLUS locked terms ($39/$65/$89 — no month-to-month), Firefighter & EMT tracks, crew packs ($345/$589), Sprint Challenge ($149), decided refund policy |
| `demo.html` | **Functional demo** — Member Sprint (25 Q / 30 min), Exam Sim (50 Q / 2 hrs, scaled-75 readout), Mini-Exam (10 Q), Lookup Racer, Spot the Violation, Flashcards (8 selectable decks: FI-II Key Numbers, FI-II Exam Bank, and all six tracks); domain scoring + weakest-domain diagnosis; a Readiness dashboard (per-domain mastery + plain-language verdict from run history); a Your-misses review on every scored run; a weakest-domain drill; pause/resume on timed runs (a paused Exam Sim is labeled and excluded from readiness); a QOTD streak; progress saved on-device (localStorage) |
| `library.html` | Sample packs, Desk List starter library + signup, full 14-term glossary, prevention updates, FAQ, About — the rest of the website's content |
| `departments.html` | **For Departments & Training Officers** — why departments buy, Crew Readiness (packs, team-run setup, the published report field list), Department Purchasing (procurement block + quote promise), Training Resources starter directory, Officer Development preview with a sample Tailboard Talk, the Officer’s Own Ladder, officer requests |
| `help-now.html` | **Help Now** — the Mental Health Corner’s crisis page, native and fully offline: 988, Crisis Text Line, Veterans Crisis Line, Fire/EMS Helpline, Safe Call Now, SAMHSA. No commerce, by charter |
| `tests.html` | **Automated tests in the browser** — the same checks as the Node runner. **Internal QA surface — deliberately NOT in the app nav** (Convergence Quick Round, Oct 18, 2026; F-ARCH S2-6): a user-facing "Tests" door promised study tests and delivered the test harness, so the door was removed; the page stays for the team, reachable by direct path |

## Install / "download"
The app is a PWA: `manifest.webmanifest` + `sw.js` (offline shell). The red app bar on every page carries the **Download the app** button (`beforeinstallprompt` where the browser offers it, with manual Add-to-Home-Screen instructions otherwise). Website promo: the main site links here from its app banners and `app.html` page.

## Run it
Open `index.html` in a browser, or serve the folder: `npx serve .` — no build step.

## Tests
```bash
node tests/run-tests.mjs   # 25 data/content checks + 9 structural checks; exit 0 = green
```
Checks live in `checks.js` and are shared verbatim between the Node runner and `tests.html`.

## Data files
- `bank.js` — the 50-question timed bank (same file as the website's `timed-bank.js`)
- `data.js` — products, bundles, PLUS terms, crew packs, QOTD, Racer, Violations, Mini-Exam, Flashcards, Glossary, per-track question sets (TRACKQ)
- `app.js` — scoring engine (`scoreRun`), on-device progress store, install handling, QOTD renderer

## Brand rules carried over from the website
Original questions only, a source citation on every question, no guaranteed-pass claims, no fabricated reviews or testimonials, not affiliated with ICC, NFPA, or NREMT.
