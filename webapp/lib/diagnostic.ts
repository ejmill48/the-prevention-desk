/**
 * Fire Inspector I Readiness Check — 66 Sprint — data layer
 * (Stage 1, Oct 25, 2026; name of record adopted Oct 26, 2026).
 *
 * Implements the package of record (`files/Inspector Readiness
 * Diagnostic + Code-Lookup Sprint - Polished Package - Build-Ready
 * Spec - 2026-10-25.md` §§2–3): the Exam 66 weights record as a sourced
 * input, per-item diagnostic tags derived from the item's own citation,
 * and disjoint weighted Form A / Form B assembly from the live FI-I
 * pools.
 *
 * TAG SCOPE (v1, honest): book + lookup type + table derive
 * deterministically from citation text. Exception-bearing and
 * footnote-bearing are NOT derivable from the item data the Desk holds
 * and are left untagged here — the run captures them as candidate
 * self-report (§3.4 of the package); nothing in this layer fabricates
 * a tag it cannot derive.
 */
import type { Question } from "@/lib/types";
import { bankFor } from "@/lib/questions";
import { ibcPool } from "@/lib/ibc-data";

/** The weights record of record (package §2, RECORD LANDED Oct 25,
 *  2026): ICC live Exam Catalog, Outline tab, Code Year 2021. */
export const WEIGHTS_66_2021 = {
  exam: 66,
  edition: 2021,
  source: "ICC live Exam Catalog, Outline tab, Code Year 2021",
  retrieved: "2026-10-25",
  recordFile:
    "files/Inspector Diagnostic - ICC Exam 66-67 Domain Weights - Primary Source Record - 2026-10-25.md",
  shares: {
    "General Inspection Administration": 0.18,
    "General Provisions for Fire Safety": 0.48,
    Occupancies: 0.17,
    "Regulated Materials and Processes": 0.17,
  } as Record<string, number>,
} as const;

export const DIAG_FORM_SIZE = 60;
export const DIAG_BUDGET_SEC = 120; // Exam 66: 2:00 per question.

/* ── Sprint routes (Run #9, Oct 26, 2026) ─────────────────────────
 * Two purchasable routes — 2021 and 2024 Fire Inspector Sprint —
 * edition-locked end to end. The route is a property of the
 * ENROLMENT (stored on the session), never of the item request:
 * a route's forms, rep sets, and prescriptions assemble ONLY from
 * that route's verified item set. NO cross-edition mixing anywhere.
 *
 * The 2024 route's item set is exactly the CARRIES + RE-KEY rows of
 * the disposition table (lib/sprint-2024-dispositions.ts — the
 * route's verification artifact). Its weights record is NOT yet
 * verified: the Transition record's U-4 — the 2024-selected Outline
 * read was never performed, and the 2021 weights are never assumed
 * for 2024. Until the 2024 pool can fill two disjoint 60-item forms
 * AND a 2024 weights record exists, route assembly refuses with
 * RouteNotCleared — the route does not sell or serve on a partial
 * verification, the same bar the 2021 route cleared.
 *
 * PRICE GUARD (Money reconciliation, Oct 26, 2026 — permanent):
 * the Diagnostic routes carry NO price and are never wired to any
 * priced variant (the $149 family is a different product, the
 * Sprint Challenge). The routes sell via the pilot path only. */
import { DISPOSITIONS_2024, SERVED_2024_VARIANTS } from "@/lib/sprint-2024-dispositions";

export type SprintRouteEdition = 2021 | 2024;

/** Early Training 2024 anchors still HELD (Build §9.3): the served
 *  2024 module omits these until their named 2024 reads settle them.
 *  The completion build shrinks this list ONLY by serving the
 *  verified anchor, never by editing the list alone.
 *  EMPTY since the completion build (Oct 26, 2026): IBC Ch. 2
 *  settled by Batch B's reads; the IFC Ch. 10 pair settled by
 *  Batch C1's five-source Chapter 10/11 arrangement read. */
export const HELD_ANCHORS_2024: readonly string[] = [];

/** Tip-library entries whose 2024 basis is HELD (Build §9.3). The
 *  route filter in matchTip() excludes these on the 2024 route;
 *  an entry leaves this set only on a read 2024 basis.
 *  EMPTY since the completion build (Oct 26, 2026): definitions-ch2
 *  cleared on both books' Chapter 2 reads (IFC: ICC's official 2024
 *  IFC Transition deck + Batch A's §202 definition reads; IBC:
 *  Batch B's Chapter 2 reads); two-book-egress cleared on Batch
 *  C1's five-source Chapter 10/11 arrangement read — design values
 *  in IBC Ch. 10, the IFC's Ch. 10 means of egress + §1032
 *  maintenance, and Ch. 11 (§1104) applying egress to existing
 *  buildings is exactly the split the tip teaches. The filter
 *  machinery stays: any future held tip re-enters here. */
export const TIPS_HELD_2024: ReadonlySet<string> = new Set([]);

export const WEIGHTS_66_2024 = null as null | typeof WEIGHTS_66_2021;
// ^ U-4 (Transition record §6): UNVERIFIED — no 2024-selected
//   Outline read exists in estate-held material. Null until it lands.

export class RouteNotClearedError extends Error {
  blockers: string[];
  constructor(blockers: string[]) {
    super(`Route not cleared: ${blockers.join("; ")}`);
    this.blockers = blockers;
  }
}

/** The item set a route may serve: 2021 serves the built pool;
 *  2024 serves ONLY items whose disposition is CARRIES or RE-KEY,
 *  in their served 2024 form — SERVED_2024_VARIANTS applies the
 *  item's 2024 citation (and stem/options/key/explanation where
 *  the 2024 text re-keyed them) over the bank item. The bank item
 *  itself is never mutated; the 2021 route serves it as banked. */
export function diagnosticPoolForRoute(
  edition: SprintRouteEdition,
  pool: readonly Question[] = diagnosticPool(),
): Question[] {
  if (edition === 2021) return [...pool];
  const cleared = new Set(
    DISPOSITIONS_2024.filter((d) => d.disposition === "CARRIES" || d.disposition === "RE-KEY").map((d) => d.id),
  );
  return pool
    .filter((q) => cleared.has(q.id))
    .map((q) => {
      const v = SERVED_2024_VARIANTS[q.id];
      return v ? { ...q, ...v } : q;
    });
}

/** The FORM-ASSEMBLY blockers standing between a route and serving
 *  forms, named. ASSEMBLY IS NOT CLEARANCE (audit SF-1, Oct 26,
 *  2026): these are the true and complete conditions for assembling
 *  forms — and nothing more. Route clearance to SELL is the distinct
 *  checklist in routeClearance() below; the two are never conflated,
 *  in code or in copy. */
export function assemblyBlockers(edition: SprintRouteEdition): string[] {
  if (edition === 2021) return [];
  const out: string[] = [];
  const cleared = diagnosticPoolForRoute(2024).length;
  const held = DISPOSITIONS_2024.filter((d) => d.disposition === "HELD").length;
  if (cleared < DIAG_FORM_SIZE * 2)
    out.push(
      `2024 item pool holds ${cleared} cleared items (CARRIES + RE-KEY) of ${DISPOSITIONS_2024.length} dispositioned — two disjoint ${DIAG_FORM_SIZE}-item forms need ${DIAG_FORM_SIZE * 2}; ${held} items are HELD pending their named settling sources`,
    );
  if (!WEIGHTS_66_2024)
    out.push(
      "Exam 66 domain weights at the 2024 code year are UNVERIFIED (Transition record U-4: the 2024-selected Outline read has not been performed; the 2021 weights are not assumed)",
    );
  return out;
}

