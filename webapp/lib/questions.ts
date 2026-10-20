import type { CertSlug, PublicQuestion, Question } from "./types";
import { stripFlagText } from "./citation";
import { questionType } from "./tei";

import fi1Data from "@/data/questions/fi1.json";
import fi2Data from "@/data/questions/fi2.json";
import cfiData from "@/data/questions/cfi.json";
import ff1Data from "@/data/questions/ff1.json";
import ff2Data from "@/data/questions/ff2.json";
import emtData from "@/data/questions/emt.json";
import fi2TimedData from "@/data/questions/fi2-timed.json";

const BANKS: Record<CertSlug, Question[]> = {
  fi1: fi1Data as unknown as Question[],
  fi2: fi2Data as unknown as Question[],
  cfi: cfiData as unknown as Question[],
  ff1: ff1Data as unknown as Question[],
  ff2: ff2Data as unknown as Question[],
  emt: emtData as unknown as Question[],
};

const TIMED_FI2: Question[] = fi2TimedData as unknown as Question[];

/** The full master bank for a cert (ff1 150 · emt 150 · the rest 50 as of
 *  Oct 18, 2026). Server use: this includes
 *  answerIndex — never serialize a paid bank to the client; use toPublic(). */
export function bankFor(cert: CertSlug): Question[] {
  return BANKS[cert];
}

/** The FI-II timed bank (50) behind the PLUS Exam Sim. */
export function timedBank(): Question[] {
  return TIMED_FI2;
}

