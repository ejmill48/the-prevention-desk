/**
 * Label-kind mode art — the per-mode plate switch for LabLabeling
 * (QA's played pin on the ladder face + Division's cure semantics,
 * Nov 14, 2026). Learn is the only labeled state: the ANSWERED plate
 * serves there alone. Drill · Recall · Apply · Timed serve the same
 * photograph with its added annotation removed — CD's unlabeled
 * variants (files/brand/unlabeled-variants-2026-11-14/, seated in
 * public/lab/scenes/), geometry identical to the seated plates, so
 * the packs' pins land on the same parts in every mode.
 *
 * This map lives beside the component, not in lib/lab-data.ts: that
 * file is GENERATED (gen_lab.py) and its pack art strings keep the
 * answered plate of record; the mode switch is a serving concern.
 * A pack whose plate carries no added annotation (the clean
 * photographs, the drawn Heart) is absent here and serves its art
 * unchanged in every mode. The pump panel's placards and the
 * capnography readout are the gear's own markings and the question's
 * data — they stand in all modes by CD's census, so those plates are
 * absent here too.
 *
 * MWS binds like the other seven (Nov 14, 2026): the v5 plate that
 * seats on PLI's PIN MAP v5.1 is the CLEAN RECOMPOSITE — chipless
 * by construction (no watermark, no chips, no text anywhere on the
 * pixels; the Frame 1 · DUMP / Frame 2 · DRAFT words live in the
 * plate-of-record comment in lib/lab-data.ts, which renders
 * nothing). Its answered state is the pin data, never the pixels,
 * so the unlabeled seat is a byte-identical copy of the v5 plate
 * (public/lab/scenes/gear-mws-unlabeled.png) — it exists so the
 * switch binds the pack uniformly, not because any art had to be
 * produced. (The earlier state — the chipless variant derived from
 * v4, retired whole with v4 — is superseded by this read of the
 * seated file itself, CD's correction of record.)
 */
export const UNLABELED_PLATE: Record<string, string> = {
  "/lab/scenes/ladder-plate-v3.png": "/lab/scenes/ladder-plate-v3-unlabeled.png",
  "/lab/scenes/gear-tools.png": "/lab/scenes/gear-tools-unlabeled.png",
  "/lab/scenes/gear-mws.png": "/lab/scenes/gear-mws-unlabeled.png",
  "/lab/scenes/construction-type-1.png": "/lab/scenes/construction-type-1-unlabeled.png",
  "/lab/scenes/construction-type-2.png": "/lab/scenes/construction-type-2-unlabeled.png",
  "/lab/scenes/construction-type-3.png": "/lab/scenes/construction-type-3-unlabeled.png",
  "/lab/scenes/construction-type-4.png": "/lab/scenes/construction-type-4-unlabeled.png",
  "/lab/scenes/construction-type-5.png": "/lab/scenes/construction-type-5-unlabeled.png",
};

/** The pack art as the given mode serves it: the answered plate in
 *  Learn; in every test mode, the unlabeled variant where one exists,
 *  the art unchanged where the plate is clean. The swap anchors on
 *  the image's href — a plate's art comment may also name the
 *  answered file (the ladder's plate-of-record note does), and the
 *  record's words are not the serving surface; the href appears
 *  exactly once in a pack's art string. */
export function plateArtForMode(art: string, mode: string): string {
  if (mode === "learn") return art;
  for (const answered of Object.keys(UNLABELED_PLATE)) {
    const href = `href="${answered}"`;
    if (art.includes(href)) return art.replace(href, `href="${UNLABELED_PLATE[answered]}"`);
  }
  return art;
}