export interface RouteClearanceItem {
  id: string;
  label: string;
  cleared: boolean;
  note: string;
  /** False for items no code state can clear (pipeline acts, the
   *  seat's selling gate): they read cleared only when a human
   *  process outside this module has ruled them so. */
  codeClearable: boolean;
}

/** The route-clearance checklist (Build §9's selling bar, as data).
 *  Assembly readiness is ONE item on it. A route whose assembly
 *  blockers clear has NOT cleared this list, and nothing in the
 *  serving path may read assembly as clearance. */
export function routeClearance(edition: SprintRouteEdition): RouteClearanceItem[] {
  if (edition === 2021) return [];
  const assembly = assemblyBlockers(2024);
  const fi1059 = DISPOSITIONS_2024.find((d) => d.id === "fi1-059");
  // fi1-059's bar is two-step by ruling (Build §9 / audit §1): the
  // SME citation assignment AND the 2024 read. The read can settle
  // the disposition while the item still carries no citation on its
  // face — so this item clears only when BOTH hold: dispositioned
  // AND cited in the served pool.
  const fi1059Served = diagnosticPool().find((q) => q.id === "fi1-059");
  const fi1059Cleared =
    !!fi1059 && fi1059.disposition !== "HELD" && !!(fi1059Served?.citation ?? "").trim();
  return [
    {
      id: "assembly",
      label: "Form assembly — cleared pool fills two disjoint forms, 2024 weights verified",
      cleared: assembly.length === 0,
      note: assembly.length ? assembly.join(" · ") : "Pool and weights clear.",
      codeClearable: true,
    },
    {
      id: "early-training-anchors",
      label: "Early Training 2024 — every practice / Blank-Out anchor verified at 2024",
      cleared: HELD_ANCHORS_2024.length === 0,
      note: HELD_ANCHORS_2024.length
        ? `Still held: ${HELD_ANCHORS_2024.join(" · ")}`
        : "All anchors serve verified 2024 content.",
      codeClearable: true,
    },
    {
      id: "tips",
      label: "Rep Loop tips — no HELD tip can serve on the 2024 route (matcher route filter in place)",
      cleared: TIPS_HELD_2024.size === 0,
      note: TIPS_HELD_2024.size
        ? `Held tips, excluded from 2024 matching by the route filter in matchTip(): ${[...TIPS_HELD_2024].join(" · ")}`
        : "Every tip's 2024 basis is verified.",
      codeClearable: true,
    },
    {
      id: "fi1-059",
      label: "fi1-059 — SME citation assigned, then its 2024 read settles the item",
      cleared: fi1059Cleared,
      note: fi1059Cleared
        ? `Dispositioned ${fi1059?.disposition} and cited on its face.`
        : fi1059 && fi1059.disposition !== "HELD"
          ? `Dispositioned ${fi1059.disposition} on the 2024 read, but the item still carries NO citation — the SME citation assignment stands. Separately visible by ruling: it must not disappear into the pool count.`
          : "HELD — separately visible by ruling: it must not disappear into the pool count if other items clear first.",
      codeClearable: true,
    },
    {
      id: "pipeline",
      label: "Fresh verify → audit → panel on the enlarged route",
      cleared: false,
      note: "A pipeline act on the built sets, not a code state — this module cannot clear it.",
      codeClearable: false,
    },
    {
      id: "selling-gate",
      label: "The separate selling gate (the seat rules)",
      cleared: false,
      note: "Assembly readiness never reads as cleared-to-sell; the gate is a human ruling after the pipeline.",
      codeClearable: false,
    },
  ];
}

/** Assemble a route's forms — the ONLY assembly entry the server
 *  uses. Refuses (RouteNotClearedError) rather than serving a
 *  partial or cross-edition form. The error carries ASSEMBLY
 *  blockers only; clearance is routeClearance()'s separate list. */
export function assembleFormsForRoute(
  edition: SprintRouteEdition,
  candidateSeed: string,
  opts?: { seenIds?: ReadonlySet<string>; reserveIds?: ReadonlySet<string> },
): { A: DiagForm; B: DiagForm } {
  const blockers = assemblyBlockers(edition);
  if (blockers.length) throw new RouteNotClearedError(blockers);
  return assembleForms(diagnosticPoolForRoute(edition), candidateSeed, opts);
}

export type DiagBook = "IFC" | "IBC" | "IFC/IBC" | "IFSTA";
export type LookupType = "recall" | "section" | "table";

export interface DiagTags {
  book: DiagBook;
  lookup: LookupType;
  table: boolean;
}

/** Derive an item's diagnostic tags from its citation — the item's own
 *  text, nothing inferred beyond what the citation states. */
export function tagItem(q: Question): DiagTags {
  const c = q.citation ?? "";
  const table = /\btable\b/i.test(c);
  const hasIFC = /\bIFC\b/.test(c);
  const hasIBC = /\bIBC\b/.test(c);
  const hasCode = hasIFC || hasIBC || /§/.test(c);
  if (!hasCode) {
    // IFSTA-keyed concept items (study-source): the diagnostic treats
    // them as recall/understanding items — IFSTA is never an exam-day
    // navigation target (package §2).
    return { book: "IFSTA", lookup: "recall", table: false };
  }
  const book: DiagBook = hasIFC && hasIBC ? "IFC/IBC" : hasIBC ? "IBC" : "IFC";
  return { book, lookup: table ? "table" : "section", table };
}

/** The diagnostic pool: the live FI-I bank + the FI-I IBC module pool,
 *  DEDUPED by id. (At the Oct 25, 2026 banks, fi1.json already embeds
 *  the 44 module items — the unique pool is 139, not 183; the dedupe
 *  keeps the pool correct whichever way the banks are factored.)
 *  Eric-passed items only (the pools' own reviewStatus is the gate
 *  the banks already enforce); staged drafts never enter. */
export function diagnosticPool(): Question[] {
  const seen = new Set<string>();
  const out: Question[] = [];
  for (const q of [...bankFor("fi1"), ...ibcPool("fi1")]) {
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    // The header's gate, performed (RA-2 — Eric, Nov 10, 2026: "the
    // header governs — Eric-passed only"). The passed forms of record
    // are `verified` and `eric-approved`; the comparison runs on the
    // bank-carried string (the banks load through `as unknown as
    // Question[]`, so their status vocabulary is wider than the
    // ReviewStatus union in lib/types.ts). PASS-PENDING items stand
    // outside (RA-4 — Eric, Nov 10, 2026: "My pass comes first" —
    // the G-11 41 are carried pass-pending at their authored/draft
    // statuses); as the seat's pass lands an item's passed status
    // through the pass queue's own record, the item enters by its
    // status alone — no second act, no code change.
    const status: string = q.reviewStatus ?? "";
    if (status !== "verified" && status !== "eric-approved") continue;
    // The diagnostic mirrors Exam 66's single-answer format; TEI items
    // never enter a form. (The Oct 25 pools are all single-answer.)
    if (q.type && q.type !== "single") continue;
    out.push(q);
  }
  return out;
}

