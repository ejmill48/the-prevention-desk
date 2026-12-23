# Gate v3 — installation record (Increment 11, Dec 21, 2026)

**What is installed here, byte-exact:** Gemini's `TPD_Mandatory_Ingest_Gate_v3_20261219.zip`
(SHA-256 `5a27b57caf17a5814ba78ab40445adb17a654e93e6870d9ed47c873fd863c546`, the sender pin,
verified on download from Gemini custody `~/workspace/gemini-session11-custody/`):

| Member | Bytes | SHA-256 (matches the archive's own MANIFEST.sha256) |
|---|---|---|
| `mandatory_gate.py` | 14,261 | `10db8fa1379e981e660f288fd0a2204262a1f393c3d3c6b2a9f6f15889708b3f` |
| `test_mandatory_gate_and_bypasses.py` | 8,022 | `ae778cf97045d4d55234108221109e484c68b80c1325543dcff34f37fd2504a3` |
| `tpd-mandatory-ingest-gate.yml` | 934 | `645dda464081463adf30537c24b58895462e527eef9bc405aa6374a75954a087` |
| `MANIFEST.sha256` | 282 | (the archive's own manifest, carried with the install) |

The installed files are **not modified**. The CI workflow file is carried for the record;
it is not active in this local-only tree (no push exists), and its known weakness stands:
it only runs when `TPD_PACKAGE_ZIP` is set, so it is not load-bearing here either — the
load-bearing path is `scripts/unified-ingestion-gate.mjs`, wired into
`scripts/ingestion-boundary-check.mjs` and therefore into the route check and the build chain.

**Authority for installing despite the HOLD:** Gate v3 stood under Slappy2's independent
HOLD (Dec 19, 2026). Eric's EXECUTION ORDER — ISOLATED INTEGRATION (Dec 21, 2026, 15:22 PST)
supersedes the hold **for the isolated lane only**: install/verify the unified gate in the
actual ingestion path and confirm fail-closed behavior. Nothing here upgrades Gate v3's
independent-acceptance state; Slappy2's verdict remains the record for the joined estate.

**Slappy2's HOLD findings, and how this installation answers each:**

1. *Fixture rejections were not defect-aware* (all four authentic fixtures exited 1 on
   C01/C02/C08 missing inputs only). — The defect-aware layer of the unified gate is the
   content gate (`scripts/ingestion-gate.mjs`), which as of Increment 11 catches the F12
   bundle's substantive defects by name (duplicate keyed option text in FO1-CMD-033/055;
   ledger↔master mapping inconsistency on 85/110). Gate v3 is not asked to do that job.
2. *All six v2-felling mutations still falsely passed* (digest excludes
   rationale/citation/derivative/holds; CLI omits original-bank + registry inputs;
   reviewer proof checks shape only). — `run_gate_v3_host.py` supplies the omitted inputs
   host-side: inventory computed from the package's actual bytes, canonical lessons pinned
   from this tree's registry, original bank reconstructed from the package's own
   correction ledger (so C06 can fire). The digest limitation stands as a known limit of
   C04 anchoring and is one reason C04 absence is reported, never papered over.
3. *Positives were synthetic.* — Still true of v3's own bundled tests. The unified battery
   (`scripts/unified-gate-battery.mjs`) therefore runs the AUTHENTIC F12 bundle as the
   negative fixture and a package built from the tree's own ruled EMT-M2-L01 SAMPLE body
   as the positive control.
4. *CI workflow conditional on TPD_PACKAGE_ZIP = no protection.* — Conceded; see above.
   Protection in this tree is the boundary check in the build chain, not the workflow.

**Verdict semantics of the unified path** (see `scripts/unified-ingestion-gate.mjs`):
REJECT when the content gate rejects, or Gate v3 reports a substantive failure
(C02/C03/C05/C06/C07/C09/C10, C08 where the item carries a lesson mapping), or either
layer errors. C01/C04 absence (no independent reviewer packet) is reported as
**PROVENANCE: NOT ESTABLISHED** on every run — it blocks any claim of independent review
and any state upgrade; it has never been the basis of a binding in this DEV_ONLY tree
(the 151 standing bindings rest on the content gate + the human binding gate, SME 0/152).
C08 failures for bank items whose source schema carries no lesson_id/lesson_body are
recorded as SCHEMA_ABSENCE with the items named; bank substance is judged by the content
gate. No file in this directory fabricates a reviewer packet, ever; the battery's
positive-control packet is generated inside the battery, labeled FIXTURE in its own
fields, and lives only in the battery's temp directory.

**What Gate v3's own header says, preserved:** passing it certifies
structural/integrity/provenance compliance ONLY — never instructional approval or SME
sign-off. That stands.
