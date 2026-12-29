import frameJson from "../data/code-chase/a2-09-fi2-frame-2021.json";
import type { CcCode, CcTreeNode } from "./codechase-data";

/**
 * A2-09 (Audit Wave, Batch 2) — the Code Chase PRESCRIPTION FRAME
 * for Fire Inspector II, 2021 FORM ONLY, seated on the served Code
 * Chase player's data home (lib/codechase-data.ts re-exports this
 * stock beside CC_SET).
 *
 * WHAT THIS STOCK IS — AND IS NOT. This is prescription stock,
 * never a scored mode: no rung, no threshold, no pass prediction
 * attaches to it anywhere (the F-3 Lookup Mastery Ladder spec's
 * construction, PLI-sustained Nov 9, 2026). Nothing here is a fixed
 * set and nothing here is a CcItemDef: FI-II has no passed chase
 * set, and NO situation is composed at this build — situations and
 * scored chase items are authored application standing an accuracy
 * pass gate of their own (the FI-I form's own header teaches the
 * division: the question content rides bank items verbatim, and the
 * staged situations + tree compositions stood the gate as data
 * before the FI-I set loaded). What Division authored, and what
 * this seating loads, is the FRAME: the draw rule, the eligibility
 * census at the timed bank's pin, the per-form separation, and the
 * shallow register's rule.
 *
 * CONTENT OF RECORD: the Division's staged artifact (files/Audit
 * Wave - A2-09 CODE CHASE FI-II PRESCRIPTION FRAME (Staged) -
 * 2026-11-10.json · 24,691 B · sha256 0363bfa9…), sustained whole
 * by PLI's check (Nov 10, 2026: both pools re-derived set-identical
 * at the banks' pins, every pooled citation byte-equal). The
 * artifact carries both forms as separate stocks inside one file;
 * this seating is a PROJECTION, not a copy — the seated data file
 * (data/code-chase/a2-09-fi2-frame-2021.json) carries the frame's
 * governing fields verbatim and the 2021 stock only, value-for-value
 * (the seating harness deep-proves every seated value against the
 * artifact). The bank of record is unmoved (data/questions/
 * fi2-timed.json · 93,137 B · sha256 1817be42… · 102 items).
 *
 * PER-FORM, NEVER BLENDED — EXECUTED, NOT JUST PRINTED. The 2024
 * form DOES NOT SEAT: it claims no served state, and its seating
 * waits on the 2024 serving layer (Part 1 WG-01). No 2024 stock is
 * seated, stubbed, or pre-built anywhere in this tree by this act —
 * the seated JSON holds no 2024 form and no 2024 citation, and this
 * module imports no other form's data. The twin banks share item
 * ids, so the separation is proven at citation grain: every entry
 * this stock can prescribe carries a 2021 citation drawn from the
 * 2021 bank alone.
 *
 * THE BUILD-SIDE ACT THIS FILE PERFORMS: the chapter trees the
 * chases navigate are composed HERE, at App's build, from the
 * pool's chapter census — the frame's own treeComposition field
 * charges exactly that ("composition is a build act on this
 * frame's census, not an authoring act here"). The composition is
 * mechanical and invents nothing: one root per (book, chapter)
 * pair in the census (32 roots over the census's 29 chapter
 * strings — chapters 507 · 903 · 907 stand in both books), each
 * root's leaves the pair's pooled sections in pool order, every
 * leaf's cite the frame's citation byte-for-byte, every label
 * composed from the frame's own fields. The trees are CcTreeNode[]
 * in the player's own type, so the player's core math (ccLeaves ·
 * ccPathTo · ccWalkTo in lib/codechase-core.ts) walks them
 * unchanged — the harness proves it does.
 *
 * THE DRAW (ccFi2Prescription2021): from a learner's miss record
 * on the 2021 timed form, for each missed item whose citation
 * resolves to section depth, the prescription names the book, the
 * chapter, and the governing section to find — find first, answer
 * second, the served player's order, the item's stem re-read only
 * after the section is found. Missed items outside the pool stand
 * in the shallow register BY RULE (their citations stop at chapter
 * grain; a prescription that invented a section for them would
 * counterfeit the chase). The draw returns the prescription and
 * the register and nothing else — there is no score in its shape.
 */

export interface CcFi2PoolEntry {
  item: string;
  book: CcCode;
  chapter: string;
  section: string;
  citation: string;
  domain: string;
  status: string;
}

