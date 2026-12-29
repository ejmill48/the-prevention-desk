# Seam receipt — FO1-M2-L01 binding package (Increment 11, Dec 21, 2026)

**Package:** this directory — `FO1-M2-L01__FO1-M2-L01.md` (11,926 B, SHA-256
`04703fe0cb736e3a11569ee4eb3cdc2fd7d049264c39b2c8fd5b032dba7cab7b`) + `MANIFEST.sha256`.

**Source:** Part 1 of the Inc03 R2 package
(`TPD_Gemini_Educational_Production_Inc03_R2_Complete_2026-12-21.md`, member SHA-256
`d2fc4929…`; custody `~/workspace/inc03-r2-custody-2026-12-21/`), reproduced verbatim under a
tree-precedent status header (additive only; the source package is preserved unchanged).
Mechanical completeness of the source package was re-verified first-hand Dec 21, 2026:
16/16 stems, 64/64 options, 64/64 rationales, key balance exactly A4/B4/C4/D4, key
agreement 16/16.

**Gate run (the actual ingestion path):** `node scripts/unified-ingestion-gate.mjs
incoming/increment-11-fo1-binding`

- Layer 1 — content gate: **ACCEPT** (integrity, registry identity + title, status labels,
  quarantine, bank quality all pass).
- Layer 2 — Gate v3 via host driver: **no substantive failures**; 1 item declared
  (FO1-M2-L01); provenance absence recorded (C01/C04 — no independent reviewer packet).
- **Unified verdict: ACCEPT — PROVENANCE: NOT ESTABLISHED** (the standing posture of every
  binding in this tree; no independent review is claimed; SME 0/152).

**Binding (isolated tree only):** the identical bytes are bound at
`webapp/data/canonical/bodies/FO1-M2-L01__FO1-M2-L01.md`; `supplemental-bodies.json` gained
the FO1-M2-L01 entry (147 supplemental bodies) — the binding is recorded there only,
exactly as the other post-v4 bindings: the canonical registry itself stays byte-identical
to the preserved nav-v4 registry of record (harness F11). Census effect: **152/152
BODY_BOUND in isolation**; SME-approved remains **0/152**; all records remain
DEV_ONLY_UNVERIFIED.

**Authority pin:** NOT RESOLVED and recorded as not blocking — the body asserts no
single-edition alignment; it carries both pathways labeled (WA SFMO IFSTA Company Officer
6th Ed. / NFPA 1021 active; 7th Ed. (2025) / NFPA 1020 (2025) Ch. 9 transition only), per
the ruled dual-pathway handling. The pin ruling itself remains Eric's, for the SME phase.

**Not claimed:** PLI/Slappy2 grade of Inc03 R2 (still owed), SME approval (0/152), any
integration beyond this isolated tree. No push, no merge, no deployment.
