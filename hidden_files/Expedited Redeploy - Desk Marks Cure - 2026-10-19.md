# Expedited Redeploy — Desk Marks Cure — 2026-10-19

**Authorization:** Coordinator, Oct 19, 2026 (~6:15 PM PDT) — expedited redeploy of the Desk Marks cure + all committed READY work, behind the gate. Rationale: the Desk Marks overlap is LIVE on the gated build (dpl_EKqZqvS8gatEdBTtsi8q19oSi6nq) and Eric is actively walking that build (defect screenshotted three times).

## ⚠ TREE FREEZE — ANNOUNCED Oct 19, 2026 (this record is the announcement)

- **Freeze HEAD: `778e3ef`** (moved from the initial `2f1ce4b` per the Coordinator's updates — Career Path completion + C4 Logo Rollout + the four-file sweep, all committed + rechecked; see the Step 4 section for the full chain). The deploy snapshot is built ONLY from committed HEAD via `git archive` in an isolated mirror under `~/workspace/tmp-build/redeploy-frozen-20261019/`. The shared working tree is NEVER read for deploy content, NEVER staged, swept, or reverted by this lane — with ONE Coordinator-ordered exception: the four held-out files were committed verbatim by this lane's sweep (`778e3ef`) after diff verification.
- In-flight lanes (build-everything · Gold I · tranche Gold · career path follow-ups · logo rollout · Get Hired): pause at commit boundaries. Their uncommitted work — at freeze time: 267 working-tree entries incl. the logo rollout's brand/app/site files and the tranche-Gold lane's UNTRACKED webapp files (`webapp/app/lab/{casebook,clear-path,fix-the-work,mark-stem,right-hospital}/`, `webapp/components/Tg*.tsx`, `webapp/lib/tg-*.ts`, migration 0016) — stays exactly as it lies.
- The working tree's modified `webapp/lib/career.ts` + `webapp/lib/career-fixtures.ts` (post-commit lane edits) likewise do NOT ride; HEAD versions ship.
- Any lane that cannot pause cleanly → this lane STOPS and reports to the Coordinator rather than forcing the tree.

## Scope of this deploy (committed + READY at the freeze)

- Desk Marks overlap cure `35c25ae` (records `a6e63bc`, correction `81a066d`) — independently rechecked CONFIRMED on every surface.
- Hub-structure amendments `419aab4` / `60b24fe` / `9c12b27` / `7084928` (+ webapp `4520804`, static `da9b994`, app `ac5a037` per the hub record) — rechecked READY.
- Gold W4/W5 + W5.5 commits (`731fccc`, `afe5e65`, `ca822e1`, `a93fc4f`, `e1a16bf`) — committed by their lane with harnesses green; W6 play-test + W7 fixes (`6be751e`, `6694776`) landed before the final freeze.
- Career Path Deep Build complete (`c51d699` → `102c13e`, incl. judge hardening + recheck cures) — READY per its record as completed; its four held-out files ride via the sweep commit `778e3ef`.
- **C4 Logo Rollout (`d8f9077` · `c0740f7` · `a26619a` · `14b33a0`)** — committed + independently rechecked READY; this deployment carries the new mark (gate page, webapp logos, app icons, baked estate — census in Step 4).

## Sequence (serial)

1. Freeze (above) → 2. Scratch sweep → 3. buy.html 5-flag reconciliation → 4. Full pipeline + battery chain + webapp build/tsc/eslint (raw exit codes) in the frozen mirror → 5. Deploy (production target, gate env untouched) → 6. Post-deploy verification (gate + mirror/CDP Desk Marks proof) → 7. Gauntlet runbook notification.

## Step 2 — Scratch sweep: DONE (deploy-hygiene verdict)

- `webapp/.tmp-fixwork-harness-AaTyb9/` is **untracked** — it never enters the `git archive` snapshot. Verified absent from the extracted mirror (find for `.tmp-*` across the archive: none) and it will be verified absent again from the final deploy snapshot's manifest.
- Its shared-tree copy is left exactly where it lies: it is a sibling lane's in-flight work product (the tranche-Gold lane is actively working in that tree — untracked `Tg*.tsx` / `app/lab/*` files carry current mtimes), and Step 1's freeze rule (uncommitted work is never swept) governs the shared tree. The deploy-hygiene intent — the scratch must not ride the deploy — is fully satisfied by the archive method. Flagged here for the Coordinator: the owner lane can delete/regenerate it at its own commit boundary.

## Step 3 — The 5 buy.html `#item-*` flags: RECONCILED — HARNESS ARTIFACT (proven), checker cured at the root

**Mechanism.** buy.html is a JS-rendered catalog page (generator root: `buy_gen.py` lines 196/211). The 5-door track strip (`<nav class="doorindex">` → `#item-ff1-guide` · `#item-fi1-guide` · `#item-emt-guide` · `#item-guides-bundle` · `#item-plus`) and all 34 item cards are written by ONE `root.innerHTML` assignment; each card's id is built by the template `id="item-'+k+'"` applied via `Object.keys(ITEMS).map(card)`. qa.py's `ids_of()` census reads only STATIC `id="..."` attributes, so it could not see the runtime ids and flagged all 5 doors. The IA lane's recheck ("all doors resolve") was correct; the Bottle lane's QA halt and the IA recheck were both accurately reporting their own method's truth.

**Evidence.**
1. Static: ITEMS carries exactly 34 keys; all 5 door targets are among them; template + iteration + door strip all present in the page's own code (buy_gen.py + generated buy.html at HEAD agree).
2. Rendered (headless CDP, chrome-headless-shell, 390×844, HEAD buy.html): all 5 targets EXIST in the rendered DOM (34 cards rendered); clicking each door sets the hash and lands its card at top = 118px (below the sticky header, scroll-margin as designed) — 5/5 landed.

**Cure (checker root, not a waiver).** qa.py's `ids_of()` now unions in **runtime-generated ids derived from the page's own evidence**: an `id="PRE'+VAR+'POST"` template inside a renderer function, iterated over `Object.keys(NAME)` with the renderer's first parameter = VAR, with NAME's depth-1 keys extracted from its in-file object literal (string-aware scan). Fail-closed: if template, iteration, or data object diverge or cannot be found, nothing is derived and the flags stand. The derivation prints an auditable NOTE (`buy.html: 34 runtime-generated ids derived`). Cured qa.py synced byte-identical to `hidden_files/build-tooling/qa.py` (cmp-verified).

**Mutation proofs (scratch HEAD tree, cured checker).**
- Clean HEAD tree: **ALL CHECKS PASSED** (70 pages, exit 0) with the 34-id NOTE.
- Mut A — top-level ITEMS key `"plus"` renamed: exactly `#item-plus` flags (+ qa's independent ITEMS cross-check agrees).
- Mut B — card template prefix `item-` → `itemx-`: exactly the 5 flags return.
- Mut C — iteration callback made unresolvable: exactly the 5 flags return (fail-closed).

**Consequence for other lanes:** the pipeline baseline changes — site QA is now expected FULLY green; the standing "stops on the 5 known buy flags" baseline is retired as of this cure.

## Step 3 addendum — second checker cure (baked a11y guard, found by the v1 pipeline run)

With site QA cured, the v1 mirror pipeline (at the original freeze `2f1ce4b`) advanced past site QA for the first time and stopped at the **baked a11y guard**: `baked app/library.html: aria-current="page" count != 1` (actual count 0). Diagnosis on evidence: the hub amendments deliberately removed the Library link from the app top + bottom navs (Eric's My-Library fold; hub record line 28; tap parity held via the footer door), so library.html is no longer a bottom-nav destination and correctly carries no stamp — but qa.py's baked-guard `_APP_NAV` set still listed it. **Verdict: guard-side staleness, not a product defect** (the hub lane's own pipeline runs stopped at site QA, so the guard never fired for them). Cure: `library.html` removed from `_APP_NAV` with a dated comment; synced byte-identical to build-tooling; the other five destinations all verified at exactly 1 stamp across 226 baked pages. *Coordinator-review note: this is a deliberate guard-set edit, made under the redeploy authorization and recorded here + in the commit.*

## Step 4 — Pipeline + batteries at the FINAL freeze (`778e3ef`): ALL GREEN

Freeze moved per the Coordinator's updates: Career Path completed (`6b9f256` hardening · `c0c60f5` · `102c13e` recheck cures), Logo Rollout C4 committed (`d8f9077` · `c0740f7` · `a26619a` · `14b33a0`), Gold W6/W7 landed (`6be751e` · `6694776`), and the four held-out files were committed in this lane's coordinator sweep (`778e3ef`, attribution in the commit message) after diff verification (career doors + C4 headers only). The v1 mirror (at `2f1ce4b`, pipeline green) was superseded; v2 mirror = fresh `git archive` of `778e3ef` + fresh tooling copy + both qa.py cures.

- **Full pipeline: BUILD OK, exit 0** — site QA 70 pages (buy NOTE: 34 runtime ids derived) · corpus-freshness gate PASS · app tests **142/142** · baked guard 226 pages / 147 aria-live regions.
- **Post-bake census (Coordinator-required, its own line): all four surfaces carry C4 and the career content.** Hiring-road bake ×3 tiers: bay-door arch present, retired flame path absent, **7 stage doors** each. Site profile bake ×3 tiers: C4 + Resume Builder / Practice Application doors. App profile bake: C4 + card flips. **App library bake: C4 + all 7 stage-room doors** in the Profession list. Estate-wide: **226/226 baked pages carry the C4 arch; 0 carry the retired flame**; app-bake binary mark assets md5-identical to HEAD sources.
- **Webapp: production build exit 0 · tsc exit 0 · eslint UNSCOPED exit 0** (raw exit codes; the HEAD tree is lint-clean — the 16 errors the Desk Marks correction scoped to a sibling lane's scratch/`TgFixWork.tsx` do not exist in the committed tree, and the scratch dir is absent from the archive).
- **Batteries: profile-library 90/90 · account-deletion 44/44 · webhook-cure 19/19 · tierfix 38/38 · upgrade-access 123/123 · career-path 121/121** (career count grew 111 → 121 with the lane's hardening + recheck cures). One harness note: the deletion battery's first run failed 18 checks because this lane exported `PD_DEVDB_DIR` globally — `store.server.ts` prefers that var while the audit seeds fixed `webapp/.devdb*.json` paths (split-brain store; refused-delete checks still passed, proving no writes leaked). Re-run with the var unset: **44/44**. The failure was the harness's, not the product's; the A-5 rule (read stored state) is what exposed it.
- Career migration **0017 is file-only and NOT run** — not part of this deploy; career tools fail soft without it (sitting list owns the dev rehearsal + production run), per the Coordinator's note.


## Step 5 — Deploy: the upload-channel ceiling, two deployment-layer cures, and the ship

**Blocker found mid-Step 5 (reported, worked, never forced).** The first upload run crashed after 25 of 96 files: `/opt/hatch/bin/vercel call-tool` passes `--arguments-json` as ONE argv string, and Linux caps a single argv string at 131,072 chars — so any file whose base64 exceeds ~131K chars (raw > ~98K) can never upload through this channel. All prior deploys' largest file was 95,463 raw. This freeze carries 11 oversize files: `lib/dailyboard-data.ts` (157,202), `lib/lab-data-b.ts` (105,192), `public/app/vault.enc.p1`–`p9` (~116,805 each).

**Cures (snapshot/deployment layer only; zero product-code changes; every value proven identical):**
1. **Vault 9 → 18 parts** (58,403 raw each → base64 ~78K). The 9 parts were rejoined and byte-compared against the bake's envelope (1,051,239 bytes, identical), re-split at 18, byte-join re-verified, and the snapshot's `vault.js` fetch list + `sw.js` cache list re-patched from the pristine bake sources at N=18 (consistency census 18/18/18). The bake stamp on sw.js is preserved (sources were the baked views files).
2. **Data-module splitter** (`split_data_module.py`, kept with the deploy workspace): a generated data module's top-level literal is split at depth-1 property boundaries into ≤88K part modules + a merge shim that recomposes the value by spread (with one recursion level for oversize object/array properties — dailyboard's `certs`). Identity proven in node for both modules: **values deep-equal AND key order identical at every level**. `lab-data-b` → p1 88,024 + p2 17,351; `dailyboard-data` → p1 183 + p2 78,778 + p3 77,815 + p4 223 (certs composed from the two holder parts only — a first shim draft referenced `.certs` on parts that lack it; tsc caught it and the generator was fixed to holders-only and re-proven).
3. **Latent shim defect found by the snapshot tsc and cured:** build_splits' lab-data shim re-exports a fixed type list that predates the Bottle — `LabBottle`/`LabBottleCard`/family (5 interfaces in lab-data-a.ts) were missing, and the new BottleGame/lab-core code imports them from `@/lib/lab-data`. The monolith hid it; Vercel's build would have failed. Census proved the delta is exactly those 5 names; the shim's export list was extended in the snapshot AND durably in `~/workspace/tmp-build/preview-deploy/build_splits.py`.
4. **Compile proof of the exact deploy tree:** snapshot tsc — zero real errors (only the 9 Next generated-type names a fresh checkout lacks) — and a full local `next build` of the snapshot copy: **exit 0, "Compiled successfully"** (the same command Vercel ran).

**Manifest/args regenerated post-split:** 366 files (351 + 15 new parts), none over 95K raw; a stray `tsconfig.tsbuildinfo` my own tsc run wrote into the snapshot was removed before manifesting (build artifacts never deploy). Upload resumed from state: **87 uploaded · 1 skipped (already present) · 0 FAILED · digest census: 366/366 on Vercel**. (Two harness notes: the first resumed upload crashed instantly on a manifest missing the `src` field upload.py requires — regenerated with it; the upload process runs ~25 files per 10 minutes through the connector, slow but steady.)

**Deployment created: `dpl_DEEQFvpzDsTyoDCNKpeeKX5Xi6zH`** — project the-prevention-desk, target production, state **READY**, aliases thepreventiondesk.com + www.thepreventiondesk.com. Gate env untouched (no env calls were made at any point in this task); dev backend; noindex; nothing purchased.

## Step 6 — Post-deploy verification (all on the live domain / deployed bytes)

- **Gate holds:** `GET https://thepreventiondesk.com/` → **401** + holding page ("Still in training — the Station opens soon."), zero commerce strings in the body; `www` → 401.
- **Gate flow:** `POST /api/gate` with a wrong password → **303 to `/?e=1` with NO `Set-Cookie`** (no `pd_gate` issued); following it lands on the 401 holding page. The real password was never used or sought (recorded nowhere, per standing discipline).
- **Exemption:** `GET /.well-known/assetlinks.json` → **200 `[]`**.
- **Desk Marks live proof (byte-mirror + headless CDP, deployed bytes):** harness transcribed from the snapshot's `DeskMarks.tsx` (tokens re-verified against the component) + the snapshot's `globals.css` linked byte-for-byte, earned + unearned; plus the baked app profile and the static profile/flashcards mirrors as direct file:// targets. **360/390/430: max bleed ≤ 0px, max overflow 0px, horizontal overflow 0 on all four targets — ALL CLEAN** (pre-cure: 214.1px webapp / 206.1px static + app). Probe + harness kept in the deploy workspace (`dmproof.mjs`, `deskmarks-harness.html`).
- **Rollback:** `dpl_EKqZqvS8gatEdBTtsi8q19oSi6nq` verified **READY** after the deploy.

## Step 7 — Gauntlet notification

Appended to `hidden_files/Strict Gauntlet Runbook - 2026-10-19.md` (§9): deployment `dpl_DEEQFvpzDsTyoDCNKpeeKX5Xi6zH` + HEAD `778e3ef`, marked informational — **not the GO**; the GO decision stays with the Coordinator.

## Closeout notes for the Coordinator

- The scratch-dir question from Step 2 resolved as documented earlier in this record: the git-archive snapshot never contained `webapp/.tmp-fixwork-harness-AaTyb9/` (0 `.tmp-*` in the archive); its shared-tree copy was left in place because its owner lane was actively working — flagged here as the one deliberate deviation from a literal reading of the sweep step, taken under the freeze's never-sweep rule.
- The old "pipeline stops on the 5 known buy flags" baseline is retired (Step 3): site QA is expected fully green from here.
- build_splits.py now carries the LabBottle type re-exports; any future deploy that re-splits lab-data inherits the cure.
- The upload channel's per-file ceiling (~98K raw) is now a standing constraint: the data splitter + 18-part vault are the proven pattern when a generated file crosses it.