export interface CcFi2Frame2021 {
  bank: string;
  bankPin: string;
  items: number;
  eligibleDrawPool: CcFi2PoolEntry[];
  poolCount: number;
  byBook: Record<CcCode, number>;
  chapters: string[];
}

export interface CcFi2Prescription {
  /** Missed items the frame prescribes, in miss-record order —
   *  each entry names the book, chapter, and governing section to
   *  find. The prescription itself is never scored. */
  prescribed: CcFi2PoolEntry[];
  /** Missed items standing in the shallow register, in
   *  miss-record order: their citations resolve only to chapter
   *  grain, so the frame names no section for them. */
  shallowRegister: string[];
}

interface CcFi2FrameFile {
  form: string;
  perFormNeverBlended: string;
  drawRule: string;
  shallowRegisterNote: string;
  treeComposition: string;
  serving: { "2021": string };
  frames: { "2021": CcFi2Frame2021 };
}

const FILE = (frameJson as unknown as { "code-chase-fi2-prescription-frame": CcFi2FrameFile })[
  "code-chase-fi2-prescription-frame"
];

/** The frame's governing fields, verbatim from the artifact of
 *  record — the seated face of the F-3 construction: prescription,
 *  never scored · per-form, never blended · the draw rule · the
 *  shallow register's rule · the tree-composition charge. */
export const CC_FI2_FRAME_LAW = {
  form: FILE.form,
  perFormNeverBlended: FILE.perFormNeverBlended,
  drawRule: FILE.drawRule,
  shallowRegisterNote: FILE.shallowRegisterNote,
  treeComposition: FILE.treeComposition,
  serving2021: FILE.serving["2021"],
} as const;

/** The 2021 form's stock, exactly as sustained: bank fi2-timed.json
 *  at pin 1817be42…, 102 items, a 44-item draw pool. */
export const CC_FI2_FRAME_2021: CcFi2Frame2021 = FILE.frames["2021"];

/** The 2021 draw pool in the frame's own order (44 entries —
 *  IBC 32 · IFC 12). */
export const CC_FI2_POOL_2021: CcFi2PoolEntry[] = CC_FI2_FRAME_2021.eligibleDrawPool;

const POOL_BY_ITEM = new Map(CC_FI2_POOL_2021.map((e) => [e.item, e]));

/**
 * The chapter trees, composed at this build from the pool's
 * chapter census (see the header): one root per (book, chapter)
 * pair, in pool first-appearance order; the pair's pooled sections
 * as leaves, in pool order. Leaf ids key on the bank item, so the
 * player's walk math resolves each leaf back to its pooled entry.
 * Composed fresh on each call — the composition is a pure function
 * of the seated census and can never drift from it.
 */
export function ccFi2Trees2021(): CcTreeNode[] {
  const roots = new Map<string, CcTreeNode>();
  for (const e of CC_FI2_POOL_2021) {
    const key = `${e.book}:${e.chapter}`;
    let root = roots.get(key);
    if (!root) {
      root = {
        id: `fi2-2021-${e.book.toLowerCase()}-ch${e.chapter}`,
        label: `2021 ${e.book} — Chapter ${e.chapter}`,
        children: [],
      };
      roots.set(key, root);
    }
    root.children!.push({
      id: `fi2-2021-${e.item}`,
      label: `§${e.section}`,
      section: { code: e.book, cite: e.citation, title: e.citation },
    });
  }
  return [...roots.values()];
}

/**
 * The draw, executed on the frame's rule: a learner's miss record
 * on the 2021 timed form (bank item ids, in the record's order)
 * partitions into the prescription (missed items in the draw pool —
 * the sections to find, in miss-record order, duplicates drawn
 * once) and the shallow register (missed items the frame does not
 * prescribe, by the citation-depth rule). Returns no score, rung,
 * or threshold — the prescription is never scored.
 */
export function ccFi2Prescription2021(missedItemIds: readonly string[]): CcFi2Prescription {
  const prescribed: CcFi2PoolEntry[] = [];
  const shallowRegister: string[] = [];
  const seen = new Set<string>();
  for (const id of missedItemIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const entry = POOL_BY_ITEM.get(id);
    if (entry) prescribed.push(entry);
    else shallowRegister.push(id);
  }
  return { prescribed, shallowRegister };
}
