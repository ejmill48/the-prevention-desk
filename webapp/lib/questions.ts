import type { CertSlug, HazmatDesk, PublicQuestion, Question } from "./types";
import { stripFlagText } from "./citation";
import { seededRandom } from "./quizrun";
import { questionType } from "./tei";

import fi1Data from "@/data/questions/fi1.json";
import fi2Data from "@/data/questions/fi2.json";
import cfiData from "@/data/questions/cfi.json";
import ff1Data from "@/data/questions/ff1.json";
import ff2Data from "@/data/questions/ff2.json";
import emtData from "@/data/questions/emt.json";
import fi2TimedData from "@/data/questions/fi2-timed.json";
import qotdPoolIds from "@/data/qotd-pool.json";
import ibcFi1Data from "@/data/questions/ibc-fi1.json";
import ibcFi2Data from "@/data/questions/ibc-fi2.json";
import hazmatAwarenessData from "@/data/questions/hazmat-awareness.json";
import hazmatOperationsData from "@/data/questions/hazmat-operations.json";

const BANKS: Record<CertSlug, Question[]> = {
  fi1: fi1Data as unknown as Question[],
  fi2: fi2Data as unknown as Question[],
  cfi: cfiData as unknown as Question[],
  ff1: ff1Data as unknown as Question[],
  ff2: ff2Data as unknown as Question[],
  emt: emtData as unknown as Question[],
};

const TIMED_FI2: Question[] = fi2TimedData as unknown as Question[];

/**
 * THE HAZMAT BANKS (Q-4 cleared-corpus load, Oct 29, 2026 — Phase U
 * item U-5, the census's plug route: the staged corpus loaded into
 * lib/questions under the HazMat slugs in the existing bank shape).
 *
 * The load set is the CLEARED corpus only, by ID, from the accuracy
 * packets of record as settled by the HazMat Recount of Record
 * (Oct 26, 2026): Operations 50/50 cleared (hazops-001 + hazops-011
 * approved individually by Eric, Oct 25, 2026; the other 48 under his
 * express delegation) and Awareness 66 delegation-discharged
 * (hazaw-001…036 · 038…045 · 048…050 + hazaware-001…008 · 010…020).
 * The 4 Awareness holds NEVER load — hazaw-037 · hazaw-046 ·
 * hazaw-047 · hazaware-009 — and everything else in the staged 1,383
 * stays staged. Item fields ride verbatim from the packet drafts
 * (stamps and pinpoint states as authored — the emt-pilots landing
 * precedent; the hazaw set's pinpoint state is UNRECORDED and stays
 * unrecorded: no field was invented for it).
 *
 * HazMat is deliberately NOT in BANKS / CertSlug: the six-cert
 * registry carries ruled surfaces these desks do not have (pinned
 * sample packs, products, desk roads), the QOTD pool pin does not
 * move, and no HazMat product or SKU exists. Server use only, like
 * bankFor: these records include answerIndex — never serialize a
 * HazMat bank to the client; use toPublic().
 */
const HAZMAT_BANKS: Record<HazmatDesk, Question[]> = {
  "hazmat-awareness": hazmatAwarenessData as unknown as Question[],
  "hazmat-operations": hazmatOperationsData as unknown as Question[],
};

export function isHazmatDesk(value: string): value is HazmatDesk {
  return value === "hazmat-awareness" || value === "hazmat-operations";
}

/** The full loaded bank for a HazMat desk (Awareness 66 · Operations
 *  50 — the cleared sets of record). Server use only. */
export function hazmatBankFor(desk: HazmatDesk): Question[] {
  return HAZMAT_BANKS[desk];
}

/** Domains present in a HazMat bank, in bank order. */
export function hazmatDomainsFor(desk: HazmatDesk): string[] {
  return [...new Set(HAZMAT_BANKS[desk].map((q) => q.domain))];
}

/** The full master bank for a cert (ff1 150 · emt 150 · the rest 50 as of
 *  Oct 18, 2026). Server use: this includes
 *  answerIndex — never serialize a paid bank to the client; use toPublic(). */
export function bankFor(cert: CertSlug): Question[] {
  return BANKS[cert];
}

/** The FI-II timed bank (102 since the IBC pool landing, Oct 22, 2026:
 *  the original 50 + the 52 Eric-approved IBC pool items) behind the
 *  PLUS Timed Run, which draws its ruled 50-question set from it. */
export function timedBank(): Question[] {
  return TIMED_FI2;
}

