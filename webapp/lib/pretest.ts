import type { CertSlug, HazmatDesk, PretestTrack, Question } from "./types";
import {
  bankFor,
  driverOperatorBank,
  fo1Bank,
  hazmatBankFor,
  isHazmatDesk,
} from "./questions";
import { isCertSlug } from "./certs";
import { questionType } from "./tei";
import { seededRandom } from "./quizrun";
import { PRETEST_COUNT } from "./pretest-core";

/**
 * THE PRE-TEST MECHANISM (Pre-Test Step build, Nov 11, 2026 —
 * the 4 AM Plan, App line item 2; the cure for QA's Completeness
 * Census headline #1: "The pre-test step works NOWHERE. All ten
 * doors carry the identical withheld face... One step of the
 * core path exists on no door." Its finish line: "Pre-tests
 * built (estate-wide, one mechanism)").
 *
 * THE SHAPE is the Class C-1 pre-test's, generalized (Lesson
 * Flow Template §8 / rule F-8, built Nov 9, 2026 — the estate's
 * one working pre-test before this act): the draw is computed
 * on the server from the track's own bank, the face serves the
 * drawn set in PublicQuestion shape (toPublicSet — no key ever
 * crosses), grading runs on the server fenced to the draw
 * (lib/grading.ts gradePretestAttempt, via POST /api/grade
 * mode "pretest"), and keys return only inside the post-attempt
 * review. A formative baseline — a mirror, not a gate — so,
 * like the C-1, HazMat, and D/O instruments before it, a
 * pre-test grade is returned, never recorded in the
 * CertSlug-typed attempts store.
 *
 * SERVER USE ONLY, like bankFor: everything here resolves
 * records that include answerIndex. The client-safe half of
 * the mechanism (the count, the band law) lives in
 * lib/pretest-core.ts and imports no bank.
 *
 * THE TRACK TABLE. One row per banked track, carrying the
 * DOOR'S OWN STATE — the mechanism keys off the door, never
 * around it:
 *  - served: the door stands live; its PreTestSpot seat renders
 *    the working step (components/PreTestSpot.tsx, given the
 *    track at the seat) and the grade route grades its draw.
 *  - withheld: the door is withheld BY RULING and keeps its
 *    withheld form whole — HazMat Technician (the desk serves
 *    only when PLI verifies the stock as served AND
 *    haztech-050 resolves). The draw is DEFINED for it — the
 *    harness proves it resolves against its own bank — so the
 *    mechanism serves it the day its door opens; the
 *    activation is the seat's prop, and nothing in this build
 *    passes it.
 *    Fire Officer I stood in this posture until Nov 12, 2026:
 *    Eric's SME pass landed (via the seat, Nov 12, 2026,
 *    04:12 PST) with PLI's fact-grain half already discharged
 *    by its pre-test grade (Nov 11, 2026), so its row above
 *    reads served and its seat passes the track — the
 *    activation §7 of this build's record named, executed on
 *    its own act (FO-I Activation build, Nov 12, 2026).
 *    WITHHELD AGAIN Dec 22, 2026 (Eric's FO1 bank ruling,
 *    19:34 PST): the bank of record is the 70-item recovered
 *    set; the 165-item file this draw served is candidate
 *    material, preserved whole at data/questions/
 *    fo1-candidate-165.json, and candidate material does not
 *    serve. The governing 70 carries no domain structure of
 *    record (50 items undifferentiated; 20 under Session-11
 *    domain codes), so this domain-stratified draw cannot
 *    draw it faithfully — the row reads served:false and the
 *    spot keeps its withheld form until PLI's item-level
 *    reconcile gives the governing set a domain structure.
 *    UNBLOCKED Dec 23, 2026 (PLI 487th): the reconcile
 *    landed — 50/50 items assigned (dom-01 27 · dom-02 12 ·
 *    dom-03 7 · dom-04 4; grains OBJ-EXACT 23 · LESSON 20 ·
 *    FRAME 5 · NEAREST 2), seated at data/canonical/banks/
 *    fo1-domain-assignment.json; the bank's own 20 tagged
 *    items complete the 70. The row reads served:true and
 *    the draw runs domain-stratified over the governing set.
 * CFPS has no row: no CFPS bank exists, so there is no track
 * to key and no door state to serve (the pair may not sell
 * until stock exists — NR-CFPS-01). Out of scope, named.
 */
export const PRETEST_SEED = 20261111;

interface PretestTrackRow {
  served: boolean;
}

export const PRETEST_TRACKS: Readonly<Record<PretestTrack, PretestTrackRow>> = {
  fi1: { served: true },
  fi2: { served: true },
  cfi: { served: true },
  ff1: { served: true },
  ff2: { served: true },
  emt: { served: true },
  "hazmat-awareness": { served: true },
  "hazmat-operations": { served: true },
  "driver-operator": { served: true },
  fo1: { served: true },
  "hazmat-technician": { served: false },
};

const TRACK_ORDER = Object.keys(PRETEST_TRACKS) as PretestTrack[];

export function isPretestTrack(value: string): value is PretestTrack {
  return (TRACK_ORDER as string[]).includes(value);
}

export function isPretestServedTrack(track: PretestTrack): boolean {
  return PRETEST_TRACKS[track].served;
}

/** The track's own bank, through the existing loaders only. */
export function pretestBankFor(track: PretestTrack): Question[] {
  if (isCertSlug(track)) return bankFor(track as CertSlug);
  if (isHazmatDesk(track)) return hazmatBankFor(track as HazmatDesk);
  if (track === "driver-operator") return driverOperatorBank();
  return fo1Bank();
}

