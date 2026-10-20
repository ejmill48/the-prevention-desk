---
id: prevention-desk-daily-health
title: Prevention Desk — daily health check (silent unless red)
enabled: true
owner: goal:side-business-red-tag-prep-exam-products
mode: task
schedule:
  kind: daily
  timezone: '@user.current'
  time: 07:52:00
delivery:
  - chat_id: 86ec4472-29c7-4858-9e6e-7f7a07dc9e66
metadata:
  tags: [cron:flexible-time]
  originating_chat_context_json: '{"chat_id":"86ec4472-29c7-4858-9e6e-7f7a07dc9e66","origin_provider":"main","chat_kind":"direct","provider":"main","event_kind":"message","require_mention":false,"device_id":"38d436c6ced7de0f"}'
  presentation_locale: en-US
---
Daily health check for **The Prevention Desk** (Desk Manager, Layer 1). The business is pre-launch; this checks build integrity of the local sources. Local files only — never deploy, publish, send, post, spend, or contact anyone.

## Checks
1. Run `python3 ~/workspace/tmp-build/build_all.py`. It must end with "BUILD OK". This covers: sample-pack generation (with citation/stem flag-cleaning), all page generators, site qa.py (broken links/anchors, price tokens vs the pricing law in the Catalog Roadmap, answer-position balance, funnel rules, badge purity, and the ⚠️ VERIFY-flag leak guard — customer-facing pages must never render an internal VERIFY flag), the static app's test suite, and view baking.
   - If `~/workspace/tmp-build/` was wiped between sessions, say so in the failure report — do not improvise replacement tooling.
2. Compile the webapp: `cd ~/workspace/goals/side-business-red-tag-prep-exam-products/webapp && npm run build` — must compile and generate all pages.
3. Grep the baked views (`~/workspace/tmp-build/views/`) for "Eric Miller" — the brand rule (Oct 16, 2026) is professionals-plural; the name must not appear in any customer-facing page. (The banner-marked DRAFT *-pack.html review masters are addressed to Eric and exempt from check 3's spirit, but the VERIFY guard in check 1 already exempts only those same files — match that scope: report name hits only outside *-pack.html files.)
4. **Question of the Day review (Eric, Oct 16, 2026).** There is ONE QOTD per day for the whole Desk, drawn from any certification's bank by the shared algorithm in `~/workspace/tmp-build/qotd_pool.py`: pool = unflagged master questions only (a question is flagged iff ⚠️ appears within its own block, bounded at the next `## ` heading — the masters' closing review summaries are furniture, not flags); pick(day) = POOL[((day − EPOCH) * STEP) mod N], EPOCH = UTC day of 2026-10-16. Read N and STEP from the module and confirm they match the webapp's constants (N=480, STEP=89 as of Oct 18, 2026 — the pool grew to 480 with the Wave 2 integrations: FF-I 150 + EMT 130 single-answer items (its 20 TEI items stay out of the pool under the single-only guard) + 4×50; a mismatch means the surfaces have drifted and IS a failure). Compute today's pick and verify: (a) the picked question is in the pool (therefore unflagged — if the pool module itself fails to import or the pick carries a flag anywhere, that is a failure); (b) its stem does not match any stem logged in the previous 60 entries of the QOTD log. Append one line to `~/workspace/goals/side-business-red-tag-prep-exam-products/hidden_files/desk-qotd-log.md`: UTC date, day number, cert slug, and the first 60 characters of the stem. The daily build in check 1 also re-bakes the PLUS QOTD Archive (site + app), which is how yesterday's question gets filed — confirm `qotd-archive.html` exists in the baked views and, once at least one day has passed since 2026-10-16 UTC, that it contains an entry dated yesterday (UTC).

## Reporting — silence is the green state
- If ALL checks pass: log one line (date + "green") to `~/workspace/goals/side-business-red-tag-prep-exam-products/hidden_files/desk-health-log.md` and produce NO chat message. Eric's standing preference: never report routine no-change results.
- If ANY check fails: report in this chat the same morning, naming the failing check and the exact error output, and log it. Do not attempt fixes to customer-facing content; a named failure is the deliverable.