/** Run #33 (Oct 26, 2026) — the Code-Lookup Timed Run: a 10-question
 *  speed drill scored on TIME-TO-CITE. Ten items at a 60-second budget
 *  each = a 10-minute clock. The draw is a seeded shuffle of the mode
 *  pool (bankForMode "cite") — a pure function of (pool, seed), so the
 *  page's seed rebuilds the exact run, same discipline as the paid
 *  sets' shuffles. No IBC quota is ruled for this drill; the pool's own
 *  mix is the mix. */
export const CITE_COUNT = 10;
export const CITE_TIME_LIMIT_SEC = 600;

export function assembleCiteDraw(pool: Question[], count: number, seed: number): Question[] {
  const random = seededRandom(seed);
  const items = [...pool];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, Math.min(count, items.length));
}

/** The Sim taste set (TASTE F-1 / SALES-01): a fixed, labeled subset of
 *  the FI-II timed bank — 10 of the Sim's 50, evenly spread across the
 *  bank so the taste touches every domain the Sim does. Fixed by
 *  construction (same pick everywhere) so the taste's review can never
 *  reach beyond these 10 items. The spread runs over the ORIGINAL 50
 *  timed items: the IBC pool landing (Oct 22, 2026) appended the 52
 *  pool items after them in the bank, and the taste — a reviewed,
 *  fixed set — does not re-derive over the grown bank. */
export function simTasteBank(): Question[] {
  return pickSpread(TIMED_FI2.slice(0, 50), 10, 0);
}

export function bankForMode(cert: CertSlug, mode: "sample" | "system" | "sim" | "simtaste" | "cite"): Question[] {
  if (mode === "sim") return TIMED_FI2;
  if (mode === "simtaste") return simTasteBank();
  // Run #33 (Oct 26, 2026) — the Code-Lookup Timed Run draws from the
  // timed family: FI-II cites out of the same 102-item timed bank the
  // Timed Run draws from; every other cert cites out of its full bank
  // (FI-I's 139 — its IBC module items ride inside it).
  if (mode === "cite") return cert === "fi2" ? TIMED_FI2 : BANKS[cert];
  // Sample grading covers exactly the 15 public sample questions. Returning
  // the full bank here would put all 50 answer keys + explanations into an
  // unauthenticated response — the other 35 questions are paid content.
  // (P7 audit, Oct 16, 2026.)
  if (mode === "sample") return sampleFor(cert);
  return BANKS[cert];
}

/** Strip everything gradeable. Paid content crosses to the browser ONLY in this shape. */
export function toPublic(q: Question): PublicQuestion {
  return {
    id: q.id,
    cert: q.cert,
    domain: q.domain,
    subsection: q.subsection,
    stem: stripFlagText(q.stem),
    options: q.options,
    // Presentation data (which control the practice UI renders) — never
    // key data. The key fields are not part of PublicQuestion at all.
    type: questionType(q),
  };
}

export function toPublicSet(questions: Question[]): PublicQuestion[] {
  return questions.map(toPublic);
}

/** Evenly-spaced deterministic pick of `count` items from a list. */
function pickSpread<T>(items: T[], count: number, seed: number): T[] {
  if (count >= items.length) return [...items];
  const offset = items.length > 0 ? seed % items.length : 0;
  const picked: T[] = [];
  for (let i = 0; i < count; i++) {
    const idx = (offset + Math.floor((i * items.length) / count)) % items.length;
    picked.push(items[idx]);
  }
  return picked;
}

/**
 * THE FREE SAMPLE PACKS — PINNED SETS (Eric's ruling, Oct 23, 2026:
 * "Make sure the free sample packs stay the same for the free
 * viewers. I don't want someone to be able to keep getting new
 * ones."). One fixed pack per cert — the same 15 questions for every
 * free viewer, first visit or repeat, never rotated, never
 * regenerated per person.
 *
 * The sets of record are the delivered packs: the packdata sidecars
 * (tmp-build/packdata/<cert>.json) that both baked surfaces play
 * verbatim — the static cert pages' embedded sets and the app
 * artifact's DIAG packs are stem-for-stem identical to them. The
 * IDs below are those packs, in pack order, resolved against the
 * webapp banks (every pack item exists in its bank; three stems
 * differ only by markdown asterisks the banks don't carry).
 *
 * This function previously DERIVED a 15 from the live bank
 * (proportional allocation + seeded spread + an EMT pediatric
 * floor): deterministic, but a DIFFERENT 15 from the delivered
 * packs on every cert, and one bank edit away from drifting again.
 * The derivation is retired. A pinned ID missing from a future bank
 * is a bank-edit defect to census, never a cue to substitute
 * another question — sampleFor simply serves what the pack holds.
 */