/** Deterministic string hash (FNV-1a) — the assembly seed. */
function hashSeed(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Seeded shuffle (mulberry32) — same seed, same order, everywhere. */
export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const out = [...items];
  let a = hashSeed(seed) || 1;
  const rnd = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** One draw's basis: how its items split across the unseen-first
 *  tiers at draw time (Annex #11 measurement integrity, Nov 1,
 *  2026). `reserve` counts drawn items from the held-out reserve
 *  (kept out of practice entirely — lib/measurement.ts); `unseen`
 *  counts drawn items the candidate had not met before this draw,
 *  reserve items included; `seen` is the remainder — items that
 *  entered only because the unseen pool could not fill the draw. */
export interface DrawBasis {
  total: number;
  unseen: number;
  reserve: number;
  seen: number;
}

export function basisOf(
  items: readonly { id: string }[],
  seenIds: ReadonlySet<string>,
  reserveIds: ReadonlySet<string>,
): DrawBasis {
  let unseen = 0;
  let reserve = 0;
  for (const q of items) {
    if (!seenIds.has(q.id)) unseen += 1;
    if (reserveIds.has(q.id)) reserve += 1;
  }
  return { total: items.length, unseen, reserve, seen: items.length - unseen };
}

/** Tier rank for unseen-first ordering: unseen reserve items first,
 *  then unseen, then seen reserve items, then seen. */
export function tierRank(
  id: string,
  seenIds: ReadonlySet<string>,
  reserveIds: ReadonlySet<string>,
): number {
  const seen = seenIds.has(id);
  const reserve = reserveIds.has(id);
  if (!seen && reserve) return 0;
  if (!seen) return 1;
  if (reserve) return 2;
  return 3;
}

/** Stable tier partition: the input's own order (the caller's
 *  seeded shuffle) is preserved inside each tier — the preference
 *  reorders across tiers only, so a draw stays a deterministic
 *  function of its seed and the two sets. */
export function tierPartition<T extends { id: string }>(
  items: readonly T[],
  seenIds: ReadonlySet<string>,
  reserveIds: ReadonlySet<string>,
): T[] {
  const tiers: T[][] = [[], [], [], []];
  for (const item of items) tiers[tierRank(item.id, seenIds, reserveIds)].push(item);
  return [...tiers[0], ...tiers[1], ...tiers[2], ...tiers[3]];
}

/**
 * The plain-words basis line the results faces print — one shape
 * for both instruments, fed only by a counted DrawBasis. Legacy
 * results (drawn before the basis existed) pass null and print
 * nothing here: no basis is ever reconstructed after the fact.
 */
export function basisLine(basis: DrawBasis | null | undefined): string | null {
  if (!basis || basis.total <= 0) return null;
  return (
    `Drawn unseen-first: ${basis.unseen} of the ${basis.total} were questions you had not met ` +
    `in practice or an earlier run${basis.reserve > 0 ? `, and ${basis.reserve} of the ${basis.total} came from the held-out reserve — questions kept out of practice entirely, so no amount of rehearsal could have covered them` : ""}.` +
    (basis.seen > 0
      ? ` The other ${basis.seen} had to come from questions you had already met — the unseen pool could not fill the draw on its own.`
      : "")
  );
}

export interface DiagForm {
  formId: "A" | "B";
  itemIds: string[];
  /** Actual domain mix SERVED (the report prints actuals, always). */
  mix: Record<string, number>;
  /** Target mix from the weights record, for the delta line. */
  targetMix: Record<string, number>;
  /** Annex #11 (Nov 1, 2026): the draw basis counted at assembly —
   *  how this form's items split unseen / reserve / seen against
   *  the candidate's exposure at enrolment. Absent on forms
   *  assembled before the field existed; never reconstructed. */
  basis?: DrawBasis | null;
}

/**
 * Assemble the candidate's disjoint Form A + Form B.
 *
 * Per domain: the pool splits into seeded halves; each form takes its
 * weights-record quota capped at its half. Where a domain's pool
 * cannot fill both forms' quotas (at the Oct 25, 2026 pools:
 * Administration and Regulated Materials), the shortfall is filled
 * from the largest surplus domain (General Provisions) in the same
 * form's half — the construction rule is identical for both forms, so
 * the Day 0 → final form delta compares like with like, and each form
 * reports its ACTUAL mix (§3.5's actuals rule).
 */
export function assembleForms(
  pool: readonly Question[],
  candidateSeed: string,
  opts?: {
    /** Annex #11 unseen-first (Nov 1, 2026): the candidate's
     *  exposure at enrolment — items met in graded FI-I practice or
     *  in an earlier enrolment's forms. When supplied, each form's
     *  quota picks prefer unseen (and within unseen, reserve) items
     *  inside that form's own seeded half, so both forms inherit
     *  the same preference under the identical construction rule
     *  and the A/B delta still compares like with like. Absent (the
     *  default), assembly is byte-for-byte the pre-Annex
     *  construction. */
    seenIds?: ReadonlySet<string>;
    reserveIds?: ReadonlySet<string>;
  },
): { A: DiagForm; B: DiagForm } {
  const shares = WEIGHTS_66_2021.shares;
  const domains = Object.keys(shares);
  const targetMix: Record<string, number> = {};
  for (const d of domains) targetMix[d] = Math.round(DIAG_FORM_SIZE * shares[d]);

  const byDomain = new Map<string, Question[]>();
  for (const d of domains) byDomain.set(d, []);
  for (const q of pool) {
    const list = byDomain.get(q.domain);
    if (list) list.push(q); // items outside the four domains never enter a form
  }

  const halves: Record<"A" | "B", Map<string, Question[]>> = {
    A: new Map(),
    B: new Map(),
  };
  const seenIds = opts?.seenIds ?? null;
  const reserveIds = opts?.reserveIds ?? null;
  for (const d of domains) {
    const shuffled = seededShuffle(byDomain.get(d)!, `${candidateSeed}:${d}`);
    const mid = Math.ceil(shuffled.length / 2);
    // Annex #11: the tier preference applies INSIDE each half, not
    // across the split — partitioning the whole list before the
    // split would deal the unseen items to Form A and the seen
    // items to Form B, contaminating the re-measurement in exactly
    // the direction the limb exists to prevent. Each form prefers
    // unseen items within its own half, under the identical rule.
    const halfA = shuffled.slice(0, mid);
    const halfB = shuffled.slice(mid);
    halves.A.set(d, seenIds && reserveIds ? tierPartition(halfA, seenIds, reserveIds) : halfA);
    halves.B.set(d, seenIds && reserveIds ? tierPartition(halfB, seenIds, reserveIds) : halfB);
  }

  const build = (formId: "A" | "B"): DiagForm => {
    const half = halves[formId];
    const picked: Question[] = [];
    const mix: Record<string, number> = {};
    let shortfall = 0;
    for (const d of domains) {
      const take = Math.min(targetMix[d], half.get(d)!.length);
      picked.push(...half.get(d)!.slice(0, take));
      mix[d] = take;
      shortfall += targetMix[d] - take;
    }
    if (shortfall > 0) {
      // Fill from the largest surplus in this form's halves (domains
      // served beyond quota), in seeded order.
      const surplus: Question[] = [];
      for (const d of domains) {
        const rest = half.get(d)!.slice(mix[d]);
        surplus.push(...rest);
      }
      const fill = seededShuffle(surplus, `${candidateSeed}:${formId}:fill`).slice(0, shortfall);
      for (const q of fill) {
        picked.push(q);
        mix[q.domain] = (mix[q.domain] ?? 0) + 1;
      }
    }
    // §3.2's lookup-distance spread (audit F-02): interleave the
    // lookup bands (recall → section → table → dual-book table)
    // round-robin over the seeded order, so a form's distance mix is
    // a construction property, not an accident of pool composition.
    const shuffled = seededShuffle(picked, `${candidateSeed}:${formId}:order`);
    const bands = new Map<number, Question[]>();
    for (const q of shuffled) {
      const t = tagItem(q);
      const rank =
        (t.lookup === "recall" ? 0 : t.lookup === "section" ? 1 : 2) +
        (t.book === "IFC/IBC" ? 1 : 0);
      const list = bands.get(rank) ?? [];
      list.push(q);
      bands.set(rank, list);
    }
    const ordered: Question[] = [];
    const bandLists = [...bands.entries()].sort((a, b) => a[0] - b[0]).map(([, l]) => l);
    let progressed = true;
    while (progressed) {
      progressed = false;
      for (const list of bandLists) {
        const next = list.shift();
        if (next) {
          ordered.push(next);
          progressed = true;
        }
      }
    }
    return {
      formId,
      itemIds: ordered.map((q) => q.id),
      mix,
      targetMix,
      basis: seenIds && reserveIds ? basisOf(ordered, seenIds, reserveIds) : null,
    };
  };

  return { A: build("A"), B: build("B") };
}

/* ── Build 2 — telemetry + pace profile + prescription ─────────────
 * Package §§3.4–3.5 + §7 (honest metrics). Everything here is
 * descriptive of practice behaviour; nothing computes or implies a
 * pass prediction. Failure modes are computed ONLY where the data
 * derives them — index-miss and exception-missed need hop/exception
 * data this layer does not hold and are not computed in v1. */

export type RouteKind =
  | "recall"
  | "index"
  | "chapter-map"
  | "table"
  | "dc-find"
  | "guess";
export type Confidence = "sure" | "unsure" | "guess";

export interface DiagItemTelemetry {
  itemId: string;
  answerIndex: number | null; // null = left blank
  correct: boolean;
  timeSec: number;
  firstActionSec: number | null;
  route: RouteKind | null;
  /** Which book the candidate reports opening first (§3.4's
   *  book-chosen field, added in the audit-cure pass). Stored and
   *  labeled as self-report; the v1 taxonomy consumes
   *  firstBookRight, this field rides for the deeper taxonomy. */
  bookChosen: "IFC" | "IBC" | null;
  /** Self-report (paper mode) or instrumented where the app can see. */
  firstBookRight: boolean | null;
  footnoteChecked: boolean | null;
  exceptionChecked: boolean | null;
  flagged: boolean;
  secondPassCorrect: boolean | null;
  confidence: Confidence | null; // captured BEFORE correctness reveals
}

export type FailureMode =
  | "wrong-book"
  | "table-footnote"
  | "polarity-misread"
  | "ran-out-of-time";

export type Quadrant = "fast-right" | "slow-right" | "fast-wrong" | "slow-wrong";

export const QUADRANT_LINES: Record<Quadrant, string> = {
  "fast-right": "Holding exam pace, accurately.",
  "slow-right": "Accurate, over budget — navigation training addresses this.",
  "fast-wrong": "Answering fast and missing — a guessing habit to break.",
  "slow-wrong": "Content gap first — the study route comes before pace work.",
};

export interface DomainStat {
  n: number;
  correct: number;
  medianTimeCorrectSec: number | null;
  withinBudgetPct: number;
}

export interface LookupLeak {
  sectionKey: string;
  citation: string;
  domain: string;
  n: number;
  correct: number;
  /** Median over ALL items in the group (labeled as such wherever
   *  it renders — audit F-05). */
  medianTimeSec: number;
  /** §3.5's statistic: median time on the group's CORRECT answers
   *  (null when the group has none). The ranking statistic. */
  medianTimeCorrectSec: number | null;
}

export interface PaceProfile {
  correct: number;
  total: number;
  pct: number;
  medianTimeCorrectSec: number | null;
  withinBudgetPct: number;
  p90TimeSec: number | null;
  unfinished: number;
  quadrant: Quadrant;
  quadrantLine: string;
  byDomain: Record<string, DomainStat>;
  failureModes: Record<FailureMode, number>;
  lookupLeaks: LookupLeak[];
}

function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** The section key a citation groups under for lookup leaks: its
 *  section/table token, or the IFSTA topic for study-source items. */
export function sectionKeyOf(citation: string | null): string {
  const c = citation ?? "";
  const sec = c.match(/§\s*([0-9]+(?:\.[0-9]+)*)/);
  if (sec) return `§${sec[1]}`;
  const tbl = c.match(/Table\s+([0-9]+(?:\.[0-9]+)*)/i);
  if (tbl) return `Table ${tbl[1]}`;
  const topic = c.match(/\(([^)]+)\)\s*$/);
  if (topic) return topic[1];
  return c.slice(0, 40) || "—";
}

