# Fix Round — Tutor Provider Hardening — 2026-10-17

**Decision (team, under Eric's standing latitude — not queued for his ruling):** close the Webapp Lead's cross-verification condition in code rather than carrying it as a sitting-checklist item alone. A checklist line can be missed; a code path cannot. The sitting docs still carry the belt-and-braces env check.

## The catch (Lead, cross-verification claim 1)
`providerChoice()` in `webapp/lib/tutor/config.ts` checked `TUTOR_PROVIDER=mock` BEFORE the Supabase-mode dark rule. An environment that (mis)set `TUTOR_PROVIDER=mock` in production would have served mock answers to real customers with no Anthropic key. The builder's report disclosed the ordering; the Lead confirmed the dark guarantee held only for the production configuration as specced.

## The fix — `webapp/lib/tutor/config.ts`
- `providerChoice()` now branches on mode FIRST: if `supabaseConfigured()` (production mode), it returns `"anthropic"` when a key exists, else `null` (dark) — `TUTOR_PROVIDER` is not read at all in that branch, so no value of it (mock / anthropic / garbage) can select the mock.
- Dev mode (no Supabase configured) is unchanged below that branch: `TUTOR_PROVIDER=mock` still forces the mock for test rigs, key still wins, no-key default is still the mock.
- The header comment was rewritten to state the hardened law.
- Nothing else changed: a `null` provider already flows into the service layer's kill-switch/dark path (unavailable state, logged, no billing).

## Sitting docs (belt-and-braces)
- `files/Launch Sitting Checklist.md` — hard-gate section gains a TUTOR ENV item: `TUTOR_PROVIDER` must be UNSET in Vercel production; verify at deploy time even though the code fails closed.
- `files/Launch Tap-Through Pack - 2026-10-17.md` — env table gains a `TUTOR_PROVIDER` row marked "Must be UNSET in Vercel production."

## Validation
1. **Env-matrix unit proof** (real `providerChoice()` compiled from source with the project's tsc; 11 cases): PROD + `TUTOR_PROVIDER=mock` + no key → **null** (the catch — pre-fix this returned `"mock"`); PROD + mock + key → `"anthropic"`; PROD + anthropic/garbage/unset + no key → **null**; PROD + tutor disabled → null. DEV + mock forced → `"mock"`; DEV + no key → `"mock"`; DEV + key → `"anthropic"`. **11/11.**
2. **Boot A — simulated production** (dummy Supabase URL/keys, `TUTOR_ENABLED=1`, `TUTOR_PROVIDER=mock`, no key): `/api/tutor/chat` → **401** with no answer payload; `/api/tutor/explain` → **401**; `/api/dev/register` → **409** (Supabase mode genuinely engaged). Landing stream: content from sections before AND after the TutorQotd slot (incl. the end-of-page streaming scripts) was received, the ordinary "Question of the Day" feature is present, and `tutor-qotd` / tutor explanation text occur **0 times** — the tutor block rendered nothing, not mock content. (Method note: the dummy-env landing stream never terminates — a server component awaits the unreachable dummy host; the Lead hit the same shape. The tutor slot's emptiness is proven by the stream having passed its position, and by the unit proof above.)
3. **Boot B — dev mode** (no Supabase vars, `TUTOR_PROVIDER=mock`): dev register 200; signed-in `/api/tutor/chat` → **200** with a substantive grounded mock reply; landing renders the `tutor-qotd` block. Dev rigs unaffected. **5/5.**
4. **Full audit battery** (`scripts/tutor-audit.mjs`, the builder's own): **74 passed, 0 failed** — identical to the pre-fix result; the D5 dummy-Supabase section (which itself boots with `TUTOR_PROVIDER=mock`) still passes.
5. **Build + lint:** `npm run build` PASS, `npm run lint` clean (0 errors).

## Files changed
- `webapp/lib/tutor/config.ts` (provider selection + law comment)
- `files/Launch Sitting Checklist.md` (hard-gate TUTOR ENV item)
- `files/Launch Tap-Through Pack - 2026-10-17.md` (env-table row)

Committed: nothing (Coordinator commits after verification). Test rigs ran on throwaway ports/stores; all proof servers stopped; no tree residue.