export const SAMPLE_PACK_IDS: Readonly<Record<CertSlug, readonly string[]>> = {
  fi2: ["fi2-002", "fi2-003", "fi2-004", "fi2-007", "fi2-010", "fi2-016", "fi2-019", "fi2-020", "fi2-026", "fi2-030", "fi2-033", "fi2-037", "fi2-041", "fi2-044", "fi2-047"],
  fi1: ["fi1-001", "fi1-004", "fi1-007", "fi1-010", "fi1-013", "fi1-016", "fi1-020", "fi1-023", "fi1-027", "fi1-030", "fi1-034", "fi1-037", "fi1-040", "fi1-043", "fi1-047"],
  cfi: ["cfi-001", "cfi-002", "cfi-005", "cfi-007", "cfi-014", "cfi-017", "cfi-020", "cfi-023", "cfi-026", "cfi-029", "cfi-032", "cfi-036", "cfi-039", "cfi-043", "cfi-047"],
  ff1: ["ff1-002", "ff1-015", "ff1-020", "ff1-028", "ff1-039", "ff1-053", "ff1-065", "ff1-072", "ff1-080", "ff1-092", "ff1-104", "ff1-116", "ff1-126", "ff1-134", "ff1-143"],
  ff2: ["ff2-001", "ff2-003", "ff2-006", "ff2-008", "ff2-011", "ff2-013", "ff2-016", "ff2-018", "ff2-021", "ff2-023", "ff2-026", "ff2-031", "ff2-036", "ff2-041", "ff2-046"],
  emt: ["emt-001", "emt-002", "emt-003", "emt-006", "emt-011", "emt-081", "emt-010", "emt-035", "emt-087", "emt-016", "emt-088", "emt-023", "emt-036", "emt-049", "emt-091"],
};

/**
 * The free 15-question sample for a cert: the pinned pack above, in
 * pack order. Every visitor gets the same sample — it IS the pack,
 * not a draw from the bank.
 */
export function sampleFor(cert: CertSlug, count = 15): Question[] {
  const byId = new Map(BANKS[cert].map((q) => [q.id, q]));
  const pack = SAMPLE_PACK_IDS[cert]
    .map((id) => byId.get(id))
    .filter((q): q is Question => q !== undefined);
  return pack.slice(0, count);
}


/** Domains present in a cert bank, in bank order. */
export function domainsFor(cert: CertSlug): string[] {
  return [...new Set(BANKS[cert].map((q) => q.domain))];
}

const ALL_QUESTIONS: Question[] = [
  ...(Object.values(BANKS) as Question[][]).flat(),
  ...TIMED_FI2,
];
const QUESTION_BY_ID: Map<string, Question> = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

/** Any shipped question by id — cert banks plus the FI-II timed bank. */
export function questionById(id: string): Question | null {
  return QUESTION_BY_ID.get(id) ?? null;
}

/** The cert a question id belongs to (timed-bank ids resolve to fi2). */
export function certOfQuestion(id: string): CertSlug | null {
  return QUESTION_BY_ID.get(id)?.cert ?? null;
}

/** Is this id a timed-bank (Timed Run) question? */
export function isSimQuestion(id: string): boolean {
  return TIMED_FI2.some((q) => q.id === id);
}

/**
 * Canonical bank-record hash (AI Tutor spec §2.4) — any edit to a question's
 * stem, options, key, rationale or citation changes the hash, which is what
 * invalidates cached tutor explanations. MUST stay byte-identical to
 * scripts/build-tutor-corpus.mjs bankHashOf (sha256 of the JSON array,
 * utf8). Pure-TS SHA-256 below so the value is identical in every runtime
 * (verified against node:crypto in scripts/readiness-style checks).
 */
export function bankHashOf(q: Question): string {
  return sha256Hex(
    JSON.stringify([
      q.stem,
      q.options,
      q.answerIndex,
      q.explanation,
      q.citation ?? null,
      // TEI key material (Wave 2 integration, Oct 18, 2026): for a TEI item
      // the key IS answerIndices / correctOrder — an edit to either must
      // invalidate cached tutor explanations exactly like a single-answer
      // key edit. Null on single-answer records.
      q.answerIndices ?? null,
      q.correctOrder ?? null,
    ]),
  );
}

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLenHi = Math.floor((bytes.length * 8) / 0x100000000);
  const bitLenLo = (bytes.length * 8) >>> 0;
  const padded = new Uint8Array((((bytes.length + 9 + 63) >> 6) << 6) || 64);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, bitLenLo);
  view.setUint32(padded.length - 8, bitLenHi);
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let block = 0; block < padded.length; block += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(block + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + s1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (s0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0; h[1] = (h[1] + b) >>> 0; h[2] = (h[2] + c) >>> 0; h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0; h[5] = (h[5] + f) >>> 0; h[6] = (h[6] + g) >>> 0; h[7] = (h[7] + hh) >>> 0;
  }
  return h.map((x) => x.toString(16).padStart(8, "0")).join("");
}