const POLARITY = /\b(not|except|minimum|maximum|least|most)\b/i;

/**
 * The effective first-book signal (panel cure P-03, Oct 26, 2026):
 * derived from the candidate's bookChosen report against the item's
 * own book — NOT from a self-judged "right book" checkbox, which a
 * natural candidate leaves unticked (null) exactly when the book was
 * wrong, starving the wrong-book mode in real use. Dual-book items
 * (IFC/IBC) accept either first open as right; IFSTA recall items
 * carry no book choice. Returns null when bookChosen was not
 * reported, so callers can fall back to the legacy firstBookRight
 * self-report (older stored telemetry, API fixtures).
 */
export function deriveFirstBookRight(
  bookChosen: "IFC" | "IBC" | null,
  tags: DiagTags,
): boolean | null {
  if (bookChosen !== "IFC" && bookChosen !== "IBC") return null;
  if (tags.book === "IFC" || tags.book === "IBC") return bookChosen === tags.book;
  if (tags.book === "IFC/IBC") return true;
  return null;
}

export function failureModeOf(
  t: DiagItemTelemetry,
  q: Question,
  tags: DiagTags,
): FailureMode | null {
  if (t.answerIndex === null) return "ran-out-of-time";
  if (t.correct) return null;
  const firstBookRight = deriveFirstBookRight(t.bookChosen, tags) ?? t.firstBookRight;
  if (firstBookRight === false) return "wrong-book";
  if (tags.table && t.footnoteChecked === false) return "table-footnote";
  if (POLARITY.test(q.stem) && t.timeSec < 30) return "polarity-misread";
  return null;
}

