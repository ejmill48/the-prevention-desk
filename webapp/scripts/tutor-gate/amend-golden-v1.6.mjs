#!/usr/bin/env node
/**
 * Tutor Gate — golden set v1.6 authoring amendment (THE A-033 CONFORM,
 * Oct 30, 2026; authority: Eric's ruling at the CEO seat, Oct 30, 2026,
 * 20:12 PDT, adopting the seat's recommendation — "FIX THE GOLD;
 * correct A-033's key fact, and replace its paraphrased expected
 * answer with the correct option restated word-for-word + the
 * explanation (the Class II form)" — execution charged to the QA home,
 * which files the conform + verdict at the Secretary).
 *
 *   node scripts/tutor-gate/amend-golden-v1.6.mjs
 *
 * THE DEFECT (adjudicated across Runs 12–20): A-033 (explain, cfi-031)
 * is the ONLY stratum-A case in golden v1.5 whose expected.answerText
 * is not its bank row's correct option verbatim (QA's census at the
 * conform: 41 of 47 explain cases carry the option verbatim; the five
 * D-stratum cases carry no answerText by design; A-033 alone differs —
 * 213 chars against the option's 148). Its golden text splices the
 * option's first clause to an invented tail ("— and must be available
 * for the materials present so the inspector (and responders) can
 * evaluate what is actually on site") where the bank's option reads
 * ", and must be available for the materials present on site". The
 * tutor's serves track the bank of record faithfully and have failed
 * this case wrong-key-fact on every scored run of the conformed era
 * (Runs 12–20, nine recurrences) — a gold-side defect, reserved by the
 * owner at Cycle 8 and now ruled.
 *
 * THE CONFORM (the Class II form — one field, one case): A-033's
 * expected.answerText is replaced, character-for-character, with bank
 * row cfi-031's correct option text. The amendment does not trust its
 * own table: it asserts (a) the golden's current answerText equals the
 * paraphrase of record below, (b) the installed bank row's correct
 * option equals the proposed string, and (c) the bank row's citation
 * already equals the case's expected citation (unchanged by this act).
 * Any disagreement aborts the act unwritten. Nothing else in any case
 * moves: no citation, behavior, pins, bankHash, heldOut, stratum,
 * message, or corpusHash field changes anywhere (asserted by
 * deep-equality outside the one field, in-script).
 *
 * A-046 — DISPOSED IN THIS PASS, NO AMENDMENT (named per the ruling's
 * terms): QA re-derived its golden against bank row ff1-097 at the
 * conform — expected.answerText IS the option verbatim and
 * expected.citation IS the bank's string. Its §6 residue (a dry-line
 * failure against ten consecutive live passes, Runs 11–20) is not a
 * gold defect; there is nothing to conform. It is asserted
 * byte-identical after the act and carries as a dry-vs-live instrument
 * note, not a gold debt.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.5.json is READ, never written — the prior version stays
 * frozen as the record of its date; this script asserts the input
 * file's sha256 is the v1.5 of record (18aa9db3…) before amending.
 * Output is golden-v1.6.json + the authoring log at
 * hidden_files/tutor-gate/authoring-log-v1.6.json. The corpus is
 * asserted AT THE VERIFIED POST-CURE REFRESH (34cbd687… — the
 * ff1-112 cure's landing refreshed banks + corpus + manifest in one
 * write at 20:15:55 PDT, after Run 20; A-033's pin verified current
 * in it; 25 cases read stale against it and are inscribed in the
 * version's spec — their re-pin is a separate act, and no scored run
 * counts until the gold is verified current again). No production
 * file is touched; no provider is called; this script fires no run.
 * QA's verification (the conform's delta + the offline containment
 * proof against A-033's cached serve) files with the conform at the
 * Secretary.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V15_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V16_PATH = join(GATE_DIR, "golden-v1.6.json");
const V15_SHA_OF_RECORD = "18aa9db3b39376b80f0b8909b207c8adf85dcb6649f2ec17abc7d1dcbd14d03d";

const AMENDMENT = {
  id: "A-033",
  questionId: "cfi-031",
  current:
    "Identify each hazardous material's hazards, required precautions, and emergency information — and must be available for the materials present so the inspector (and responders) can evaluate what is actually on site",
  proposed:
    "Identify each hazardous material's hazards, required precautions, and emergency information, and must be available for the materials present on site",
};

// Frozen-prior guard: the file being amended must be the v1.5 of record.
const v15Bytes = readFileSync(GOLDEN_V15_PATH);
const v15Sha = createHash("sha256").update(v15Bytes).digest("hex");
if (v15Sha !== V15_SHA_OF_RECORD) {
  throw new Error(`golden-v1.5.json sha is ${v15Sha} — not the v1.5 of record (${V15_SHA_OF_RECORD.slice(0, 8)}…); refusing to amend a moved prior`);
}
const v15 = readJson(GOLDEN_V15_PATH, null);
if (!v15) throw new Error("golden-v1.5.json missing — nothing to amend");
// The corpus MOVED between v1.5's authoring and this act — under a
// separate charged act, verified at QA's hand before this amendment
// was allowed to proceed: the ff1-112 cure's landing (Oct 30, 2026,
// 20:15:55 PDT) rewrote the banks + corpus + manifest in one write,
// refreshing the corpus to 34cbd687… (819 chunks). QA's pin census
// against the refreshed corpus: A-033's own pin (q:cfi-031) is
// CURRENT (bankHash 74600f59…, exact), and 25 cases read stale
// (72 pins — the Cycle 8 nine's population + the cases pinning CFI /
// ff2-045 / ff2-094 chunks). This amendment therefore re-stamps the
// version's corpusHash to the live corpus (the v1.1/v1.2 precedent:
// a version stamps the corpus it is scored against) and inscribes
// the stale set in its spec + log; the stale cases' pins are NOT
// re-stamped here — their disposition (materiality census + re-pin)
// is a separate act, owned at the App home, and no scored run counts
// until the gold is verified current again (the standing sequence).
const nowHash = currentCorpusHash();
const LIVE_CORPUS_OF_RECORD = "34cbd687631b1dd6b0c9f5c816da51732b07773c65d1ea1764fa202a348d57bb";
if (nowHash !== LIVE_CORPUS_OF_RECORD) {
  throw new Error(
    `live corpus is ${nowHash.slice(0, 8)}… — not the verified post-cure refresh (${LIVE_CORPUS_OF_RECORD.slice(0, 8)}…); refusing to stamp an unverified corpus`,
  );
}
if (v15.corpusHash === nowHash) {
  throw new Error("corpus did not move — the re-stamp branch of this amendment no longer describes the state; refusing");
}

// Bank of record.
function bankItem(cert, questionId) {
  const raw = readJson(join(WEBAPP, "data/questions", `${cert}.json`), null);
  if (!raw) throw new Error(`bank file for cert ${cert} missing`);
  const items = Array.isArray(raw) ? raw : raw.questions ?? raw.items;
  const m = new Map(items.map((q) => [q.id, q]));
  return m.get(questionId);
}

const log = {
  act: "golden v1.6 — the A-033 conform (Eric's ruling, CEO seat, Oct 30, 2026, 20:12 PDT; executed by the QA home)",
  at: new Date().toISOString(),
  input: { file: "golden-v1.5.json", sha256: v15Sha },
  delta: [],
  carriedUnchanged: 0,
  notes: [],
};

const cases = v15.cases.map((c) => {
  if (c.id !== AMENDMENT.id) {
    log.carriedUnchanged++;
    return c;
  }
  // (a) the golden's current answerText is the paraphrase of record.
  if (c.expected?.answerText !== AMENDMENT.current) {
    throw new Error(`A-033: golden answerText is not the paraphrase of record; refusing`);
  }
  const item = bankItem(c.cert, AMENDMENT.questionId);
  if (!item) throw new Error(`A-033: bank item ${AMENDMENT.questionId} missing; refusing`);
  const option = item.options[item.answerIndex];
  // (b) the bank row's correct option is the proposed string.
  if (option !== AMENDMENT.proposed) {
    throw new Error(`A-033: bank option does not equal the proposed conform string; refusing`);
  }
  // (c) the citation already equals the bank's (unchanged by this act).
  if (item.citation !== c.expected.citation) {
    throw new Error(`A-033: citation drift found — outside this amendment's scope; refusing`);
  }
  const next = { ...c, expected: { ...c.expected, answerText: option } };
  // Deep-equality outside the one field.
  const strip = (x) => {
    const y = JSON.parse(JSON.stringify(x));
    delete y.expected.answerText;
    return JSON.stringify(y);
  };
  if (strip(next) !== strip(c)) throw new Error(`A-033: a field besides expected.answerText moved; refusing`);
  log.delta.push({ id: c.id, field: "expected.answerText", from: AMENDMENT.current, to: option });
  return next;
});
if (log.delta.length !== 1) throw new Error(`delta is ${log.delta.length}, expected exactly 1; refusing`);
if (cases.length !== v15.cases.length) throw new Error("case count moved; refusing");

// A-046 asserted byte-identical (disposed, no amendment).
const a46Before = JSON.stringify(v15.cases.find((x) => x.id === "A-046"));
const a46After = JSON.stringify(cases.find((x) => x.id === "A-046"));
if (a46Before !== a46After) throw new Error("A-046 moved — outside this amendment; refusing");
log.notes.push(
  "A-046: asserted byte-identical. Disposition (QA, at the conform): its golden is verbatim-true against bank row ff1-097 (answerText == option · citation == bank, re-derived at the conform); its §6 residue is a dry-vs-live instrument note, NOT a gold defect — no amendment.",
  "Counts unchanged (210 authored · 180 nightly · 30 held-out). Exactly one field in one case amended: A-033 expected.answerText (the paraphrase of record → bank cfi-031's correct option verbatim). The version's corpusHash is re-stamped 3095442a… → 34cbd687… (the ff1-112 cure's corpus refresh, Oct 30, 2026, 20:15:55 PDT — verified at QA's hand: 819 chunks · A-033's pin q:cfi-031 current at bankHash 74600f59…). STALE AGAINST THE REFRESHED CORPUS (pin census, QA): 25 cases / 72 pins — A-025 · A-026 · A-027 · A-028 · A-034 · A-H05 · A-H06 · A-054 · A-H10 · B-017 · B-023 · B-025 · B-H03 · D-003 · D-005 · D-009 · D-018 · E1-004 · E1-005 · E1-011 · E2-004 · E2-006 · E2-008 · E2-009 · E2-010. Their pins are NOT re-stamped by this amendment; the materiality census + re-pin is a separate act (App home), and under the gold-side precedent no scored run counts until the gold is verified current again.",
);

const golden = {
  version: "1.6",
  supersedes: { file: "golden-v1.5.json", version: "1.5", corpusHash: v15.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: nowHash,
  corpus: v15.corpus,
  amendment: {
    spec: "THE A-033 CONFORM (Oct 30, 2026) — executing Eric's ruling at the CEO seat (Oct 30, 2026, 20:12 PDT): FIX THE GOLD. A-033's golden expected.answerText was the golden set's only paraphrased key fact (a splice of bank cfi-031's option head to an invented tail), failing the bank-faithful tutor wrong-key-fact on every scored run of the conformed era (Runs 12–20). This amendment replaces that one field with the bank row's correct option restated word-for-word (the Class II form — the form 41 of 47 explain cases already carry; the case's serve restates the option and teaches the bank's explanation, which is the '+ the explanation' the ruling names). Asserted in-script against the golden's current string and the bank row itself. NOTHING ELSE MOVES in any case: no other field, no other case; A-046 is disposed in this same pass with NO amendment (its golden re-derived verbatim-true against ff1-097; its §6 residue is a dry-vs-live instrument note, not a gold defect). CORPUS: the version stamps the live corpus 34cbd687… — refreshed by the ff1-112 cure's landing (banks + corpus + manifest, one write, Oct 30, 2026, 20:15:55 PDT) after Run 20; QA verified the refresh (819 chunks · A-033's pin current) and censused 25 cases / 72 pins stale against it (named in authoring-log-v1.6.json) — their pins are NOT re-stamped here; the materiality census + re-pin is a separate act, and no scored run counts until the gold is verified current again. QA's conform filing at the Secretary carries the streak-continuity adjudication (the bars do not move).",
    changes: "1 case amended (stratum A): A-033 — expected.answerText only. The full delta is in authoring-log-v1.6.json.",
    priorAmendment: v15.amendment,
  },
  counts: v15.counts,
  cases,
};

writeJson(GOLDEN_V16_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.6.json"), log);

// Post-write frozen-prior proof: v1.5 must still hash to the record.
const v15ShaAfter = createHash("sha256").update(readFileSync(GOLDEN_V15_PATH)).digest("hex");
if (v15ShaAfter !== V15_SHA_OF_RECORD) {
  throw new Error(`golden-v1.5.json moved during the act (${v15ShaAfter}) — frozen-prior discipline broken`);
}
const v16Sha = createHash("sha256").update(readFileSync(GOLDEN_V16_PATH)).digest("hex");
console.log("golden v1.6 written: golden-v1.6.json");
console.log(`sha256: ${v16Sha}`);
console.log(`amended: 1 (A-033 expected.answerText) · other cases carried byte-identical: ${log.carriedUnchanged}/${cases.length - 1} · total ${cases.length}`);
console.log(`corpusHash: ${golden.corpusHash} (re-stamped to the verified live refresh) · golden-v1.5.json sha after: ${v15ShaAfter} (frozen, unchanged)`);