/**
 * Question of the Day — ONE question for the whole Desk (Eric's ruling,
 * Oct 16, 2026), drawn from ANY certification's bank. Same question on the
 * site, the app, and the webapp on the same day. This implementation must
 * match tmp-build/qotd_pool.py (the canonical generator) EXACTLY:
 *
 * - Pool: PINNED to the canonical master pool — data/qotd-pool.json, the
 *   generator's unflagged master-bank questions as an ordered list of
 *   question ids (Eric's cert order ff1, emt, ff2, fi1, fi2, cfi; bank
 *   order within a cert; EMT's 20 TEI items out under the generator's
 *   single-answer rule), PLUS — since the Fork 1 re-pin (Eric's ruling,
 *   Oct 25, 2026: GROW the pool, take no slots from the pinned master) —
 *   the IBC module pools of record appended beyond the master: FI-I IBC
 *   44 + FI-II IBC 85, all eric-approved and unflagged. N = 609 — by the
 *   pin, not by derivation. History: the pool was derived from the live banks at
 *   runtime through Oct 21, 2026, which silently broke the invariant
 *   when bank growth landed (FI-I +44 IBC and FF-II +49 growth items
 *   took the derived pool to 618 while the canonical master pool stayed
 *   480 — Panel 3 finding P1-1, Oct 22, 2026: the webapp and the baked
 *   master served different questions the same day). The pin restores
 *   one-question-everywhere by construction: bank growth can no longer
 *   move the pool. The pool changes only by a deliberate re-pin —
 *   re-run the canonical generator over the masters, re-map stems to
 *   ids, replace the file, and re-run scripts/check-qotd-pool.mjs.
 * - day = floor(unix_seconds / 86400) (UTC day number).
 * - pick(day) = POOL[ ((day - EPOCH) * STEP) mod N ]; STEP = 89 is coprime
 *   with 609 (and was with 480, 390 and 300), so the draw cycles the full
 *   pool before repeating.
 * - Verification anchors: day 20742 → pool[0] = ff1-001, FF-I unity of
 *   command (unchanged under every pool size — the archive's first
 *   entry); day 20748 (2026-10-22 UTC) → pool[534 mod 609 = 534] =
 *   fi2-ibc-011 — under N = 480 this day picked ff1-055; a deliberate
 *   re-pin re-derives every day's pick from the standing formula, and
 *   the anchor restates with the pin. scripts/check-qotd-pool.mjs
 *   re-proves the pin (609 ids, order, anchors, full-cycle draw) on
 *   demand.
 */
export const QOTD_EPOCH = 20742; // UTC day number of 2026-10-16
export const QOTD_STEP = 89;

const QOTD_BY_ID = new Map<string, Question>(
  Object.values(BANKS).flatMap((bank) => bank.map((q) => [q.id, q] as const)),
);
// Fork 1 re-pin (Oct 25, 2026): the pool's IBC appendix resolves from the
// module pools of record — the main BANKS registry stays the six master
// banks, so the appendix items join the id index here.
for (const q of [...(ibcFi1Data as unknown as Question[]), ...(ibcFi2Data as unknown as Question[])]) {
  QOTD_BY_ID.set(q.id, q);
}

export const QOTD_POOL: Question[] = (qotdPoolIds as string[]).map((id) => {
  const q = QOTD_BY_ID.get(id);
  if (!q) throw new Error(`qotd-pool.json names unknown question id: ${id}`);
  return q;
});

export function qotdDayNumber(date: Date = new Date()): number {
  return Math.floor(date.getTime() / 86_400_000);
}

export function qotdForDay(day: number): Question {
  const idx = (((day - QOTD_EPOCH) * QOTD_STEP) % QOTD_POOL.length + QOTD_POOL.length) % QOTD_POOL.length;
  return QOTD_POOL[idx];
}

export function qotdToday(date: Date = new Date()): Question {
  return qotdForDay(qotdDayNumber(date));
}

/** Past QOTDs for the PLUS archive: EPOCH through yesterday, newest first. */
export function qotdArchive(date: Date = new Date()): { day: number; question: Question }[] {
  const today = qotdDayNumber(date);
  const out: { day: number; question: Question }[] = [];
  for (let day = today - 1; day >= QOTD_EPOCH; day--) {
    out.push({ day, question: qotdForDay(day) });
  }
  return out;
}