export function paceProfile(
  items: readonly DiagItemTelemetry[],
  questionsById: ReadonlyMap<string, Question>,
  budgetSec: number = DIAG_BUDGET_SEC,
): PaceProfile {
  const total = items.length;
  const correctItems = items.filter((t) => t.correct);
  const correct = correctItems.length;
  const timesCorrect = correctItems.map((t) => t.timeSec);
  const medianCorrect = median(timesCorrect);
  const allTimes = items.map((t) => t.timeSec).sort((a, b) => a - b);
  const p90 = allTimes.length
    ? allTimes[Math.min(allTimes.length - 1, Math.floor(allTimes.length * 0.9))]
    : null;
  const withinBudget = items.filter((t) => t.correct && t.timeSec <= budgetSec).length;
  const pct = total ? Math.round((correct / total) * 100) : 0;

  const fast = (medianCorrect ?? median(allTimes) ?? Infinity) <= budgetSec;
  const right = pct >= 70;
  const quadrant: Quadrant = fast
    ? right
      ? "fast-right"
      : "fast-wrong"
    : right
      ? "slow-right"
      : "slow-wrong";

  const byDomain: Record<string, DomainStat> = {};
  const failureModes: Record<FailureMode, number> = {
    "wrong-book": 0,
    "table-footnote": 0,
    "polarity-misread": 0,
    "ran-out-of-time": 0,
  };
  const groups = new Map<string, { items: DiagItemTelemetry[]; citation: string; domain: string }>();

  for (const t of items) {
    const q = questionsById.get(t.itemId);
    if (!q) continue;
    const d = (byDomain[q.domain] ??= { n: 0, correct: 0, medianTimeCorrectSec: null, withinBudgetPct: 0 });
    d.n++;
    if (t.correct) d.correct++;
    const fm = failureModeOf(t, q, tagItem(q));
    if (fm) failureModes[fm]++;
    const key = sectionKeyOf(q.citation);
    const g = groups.get(key) ?? { items: [], citation: q.citation ?? "", domain: q.domain };
    g.items.push(t);
    groups.set(key, g);
  }
  for (const [domain, d] of Object.entries(byDomain)) {
    const dc = items.filter(
      (t) => questionsById.get(t.itemId)?.domain === domain && t.correct,
    );
    d.medianTimeCorrectSec = median(dc.map((t) => t.timeSec));
    d.withinBudgetPct = d.n
      ? Math.round((dc.filter((t) => t.timeSec <= budgetSec).length / d.n) * 100)
      : 0;
    void domain;
  }

  const lookupLeaks: LookupLeak[] = [...groups.entries()]
    .map(([sectionKey, g]) => ({
      sectionKey,
      citation: g.citation,
      domain: g.domain,
      n: g.items.length,
      correct: g.items.filter((t) => t.correct).length,
      medianTimeSec: median(g.items.map((t) => t.timeSec)) ?? 0,
      medianTimeCorrectSec: median(
        g.items.filter((t) => t.correct).map((t) => t.timeSec),
      ),
    }))
    .filter((g) => g.correct < g.n || g.medianTimeSec > budgetSec)
    .sort(
      (a, b) =>
        b.n - b.correct - (a.n - a.correct) ||
        (b.medianTimeCorrectSec ?? b.medianTimeSec) -
          (a.medianTimeCorrectSec ?? a.medianTimeSec),
    )
    .slice(0, 3);

  return {
    correct,
    total,
    pct,
    medianTimeCorrectSec: medianCorrect,
    withinBudgetPct: total ? Math.round((withinBudget / total) * 100) : 0,
    p90TimeSec: p90,
    unfinished: items.filter((t) => t.answerIndex === null).length,
    quadrant,
    quadrantLine: QUADRANT_LINES[quadrant],
    byDomain,
    failureModes,
    lookupLeaks,
  };
}

/* ── Validation-gate telemetry floor (QA attack cure V-2,
 * Oct 26, 2026) ──────────────────────────────────────────────────
 * The Day-14 measurement is fabricatable if a form "grades" on
 * telemetry in which the candidate never engaged a single item:
 * empty telemetry sanitizes to a full set of blank rows and the
 * pure functions above will happily profile it. paceProfile /
 * prescribeFix stay pure descriptive functions (other callers —
 * the mini-check, the Rep Loop — feed them played sessions); the
 * FLOOR lives at the two trust boundaries that consume untrusted
 * or stored state: the submit path (lib/diagnostic.server.ts,
 * graded-telemetry test) and the cohort aggregate's input test
 * (lib/cohort-aggregate.ts, stored-profile test). Both tests are
 * defined HERE, beside the profile they judge, so the two
 * boundaries can never drift into different definitions. */

export interface TelemetryEngagement {
  /** Rows carrying an answer (answerIndex non-null). */
  answered: number;
  /** Rows carrying a positive measured time (timeSec > 0). */
  timed: number;
  /** True when the telemetry shows NO engagement: nothing
   *  answered, or no timing signal at all. A submission in this
   *  state is not a measurement and must not grade. */
  degenerate: boolean;
}

/** Engagement census over GRADED telemetry (post-sanitize: every
 *  form item carries a row, blanks included — so the census reads
 *  the candidate's marks, not the array's length). Degenerate is
 *  precise: answered === 0 OR timed === 0. An honestly sat form
 *  always answers something and accrues time on something; a form
 *  with answers but zero measured time on every row is a broken
 *  or fabricated clock, and its "pace" profile would be fiction. */
export function telemetryEngagement(
  items: readonly DiagItemTelemetry[],
): TelemetryEngagement {
  const answered = items.filter((t) => t.answerIndex !== null).length;
  const timed = items.filter((t) => t.timeSec > 0).length;
  return { answered, timed, degenerate: answered === 0 || timed === 0 };
}

/** The stored-profile signature of a degenerate submission — the
 *  profile an empty/blank submission produces: nothing answered
 *  (unfinished covers every item, or the profile is empty) AND no
 *  timing signal (the 90th-percentile time is 0 and there is no
 *  median time on correct answers). An engaged run cannot satisfy
 *  both conjuncts: answering nothing while spending no time IS
 *  non-engagement. The cohort aggregate excludes sessions whose
 *  stored profiles carry this signature (defense in depth — it
 *  never trusts that the submit path already filtered). */
export function isDegenerateProfile(p: PaceProfile): boolean {
  const noAnswers = p.total === 0 || p.unfinished >= p.total;
  const noTime = (p.p90TimeSec ?? 0) <= 0 && p.medianTimeCorrectSec == null;
  return noAnswers && noTime;
}

export interface FixPacket {
  kind: "sprint-drills" | "content-first" | "mixed";
  headline: string;
  lines: string[];
  weakDomains: string[];
}

/** The prescribed fix packet — including the off-ramp: when the data
 *  says the bottleneck is content, the prescription says so and routes
 *  to study first (package §3.5). No prices anywhere (Q4 reserved). */
export function prescribeFix(profile: PaceProfile): FixPacket {
  const weakDomains = Object.entries(profile.byDomain)
    .sort(
      (a, b) =>
        a[1].correct / Math.max(1, a[1].n) - b[1].correct / Math.max(1, b[1].n) ||
        (b[1].medianTimeCorrectSec ?? 0) - (a[1].medianTimeCorrectSec ?? 0),
    )
    .slice(0, 2)
    .map(([d]) => d);
  switch (profile.quadrant) {
    case "slow-wrong":
      return {
        kind: "content-first",
        headline: "Content first — the study route, then the sprint.",
        lines: [
          "Your bottleneck on this form is content, not navigation: the misses are wrong before they are slow.",
          "Work the Fire Inspector I study route for your weakest domains first; the sprint's pace work pays off once the answers are there to be found quickly.",
        ],
        weakDomains,
      };
    case "fast-wrong":
      return {
        kind: "mixed",
        headline: "Slow the trigger down — accuracy discipline, then pace.",
        lines: [
          "You are answering at pace and missing: a guessing habit, not a lookup problem.",
          "The sprint's two-pass work and polarity drills target exactly this — flag-and-flee, read the stem twice, verify before you commit.",
        ],
        weakDomains,
      };
    case "slow-right":
      return {
        kind: "sprint-drills",
        headline: "The sprint's home ground: keep the accuracy, take the time back.",
        lines: [
          "Your answers are right and over budget — navigation training addresses exactly this profile.",
          "Stacked Rep Loops against your slowest domains, with the tip matched to each set's splits.",
        ],
        weakDomains,
      };
    case "fast-right":
      return {
        kind: "sprint-drills",
        headline: "Holding pace — now harden the edges.",
        lines: [
          "You are holding exam pace accurately on this form.",
          "The sprint's edge work — table-and-footnote sets, exception chases, the wrong-book traps — is aimed at the lookups that still cost you.",
        ],
        weakDomains,
      };
  }
}