/**
 * THE DRAW POPULATION: the bank's single-answer items, in bank
 * order. The runner is the estate's single-answer form (the
 * Class C-1 runner's fieldset/radio shape); TEI items (multi /
 * order) belong to the exam systems that render their own
 * controls, so they stand outside this instrument's population
 * — on ten of the eleven tracks the population IS the bank;
 * on EMT it is the bank's 130 single-answer items of 150
 * (measured Nov 11, 2026). Items a bank does not hold can
 * never be drawn (ff1-143 stands outside bankFor by ruling
 * and so outside this draw by construction).
 */
export function pretestPopulation(track: PretestTrack): Question[] {
  return pretestBankFor(track).filter((q) => questionType(q) === "single");
}

/** The draw's stated terms, for the face: bank size, drawable
 *  population, and the sections (domains) the population spans. */
export function pretestTerms(track: PretestTrack): {
  bankSize: number;
  population: number;
  domains: number;
} {
  const bank = pretestBankFor(track);
  const population = pretestPopulation(track);
  return {
    bankSize: bank.length,
    population: population.length,
    domains: new Set(population.map((q) => q.domain)).size,
  };
}

/**
 * THE DRAW — domain-stratified and deterministic, a pure
 * function of (the bank's bytes, PRETEST_SEED): the same ten
 * for every member, every load, until a deliberate re-draw
 * re-pins the seed here (the Class C-1 draw's law, C1_PRETEST).
 *
 * Why stratified, where the C-1 draw shuffles plain: C-1 reads
 * a two-section population, so a shuffle cannot strand a
 * section. This instrument reads a whole bank (4–13 sections)
 * and its face promises a per-section read ("shows your
 * weaknesses and strengths for each section") — a plain
 * shuffle can leave whole sections untouched by chance
 * (measured Nov 11, 2026: a seeded shuffle of 10 touches 3 of
 * FI-I's 4 sections, 6 of FF-I's 13). Stratification keeps
 * the promise:
 *  1. Seats are allocated across the population's domains:
 *     one floor seat per domain, largest domains first (ties
 *     by first appearance), then the remaining seats by
 *     proportional largest remainder. A bank with more
 *     sections than seats (FF-I, 13; FO-I, 11) covers its
 *     largest sections — ten questions cannot touch thirteen
 *     sections, and the record states the coverage plainly.
 *  2. Within a domain, the pick is a seeded Fisher–Yates
 *     shuffle of that domain's items (seededRandom, the
 *     estate's stream) under a per-(track, domain) stream.
 *  3. The drawn items present in bank order.
 */
export function pretestDraw(track: PretestTrack): Question[] {
  const population = pretestPopulation(track);
  if (population.length <= PRETEST_COUNT) return [...population];

  const domains: string[] = [];
  const byDomain = new Map<string, Question[]>();
  for (const q of population) {
    const list = byDomain.get(q.domain);
    if (list) list.push(q);
    else {
      byDomain.set(q.domain, [q]);
      domains.push(q.domain);
    }
  }

  const quotas = new Map<string, number>(domains.map((d) => [d, 0]));
  let seats = PRETEST_COUNT;
  const bySize = [...domains].sort(
    (a, b) =>
      byDomain.get(b)!.length - byDomain.get(a)!.length ||
      domains.indexOf(a) - domains.indexOf(b),
  );
  for (const d of bySize) {
    if (seats <= 0) break;
    quotas.set(d, 1);
    seats -= 1;
  }
  if (seats > 0) {
    const total = population.length;
    const shares = domains.map((d) => {
      const exact = (byDomain.get(d)!.length / total) * seats;
      return { d, add: Math.floor(exact), rem: exact - Math.floor(exact) };
    });
    let given = 0;
    for (const s of shares) {
      quotas.set(s.d, quotas.get(s.d)! + s.add);
      given += s.add;
    }
    shares.sort(
      (a, b) => b.rem - a.rem || domains.indexOf(a.d) - domains.indexOf(b.d),
    );
    let left = seats - given;
    for (const s of shares) {
      if (left <= 0) break;
      if (quotas.get(s.d)! >= byDomain.get(s.d)!.length) continue;
      quotas.set(s.d, quotas.get(s.d)! + 1);
      left -= 1;
    }
  }

  const ordinal = TRACK_ORDER.indexOf(track);
  const picked: Question[] = [];
  domains.forEach((d, di) => {
    const quota = Math.min(quotas.get(d)!, byDomain.get(d)!.length);
    if (quota <= 0) return;
    const random = seededRandom(PRETEST_SEED + ordinal * 1000 + di);
    const items = [...byDomain.get(d)!];
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    picked.push(...items.slice(0, quota));
  });
  // A capacity cap above can only bind on a one-item domain
  // drawing a remainder seat; top up in bank order so the draw
  // always stands at the full count. Deterministic, like the
  // rest of the law.
  if (picked.length < PRETEST_COUNT) {
    const held = new Set(picked.map((q) => q.id));
    for (const q of population) {
      if (picked.length >= PRETEST_COUNT) break;
      if (!held.has(q.id)) picked.push(q);
    }
  }

  const order = new Map(population.map((q, i) => [q.id, i]));
  return picked.sort((a, b) => order.get(a.id)! - order.get(b.id)!);
}