export function bankForMode(cert: CertSlug, mode: "sample" | "system" | "sim"): Question[] {
  if (mode === "sim") return TIMED_FI2;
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

/** Small deterministic string hash (FNV-1a) — same input, same pick, everywhere. */
function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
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
 * The free 15-question sample for a cert: drawn from the cert's bank
 * proportionally across its domains (largest-remainder allocation), and
 * deterministic — every visitor gets the same sample, like the static packs.
 */
export function sampleFor(cert: CertSlug, count = 15): Question[] {
  // Single-answer items only — the same guard as the QOTD pool, for the
  // same reason family: the free sample is a one-pick surface on every
  // surface (the static packs draw from the masters' standard items only),
  // and its published Desk Check report protocol is defined on
  // single-answer picks. TEI items serve in the full-bank surfaces (Exam
  // System / practice), where the engine renders and scores them.
  const bank = BANKS[cert].filter((q) => questionType(q) === "single");
  if (count >= bank.length) return [...bank];

  const byDomain = new Map<string, Question[]>();
  for (const q of bank) {
    const list = byDomain.get(q.domain) ?? [];
    list.push(q);
    byDomain.set(q.domain, list);
  }

  const domains = [...byDomain.entries()];
  const raw = domains.map(([, qs]) => (qs.length / bank.length) * count);
  const alloc = raw.map((r) => Math.floor(r));
  let remaining = count - alloc.reduce((a, b) => a + b, 0);
  const byRemainder = domains
    .map((_, i) => i)
    .sort((a, b) => raw[b] - Math.floor(raw[b]) - (raw[a] - Math.floor(raw[a])));
  for (const i of byRemainder) {
    if (remaining <= 0) break;
    if (alloc[i] < domains[i][1].length) {
      alloc[i] += 1;
      remaining -= 1;
    }
  }

  const sample: Question[] = [];
  domains.forEach(([domain, qs], i) => {
    sample.push(...pickSpread(qs, alloc[i], hashSeed(`${cert}:${domain}`)));
  });
  if (cert === "emt") emtPediatricFloor(sample, bank);
  return sample;
}

/**
 * EMT pediatric floor — the webapp twin of build_pack.py's gated swap
 * (Wave 2 integration, Oct 18, 2026; audit item L5-02). The composed
 * 150-item EMT bank carries 21 pediatric items (14.0%) — census by
 * composed-bank number: the Wave 1B strict set 6, 12, 19, 21, 27, 49,
 * 55, 57, 69, 75, 80, 82, 86, 89 plus 45 (pediatric patient involved) and
 * the Wave 2 additions 100, 108, 111, 116, 118, 127. The natural spread
 * draw put one pediatric item in this sample; the floor is 2, reached by
 * swapping in the earliest undrawn pediatric item of a domain for a
 * same-domain, non-pediatric donor (same answer key preferred), which
 * preserves the sample's per-domain allocation exactly. Deterministic.
 */
const EMT_PEDIATRIC_IDS: ReadonlySet<string> = new Set(
  [6, 12, 19, 21, 27, 45, 49, 55, 57, 69, 75, 80, 82, 86, 89,
   100, 108, 111, 116, 118, 127].map((n) => `emt-${String(n).padStart(3, "0")}`),
);

function emtPediatricFloor(sample: Question[], bank: Question[]): void {
  const isPed = (q: Question) => EMT_PEDIATRIC_IDS.has(q.id);
  let have = sample.filter(isPed).length;
  if (have >= 2) return;
  const inSample = new Set(sample.map((q) => q.id));
  for (const cand of bank) {
    if (have >= 2) break;
    if (!isPed(cand) || inSample.has(cand.id)) continue;
    const donors = sample
      .map((q, i) => ({ q, i }))
      .filter(({ q }) => q.domain === cand.domain && !isPed(q))
      .sort((a, b) =>
        Number(a.q.answerIndex !== cand.answerIndex) - Number(b.q.answerIndex !== cand.answerIndex)
        || b.i - a.i);
    if (donors.length === 0) continue;
    sample[donors[0].i] = cand;
    inSample.add(cand.id);
    have += 1;
  }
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

/** Is this id a timed-bank (Exam Sim) question? */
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
 * - Pool: all UNFLAGGED questions from the six banks, in Eric's cert order
 *   (ff1, emt, ff2, fi1, fi2, cfi), bank order within a cert. The pool is
 *   DERIVED from the bank data at runtime — no N is hard-coded. N was 209,
 *   then 214 (a generator block-splitter artifact, fixed at the source),
 *   and was 300 from the evening of Oct 16, 2026, when all 86 VERIFY flags
 *   were resolved and cleared across the masters. N was 390 after the
 *   Oct 17, 2026 Packet Integration grew the banks (FF-I 100, EMT 90),
 *   and is 480 since the Oct 18, 2026 Wave 2 Integration grew FF-I to 150
 *   and EMT to 150 — the pool counts EMT's 130 single-answer items only;
 *   its 20 TEI items stay out under the single-only guard below. If flags
 *   return to the data, N shrinks and picks re-anchor — that is the
 *   designed behavior, logged on the static side.
 * - day = floor(unix_seconds / 86400) (UTC day number).
 * - pick(day) = POOL[ ((day - EPOCH) * STEP) mod N ]; STEP = 89 is coprime
 *   with 480 (and was with 390 and 300), so the draw cycles the full pool
 *   before repeating.
 * - Verification anchors: day 20742 → pool[0] = FF-I unity of command
 *   (unchanged under every pool size — the archive's first entry). Under
 *   N = 300, day 20743 (2026-10-17 UTC) drew pool[89] = EMT, stem begins
 *   "During a delivery at home, you see a loop of umbilical cord…"; under
 *   N = 390 and N = 480 the same day draws pool[89] inside the enlarged
 *   FF-I bank — the archive names the question actually served each day.
 */
export const QOTD_EPOCH = 20742; // UTC day number of 2026-10-16
export const QOTD_STEP = 89;
const QOTD_CERT_ORDER: CertSlug[] = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];

export const QOTD_POOL: Question[] = QOTD_CERT_ORDER.flatMap((slug) =>
  // Single-answer items only: the QOTD card renders one-pick options and
  // grades against answerIndex, so a TEI item in the pool would render
  // unanswerable. Since the Wave 2 Integration (Oct 18, 2026) the EMT
  // bank carries 20 TEI items and this guard removes exactly those 20:
  // the pool is the corpus's 480 single-answer items, STEP 89 re-proven
  // coprime at N = 480 with the full-cycle draw verified. TEI items stay
  // OUT of the pool until a future pass deliberately brings them in.
  BANKS[slug].filter((q) => !q.flagged && questionType(q) === "single"),
);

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