export interface ProfileDelta {
  pct: number;
  medianTimeCorrectSec: number | null;
  withinBudgetPct: number;
  byDomain: Record<string, { pct: number; medianTimeCorrectSec: number | null }>;
}

/* ── FIX-3 — the sprint interval rule (Eric, Oct 26, 2026:
 * "The sprint ends when final test is done or 14 days") ─────────
 * The sprint ends at WHICHEVER COMES FIRST: Form B completed, or
 * 14 days elapsed from Form A's stored submission instant. Form B
 * is not time-locked before the far edge — a genuine early
 * completion ends the sprint then. The far edge is HARD: the
 * window closes AT A + 14 days, so a Form B submission instant
 * must be strictly before that instant; at or after it, Form B
 * does not count and an A-only sprint reads ended-incomplete.
 * The governing instant is the server-side submission instant
 * (when the submit path receives the form), never a client clock
 * and never the later persistence instant. This helper is the one
 * derivation every consumer reads — submit guard, state/report,
 * and the cohort aggregate's input test — so the rule cannot
 * drift into three definitions. */
export const SPRINT_WINDOW_DAYS = 14;
export const SPRINT_WINDOW_MS = SPRINT_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export type SprintStatus =
  | "not-started"
  | "in-window"
  | "complete"
  | "ended-incomplete";

export interface SprintSubmissionStamps {
  A?: { submittedAt: string } | null;
  B?: { submittedAt: string } | null;
}

export interface SprintEndState {
  status: SprintStatus;
  formASubmittedAt: string | null;
  formBSubmittedAt: string | null;
  /** A + 14 days — the first instant at which Form B no longer
   *  counts. Null until a valid Form A submission instant exists. */
  windowClosesAt: string | null;
  /** The Form B instant when (and only when) it completed inside
   *  the window; a stored Form B at/after the close completes
   *  nothing and leaves this null. */
  completedAt: string | null;
  /** Actual A → B elapsed time for a completed sprint. The delta
   *  always measures over THIS interval (Day 3 exactly as Day 14),
   *  never over an assumed 14 days. Null unless complete. */
  actualIntervalMs: number | null;
  actualIntervalDays: number | null;
}

function sprintInstantMs(value: string | null | undefined): number | null {
  if (!value) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

function sprintNowMs(now: Date | string | number): number {
  const ms =
    now instanceof Date ? now.getTime() : typeof now === "string" ? Date.parse(now) : now;
  return Number.isFinite(ms) ? ms : Date.now();
}

/** The instant the sprint window closes for a Form A submitted at
 *  the given instant (A + 14 days exactly), or null when the Form A
 *  instant is missing/unparseable — in which case no Form B can be
 *  proven inside the window. */
export function sprintWindowClosesAt(formASubmittedAt: string | null | undefined): Date | null {
  const a = sprintInstantMs(formASubmittedAt);
  return a === null ? null : new Date(a + SPRINT_WINDOW_MS);
}

/** True only when Form B's submission instant is strictly before
 *  A + 14 days. Exactly at the close is OUT (the window closes AT
 *  14 days elapsed). Missing/unparseable stamps never count. */
export function isFormBWithinSprintWindow(
  formASubmittedAt: string | null | undefined,
  formBSubmittedAt: string | null | undefined,
): boolean {
  const a = sprintInstantMs(formASubmittedAt);
  const b = sprintInstantMs(formBSubmittedAt);
  return a !== null && b !== null && b < a + SPRINT_WINDOW_MS;
}

/** Derive the sprint's end state from the two stored submission
 *  stamps alone (no persistence — an ended-incomplete sprint is a
 *  reading of the stamps against the clock, not a stored flag). */
export function sprintEndState(
  submissions: SprintSubmissionStamps,
  now: Date | string | number = new Date(),
): SprintEndState {
  const aMs = sprintInstantMs(submissions.A?.submittedAt);
  const bMs = sprintInstantMs(submissions.B?.submittedAt);
  const formASubmittedAt = aMs === null ? null : new Date(aMs).toISOString();
  const formBSubmittedAt = bMs === null ? null : new Date(bMs).toISOString();
  const closesMs = aMs === null ? null : aMs + SPRINT_WINDOW_MS;
  const windowClosesAt = closesMs === null ? null : new Date(closesMs).toISOString();

  if (aMs !== null && bMs !== null && bMs < closesMs!) {
    const actualIntervalMs = bMs - aMs;
    return {
      status: "complete",
      formASubmittedAt,
      formBSubmittedAt,
      windowClosesAt,
      completedAt: formBSubmittedAt,
      actualIntervalMs,
      actualIntervalDays: actualIntervalMs / (24 * 60 * 60 * 1000),
    };
  }
  if (aMs === null) {
    return {
      status: "not-started",
      formASubmittedAt,
      formBSubmittedAt,
      windowClosesAt,
      completedAt: null,
      actualIntervalMs: null,
      actualIntervalDays: null,
    };
  }
  // A stored Form B at/after the close completes nothing; an
  // A-only sprint ends when the clock reaches the close.
  const ended = bMs !== null || sprintNowMs(now) >= closesMs!;
  return {
    status: ended ? "ended-incomplete" : "in-window",
    formASubmittedAt,
    formBSubmittedAt,
    windowClosesAt,
    completedAt: null,
    actualIntervalMs: null,
    actualIntervalDays: null,
  };
}

/** Day 0 → final form delta (Form B minus Form A), per candidate. */
export function deltaProfile(a: PaceProfile, b: PaceProfile): ProfileDelta {
  const byDomain: ProfileDelta["byDomain"] = {};
  for (const d of new Set([...Object.keys(a.byDomain), ...Object.keys(b.byDomain)])) {
    const da = a.byDomain[d];
    const db = b.byDomain[d];
    byDomain[d] = {
      pct:
        Math.round((db ? db.correct / Math.max(1, db.n) : 0) * 100) -
        Math.round((da ? da.correct / Math.max(1, da.n) : 0) * 100),
      medianTimeCorrectSec:
        da?.medianTimeCorrectSec != null && db?.medianTimeCorrectSec != null
          ? db.medianTimeCorrectSec - da.medianTimeCorrectSec
          : null,
    };
  }
  return {
    pct: b.pct - a.pct,
    medianTimeCorrectSec:
      a.medianTimeCorrectSec != null && b.medianTimeCorrectSec != null
        ? b.medianTimeCorrectSec - a.medianTimeCorrectSec
        : null,
    withinBudgetPct: b.withinBudgetPct - a.withinBudgetPct,
    byDomain,
  };
}

/* ── Build 5 — the Rep Loop: tip library, set builder, tip match ──
 * Package §4 (the Rep Loop) + §5 (the 24-tip library as content of
 * record; names/mechanics from the navigation deep-dive research,
 * bodies authored here as Desk instruction). One tip per set, matched
 * to the set's own splits — never a rotation, never random. When the
 * splits say the misses are recall misses, the matcher returns the
 * CONTENT signal instead of a navigation tip: the loop does not sell
 * pace work for a knowledge gap. */

export interface Tip {
  id: string;
  name: string;
  fixes: string;
  level: "beginner" | "intermediate" | "advanced";
  body: string;
}

export const TIP_LIBRARY: Tip[] = [
  { id: "two-clocks", name: "Know your two clocks", fixes: "No pacing model", level: "beginner",
    body: "Exam 66 runs at 2:00 a question. Work in checkpoints: question 15 by 30:00, question 30 by 60:00, question 45 by 90:00. If a checkpoint finds you behind, you learn it with three quarters of the exam left to fix — not at question 50." },
  { id: "book-first", name: "Book-first decision", fixes: "Opening the wrong book", level: "beginner",
    body: "Before you open anything, decide which book the stem lives in. Operations, existing buildings, hazmat, permits: the IFC. New construction, construction type, height and area, egress design: the IBC. Ten seconds spent choosing the book saves the whole lookup spent in the wrong one." },
  { id: "chapter-map", name: "Chapter-map before index", fixes: "Random page-flipping; no mental map", level: "beginner",
    body: "Start every question with a chapter hypothesis. If you can name the chapter the answer lives in, the lookup is a short walk; without a map, every question starts from the index and a hope. Learn the skeleton until you can recite it — one page, both books." },
  { id: "index-pivot", name: "Index-first with a 20-second pivot", fixes: "Index rabbit-holes", level: "beginner",
    body: "Try the index once, with the stem's own noun. No hit in about twenty seconds? Pivot — chapter map, table of contents, section scan. Never try a third index synonym: the index mostly knows title words, and the number you need is usually body text it cannot see." },
  { id: "tab-skeleton", name: "Tab the skeleton, not the forest", fixes: "Over-tabbing until tabs mean nothing", level: "beginner",
    body: "Permanent tabs for chapters, the tables you actually open, and the appendices your exam pulls — roughly thirty to forty a book. A tab you cannot justify from one of your own misses is decoration. And remember the room's rule: permanent tabs only; a movable tab can cost you the sitting." },
  { id: "highlight-search", name: "Highlight like you'll search", fixes: "Yellow-book syndrome; false familiarity", level: "beginner",
    body: "Highlight numbers, thresholds, and conditions — the things your eye will hunt for mid-exam. A page that glows everywhere tells you nothing. Every highlight should be paired with a rep: ink you have never searched under time is just colour." },
  { id: "recall-first", name: "Answer-from-recall first pass", fixes: "Looking up known items", level: "beginner",
    body: "If you can answer inside about fifteen seconds without the book, answer and move. The exam is built so nobody can look up every question; lookups are for the items you are genuinely unsure of. Every known item you verify anyway spends a stranger's time." },
  { id: "stem-twice", name: "Read the stem twice", fixes: "Misreading the question's polarity", level: "beginner",
    body: "Read the stem twice, and mark — mentally on screen — NOT, EXCEPT, minimum, maximum. Most polarity misses are not knowledge misses: the right value for the question that wasn't asked is the most common wrong answer in the book." },
  { id: "flag-flee", name: "Flag-and-flee", fixes: "Sunk-cost stalls; unfinished exams", level: "beginner",
    body: "At your per-question budget, pick the best answer you have, flag it, and move. No question may eat two questions' time. The flag is not giving up — the second pass exists, and it works better with a whole exam behind you than a stall in front of you." },
  { id: "definitions-ch2", name: "Definitions live in Chapter 2", fixes: "Guessing colloquial meanings of defined terms", level: "intermediate",
    body: "When a stem turns on a defined term, the definition decides — and definitions live in Chapter 2 of both books, not in the operating chapter. A word you use on the job every day may be defined narrower, or wider, in the code. Check the definition before you argue with it." },
  { id: "tables-order", name: "Tables: title, columns, footnotes — in that order", fixes: "Reading the wrong column or row version", level: "intermediate",
    body: "Read a table in its own order: the title first (what exactly does this table govern?), then the column logic (which column is your condition — sprinklered or not, which occupancy?), then the footnotes. Most table errors are column errors wearing a value's clothes." },
  { id: "footnote-finish", name: "Footnote finish", fixes: "Answering from a table before its footnotes", level: "intermediate",
    body: "Never answer from a table until you have read every footnote marker on your row and cell. Footnotes change values, add conditions, and send you to other sections. The value in the cell is the beginning of the answer, not the answer." },
  { id: "exception-chase", name: "Exception-chase protocol", fixes: "Answering the general rule when the stem triggers the exception", level: "intermediate",
    body: "Found the rule? Don't answer yet. Scan the rest of the section for its exceptions — exceptions reverse the rule for exactly the condition stems love to specify. The general rule is the most common wrong answer when an exception is in play." },
  { id: "two-book-egress", name: "Two-book egress check", fixes: "A plausible egress number from the wrong book", level: "intermediate",
    body: "Egress lives in both books: design values in IBC Chapter 10, existing-building and operational rules in IFC Chapters 10 and 11. Before you commit to an egress number, name which question the stem is asking — a new building's design, or an existing building's operation." },
  { id: "appendix-awareness", name: "Appendix awareness", fixes: "Assuming appendices are never tested", level: "intermediate",
    body: "Know which appendices your exam pulls and tab them like chapters. An un-tabbed appendix hunt is one of the slowest lookups there is, and appendices are fair game wherever the exam's reference list adopts them." },
  { id: "three-hop", name: "The 3-hop limit", fixes: "Unbounded search chains", level: "intermediate",
    body: "A lookup gets three hops: stem to chapter, chapter to section, section to table or exception. A fourth hop means the search has failed — flag it, flee, and let the second pass take it fresh. The limit is what turns a stall into data." },
  { id: "xref-follow", name: "Cross-reference follow-through", fixes: "Stopping at the referring section", level: "intermediate",
    body: "When a section says 'in accordance with Section ___' or 'per Table ___,' that reference is part of the answer path, not a footnote to it. Practise the jump as part of the same rep — the requirement is only half-read until you have read what it points to." },
  { id: "dc-mode", name: "DC-for-Exams mode", fixes: "Assuming whole-book search exists on exam day", level: "intermediate",
    body: "On-screen delivery is chapter-scoped: choose the chapter first, then find within it. Practise that way — chapter first, in-chapter find for the stem's distinctive word — with every personal-notes and premium feature off, so exam day holds no first touches." },
  { id: "second-pass-triage", name: "Second-pass triage order", fixes: "Spending the second pass on hopeless items", level: "advanced",
    body: "Work the flags in this order: knew-but-unverified first, then table lookups, then exception-chases, and true unknowns last — guessed, never blank. Verifiable points expire while hopeless ones wait patiently; spend the pass where it converts." },
  { id: "distractor-autopsy", name: "Distractor autopsy", fixes: "Choosing the familiar number for the wrong condition", level: "advanced",
    body: "Wrong options are usually the right value for a different condition — the wrong occupancy, the sprinkler condition you don't have, the other book. Before you commit, name which condition each tempting option belongs to. The one that belongs to your stem is the answer." },
  { id: "recite-citation", name: "Recite-the-citation", fixes: "Find-it-but-can't-say-it", level: "advanced",
    body: "Book closed, twenty seconds: the requirement, the condition or exception that shapes it, the section it lives in, and one sentence you could say to the person standing in front of you. Finding it is the exam skill; saying it is the job skill. Train both." },
  { id: "error-log-tabbing", name: "Personal error-log tabbing", fixes: "Generic tab kits that don't match your misses", level: "advanced",
    body: "After each session, add or move exactly one permanent tab or ink note — driven only by your own logged misses. Your book should slowly become a map of the questions that used to cost you, not a copy of someone else's kit." },
  { id: "checkpoint-recovery", name: "Checkpoint recovery script", fixes: "Panic spirals after one hard stretch", level: "advanced",
    body: "Behind at a checkpoint? Shrink the lookup budget by thirty seconds, go recall-only for the next five, and re-check at the next checkpoint. A plan you can shrink beats a plan you abandon — the spiral, not the hard stretch, is what ends exams." },
  { id: "book-audit", name: "Pre-exam book audit", fixes: "Exam-morning materials problems", level: "advanced",
    body: "The night before: books bound, permanent tabs only, no loose sheets, no marks you will add in the room — nothing in the set that the room's rules bar. Run the checklist before you sleep, not in the parking lot. Day 13 of the sprint is built for this." },
];

export function tipById(id: string): Tip | null {
  return TIP_LIBRARY.find((t) => t.id === id) ?? null;
}

export interface RepSetSignals {
  total: number;
  correct: number;
  medianTimeSec: number;
  /** §7's headline statistic for the splits (audit F-07): median
   *  time on CORRECT answers only (null when none were correct). */
  medianTimeCorrectSec: number | null;
  wrongBook: number;
  tableFootnoteMisses: number;
  tableSlow: number;
  polarityFastWrong: number;
  stallsOverDoubleBudget: number;
  flagsUsed: number;
  indexMedianSec: number | null;
  sectionMedianSec: number | null;
  recallMisses: number;
}

/** Match ONE tip to a set's splits (package §4). Returns the content
 *  signal instead when the misses are recall misses — a knowledge
 *  gap is not a navigation problem.
 *
 *  ROUTE FILTER (Build §9.3; audit SF-1/N-2): on the 2024 route, a
 *  HELD tip (TIPS_HELD_2024) is never selected — the matcher falls
 *  through to the next applicable branch, and the never-held
 *  two-clocks default closes the chain, so a 2024 set always gets
 *  a verified tip or the content signal. The 2021 route (and the
 *  2021-keyed Mini-Check, which passes no edition) is unfiltered:
 *  its tips' basis is the built 2021 route itself. */
export function matchTip(
  s: RepSetSignals,
  budgetSec: number = DIAG_BUDGET_SEC,
  edition: SprintRouteEdition = 2021,
): { tip: Tip; contentSignal: false } | { tip: null; contentSignal: true } {
  if (s.total > 0 && s.recallMisses >= Math.ceil(s.total / 2) && s.correct < s.total / 2) {
    return { tip: null, contentSignal: true };
  }
  const branches: (Tip | null)[] = [
    s.wrongBook > 0 ? tipById("book-first") : null,
    s.tableFootnoteMisses > 0 ? tipById("footnote-finish") : null,
    s.polarityFastWrong > 0 ? tipById("stem-twice") : null,
    s.stallsOverDoubleBudget > 0 && s.flagsUsed === 0 ? tipById("flag-flee") : null,
    s.indexMedianSec !== null && s.indexMedianSec > budgetSec ? tipById("index-pivot") : null,
    s.tableSlow > 0 ? tipById("tables-order") : null,
    s.sectionMedianSec !== null && s.sectionMedianSec > budgetSec ? tipById("chapter-map") : null,
    s.correct === s.total && s.medianTimeSec > budgetSec ? tipById("three-hop") : null,
    s.correct === s.total ? tipById("distractor-autopsy") : null,
    s.stallsOverDoubleBudget > 0 ? tipById("checkpoint-recovery") : null,
  ];
  for (const tip of branches) {
    if (!tip) continue;
    if (edition === 2024 && TIPS_HELD_2024.has(tip.id)) continue;
    return { tip, contentSignal: false };
  }
  return { tip: tipById("two-clocks")!, contentSignal: false };
}

export interface RepAnswer {
  itemId: string;
  correct: boolean;
  timeSec: number;
  route: RouteKind | null;
  /** Panel cure P-03: the book the candidate reports opening first;
   *  wrong-book derives from it against the item's own book. */
  bookChosen: "IFC" | "IBC" | null;
  firstBookRight: boolean | null;
  footnoteChecked: boolean | null;
  flagged: boolean;
}

/** Compute a graded rep set's signals from its answers + the pool. */
export function repSetSignals(
  answers: readonly RepAnswer[],
  questionsById: ReadonlyMap<string, Question>,
  budgetSec: number = DIAG_BUDGET_SEC,
): RepSetSignals {
  const times = answers.map((a) => a.timeSec).sort((a, b) => a - b);
  const mid = Math.floor(times.length / 2);
  const medianTimeSec = times.length
    ? times.length % 2
      ? times[mid]
      : (times[mid - 1] + times[mid]) / 2
    : 0;
  const byRoute = (r: RouteKind) => answers.filter((a) => a.route === r);
  const med = (xs: number[]) => {
    if (!xs.length) return null;
    const s = [...xs].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  let tableFootnoteMisses = 0;
  let tableSlow = 0;
  let polarityFastWrong = 0;
  let wrongBook = 0;
  for (const a of answers) {
    const q = questionsById.get(a.itemId);
    if (!q) continue;
    const tags = tagItem(q);
    if (!a.correct && tags.table && a.footnoteChecked === false) tableFootnoteMisses++;
    if (a.correct && tags.table && a.timeSec > budgetSec) tableSlow++;
    if (!a.correct && POLARITY.test(q.stem) && a.timeSec < 30) polarityFastWrong++;
    const firstBookRight = deriveFirstBookRight(a.bookChosen, tags) ?? a.firstBookRight;
    if (firstBookRight === false) wrongBook++;
  }
  return {
    total: answers.length,
    correct: answers.filter((a) => a.correct).length,
    medianTimeSec,
    medianTimeCorrectSec: med(
      answers.filter((a) => a.correct).map((a) => a.timeSec),
    ),
    wrongBook,
    tableFootnoteMisses,
    tableSlow,
    polarityFastWrong,
    stallsOverDoubleBudget: answers.filter((a) => a.timeSec > budgetSec * 2).length,
    flagsUsed: answers.filter((a) => a.flagged).length,
    indexMedianSec: med(byRoute("index").map((a) => a.timeSec)),
    sectionMedianSec: med(
      answers
        .filter((a) => {
          const q = questionsById.get(a.itemId);
          return q && tagItem(q).lookup === "section";
        })
        .map((a) => a.timeSec),
    ),
    recallMisses: answers.filter((a) => !a.correct && a.route === "recall").length,
  };
}

/**
 * Build one Rep Loop set: five items from the pool, drawn against a
 * domain, NEVER from the exclusion set (the candidate's Form B —
 * the retest stays unseen; Form A items may recur, they train).
 * Difficulty rises by lookup distance across sets (package §4's
 * progressive pace): early sets lean section lookups, later sets
 * lean tables and dual-book items.
 */
export function buildRepSet(
  pool: readonly Question[],
  opts: { excludeIds: ReadonlySet<string>; domain?: string | null; setNumber: number; seed: string; size?: number },
): Question[] {
  const size = opts.size ?? 5;
  const candidates = pool.filter(
    (q) => !opts.excludeIds.has(q.id) && (!opts.domain || q.domain === opts.domain),
  );
  const rank = (q: Question): number => {
    const t = tagItem(q);
    const base = t.lookup === "recall" ? 0 : t.lookup === "section" ? 1 : 2;
    const dual = t.book === "IFC/IBC" ? 1 : 0;
    return base + dual;
  };
  const focusRank = opts.setNumber <= 1 ? 1 : opts.setNumber === 2 ? 2 : 3;
  const shuffled = seededShuffle(candidates, `${opts.seed}:rep:${opts.setNumber}:${opts.domain ?? "all"}`);
  const near = shuffled.filter((q) => Math.abs(rank(q) - focusRank) <= (opts.setNumber === 1 ? 0 : 1));
  const far = shuffled.filter((q) => !near.includes(q));
  return [...near, ...far].slice(0, size);
}
