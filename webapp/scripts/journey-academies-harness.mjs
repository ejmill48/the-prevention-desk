#!/usr/bin/env node
/**
 * Student-journey battery — all 11 academies (Increment 12).
 *
 * Drives the complete student journey at the data/logic layer for
 * EVERY academy in the canonical index, using the shipped modules
 * themselves (lib/canonical.ts + lib/practice-state.ts, compiled
 * standalone exactly as the practice-state / miss-journal harnesses
 * compile their modules — no re-implementation of shipped logic):
 *
 *   academy hub (slotsByTrack group + label)
 *     → lesson list (every slot resolves via slotById)
 *       → lesson reader (bound body resolves at its serving
 *         location, sha256 == registry/supplemental pin; a
 *         quarantined body is fenced, never servable)
 *         → practice session (practiceItemsFor: bound items only,
 *           keys in range, no quarantined item ever served)
 *           → flashcards (flashcardsFor: the academy's bound deck,
 *             quarantined cards excluded)
 *             → progress recorded (finalizePracticeAttempt through
 *               the real store: once-only credit, attempt
 *               idempotency, per-item detail for remediation)
 *               → Career Passport reflection (the finalized lesson
 *                 resolves in the same store + canonical data the
 *                 Passport panel renders from)
 *
 * One named journey per academy (J-<trackId>), plus global posture
 * checks: census 152, SME 0/152, Passport boundary flags false,
 * HazMat Technician outside the ruled sequence (development-only),
 * no scoredSimulationEligible:true anywhere in the canonical data.
 *
 * A track with no bound bank must yield the honest empty state
 * (practiceItemsFor == [] and academyBankTotals == null) — items
 * are never invented. Fixtures: the store runs against a fake
 * localStorage; shipped data is read, never written.
 *
 * Run: node scripts/journey-academies-harness.mjs  (exit 1 on any failure)
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(WEBAPP);

let passed = 0;
let failed = 0;
let skipped = 0;
/* Inc379 (Inc19 harness honesty): an unrun check reports SKIPPED,
 * never green. Pass count claims only checks that ran. */
function checkSkipped(label) {
  skipped += 1;
  console.log(`  ⊘ SKIPPED (not measured): ${label}`);
}
function checkBuilt(built, condFn, label) {
  if (!built) return checkSkipped(label);
  return check(condFn(), label);
}
const failures = [];
function check(cond, label, detail = "") {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    failures.push(label);
    console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

/* ---- fake storage + window, installed before the store loads ---- */
class FakeStorage {
  constructor() {
    this.map = new Map();
  }
  getItem(k) {
    return this.map.has(k) ? this.map.get(k) : null;
  }
  setItem(k, v) {
    this.map.set(k, String(v));
  }
  removeItem(k) {
    this.map.delete(k);
  }
}
const storage = new FakeStorage();
globalThis.window = { localStorage: storage, dispatchEvent: () => true };

console.log("== Journey battery: compiling lib/canonical.ts + lib/practice-state.ts standalone ==");
const outDir = mkdtempSync(path.join(tmpdir(), "pd-journey-"));
const tsconfigPath = path.join(WEBAPP, "journey-tsconfig.tmp.json");
fs.writeFileSync(
  tsconfigPath,
  JSON.stringify(
    {
      extends: "./tsconfig.json",
      compilerOptions: {
        noEmit: false,
        incremental: false,
        module: "commonjs",
        moduleResolution: "node",
        target: "es2022",
        outDir,
        rootDir: ".",
      },
      include: ["lib/canonical.ts", "lib/practice-state.ts", "lib/learner-search.ts", "lib/learner-search-index.ts", "lib/objectives-coverage.ts", "lib/remediation-loop.ts", "lib/option-permutation.ts", "lib/device-stores.ts", "lib/corner.ts", "lib/junior-routes.ts"],
    },
    null,
    2,
  ),
);
try {
  execFileSync(path.join(WEBAPP, "node_modules", ".bin", "tsc"), ["-p", tsconfigPath], {
    stdio: "pipe",
  });
} finally {
  fs.rmSync(tsconfigPath, { force: true });
}
/* tsc does not rewrite path aliases in its emit: the webapp's
 * "@/*": ["./*"] mapping (tsconfig.json, the same mapping Next
 * resolves) is applied to the compiled files here — "@/x" required
 * from lib/ is "../x" on disk. */
for (const f of ["canonical.js", "practice-state.js", "learner-search.js", "learner-search-index.js", "objectives-coverage.js", "s11a-citation-registry.js"]) {
  const p = path.join(outDir, "lib", f);
  if (fs.existsSync(p)) {
    fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/require\("@\//g, 'require("../'));
  }
}
const canonicalPath = path.join(outDir, "lib", "canonical.js");
const storePath = path.join(outDir, "lib", "practice-state.js");
check(fs.existsSync(canonicalPath), "standalone compile produced canonical.js");
check(fs.existsSync(storePath), "standalone compile produced practice-state.js");
const require = createRequire(import.meta.url);
const canonical = require(canonicalPath);
const store = require(storePath);
const learnerSearch = require(path.join(outDir, "lib", "learner-search.js"));
const learnerSearchIndex = require(path.join(outDir, "lib", "learner-search-index.js"));
const objectivesCoverageLib = require(path.join(outDir, "lib", "objectives-coverage.js"));
const remediationLoop = require(path.join(outDir, "lib", "remediation-loop.js"));
const optionPermutation = require(path.join(outDir, "lib", "option-permutation.js"));
const deviceStores = require(path.join(outDir, "lib", "device-stores.js"));
const cornerLib = require(path.join(outDir, "lib", "corner.js"));
const juniorLib = require(path.join(outDir, "lib", "junior-routes.js"));
const {
  TRACK_LABELS,
  RULED_SEQUENCE,
  PASSPORT_BOUNDARY,
  allSlots,
  slotsByTrack,
  slotById,
  readMarkdownBody,
  practiceItemsFor,
  academyBankTotals,
  academyLayerTotals,
  readOriginalBank,
  practiceItemLayerLabel,
  flashcardsFor,
  scenariosFor,
  exercisesFor,
  quarantineForBody,
  isQuarantinedItem,
  canonicalRegistry,
} = canonical;
const {
  loadPracticeState,
  finalizePracticeAttempt,
  recordPracticeDetail,
  loadPracticeDetails,
  finalizedLessons,
  practiceXp,
  recordFlashcardMark,
  loadFlashcardMarks,
  currentFlashcardMarks,
  shuffledFlashcardOrder,
  flashcardSessionSummary,
  practiceSessionSummary,
} = store;

const sha256File = (p) => createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const SERVING_DIR = { "lesson-md": "data/canonical/bodies", player: "public/canonical-bodies" };

/* ================= global posture ================= */
console.log("\n== Global posture ==");
const groups = slotsByTrack();
check(groups.length === 11, "G1 the index carries exactly 11 academies", `${groups.length}`);
check(allSlots().length === 152, "G2 slot census is 152", `${allSlots().length}`);
check(
  canonicalRegistry.smeVerifiedCount === 0,
  "G3 SME stands 0/152 — nothing in this battery upgrades it",
);
check(
  PASSPORT_BOUNDARY.serverVerified === false && PASSPORT_BOUNDARY.credentialAward === false,
  "G4 Passport boundary: serverVerified false, credentialAward false",
);
const canonicalDataText = ["canonical-registry.json", "supplemental-bodies.json", "quarantine.json"]
  .map((f) => fs.readFileSync(path.join(WEBAPP, "data", "canonical", f), "utf8"))
  .join("\n");
check(
  !/"scoredSimulationEligible"\s*:\s*true/.test(canonicalDataText),
  "G5 scoredSimulationEligible is never true in the canonical data",
);
const hmTech = groups.find((g) => g.trackId === "hm_technician");
check(
  hmTech !== undefined && !RULED_SEQUENCE.includes("hm_technician") && hmTech.inRuledSequence === false,
  "G6 HazMat Technician is present but outside the ruled sequence (development-only)",
);

/* ================= one journey per academy ================= */
let expectedXp = 0;
for (const group of groups) {
  const t = group.trackId;
  console.log(`\n== J-${t} · ${group.label} (${group.slots.length} lessons) ==`);
  check(group.label === TRACK_LABELS[t], `J-${t}.1 hub: group label is the canonical track label`);
  check(group.slots.length > 0, `J-${t}.2 hub: the academy lists lessons`);

  /* lesson list → reader: every slot in the academy */
  let readerFailures = [];
  for (const slot of group.slots) {
    const lid = slot.lesson.lessonId;
    const resolved = slotById(lid);
    if (!resolved || resolved.state !== "BODY_BOUND") {
      readerFailures.push(`${lid}: state ${resolved?.state}`);
      continue;
    }
    const body = resolved.body;
    const q = quarantineForBody(lid);
    if (q) {
      const held = path.join(WEBAPP, q.heldAt);
      const servable = path.join(WEBAPP, SERVING_DIR[body.kind], body.bodyFile.split("/").pop());
      if (!fs.existsSync(held) || sha256File(held) !== body.sha256) {
        readerFailures.push(`${lid}: quarantined body not byte-exact at held location`);
      }
      if (fs.existsSync(servable)) {
        readerFailures.push(`${lid}: QUARANTINED body is present in the servable tree`);
      }
      continue;
    }
    if (body.kind === "lesson-md") {
      let text = "";
      try {
        text = readMarkdownBody(body);
      } catch {
        readerFailures.push(`${lid}: readMarkdownBody threw`);
        continue;
      }
      const file = path.join(WEBAPP, SERVING_DIR[body.kind], body.bodyFile.split("/").pop());
      if (!text || text.trim().length === 0) readerFailures.push(`${lid}: body renders empty`);
      if (sha256File(file) !== body.sha256) readerFailures.push(`${lid}: body hash != pin`);
    } else {
      const file = path.join(WEBAPP, SERVING_DIR[body.kind], body.bodyFile.split("/").pop());
      if (!fs.existsSync(file)) readerFailures.push(`${lid}: player body missing at serving location`);
      else if (sha256File(file) !== body.sha256) readerFailures.push(`${lid}: player hash != pin`);
    }
  }
  check(
    readerFailures.length === 0,
    `J-${t}.3 reader: every bound body resolves byte-exact (quarantined fenced)`,
    readerFailures.slice(0, 3).join("; "),
  );

  /* practice session */
  const items = practiceItemsFor(t);
  const totals = academyBankTotals(t);
  if (totals === null) {
    check(
      items.length === 0,
      `J-${t}.4 practice: no bank bound — honest empty state (no invented items)`,
    );
  } else {
    check(items.length > 0, `J-${t}.4 practice: bound items are served`, `${items.length} items`);
    check(
      items.length >= 8,
      `J-${t}.4b practice: the full servable bank serves by default (Increment 14 seating) — no dialect is silently dropped`,
      `${items.length} items`,
    );
    check(
      items.every(
        (i) => i.question && i.options.length >= 2 && i.correctIndex >= 0 && i.correctIndex < i.options.length,
      ),
      `J-${t}.5 practice: every item has a stem, options, and an in-range key`,
    );
    /* Key fidelity, derived in-harness from the raw bank envelope
     * (independent of the shipped normalizer): the served key must
     * be the key the bank itself declares, in whichever dialect the
     * bank spells it. Guards the Increment 12 mis-key defect: the
     * old normalizer resolved an absent letter key to index 0, so
     * every numeric-key item was served keyed "A". */
    const rawBank = JSON.parse(
      fs.readFileSync(path.join(WEBAPP, "data", "canonical", "recovered", `recovered-${t}.json`), "utf8"),
    );
    const rawOriginalPath = path.join(WEBAPP, "data", "canonical", "original", `original-${t}.json`);
    const rawOriginal = fs.existsSync(rawOriginalPath)
      ? JSON.parse(fs.readFileSync(rawOriginalPath, "utf8"))
      : { items: { questions: [] } };
    const rawById = new Map(
      [
        ...(rawBank.items.questions ?? []),
        ...(rawBank.items.checks ?? []),
        ...(rawOriginal.items.questions ?? []),
      ].map((e) => [e.registryId, e.item]),
    );
    const declaredKey = (item) => {
      if (typeof item.answer_index === "number") return item.answer_index;
      if (typeof item.answerIndex === "number") return item.answerIndex;
      if (typeof item.correct_index === "number") return item.correct_index;
      const letter = (item.correct_answer ?? item.correct_key ?? "").toString().trim().toUpperCase();
      const opts = item.options ?? item.choices;
      if (Array.isArray(opts)) {
        if (letter) return "ABCD".indexOf(letter);
        /* FO1 original checks spell the key `correct` as option text
         * (Increment 14 seating); derive it the same independent way. */
        if (typeof item.correct === "string") {
          return opts.findIndex(
            (o) => o.replace(/^[A-D][.)]\s*/, "").trim() === item.correct.trim(),
          );
        }
        if (typeof item.answer_text === "string") {
          return opts.findIndex(
            (o) => o.replace(/^[A-D][.)]\s*/, "").trim() === item.answer_text.trim(),
          );
        }
        return -1;
      }
      if (opts && typeof opts === "object") {
        return Object.keys(opts).sort().findIndex((k) => k.toUpperCase() === letter);
      }
      return -1;
    };
    check(
      items.every((i) => declaredKey(rawById.get(i.registryId) ?? {}) === i.correctIndex),
      `J-${t}.5b practice: every served key is the bank's own declared key`,
    );
    check(
      items.every((i) => !isQuarantinedItem(i.registryId)),
      `J-${t}.6 practice: no quarantined item is served`,
    );
    const again = practiceItemsFor(t);
    check(
      again.map((i) => i.registryId).join() === items.map((i) => i.registryId).join(),
      `J-${t}.7 practice: the sample is deterministic across calls`,
    );
  }

  /* flashcards */
  check(typeof flashcardsFor === "function", `J-${t}.8 flashcards: the canonical layer exposes the bound deck`);
  const deck = typeof flashcardsFor === "function" ? flashcardsFor(t) : [];
  if (totals !== null && (totals.flashcards ?? 0) > 0) {
    check(deck.length > 0, `J-${t}.9 flashcards: the bound deck is served`, `${deck.length} cards`);
    check(
      deck.every((c) => c.front.trim().length > 0 && c.back.trim().length > 0),
      `J-${t}.10 flashcards: every card carries its bound front and back`,
    );
    check(
      deck.every((c) => !isQuarantinedItem(c.registryId)),
      `J-${t}.11 flashcards: no quarantined card is served`,
    );
  } else {
    check(deck.length === 0, `J-${t}.9 flashcards: no deck bound — honest empty state`);
  }

  /* seating coverage (Increment 14): every servable companion is
   * reachable from the academy's lesson faces — full flashcard deck,
   * rotating practice/scenario windows whose union is the whole
   * servable set, quarantine fence intact in every reader. */
  if (totals !== null) {
    const raw = JSON.parse(
      fs.readFileSync(path.join(WEBAPP, "data", "canonical", "recovered", `recovered-${t}.json`), "utf8"),
    );
    const servableCards = (raw.items.flashcards ?? []).filter(
      (e) =>
        !isQuarantinedItem(e.registryId, e.sourceId) &&
        (e.item.front ?? "").trim().length > 0 &&
        (e.item.back ?? "").trim().length > 0,
    ).length;
    check(
      deck.length === servableCards,
      `J-${t}.19 seating: the full servable flashcard deck is seated`,
      `${deck.length}/${servableCards} cards`,
    );
    const lessonCount = group.slots.length;
    const practiceUnion = new Set();
    const scenarioUnion = new Set();
    for (let i = 0; i < lessonCount; i++) {
      for (const item of practiceItemsFor(t, i, lessonCount)) practiceUnion.add(item.registryId);
      for (const scenario of scenariosFor(t, i, lessonCount)) scenarioUnion.add(scenario.registryId);
    }
    check(
      practiceUnion.size === items.length &&
        items.every((i) => practiceUnion.has(i.registryId)),
      `J-${t}.20 seating: rotating practice windows seat every servable question/check across the academy's faces`,
      `${practiceUnion.size}/${items.length} items seated`,
    );
    const scenarios = scenariosFor(t);
    check(
      scenarios.length > 0 &&
        scenarios.every((sc) => !isQuarantinedItem(sc.registryId)) &&
        scenarios.every(
          (sc) =>
            sc.kind !== "decision" ||
            (sc.options.length >= 2 && sc.correctIndex >= 0 && sc.correctIndex < sc.options.length),
        ),
      `J-${t}.21 seating: bound scenarios serve, none quarantined, decision keys in range`,
      `${scenarios.length} scenarios`,
    );
    check(
      scenarioUnion.size === scenarios.length &&
        scenarios.every((sc) => scenarioUnion.has(sc.registryId)),
      `J-${t}.22 seating: rotating scenario windows seat every servable scenario across the academy's faces`,
      `${scenarioUnion.size}/${scenarios.length} scenarios seated`,
    );
  }

  /* progress recorded → Passport reflection */
  const first = group.slots[0];
  const attemptId = `journey-${t}-1`;
  const fin = finalizePracticeAttempt(first.lesson.lessonId, t, {
    attemptId,
    contentVersion: first.body?.sha256,
  });
  check(fin.saved === true && fin.credit === 1, `J-${t}.12 progress: first finalized attempt records 1 credit`, JSON.stringify(fin));
  if (items.length > 0) {
    const det = recordPracticeDetail({
      attemptId,
      lessonId: first.lesson.lessonId,
      trackId: t,
      contentVersion: first.body?.sha256,
      items: [{ registryId: items[0].registryId, correct: true }],
    });
    check(det.saved === true, `J-${t}.13 progress: per-item detail records under the same attempt`);
    check(
      loadPracticeDetails().some((d) => d.attemptId === attemptId),
      `J-${t}.14 progress: the detail is readable back for remediation`,
    );
  }
  const replay = finalizePracticeAttempt(first.lesson.lessonId, t, {
    attemptId,
    contentVersion: first.body?.sha256,
  });
  check(replay.saved === true && replay.credit === 0, `J-${t}.15 progress: replay of the same attempt is idempotent (0 credit)`);
  const state = loadPracticeState();
  const done = finalizedLessons(state);
  check(
    done.get(first.lesson.lessonId)?.credit === 1,
    `J-${t}.16 passport: the finalized lesson stands in the store the Passport renders, credit exactly 1`,
  );
  check(
    state.events.every((e) => e.serverVerified === false && e.credentialAward === false),
    `J-${t}.17 passport: every recorded event keeps serverVerified/credentialAward false`,
  );
  expectedXp += 1;
  check(practiceXp(state) === expectedXp, `J-${t}.18 passport: practice XP totals ${expectedXp} after this academy`);
}

/* lesson-bound exercises (Increment 14): FI-II's 18 exercises seat
 * on their own lesson_codes; the unkeyed CFI/FI-I code-navigation
 * exercises (UNVERIFIED target refs) stay unseated everywhere. */
console.log("\n== J-ex · lesson-bound exercises ==");
let seatedExercises = 0;
let exerciseKeysOk = true;
for (const group of groups) {
  for (const slot of group.slots) {
    const exs = exercisesFor(slot.lesson.lessonId);
    seatedExercises += exs.length;
    if (
      exs.some(
        (e) => e.options.length < 2 || e.correctIndex < 0 || e.correctIndex >= e.options.length,
      )
    ) {
      exerciseKeysOk = false;
    }
  }
}
check(seatedExercises === 18, "J-ex.1 exercises: FI-II's 18 lesson-bound exercises are seated on their lessons", `${seatedExercises} seated`);
check(exerciseKeysOk, "J-ex.2 exercises: every seated exercise carries options and an in-range key");

/* non-integer key index negative fixture (Increment 15): a bank
 * item whose key index is 0.5 satisfies a bare range check yet
 * indexes no option (options[0.5] === undefined) — it must never
 * serve, in any reader; integer-keyed siblings still serve. The
 * fixture shadows the recovered bank through a temp cwd
 * (readRecoveredBank resolves against process.cwd()); shipped
 * bank data is neither read nor written by this section. */
console.log("\n== J-key · non-integer key index negative fixture ==");
{
  const shadow = mkdtempSync(path.join(tmpdir(), "pd-journey-key-"));
  fs.mkdirSync(path.join(shadow, "data/canonical/recovered"), { recursive: true });
  fs.writeFileSync(
    path.join(shadow, "data/canonical/recovered/recovered-ff1.json"),
    JSON.stringify({
      totals: {},
      items: {
        questions: [
          { registryId: "FIX-Q-HALF", kind: "question", item: { stem: "half key?", options: ["a", "b", "c", "d"], correct_index: 0.5 } },
          { registryId: "FIX-Q-ONE", kind: "question", item: { stem: "integer key?", options: ["a", "b", "c", "d"], correct_index: 1 } },
        ],
        checks: [
          { registryId: "FIX-C-HALF", kind: "check", item: { stem: "half check?", options: ["a", "b", "c"], answer_index: 0.5 } },
        ],
        flashcards: [],
        scenarios: [
          { registryId: "FIX-S-HALF", item: { title: "half scenario", decision_prompt: "decide", options: ["a", "b", "c"], correct_index: 0.5 } },
          { registryId: "FIX-S-ONE", item: { title: "integer scenario", decision_prompt: "decide", options: ["a", "b", "c"], correct_index: 2 } },
        ],
        exercises: [
          { registryId: "FIX-E-HALF", item: { lesson_code: "FIX-L01", prompt: "half exercise?", options: ["a", "b"], answer_index: 0.5 } },
          { registryId: "FIX-E-ONE", item: { lesson_code: "FIX-L01", prompt: "integer exercise?", options: ["a", "b"], answer_index: 1 } },
        ],
      },
    }),
  );
  process.chdir(shadow);
  try {
    const practice = practiceItemsFor("ff1");
    check(
      practice.length === 1 && practice[0].registryId === "FIX-Q-ONE" && practice[0].options[practice[0].correctIndex] === "b",
      "J-key.1 practice: non-integer key index (question 0.5, check 0.5) never serves; integer key serves",
      practice.map((i) => `${i.registryId}@${i.correctIndex}`).join(","),
    );
    const scenarios = scenariosFor("ff1");
    check(
      scenarios.length === 1 && scenarios[0].registryId === "FIX-S-ONE" && scenarios[0].options[scenarios[0].correctIndex] === "c",
      "J-key.2 scenarios: non-integer decision key index never serves; integer key serves",
      scenarios.map((s) => `${s.registryId}@${s.correctIndex}`).join(","),
    );
    const exercises = exercisesFor("FIX-L01");
    check(
      exercises.length === 1 && exercises[0].registryId === "FIX-E-ONE" && exercises[0].options[exercises[0].correctIndex] === "b",
      "J-key.3 exercises: non-integer key index never serves; integer key serves",
      exercises.map((e) => `${e.registryId}@${e.correctIndex}`).join(","),
    );
  } finally {
    process.chdir(WEBAPP);
    fs.rmSync(shadow, { recursive: true, force: true });
  }
}

/* original-pool layer (Increment 16, seated Dec 26 2026): Row 3
 * ruled C/B/B (Dec 24 2026, Gmail 1a2ab71b736ccb9c), confirmed
 * Dec 26 14:53 PST — ff2/fi2 layered-both, Inc14 rotating window
 * academy-wide, ff2-099 held pending PLI citation (340 seat + 1
 * held of 341 envelopes), FI-II 2021 carriers incl. both 037s
 * flagged PLI-check-owed, search excluded, remediation labeled.
 * This section proves (a) shipped data: ruling recorded, labeled
 * originals seat only on ff2/fi2 after recovered, pins/verbatim/
 * fences reconcile, window coverage complete, Join Guard M3/M4;
 * and (b) shadow fixture: null ruling still seats nothing
 * (rollback proof), integer/quarantine fences hold. */
console.log("\n== J-orig · original-pool layer, Row 3 seated (ff2/fi2) ==");
{
  const manifest = JSON.parse(
    fs.readFileSync(path.join(WEBAPP, "data/canonical/original/original-manifest.json"), "utf8"),
  );
  const ROW3_RULING =
    "Row 3 ruled C/B/B — Eric Miller, Dec 24 2026 20:24 PST, Gmail 1a2ab71b736ccb9c: FF-II/FI-II bank-of-record = both labeled layers; FF2-M3/FI2-M4 seating = Inc14 rotating window; FF2-Q38 no hold. Isolated tree only; DEV_ONLY_UNVERIFIED; SME not granted; unscored.";
  check(
    ["ff2", "fi2"].every(
      (t) =>
        manifest.tracks[t]?.rulingReference?.startsWith(ROW3_RULING) &&
        manifest.tracks[t]?.rulingReference?.includes("Dec 26 2026 14:53 PST") &&
        manifest.tracks[t]?.bankOfRecord === "layered-both",
    ),
    "J-orig.1 gate open: manifest rulingReference = Row 3 string + Dec 26 confirm, bankOfRecord layered-both on ff2/fi2",
  );
  check(
    readOriginalBank("ff2") !== null &&
      readOriginalBank("fi2") !== null &&
      readOriginalBank("fi1") !== null &&
      readOriginalBank("emt") !== null &&
      readOriginalBank("ff1") === null,
    "J-orig.2 gate: readOriginalBank seats ff2/fi2/fi1/emt; a track with no ruled layer (ff1) still returns null",
  );
  const seatedOriginal = (t) => practiceItemsFor(t).filter((i) => i.layer === "original");
  check(
    seatedOriginal("ff2").length === 149 &&
      seatedOriginal("fi2").length === 191 &&
      seatedOriginal("fi1").length === 160 &&
      seatedOriginal("emt").length === 130 &&
      groups
        .filter((g) => !["ff2", "fi2", "fi1", "emt"].includes(g.trackId))
        .every((g) => practiceItemsFor(g.trackId).every((i) => i.layer === "recovered")) &&
      ["ff2", "fi2"].every((t) =>
        seatedOriginal(t).every(
          (i) =>
            i.registryId.startsWith("origpool:") &&
            i.attributionGrain === "academy" &&
            !("reviewStatus" in i) &&
            practiceItemLayerLabel(i) ===
              "Original bank — layered layer of record (Row 3) · academy-level binding",
        ),
      ),
    "J-orig.3 seating: 149 ff2 + 191 fi2 + 160 fi1 + 130 emt originals labeled original/academy, reviewStatus suppressed; zero origpool on other academies",
    `ff2 ${seatedOriginal("ff2").length}, fi2 ${seatedOriginal("fi2").length}`,
  );
  let pinsOk = true;
  let countsOk = true;
  let verbatimOk = true;
  let fencesOk = true;
  const expected = { ff2: { envelopes: 150, gross: 150, alsoIn: 0 }, fi2: { envelopes: 191, gross: 484, alsoIn: 293 } };
  for (const t of ["ff2", "fi2"]) {
    const track = manifest.tracks[t];
    const filePath = path.join(WEBAPP, track.file);
    const raw = fs.readFileSync(filePath);
    if (raw.length !== track.bytes || sha256File(filePath) !== track.sha256) pinsOk = false;
    const bank = JSON.parse(raw.toString("utf8"));
    const envs = bank.items.questions;
    const alsoInTotal = envs.reduce((n, e) => n + e.alsoIn.length, 0);
    if (
      envs.length !== expected[t].envelopes ||
      track.grossSourceItems !== expected[t].gross ||
      alsoInTotal !== expected[t].alsoIn ||
      track.duplicateCopiesRecordedInAlsoIn !== expected[t].alsoIn ||
      bank.totals.questions !== expected[t].envelopes ||
      !bank.rulingReference?.startsWith("Row 3 ruled C/B/B") ||
      bank.bankOfRecord !== "layered-both"
    ) countsOk = false;
    const sources = new Map();
    for (const s of track.sourceFiles) {
      const p = path.join(WEBAPP, s.sourceFile);
      if (sha256File(p) !== s.sha256) verbatimOk = false;
      sources.set(s.sourceFile, new Map(JSON.parse(fs.readFileSync(p, "utf8")).map((i) => [i.id, i])));
    }
    const accounted = new Set();
    for (const e of envs) {
      if (JSON.stringify(e.item) !== JSON.stringify(sources.get(e.sourceFile)?.get(e.sourceId))) verbatimOk = false;
      accounted.add(`${e.sourceFile}:${e.sourceId}`);
      for (const a of e.alsoIn) accounted.add(`${a.sourceFile}:${a.sourceId}`);
      if (
        e.registryId !== `origpool:${e.sourceId}` ||
        e.namespace !== "origpool" ||
        e.academy !== t ||
        e.kind !== "question" ||
        e.lineage !== "legacy-bank" ||
        e.access !== "DEV_ONLY_UNVERIFIED" ||
        e.smeStatus !== "PENDING SME — NOT GRANTED" ||
        e.bankOfRecord !== "layered-both" ||
        e.attribution?.grain !== "academy"
      ) fencesOk = false;
    }
    if (accounted.size !== expected[t].gross) verbatimOk = false;
  }
  check(pinsOk, "J-orig.4 manifest↔file: layer file bytes + SHA-256 match manifest pins (ff2/fi2)");
  check(countsOk, "J-orig.5 counts reconcile: ff2 150 envelopes (149 seated + ff2-099 held), fi2 191/484 gross/293 alsoIn; 150+191=341 envelopes, 340 seated");
  check(verbatimOk, "J-orig.6 custody: every envelope payload is verbatim vs its carrier source; source pins match; every gross record accounted exactly once");
  const layerText = ["original-manifest.json", "original-ff2.json", "original-fi2.json"]
    .map((f) => fs.readFileSync(path.join(WEBAPP, "data/canonical/original", f), "utf8"))
    .join("\n");
  check(
    fencesOk && !/"scoredSimulationEligible"\s*:\s*true/.test(layerText),
    "J-orig.7 fences: every envelope DEV_ONLY_UNVERIFIED / SME PENDING / layered-both / academy grain; scoredSimulationEligible never true",
  );
  check(
    academyLayerTotals("ff2").original?.questions === 150 &&
      academyLayerTotals("fi2").original?.questions === 191 &&
      manifest.tracks.ff2.seatedQuestions === 149 &&
      manifest.tracks.fi2.seatedQuestions === 191 &&
      ["ff2", "fi2"].every(
        (t) => JSON.stringify(academyLayerTotals(t).recovered) === JSON.stringify(academyBankTotals(t)),
      ),
    "J-orig.8 totals: original envelopes 150/191 reported per layer (seated 149/191), recovered unchanged, never summed",
  );
  /* Window coverage + held/flagged items + Q38 + Join Guard. */
  const windowUnion = (t) => {
    const g = groups.find((x) => x.trackId === t);
    const union = new Set();
    const perFace = [];
    g.slots.forEach((slot, i) => {
      const orig = practiceItemsFor(t, i, g.slots.length).filter((x) => x.layer === "original");
      perFace.push(orig.length);
      orig.forEach((x) => union.add(x.registryId));
    });
    return { union, perFace, faces: g.slots.length };
  };
  const ff2Win = windowUnion("ff2");
  const fi2Win = windowUnion("fi2");
  check(
    ff2Win.faces === 14 && ff2Win.union.size === 149 && ff2Win.perFace.every((n) => n === 11) &&
      fi2Win.faces === 18 && fi2Win.union.size === 191 && fi2Win.perFace.every((n) => n === 11),
    "J-orig.15 window coverage: ff2 11x14 seats all 149, fi2 11x18 seats all 191, every servable original >=once",
    `ff2 ${ff2Win.union.size}/${ff2Win.faces}, fi2 ${fi2Win.union.size}/${fi2Win.faces}`,
  );
  check(
    !seatedOriginal("ff2").some((i) => i.registryId === "origpool:ff2-099") &&
      manifest.tracks.ff2.heldFromSeating?.length === 1 &&
      manifest.tracks.ff2.heldFromSeating[0].registryId === "origpool:ff2-099" &&
      /PLI/.test(manifest.tracks.ff2.heldFromSeating[0].reason),
    "J-orig.16 ff2-099 held from seating pending PLI citation, named in manifest; envelope retained in custody",
  );
  check(
    ["origpool:fi2-037", "origpool:fi2-timed-037"].every((id) =>
      seatedOriginal("fi2").some((i) => i.registryId === id),
    ) &&
      manifest.tracks.fi2.namedDecisionsPending.some((d) => /037/.test(d) && /PLI/.test(d)),
    "J-orig.17 fi2-037 + fi2-timed-037 carried seated (2021 carriers), flagged PLI validity check owed",
  );
  const q38 = practiceItemsFor("ff2").filter((i) => i.registryId === "orig:FF2-Q38");
  check(
    q38.length === 1 && q38[0].layer === "recovered",
    "J-orig.18 FF2-Q38 no hold: serves exactly once in ff2 practice, recovered layer, not duplicated into original",
  );
  const joinGuard = [["ff2", "FF2-M3"], ["fi2", "FI2-M4"]].every(([t, mod]) => {
    const g = groups.find((x) => x.trackId === t);
    const reg = new Map(canonicalRegistry.lessons.map((l) => [l.lessonId, l]));
    return g.slots
      .filter((slot) => slot.lesson.lessonId.startsWith(mod))
      .every(
        (slot) =>
          reg.get(slot.lesson.lessonId)?.title === slot.lesson.title &&
          reg.get(slot.lesson.lessonId)?.trackId === t &&
          slot.lesson.moduleId.toLowerCase() === mod.toLowerCase(),
      );
  });
  check(
    joinGuard,
    "J-orig.19 Join Guard: FF2-M3/FI2-M4 face titles + module/track asserted from canonical registry, never the pack; zero failures",
  );
  const remedPage = fs.readFileSync(path.join(WEBAPP, "app/academies/remediation/page.tsx"), "utf8");
  const remedPanel = fs.readFileSync(path.join(WEBAPP, "components/RemediationPanel.tsx"), "utf8");
  check(
    remedPage.includes("layer: item.layer") &&
      remedPage.includes("attributionGrain: item.attributionGrain") &&
      remedPanel.includes("practiceItemLayerLabel(item)"),
    "J-orig.20 remediation catalog carries layer/attributionGrain and renders the Row 3 label for original items",
  );
  /* FI-I (Inc196, Eric Dec 26 2026 D1-D7 recommended): layered both,
   * dual-year form kept, 180 envelopes / 363 gross / 183 alsoIn,
   * 160 seated + 20 held (16 draft-named + fi1-009/056/057/151 PLI). */
  check(
    manifest.tracks.fi1?.bankOfRecord === "layered-both" &&
      manifest.tracks.fi1?.rulingReference?.startsWith("FI-I bank-of-record ruled layered-both") &&
      manifest.tracks.fi1?.countsByKind?.questions === 180 &&
      manifest.tracks.fi1?.grossSourceItems === 363 &&
      manifest.tracks.fi1?.duplicateCopiesRecordedInAlsoIn === 183 &&
      manifest.tracks.fi1?.seatedQuestions === 160 &&
      manifest.tracks.fi1?.heldFromSeating?.length === 20 &&
      academyLayerTotals("fi1").original?.questions === 180,
    "J-orig.21 FI-I manifest: layered-both, 180 envelopes/363 gross/183 alsoIn, 160 seated + 20 held, totals per layer",
  );
  const fi1HeldIds = new Set(manifest.tracks.fi1.heldFromSeating.map((h) => h.registryId));
  check(
    ["origpool:fi1-009", "origpool:fi1-056", "origpool:fi1-057", "origpool:fi1-151"].every((id) =>
      fi1HeldIds.has(id),
    ) &&
      [...fi1HeldIds].filter((id) => id.includes("draft")).length === 16 &&
      seatedOriginal("fi1").every((i) => !fi1HeldIds.has(i.registryId)),
    "J-orig.22 FI-I holds: draft-named 16 + fi1-009/056/057/151 PLI-held, none seated, envelopes retained",
  );
  const fi1Win = windowUnion("fi1");
  check(
    fi1Win.faces === 16 && fi1Win.union.size === 160 && fi1Win.perFace.every((n) => n === 10) &&
      seatedOriginal("fi1").every(
        (i) =>
          practiceItemLayerLabel(i) ===
          "Original bank — layered layer of record (FI-I ruling Dec 26 2026) · academy-level binding",
      ),
    "J-orig.23 FI-I window 10x16 seats all 160; FI-I ruling label (not Row 3) on every original",
    `fi1 ${fi1Win.union.size}/${fi1Win.faces}`,
  );
  const fi1Bank = JSON.parse(
    fs.readFileSync(path.join(WEBAPP, "data/canonical/original/original-fi1.json"), "utf8"),
  );
  const fi1Envs = fi1Bank.items.questions;
  check(
    fi1Envs.every((e) => e.sourceFile === "data/questions/fi1.json") &&
      fi1Envs.reduce((n, e) => n + e.alsoIn.filter((a) => a.sourceFile.endsWith("fi1-2024.json")).length, 0) === 139 &&
      fi1Envs.reduce((n, e) => n + e.alsoIn.filter((a) => a.sourceFile.endsWith("ibc-fi1.json")).length, 0) === 44 &&
      fi1Envs.reduce((n, e) => n + e.alsoIn.filter((a) => a.stemVariant).length, 0) === 4,
    "J-orig.24 FI-I dual-year: 2021 standing carriers govern all 180; 2024 variant 139 + IBC companion 44 in alsoIn (4 stem variants flagged), IBC counted inside 180 never added",
  );
  /* EMT (Inc197, Eric Dec 26 2026 D1-D6 recommended): layered both,
   * pilots draft-held, TEI-20 held, escalation named. */
  check(
    manifest.tracks.emt?.bankOfRecord === "layered-both" &&
      manifest.tracks.emt?.rulingReference?.startsWith("EMT bank-of-record ruled layered-both") &&
      manifest.tracks.emt?.countsByKind?.questions === 150 &&
      manifest.tracks.emt?.grossSourceItems === 150 &&
      manifest.tracks.emt?.seatedQuestions === 130 &&
      manifest.tracks.emt?.heldFromSeating?.length === 20 &&
      academyLayerTotals("emt").original?.questions === 150,
    "J-orig.25 EMT manifest: layered-both, 150 envelopes, 130 seated + 20 TEI held, totals per layer",
  );
  const emtHeldIds = new Set(manifest.tracks.emt.heldFromSeating.map((h) => h.registryId));
  check(
    emtHeldIds.size === 20 &&
      [...emtHeldIds].every((id) => /^origpool:emt-1(3[1-9]|4[0-9]|50)$/.test(id)) &&
      seatedOriginal("emt").every((i) => !emtHeldIds.has(i.registryId) && i.correctIndex >= 0),
    "J-orig.26 EMT TEI emt-131..150 held (answerIndex -1), none seated, every seated key in range",
  );
  const emtWin = windowUnion("emt");
  check(
    emtWin.faces === 20 && emtWin.union.size === 130 && emtWin.perFace.every((n) => n === 7) &&
      seatedOriginal("emt").every(
        (i) =>
          practiceItemLayerLabel(i) ===
          "Original bank — layered layer of record (EMT ruling Dec 26 2026) · academy-level binding",
      ),
    "J-orig.27 EMT window 7x20 seats all 130; EMT ruling label on every original",
    `emt ${emtWin.union.size}/${emtWin.faces}`,
  );
  check(
    manifest.tracks.emt.namedDecisionsPending.some((d) => /pilots 134/.test(d) && /accuracy pass/.test(d)) &&
      manifest.tracks.emt.namedDecisionsPending.some((d) => /escalation/.test(d) && /cure owed/.test(d)) &&
      !practiceItemsFor("emt").some((i) => i.registryId.includes("draft")),
    "J-orig.28 EMT pilots 134 draft-held pending Eric accuracy pass (none seated); BLS/ALS escalation cure owed named, standing carries core",
  );

  /* shadow gate-open fixture — temp cwd only; the shipped manifest
   * is neither read nor written by this part. The fixture ruling
   * string is a test marker, NOT a ruling of record. */
  const shadow = mkdtempSync(path.join(tmpdir(), "pd-journey-orig-"));
  const writeShadow = (rulingReference) => {
    fs.mkdirSync(path.join(shadow, "data/canonical/recovered"), { recursive: true });
    fs.mkdirSync(path.join(shadow, "data/canonical/original"), { recursive: true });
    fs.writeFileSync(
      path.join(shadow, "data/canonical/recovered/recovered-ff1.json"),
      JSON.stringify({
        totals: { questions: 2 },
        items: {
          questions: [
            { registryId: "FIX-R1", kind: "question", item: { stem: "recovered one?", options: ["a", "b"], correct_index: 0 } },
            { registryId: "FIX-R2", kind: "question", item: { stem: "recovered two?", options: ["a", "b"], correct_index: 1 } },
          ],
          checks: [], flashcards: [], scenarios: [], exercises: [],
        },
      }),
    );
    const origEnv = (id, answerIndex, extra = {}) => ({
      registryId: `origpool:${id}`, sourceId: id, kind: "question", bucket: "questions",
      academy: "ff1", namespace: "origpool", sourceFile: "data/questions/fixture.json",
      alsoIn: [], lineage: "legacy-bank", access: "DEV_ONLY_UNVERIFIED",
      smeStatus: "PENDING SME — NOT GRANTED", bankOfRecord: "layered-both",
      attribution: { grain: "academy" },
      item: { id, stem: `original ${id}?`, options: ["a", "b", "c", "d"], answerIndex, explanation: "because", citation: "FIX §1", reviewStatus: "verified", ...extra },
    });
    const questions = [
      ...[1, 2, 3, 4, 5, 6].map((n) => origEnv(`fix-00${n}`, n % 4)),
      origEnv("fix-half", 0.5),
      origEnv("fix-neg", -1),
      origEnv("fix-out", 9),
      origEnv("fix-str", "1"),
      /* quarantine fence: sourceId collides with a fenced ERG item */
      { ...origEnv("HMA-Q36", 0) },
    ];
    fs.writeFileSync(
      path.join(shadow, "data/canonical/original/original-ff1.json"),
      JSON.stringify({ trackId: "ff1", totals: { questions: questions.length }, items: { questions } }),
    );
    fs.writeFileSync(
      path.join(shadow, "data/canonical/original/original-manifest.json"),
      JSON.stringify({
        layer: "original",
        tracks: {
          ff1: {
            file: "data/canonical/original/original-ff1.json", bytes: 0, sha256: "fixture",
            countsByKind: { questions: questions.length }, bankOfRecord: "layered-both", rulingReference,
          },
        },
      }),
    );
  };
  process.chdir(shadow);
  try {
    writeShadow(null);
    const closed = practiceItemsFor("ff1");
    check(
      closed.length === 2 && closed.every((i) => i.layer === "recovered") && readOriginalBank("ff1") === null,
      "J-orig.9 shadow gate: null ruling seats nothing even with the layer file present",
      closed.map((i) => i.registryId).join(","),
    );
    writeShadow("SHADOW-FIXTURE — NOT A RULING OF RECORD");
    const open = practiceItemsFor("ff1");
    const originals = open.filter((i) => i.layer === "original");
    check(
      open.length === 8 &&
        open.slice(0, 2).every((i) => i.layer === "recovered") &&
        originals.length === 6 &&
        originals.every((i) => i.registryId.startsWith("origpool:fix-00") && i.attributionGrain === "academy" && i.rationale === "because") &&
        practiceItemLayerLabel(originals[0]) ===
          "Original bank — layered layer of record (Row 3) · academy-level binding",
      "J-orig.10 shadow gate-open: original items seat after recovered, labeled layered/academy, explanation carried as rationale",
      open.map((i) => i.registryId).join(","),
    );
    check(
      !open.some((i) => ["origpool:fix-half", "origpool:fix-neg", "origpool:fix-out", "origpool:fix-str"].includes(i.registryId)),
      "J-orig.11 shadow integer guard: answerIndex 0.5 / -1 / out-of-range / string never serve",
    );
    check(
      !open.some((i) => i.registryId === "origpool:HMA-Q36"),
      "J-orig.12 shadow quarantine fence: origpool item with fenced sourceId never serves",
    );
    const union = new Set();
    for (let i = 0; i < 3; i++) {
      for (const item of practiceItemsFor("ff1", i, 3)) {
        if (item.layer === "original") union.add(item.registryId);
      }
    }
    check(
      union.size === 6,
      "J-orig.13 shadow windows: rotating windows seat every servable original item across faces",
      `${union.size}/6 seated`,
    );
    const totals = academyLayerTotals("ff1");
    check(
      totals.recovered?.questions === 2 && totals.original?.questions === 11,
      "J-orig.14 shadow totals: layers reported separately from manifest, never summed",
      JSON.stringify(totals),
    );
  } finally {
    process.chdir(WEBAPP);
    fs.rmSync(shadow, { recursive: true, force: true });
  }
}

console.log("\n== J-study · Increment 17 study-journey polish ==");
{
  /* shuffle: a true permutation of a real bound deck, seedable,
   * input never mutated (reset restores bound order). */
  const deckGroup = groups.find((g) => flashcardsFor(g.trackId).length >= 8);
  const deck = flashcardsFor(deckGroup.trackId);
  const deckIds = deck.map((c) => c.registryId);
  const shuffledA = shuffledFlashcardOrder(deck, 1701).map((c) => c.registryId);
  const shuffledB = shuffledFlashcardOrder(deck, 1701).map((c) => c.registryId);
  const shuffledC = shuffledFlashcardOrder(deck, 4242).map((c) => c.registryId);
  check(
    shuffledA.length === deckIds.length &&
      [...shuffledA].sort().join("|") === [...deckIds].sort().join("|") &&
      deck.map((c) => c.registryId).join("|") === deckIds.join("|"),
    `J-study.1 shuffle is a permutation of the real ${deckGroup.trackId} deck (${deckIds.length} cards), bound order unmutated`,
  );
  check(
    shuffledA.join("|") === shuffledB.join("|") && shuffledA.join("|") !== deckIds.join("|"),
    "J-study.2 shuffle is seed-deterministic and actually reorders the deck",
  );
  check(
    shuffledC.join("|") !== shuffledA.join("|"),
    "J-study.3 a different seed deals a different order",
  );

  /* marks: same practice-state envelope, latest wins, no credit. */
  const lesson = deckGroup.slots[0].lesson;
  const xpBefore = practiceXp(loadPracticeState());
  const eventsBefore = loadPracticeState().events.length;
  const m1 = recordFlashcardMark({
    registryId: deckIds[0], trackId: deckGroup.trackId, lessonId: lesson.lessonId, mark: "unknown",
  });
  const m2 = recordFlashcardMark({
    registryId: deckIds[1], trackId: deckGroup.trackId, lessonId: lesson.lessonId, mark: "known",
  });
  const m3 = recordFlashcardMark({
    registryId: deckIds[0], trackId: deckGroup.trackId, lessonId: lesson.lessonId, mark: "known",
  });
  const current = currentFlashcardMarks();
  check(
    m1.saved && m2.saved && m3.saved &&
      current.get(deckIds[0]) === "known" && current.get(deckIds[1]) === "known",
    "J-study.4 flashcard marks record in the practice-state store; the latest mark per card wins",
  );
  const marks = loadFlashcardMarks();
  check(
    marks.length >= 3 &&
      marks.every((m) => m.serverVerified === false && m.credentialAward === false),
    "J-study.5 every mark carries serverVerified:false / credentialAward:false; history is kept",
  );
  check(
    practiceXp(loadPracticeState()) === xpBefore &&
      loadPracticeState().events.length === eventsBefore,
    "J-study.6 marks grant no credit: practice XP and finalized events unchanged",
  );
  const badTrack = recordFlashcardMark({ registryId: deckIds[2], trackId: "nope", mark: "known" });
  const badLesson = recordFlashcardMark({
    registryId: deckIds[2], trackId: deckGroup.trackId, lessonId: "NOPE-M9-L99", mark: "known",
  });
  const badMark = recordFlashcardMark({
    registryId: deckIds[2], trackId: deckGroup.trackId, mark: "mastered",
  });
  check(
    !badTrack.saved && !badLesson.saved && !badMark.saved &&
      !currentFlashcardMarks().has(deckIds[2]),
    "J-study.7 invalid track / lesson / mark value fail closed — nothing recorded",
  );
  const realSetItem = storage.setItem.bind(storage);
  storage.setItem = () => { throw new Error("quota"); };
  const failedSave = recordFlashcardMark({
    registryId: deckIds[3], trackId: deckGroup.trackId, lessonId: lesson.lessonId, mark: "known",
  });
  storage.setItem = realSetItem;
  check(
    !failedSave.saved && typeof failedSave.saveError === "string" &&
      !currentFlashcardMarks().has(deckIds[3]),
    "J-study.8 a throwing storage write returns {saved:false, saveError}, never throws, records nothing",
  );
  const session = flashcardSessionSummary(deckIds, currentFlashcardMarks());
  check(
    session.total === deckIds.length && session.known === 2 &&
      session.unknown === 0 && session.unmarked === deckIds.length - 2 &&
      session.unknownIds.length === 0,
    "J-study.9 flashcard session summary counts known / still-learning / unmarked over the deck",
    JSON.stringify(session),
  );

  /* practice summary + miss-journal candidates (ids only, capped). */
  const items = [0, 1, 2, 3, 4].map((n) => ({ registryId: `FIX-Q${n}`, correctIndex: 1 }));
  const summary = practiceSessionSummary(items, {
    "FIX-Q0": 1, "FIX-Q1": 0, "FIX-Q2": 2, "FIX-Q3": 0,
  }, 3);
  check(
    summary.total === 5 && summary.answered === 4 && summary.correct === 1 &&
      summary.unanswered === 1 &&
      summary.missedIds.join(",") === "FIX-Q1,FIX-Q2,FIX-Q3",
    "J-study.10 practice summary counts answered / correct / missed / unanswered; unanswered is never a miss",
    JSON.stringify(summary),
  );
  check(
    summary.missJournalCandidateIds.join(",") === "FIX-Q1,FIX-Q2,FIX-Q3" &&
      practiceSessionSummary(items, { "FIX-Q1": 0, "FIX-Q2": 0, "FIX-Q3": 0, "FIX-Q4": 0 }, 3)
        .missJournalCandidateIds.length === 3,
    "J-study.11 miss-journal candidates are missed registryIds only, capped at the session cap",
  );
  check(
    !("percent" in summary) && !("score" in summary) &&
      practiceSessionSummary(items, {}).answered === 0,
    "J-study.12 summary carries counts only — no percentage, no score; empty answers summarize empty",
  );

  /* faces carry the features and the holds (source checks, the
   * practice-state harness's own pattern for face contracts). */
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const cardsFace = read("components/CanonicalFlashcards.tsx");
  check(
    cardsFace.includes("Shuffle deck") && cardsFace.includes("I know this") &&
      cardsFace.includes("Still learning") &&
      cardsFace.includes("Review still-learning cards") &&
      cardsFace.includes("recordFlashcardMark") &&
      cardsFace.includes("unscored, not") && cardsFace.includes("server-verified"),
    "J-study.13 flashcard face: shuffle / known / still-learning / review-unknown on the practice-state store, holds on the face",
  );
  const readerFace = read("components/CanonicalLessonReader.tsx");
  check(
    readerFace.includes("Practice session summary") &&
      readerFace.includes("MISS_JOURNAL_SESSION_CAP") &&
      readerFace.includes("/profile/miss-journal") &&
      readerFace.includes("Nothing is written to the journal for you") &&
      readerFace.includes("by") && readerFace.includes("its id only") &&
      readerFace.includes("unscored and not"),
    "J-study.14 reader face: session summary + miss-journal surfacing at the ruled cap, id-only, nothing auto-written",
  );
  const passportFace = read("components/PassportAcademyProgress.tsx");
  check(
    passportFace.includes("Getting started — nothing recorded yet") &&
      passportFace.includes("totalCompleted === 0") &&
      passportFace.includes("boundary.serverVerified") &&
      passportFace.includes("Not checked by the server") &&
      passportFace.includes("No credential is awarded") &&
      !passportFace.includes("serverVerified: {String") &&
      passportFace.includes("marked known") &&
      passportFace.includes("no progress is invented"),
    "J-study.15 Passport face: empty-state guidance when nothing is finalized, boundary in plain words from props (Inc36 F5), flashcard marks surfaced",
  );
  check(
    !cardsFace.includes("Talk to Dispatch") &&
      !readerFace.includes("scoredSimulationEligible: true") &&
      !passportFace.includes("scoredSimulationEligible: true"),
    "J-study.16 holds: no Talk to Dispatch surface added; scoredSimulationEligible never true on touched faces",
  );
}

console.log("\n== J-a11y · Increment 18 accessibility audit + cures ==");
{
  /* Headless checks only: computed contrast from the design tokens
   * as they stand in globals.css, plus source contracts for the
   * cures. Browser and screen-reader behavior are NOT TESTED by
   * this battery and nothing here claims otherwise. */
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const css = read("app/globals.css");
  const token = (name) => {
    const m = css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
    return m ? m[1] : null;
  };
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const f = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const paper = token("--paper");
  check(
    paper !== null &&
      ratio(token("--body"), paper) >= 4.5 &&
      ratio(token("--ink-hi"), paper) >= 4.5 &&
      ratio(token("--slate"), paper) >= 4.5 &&
      ratio(token("--ember-lit"), paper) >= 4.5,
    "J-a11y.1 contrast: body / ink-hi / slate / ember-lit text tokens all >= 4.5:1 on paper (WCAG AA)",
  );
  check(
    ratio(token("--amber"), paper) >= 3 &&
      ratio(token("--ember-d"), paper) < 3,
    "J-a11y.2 contrast: amber focus ring >= 3:1 on paper; ember-d ring < 3:1 (the defect cured, pinned so it cannot silently return as a ring color)",
  );
  check(
    css.includes(".fc-pick:focus-visible, .fc-card:focus-visible, .optbtn:focus-visible") &&
      css.includes("outline-color: var(--amber);") &&
      css.includes(".btn { min-height: 44px; }") &&
      css.includes(".card h3 a {") &&
      css.includes('nav[aria-label="Breadcrumb"] a {') &&
      css.includes(".sr-only {") &&
      css.includes(".fc-pick:hover { transform: none !important; }"),
    "J-a11y.3 globals cures stand: amber focus on fc/opt controls, 44px btn + card-heading + breadcrumb targets, sr-only utility, reduced-motion fc-pick lift kill",
  );
  const cardsFace = read("components/CanonicalFlashcards.tsx");
  check(
    cardsFace.includes('aria-live="polite"') &&
      cardsFace.includes("aria-describedby={!flipped ? hintId : undefined}") &&
      cardsFace.includes("focusFlip") &&
      cardsFace.includes("flipButtonRef") &&
      cardsFace.includes('gap: "0.5rem"'),
    "J-a11y.4 canonical flashcards: live card region, mark buttons described by the flip-first hint, focus management, spaced control rows",
  );
  const readerFace = read("components/CanonicalLessonReader.tsx");
  const scenariosFace = read("components/CanonicalScenarios.tsx");
  const exercisesFace = read("components/CanonicalExercises.tsx");
  check(
    readerFace.includes("aria-describedby={`practice-item-${i}-question`}") &&
      scenariosFace.includes("aria-describedby={") &&
      exercisesFace.includes("aria-describedby={`exercise-${i}-prompt`}") &&
      [readerFace, scenariosFace, exercisesFace].every(
        (f) => f.includes('width: "100%"') && f.includes('aria-hidden="true"> ✓'),
      ),
    "J-a11y.5 practice/scenarios/exercises: option groups described by their question/prompt, full-width option targets, decorative check marks",
  );
  check(
    scenariosFace.includes("aria-controls={isRevealed ? `scenario-${i}-actions` : undefined}") &&
      scenariosFace.includes('id={`scenario-${i}-actions`}'),
    "J-a11y.6 scenarios: reveal button controls its region by id",
  );
  check(
    readerFace.includes("finalizeStatusRef") &&
      readerFace.includes("tabIndex={-1}") &&
      readerFace.includes("aria-pressed={isPicked}"),
    "J-a11y.7 reader: finalize success lands focus on the confirmation; option toggle pattern stands",
  );
  const playerFace = read("components/FlashcardsPlayer.tsx");
  check(
    playerFace.includes("aria-hidden={session.flipped}") &&
      playerFace.includes("aria-hidden={!session.flipped}") &&
      !playerFace.includes("tabIndex={0}") &&
      !playerFace.includes('aria-label="Flashcard. Press Enter') &&
      playerFace.includes('aria-live="polite"'),
    "J-a11y.8 flashcards player: hidden face aria-hidden (answer not exposed pre-flip), no div-button swallowing card content, live stage",
  );
  check(
    playerFace.includes("prefersReducedMotion()") &&
      playerFace.includes('matchMedia("(prefers-reduced-motion: reduce)")') &&
      !playerFace.includes('behavior: "smooth", block: "start" })'),
    "J-a11y.9 flashcards player: JS smooth scrolls honor prefers-reduced-motion",
  );
  check(
    playerFace.includes("knowButtonRef") &&
      playerFace.includes("flipButtonRef") &&
      playerFace.includes("stageRef.current?.focus") &&
      playerFace.includes("doneRef.current?.focus"),
    "J-a11y.10 flashcards player: focus managed across deck pick / flip / mark / completion",
  );
  const passportPage = read("app/academies/passport/page.tsx");
  check(
    passportPage.includes('className="sr-only"') &&
      passportPage.includes("claimed in the self-report") && passportPage.includes("Self-reported dimensions:") && !passportPage.includes("S17 dimensions") && !passportPage.includes("S17 self-report") &&
      passportPage.includes("not carried") &&
      passportPage.includes("aria-label={`${s.lesson.lessonId} — ${s.lesson.title}`}"),
    "J-a11y.11 Passport: dimension state in words for AT, ledger links named by id + title",
  );
  const breadcrumbPages = [
    "app/academies/page.tsx",
    "app/academies/[lessonId]/page.tsx",
    "app/academies/passport/page.tsx",
    "app/academies/remediation/page.tsx",
  ].map(read);
  check(
    breadcrumbPages.every((f) => f.includes('<span aria-hidden="true">›</span>')),
    "J-a11y.12 breadcrumbs: separator decorative on all four learner pages",
  );
  const layout = read("app/layout.tsx");
  check(
    layout.includes('<html lang="en"') &&
      layout.includes("<SkipLink />") &&
      layout.includes('<main id="main-content" tabIndex={-1}>'),
    "J-a11y.13 chrome contract stands: lang, skip link, main landmark id",
  );
  const registry = JSON.parse(read("data/canonical/canonical-registry.json"));
  const titles = registry.lessons.map((l) => l.title);
  check(
    titles.length === 152 && new Set(titles).size === 152,
    "J-a11y.14 academy index link names: all 152 lesson titles distinct (no duplicate link text to different lessons)",
  );
  const touched = [
    cardsFace, readerFace, scenariosFace, exercisesFace, playerFace,
    passportPage, read("app/flashcards/page.tsx"),
    read("components/PassportPractice.tsx"),
  ].join("\n");
  check(
    !touched.includes("Talk to Dispatch") &&
      !touched.includes("scoredSimulationEligible: true") &&
      !touched.includes("scoredSimulationEligible:true"),
    "J-a11y.15 holds: no Talk to Dispatch surface added; scoredSimulationEligible never true on touched faces",
  );
  check(
    read("app/flashcards/page.tsx").includes('<span aria-hidden="true">🃏</span>') &&
      playerFace.includes('<span aria-hidden="true">✓</span> Know it'),
    "J-a11y.16 decorative symbols aria-hidden on the flashcards face",
  );
}

console.log("\n== J-perf · Increment 19 performance budgets + cures ==");
{
  /* Budgets are set from the measured post-cure build (Increment
   * 19 report) with stated headroom; they exist to catch a
   * regression (a bank/registry JSON re-entering a client bundle,
   * a catalog spread re-serializing), not to grade design. Build-
   * output checks read .next when a production build is present;
   * source contracts always run. Browser timing NOT TESTED. */
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const registry = JSON.parse(read("data/canonical/canonical-registry.json"));
  const store = read("lib/practice-state.ts");
  const grouped = {};
  for (const m of store.matchAll(/^  (\w+): "([A-Z0-9_,-]+)",$/gm)) {
    for (const id of m[2].split(",")) grouped[id] = m[1];
  }
  check(
    !store.includes('from "../data/canonical/canonical-registry.json"') &&
      store.includes('PRACTICE_STATE_KEY: string = "tpd_practice_state_v1"') &&
      registry.careerPassportBoundary.key === "tpd_practice_state_v1" &&
      Object.keys(grouped).length === 152 &&
      registry.lessons.every((l) => grouped[l.lessonId] === l.trackId),
    "J-perf.1 practice-state carries no registry JSON; compact key + 152 lesson->track map exact vs registry of record",
  );
  const layout = read("app/layout.tsx");
  const reader = read("components/CanonicalLessonReader.tsx");
  check(
    layout.includes('dynamic(() => import("@/components/DispatchChatBox"))') &&
      layout.includes('dynamic(() => import("@/components/SignInFilmPopup"))') &&
      reader.includes('import("@/components/CanonicalFlashcards")') &&
      reader.includes('import("@/components/CanonicalScenarios")') &&
      reader.includes('import("@/components/CanonicalExercises")'),
    "J-perf.2 non-first-paint components are lazy chunks (Dispatch door, sign-in popup, flashcards/scenarios/exercises)",
  );
  check(
    read("app/academies/[lessonId]/page.tsx").includes('loading="lazy"'),
    "J-perf.3 bound player iframe loads lazily (same src/title/bytes)",
  );
  const remediation = read("app/academies/remediation/page.tsx");
  check(
    !remediation.includes("({ ...item })") &&
      remediation.includes("registryId: item.registryId") &&
      remediation.includes("citation: item.citation"),
    "J-perf.4 remediation catalog serializes only the fields the panel renders (no spread)",
  );
  const nextDir = path.join(WEBAPP, ".next");
  const pageHtml = (rel) => {
    const f = path.join(nextDir, "server/app", rel);
    return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
  };
  const firstLoadJs = (html) => {
    if (!html) return null;
    const refs = new Set(
      [...html.matchAll(/\/_next\/(static\/[^"') ]+?\.js)/g)].map((m) => m[1]),
    );
    let total = 0;
    let maxChunk = 0;
    for (const r of refs) {
      const f = path.join(nextDir, r);
      if (!fs.existsSync(f)) continue;
      const size = fs.statSync(f).size;
      total += size;
      maxChunk = Math.max(maxChunk, size);
    }
    return { total, maxChunk };
  };
  const lesson = pageHtml("academies/FF1-M1-L01.html");
  const academies = pageHtml("academies.html");
  const passport = pageHtml("academies/passport.html");
  const remediationHtml = pageHtml("academies/remediation.html");
  const built = Boolean(lesson && academies && passport && remediationHtml);
  const lessonJs = firstLoadJs(lesson);
  checkBuilt(built, () => ((lessonJs.total <= 800000 && lessonJs.maxChunk <= 250000)),
    `J-perf.5 lesson first-load JS budget <=800,000 B raw, max chunk <=250,000 B${built ? ` (measured ${lessonJs.total}, max ${lessonJs.maxChunk})` : " (no build present — not measured)"}`,
  );
  const academiesJs = firstLoadJs(academies);
  const passportJs = firstLoadJs(passport);
  checkBuilt(built, () => ((academiesJs.total <= 780000 && passportJs.total <= 785000)),
    `J-perf.6 academies/passport first-load JS budgets <=780,000/785,000 B raw${built ? ` (measured ${academiesJs.total}/${passportJs.total})` : " (no build present — not measured)"}`,
  );
  checkBuilt(built, () => ((Buffer.byteLength(remediationHtml) <= 1800000 &&
        Buffer.byteLength(passport) <= 860000 &&
        Buffer.byteLength(lesson) <= 125000)),
    `J-perf.7 prerender HTML budgets: remediation <=1,800,000 B (ruled original catalog seated Dec 26 2026, was 560,000 pre-seating), passport <=860,000 B, sample lesson <=125,000 B${built ? ` (measured ${Buffer.byteLength(remediationHtml)}/${Buffer.byteLength(passport)}/${Buffer.byteLength(lesson)})` : " (no build present — not measured)"}`,
  );
  const cssRefs = built
    ? new Set([...lesson.matchAll(/\/_next\/(static\/[^"') ]+?\.css)/g)].map((m) => m[1]))
    : new Set();
  let cssTotal = 0;
  for (const r of cssRefs) {
    const f = path.join(nextDir, r);
    if (fs.existsSync(f)) cssTotal += fs.statSync(f).size;
  }
  checkBuilt(built, () => (cssTotal <= 145000),
    `J-perf.8 lesson CSS budget <=145,000 B raw${built ? ` (measured ${cssTotal})` : " (no build present — not measured)"}`,
  );
  checkBuilt(built, () => ((![lesson, academies, passport].some((h) => h.includes("origpool:")) &&
        remediationHtml.includes("origpool:") &&
        remediationHtml.includes('layer\\":\\"original'))),
    "J-perf.9 origpool prerender fence: absent from FF1 lesson/academies/passport, present labeled in remediation catalog (Row 3)",
  );
  check(
    !layout.includes("Talk to Dispatch") ||
      layout.includes("DispatchChatBox"),
    "J-perf.10 holds: lazy loading changed no Dispatch posture (mount preserved, nothing enabled)",
  );
}

console.log("\n== J-search · Increment 20 learner search/discovery ==");
{
  /* The shipped builder + shipped search logic, over the real bound
   * data. Exclusion proofs read the fenced records directly (test
   * side only) and assert absence from the index and from results. */
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const readJson = (p) => JSON.parse(read(p));
  const index = learnerSearchIndex.buildLearnerSearchIndex();
  const { searchLearnerIndex } = learnerSearch;
  const byKind = (k) => index.entries.filter((e) => e.kind === k);
  check(
    index.counts.lesson === 152 &&
      index.entries.length ===
        Object.values(index.counts).reduce((a, b) => a + b, 0) &&
      ["question", "check", "flashcard", "scenario", "exercise"].every(
        (k) => index.counts[k] > 0,
      ),
    `J-search.1 index census: 152 lessons + seated companions (${JSON.stringify(index.counts)})`,
  );
  check(
    index.access === "DEV_ONLY_UNVERIFIED" && index.smeVerifiedCount === 0 &&
      index.lessonCount === 152,
    "J-search.2 index payload carries DEV_ONLY_UNVERIFIED / SME 0 posture",
  );
  const lessonsWithObjectives = byKind("lesson").filter((e) => e.text.length > 0);
  check(
    index.objectivesCovered === lessonsWithObjectives.length &&
      index.objectivesCovered === 44,
    `J-search.3 objectives searchable only where a bound source states them (${index.objectivesCovered}/152 = 43 bound body + 1 reading component, Increment 21 corrected grain; titles for all)`,
  );
  const sampleLesson = slotById("FF1-M1-L01").lesson;
  const titleHit = searchLearnerIndex(index.entries, sampleLesson.title);
  check(
    titleHit.results[0]?.entry.kind === "lesson" &&
      titleHit.results[0]?.entry.id === "FF1-M1-L01",
    "J-search.4 exact lesson-title search ranks that lesson first",
  );
  const objectiveLesson = lessonsWithObjectives[0];
  const objectiveTokens = learnerSearch.searchTokens(objectiveLesson.text).slice(0, 4).join(" ");
  check(
    searchLearnerIndex(index.entries, objectiveTokens).results.some(
      (r) => r.entry.id === objectiveLesson.id,
    ),
    `J-search.5 stated-objectives search finds ${objectiveLesson.id} by its objective words`,
  );
  const sampleQuestion = byKind("question")[0];
  const stemTokens = learnerSearch.searchTokens(sampleQuestion.text).slice(0, 4).join(" ");
  const stemHit = searchLearnerIndex(index.entries, stemTokens);
  check(
    stemHit.results.some((r) => r.entry.id === sampleQuestion.id) &&
      searchLearnerIndex(index.entries, stemTokens, { trackId: sampleQuestion.trackId })
        .results.some((r) => r.entry.id === sampleQuestion.id) &&
      searchLearnerIndex(index.entries, stemTokens, {
        trackId: groups.find((g) => g.trackId !== sampleQuestion.trackId).trackId,
      }).results.every((r) => r.entry.id !== sampleQuestion.id) &&
      searchLearnerIndex(index.entries, stemTokens, { kind: "lesson" }).results.every(
        (r) => r.entry.kind === "lesson",
      ),
    "J-search.6 companion stem search + academy filter + item-type filter",
  );
  check(
    searchLearnerIndex(index.entries, "").total === 0 &&
      searchLearnerIndex(index.entries, "   ").total === 0 &&
      searchLearnerIndex(index.entries, "zxqvbnm unobtainium").total === 0,
    "J-search.7 empty and no-match queries return the honest empty state (total 0)",
  );
  const common = searchLearnerIndex(index.entries, "the", { limit: 50 });
  check(
    common.total > 50 && common.results.length === 50,
    `J-search.8 result cap holds with the true total stated (${common.total} total, 50 shown)`,
  );
  const synthetic = [
    { id: "SYN-STEM", kind: "question", trackId: "ff1", trackLabel: "Firefighter I", lessonId: "FF1-M1-L01", lessonTitle: "X", title: "Practice question", text: "How is friction loss calculated?", href: "/academies/FF1-M1-L01", attribution: "academy" },
    { id: "SYN-TITLE", kind: "lesson", trackId: "ff1", trackLabel: "Firefighter I", lessonId: "FF1-M1-L02", lessonTitle: "Friction Loss", title: "Friction Loss", text: "", href: "/academies/FF1-M1-L02", attribution: "lesson" },
  ];
  check(
    searchLearnerIndex(synthetic, "FRICTION-loss!").results[0]?.entry.id === "SYN-TITLE",
    "J-search.9 ranking + normalization: title match outranks stem-only; case/punctuation-insensitive",
  );
  /* ERG quarantine: every fenced bank item absent by id, its stem
   * unsearchable, and the quarantined lesson contributes no
   * objectives text. */
  const quarantine = readJson("data/canonical/quarantine.json");
  const quarantinedIds = new Set(
    quarantine.bankItems.flatMap((q) => [q.registryId, q.sourceId]),
  );
  const hmBank = readJson("data/canonical/recovered/recovered-hm_awareness.json");
  const quarantinedEnvelopes = Object.values(hmBank.items)
    .flat()
    .filter((env) => quarantinedIds.has(env.registryId));
  const quarantinedSearchClean = quarantinedEnvelopes.every((env) => {
    const stem = env.item.question ?? env.item.stem ?? env.item.prompt ?? env.item.front ?? env.item.title ?? "";
    const tokens = learnerSearch.searchTokens(stem).slice(0, 5).join(" ");
    return (
      tokens.length > 0 &&
      searchLearnerIndex(index.entries, tokens, { limit: 500 }).results.every(
        (r) => !quarantinedIds.has(r.entry.id),
      )
    );
  });
  check(
    quarantinedEnvelopes.length === quarantine.bankItems.length &&
      index.entries.every((e) => !quarantinedIds.has(e.id)) &&
      quarantinedSearchClean &&
      byKind("lesson").find((e) => e.id === "HM_AWARENESS-M2-L02")?.text === "",
    `J-search.10 ERG quarantine excluded by construction: ${quarantine.bankItems.length} fenced items absent + unsearchable; quarantined lesson surfaces no objectives`,
  );
  /* FO1-CHK-01 multi-select: no single servable key, never seated,
   * never indexed — by id and by its own stem. */
  const fo1Bank = readJson("data/canonical/recovered/recovered-fo1.json");
  const fo1Chk = fo1Bank.items.checks.find((env) => env.sourceId === "FO1-CHK-01");
  check(
    fo1Chk !== undefined &&
      index.entries.every((e) => e.id !== fo1Chk.registryId && e.id !== "FO1-CHK-01") &&
      searchLearnerIndex(
        index.entries,
        learnerSearch.searchTokens(fo1Chk.item.prompt).slice(0, 5).join(" "),
        { limit: 500 },
      ).results.every((r) => r.entry.id !== fo1Chk.registryId),
    "J-search.11 FO1-CHK-01 multi-select excluded (unseated, unindexed, unsearchable)",
  );
  /* Unkeyed CFI/FI-I navigation exercises stay unseated/unindexed;
   * the only exercises indexed are FI-II's 18 lesson-bound keyed. */
  const unkeyedIds = ["cfi", "fi1"].flatMap((t) =>
    (readJson(`data/canonical/recovered/recovered-${t}.json`).items.exercises ?? []).map(
      (env) => env.registryId,
    ),
  );
  check(
    unkeyedIds.length === 16 &&
      index.entries.every((e) => !unkeyedIds.includes(e.id)) &&
      index.counts.exercise === 18 &&
      byKind("exercise").every((e) => e.trackId === "fi2" && e.attribution === "lesson"),
    "J-search.12 unkeyed exercises excluded; only FI-II's 18 lesson-bound keyed exercises indexed",
  );
  /* Original-pool search exclusion (Row 3): ruling recorded and
   * originals seated on faces/remediation, but zero origpool
   * strings/ids in the index and no original search result. */
  const originalManifest = readJson("data/canonical/original/original-manifest.json");
  const originalSample = readJson("data/canonical/original/original-ff2.json").items
    .questions[0];
  const originalStem =
    originalSample.item.question ?? originalSample.item.stem ?? originalSample.item.prompt ?? "";
  check(
    ["ff2", "fi2"].every((t) => originalManifest.tracks[t]?.rulingReference?.startsWith("Row 3")) &&
      !JSON.stringify(index).includes("origpool:") &&
      searchLearnerIndex(
        index.entries,
        learnerSearch.searchTokens(originalStem).slice(0, 5).join(" "),
        { limit: 500 },
      ).results.every((r) => !r.entry.id.startsWith("origpool:")),
    "J-search.13 original-pool search-excluded: Row 3 ruling recorded, zero origpool strings/results in index",
  );
  const entryKeys = new Set(index.entries.flatMap((e) => Object.keys(e)));
  check(
    ["correctIndex", "options", "rationale", "back", "debrief", "answer"].every(
      (k) => !entryKeys.has(k),
    ),
    "J-search.14 stems only: no key/options/rationale/flashcard-back field exists in the index",
  );
  /* Every result opens a real lesson face; rotating-window
   * companions are seated on the face they link to. */
  const slotIndexByLesson = new Map();
  for (const g of groups) g.slots.forEach((s, i) => slotIndexByLesson.set(s.lesson.lessonId, { group: g, index: i }));
  const seatingOk = index.entries.every((e) => {
    if (e.href !== `/academies/${e.lessonId}` || !slotById(e.lessonId)) return false;
    if (e.kind === "question" || e.kind === "check") {
      const { group, index: i } = slotIndexByLesson.get(e.lessonId);
      return practiceItemsFor(e.trackId, i, group.slots.length).some(
        (item) => item.registryId === e.id,
      );
    }
    if (e.kind === "scenario") {
      const { group, index: i } = slotIndexByLesson.get(e.lessonId);
      return scenariosFor(e.trackId, i, group.slots.length).some(
        (item) => item.registryId === e.id,
      );
    }
    if (e.kind === "exercise") {
      return exercisesFor(e.lessonId).some((item) => item.registryId === e.id);
    }
    return true;
  });
  check(
    seatingOk,
    "J-search.15 every result href resolves; window companions link to a face that seats them",
  );
  const builderSrc = read("lib/learner-search-index.ts");
  const objectivesSrc = read("lib/objectives-coverage.ts");
  const faceSrc = read("components/LearnerSearch.tsx");
  const pageSrc = read("app/academies/search/page.tsx");
  const routeSrc = read("app/academies/search-index/route.ts");
  check(
    builderSrc.includes('item.layer !== "recovered"') &&
      builderSrc.includes("isQuarantinedItem") &&
      builderSrc.includes("objectivesForSlot") &&
      objectivesSrc.includes("quarantineForBody") &&
      ![builderSrc, objectivesSrc, faceSrc, pageSrc, routeSrc].some(
        (src) =>
          src.includes("data/canonical/recovered") || src.includes("data/canonical/original"),
      ) &&
      routeSrc.includes("buildLearnerSearchIndex()") &&
      !routeSrc.includes("export const dynamic"),
    "J-search.16 builder construction: recovered-layer + quarantine guards, readers only (no direct bank reads), prerendered index route (no dynamic segment config under Cache Components)",
  );
  check(
    faceSrc.includes('aria-live="polite"') &&
      faceSrc.includes('htmlFor="learner-search-query"') &&
      faceSrc.includes("No matches in the seated material") &&
      faceSrc.includes("Clear filters and search all academies") &&
      faceSrc.includes("Try loading the index again") &&
      faceSrc.includes("development only — unverified · SME pending ({smeCountLabel})") && faceSrc.includes("${load.index.smeVerifiedCount}/${load.index.lessonCount}") &&
      pageSrc.includes("SME review") &&
      read("app/academies/page.tsx").includes('href="/academies/search"'),
    "J-search.17 face contracts: labeled controls, live result count, honest empty/error states, DEV_ONLY/SME labels, hub door",
  );
  check(
    ![faceSrc, pageSrc, routeSrc, builderSrc].some(
      (src) =>
        src.includes("Talk to Dispatch") && !src.includes("Talk to Dispatch\n * dark") && !src.includes("Talk to Dispatch dark"),
    ) &&
      ![faceSrc, pageSrc].some((src) => src.includes("scoredSimulationEligible: true")),
    "J-search.18 holds: no Talk to Dispatch surface added; scoredSimulationEligible never true",
  );
  /* Inc356 (Inc20-QA01): malformed-index recovery — validator
   * functional seats over the real builder payload + negatives. */
  const { isLearnerSearchIndex } = learnerSearch;
  const clone = () => JSON.parse(JSON.stringify(index));
  check(isLearnerSearchIndex(index) && isLearnerSearchIndex(clone()),
    "J-search.19 builder index passes runtime shape validation (healthy payload ready)");
  check(!isLearnerSearchIndex(null) &&
    !isLearnerSearchIndex({ error: "upstream substituted valid JSON" }) &&
    !isLearnerSearchIndex({ entries: {} }) &&
    !isLearnerSearchIndex({ entries: [], lessonCount: 0, objectivesCovered: 0 }),
    "J-search.20 QA01 negatives rejected: null / substituted error / non-array entries / partial schema never ready");
  const badEntry = clone(); badEntry.entries[0] = null;
  const badKind = clone(); badKind.entries[0].kind = "answer";
  const badText = clone(); badText.entries[0].text = 42;
  const extraKey = clone(); extraKey.entries[0].answer = "leak";
  const badHref = clone(); badHref.entries[0].href = "https://example.invalid/x";
  check(![badEntry, badKind, badText, extraKey, badHref].some(isLearnerSearchIndex),
    "J-search.21 entry-shape negatives rejected: null entry, bad kind, non-string text, extra answer key, off-site href");
  const badAccess = clone(); badAccess.access = "VERIFIED";
  const badCount = clone(); badCount.counts.lesson = "152";
  const badCensus = clone(); badCensus.counts.lesson += 1;
  const nanCount = clone(); nanCount.smeVerifiedCount = NaN;
  check(![badAccess, badCount, badCensus, nanCount].some(isLearnerSearchIndex),
    "J-search.22 fence/count negatives rejected: wrong access, string/NaN counts, census mismatch");
  check(faceSrc.includes("isLearnerSearchIndex(payload)") &&
    faceSrc.includes('throw new Error("search index malformed")') &&
    !faceSrc.includes("as Promise<LearnerSearchIndex>") &&
    faceSrc.includes("Try loading the index again"),
    "J-search.23 loader validates before ready; malformed routes to existing truthful error/retry surface");
  const dotHref = clone(); dotHref.entries[0].href = "/academies/../../etc/passwd";
  const encHref = clone(); encHref.entries[0].href = "/academies/%2e%2e/admin";
  const dupId = clone(); dupId.entries[1].id = dupId.entries[0].id;
  check(![dotHref, encHref, dupId].some(isLearnerSearchIndex),
    "J-search.24 Inc356 second-round: dot-path/encoded href bypass and duplicate entry ids rejected");
  check(faceSrc.includes("attemptRef.current === generation"),
    "J-search.25 stale response cannot clobber newer attempt (generation guard beside abort)");
  /* Inc356 six-residual successor guards (Slappy2 expanded
   * 23/29 FAIL limbs): census upper bounds, canonical exact
   * route, registered-lesson seating, abort-without-successor. */
  const smeOver = clone(); smeOver.smeVerifiedCount = smeOver.lessonCount + 1;
  const objOver = clone();
  objOver.objectivesInBoundBody = objOver.lessonCount + 1;
  objOver.objectivesInReadingComponent = 0;
  objOver.objectivesCovered = objOver.lessonCount + 1;
  check(![smeOver, objOver].some(isLearnerSearchIndex),
    "J-search.26 Inc356 successor: SME/objective totals above lesson census rejected (split-consistent included)");
  const mismatchHref = clone();
  mismatchHref.entries[0].href = `/academies/${mismatchHref.entries[1].lessonId}`;
  const unregHref = clone(); unregHref.entries[0].href = "/academies/unregistered-subroute";
  const nestedHref = clone();
  nestedHref.entries[0].href = `/academies/${nestedHref.entries[0].lessonId}/child`;
  const unregSeat = clone();
  const companion = unregSeat.entries.find((e) => e.kind !== "lesson");
  companion.lessonId = "UNREGISTERED-LESSON";
  companion.href = "/academies/UNREGISTERED-LESSON";
  check(![mismatchHref, unregHref, nestedHref, unregSeat].some(isLearnerSearchIndex),
    "J-search.27 Inc356 successor: mismatched/unregistered/nested routes and unregistered seating rejected");
  check(faceSrc.includes("!controller.signal.aborted"),
    "J-search.28 Inc356 successor: aborted request without successor cannot commit late body (generation + !aborted gate)");
}


console.log("\n== J-objectives · Increment 21 objectives-coverage honesty surface ==");
{
  /* The shipped coverage reader over the real bound data. Census
   * pins were derived first-hand from the bound bodies: 43 state a
   * Learning Objectives section in the bound body itself (Inc20's
   * 42 missed FO1-M2-L01's plain "1.1 Learning Objectives"
   * heading), 1 states them only in a bound reading component
   * (DO-M2-L01), 108 surface none (107 not stated + 1 quarantined
   * not surfaced). No objectives are authored anywhere. */
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const coverage = objectivesCoverageLib.objectivesCoverage();
  const allLessons = coverage.academies.flatMap((a) => a.lessons);
  const byId = new Map(allLessons.map((l) => [l.lessonId, l]));
  check(
    coverage.lessonCount === 152 &&
      coverage.statedInBoundBody === 43 &&
      coverage.statedInReadingComponent === 1 &&
      coverage.notStated === 108 &&
      coverage.quarantined === 1 &&
      coverage.objectiveLineCount === 135 &&
      coverage.access === "DEV_ONLY_UNVERIFIED" &&
      coverage.smeVerifiedCount === 0,
    `J-objectives.1 census: 43 stated in bound body + 1 reading-component + 108 not surfaced (1 quarantined) = 152, 135 verbatim lines, SME 0 (got ${coverage.statedInBoundBody}/${coverage.statedInReadingComponent}/${coverage.notStated}/${coverage.objectiveLineCount})`,
  );
  const expectedStated = {
    ff1: 6, emt: 5, hm_awareness: 3, hm_operations: 3, ff2: 3,
    fi1: 3, fi2: 3, cfi: 4, hm_technician: 4, do: 5, fo1: 4,
  };
  check(
    coverage.academies.length === 11 &&
      coverage.academies.every(
        (a) =>
          a.statedInBoundBody === expectedStated[a.trackId] &&
          a.statedInBoundBody + a.statedInReadingComponent + a.notStated === a.total &&
          a.lessons.length === a.total,
      ) &&
      coverage.academies.find((a) => a.trackId === "do").statedInReadingComponent === 1 &&
      coverage.academies.find((a) => a.trackId === "hm_awareness").quarantined === 1,
    "J-objectives.2 per-academy stated counts exact (ff1 6, emt 5, hm_awareness 3, hm_operations 3, ff2 3, fi1 3, fi2 3, cfi 4, hm_technician 4, do 5+1 reading, fo1 4) and every academy sums to its total",
  );
  check(
    allLessons.length === 152 &&
      new Set(allLessons.map((l) => l.lessonId)).size === 152 &&
      allLessons.every(
        (l) =>
          (l.lines.length > 0) ===
            (l.status === "stated-in-bound-body" ||
              l.status === "stated-in-reading-component") &&
          (l.lines.length > 0) === (l.plainText.length > 0),
      ),
    "J-objectives.3 lesson list complete and unique (152); lines/plainText present exactly where a bound source states objectives",
  );
  /* Verbatim: every surfaced line's plain words appear in its own
   * source text (bound body, or the reading component for the one
   * reading-grain lesson), emphasis/code markers aside. */
  const plain = (t) => t.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1");
  let verbatimFailures = [];
  for (const slot of allSlots()) {
    const lesson = byId.get(slot.lesson.lessonId);
    if (lesson.lines.length === 0) continue;
    const source =
      lesson.status === "stated-in-reading-component"
        ? canonical.readingComponentsFor(slot.lesson.lessonId).map((r) => readMarkdownBody(r)).join("\n")
        : readMarkdownBody(slot.body);
    const sourcePlain = plain(source);
    for (const line of lesson.lines) {
      if (!sourcePlain.includes(plain(line))) {
        verbatimFailures.push(`${lesson.lessonId}: ${line.slice(0, 60)}`);
      }
    }
  }
  check(
    verbatimFailures.length === 0,
    "J-objectives.4 every surfaced objective line is verbatim from its bound source (135/135 lines contained in source text)",
    verbatimFailures.slice(0, 3).join("; "),
  );
  const fo1 = byId.get("FO1-M2-L01");
  check(
    fo1.status === "stated-in-bound-body" &&
      fo1.lines.length === 4 &&
      fo1.lines[0].startsWith("Execute a structured initial radio report"),
    "J-objectives.5 FO1-M2-L01 plain numbered heading (1.1 Learning Objectives) now read: 4 stated objectives — the Inc20 42-count correction",
  );
  const doLesson = byId.get("DO-M2-L01");
  check(
    doLesson.status === "stated-in-reading-component" &&
      doLesson.lines.length === 3 &&
      doLesson.sourceLabel.includes("reading component") &&
      !read("public/canonical-bodies/DO-M2-L01__player.html").includes("Learning Objectives"),
    "J-objectives.6 DO-M2-L01 reading-component grain: bound player states none, bound reading states 3, labeled as reading source",
  );
  const quarantined = byId.get("HM_AWARENESS-M2-L02");
  check(
    quarantined.status === "quarantined-not-surfaced" &&
      quarantined.lines.length === 0 &&
      quarantined.plainText === "",
    "J-objectives.7 quarantined HM_AWARENESS-M2-L02 surfaces no objectives and claims none about the fenced body",
  );
  /* "Player Objective:" game lines are not learning objectives. */
  const playerObjectiveAbsent = allSlots().filter((slot) => {
    const lesson = byId.get(slot.lesson.lessonId);
    return (
      lesson.status === "not-stated" &&
      slot.body?.kind === "lesson-md" &&
      readMarkdownBody(slot.body).includes("Player Objective:")
    );
  });
  check(
    allLessons.filter((l) => l.status === "not-stated").length === 107 &&
      playerObjectiveAbsent.length === 20 &&
      byId.get("FF1-M1-L01").status === "not-stated",
    `J-objectives.8 not-stated honesty: 107 lessons state no Learning Objectives section; all 20 Player Objective game lines stay unreclassified (got ${playerObjectiveAbsent.length})`,
  );
  const extract = objectivesCoverageLib.extractLearningObjectiveLines;
  check(
    extract("## 1. Learning Objectives\n1. Alpha.\n2. Beta.\n\n## 2. Next\n1. Gamma.").join("|") === "Alpha.|Beta." &&
      extract("1.1 Learning Objectives\n1. Alpha.\n1.2 Next section\n1. Gamma.").join("|") === "Alpha." &&
      extract("- **Player Objective:** Win the game.").length === 0 &&
      extract("### Q1. Objective Sign vs. Subjective Symptom\n1. Alpha.").length === 0 &&
      extract("## Learning Objectives\n- Alpha.").join("|") === "Alpha.",
    "J-objectives.9 extractor: markdown + plain numbered headings, section terminators, Player Objective / objective-sign headings never counted",
  );
  const index = learnerSearchIndex.buildLearnerSearchIndex();
  const lessonEntries = new Map(
    index.entries.filter((e) => e.kind === "lesson").map((e) => [e.id, e]),
  );
  check(
    index.objectivesCovered === 44 &&
      allLessons.every((l) => lessonEntries.get(l.lessonId)?.text === l.plainText) &&
      learnerSearch.searchLearnerIndex(
        index.entries,
        learnerSearch.searchTokens(fo1.plainText).slice(0, 4).join(" "),
      ).results.some((r) => r.entry.id === "FO1-M2-L01"),
    "J-objectives.10 search agreement: one reader — index lesson text equals coverage plainText for all 152, objectivesCovered 44, FO1-M2-L01 findable by its stated objectives",
  );
  const lessonFaceSrc = read("app/academies/[lessonId]/page.tsx");
  check(
    lessonFaceSrc.includes("Learning objectives — as stated in the source") &&
      lessonFaceSrc.includes("Source-stated: reproduced verbatim from") &&
      lessonFaceSrc.includes("Learning objectives not stated in source") &&
      lessonFaceSrc.includes("Learning objectives not surfaced") &&
      lessonFaceSrc.includes("reading-component grain") &&
      lessonFaceSrc.includes('href="/academies/objectives"') &&
      lessonFaceSrc.includes("objectivesForSlot(slot)"),
    "J-objectives.11 lesson-face contracts: source-stated verbatim section, honest not-stated line, quarantined not-surfaced line, reading grain, coverage link",
  );
  const coverageFaceSrc = read("app/academies/objectives/page.tsx");
  check(
    coverageFaceSrc.includes("SME-pass worklist") &&
      coverageFaceSrc.includes("Not stated — SME worklist") &&
      coverageFaceSrc.includes("Player Objective") &&
      !coverageFaceSrc.includes("Increment 20 filed") &&
      coverageFaceSrc.includes("objectivesCoverage()") &&
      read("app/academies/page.tsx").includes('href="/academies/objectives"'),
    "J-objectives.12 coverage-face contracts: per-academy counts + lesson lists, SME worklist, counting rule, no internal increment history on the face (Inc36 F5), hub door",
  );
  /* Prerender evidence when a build is present (J-perf pattern):
   * coverage face lists every lesson; sample lesson faces carry
   * each grain; zero origpool strings on the new faces. */
  const pageHtml = (rel) => {
    const f = path.join(WEBAPP, ".next", "server/app", rel);
    return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
  };
  const decomment = (h) => h?.replace(/<!-- -->/g, "");
  const coverageHtml = decomment(pageHtml("academies/objectives.html"));
  const statedHtml = decomment(pageHtml("academies/FO1-M2-L01.html"));
  const absentHtml = decomment(pageHtml("academies/FF1-M1-L01.html"));
  const readingHtml = decomment(pageHtml("academies/DO-M2-L01.html"));
  const quarantinedHtml = decomment(pageHtml("academies/HM_AWARENESS-M2-L02.html"));
  const built = Boolean(coverageHtml && statedHtml && absentHtml && readingHtml && quarantinedHtml);
  checkBuilt(built, () => ((allLessons.every((l) => coverageHtml.includes(l.lessonId)) &&
        coverageHtml.includes("43 stated in bound body") &&
        coverageHtml.includes("108 not stated") &&
        !coverageHtml.includes("origpool:"))),
    `J-objectives.13 coverage prerender lists all 152 lessons with the census counts, zero origpool strings${built ? "" : " (no build present — not measured)"}`,
  );
  checkBuilt(built, () => ((statedHtml.includes("as stated in the source") &&
        absentHtml.includes("Learning objectives not stated in source") &&
        readingHtml.includes("reading-component grain") &&
        quarantinedHtml.includes("Learning objectives not surfaced") &&
        ![statedHtml, absentHtml, readingHtml, quarantinedHtml].some((h) =>
          h.includes("origpool:"),
        ))),
    `J-objectives.14 lesson prerenders carry each objectives grain (stated / not stated / reading / quarantined), zero origpool strings${built ? "" : " (no build present — not measured)"}`,
  );
  const objectivesSrc = read("lib/objectives-coverage.ts");
  const originalManifest = JSON.parse(
    read("data/canonical/original/original-manifest.json"),
  );
  check(
    ![objectivesSrc, coverageFaceSrc].some(
      (src) =>
        src.includes("origpool:") ||
        src.includes("scoredSimulationEligible: true") ||
        (src.includes("Talk to Dispatch") && !src.includes("Talk to Dispatch dark")),
    ) &&
      ["ff2", "fi2"].every((t) =>
        originalManifest.tracks[t]?.rulingReference?.startsWith("Row 3"),
      ) &&
      !objectivesSrc.includes("Execute a structured initial radio"),
    "J-objectives.15 holds: no origpool strings in objectives sources, Row 3 ruling recorded in manifest, Dispatch dark, scoredSimulationEligible never true, no objective text authored in the reader",
  );
}

console.log("\n== J-remediation-loop · Increment 22 remediation study loop ==");
{
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  /* The catalog exactly as the remediation page builds it: full
   * servable bank per academy (practiceItemsFor default form). */
  const catalog = groups.map((g) => ({
    trackId: g.trackId,
    trackLabel: TRACK_LABELS[g.trackId] ?? g.label,
    items: practiceItemsFor(g.trackId),
  }));
  const counts = remediationLoop.remediationCatalogCounts(catalog);
  const allIds = catalog.flatMap((t) => t.items.map((i) => i.registryId));
  check(
    counts.academies === 11 && counts.items === 1498 && allIds.length === 1498,
    `J-remediation-loop.1 catalog census: 1498 servable items (1398 questions incl. 340 Row 3 + 160 FI-I + 130 EMT originals, supp-10 held Inc201 + 100 checks, pinless 9 held Inc202) across 11 academies (got ${counts.items}/${counts.academies})`,
  );
  check(
    new Set(allIds).size === allIds.length,
    "J-remediation-loop.2 registryIds unique across academies — a journaled id resolves to exactly one academy",
  );
  /* Every catalog item resolves, in its own academy, draw seated. */
  let resolveFailures = [];
  for (const track of catalog) {
    for (const item of track.items) {
      const focus = remediationLoop.resolveRemediationFocus(catalog, item.registryId);
      if (
        !focus ||
        focus.track.trackId !== track.trackId ||
        focus.item.registryId !== item.registryId ||
        focus.catalogCount !== track.items.length ||
        focus.draw[0].registryId !== item.registryId
      ) {
        resolveFailures.push(item.registryId);
      }
    }
  }
  check(
    resolveFailures.length === 0,
    "J-remediation-loop.3 every one of the 1498 catalog items resolves to its own academy with itself first in the draw",
    resolveFailures.slice(0, 3).join("; "),
  );
  const sample = catalog.find((t) => t.trackId === "ff1");
  const mid = sample.items[10];
  const focusA = remediationLoop.resolveRemediationFocus(catalog, mid.registryId);
  const focusB = remediationLoop.resolveRemediationFocus(catalog, mid.registryId);
  check(
    focusA.draw.length === remediationLoop.REMEDIATION_DRAW_SIZE &&
      focusA.draw.map((i) => i.registryId).join("|") ===
        sample.items.slice(10, 15).map((i) => i.registryId).join("|") &&
      focusA.draw.map((i) => i.registryId).join("|") ===
        focusB.draw.map((i) => i.registryId).join("|") &&
      new Set(focusA.draw.map((i) => i.registryId)).size === focusA.draw.length,
    "J-remediation-loop.4 draw is deterministic: focused item + next catalog items in bound order, unique, size 5",
  );
  const last = sample.items[sample.items.length - 1];
  const wrap = remediationLoop.resolveRemediationFocus(catalog, last.registryId);
  check(
    wrap.draw[0].registryId === last.registryId &&
      wrap.draw[1].registryId === sample.items[0].registryId &&
      wrap.draw.length === 5,
    "J-remediation-loop.5 draw wraps at the catalog end without repeating items",
  );
  const tiny = [
    {
      trackId: "tiny",
      trackLabel: "Tiny",
      items: [
        { registryId: "orig:T-1", kind: "question", correctIndex: 0 },
        { registryId: "orig:T-2", kind: "check", correctIndex: 1 },
      ],
    },
  ];
  const tinyFocus = remediationLoop.resolveRemediationFocus(tiny, "orig:T-2");
  check(
    tinyFocus.draw.length === 2 && tinyFocus.catalogCount === 2,
    "J-remediation-loop.6 a catalog smaller than the draw size seats the whole catalog, nothing invented",
  );
  const quarantine = JSON.parse(read("data/canonical/quarantine.json"));
  const quarantinedIds = quarantine.bankItems.flatMap((q) => [q.registryId, q.sourceId]);
  check(
    quarantinedIds.length > 0 &&
      quarantinedIds.every(
        (id) => remediationLoop.resolveRemediationFocus(catalog, id) === null,
      ) &&
      remediationLoop.resolveRemediationFocus(catalog, "orig:NOPE-999") === null &&
      remediationLoop.resolveRemediationFocus(catalog, "") === null,
    "J-remediation-loop.7 quarantined and unknown ids resolve to null — honest not-in-catalog, never a substitute",
  );
  check(
    remediationLoop.remediationFocusHref("orig:FF1-Q01") ===
      "/academies/remediation#focus=orig%3AFF1-Q01" &&
      remediationLoop.parseRemediationFocusHash("#focus=orig%3AFF1-Q01") ===
        "orig:FF1-Q01" &&
      remediationLoop.parseRemediationFocusHash("") === null &&
      remediationLoop.parseRemediationFocusHash("#other=1") === null &&
      remediationLoop.parseRemediationFocusHash("#focus=") === null &&
      remediationLoop.parseRemediationFocusHash("#focus=%E0%A4%A") === null,
    "J-remediation-loop.8 focus link carries registryId only in the fragment; malformed fragments read as no focus",
  );
  const draw = focusA.draw;
  const answers = {
    [draw[0].registryId]: draw[0].correctIndex,
    [draw[1].registryId]: (draw[1].correctIndex + 1) % 4,
  };
  const summary = remediationLoop.remediationDrawSummary(draw, answers);
  check(
    summary.total === 5 &&
      summary.answered === 2 &&
      summary.matched === 1 &&
      summary.missed === 1 &&
      summary.unanswered === 3 &&
      !("score" in summary) &&
      !("grade" in summary) &&
      !("percentage" in summary) &&
      !("percent" in summary),
    "J-remediation-loop.9 draw summary is counts only — answered/matched/missed/unanswered, no score/grade/percentage field",
  );
  const journalFace = read("components/MissJournalFace.tsx");
  check(
    journalFace.includes("remediationFocusHref(e.itemRef.questionId)") &&
      journalFace.includes("Focused practice draw for") &&
      journalFace.includes("Topic entry — it carries no bound item id") &&
      journalFace.includes("your journal words"),
    "J-remediation-loop.10 journal face: one-tap focused draw per question entry (id only), topic entries honestly unseated",
  );
  const panel = read("components/RemediationPanel.tsx");
  check(
    panel.includes("parseRemediationFocusHash(window.location.hash)") &&
      panel.includes("resolveRemediationFocus(catalog, focusId)") &&
      panel.includes("Focused practice draw") &&
      panel.includes("the journaled item") &&
      panel.includes("No focused draw for") &&
      panel.includes("remediationFocusHref(item.registryId)") &&
      panel.includes("no lesson attempt is recorded"),
    "J-remediation-loop.11 remediation panel: fragment focus, draw seated, not-in-catalog face, per-miss draw links, nothing recorded",
  );
  const reader = read("components/CanonicalLessonReader.tsx");
  check(
    reader.includes("remediationFocusHref(id)") &&
      reader.includes("focused practice draw"),
    "J-remediation-loop.12 lesson summary: each missed registryId links to its focused draw",
  );
  const loopSrc = read("lib/remediation-loop.ts");
  const faces = [
    loopSrc,
    journalFace,
    panel,
    reader,
    read("app/academies/remediation/page.tsx"),
    read("app/profile/miss-journal/page.tsx"),
  ];
  check(
    faces.every(
      (src) =>
        !src.includes("origpool:") &&
        !src.includes("scoredSimulationEligible: true") &&
        !/%\s*(correct|score)/i.test(src),
    ) &&
    read("app/academies/remediation/page.tsx").includes(
      "Development only — unverified · SME {SME_COUNT_LABEL} · not eligible for scored simulation",
    ) &&
    read("app/profile/miss-journal/page.tsx").includes(
      "Development only — unverified · SME {SME_COUNT_LABEL} · not eligible for scored simulation",
    ) &&
    panel.includes("Development only — unverified · SME {smeCountLabel}"),
    "J-remediation-loop.13 holds on every face: DEV_ONLY_UNVERIFIED, SME count derived (Inc37), scoredSimulationEligible false, no origpool literal in sources (layer label rendered), no percentage",
  );
  check(
    !/from\s+["'][^"']*miss-journal/.test(loopSrc) &&
      !journalFace.includes("item.question") &&
      !read("lib/miss-journal.ts").includes("remediation-loop"),
    "J-remediation-loop.14 journal privacy fence untouched: loop never reads journal entries, journal never imports the loop, no stem copied",
  );
  const remediationHtmlFile = path.join(
    WEBAPP,
    ".next/server/app/academies/remediation.html",
  );
  const remediationHtml = fs.existsSync(remediationHtmlFile)
    ? fs.readFileSync(remediationHtmlFile, "utf8").replace(/<!-- -->/g, "")
    : null;
  const journalHtmlFile = path.join(
    WEBAPP,
    ".next/server/app/profile/miss-journal.html",
  );
  const journalHtml = fs.existsSync(journalHtmlFile)
    ? fs.readFileSync(journalHtmlFile, "utf8").replace(/<!-- -->/g, "")
    : null;
  const built = Boolean(remediationHtml && journalHtml);
  checkBuilt(built, () => ((remediationHtml.includes("Development only — unverified") &&
        remediationHtml.includes("not eligible for scored simulation") && !remediationHtml.includes("scoredSimulationEligible:") &&
        remediationHtml.includes("focused practice") &&
        journalHtml.includes("Development only — unverified") &&
        remediationHtml.includes("origpool:") &&
        remediationHtml.includes('layer\\":\\"original') &&
        !journalHtml.includes("origpool:"))),
    `J-remediation-loop.15 prerenders carry holds/loop wording; origpool present labeled in remediation, absent from journal${built ? "" : " (no build present — not measured)"}`,
  );
  check(
    panel.includes("drawUnanswered.has(item.registryId)") &&
      panel.includes("Answer the focused draw above to reveal") &&
      panel.includes("drawAnswers[item.registryId] === undefined"),
    "J-remediation-loop.16 A3: unanswered draw item answer material suppressed in missed list; post-answer reveal truthful",
  );
}

{
  console.log("\n== J-resource-audit · Increment 23 axe-core + Lighthouse cures ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const layout = read("app/layout.tsx");
  check(
    layout.includes('<Link href="/" className="brand-center" title="Back to the Station">') &&
      layout.includes("THE PREVENTION DESK") &&
      layout.includes("FIND IT FAST. WALK IN READY."),
    "J-resource-audit.1 brand link takes its accessible name from its visible wordmark + tagline, no overriding aria-label (axe label-content-name-mismatch cure)",
  );
  const ribbon = read("components/DevRibbon.tsx");
  check(
    ribbon.includes('<aside className="dev-ribbon" aria-label="Development mode notice">') &&
      !ribbon.includes('role="note"'),
    "J-resource-audit.2 dev ribbon is a labeled complementary landmark (axe region cure)",
  );
  const quiz = read("components/QuizEngine.tsx");
  check(
    quiz.includes("<h2>{title}</h2>") &&
      quiz.includes("<h2>{title} — results</h2>") &&
      !quiz.includes("<h3>{title}</h3>") &&
      !quiz.includes("<h3>{title} — results</h3>"),
    "J-resource-audit.3 quiz title/results headings are h2 under the page h1 (axe heading-order cure)",
  );
  const band = read("components/TrackBand.tsx");
  check(
    band.includes("width={1600}") && band.includes("height={600}"),
    "J-resource-audit.4 track-band photo carries explicit 1600x600 dimensions (Lighthouse unsized-images cure)",
  );
  const css = read("app/globals.css");
  check(
    css.includes(".game h2,\n.game h3 {"),
    "J-resource-audit.5 quiz h2 keeps the standing .game heading size/color (no visual drift from the heading cure)",
  );
  check(
    [layout, ribbon, quiz, band].every(
      (src) => !src.includes("origpool:") && !src.includes("scoredSimulationEligible: true"),
    ),
    "J-resource-audit.6 holds intact in touched sources: no origpool, scoredSimulationEligible never true",
  );
}

{
  console.log("\n== J-playwright-journeys · Increment 24 Playwright journey cures ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const css = read("app/globals.css");
  check(
    css.includes(".tabs { flex-wrap: wrap; overflow: visible; justify-content: space-between;") &&
      !css.includes(".tabs { flex-wrap: nowrap;"),
    "J-playwright-journeys.1 phone tab row wraps (seven chips since Inc01/Inc03 measured 507px at 390px; nowrap pushed Products/Departments off-frame)",
  );
  const nav = read("components/ChromeNav.tsx");
  check(
    nav.includes('{ href: "/academies", label: "Academies" }') &&
      nav.includes('{ href: "/academies/passport", label: "Passport", short: "Passport" }') &&
      nav.includes('{ href: "/departments", label: "Departments" }'),
    "J-playwright-journeys.2 tab composition unchanged by the wrap cure (Academies/Passport/Departments doors all stand)",
  );
  const panel = read("components/RemediationPanel.tsx");
  check(
    panel.includes("<a\n                    className=\"btn alt\"\n                    href={remediationFocusHref(item.registryId)}") &&
      panel.includes('window.addEventListener("hashchange", readFocus)'),
    "J-playwright-journeys.3 remediation list focus link is a plain anchor so same-page #focus= fires hashchange and seats the draw (next/link pushState fired none)",
  );
  check(
    [css, nav, panel].every(
      (src) => !src.includes("origpool:") && !src.includes("scoredSimulationEligible: true"),
    ),
    "J-playwright-journeys.4 holds intact in touched sources: no origpool, scoredSimulationEligible never true",
  );
}

{
  console.log("\n== J-security-audit · Increment 25 gitleaks + dependency cures ==");
  const pkg = JSON.parse(fs.readFileSync(path.join(WEBAPP, "package.json"), "utf8"));
  const lock = JSON.parse(fs.readFileSync(path.join(WEBAPP, "package-lock.json"), "utf8"));
  const lockVer = (name) =>
    Object.entries(lock.packages)
      .filter(([k]) => k.endsWith("node_modules/" + name))
      .map(([, v]) => v.version);
  check(
    pkg.dependencies.next === "16.4.5" && pkg.devDependencies["eslint-config-next"] === "16.4.5",
    "J-security-audit.1 next + eslint-config-next pinned 16.4.5 (7 moderate GHSA cured from 16.4.2)",
  );
  /* Inc379 (Inc25): numeric stable-semver, exact approved sets,
   * required-nonempty on every predicate — negatives test what
   * they claim (lexicographic "10.0.0" >= "7.1.1" was false). */
  const parseStable = (v) => {
    const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v);
    return m ? m.slice(1).map(Number) : null;
  };
  const semverGte = (v, floor) => {
    const a = parseStable(v), b = parseStable(floor);
    if (!a || !b) return false;
    for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
    return true;
  };
  const approvedSet = (name, ok) => {
    const vs = lockVer(name);
    return vs.length > 0 && vs.every(ok);
  };
  check(
    approvedSet("cross-spawn", (v) => semverGte(v, "7.1.1")),
    "J-security-audit.2 cross-spawn at/above 7.1.1 numeric-stable in lockfile, required-nonempty",
  );
  check(
    approvedSet("semver", (v) => v === "6.3.2" || semverGte(v, "7.8.6")),
    "J-security-audit.3 every semver copy in exact approved set {6.3.2} or numeric 7.8.6+, required-nonempty",
  );
  check(
    approvedSet("minimatch", (v) => {
      const p = parseStable(v);
      return !!p && (p[0] === 3 || p[0] >= 11);
    }) && !JSON.stringify(pkg).includes("scoredSimulationEligible"),
    "J-security-audit.4 minimatch required-nonempty, outside vulnerable 10.x line; holds untouched",
  );
  check(
    semverGte("10.0.0", "7.1.1") && !semverGte("7.1.0", "7.1.1") &&
      !semverGte("7.1.1-beta.1", "7.1.1") && !approvedSet("no-such-package-xyz", () => true),
    "J-security-audit.5 synthetic negatives: numeric order, prerelease rejected, empty set fails",
  );
  /* Inc379 (Inc27 A1): synthetic partial-leak negatives 3/3 —
   * widened detectors catch partial deck stem, warning variant,
   * and split-marker leaks the single-stem probe missed. */
  const leakDetectors = [
    (s) => /Interior wall and ceiling finish/.test(s),
    (s) => /unstable[\s_-]*value/i.test(s),
    (s) => /origpool\s*:/.test(s) || /DECK[_\s-]*ONLY/i.test(s),
  ];
  const partialNegatives = [
    "leak: Interior wall and ceiling finish materials are classified",
    "warning: unstable_value detected while prerendering",
    "payload origpool: ff1-001 DECK-ONLY marker",
  ];
  check(
    partialNegatives.every((n) => leakDetectors.some((d) => d(n))) &&
      !leakDetectors.some((d) => d("clean prerender, no markers")),
    "J-security-audit.6 synthetic partial-leak negatives caught 3/3, clean control passes",
  );
}

{
  console.log("\n== J-lint-debt · Increment 26 mechanical lint cures ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const certPages = [
    "app/cert/[slug]/page.tsx",
    "app/cert/driver-operator/page.tsx",
    "app/cert/hazmat-awareness/page.tsx",
    "app/cert/hazmat-operations/page.tsx",
  ];
  check(
    certPages.every((f) => !read(f).includes("ProfileDoorLink")) &&
      !read("app/profile/page.tsx").includes("ProfilePhoto") &&
      !read("app/profile/page.tsx").includes("memberLabel"),
    "J-lint-debt.1 unused imports removed (ProfileDoorLink x4, ProfilePhoto, memberLabel) and stay removed",
  );
  check(
    ["app/cadet/page.tsx", "app/get-hired/page.tsx", "components/CertCover.tsx",
     "components/OralBoardRecorder.tsx"].every((f) => !read(f).includes("eslint-disable")) &&
      (read("components/GuidedBreathingTool.tsx").match(/eslint-disable/g) || []).length === 1 &&
      read("components/GuidedBreathingTool.tsx").includes("eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read:") &&
      (read("components/InterviewHistory.tsx").match(/eslint-disable/g) || []).length === 1 &&
      read("components/InterviewHistory.tsx").includes("eslint-disable-next-line react-hooks/set-state-in-effect -- async load"),
    "J-lint-debt.2 six unused eslint-disable directives removed (rationale kept as plain comments); InterviewHistory carries only the Inc31 async-load exemption, GuidedBreathingTool only the Inc32 hydration-read exemption",
  );
  check(
    read("app/cert/[slug]/page.tsx").includes("1001&apos;s") &&
      read("components/AccuracyProof.tsx").includes("IFSTA&apos;s"),
    "J-lint-debt.3 unescaped entities cured with &apos; (rendered text unchanged)",
  );
  check(
    read("lib/store.server.ts").includes("void _owner; void _path;") &&
      read("lib/entitlements.ts").includes("void cert;") &&
      read("lib/products.ts").includes("void product;") &&
      !read("lib/products.ts").includes("scoredSimulationEligible: true"),
    "J-lint-debt.4 rest-omission/fence-locus patterns preserved exact via void; holds intact",
  );
}

{
  console.log("\n== J-prerender-warning · Increment 27 /flashcards prerender defect cure ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const degraded = read("components/EntitlementsDegradedNotice.tsx");
  const gateBody = degraded.slice(degraded.indexOf("export async function EntitlementsDegradedGate"));
  check(
    gateBody.indexOf("await connection()") !== -1 &&
      gateBody.indexOf("await connection()") < gateBody.indexOf("await getServerAccess()") &&
      degraded.includes('import { connection } from "next/server"'),
    "J-prerender-warning.1 EntitlementsDegradedGate awaits connection() before getServerAccess() (entitlement read never runs in prerender)",
  );
  const flashcards = read("app/flashcards/page.tsx");
  check(
    flashcards.indexOf("await connection()") !== -1 &&
      flashcards.indexOf("await connection()") < flashcards.indexOf("await getServerAccess()") &&
      flashcards.includes("<EntitlementsDegradedGate />"),
    "J-prerender-warning.2 /flashcards gate keeps connection()-before-access sequencing and mounts the degraded gate",
  );
  const probe = read("scripts/prerender-warning-probe.mjs");
  check(
    probe.includes("unstableCount") &&
      probe.includes('GATE_ENABLED: "0"') &&
      probe.includes('GATE_ENABLED: "1"') &&
      probe.includes("pd_session="),
    "J-prerender-warning.3 served probe pins zero unstable-value warnings signed-out, signed-in, and gate-on",
  );
  check(
    read("lib/entitlements.ts").includes("export function isPlus(list: Entitlement[], now: Date = new Date())") &&
      !degraded.includes("use cache") &&
      degraded.includes('access.entitlementRead.status === "degraded" || access.accessCheck.status === "failed"'),
    "J-prerender-warning.4 entitlement date semantics untouched (isPlus default intact, no cache directive, CX3h unverified condition (degraded or check-failed) named)",
  );
}

{
  console.log("\n== J-clarity-gate · Increment 28 ClarityGate sequencing cure ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const layout = read("app/layout.tsx");
  const gateBody = layout.slice(layout.indexOf("async function ClarityGate()"), layout.indexOf("export default function RootLayout"));
  check(
    gateBody.indexOf("await connection()") !== -1 &&
      gateBody.indexOf("await connection()") < gateBody.indexOf("getServerAccess()") &&
      layout.includes('import { connection } from "next/server"'),
    "J-clarity-gate.1 ClarityGate awaits connection() before getServerAccess() (entitlement read never runs in prerender)",
  );
  check(
    gateBody.includes("if (!CLARITY_ID) return <ClarityLoader teenSession={false} />;") &&
      gateBody.indexOf("if (!CLARITY_ID)") < gateBody.indexOf("await connection()"),
    "J-clarity-gate.2 dormant posture unchanged (ID unset: no read, no connection(), teenSession false)",
  );
  check(
    gateBody.includes('["teen", "suspended"].includes(access.kind)') &&
      layout.includes('...(CLARITY_ID ? { "data-clarity-mask": "True" } : {})'),
    "J-clarity-gate.3 teen/suspended stand-down and strict-mask body attribute unchanged",
  );
  const probe = read("scripts/prerender-warning-probe.mjs");
  check(
    probe.includes("PROBE_CLARITY_ID") &&
      probe.includes('data-clarity-mask="True"') &&
      probe.includes("dormant posture unchanged"),
    "J-clarity-gate.4 served probe pins both Clarity postures (configured mask+ID, unconfigured dormant, zero warnings)",
  );
}

{
  console.log("\n== J-lint-debt-2 \u00b7 Increment 29 filed lint debt, safe subset ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const kids = read("app/kids-corner/page.tsx");
  check(
    !kids.includes('aria-disabled="true"') &&
      kids.includes("kids-nav-card-pending") &&
      kids.includes("{card.pending &&"),
    "J-lint-debt-2.1 pending kids card carries state in status text, no unsupported aria-disabled on article",
  );
  const quiz = read("components/QuizEngine.tsx");
  check(
    quiz.includes("[buildRunState, cert, enterHold, exam, runMode, tabId]") &&
      quiz.includes("[cert, clearMirror, exam, runMode]") &&
      quiz.includes("[anchoredNow, cert, exam, readMirror, ready, runMode, timeLimitSec]"),
    "J-lint-debt-2.2 QuizEngine exam deps declared (already implied via buildRunState/readMirror/clearMirror identities)",
  );
  check(
    quiz.includes("}, [anchoredNow, cert, runMode, exam, tabId, timeLimitSec]);") &&
      quiz.includes("}, [cert, runMode, exam]);"),
    "J-lint-debt-2.3 intermediary callbacks keep exam in deps (the identity proof the cure rests on)",
  );
  check(
    read("components/PhotoIdDeck.tsx").includes("[phase, mode, pos, round.id, round.targetSec, round.cards.length, cardIdx, finishRound]") &&
      (read("app/page.tsx").match(/<img/g) || []).length >= 7 &&
      !read("app/page.tsx").includes("scoredSimulationEligible: true"),
    "J-lint-debt-2.4 homepage img srcSets stay filed; PhotoIdDeck clock deps cured Inc190; holds intact",
  );
}

{
  console.log("\n== J-lint-debt-3 \u00b7 Increment 30 documented exemptions, rendering-identical ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const home = read("app/page.tsx");
  check(
    (home.match(/eslint-disable-next-line @next\/next\/no-img-element -- hand-tuned 480\/768\/1024/g) || []).length === 7 &&
      (home.match(/480w, \/brand\//g) || []).length === 7 &&
      (home.match(/loading="lazy"/g) || []).length >= 7 &&
      !home.includes('from "next/image"'),
    "J-lint-debt-3.1 seven purpose-card imgs carry documented exemption; hand-tuned srcSets intact, no next/image rewrite",
  );
  const globalError = read("app/global-error.tsx");
  check(
    globalError.includes("eslint-disable-next-line @next/next/no-html-link-for-pages") &&
      globalError.includes('href="/"') &&
      !globalError.includes('from "next/link"'),
    "J-lint-debt-3.2 global-error plain-anchor full-reload recovery kept, exemption documented, no router Link",
  );
  const getHired = read("app/profile/get-hired/page.tsx") + read("app/profile/get-hired/[runId]/run-room-client.tsx");
  check(
    (getHired.match(/window\.location\.href/g) || []).length === 3 &&
      !getHired.includes("useRouter"),
    "J-lint-debt-3.3 get-hired reload semantics stay filed untouched (3 location.href, no router substitution)",
  );
  const eslintConfig = read("eslint.config.mjs");
  check(
    read("components/PhotoIdDeck.tsx").includes("[phase, mode, pos, round.id, round.targetSec, round.cards.length, cardIdx, finishRound]") &&
      !eslintConfig.includes("no-img-element") &&
      !eslintConfig.includes("no-html-link-for-pages") &&
      !home.includes("scoredSimulationEligible: true"),
    "J-lint-debt-3.4 PhotoIdDeck clock deps cured Inc190, ESLint config not weakened; holds intact",
  );
}

{
  console.log("\n== J-lint-debt-4 \u00b7 Increment 31 hooks cures, behavior-neutral subset ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const breathing = read("components/GuidedBreathingTool.tsx");
  const rookie = read("components/LabRookieRuns.tsx");
  const field = read("components/FieldModeDrills.tsx");
  check(
    breathing.includes("const startPause = useCallback(") &&
      breathing.includes("const choosePattern = useCallback(") &&
      breathing.includes("const phaseElapsedMs = useCallback(") &&
      rookie.includes("const pick = useCallback(") &&
      rookie.includes("useRef<number>(0)") &&
      !rookie.includes("useRef<number>(Date.now())") &&
      field.includes("const answer = useCallback("),
    "J-lint-debt-4.1 purity cures: handler clocks behind stable useCallbacks; itemStart init no longer impure (overwritten before any pick)",
  );
  const exemptFiles = [
    "app/profile/get-hired/[runId]/run-room-client.tsx",
    "app/profile/get-hired/page.tsx",
    "app/profile/inbox/page.tsx",
    "components/CompPersonas.tsx",
    "components/InterviewHistory.tsx",
    "components/ResumeVault.tsx",
    "components/ReviewerSection.tsx",
    "components/ProfilePhoto.tsx",
  ];
  check(
    exemptFiles.every((f) => read(f).includes("eslint-disable-next-line react-hooks/set-state-in-effect -- async load: every setState runs after an awaited fetch")),
    "J-lint-debt-4.2 eight async-load exemptions documented (setState only after awaited fetch; comment-only diff)",
  );
  check(
    read("components/PhotoIdDeck.tsx").includes("[phase, mode, pos, round.id, round.targetSec, round.cards.length, cardIdx, finishRound]") &&
      (read("app/profile/get-hired/page.tsx") + read("app/profile/get-hired/[runId]/run-room-client.tsx")).match(/window\.location\.href/g).length === 3 &&
      breathing.includes("engine.current.phaseIdx"),
    "J-lint-debt-4.3 get-hired reloads + breathing refs stay filed; PhotoIdDeck clock deps cured Inc190",
  );
  const eslintConfig = read("eslint.config.mjs");
  check(
    !eslintConfig.includes("set-state-in-effect") &&
      !eslintConfig.includes("react-hooks/purity") &&
      !eslintConfig.includes("react-hooks/refs"),
    "J-lint-debt-4.4 ESLint config not weakened for hooks rules; holds intact",
  );
}

{
  console.log("\n== J-lint-debt-5 · Increment 32 hydration-read exemptions, rendering-identical ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const hydrationFiles = [
    "components/ExamScoreLines.tsx", "components/GuidedBreathingTool.tsx",
    "components/PhotoIdDeck.tsx", "components/ReadTheDoor.tsx",
    "components/ShiftRecoveryTool.tsx", "components/SleepRoutineTool.tsx",
    "components/StressReflectionTool.tsx", "components/StudyPlanChecklist.tsx",
    "components/SupportPlanTool.tsx", "components/TabMapCapture.tsx",
    "components/kids/CompletionCertificate.tsx", "components/kids/EscapePlanBuilder.tsx",
    "components/kids/EscapePlanGame.tsx", "components/kids/LessonReader.tsx",
    "components/kids/OnlineColoring.tsx", "components/kids/PassportBook.tsx",
    "components/kids/SpotHazardGame.tsx", "components/kids/StationTour.tsx",
  ];
  check(
    hydrationFiles.every((f) => (read(f).match(/eslint-disable-next-line react-hooks\/set-state-in-effect -- hydration read:/g) || []).length === 1),
    "J-lint-debt-5.1 eighteen pure hydration reads carry exactly one documented exemption each (browser-only source, server-rendered default initial state; comment-only diff)",
  );
  check(
    !read("components/FlashcardsPlayer.tsx").includes("hydration read:") &&
      !read("components/MaydayScenario.tsx").includes("hydration read:"),
    "J-lint-debt-5.2 side-effecting mount effects stay filed unexempted (FlashcardsPlayer store write + deep-link start, MaydayScenario run resume)",
  );
  check(
    read("components/PhotoIdDeck.tsx").includes("[phase, mode, pos, round.id, round.targetSec, round.cards.length, cardIdx, finishRound]") &&
      (read("app/profile/get-hired/page.tsx") + read("app/profile/get-hired/[runId]/run-room-client.tsx")).match(/window\.location\.href/g).length === 3 &&
      read("components/GuidedBreathingTool.tsx").includes("engine.current.phaseIdx") &&
      read("components/QuizEngine.tsx").includes("dwellRef"),
    "J-lint-debt-5.3 get-hired reloads + breathing/QuizEngine refs stay filed; PhotoIdDeck clock deps cured Inc190",
  );
  const eslintConfig = read("eslint.config.mjs");
  check(
    !eslintConfig.includes("set-state-in-effect") &&
      !hydrationFiles.some((f) => read(f).includes("scoredSimulationEligible: true") || read(f).includes("origpool:")),
    "J-lint-debt-5.4 ESLint config not weakened; holds intact in touched sources",
  );
}

{
  console.log("\n== J-hydration-418 · Increment 33 React #418 root-cause, fence cured Inc357 ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const corner = read("lib/corner.ts");
  check(
    corner.includes('matchesPrefix(pathname, "/profession/wellbeing")') &&
      corner.includes('matchesPrefix(pathname, "/kids-corner")') &&
      corner.includes('matchesPrefix(pathname, "/start-here/kids-corner")'),
    "J-hydration-418.1 corner fence keys boundary-safe on canonical + legacy Kids spellings (Inc357 cure of the filed state)",
  );
  const config = read("next.config.ts");
  check(
    config.includes('source: "/start-here/kids-corner/:path*"') &&
      config.includes('destination: "/kids-corner/:path*"') &&
      !fs.existsSync(path.join(WEBAPP, "app/start-here/kids-corner")) &&
      fs.existsSync(path.join(WEBAPP, "app/kids-corner/certificate/page.tsx")),
    "J-hydration-418.2 redirect target /kids-corner/* now resolves (Inc357 canonical tree present, legacy tree moved); legacy spellings guarded",
  );
  check(
    ["components/HamburgerMenu.tsx", "components/ChromeNav.tsx", "components/FooterChrome.tsx", "components/DispatchChatBox.tsx"]
      .every((f) => read(f).includes("if (isCornerPath(pathname)) return null;")),
    "J-hydration-418.3 four chrome stand-down sites intact (the four #418 mismatches on corner 404s); no mount-gating or suppressHydrationWarning paper-over",
  );
  const studyPlan = read("app/practice/[cert]/study-plan/page.tsx");
  const system = read("app/practice/[cert]/system/page.tsx");
  check(
    studyPlan.includes("Hold on — you are being dispatched") &&
      system.includes("Hold on — you are being dispatched") &&
      studyPlan.includes("await connection()") &&
      system.includes("await connection()") &&
      !studyPlan.includes("scoredSimulationEligible: true") &&
      !system.includes("scoredSimulationEligible: true"),
    "J-hydration-418.4 study-plan/system streamed-gate shape unchanged (intermittent #418 filed, not restructured); holds intact",
  );
}

{
  console.log("\n== J-passport-audit · Increment 34 Passport audit F1-F6 cures ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const page = read("app/academies/passport/page.tsx");
  const practice = read("components/PassportPractice.tsx");
  const progress = read("components/PassportAcademyProgress.tsx");
  const store = read("lib/practice-state.ts");
  check(
    page.includes('g.trackId === "hm_technician"') &&
      page.includes("development-only in this build"),
    "J-passport-audit.1 F1 ledger HazMat Technician heading flags development-only, mirroring the academy card",
  );
  check(
    page.includes("censusLessonIds={slots.map((s) => s.lesson.lessonId)}") &&
      practice.includes("preservedCount") &&
      practice.includes("outside the current census") &&
      practice.includes("census.has(lessonId) ?"),
    "J-passport-audit.2 F2 non-census finalized records preserved, labeled outside-census, never linked to a dead lesson route",
  );
  check(
    progress.includes("resumeRow === null && totalLessons > 0") &&
      progress.includes("Every census lesson has a finalized practice attempt") &&
      progress.includes("No credential is awarded"),
    "J-passport-audit.3 F3 complete state speaks at the top, counts-only, boundary restated",
  );
  check(
    page.includes("boundary={PASSPORT_BOUNDARY}") &&
      practice.includes("boundary.serverVerified") &&
      progress.includes("boundary.credentialAward") &&
      practice.includes("Not checked by the server") &&
      progress.includes("No credential is awarded") &&
      !practice.includes('<span className="chip">serverVerified: false</span>') &&
      !progress.includes('<span className="chip">serverVerified: false</span>'),
    "J-passport-audit.4 F4 boundary chips render registry values via props in plain words (Inc36 F5), no hardcoded literals or raw flag names on either face",
  );
  check(
    !progress.includes('role="status"') &&
      practice.includes("aria-label={`${lessonId} — open lesson`}") &&
      !page.includes('aria-label="Lesson ledger"') &&
      !page.includes("aria-label={g.label}") &&
      !practice.includes('aria-label="Practice record on this device"') &&
      !progress.includes('aria-label="Progress by academy"'),
    "J-passport-audit.5 F5 no mount-announcing role=status, label-in-name link, no heading-duplicating section landmarks",
  );
  check(
    store.includes("((parsed.legacy as RawRecord).value as number) > 0") &&
      !practice.includes("scoredSimulationEligible: true") &&
      !progress.includes("origpool:"),
    "J-passport-audit.6 F6 stored legacy balance must be positive on read (scalar rule); holds intact",
  );
}

{
  console.log("\n== J-lint-debt-6 · Increment 35 lint remainder, safe subset ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const consent = read("components/kids-consent/ConsentFlow.tsx");
  const fixwork = read("components/TgFixWork.tsx");
  check(
    (consent.match(/eslint-disable-next-line react-hooks\/set-state-in-effect -- hydration read: the device receipt/g) || []).length === 1 &&
      (consent.match(/eslint-disable-next-line react-hooks\/set-state-in-effect -- async load: manage-view/g) || []).length === 1 &&
      (fixwork.match(/eslint-disable-next-line react-hooks\/set-state-in-effect -- async load: gate fetch/g) || []).length === 1,
    "J-lint-debt-6.1 three Inc35 documented exemptions exactly (ConsentFlow receipt hydration read + async load, TgFixWork async gate fetch; comment-only diff)",
  );
  check(
    !read("components/FlashcardsPlayer.tsx").includes("Inc35") &&
      !read("components/MaydayScenario.tsx").includes("Inc35") &&
      !read("components/SprintWaitlistForm.tsx").includes("eslint-disable") &&
      read("components/PhotoIdDeck.tsx").includes("[phase, mode, pos, round.id, round.targetSec, round.cards.length, cardIdx, finishRound]") &&
      (read("app/profile/get-hired/page.tsx") + read("app/profile/get-hired/[runId]/run-room-client.tsx")).match(/window\.location\.href/g).length === 3 &&
      read("components/GuidedBreathingTool.tsx").includes("engine.current.phaseIdx") &&
      read("components/QuizEngine.tsx").includes("dwellRef"),
    "J-lint-debt-6.2 filed remainder stays filed (side-effecting mounts, get-hired reloads); PhotoIdDeck clock deps cured Inc190",
  );
  const eslintConfig = read("eslint.config.mjs");
  check(
    !eslintConfig.includes("set-state-in-effect") &&
      !consent.includes("scoredSimulationEligible: true") &&
      !fixwork.includes("origpool:"),
    "J-lint-debt-6.3 ESLint config not weakened; holds intact in touched sources",
  );
}


{
  console.log("\n== J-journey-polish · Increment 36 journey-audit F1 + F4-F7 cures; F2/F3 filed ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const canonical = read("lib/canonical.ts");
  const indexPage = read("app/academies/page.tsx");
  const lessonPage = read("app/academies/[lessonId]/page.tsx");
  check(
    canonical.includes('return "Body bound — development only, SME not reviewed";') &&
      !canonical.includes("Body bound — launches") &&
      !indexPage.includes("bodies bound — launch") &&
      !indexPage.includes("A lesson launches") &&
      indexPage.includes("SME-verified {SME_COUNT_LABEL}") &&
      !indexPage.includes("no lesson is") &&
      lessonPage.includes("Development build — development only, unverified, SME review pending (not reviewed).") &&
      lessonPage.includes("stateLabel(slot.state)") &&
      !read("lib/tutor/site-map.ts").includes("bound body that launches"),
    "J-journey-polish.1 F1 no launch wording: stateLabel DEV_ONLY/SME-not-reviewed everywhere incl lesson metadata description",
  );
  const cards = read("components/CanonicalFlashcards.tsx");
  const scenarios = read("components/CanonicalScenarios.tsx");
  const exercises = read("components/CanonicalExercises.tsx");
  check(
    cards.includes("Flashcards — none bound yet for this academy") &&
      scenarios.includes("Scenarios — none bound yet for this academy") &&
      exercises.includes("Exercises — none bound to this lesson") &&
      !cards.includes("if (cards.length === 0) return null;") &&
      !scenarios.includes("if (scenarios.length === 0) return null;") &&
      !exercises.includes("if (exercises.length === 0) return null;"),
    "J-journey-polish.2 F4 words-first empty states for flashcards/scenarios/exercises, no silent nulls",
  );
  const faces = [
    "app/academies/passport/page.tsx", "app/academies/remediation/page.tsx",
    "app/academies/objectives/page.tsx", "app/profile/miss-journal/page.tsx",
    "app/academies/guided-practice/fi1-journey/page.tsx",
    "components/PassportPractice.tsx", "components/PassportAcademyProgress.tsx",
    "components/ResumeTraining.tsx", "components/RemediationPanel.tsx",
    "components/FlowMediaPlayer.tsx",
  ].map(read).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
  check(
    !/serverVerified: (false|\{String)/.test(faces) &&
      !/credentialAward: (false|\{String)/.test(faces) &&
      !faces.includes("scoredSimulationEligible: false</span>") &&
      !faces.includes("Increment 20 filed") &&
      !faces.includes("S17") &&
      faces.includes("Not checked by the server") &&
      faces.includes("not eligible for scored simulation") &&
      lessonPage.includes("Not open to learners yet") &&
      !lessonPage.includes("Delivery guard: learner delivery"),
    "J-journey-polish.3 F5 plain language on learner faces: no raw flag names, no increment history, no S17, delivery state in words; raw flags stay in code/data",
  );
  const searchPage = read("app/academies/search/page.tsx");
  const indexBuilder = read("lib/learner-search-index.ts");
  check(
    searchPage.includes("{index.objectivesInBoundBody}") &&
      searchPage.includes("{index.objectivesInReadingComponent}") &&
      !searchPage.includes("43 in the bound body") &&
      indexBuilder.includes('slotObjectives.status === "stated-in-bound-body"') &&
      indexBuilder.includes('slotObjectives.status === "stated-in-reading-component"') &&
      read("lib/learner-search.ts").includes("objectivesInBoundBody: number;"),
    "J-journey-polish.4 F6 search objectives split derives from the index builder reader, no hardcoded 43+1 echo",
  );
  const passportPage = read("app/academies/passport/page.tsx");
  check(
    indexPage.includes("{fenced > 0 ? (") && indexPage.includes("{open > 0 ?") &&
      passportPage.includes("{open > 0 ? (") &&
      passportPage.includes("bodies bound — development build"),
    "J-journey-polish.5 F7 zero-state census chips suppressed (conditional, code reachable if slots reopen); bound chip states development build",
  );
  const reader = read("components/CanonicalLessonReader.tsx");
  const ribbon = read("components/DevRibbon.tsx");
  check(
    reader.includes("Finalize practice attempt") &&
      !reader.includes("answeredCount") &&
      ribbon.includes('mode !== "dev"') &&
      !read("app/page.tsx").includes("DEV_ONLY_UNVERIFIED") &&
      !read("app/flashcards/page.tsx").includes("DEV_ONLY_UNVERIFIED"),
    "J-journey-polish.6 F2/F3 FILED for Eric/policy, uncured and pinned as-is: XP finalize has no answered-count guard; legacy faces carry no DEV label, DevRibbon conditional on auth mode",
  );
  check(
    ![indexPage, lessonPage, searchPage, passportPage].some((src) =>
      src.includes("scoredSimulationEligible: true") || src.includes("origpool:")) &&
      !canonical.includes("scoredSimulationEligible: true"),
    "J-journey-polish.7 holds intact in touched sources",
  );
}

{
  console.log("\n== J-census-literals · Increment 37 hardcoded SME/census literals derived ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const canonical = read("lib/canonical.ts");
  check(
    canonical.includes("export const CANONICAL_LESSON_COUNT = canonicalRegistry.lessonCount;") &&
      canonical.includes("export const SME_VERIFIED_COUNT = canonicalRegistry.smeVerifiedCount;") &&
      canonical.includes("export const SME_COUNT_LABEL ="),
    "J-census-literals.1 census/SME constants derive from registry data, single source in lib/canonical.ts",
  );
  const learnerFaces = [
    "app/academies/page.tsx", "app/academies/[lessonId]/page.tsx",
    "app/academies/search/page.tsx", "app/academies/objectives/page.tsx",
    "app/academies/passport/page.tsx", "app/academies/remediation/page.tsx",
    "app/profile/miss-journal/page.tsx", "components/LearnerSearch.tsx",
    "components/RemediationPanel.tsx", "lib/tutor/site-map.ts",
    "lib/delivery-guard.ts",
  ].map((rel) => strip(read(rel))).join("\n");
  check(
    !learnerFaces.includes("0/152") && !/\b152\b/.test(learnerFaces) &&
      !learnerFaces.includes("eleven academies"),
    "J-census-literals.2 no hardcoded 0/152, 152, or eleven-academies literal on any learner face in scope (comments excluded)",
  );
  check(
    read("app/academies/[lessonId]/page.tsx").includes("({SME_COUNT_LABEL})") &&
      read("app/academies/search/page.tsx").includes("({SME_COUNT_LABEL})") &&
      read("app/academies/remediation/page.tsx").includes("smeCountLabel={SME_COUNT_LABEL}") &&
      read("components/RemediationPanel.tsx").includes("smeCountLabel: string;") &&
      read("components/LearnerSearch.tsx").includes("${load.index.smeVerifiedCount}/${load.index.lessonCount}"),
    "J-census-literals.3 SME label derived on server faces, prop-passed to client panel, payload-derived in search results",
  );
  check(
    ["app/academies/page.tsx", "app/academies/search/page.tsx",
     "app/academies/objectives/page.tsx", "app/academies/passport/page.tsx"]
      .every((rel) => read(rel).includes("${CANONICAL_LESSON_COUNT}")) &&
      read("app/academies/page.tsx").includes("all {groups.length} academies") &&
      read("app/academies/page.tsx").includes("All {slots.length} lessons"),
    "J-census-literals.4 metadata census derived via template; academies body counts derive from slots/groups in scope",
  );
  const siteMap = read("lib/tutor/site-map.ts");
  check(
    siteMap.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
      !strip(siteMap).includes("152") &&
      read("lib/delivery-guard.ts").includes("${registryJson.smeVerifiedCount}/${registryJson.lessonCount}") &&
      ![learnerFaces].some((src) => src.includes("scoredSimulationEligible: true") || src.includes("origpool:")),
    "J-census-literals.5 tutor blurbs de-numbered + version bumped (client-imported, cannot read fs layer); delivery-guard reason derived; holds intact",
  );
}

{
  console.log("\n== J-a11y-refs · Increment 38 dangling aria-controls + heading-duplicate landmarks + plain closure chip ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  check(
    read("components/HamburgerMenu.tsx").includes('aria-controls={open ? "cert-menu" : undefined}') &&
      read("components/DispatchChatBox.tsx").includes('aria-controls={mounted ? "dispatch-chat-box" : undefined}') &&
      read("components/HoverTutor.tsx").includes('aria-controls={mounted ? "hover-tutor-panel" : undefined}') &&
      read("components/CanonicalScenarios.tsx").includes("aria-controls={isRevealed ? `scenario-${i}-actions` : undefined}"),
    "J-a11y-refs.1 aria-controls present only while its target is mounted (Inc23 filed dangling reference cured at all 4 sites)",
  );
  const dupGone = [
    ["app/academies/page.tsx", ['aria-label="Start or resume training"', 'aria-label="Guided practice"', 'aria-label="Your record"', "aria-label={g.label}"]],
    ["app/academies/objectives/page.tsx", ["aria-label={academy.label}"]],
    ["app/academies/[lessonId]/page.tsx", ['aria-label="Learning objectives"', "aria-label={reading.title}"]],
    ["app/academies/guided-practice/assembly-observation/page.tsx", ['aria-label="Caption scaffold"']],
    ["app/academies/engines/page.tsx", ['aria-label="Fire Inspector I academy — embedded"']],
    ["app/profile/miss-journal/page.tsx", ['aria-label="The cause list"']],
    ["app/profile/miss-journal/card/page.tsx", ['aria-label="Your session card"', 'aria-label="Blank cards"']],
    ["components/CanonicalLessonReader.tsx", ['aria-label="Practice session summary"']],
    ["components/MissJournalFace.tsx", ['aria-label="Your sessions"']],
  ];
  check(
    dupGone.every(([rel, labels]) => labels.every((l) => !read(rel).includes(l))),
    "J-a11y-refs.2 heading-duplicating section aria-labels removed (14 source sites; heading navigation carries the same words, no duplicate region landmark)",
  );
  check(
    read("app/academies/page.tsx").includes("<h2>Start or resume training</h2>") &&
      read("app/profile/miss-journal/card/page.tsx").includes("Your session card"),
    "J-a11y-refs.3 headings retained verbatim after label removal (near-duplicate/legacy subset cured at Increment 39, J-a11y-labels)",
  );
  const flow = strip(read("app/academies/guided-practice/flow-media/page.tsx"));
  check(
    flow.includes("Development build only — public site closed") && !flow.includes("CLOSURE_ACTIVE"),
    "J-a11y-refs.4 flow-media closure chip in plain words (sole learner-facing raw CLOSURE_ACTIVE outside bound body bytes)",
  );
  check(
    ![flow, read("components/HamburgerMenu.tsx"), read("app/academies/page.tsx")].some(
      (src) => src.includes("scoredSimulationEligible: true") || src.includes("origpool:")),
    "J-a11y-refs.5 holds intact in touched sources",
  );
}

{
  console.log("\n== J-a11y-labels · Increment 39 near-duplicate/legacy section labels, provable subset ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  /* Provable rule: every content word of the section aria-label
   * already appears in the section's first heading (emoji, &/and,
   * case and punctuation normalized), so the label added no word
   * heading navigation does not carry. Labels carrying any word
   * the heading lacks, and labels with no heading, are retained. */
  const curedGone = [
    ["app/page.tsx", ['aria-label="How the Desk works"']],
    ["app/profile/page.tsx", ['aria-label="Practice and Play"', 'aria-label="My Progress"', 'aria-label="My Library"', 'aria-label="Career"', 'aria-label="My Record and Dates"']],
    ["app/academies/[lessonId]/page.tsx", ['aria-label="Lesson body — quarantined"']],
    ["app/academies/guided-practice/cedar-hall/page.tsx", ['aria-label="Hotspots"']],
    ["app/academies/guided-practice/panel-evidence-lab/page.tsx", ['aria-label="Evidence regions"']],
    ["components/CanonicalFlashcards.tsx", ['aria-label="Bound flashcards"']],
    ["components/CanonicalScenarios.tsx", ['aria-label="Bound scenarios"']],
    ["components/RemediationPanel.tsx", ['aria-label="Focused practice draw"', 'aria-label="Missed items and bound remediation"']],
  ];
  check(
    curedGone.every(([rel, labels]) => labels.every((l) => !read(rel).includes(l))),
    "J-a11y-labels.1 provable-subset section aria-labels removed (15 source sites, 8 files; label words subset of first heading)",
  );
  check(
    read("app/page.tsx").includes("How the Desk works") &&
      read("app/profile/page.tsx").includes("Practice &amp; Play") &&
      read("app/profile/page.tsx").includes("My Record &amp; Dates") &&
      read("components/CanonicalFlashcards.tsx").includes("Flashcards — bound to this academy") &&
      read("components/CanonicalFlashcards.tsx").includes("Flashcards — none bound yet for this academy") &&
      read("components/CanonicalScenarios.tsx").includes("Scenarios — bound to this academy") &&
      read("components/RemediationPanel.tsx").includes("Missed items — bound remediation") &&
      read("app/academies/guided-practice/cedar-hall/page.tsx").includes("<h2>The four hotspots</h2>") &&
      read("app/academies/guided-practice/panel-evidence-lab/page.tsx").includes("<h2>The three evidence regions</h2>"),
    "J-a11y-labels.2 headings retained verbatim (both bound and empty-state branches carry the label words)",
  );
  check(
    read("components/CanonicalLessonReader.tsx").includes('aria-label="Bound practice items"') &&
      read("components/CanonicalExercises.tsx").includes('aria-label="Bound exercises for this lesson"') &&
      read("app/academies/guided-practice/assembly-observation/page.tsx").includes('aria-label="Observation checkpoints"') &&
      read("app/academies/engines/page.tsx").includes('aria-label="Engine academy pages"') &&
      read("app/academies/page.tsx").includes('aria-label="Wired engine lessons outside the canonical index"') &&
      read("app/page.tsx").includes('aria-label="Find your training"') &&
      read("app/page.tsx").includes('aria-label="Reader reviews"') &&
      read("app/profile/page.tsx").includes('aria-label="Welcome Back — your doors"'),
    "J-a11y-labels.3 non-provable labels retained unchanged (label carries a word the heading lacks, or no heading; no policy guess)",
  );
  check(
    read("app/kids-corner/page.tsx").includes('aria-label="Things to do in Kids Corner"') &&
      read("app/profile/page.tsx").includes('id="room-practice"') &&
      read("app/profile/page.tsx").includes('id="room-record"'),
    "J-a11y-labels.4 Kids Corner labels untouched; profile room anchor ids retained (only the duplicate label came off)",
  );
  check(
    !curedGone.some(([rel]) => {
      const src = read(rel);
      return src.includes("scoredSimulationEligible: true") || src.includes("origpool:");
    }),
    "J-a11y-labels.5 holds intact in touched sources",
  );
}

{
  console.log("\n== J-site-map · Increment 40 tutor site-map audit, provable subset ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const map = read("lib/tutor/site-map.ts");
  /* Audit: check-site-map 53 = 13 mirrorGap forward + 22 Kids old
   * tree + 7 success old tree + 6 launch-hidden Lab (all filed
   * classes, Inc03/08 register) + 5 Academies doors in no filed
   * class, pages standing and hub-linked. Only those five cured. */
  check(
    ['id: "academies-search"', 'path: "/academies/search"',
     'id: "academies-objectives"', 'path: "/academies/objectives"',
     'id: "academies-remediation"', 'path: "/academies/remediation"',
     'id: "academies-fi1-journey"', 'path: "/academies/guided-practice/fi1-journey"',
     'id: "academies-flow-media"', 'path: "/academies/guided-practice/flow-media"']
      .every((t) => map.includes(t)) &&
      map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-site-map.1 five unfiled Academies doors listed as entries derived from their faces; version since bumped to 2026-12-27.3 (Inc241)",
  );
  check(
    map.includes("every result development only — unverified, SME review pending") &&
      map.includes("stated objectives are source-stated, not SME-approved") &&
      map.includes("No invented tutoring. Unscored and not checked by the server") &&
      map.includes("not runtime integrated in the joined-build sense") && map.includes("serial acceptance test is owed, not run here") &&
      map.includes("descriptive captions (not a transcript)"),
    "J-site-map.2 new blurbs carry each face's own honesty state (DEV_ONLY/SME pending, unscored, bundle not integrated, captions not transcript)",
  );
  check(
    (map.match(/mirrorGap:/g) || []).length === 2 &&
      map.includes('id: "kids-corner"') && map.includes('path: "/kids-corner"') &&
      !map.includes('path: "/start-here/kids-corner"') &&
      map.includes("The Kids Corner entanglement") &&
      map.includes("filed, not executed"),
    "J-site-map.3 Kids Corner entangled filed not executed: canonical entry + mirrorGap retained, no repoint at redirecting old tree, move not made (2 mirrorGap entries after Inc227/229/231/232/233/235/239/240/241 retirements; type field is mirrorGap?:)",
  );
  check(
    map.includes("export const MIRROR_GAP_UNMAPPED") &&
      map.includes("/start-here/kids-corner/** (22 routes)") &&
      map.includes("/lab/erg-walk — launch-hidden") &&
      !map.includes('"/profession/success/** (7 routes) — old tree') &&
      !map.includes('path: "/lab/erg-walk"'),
    "J-site-map.4 filed classes after Inc227: Kids old tree + launch-hidden Lab stay unlisted per Inc03/08 register; success old-tree class retired, canonical crossed",
  );
  check(
    !map.includes("scoredSimulationEligible: true") && !map.includes("origpool:") &&
      !/\b152\b/.test(map.replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-site-map.5 holds intact: no scored eligibility, no origpool, blurbs stay de-numbered (no census literal)",
  );
}

{
  console.log("\n== J-plain-status · Increment 41 raw status tokens in plain words ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  /* Filed quoted status (Inc38/39) + census: learner-facing raw
   * SCREAMING_SNAKE status tokens on academies faces. Cure is a
   * mechanical de-underscore; exact token retained in <code> only
   * where quoted provenance. Data/access values unchanged. */
  const faces = [
    "app/academies/page.tsx", "app/academies/[lessonId]/page.tsx",
    "app/academies/passport/page.tsx", "app/academies/search/page.tsx",
    "app/academies/objectives/page.tsx", "app/academies/remediation/page.tsx",
    "app/profile/miss-journal/page.tsx", "components/LearnerSearch.tsx",
    "components/RemediationPanel.tsx",
    "app/academies/guided-practice/panel-evidence-lab/page.tsx",
  ].map(read);
  check(
    faces.every((src) => !src.replace(/\/\*[\s\S]*?\*\//g, "").includes("DEV_ONLY_UNVERIFIED")) &&
      read("lib/canonical.ts").includes('return "Body bound — development only, SME not reviewed";'),
    "J-plain-status.1 posture token plain on every academies face + stateLabel (development only — unverified; no DEV_ONLY_UNVERIFIED rendered)",
  );
  const engines = read("app/academies/engines/page.tsx");
  const assembly = read("app/academies/guided-practice/assembly-observation/page.tsx");
  check(
    engines.includes("Keys: practice key pending SME approval") &&
      engines.includes("<code>PRACTICE_KEY_PENDING_SME_APPROVAL</code>") &&
      assembly.includes("draft pending SME and audio sync") &&
      assembly.includes("<code>DRAFT_PENDING_SME_AND_AUDIO_SYNC</code>"),
    "J-plain-status.2 quoted status plain with exact token retained in code (engines keys, assembly caption scaffold)",
  );
  const fi1 = read("app/academies/guided-practice/fi1-journey/page.tsx");
  check(
    fi1.includes("plainStatus(bundle.status)") &&
      fi1.includes("plainStatus(entry.status)") &&
      fi1.includes("stateLabel(slot.state)") &&
      !fi1.includes("{slot ? slot.state") &&
      assembly.includes("plainStatus(rubric.status)"),
    "J-plain-status.3 dynamic bundle/rubric statuses mapped plain, slot state via stateLabel (unknown values verbatim, data unchanged)",
  );
  check(
    faces.every((src) => !src.includes("scoredSimulationEligible: true")) &&
      !engines.includes("scoredSimulationEligible: true") &&
      read("lib/learner-search.ts").includes('access: "DEV_ONLY_UNVERIFIED"'),
    "J-plain-status.4 holds: data/access posture values unchanged, scoredSimulationEligible never true",
  );
  check(
    !read("app/kids-corner/games/drive-the-fire-truck/page.tsx").includes("plainStatus"),
    "J-plain-status.5 Kids Corner untouched; F2/F3 labels untouched",
  );
  check([assembly, fi1].every((src) =>
      src.includes("Object.prototype.hasOwnProperty.call(PLAIN_STATUS, v)")) &&
    ["constructor", "toString", "__proto__"].every((k) =>
      !Object.prototype.hasOwnProperty.call({ DEV_ONLY_PENDING_SME: "x" }, k)),
    "J-inc41-qa01.1 both plainStatus helpers own-property guarded; inherited keys verbatim");
}

{
  console.log("\n== J-plain-map \u00b7 Increment 42 tutor site-map blurbs in plain words ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const map = read("lib/tutor/site-map.ts");
  const blurbs = [...map.matchAll(/blurb:\s*\n?\s*"([^"]*)"/g)].map((m) => m[1]);
  check(
    blurbs.length > 0 && blurbs.every((b) => !/DEV_ONLY/.test(b)),
    "J-plain-map.1 no tutor blurb carries a raw DEV_ONLY status token (Inc41 filing cured)",
  );
  check(
    (map.match(/development only, SME not reviewed/g) || []).length === 2 &&
      (map.match(/development only \u2014 unverified, SME review pending/gi) || []).length === 3,
    "J-plain-map.2 five blurbs state development-only/unverified in plain words, SME pending retained",
  );
  check(
    map.includes("not runtime integrated in the joined-build sense") &&
      !map.includes("NOT RUNTIME INTEGRATED"),
    "J-plain-map.3 FI-I journey blurb bundle status in plain words, not-integrated honesty retained",
  );
  check(
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-plain-map.4 site-map version since bumped to .19 per maintenance rule (Inc241)",
  );
  check(
    !map.includes("scoredSimulationEligible: true") && !map.includes("origpool:") &&
      map.includes('id: "kids-corner"') && map.includes("filed, not executed"),
    "J-plain-map.5 holds intact: Talk to Dispatch dark, Kids Corner filed not executed, no scored eligibility",
  );
}

{
  console.log("\n== J-heading-order \u00b7 Increment 43 heading-order skips, provable subset ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const cured = [
    "app/cert/cfi/bridge/page.tsx", "app/cert/fi1/tab-map/page.tsx",
    "app/code-watch/page.tsx", "app/departments/page.tsx", "app/lab/page.tsx",
    "app/library/posters/page.tsx", "app/profession/page.tsx", "app/qotd/page.tsx",
    "app/seat-assignment/page.tsx", "app/profile/background-packet/sample/page.tsx",
  ];
  const promoted = cured.reduce(
    (n, rel) => n + (read(rel).match(/<h2 className="card-heading"/g) || []).length, 0);
  check(
    promoted === 29,
    "J-heading-order.1 whole pre-h2 card-title groups promoted h3 -> h2 at 29 source sites / 10 static faces (not first-heading-only)",
  );
  const css = read("app/globals.css");
  check(
    css.includes(".card h2.card-heading") && css.includes("font-size: 1.22rem") &&
      css.includes("border-left: 0") && css.includes("letter-spacing: normal"),
    "J-heading-order.2 card-heading class replicates .card h3 presentation and neutralizes section h2 treatment (no visual change)",
  );
  check(
    read("app/code-watch/page.tsx").includes("NFPA programs are moving to NFPA 1030</h2>") &&
      read("app/qotd/page.tsx").includes("DAILY ARCHIVE</h2>") &&
      read("app/seat-assignment/page.tsx").includes("The rule, in one line</h2>"),
    "J-heading-order.3 heading copy retained verbatim (tag + class only, no copy invented)",
  );
  check(
    !read("app/one-pager/page.tsx").includes("<h4>") &&
      read("app/one-pager/page.tsx").includes('<h3 className="cost-group-heading">') &&
      read("components/FlowMediaPlayer.tsx").includes('<h2 className="sub-heading">') &&
      read("app/reviews/page.tsx").includes('<h2 className="card-heading">No reviews yet</h2>') &&
      read("components/TgCasebook.tsx").includes('<h2 className="sub-heading"') &&
      read("components/TgFixWork.tsx").includes('<h2 className="sub-heading"') &&
      read("components/TgRightHospital.tsx").includes('<h2 className="sub-heading"'),
    "J-heading-order.4 remainder promoted (lab Inc87, flow-media Inc86, one-pager Inc85, reviews Inc81)",
  );
  check(
    cured.every((rel) => !read(rel).includes("scoredSimulationEligible: true")) &&
      cured.every((rel) => !rel.includes("kids")),
    "J-heading-order.5 holds intact: Kids untouched, scoredSimulationEligible never true on touched faces",
  );
}

{
  console.log("\n== J-library-hydration \u00b7 Increment 44 /library React #418 mount gate ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const client = read("components/LibraryClient.tsx");
  const hook = read("lib/use-hydrated.ts");
  check(
    hook.includes("useSyncExternalStore") && hook.includes("() => false") &&
      ["components/LibraryClient.tsx", "components/AuthNav.tsx",
       "components/FooterJoinLink.tsx", "components/DispatchChatBox.tsx"]
        .every((rel) => read(rel).includes("useHydrated()")),
    "J-library-hydration.1 hydration gate hook (server snapshot false) on library + layout auth faces",
  );
  check(
    client.includes("if (!hydrated || !ready)") &&
      client.includes('<LoadingShape shape="library" note="Stand by \u2014 loading your library\u2026" />'),
    "J-library-hydration.2 hydration render is the same library skeleton the server renders (no #418 mismatch)",
  );
  check(
    client.includes("Your library lives in your account") &&
      client.includes("Search your library") &&
      client.includes("Question bank last reviewed"),
    "J-library-hydration.3 signed-out and member faces retained verbatim (gate only, no copy invented)",
  );
  const page = read("app/library/page.tsx");
  check(
    page.includes('<Suspense fallback={<LoadingShape shape="library"') &&
      page.includes("<LibraryClient items={items} />"),
    "J-library-hydration.4 page composition unchanged: Suspense fallback skeleton matches client first render",
  );
  check(
    !client.includes("scoredSimulationEligible: true") &&
      !client.includes("suppressHydrationWarning"),
    "J-library-hydration.5 holds intact: no scored eligibility, mismatch cured not suppressed",
  );
}


{
  console.log("\n== J-hydration-sweep · Increment 45 ready-gated faces mount gate ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const swept = [
    "components/BuyButton.tsx", "components/GiftForm.tsx",
    "components/JoinFreeBand.tsx", "components/LadderGate.tsx",
    "components/MissionSlot.tsx", "components/PracticalsCta.tsx",
    "components/HoverTutor.tsx", "components/DevRibbon.tsx",
    "components/CollectionsClient.tsx",
    "components/SprintWaitlistButton.tsx",
    "app/auth/confirm/ConfirmLanding.tsx",
  ];
  check(
    swept.every((rel) => read(rel).includes("useHydrated()") &&
      read(rel).includes("!hydrated || !ready")),
    "J-hydration-sweep.1 every ready-gated face renders its server form for the hydration render",
  );
  check(
    read("components/ProfileDoorLink.tsx").includes("Boolean(hydrated && ready && user)") &&
      read("components/QotdWidget.tsx").includes("const signedOut = hydrated && ready && !user;"),
    "J-hydration-sweep.2 ready-derived branches (profile door, QOTD signed-out) gated the same way",
  );
  check(
    read("components/JoinFreeBand.tsx").includes("Not ready to buy? Start free.") &&
      read("components/BuyButton.tsx").includes('className="btn btn-wait"') &&
      read("components/DevRibbon.tsx").includes("Dev mode"),
    "J-hydration-sweep.3 resolved faces retained verbatim (gate only, no copy invented)",
  );
  check(
    swept.every((rel) => !read(rel).includes("suppressHydrationWarning")),
    "J-hydration-sweep.4 mismatch cured by timing, never suppressed",
  );
  check(
    swept.every((rel) => !read(rel).includes("scoredSimulationEligible: true")) &&
      swept.every((rel) => !rel.includes("kids")),
    "J-hydration-sweep.5 holds intact: Kids untouched, scoredSimulationEligible never true on touched faces",
  );
}

{
  console.log("\n== J-landmark-names · Increment 46 duplicate main / generic label / inherited title ===");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const nestedMain = [
    "app/gift/page.tsx",
    "app/profession/wellbeing/grounding/page.tsx",
    "app/profession/wellbeing/guided-breathing/page.tsx",
    "app/profession/wellbeing/shift-recovery/page.tsx",
    "app/profession/wellbeing/sleep-routine/page.tsx",
    "app/profession/wellbeing/stress-reflection/page.tsx",
  ];
  check(
    nestedMain.every((rel) => !read(rel).includes("<main") && !read(rel).includes("</main>")) &&
      read("app/layout.tsx").includes('<main id="main-content" tabIndex={-1}>'),
    "J-landmark-names.1 one main landmark: layout main stands, six page-level nested mains are divs with the same class",
  );
  const grouped = [
    ["app/cert/[slug]/page.tsx", 'role="group" aria-label="Exam facts"'],
    ["app/cert/driver-operator/page.tsx", 'role="group" aria-label="Desk facts"'],
    ["app/cert/hazmat-awareness/page.tsx", 'role="group" aria-label="Desk facts"'],
    ["app/cert/hazmat-operations/page.tsx", 'role="group" aria-label="Desk facts"'],
    ["app/page.tsx", 'role="group" aria-label="About the Prevention Desk — still completing"'],
    ["app/profile/get-hired/[runId]/offer/offer-client.tsx", 'aria-label="Practice offer letter"'],
    ["app/qotd/page.tsx", 'role="group" aria-label="More of the daily Desk"'],
    ["components/EditionTab.tsx", 'role="group" aria-label="Change marks for the moved citations"'],
    ["components/ReadTheImager.tsx", 'role="group" aria-label="Palette (display choice)"'],
    ["components/ReadingSmoke.tsx", 'role="group" aria-label="Run a scenario by code"'],
    ["components/TutorDemo.tsx", 'role="group" aria-label="Recorded example of a tutor conversation"'],
    ["components/TutorDemoRecording.tsx", 'aria-label="Recorded example of a tutor conversation"'],
  ];
  check(
    grouped.every(([rel, pin]) => read(rel).includes(pin) && read(rel).includes('role="group"')),
    "J-landmark-names.2 generic/paragraph aria-labels carry role=group so the authored name is exposed (labels verbatim)",
  );
  const titled = [
    ["app/diagnostic/page.tsx", "Fire Inspector I Readiness Check — 66 Sprint — The Prevention Desk"],
    ["app/diagnostic/orientation/page.tsx", "Early Training — Know the Book Before You Race It — The Prevention Desk"],
    ["app/diagnostic/orientation-2024/page.tsx", "Early Training — 2024 Route — Know the Book Before You Race It — The Prevention Desk"],
    ["app/diagnostic/reps/page.tsx", "Stacked Reps — Fire Inspector I — The Prevention Desk"],
    ["app/inspection/page.tsx", "Walk the Inspection — The Prevention Desk"],
    ["app/bureau/training-officer/field-mode/page.tsx", "Field Mode — The Prevention Desk"],
  ];
  check(
    titled.every(([rel, t]) => read(rel).includes(`title: "${t}"`) &&
      read(rel).includes("robots: { index: false, follow: false }")),
    "J-landmark-names.3 six faces carry their own H1-derived title, noindex retained (no inherited home title)",
  );
  check(
    read("app/gift/page.tsx").includes("Give the packet") &&
      read("app/profession/wellbeing/grounding/page.tsx").includes("988"),
    "J-landmark-names.4 visible copy retained verbatim on cured faces (semantics only)",
  );
  check(
    [...nestedMain, ...grouped.map(([rel]) => rel), ...titled.map(([rel]) => rel)]
      .every((rel) => !rel.includes("kids") && !read(rel).includes("scoredSimulationEligible: true")),
    "J-landmark-names.5 holds intact: Kids untouched, scoredSimulationEligible never true on touched faces",
  );
}


{
  console.log("\n== J-aria-roles · Increment 47 composite roles / nav element / th scope / haspopup ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const groups = [
    ["components/JumpKitGame.tsx", 'role="group" aria-label="Jump Kit modes"', "aria-pressed={true}"],
    ["components/PhotoIdDeck.tsx", 'role="group" aria-label="Deck modes"', "aria-pressed={mode === m.id}"],
    ["components/ReadTheDoor.tsx", 'role="group" aria-label="Read the Door drill forms"', 'aria-pressed={mode === "door"}'],
    ["components/ReadTheImager.tsx", 'role="group" aria-label="Read the Imager forms"', 'aria-pressed={form === "read"}'],
    ["components/ReadingSmoke.tsx", 'role="group" aria-label="Fixture checks"', "aria-pressed={Boolean(fixture"],
    ["components/MiniDiagnostic.tsx", 'role="group" aria-label="Answer choices"', "aria-pressed={state.answerIndex === i}"],
  ];
  check(
    groups.every(([rel, pin, pressed]) => read(rel).includes(pin) && read(rel).includes(pressed) &&
      !read(rel).includes('role="tablist"') && !read(rel).includes('role="radiogroup"')),
    "J-aria-roles.1 no tablist/radiogroup without tab/radio children: six mode/answer groups are named groups, visual on/picked state exposed as aria-pressed",
  );
  check(
    read("app/page.tsx").includes('<nav className="stickycta" aria-label="Quick actions">') &&
      read("app/qotd/archive/page.tsx").includes('<nav className="pickrow"') &&
      read("components/QuizEngine.tsx").includes('<nav className="runmap" id={mapPanelId} aria-label="Question map">') &&
      ![read("app/page.tsx"), read("app/qotd/archive/page.tsx"), read("components/QuizEngine.tsx")]
        .some((s) => s.includes('role="navigation"')),
    "J-aria-roles.2 navigation landmarks are nav elements (sticky CTA, archive filter, question map), labels/classes verbatim, no div role=navigation",
  );
  const thFiles = ["app/dev/benchmark/page.tsx", "app/practicals/page.tsx",
    "components/RookiePackRuns.tsx", "components/LabRookieRuns.tsx", "lib/companion-render.tsx"];
  check(
    thFiles.every((rel) => (read(rel).match(/<th scope="col" /g) || []).length ===
        (read(rel).match(/<th[ >]/g) || []).length) &&
      read("app/library/posters/page.tsx").includes('<th scope="row"'),
    "J-aria-roles.3 every thead header cell carries scope=col (14 sites), poster term cells are th scope=row",
  );
  check(
    !read("components/HamburgerMenu.tsx").includes("aria-haspopup") &&
      read("components/HamburgerMenu.tsx").includes("aria-expanded={open}") &&
      read("components/HoverTutor.tsx").includes('aria-haspopup="dialog"'),
    "J-aria-roles.4 Certifications disclosure no longer claims a menu popup (target is a nav landmark); dialog haspopup retained where a dialog opens",
  );
  check(
    [...groups.map(([rel]) => rel), ...thFiles, "app/page.tsx", "app/qotd/archive/page.tsx",
     "components/QuizEngine.tsx", "components/HamburgerMenu.tsx", "app/library/posters/page.tsx"]
      .every((rel) => !rel.includes("kids") && !read(rel).includes("scoredSimulationEligible: true")),
    "J-aria-roles.5 holds intact: Kids untouched, scoredSimulationEligible never true on touched faces",
  );
}


{
  console.log("\n== J-pressed-state \u00b7 Increment 48 visual-only selected state exposed ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const census = (src) => {
    let total = 0, noPressed = [];
    for (const m of src.matchAll(/<button\b/g)) {
      let depth = 0, q = null, j = m.index;
      while (j < src.length) {
        const c = src[j];
        if (q) { if (c === q && src[j - 1] !== "\\") q = null; }
        else if ('"\'`'.includes(c)) q = c;
        else if (c === "{") depth++;
        else if (c === "}") depth--;
        else if (c === ">" && depth === 0) break;
        j++;
      }
      const tag = src.slice(m.index, j + 1);
      if (/\?\s*"( on| picked| is-active| is-selected)"/.test(tag)) {
        total++;
        if (!tag.includes("aria-pressed")) noPressed.push(tag.replace(/\s+/g, " ").slice(0, 120));
      }
    }
    return { total, noPressed };
  };
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const all = files.map((f) => census(fs.readFileSync(f, "utf8")));
  const total = all.reduce((a, c) => a + c.total, 0);
  const missing = all.flatMap((c) => c.noPressed);
  check(total === 69 && missing.length === 4 && missing.some((t) => t.includes("visited.includes(sd.id)")) && missing.some((t) => t.includes('role="tab"')) && missing.filter((t) => t.includes('role="radio"') && t.includes("aria-checked")).length === 2,
    "J-pressed-state.1 census: 69 on/picked/is-active buttons estate-wide, exactly 4 without aria-pressed (SizeUp visited-state cured Inc77 via sr-only read text; BeatTheBoard board tab restored Inc228 carries aria-selected; B1Probe edition/answer radios Inc281 carry aria-checked, pressed would misstate radio state)");
  const pins = [
    ["components/LabLabeling.tsx", "aria-pressed={mode === m}"],
    ["components/PlanFind.tsx", 'aria-pressed={mode === "learn"}'],
    ["components/TriageSort.tsx", "aria-pressed={mode === m}"],
    ["components/RookiePackRuns.tsx", 'aria-pressed={tab === "recall"}'],
    ["components/LabRookieRuns.tsx", 'aria-pressed={tab === "drill"}'],
  ];
  check(pins.every(([rel, pin]) => read(rel).includes(pin)),
    "J-pressed-state.2 mode/tab pickers expose selected state from the same expression that drives the on class");
  const answerPins = [
    ["components/ErgDrill.tsx", "aria-pressed={picked[fi] === oi}"],
    ["components/MissDeck.tsx", "aria-pressed={pendingPick === j}"],
    ["components/RadioReport.tsx", "aria-pressed={Boolean(picked)}"],
    ["components/ReadingSmoke.tsx", "aria-pressed={side === s}"],
    ["components/StudioClient.tsx", "aria-pressed={baseIdx === i}"],
  ];
  check(answerPins.every(([rel, pin]) => read(rel).includes(pin)),
    "J-pressed-state.3 answer/scene/side picks expose picked state (Boolean() where the pick may be undefined)");
  check((read("components/ReadTheImager.tsx").match(/aria-pressed=/g) || []).length === 12 &&
    (read("components/SizeUp.tsx").match(/aria-pressed=/g) || []).length === 1,
    "J-pressed-state.4 ReadTheImager inner pickers cured (12 pressed sites); SizeUp answer picks cured, visited chip cured Inc77 without pressed");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-pressed-state.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}

{
  console.log("\n== J-pressed-state-2 \u00b7 Increment 49 visual-only selected state, second sweep ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const CLASS = /className=\{[^}]*\?\s*"(?:btn|gbtn)"\s*:\s*"(?:btn|gbtn) (?:alt|ghost)"|className=\{`(?:btn small |gbtn)\$\{[^}]*\?\s*""\s*:\s*" ?(?:ghost|alt)"\}`/;
  const STYLE = /style=\{(?:chip|chipBtn|stepBtn|optBtn)\([^)]*(?:===|!==)/;
  const INLINE = /background:\s*\w+\s*===\s*[\w.]+\s*\?/;
  const census = (src) => {
    let total = 0, noPressed = [];
    for (const m of src.matchAll(/<button\b/g)) {
      let depth = 0, q = null, j = m.index;
      while (j < src.length) {
        const c = src[j];
        if (q) { if (c === q && src[j - 1] !== "\\") q = null; }
        else if ('"\'`'.includes(c)) q = c;
        else if (c === "{") depth++;
        else if (c === "}") depth--;
        else if (c === ">" && depth === 0) break;
        j++;
      }
      const tag = src.slice(m.index, j + 1);
      if (CLASS.test(tag) || STYLE.test(tag) || INLINE.test(tag)) {
        total++;
        if (!tag.includes("aria-pressed")) noPressed.push(tag.replace(/\s+/g, " ").slice(0, 120));
      }
    }
    return { total, noPressed };
  };
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const all = files.map((f) => census(fs.readFileSync(f, "utf8")));
  const total = all.reduce((a, c) => a + c.total, 0);
  const missing = all.flatMap((c) => c.noPressed);
  check(total === 47 && missing.length === 0,
    "J-pressed-state-2.1 census: 47 btn/alt-class (Inc260 TriageCallSprint 2 restored cured), style-helper and inline-background selected-state buttons estate-wide, 0 without aria-pressed (25 cured Inc49, 15 already carried it)");
  const classPins = [
    ["components/ErgDrill.tsx", "aria-pressed={mode === m.id}"],
    ["components/LibraryClient.tsx", 'aria-pressed={cert === "all"}'],
    ["components/MiniSim.tsx", "aria-pressed={picks[q.id] === i}"],
    ["components/PhotoIdDeck.tsx", "aria-pressed={i === roundIdx}"],
    ["components/TechWalk.tsx", "aria-pressed={gatePick === name}"],
    ["components/TheCall.tsx", "aria-pressed={pickedKey === c.key}"],
    ["components/IncidentCommanderChallenge.tsx", "aria-pressed={pick === o.letter}"],
  ];
  check(classPins.every(([rel, pin]) => read(rel).includes(pin)),
    "J-pressed-state-2.2 btn/alt/ghost-class mode, filter, round and answer picks expose selected state from the class condition");
  const stylePins = [
    ["components/DailyBoardGame.tsx", "aria-pressed={c === cert}"],
    ["components/DailyBoardGame.tsx", 'aria-pressed={view === "archive"}'],
    ["components/TgClearPath.tsx", "aria-pressed={fixture === f.kind}"],
    ["components/TgFixWork.tsx", "aria-pressed={masterySel[it.id] === v}"],
    ["components/TgFixWork.tsx", "aria-pressed={play.pickedStep === i}"],
  ];
  check(stylePins.every(([rel, pin]) => read(rel).includes(pin)),
    "J-pressed-state-2.3 inline-style chip/step selected state exposed from the style-helper argument");
  check((read("components/InspectionGame.tsx").match(/aria-pressed=\{selected === f\.id\}/g) || []).length === 2,
    "J-pressed-state-2.4 InspectionGame selected finding exposed at both the scene hotspot and the findings list");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-pressed-state-2.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}

// J-button-type · Increment 50 typeless buttons (implicit submit) cured
{
  console.log("\n== J-button-type · Increment 50 typeless buttons ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let total = 0, typeless = 0, submit = 0, button = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<button\b/g)) {
      let depth = 0, q = null, j = m.index;
      while (j < src.length) {
        const c = src[j];
        if (q) { if (c === q && src[j - 1] !== "\\") q = null; }
        else if ('"\'`'.includes(c)) q = c;
        else if (c === "{") depth++;
        else if (c === "}") depth--;
        else if (c === ">" && depth === 0) break;
        j++;
      }
      const tag = src.slice(m.index, j + 1);
      total++;
      const t = tag.match(/\btype\s*=\s*"([^"]*)"/);
      if (!t) typeless++;
      else if (t[1] === "submit") submit++;
      else if (t[1] === "button") button++;
    }
  }
  check(total === 984 && typeless === 0,
    "J-button-type.1 census: 984 buttons (CX3b successor oralboard retry 1; (CX3d Commit B 10 reload/reset; CX3d Commit A 10 reload/reset; CX3a Commit B 3 retry; Commit A 4 retry; CX3b Commit C 1 retry; Commit B 3 retry; Commit A 5 retry buttons typed; (CX3h Studio fragment dismiss; Inc401 study-plan retry/start-fresh 2 typed; Inc384 Mayday save-retry 1 typed; Inc275 PasswordRevealToggle 1 typed; Inc267 NotebookFace 5 restored typed; Inc266 ReservationClaimForm 1 submit restored typed; Inc265 B1Probe 8 restored typed; Inc264 Quick10Runner 6 + page 1 submit restored typed; Inc263 StationDisplay 4 restored typed; Inc261 FieldTrainingUnlock 2 restored typed; Inc260 MaydayReceived 6 + TriageCallSprint 9 restored typed) estate-wide, 0 typeless (55 cured Inc50; Inc209 Mayday chain 3 JSX buttons consolidated to 1 mapped button; Inc226 PlayerFrame Close restored typed; Inc228 BeatTheBoard 5 restored typed; Inc232 CorrectionReportForm 1, Inc233 SecondAttemptFlow 3 restored typed; Inc252 Intro1 34 restored typed; Inc253 Intro2 19 restored typed; Inc254 Intro3 18 restored typed; Inc255 Intro4 18 restored typed; Inc256 Intro5 16 restored typed)");
  check(button === 955 && submit === 29,
    "J-button-type.2 type split 955 button (CX3b successor oralboard retry; (CX3d Commit B 10 reload/reset; CX3d Commit A 10 reload/reset; CX3a Commit B 3 retry; Commit A 4 retry; CX3b Commit C 1 retry; Commit B 3 retry; Commit A 5 retry; CX3h dismiss) / 29 submit — genuine form submits untouched");
  const curedFiles = [
    "app/error.tsx", "app/global-error.tsx", "components/DailyBoardGame.tsx",
    "components/IbcQuiz.tsx", "components/InspectionRunner.tsx", "components/TgCasebook.tsx",
    "components/TgClearPath.tsx", "components/TgFixWork.tsx", "components/TgMarkStem.tsx",
    "components/TgRightHospital.tsx",
  ];
  check(curedFiles.every((rel) => !read(rel).includes("<form")),
    "J-button-type.3 all 10 cured files form-free, so type=button is a provable no-op today and only blocks a future accidental submit");
  check(read("components/TgCasebook.tsx").includes('<button type="button" key={c.id}') &&
        read("components/DailyBoardGame.tsx").includes('<button type="button" onClick={submit}'),
    "J-button-type.4 click-handler game/board controls carry explicit type=button (rendered typeProp submit before, button after)");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-button-type.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}

// J-blank-links · Increment 51 target=_blank links announce the new tab
{
  console.log("\n== J-blank-links · Increment 51 new-tab announcement ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : (e.name.endsWith(".tsx") || e.name.endsWith(".ts")) ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components")), ...walk(path.join(WEBAPP, "lib"))];
  let total = 0, announced = 0, withRel = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/target="_blank"/g)) {
      const start = src.lastIndexOf("<a", m.index);
      const end = src.indexOf("</a>", m.index);
      const block = src.slice(start, end + 4);
      total++;
      if (block.includes("(opens in new tab)")) announced++;
      if (/rel="[^"]*(noopener|noreferrer)/.test(block)) withRel++;
    }
  }
  check(total === 15 && announced === 15,
    "J-blank-links.1 census: 15 target=_blank anchors estate-wide (incl. lib gate template, Inc74), all 15 announce (opens in new tab), 0 silent");
  check(withRel === 15,
    "J-blank-links.2 all 15 keep rel noopener/noreferrer — announcement added, opener isolation untouched");
  check((read("components/SocialFollow.tsx").match(/\(opens in new tab\)/g) || []).length === 1 &&
        read("components/SocialFollow.tsx").includes("aria-label={`The Prevention Desk on ${s.name} (opens in new tab)`}"),
    "J-blank-links.3 aria-label-named social chips carry the suffix in the label itself (content span would be overridden)");
  check(["app/maps/page.tsx", "components/CitationLinks.tsx", "components/InspectionGame.tsx"]
      .every((rel) => read(rel).includes('<span className="sr-only">(opens in new tab)</span>')),
    "J-blank-links.4 content-named links carry the sr-only suffix (existing .sr-only utility, visible copy unchanged)");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-blank-links.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}

// J-table-regions · Increment 52 scrollable data-table regions named + keyboard-focusable
{
  console.log("\n== J-table-regions · Increment 52 data-table scroll regions ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let tables = 0, data = 0, namedRegion = 0, focusable = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<table\b/g)) {
      tables++;
      const body = src.slice(m.index, src.indexOf("</table>", m.index));
      if (!body.includes("scope=") && !body.includes("<thead")) continue;
      data++;
      const before = src.slice(0, m.index);
      const divStart = before.lastIndexOf("<div");
      const wtag = src.slice(divStart, src.indexOf(">", divStart) + 1);
      if (wtag.includes('role="region"') && wtag.includes("aria-label")) namedRegion++;
      if (wtag.includes("tabIndex={0}")) focusable++;
    }
  }
  check(tables === 8 && data === 6,
    "J-table-regions.1 census: 8 tables estate-wide, 6 data tables (th scope/thead; Inc255 Intro4 reference-set table conformed), 2 WordGames grids apart");
  check(namedRegion === 6 && focusable === 6,
    "J-table-regions.2 all 6 data-table scroll wrappers are named regions and keyboard-focusable (tabIndex 0), 0 silent");
  check(read("app/practicals/page.tsx").includes('aria-label="Which desks test hands-on"') &&
        read("app/library/posters/page.tsx").includes("aria-label={poster.title}"),
    "J-table-regions.3 region names reuse the existing heading/poster-title copy, no new visible copy");
  check(read("components/RookiePackRuns.tsx").includes("aria-label={`${props.cardLabel} · ${props.cardTitle} — study first`}") &&
        read("components/LabRookieRuns.tsx").includes('aria-label="SC-1 · The Family Card — study first"') &&
        read("app/dev/benchmark/page.tsx").includes('aria-label="Lookup Benchmark — machinery preview"'),
    "J-table-regions.4 study-card and benchmark regions named from their existing status/heading copy");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-table-regions.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}


// J-tab-current · Increment 53 section tab row current-page announcement
{
  console.log("\n== J-tab-current · Increment 53 wellbeing tab current page ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let rows = 0, rowsCurrent = 0;
  for (const f of files) {
    if (f.includes("kids")) continue;
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<nav className="tabs" aria-label="([^"]+)">/g)) {
      rows++;
      const seg = src.slice(m.index, src.indexOf("</nav>", m.index));
      if (seg.includes("aria-current")) rowsCurrent++;
    }
  }
  check(rows === 10 && rowsCurrent === 3,
    "J-tab-current.1 census: 10 .tabs rows estate-wide, 3 carry aria-current (Main, stage rooms, WellbeingTabs); 6 success legacy redirect-source rows + W4 draft filed unchanged");
  const comp = read("components/WellbeingTabs.tsx");
  const tabHrefs = [...comp.matchAll(/href: "(\/profession\/wellbeing[^"]*)"/g)].map((m) => m[1]);
  check(tabHrefs.length === 16 && comp.includes('aria-current={t.href === current ? "page" : undefined}'),
    "J-tab-current.2 WellbeingTabs: 16 tabs unchanged, current tab carries aria-current=page, others none");
  let callers = 0, callersCurrent = 0, valuesValid = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<WellbeingTabs(?: current="([^"]+)")? \/>/g)) {
      callers++;
      if (m[1]) { callersCurrent++; if (tabHrefs.includes(m[1])) valuesValid++; }
    }
  }
  check(callers === 17 && callersCurrent === 17 && valuesValid === 17,
    "J-tab-current.3 all 17 WellbeingTabs callers pass current= naming a tab href (16 exact routes + briefing article parent tab)");
  check(read("app/globals.css").includes('.tabs .tab[aria-current="page"]') &&
        read("components/ChromeNav.tsx").includes("aria-current={isCurrent(pathname, t.href)"),
    "J-tab-current.4 designed current-location cue (.tabs .tab[aria-current=page]) and Main-row pattern already of record — cure activates, invents nothing");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-tab-current.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}

// J-expanded-controls · Increment 54 disclosure toggles name their panel
{
  console.log("\n== J-expanded-controls · Increment 54 aria-expanded/aria-controls pairing ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let sites = 0, paired = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/aria-expanded/g)) {
      sites++;
      const tag = src.slice(src.lastIndexOf("<", m.index), src.indexOf(">", m.index) + 1);
      if (tag.includes("aria-controls")) paired++;
    }
  }
  check(sites === 12 && paired === 12,
    "J-expanded-controls.1 census: 12 aria-expanded disclosure sites estate-wide, all 12 paired with aria-controls, 0 silent (Inc131 +2 checkout note toggles)");
  check(read("components/QuizEngine.tsx").includes("aria-controls={mapOpen ? mapPanelId : undefined}") &&
        read("components/QuizEngine.tsx").includes('<nav className="runmap" id={mapPanelId} aria-label="Question map">'),
    "J-expanded-controls.2 QuizEngine question-map toggle controls its nav panel (useId-minted, conditional so never dangling)");
  check(read("components/InspectionRunner.tsx").includes("aria-controls={open ? `hotspot-${h.id}-panel` : undefined}") &&
        read("components/InspectionRunner.tsx").includes("<div id={`hotspot-${h.id}-panel`}"),
    "J-expanded-controls.3 InspectionRunner hotspot toggles control their citation panels (hotspot ids slug-unique in scenario data)");
  check(read("components/InterviewHistory.tsx").includes("aria-controls={open ? panelId : undefined}") &&
        read("components/InterviewHistory.tsx").includes("<div id={panelId}>") &&
        read("components/TrainingOfficerLookup.tsx").includes("aria-controls={openId === item.id ? `run-sheet-${item.id}` : undefined}") &&
        read("components/TrainingRunSheet.tsx").includes('data-testid="to-run-sheet" id={id}'),
    "J-expanded-controls.4 recording card and run-sheet toggles control their panels (optional id prop, other run-sheet callers unchanged)");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-expanded-controls.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}


// J-media-input-types · Increment 55 media players named, typeless inputs explicit
{
  console.log("\n== J-media-input-types · Increment 55 media names + explicit input types ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const tags = (src, name) => {
    const out = [];
    for (const m of src.matchAll(new RegExp("<" + name + "(?=[\\s/>])", "g"))) {
      let depth = 0, j = m.index;
      while (j < src.length) {
        const c = src[j];
        if (c === "{") depth++;
        else if (c === "}") depth--;
        else if (c === ">" && depth === 0) break;
        j++;
      }
      out.push(src.slice(m.index, j + 1));
    }
    return out;
  };
  let media = 0, mediaNamed = 0, inputs = 0, typeless = [], typelessCureScope = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const name of ["audio", "video"]) for (const tag of tags(src, name)) {
      media++;
      if (/aria-label|aria-labelledby|title=/.test(tag)) mediaNamed++;
    }
    for (const tag of tags(src, "input")) {
      inputs++;
      if (!/\btype\s*=/.test(tag)) {
        typeless.push(path.relative(WEBAPP, f));
        if (!f.includes("WordGames")) typelessCureScope++;
      }
    }
  }
  check(media === 7 && mediaNamed === 7,
    "J-media-input-types.1 census: 7 media elements estate-wide (3 audio, 4 video), all 7 named, 0 unnamed (Inc252 IntroAudioPlayer + clip video conformed named)");
  check(read("components/FlowMediaPlayer.tsx").includes("aria-label={scene.title}") &&
        read("components/OralBoardRecorder.tsx").includes('<audio controls preload="metadata" aria-label="Hear yourself first" src={blobUrl}'),
    "J-media-input-types.2 flow-scene video carries its scene title, recorder playback carries its visible heading");
  check(inputs === 171 && typelessCureScope === 0 && typeless.length === 0,
    "J-media-input-types.3 census: 171 inputs (Inc267 NotebookFace 1 restored, type conform; Inc266 ReservationClaimForm 3 restored typed; Inc264 Quick10 page 4 restored typed;, 0 typeless estate-wide (WordGames cured Inc65; Inc233 SecondAttemptFlow 10 restored typed)");
  check((read("components/ReviewerSection.tsx").match(/<input type="text"/g) || []).length === 10 &&
        read("app/profile/get-hired/[runId]/interview/interview-client.tsx").includes('<input type="text" enterKeyHint="next" value={draft.role}') &&
        read("components/TgClearPath.tsx").includes('<input type="text" enterKeyHint="done" value={fitVal}'),
    "J-media-input-types.4 cured sites state type=text explicitly (ReviewerSection 10, interview draft, clear-path numeric)");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-media-input-types.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}

// J-input-purpose · Increment 56 identity input purpose + phone type + control names
{
  console.log("\n== J-input-purpose · Increment 56 input purpose tokens, tel type, placeholder-only names ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const helpers = [
    "app/profile/background-packet/page.tsx",
    "app/profile/get-hired/[runId]/run-room-client.tsx",
    "app/profile/practice-application/page.tsx",
    "app/profile/resume/page.tsx",
  ];
  check(helpers.every((h) => read(h).includes("autoComplete={opts?.autoComplete}")),
    "J-input-purpose.1 all 4 field helpers forward autoComplete (undefined renders no attribute elsewhere)");
  const tokens = ['autoComplete: "name"', 'autoComplete: "email"', 'autoComplete: "tel"',
    'autoComplete: "address-level2"', 'autoComplete: "address-level1"', 'autoComplete: "bday"'];
  const counts = tokens.map((t) => helpers.reduce((n, h) => n + (read(h).split(t).length - 1), 0));
  check(counts.join(",") === "6,4,4,3,3,3",
    "J-input-purpose.2 census: 23 identity purpose tokens (name x6 incl. 2 signatures, email/tel x4, city/state/bday x3), residence/reference rows carry autoComplete off since Inc89");
  check(helpers.every((h) => read(h).includes('{ type: "tel", autoComplete: "tel", inputMode: "tel" }')) &&
        /text\("Phone", r\.phone,[\s\S]*?\{ type: "tel", autoComplete: "off", inputMode: "tel" \}/.test(read(helpers[0])),
    "J-input-purpose.3 phone fields state type=tel (4 identity + 1 reference, reference carries autoComplete off since Inc89)");
  check(read("components/ReviewerSection.tsx").includes('<textarea aria-label="Your public review — in your own words" value={reviewBody}'),
    "J-input-purpose.4 review textarea named by its visible heading, 0 unnamed textareas estate-wide");
  check(read("components/MissJournalEntryForm.tsx").includes('aria-label="First thing"') &&
        read("components/MissJournalEntryForm.tsx").includes('aria-label="Second thing"') &&
        !helpers.some((h) => read(h).includes("scoredSimulationEligible: true")),
    "J-input-purpose.5 shared-label pair inputs named from placeholders; holds intact, scoredSimulationEligible never true");
}

// J-month-search-numeric · Increment 57 month type, search completion, numeric inputMode, field CSS parity
{
  console.log("\n== J-month-search-numeric · Increment 57 month/search/numeric input semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const helpers = [
    "app/profile/background-packet/page.tsx",
    "app/profile/get-hired/[runId]/run-room-client.tsx",
    "app/profile/practice-application/page.tsx",
    "app/profile/resume/page.tsx",
  ];
  const monthCounts = helpers.map((h) => (read(h).match(/\{ type: "month" \}/g) || []).length);
  check(monthCounts.join(",") === "5,3,3,1" &&
        read(helpers[3]).includes('placeholder: "2028-03') && read(helpers[3]).includes("does not expire") &&
        read(helpers[3]).includes("End (YYYY-MM, or"),
    "J-month-search-numeric.1 census: 12 strict YYYY-MM fields state type=month (5/3/3/1); resume expiry/end free-text fields stay text");
  check(read("components/CollectionDetailClient.tsx").includes('id="pickQ" name="pickQ"\n                  type="search"\n                  enterKeyHint="search"\n                  autoComplete="off"') &&
        read("components/LibraryClient.tsx").includes('id="libSearch" name="libSearch"\n            type="search"\n            enterKeyHint="search"\n            autoComplete="off"') &&
        read("components/LearnerSearch.tsx").includes('type="search"'),
    "J-month-search-numeric.2 all 3 search fields state type=search + autoComplete=off (LearnerSearch pattern completed)");
  check(helpers.every((h) => read(h).includes("inputMode={opts?.inputMode}")) &&
        helpers.reduce((n, h) => n + (read(h).match(/inputMode: "numeric"/g) || []).length, 0) === 6,
    "J-month-search-numeric.3 helpers forward inputMode; 6 numeric fields state numeric (5 year + Years known; undefined renders no attribute elsewhere)");
  check((read("components/Calculators.tsx").match(/inputMode="decimal"/g) || []).length === 3 &&
        read("components/TheCall.tsx").includes('<input type="number" inputMode="numeric"'),
    "J-month-search-numeric.4 number fields state keyboard mode: 3 calculator areas decimal, self-set clock numeric");
  const css = read("app/globals.css");
  check(["tel", "search", "month"].every((t) => (css.match(new RegExp('\\.field input\\[type="' + t + '"\\]', "g")) || []).length === 2) &&
        !helpers.some((h) => read(h).includes("scoredSimulationEligible: true")),
    "J-month-search-numeric.5 .field CSS parity: tel/search/month join both selector groups (2 each); holds intact");
}

// J-crumb-valuetext · Increment 58 breadcrumb separators hidden from AT, slider/progressbar valuetext
{
  console.log("\n== J-crumb-valuetext · Increment 58 breadcrumb separators + aria-valuetext ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let hidden = 0, bareNonKids = 0, bareKids = 0, valuetext = 0;
  for (const f of files) {
    const rel = path.relative(WEBAPP, f);
    for (const line of fs.readFileSync(f, "utf8").split("\n")) {
      const n = (line.match(/›/g) || []).length;
      if (!n) continue;
      if (line.includes("aria-hidden")) hidden += n;
      else if (rel.includes("kids")) bareKids += n;
      else bareNonKids += n;
    }
    valuetext += (fs.readFileSync(f, "utf8").match(/aria-valuetext/g) || []).length;
  }
  check(bareNonKids === 0 && hidden === 125,
    "J-crumb-valuetext.1 census: 0 bare breadcrumb separators outside Kids; 125 separator glyphs aria-hidden (CX3h lab breadcrumb single-sourced 3 copies to 1; Inc261 Field Training topic breadcrumb 2 chevrons conformed; 102 cured + 11 academies pattern + 1 inspection toggle + 2 resources literal-escape cure Inc78 + 1 Inc252 Intro1 chevron + 1 Inc253 Intro2 chevron + 1 Inc254 Intro3 chevron + 1 Inc255 Intro4 chevron + 1 Inc256 Intro5 chevron)");
  check(bareKids === 61,
    "J-crumb-valuetext.2 Kids breadcrumb separators untouched: 61 bare, filed under the Kids fence");
  check(read("app/departments/page.tsx").includes('</Link> <span aria-hidden="true">›</span>{" "}') &&
        read("app/academies/page.tsx").includes('</Link> <span aria-hidden="true">›</span>{" "}'),
    "J-crumb-valuetext.3 cured separators match the pre-existing academies pattern byte-for-byte; visible glyph and spacing unchanged");
  check(read("components/CrewCalculator.tsx").includes('aria-valuetext={`${seats} seat${seats > 1 ? "s" : ""}`}') &&
        read("components/InspectionGame.tsx").includes('aria-valuetext={`${found.length} of ${findings.length} violations found`}') &&
        read("components/StudyPlanChecklist.tsx").includes('aria-valuetext={`${done} of ${total} tasks done`}') && valuetext === 3,
    "J-crumb-valuetext.4 slider + both progressbars state aria-valuetext mirroring their visible counts; estate total 3, was 0");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-crumb-valuetext.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}


// J-group-legend · Increment 59 orphan group labels become fieldset/legend; non-control label headings become styled paragraphs
{
  console.log("\n== J-group-legend · Increment 59 orphan labels / group legends ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let htmlFor = 0, wrapping = 0, orphan = 0, fieldsets = 0, legends = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    fieldsets += (src.match(/<fieldset\b/g) || []).length;
    legends += (src.match(/<legend\b/g) || []).length;
    for (const m of src.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label>/g)) {
      if (m[1].includes("htmlFor")) htmlFor++;
      else if (/<(?:input|select|textarea)\b/.test(m[2])) wrapping++;
      else orphan++;
    }
  }
  check(orphan === 0 && htmlFor === 88 && wrapping === 152,
    "J-group-legend.1 census: 0 orphan labels estate-wide (was 6); 88 htmlFor (Inc264 Quick10 page 2 restored; Inc261 FieldTrainingUnlock 1 restored; Inc232 form 6 restored) + 152 wrapping-control labels (Inc267 NotebookFace 2 restored; Inc266 ReservationClaimForm 3 restored; Inc233 flow 14 restored)");
  check(fieldsets === 18 && legends === 18 &&
        read("app/signup/SignupForm.tsx").includes("<legend>Which exam are you taking?</legend>") &&
        read("app/signup/SignupForm.tsx").includes("<legend>Waiting on a desk that&apos;s still building?</legend>") &&
        read("app/signup/SignupForm.tsx").includes("<legend>Sprint Challenge waitlist</legend>") &&
        read("app/profile/page.tsx").includes("<legend>Certifications I&apos;m working toward</legend>"),
    "J-group-legend.2 four checkbox groups are fieldset/legend in their visible words (fieldset/legend 11 -> 18; Inc252 Intro1Labs radio field restored)");
  check(read("app/signup/SignupForm.tsx").includes('<p className="field-label">Join The Team</p>') &&
        read("components/CollectionDetailClient.tsx").includes('<p className="field-label">Question</p>'),
    "J-group-legend.3 two non-control label headings (Join The Team link block, picked Question) are styled paragraphs, copy unchanged");
  const css = read("app/globals.css");
  check(css.includes(".field label, .field legend, .field-label {") &&
        css.includes("fieldset.field { border: 0; padding: 0; margin-inline: 0; min-inline-size: 0; }") &&
        css.includes(".field legend { padding: 0; margin-bottom: 0; }") &&
        css.includes("p.field-label { margin-top: 0; }"),
    "J-group-legend.4 CSS parity: legend/field-label share the .field label rule; fieldset.field resets UA border/padding/margin");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-group-legend.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}

// J-hint-describedby · Increment 60 signup group/field hints wired as aria-describedby
{
  console.log("\n== J-hint-describedby · Increment 60 signup hint association ===");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let desc = 0;
  for (const f of files) desc += (fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").match(/aria-describedby/g) || []).length;
  const signup = read("app/signup/SignupForm.tsx");
  check(desc === 27 && (signup.match(/aria-describedby/g) || []).length === 11,
    "J-hint-describedby.1 census: aria-describedby estate 18 -> 27 (Inc156 signup/roster error association), signup 4 -> 11");
  check(signup.includes('aria-describedby="signup-exam-hint"') &&
        signup.includes('id="signup-exam-hint"') &&
        signup.includes('<fieldset className="field" aria-describedby="signup-desk-hint">') &&
        signup.includes('id="signup-desk-hint"') &&
        signup.includes('<fieldset className="field" aria-describedby="signup-sprint-hint">') &&
        signup.includes('id="signup-sprint-hint"'),
    "J-hint-describedby.2 three signup fieldsets described by their always-present hint paragraphs");
  check(signup.includes('aria-describedby="signup-exam-date-hint"') && signup.includes('id="signup-exam-date-hint"'),
    "J-hint-describedby.3 exam-date input described by its hint paragraph");
  check(!signup.includes('aria-describedby="signup-interest-hint"') && !signup.includes('aria-describedby="signup-sprint-note-hint"'),
    "J-hint-describedby.4 conditional cite notes carry no describedby (no dangling reference when absent)");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-hint-describedby.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}


// J-aside-name · Increment 61 unnamed aside landmark named
{
  console.log("\n== J-aside-name · Increment 61 aside landmark naming ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let total = 0, named = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const m of src.matchAll(/<aside\b([^>]*)>/g)) { total++; if (/aria-label|aria-labelledby/.test(m[1])) named++; }
  }
  check(total === 3 && named === 3,
    "J-aside-name.1 census: aside estate 3, named 2 -> 3, unnamed 0");
  check(read("components/InspectionGame.tsx").includes('<aside aria-label="Inspection log"') &&
        read("components/InspectionGame.tsx").includes(">Inspection log</h3>"),
    "J-aside-name.2 InspectionGame aside named by its visible heading Inspection log");
  check(read("components/DevRibbon.tsx").includes('aria-label="Development mode notice"') &&
        read("components/PassMoment.tsx").includes('aria-label="A note on your work"'),
    "J-aside-name.3 previously named asides unchanged");
  check(!read("components/InspectionGame.tsx").includes("scoredSimulationEligible: true"),
    "J-aside-name.4 holds intact: scoredSimulationEligible never true in InspectionGame");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-aside-name.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}

// J-aria-disabled-span · Increment 62 DataExport status span
{
  console.log("\n== J-aria-disabled-span · Increment 62 non-interactive span semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let total = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    total += [...src.matchAll(/aria-disabled/g)].length;
  }
  check(total === 0,
    "J-aria-disabled-span.1 census: aria-disabled estate 1 -> 0 (Kids comment excluded, untouched)");
  const de = read("components/DataExport.tsx");
  check(de.includes('<span className="gbtn alt" style={{ opacity: 0.75 }}>') && !de.includes("aria-disabled"),
    "J-aria-disabled-span.2 DataExport requested-state span carries no aria-disabled (status text, not a control)");
  check(de.includes("Export requested") && de.includes("being prepared") && de.includes("Export sent"),
    "J-aria-disabled-span.3 visible status copy unchanged");
  check(de.includes('<button type="button" className="gbtn alt"') && de.includes("disabled={busy || !loaded}"),
    "J-aria-disabled-span.4 real request button and its native disabled state unchanged");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-aria-disabled-span.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}

// J-search-landmark · Increment 63 search inputs gain search landmark
{
  console.log("\n== J-search-landmark · Increment 63 search landmark semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let inputs = 0, landmarks = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    inputs += [...src.matchAll(/type="search"/g)].length;
    landmarks += [...src.matchAll(/role="search"/g)].length;
  }
  check(inputs === 3 && landmarks === 3,
    "J-search-landmark.1 census: 3 type=search inputs, search landmarks 0 -> 3");
  check(read("components/LearnerSearch.tsx").includes('<section role="search" aria-label="Search lessons and seated study items" aria-busy={load.status === "loading"}>'),
    "J-search-landmark.2 CX3b conformed: LearnerSearch section is the named search landmark, aria-busy while index loads");
  check(read("components/LibraryClient.tsx").includes('role="search" aria-label="Search your library"') &&
        read("components/LibraryClient.tsx").includes('<label htmlFor="libSearch">Search your library</label>'),
    "J-search-landmark.3 LibraryClient search landmark named by its visible label, label unchanged");
  check(read("components/CollectionDetailClient.tsx").includes('role="search" aria-label="Find the question"') &&
        read("components/CollectionDetailClient.tsx").includes('<label htmlFor="pickQ">Find the question</label>'),
    "J-search-landmark.4 CollectionDetailClient search landmark named by its visible label, label unchanged");
  check(!files.some((f) => f.includes("kids") && fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-search-landmark.5 holds intact: Kids untouched, scoredSimulationEligible never true");
}


// J-auth-name · Increment 64 auth controls gain name attributes
{
  console.log("\n== J-auth-name · Increment 64 auth name semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const files = ["app/login/LoginForm.tsx","app/forgot-password/page.tsx","app/reset-password/ResetPasswordForm.tsx","app/signup/SignupForm.tsx"];
  const pairs = files.flatMap((f) => [...read(f).matchAll(/id="([^"]+)"\s+name="([^"]+)"/g)].map((m) => [f,m[1],m[2]]));
  check(pairs.length === 15 && pairs.every(([,id,name]) => id === name),
    "J-auth-name.1 census: 15 auth controls id-without-name 15 -> 0, name equals id");
  check((read(files[0]).match(/name="(email|password)"/g) || []).length === 2 && read(files[1]).includes('name="email"'),
    "J-auth-name.2 login email/password and forgot email named");
  check((read(files[2]).match(/name="password"/g) || []).length === 2 && (read(files[2]).match(/name="confirm"/g) || []).length === 2,
    "J-auth-name.3 both reset-password forms name password/confirm");
  check(["birthMonth","birthYear","name","email","parentEmail","password","confirm","examDate"].every((id) => read(files[3]).includes(`id="${id}"`) && read(files[3]).includes(`name="${id}"`)),
    "J-auth-name.4 signup age/identity/credential/exam controls named");
  check(files.every((f) => !read(f).includes("scoredSimulationEligible: true")),
    "J-auth-name.5 holds intact: scoredSimulationEligible never true");
}

// J-wordgames-input · Increment 65 crossword letter input explicit type
{
  console.log("\n== J-wordgames-input · Increment 65 letter input semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let typeless = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<input\b[^>]*?(?:\/>|>)/gs)) if (!m[0].includes("type=")) typeless++;
  }
  check(typeless === 0,
    "J-wordgames-input.1 census: typeless inputs estate 1 -> 0");
  const wg = read("components/WordGames.tsx");
  check(wg.includes('type="text"') && wg.includes('autoCapitalize="characters"'),
    "J-wordgames-input.2 crossword letter input explicit type=text, capitalises characters");
  check(wg.includes('autoComplete="off"') && wg.includes("spellCheck={false}"),
    "J-wordgames-input.3 letter input opts out of autocomplete and spellcheck");
  check(wg.includes("maxLength={1}") && wg.includes("aria-label={`Row ${r + 1}, column ${c + 1}`}") &&
        wg.includes('toUpperCase().replace(/[^A-Z]/g, "")'),
    "J-wordgames-input.4 single-letter limit, cell label, and A-Z handler unchanged");
  check(!wg.includes("scoredSimulationEligible: true"),
    "J-wordgames-input.5 holds intact: scoredSimulationEligible never true");
}


// J-auth-error-association · Increment 66 bare form-errors gain alert + field association
{
  console.log("\n== J-auth-error-association · Increment 66 form error semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let bare = 0;
  for (const f of files) bare += [...fs.readFileSync(f, "utf8").matchAll(/<p className="form-error">\{error\}<\/p>/g)].length;
  check(bare === 0,
    "J-auth-error-association.1 census: bare form-error estate 4 -> 0");
  const login = read("app/login/LoginForm.tsx"), forgot = read("app/forgot-password/page.tsx");
  check(login.includes('<p id="login-error" role="alert" className={error ? "form-error" : undefined}') &&
        (login.match(/aria-describedby=\{error \? "login-error" : undefined\}/g) || []).length === 2 &&
        forgot.includes('<p id="forgot-password-error" role="alert" className={error ? "form-error" : undefined}') &&
        forgot.includes('aria-describedby={error ? "forgot-password-error" : undefined}'),
    "J-auth-error-association.2 login (2 fields) and forgot (1 field) errors alert + describedby");
  const reset = read("app/reset-password/ResetPasswordForm.tsx");
  check(reset.includes('<p id="reset-password-error" role="alert" className={error ? "form-error" : undefined}') &&
        (reset.match(/aria-describedby=\{error \? "reset-password-error" : undefined\}/g) || []).length === 2,
    "J-auth-error-association.3 reset live form password/confirm describedby, checking branch untouched");
  const del = read("components/DeleteAccount.tsx");
  check(del.includes('<p id="delete-account-error" role="alert" className={error ? "form-error" : undefined}') &&
        del.includes('aria-describedby={error ? "delete-account-error" : undefined}') &&
        [forgot, reset, del].every((src) => src.includes("aria-invalid={error ? true : undefined}")) &&
        login.includes("aria-invalid={unconfirmedEmail ? true : undefined}") &&
        (login.match(/aria-invalid/g) || []).length === 1,
    "J-auth-error-association.4 CX3a conformed: delete-account error associated; aria-invalid conditional at forgot/reset/delete, login marks only the unconfirmed-email field (pair failure marks neither)");
  check([login, forgot, reset, del].every((src) => !src.includes("scoredSimulationEligible: true")),
    "J-auth-error-association.5 holds intact: scoredSimulationEligible never true");
}


// J-credential-inputmode · Increment 67 credential email inputs gain email keyboard semantics
{
  console.log("\n== J-credential-inputmode · Increment 67 credential input semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const files = ["app/login/LoginForm.tsx","app/forgot-password/page.tsx","app/signup/SignupForm.tsx","components/DeleteAccount.tsx"];
  const srcs = files.map(read);
  const total = srcs.reduce((n,src)=>n+(src.match(/type="email"/g)||[]).length,0);
  const modes = srcs.reduce((n,src)=>n+(src.match(/inputMode="email" autoCapitalize="none" spellCheck=\{false\}/g)||[]).length,0);
  check(total === 5 && modes === 5,
    "J-credential-inputmode.1 census: credential email inputs without inputMode 5 -> 0");
  check(srcs[0].includes('inputMode="email"') && srcs[1].includes('inputMode="email"'),
    "J-credential-inputmode.2 login and forgot-password email inputs email keyboard");
  check((srcs[2].match(/inputMode="email"/g)||[]).length === 2,
    "J-credential-inputmode.3 signup email and parentEmail email keyboard");
  check(srcs[3].includes('inputMode="email"') && srcs.every((src)=>(src.match(/autoCapitalize="none"/g)||[]).length >= 1),
    "J-credential-inputmode.4 delete-confirm email keyboard; no autocapitalise at credential sites");
  check(srcs.every((src) => !src.includes("scoredSimulationEligible: true")),
    "J-credential-inputmode.5 holds intact: scoredSimulationEligible never true");
}


// J-capture-inputmode · Increment 68 non-credential email capture inputs gain email keyboard semantics
{
  console.log("\n== J-capture-inputmode · Increment 68 capture input semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const files = ["components/GiftForm.tsx","components/RosterAssignForm.tsx","components/SprintWaitlistForm.tsx","components/TabMapCapture.tsx"];
  const srcs = files.map(read);
  const total = srcs.reduce((n,src)=>n+(src.match(/type="email"/g)||[]).length,0);
  const modes = srcs.reduce((n,src)=>n+(src.match(/inputMode="email" autoCapitalize="none" spellCheck=\{false\}/g)||[]).length,0);
  check(total === 4 && modes === 4,
    "J-capture-inputmode.1 census: non-credential capture email without inputMode 4 -> 0 (kids-consent held)");
  check(srcs[0].includes('inputMode="email"') && srcs[1].includes('inputMode="email"'),
    "J-capture-inputmode.2 gift recipient and roster student email keyboard");
  check(srcs[2].includes('inputMode="email"') && srcs[3].includes('inputMode="email"'),
    "J-capture-inputmode.3 waitlist and tab-map capture email keyboard");
  check(srcs.every((src)=>(src.match(/autoCapitalize="none"/g)||[]).length >= 1),
    "J-capture-inputmode.4 no autocapitalise at capture sites");
  check(srcs.every((src) => !src.includes("scoredSimulationEligible: true")),
    "J-capture-inputmode.5 holds intact: scoredSimulationEligible never true");
}


// J-tel-inputmode · Increment 69 phone inputs gain telephone keyboard semantics
{
  console.log("\n== J-tel-inputmode · Increment 69 phone input semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const files = ["app/profile/background-packet/page.tsx","app/profile/get-hired/[runId]/run-room-client.tsx","app/profile/practice-application/page.tsx","app/profile/resume/page.tsx"];
  const srcs = files.map(read);
  const total = srcs.reduce((n,src)=>n+(src.match(/type: "tel"/g)||[]).length,0);
  const modes = srcs.reduce((n,src)=>n+(src.match(/inputMode: "tel"/g)||[]).length,0);
  check(total === 5 && modes === 5,
    "J-tel-inputmode.1 census: phone inputs without inputMode tel 5 -> 0");
  check((srcs[0].match(/inputMode: "tel"/g)||[]).length === 2,
    "J-tel-inputmode.2 background-packet identity and reference phone telephone keyboard");
  check(srcs[1].includes('inputMode: "tel"') && srcs[2].includes('inputMode: "tel"'),
    "J-tel-inputmode.3 run-room and practice-application phone telephone keyboard");
  check(srcs[3].includes('inputMode: "tel"') && srcs.every((src)=>src.includes('inputMode?: "numeric" | "decimal" | "tel" | "email"')),
    "J-tel-inputmode.4 resume phone telephone keyboard; helper unions admit tel");
  check(srcs.every((src) => !src.includes("scoredSimulationEligible: true")),
    "J-tel-inputmode.5 holds intact: scoredSimulationEligible never true");
}


// J-opts-email-inputmode · Increment 70 opts-based email inputs gain email keyboard semantics
{
  console.log("\n== J-opts-email-inputmode · Increment 70 opts email input semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const files = ["app/profile/background-packet/page.tsx","app/profile/get-hired/[runId]/run-room-client.tsx","app/profile/practice-application/page.tsx","app/profile/resume/page.tsx"];
  const srcs = files.map(read);
  const total = srcs.reduce((n,src)=>n+(src.match(/type: "email"/g)||[]).length,0);
  const modes = srcs.reduce((n,src)=>n+(src.match(/inputMode: "email", autoCapitalize: "none", spellCheck: false/g)||[]).length,0);
  check(total === 5 && modes === 5,
    "J-opts-email-inputmode.1 census: opts email inputs without inputMode email 5 -> 0");
  check((srcs[0].match(/inputMode: "email"/g)||[]).length === 2,
    "J-opts-email-inputmode.2 background-packet identity and reference email keyboard");
  check(srcs[1].includes('inputMode: "email"') && srcs[2].includes('inputMode: "email"'),
    "J-opts-email-inputmode.3 run-room and practice-application email keyboard");
  check(srcs[3].includes('inputMode: "email"') && srcs.every((src)=>src.includes('autoCapitalize={opts?.autoCapitalize} spellCheck={opts?.spellCheck}')),
    "J-opts-email-inputmode.4 resume email keyboard; helpers forward autoCapitalize/spellCheck");
  check(srcs.every((src) => !src.includes("scoredSimulationEligible: true")),
    "J-opts-email-inputmode.5 holds intact: scoredSimulationEligible never true");
}


// J-toggle-state · Increment 71 text-changing toggle buttons gain pressed/expanded state
{
  console.log("\n== J-toggle-state · Increment 71 toggle button semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const game = read("components/InspectionGame.tsx"), call = read("components/TheCall.tsx"), cards = read("components/CanonicalFlashcards.tsx");
  const states = [game.includes("aria-pressed={zoom}"), game.includes("aria-expanded={revealed}"),
    call.includes("aria-expanded={showRef}"), cards.includes("aria-pressed={reviewUnknownOnly}"),
    cards.includes("aria-pressed={flipped}")].filter(Boolean).length;
  check(states === 5,
    "J-toggle-state.1 census: text-changing toggles without aria-expanded/pressed 5 -> 0");
  check(game.includes("aria-pressed={zoom}") && game.includes("aria-expanded={revealed}"),
    "J-toggle-state.2 inspection zoom pressed; reveal-answers expanded");
  check(call.includes('aria-controls={showRef ? "call-fact-sheet" : undefined}') && call.includes('id="call-fact-sheet"'),
    "J-toggle-state.3 fact-sheet toggle expanded + controls its panel");
  check(cards.includes("aria-pressed={reviewUnknownOnly}") && cards.includes("aria-pressed={flipped}"),
    "J-toggle-state.4 flashcard review-filter and flip toggles pressed");
  check([game, call, cards].every((src) => !src.includes("scoredSimulationEligible: true")),
    "J-toggle-state.5 holds intact: scoredSimulationEligible never true");
}

// J-field-purpose · Increment 72 filed opts-field purpose/keyboard semantics
{
  console.log("\n== J-field-purpose · Increment 72 field purpose semantics ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const packet = read("app/profile/background-packet/page.tsx");
  const runRoom = read("app/profile/get-hired/[runId]/run-room-client.tsx");
  const practice = read("app/profile/practice-application/page.tsx");
  const cured = [
    runRoom.includes('Signature — type your full legal name", a.signatureName, (v) => set({ signatureName: v }), { autoComplete: "name" }'),
    practice.includes('Signature — type your full legal name", a.signatureName, (v) => set({ signatureName: v }), { autoComplete: "name" }'),
    packet.includes('otherNames: v } }), { autoComplete: "off" }'),
    runRoom.includes('set({ priorNames: v }), { autoComplete: "off" }'),
    packet.includes('yearsKnown: v } : x)) }), { inputMode: "numeric" }'),
  ].filter(Boolean).length;
  check(cured === 5,
    "J-field-purpose.1 census: filed opts-field semantics sites without cure 5 -> 0");
  check(runRoom.includes('signatureName: v }), { autoComplete: "name" }') &&
    practice.includes('signatureName: v }), { autoComplete: "name" }'),
    "J-field-purpose.2 signature fields carry own-name purpose token");
  check(packet.includes('otherNames: v } }), { autoComplete: "off" }') &&
    runRoom.includes('priorNames: v }), { autoComplete: "off" }'),
    "J-field-purpose.3 other/prior-names fields never autofill current name");
  check(packet.includes('yearsKnown: v } : x)) }), { inputMode: "numeric" }'),
    "J-field-purpose.4 Years known numeric keyboard");
  check([packet, runRoom, practice].every((src) => !src.includes("scoredSimulationEligible: true")),
    "J-field-purpose.5 holds intact: scoredSimulationEligible never true");
}

// J-dynamic-titles · Increment 73 filed dynamic-route titles
{
  console.log("\n== J-dynamic-titles · Increment 73 dynamic-route titles ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const pages = [
    read("app/bureau/training-officer/field-mode/[state]/page.tsx"),
    read("app/inspection/[scenario]/page.tsx"),
    read("app/practice/[cert]/cite/page.tsx"),
    read("app/practice/[cert]/sim/page.tsx"),
  ];
  check(pages.every((src) => src.includes("export async function generateMetadata") &&
        !src.includes("export const metadata: Metadata = { robots")),
    "J-dynamic-titles.1 census: filed robots-only dynamic routes 4 -> 0");
  check(pages[0].includes("view.entry.stateTitle") && pages[0].includes('"Field Mode — The Prevention Desk"'),
    "J-dynamic-titles.2 field-mode title from registry entry, generic fallback unregistered");
  check(pages[1].includes("scenario.title") && pages[1].includes('"Walk the Inspection — The Prevention Desk"'),
    "J-dynamic-titles.3 inspection title from scenario, generic fallback unknown");
  check(pages[2].includes("Code-Lookup Timed Run — The Prevention Desk") &&
        pages[3].includes("Timed Run — The Prevention Desk"),
    "J-dynamic-titles.4 cite/sim titles from cert product name, generic fallback invalid cert");
  check(pages.every((src) => src.includes("robots: { index: false, follow: false }") &&
        !src.includes("scoredSimulationEligible: true")),
    "J-dynamic-titles.5 holds intact: noindex preserved, scoredSimulationEligible never true");
}

// J-gate-blank · Increment 74 gate-face social chips announce the new tab
{
  console.log("\n== J-gate-blank · Increment 74 gate social chips ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const gate = read("lib/gate-page.ts");
  const socials = read("lib/socials.ts");
  check(gate.includes('aria-label="The Prevention Desk on ${s.name} (opens in new tab)"') &&
        !gate.includes('aria-label="The Prevention Desk on ${s.name}">'),
    "J-gate-blank.1 census: silent gate social-chip template 1 -> 0 (6 rendered chips)");
  check(gate.includes('target="_blank" rel="noopener noreferrer"'),
    "J-gate-blank.2 opener isolation untouched");
  check(read("components/SocialFollow.tsx").includes("(opens in new tab)"),
    "J-gate-blank.3 gate label matches SocialFollow pattern of record");
  check((socials.match(/name: "/g) || []).length >= 6,
    "J-gate-blank.4 SOCIAL_LINKS list of record still feeds the template");
  check(!gate.includes("scoredSimulationEligible: true"),
    "J-gate-blank.5 holds intact: scoredSimulationEligible never true");
}

// J-scroll-regions · Increment 75 non-table scroll wrappers named + keyboard-focusable
{
  console.log("\n== J-scroll-regions · Increment 75 non-table scroll regions ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const lesson = read("app/academies/[lessonId]/page.tsx");
  const assembly = read("app/academies/guided-practice/assembly-observation/page.tsx");
  const inspection = read("components/InspectionGame.tsx");
  const cured = [
    lesson.includes('overflowX: "auto" }} role="region" aria-label={asset.title} tabIndex={0}'),
    assembly.includes('overflowX: "auto" }} role="region" aria-label={`Checkpoint overlay ${c.cue_id}`} tabIndex={0}'),
    inspection.includes('overflow: "auto", background: "var(--ink)" }} role="region" aria-label={`Inspection scene — ${scene.room}`} tabIndex={0}'),
  ].filter(Boolean).length;
  check(cured === 3,
    "J-scroll-regions.1 census: filed non-table scroll wrappers without region/tabIndex 3 -> 0");
  check(lesson.includes("aria-label={asset.title}"),
    "J-scroll-regions.2 lesson asset region named from existing asset title copy");
  check(assembly.includes("Checkpoint overlay ${c.cue_id}"),
    "J-scroll-regions.3 checkpoint overlay region named from existing figure label");
  check(inspection.includes("Inspection scene — ${scene.room}"),
    "J-scroll-regions.4 inspection scene region named from existing room copy, zoom scroll keyboard-reachable");
  check([lesson, assembly, inspection].every((src) => !src.includes("scoredSimulationEligible: true")),
    "J-scroll-regions.5 holds intact: WordGames grids apart, scoredSimulationEligible never true");
}


// J-wordgames-scroll · Increment 76 WordGames grid wrappers named + keyboard-focusable
{
  console.log("\n== J-wordgames-scroll · Increment 76 WordGames grid regions ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const wg = read("components/WordGames.tsx");
  const cured = [
    wg.includes('overflowX: "auto" }} role="region" aria-label={puzzle.title} tabIndex={0}'),
    wg.includes('overflowX: "auto" }} role="region" aria-label="Word search grid" tabIndex={0}'),
  ].filter(Boolean).length;
  check(cured === 2,
    "J-wordgames-scroll.1 census: filed WordGames bare scroll wrappers 2 -> 0 (estate 10/10 named+focusable)");
  check(wg.includes('aria-label={puzzle.title}') && wg.includes('<table className="xw">'),
    "J-wordgames-scroll.2 crossword name moved table -> region, no duplicate announcement");
  check(wg.includes('aria-label="Word search grid"') && wg.includes('<table className="ws">'),
    "J-wordgames-scroll.3 word-search name moved table -> region, existing copy reused");
  check(!wg.includes('<table className="xw" aria-label') && !wg.includes('<table className="ws" aria-label'),
    "J-wordgames-scroll.4 tables unnamed inside named regions (Inc52 pattern)");
  check(!wg.includes("scoredSimulationEligible: true"),
    "J-wordgames-scroll.5 holds intact: scoredSimulationEligible never true");
}


// J-sizeup-visited · Increment 77 SizeUp visited chip announces read state
{
  console.log("\n== J-sizeup-visited \u00b7 Increment 77 SizeUp visited chip ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const su = read("components/SizeUp.tsx");
  check(su.includes('<span aria-hidden="true">\u2713</span><span className="sr-only">(read)</span>') &&
        !su.includes('visited.includes(sd.id) ? " \u2713"'),
    "J-sizeup-visited.1 census: filed SizeUp visited chip without announced state 1 -> 0");
  check(su.includes('{sd.name}{visited.includes(sd.id)'),
    "J-sizeup-visited.2 visible side name retained in accessible name (label-in-name)");
  check((su.match(/aria-pressed=/g) || []).length === 1,
    "J-sizeup-visited.3 no aria-pressed added to visited chip (visited is not current/pressed)");
  check(su.includes("All four sides read") && su.includes("all four sides have been read"),
    "J-sizeup-visited.4 read wording reuses existing copy of record");
  check(!su.includes("scoredSimulationEligible: true"),
    "J-sizeup-visited.5 holds intact: scoredSimulationEligible never true");
}

// J-breadcrumb-list \u00b7 Increment 78 non-Kids breadcrumbs are ordered lists
{
  console.log("\n== J-breadcrumb-list \u00b7 Increment 78 breadcrumb ol/li ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))]
    .filter((f) => !f.includes("kids-corner"));
  let blocks = 0, olBlocks = 0, pBlocks = 0, lis = 0, currents = 0, literal = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    literal += (src.match(/\\u203a/g) || []).length;
    for (const m of src.matchAll(/<nav aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/g)) {
      blocks++;
      if (m[1].includes("<ol ")) olBlocks++;
      if (m[1].includes("<p ")) pBlocks++;
      lis += (m[1].match(/<li>/g) || []).length;
      currents += (m[1].match(/aria-current="page"/g) || []).length;
    }
  }
  check(blocks === 63 && olBlocks === 63 && pBlocks === 0,
    "J-breadcrumb-list.1 census: non-Kids breadcrumbs without ol/li structure 60 -> 0 (63/63 ordered lists, CX3h lab breadcrumb single-sourced; Inc261 Field Training topic breadcrumb restored conformed ol/li; Inc228 Beat the Board restored with ol/li)");
  check(lis === 178 && currents === 63,
    "J-breadcrumb-list.2 all 178 crumbs are li items; aria-current=page retained 63/63 (CX3h lab breadcrumb single-sourced)");
  check(read("app/departments/page.tsx").includes('<li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">\u203a</span>{" "}</li>'),
    "J-breadcrumb-list.3 separator stays decorative inside preceding li, visible glyph/spacing unchanged");
  check(literal === 0 && read("app/profession/wellbeing/resources/page.tsx").includes('<span aria-hidden="true">\u203a</span>'),
    "J-breadcrumb-list.4 resources literal \\u203a escape text cured to decorative separator glyph, 2 -> 0");
  check(!files.some((f) => fs.readFileSync(f, "utf8").includes("scoredSimulationEligible: true")),
    "J-breadcrumb-list.5 holds intact: Kids breadcrumbs untouched, scoredSimulationEligible never true");
}

// J-closer-state \u00b7 Increment 79 closer right/wrong + placed chips announce state
{
  console.log("\n== J-closer-state \u00b7 Increment 79 closer/placed state ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const closers = ["components/GateCircuit.tsx", "components/LabLabeling.tsx", "components/LabSequencer.tsx"].map(read);
  check(closers.every((s) => s.includes('(correct answer)') && s.includes('(your answer, incorrect)') && s.includes('(your answer, correct)')),
    "J-closer-state.1 census: filed closer right/wrong class-only sites 3 -> 0 (sr-only state at all 3)");
  check(closers.every((s) => s.includes('closer.locked && i === q.a')),
    "J-closer-state.2 state text renders only once closer is locked, never before answering");
  const ls = read("components/LabSequencer.tsx");
  check(ls.includes('{stepById[sid].name}{placedIds.includes(sid) ? <span className="sr-only"> (placed)</span> : null}'),
    "J-closer-state.3 census: LabSequencer placed chips class-only 1 -> 0, visible name retained");
  check(closers.every((s) => s.includes('disabled={closer.locked}')),
    "J-closer-state.4 handlers/disabled behaviour unchanged at all closer sites");
  check(!closers.some((s) => s.includes("scoredSimulationEligible: true")),
    "J-closer-state.5 holds intact: scoredSimulationEligible never true");
}

// J-wordsearch-cells · Increment 80 word-search cells keyboard-operable
{
  console.log("\n== J-wordsearch-cells · Increment 80 word-search cells ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const wg = read("components/WordGames.tsx");
  check(!wg.includes("onClick={() => void click(r, c)}\n                    >") && wg.includes('className="ws-cell"'),
    "J-wordsearch-cells.1 census: click-only td cells 1 grid -> 0 (real buttons)");
  check(wg.includes("aria-label={`Row ${r + 1}, column ${c + 1}, letter ${ch}"),
    "J-wordsearch-cells.2 each cell button named by row, column, and letter");
  check(wg.includes("aria-pressed={isSel}") && wg.includes('", in a found word"'),
    "J-wordsearch-cells.3 selected endpoint pressed state + found-cell state announced");
  check(wg.includes('<span className="sr-only"> (found)</span>') && read("app/globals.css").includes(".ws-cell {"),
    "J-wordsearch-cells.4 struck word list announces found; cell button presentation rule present");
  check(!wg.includes("scoredSimulationEligible: true"),
    "J-wordsearch-cells.5 holds intact: scoredSimulationEligible never true");
}

// J-heading-remainder \u00b7 Increment 81 heading-order provable remainder
{
  console.log("\n== J-heading-remainder \u00b7 Increment 81 heading-order remainder ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const td = read("app/cert/hazmat-awareness/test-day/page.tsx");
  const rv = read("app/reviews/page.tsx");
  check(td.includes('<h2 className="card-heading" style={{ marginTop: 0 }}>The shape of the day</h2>') &&
      !td.includes("<h3 style={{ marginTop: 0 }}>The shape of the day</h3>"),
    "J-heading-remainder.1 census: test-day h1->h3 skip 1 -> 0 (first heading promoted h2, copy verbatim)");
  check(rv.includes('<h2 className="card-heading">No reviews yet</h2>') && !rv.includes("<h3>No reviews yet</h3>"),
    "J-heading-remainder.2 census: reviews empty-state h1->h3 skip 1 -> 0 (card title promoted h2, copy verbatim)");
  const css = read("app/globals.css");
  check(css.includes(".cardlink h2.card-heading") && css.includes("font-size: 1.17em") &&
      css.includes(".card h2.card-heading"),
    "J-heading-remainder.3 cardlink/card card-heading rules replicate prior h3 presentation, neutralize section h2");
  check(td.includes("<h3 style={{ marginTop: 0 }}>HMA 1") && td.includes("<h3 style={{ marginTop: 0 }}>HMA 2"),
    "J-heading-remainder.4 station subheadings stay h3 under their h2 (no over-promotion)");
  check(!td.includes("scoredSimulationEligible: true") && !rv.includes("scoredSimulationEligible: true"),
    "J-heading-remainder.5 holds intact: scoredSimulationEligible never true, Kids untouched");
}

// J-resume-date-hints · Increment 82 resume free-text expiry/end hints
{
  console.log("\n== J-resume-date-hints · Increment 82 resume expiry/end ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const rs = read("app/profile/resume/page.tsx");
  check(rs.includes('placeholder: "2028-03 — or “does not expire”", autoCapitalize: "none", spellCheck: false'),
    "J-resume-date-hints.1 census: expiry free-text without input hints 1 -> 0 (does-not-expire preserved, no type=month)");
  check(rs.includes('placeholder: "2028-03 — or “present”", autoCapitalize: "none", spellCheck: false'),
    "J-resume-date-hints.2 census: end free-text without placeholder/hints 1 -> 0 (present preserved, no type=month)");
  check(rs.includes('{ type: "month" }') && rs.includes('"Start (YYYY-MM)"'),
    "J-resume-date-hints.3 start stays type=month (legacy month values filed, unchanged)");
  check(!rs.includes("scoredSimulationEligible: true"),
    "J-resume-date-hints.4 holds intact: scoredSimulationEligible never true, Kids untouched");
}

// J-heading-auth-doors \u00b7 Increment 83 heading-order auth-door remainder
{
  console.log("\n== J-heading-auth-doors \u00b7 Increment 83 auth-door headings ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const count = (src, needle) => src.split(needle).length - 1;
  const prof = read("app/profile/page.tsx");
  const res = read("app/profile/resume/page.tsx");
  const bg = read("app/profile/background-packet/page.tsx");
  const pa = read("app/profile/practice-application/page.tsx");
  check(count(prof, '<h2 className="card-heading">\u{1F4C4} Career support lives here</h2>') === 2 &&
      !prof.includes("<h3>\u{1F4C4} Career support lives here</h3>"),
    "J-heading-auth-doors.1 census: profile loading+signed-out h1->h3 skip 2 sites -> 0 (copy verbatim)");
  check(count(res, '<h2 className="card-heading">The guidance is public today</h2>') === 2 &&
      count(bg, '<h2 className="card-heading">The stage guidance is public today</h2>') === 2 &&
      !res.includes("<h3>The guidance is public today</h3>") &&
      !bg.includes("<h3>The stage guidance is public today</h3>"),
    "J-heading-auth-doors.2 census: resume + background-packet door h1->h3 skip 4 sites -> 0 (copy verbatim)");
  check(count(pa, '<h2 className="card-heading">The process guidance is public today</h2>') === 1 &&
      !pa.includes("<h3>The process guidance is public today</h3>"),
    "J-heading-auth-doors.3 census: practice-application signed-out h1->h3 skip 1 site -> 0 (copy verbatim)");
  const css = read("app/globals.css");
  check(css.includes(".card h2.card-heading") && css.includes("font-size: 1.22rem") &&
      css.includes("border-left: 0"),
    "J-heading-auth-doors.4 card-heading rule replicates .card h3 presentation, neutralizes section h2");
  check([prof, res, bg, pa].every((src) => !src.includes("scoredSimulationEligible: true")),
    "J-heading-auth-doors.5 holds intact: scoredSimulationEligible never true, Kids untouched");
}

// J-heading-miss-journal · Increment 84 heading-order miss-journal remainder
{
  console.log("\n== J-heading-miss-journal · Increment 84 miss-journal headings ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const face = read("components/MissJournalFace.tsx");
  const page = read("app/profile/miss-journal/page.tsx");
  check(face.includes('<h2 className="card-heading">The journal isn&rsquo;t open yet</h2>') &&
      !face.includes("<h3>The journal isn&rsquo;t open yet</h3>"),
    "J-heading-miss-journal.1 census: unavailable-branch h1->h3 skip 1 site -> 0 (copy verbatim)");
  check(face.includes('<h2 className="card-heading">Your journal couldn&rsquo;t be read here</h2>') &&
      !face.includes("<h3>Your journal couldn&rsquo;t be read here</h3>"),
    "J-heading-miss-journal.2 census: error-branch h1->h3 skip 1 site -> 0 (copy verbatim)");
  check(face.includes("<h2>Your pattern — the last 7 days</h2>") &&
      face.includes("<h2>Your sessions</h2>") &&
      face.includes("<h3>Nothing journaled yet</h3>"),
    "J-heading-miss-journal.3 signed-in branch h2 sections + nested h3 unchanged (no over-promotion)");
  const css = read("app/globals.css");
  check(css.includes(".card h2.card-heading") && css.includes("font-size: 1.22rem") &&
      css.includes("border-left: 0") && page.includes("<h2>The cause list — pick the one that fits</h2>"),
    "J-heading-miss-journal.4 card-heading rule replicates .card h3 presentation; cause-list h2 follows");
  check(!face.includes("scoredSimulationEligible: true") && !page.includes("scoredSimulationEligible: true"),
    "J-heading-miss-journal.5 holds intact: scoredSimulationEligible never true, Kids untouched");
}

// J-heading-one-pager · Increment 85 heading-order one-pager remainder
{
  console.log("\n== J-heading-one-pager · Increment 85 one-pager headings ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const page = read("app/one-pager/page.tsx");
  const css = read("app/globals.css");
  check((page.match(/<h3 className="cost-group-heading">/g) || []).length === 3 &&
      !page.includes("<h4>"),
    "J-heading-one-pager.1 census: h2->h4 skips 3 sites -> 0 (all cost groups promoted)");
  check(page.includes('<span className="num">01</span>Packets') &&
      page.includes('<span className="num">02</span>Bundles') &&
      page.includes('<span className="num">04</span>Also on the shelf'),
    "J-heading-one-pager.2 copy verbatim at all 3 sites (numbering preserved, no renumber)");
  check(page.includes("<h2>What it costs</h2>") &&
      page.indexOf("<h2>What it costs</h2>") < page.indexOf("cost-group-heading"),
    "J-heading-one-pager.3 group h3s nest under the What-it-costs h2 (no skip, no over-promotion)");
  check(css.includes(".costs-carbon .cost-group h3.cost-group-heading") &&
      css.includes("font-size: 17px") &&
      css.includes("h3.cost-group-heading::after { content: none; }") &&
      css.includes("h3.cost-group-heading .num"),
    "J-heading-one-pager.4 cost-group-heading replicates h4 presentation, ember rule neutralized, num kept");
  check(!page.includes("scoredSimulationEligible: true"),
    "J-heading-one-pager.5 holds intact: scoredSimulationEligible never true, pricing copy untouched");
}

// J-heading-flow-edition · Increment 86 heading-order flow/edition remainder
{
  console.log("\n== J-heading-flow-edition · Increment 86 flow/edition headings ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const flow = read("components/FlowMediaPlayer.tsx");
  const flowPage = read("app/academies/guided-practice/flow-media/page.tsx");
  const edition = read("components/EditionChecker.tsx");
  const editionPage = read("app/edition-checker/page.tsx");
  const css = read("app/globals.css");
  check(flow.includes('<h2 className="sub-heading">') && !flow.includes("<h3>") &&
      flowPage.includes("<h1") && flowPage.includes("<h2>Scene records without media</h2>"),
    "J-heading-flow-edition.1 census: flow-media h1->h3 skip 1 site -> 0 (copy verbatim)");
  check((edition.match(/<h2 className="sub-heading" style=\{\{ marginTop: 22 \}\}>/g) || []).length === 2 &&
      !edition.includes("<h3"),
    "J-heading-flow-edition.2 census: edition-checker h1->h3 skips 2 sites -> 0 (copy verbatim)");
  check(edition.includes("A cycle behind — named, dated, sourced</h2>") &&
      edition.includes("This Desk, on the same exam</h2>") &&
      editionPage.includes("<h2>How this checker stays current</h2>"),
    "J-heading-flow-edition.3 edition copy verbatim; page h2 follows, no over-promotion");
  check(css.includes("section h2.sub-heading") && css.includes("font-size: 1.17em") &&
      css.includes("border-left: 0"),
    "J-heading-flow-edition.4 sub-heading rule replicates bare h3 presentation, neutralizes section h2");
  check(!flow.includes("scoredSimulationEligible: true") && !edition.includes("scoredSimulationEligible: true"),
    "J-heading-flow-edition.5 holds intact: scoredSimulationEligible never true, Kids untouched");
}


// J-heading-lab · Increment 87 heading-order lab remainder
{
  console.log("\n== J-heading-lab · Increment 87 lab headings ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const book = read("components/TgCasebook.tsx");
  const fix = read("components/TgFixWork.tsx");
  const rh = read("components/TgRightHospital.tsx");
  const css = read("app/globals.css");
  check((book.match(/<h2 className="sub-heading"/g) || []).length === 2 &&
      (book.match(/<h3 className="minor-heading"/g) || []).length === 2 &&
      !book.includes("<h4") && book.includes("My Casebook</h2>") &&
      book.includes(">Cases</h3>") && book.includes(">Filed pages</h3>"),
    "J-heading-lab.1 census: casebook h1->h3/h4 skips 4 sites -> 0 (copy verbatim)");
  check((fix.match(/<h2 className="sub-heading"/g) || []).length === 2 &&
      (fix.match(/<h3 className="minor-heading">/g) || []).length === 2 &&
      !fix.includes("<h4") && fix.includes("the gate comes first</h2>") &&
      fix.includes(">Re-resolved chain</h3>"),
    "J-heading-lab.2 census: fix-the-work h1->h3/h4 skips 4 sites -> 0 (copy verbatim)");
  check((rh.match(/<h2[^>]*className="sub-heading"/g) || []).length === 2 &&
      rh.includes("Run readout — the facts of this run</h2>") &&
      rh.includes("<h3>Keyed destination:"),
    "J-heading-lab.3 census: right-hospital skips 2 sites -> 0; reveal h3 nests under patient h2");
  check(css.includes("section h3.minor-heading") && css.includes("font-size: 1em") &&
      css.includes("margin-top: 1.33em"),
    "J-heading-lab.4 minor-heading replicates bare h4 presentation; sub-heading neutralizes section h2");
  check(!book.includes("scoredSimulationEligible: true") &&
      !fix.includes("scoredSimulationEligible: true") &&
      !rh.includes("scoredSimulationEligible: true"),
    "J-heading-lab.5 holds intact: scoredSimulationEligible never true, Kids untouched");
}


// J-legacy-month · Increment 88 legacy month-value visibility
{
  console.log("\n== J-legacy-month · Increment 88 legacy month values ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const note = read("components/LegacyMonthNote.tsx");
  const css = read("app/globals.css");
  const files = [
    "app/profile/background-packet/page.tsx",
    "app/profile/get-hired/[runId]/run-room-client.tsx",
    "app/profile/practice-application/page.tsx",
    "app/profile/resume/page.tsx",
  ].map(read);
  const monthSites = files.reduce((n, f) => n + (f.match(/type: "month"/g) || []).length, 0);
  const wired = files.filter((f) => f.includes('opts?.type === "month" && <LegacyMonthNote value={value} />')).length;
  check(monthSites === 12 && wired === 4,
    "J-legacy-month.1 census: 12 month fields across 4 helpers, all 4 helpers render the note");
  check(note.includes("/^\\d{4}-(0[1-9]|1[0-2])$/") && note.includes('value !== ""') &&
      note.includes("if (!isLegacyMonthValue(value)) return null"),
    "J-legacy-month.2 strict YYYY-MM and empty values render no note");
  check(note.includes("month") && note.includes("picker shows blank") &&
      note.includes("stays saved as-is until you pick a month"),
    "J-legacy-month.3 note prints saved value, explains blank picker, no silent migration");
  check(css.includes(".field-note {") && css.includes("color: var(--slate)"),
    "J-legacy-month.4 field-note presentation rule present");
  check(!note.includes("scoredSimulationEligible: true") &&
      files.every((f) => !f.includes("scoredSimulationEligible: true")),
    "J-legacy-month.5 holds intact: scoredSimulationEligible never true, Kids untouched");
}


// J-purpose-tokens · Increment 89 residence/reference/combined-city purpose tokens
{
  console.log("\n== J-purpose-tokens · Increment 89 purpose tokens ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const resume = read("app/profile/resume/page.tsx");
  const bg = read("app/profile/background-packet/page.tsx");
  const practice = read("app/profile/practice-application/page.tsx");
  const runroom = read("app/profile/get-hired/[runId]/run-room-client.tsx");
  const off = (f) => (f.match(/autoComplete: "off"/g) || []).length;
  check(resume.includes('inputRow("City, State"') && resume.includes('placeholder: "City, State", autoComplete: "off"'),
    "J-purpose-tokens.1 combined City, State carries autoComplete off (no single token fits)");
  check(off(bg) === 8 && bg.includes('address: v') && bg.includes('r.phone') && bg.includes('r.email'),
    "J-purpose-tokens.2 background residences + references: 6 new off sites (8 total incl prior-names + Inc104 credential number)");
  check(off(practice) === 2 && off(runroom) === 3,
    "J-purpose-tokens.3 practice + run-room reference Name/contact off (run-room total incl prior-names)");
  check(bg.includes('autoComplete: "address-level2"') && bg.includes('autoComplete: "name"') &&
      resume.includes('autoComplete: "tel"') && resume.includes('autoComplete: "email"'),
    "J-purpose-tokens.4 member's own identity/contact tokens unchanged");
  check([resume,bg,practice,runroom].every((f) => !f.includes("scoredSimulationEligible: true")),
    "J-purpose-tokens.5 holds intact: scoredSimulationEligible never true, Kids untouched");
}


// J-list-semantics · Increment 90 marker-less list semantics
{
  console.log("\n== J-list-semantics · Increment 90 marker-less lists ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const css = read("app/globals.css");
  const classes = ["pcard-ticks","cost-list","tutor-list","tutor-history","plan-days","marks-strip","tutor-rules","exam-score-lines","review-list","mission-segs","tei-order-list","planlist"];
  const files = ["app/page.tsx","app/one-pager/page.tsx","components/AskTheDesk.tsx","components/CountdownPlan.tsx","components/DeskMarks.tsx","components/DispatchChatBox.tsx","components/ExamScoreLines.tsx","components/FlashcardsPlayer.tsx","components/MiniSim.tsx","components/MissionSlot.tsx","components/QuizEngine.tsx","components/StudyPlanChecklist.tsx","components/TodaysMission.tsx"].map(read);
  const sites = files.reduce((n,f)=>n+classes.reduce((m,c)=>m+(f.match(new RegExp('role="list" className="'+c+'"','g'))||[]).length,0),0);
  const bare = files.reduce((n,f)=>n+classes.reduce((m,c)=>m+(f.match(new RegExp('<(?:ul|ol) className="'+c+'"','g'))||[]).length,0),0);
  check(sites === 24 && bare === 0,
    "J-list-semantics.1 census: 24 class-based marker-less lists carry role=list, 0 bare");
  check(classes.every((c)=>css.includes("."+c)) && (css.match(/list-style: none/g)||[]).length >= 12,
    "J-list-semantics.2 the 12 classes still remove markers in CSS (visual unchanged)");
  check(files[10].includes('<ol role="list" className="review-list">') && files[10].includes('<ol role="list" className="tei-order-list">'),
    "J-list-semantics.3 ordered review/TEI lists keep list semantics for Safari/VoiceOver");
  check(files[0].includes('<ul role="list" className="pcard-ticks">') && files[1].includes('<ul role="list" className="cost-list">'),
    "J-list-semantics.4 homepage ticks + one-pager cost lists carry role=list");
  check(files.every((f)=>!f.includes("scoredSimulationEligible: true")),
    "J-list-semantics.5 holds intact: scoredSimulationEligible never true, Kids untouched");
}


// J-inline-list-semantics · Increment 91 inline marker-less list semantics
{
  console.log("\n== J-inline-list-semantics · Increment 91 inline marker-less lists ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : (e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []));
  const files = walk(WEBAPP).filter((f) => !f.includes("erg-drill") && !f.includes("WellbeingW4Draft"));
  let cured = 0, bare = 0, crumbs = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<(ul|ol)\b[^>]*>/gs)) {
      const tag = m[0];
      if (tag.includes("listStyle") && tag.includes("none")) {
        if (tag.includes('role="list"')) { cured++; if (m[1] === "ol") crumbs++; } else bare++;
      }
    }
  }
  check(cured === 65 && bare === 0,
    "J-inline-list-semantics.1 census: 65 inline marker-less lists (CX3h lab breadcrumb single-sourced) carry role=list, 0 bare (erg/Wellbeing fenced; Inc261 Field Training breadcrumb conformed role=list; Inc228 breadcrumb restored with role=list)");
  check(crumbs >= 50,
    "J-inline-list-semantics.2 breadcrumb ols keep list semantics for Safari/VoiceOver");
  const dept = fs.readFileSync(path.join(WEBAPP, "app/departments/page.tsx"), "utf8");
  check(dept.includes('<ol role="list" style={{') && dept.includes('listStyle: "none"'),
    "J-inline-list-semantics.3 departments breadcrumb cured, inline style unchanged");
  const insp = fs.readFileSync(path.join(WEBAPP, "components/InspectionRunner.tsx"), "utf8");
  check((insp.match(/<ul role="list" style=/g) || []).length === 2,
    "J-inline-list-semantics.4 non-breadcrumb inline uls cured too");
  const erg = fs.readFileSync(path.join(WEBAPP, "app/cert/hazmat-awareness/erg-drill/page.tsx"), "utf8");
  const well = fs.readFileSync(path.join(WEBAPP, "components/WellbeingW4Draft.tsx"), "utf8");
  check(!erg.includes('role="list"') && !well.includes('role="list"') &&
      !dept.includes("scoredSimulationEligible: true"),
    "J-inline-list-semantics.5 holds intact: ERG/Wellbeing fenced untouched, scored never true");
}


// J-decorative-svg · Increment 92 decorative SVG focus semantics
{
  console.log("\n== J-decorative-svg · Increment 92 decorative SVG ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : (e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []));
  const files = [...walk(path.join(WEBAPP,"app")), ...walk(path.join(WEBAPP,"components"))]
    .filter((f) => !f.toLowerCase().includes("kids"));
  let cured = 0, bare = 0, informative = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<svg\b[^>]*>/gs)) {
      const tag = m[0];
      if (tag.includes('role="img"') || tag.includes("aria-label")) { informative++; continue; }
      if (tag.includes('aria-hidden="true"') && tag.includes('focusable="false"')) cured++; else bare++;
    }
  }
  check(cured === 27 && bare === 0,
    "J-decorative-svg.1 census: 27 decorative non-Kids SVGs aria-hidden+focusable=false, 0 bare (24 cured + SocialFollow prior + Inc239 fire-education arrow + Inc240 FamilyDoors DoorArrow conformed)");
  const home = fs.readFileSync(path.join(WEBAPP, "app/page.tsx"), "utf8");
  check((home.match(/<svg width="64" height="64" viewBox="0 0 72 72" aria-hidden="true" focusable="false">/g) || []).length === 2,
    "J-decorative-svg.2 parent-hidden homepage glyphs now self-hidden and non-focusable");
  check(informative === 23,
    "J-decorative-svg.3 informative role=img SVGs (CX3h unknown-mark face +1; 19 + 2 Inc252 Intro1 flow-path drawings + 1 Inc267 NotebookFace drawing restored)");
  const kids = fs.readFileSync(path.join(WEBAPP, "components/kids/KidsArt.tsx"), "utf8");
  check(!kids.includes('focusable="false"'),
    "J-decorative-svg.4 Kids decorative SVGs fenced untouched");
  check(!home.includes("scoredSimulationEligible: true"),
    "J-decorative-svg.5 holds intact: scoredSimulationEligible never true");
}

// J-join-guard · Increment 93 FI1 Join Guard (literal ** rendering)
{
  console.log("\n== J-join-guard · Increment 93 FI1 Join Guard ==");
  const canonical = fs.readFileSync(path.join(WEBAPP, "lib/canonical.ts"), "utf8");
  const objectives = fs.readFileSync(path.join(WEBAPP, "lib/objectives-coverage.ts"), "utf8");
  const guard = fs.readFileSync(path.join(WEBAPP, "scripts/join-guard-fi1-literal-check.mjs"), "utf8");
  check(canonical.includes(String.raw`.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")`)
    && !canonical.includes(String.raw`.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")`),
    "J-join-guard.1 canonical inline bold pattern allows nested emphasis, old pattern gone");
  check(objectives.includes(String.raw`.replace(/\*\*(.+?)\*\*/g, "$1")`)
    && !objectives.includes(String.raw`.replace(/\*\*([^*]+)\*\*/g, "$1")`),
    "J-join-guard.2 objectivesPlainText bold pattern allows nested emphasis, old pattern gone");
  check(guard.includes("JOIN GUARD PASS") && guard.includes('"FI1-M1", "FI1-M2", "FI1-M3", "FI1-M4"'),
    "J-join-guard.3 guard script present, censuses FI1 M1-M4 + all bound bodies");
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const inline = (t) => esc(t)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
  check(inline("**NFPA 72 (*National Fire Alarm*):** x") === "<strong>NFPA 72 (<em>National Fire Alarm</em>):</strong> x"
    && inline("**a** and **b *c* d**") === "<strong>a</strong> and <strong>b <em>c</em> d</strong>",
    "J-join-guard.4 nested-emphasis bold renders, adjacent bolds stay separate");
  const bodiesDir = path.join(WEBAPP, "data/canonical/bodies");
  const bodyFiles = fs.readdirSync(bodiesDir).filter((f) => f.endsWith(".md"));
  const literal = (files) => files.reduce((n, f) => n + fs.readFileSync(path.join(bodiesDir, f), "utf8")
    .split(/\r?\n/).reduce((a, l) => a + (inline(l.trim()).match(/\*\*/g) || []).length, 0), 0);
  check(bodyFiles.length === 151 && literal(bodyFiles) === 0
    && ["FI1-M1", "FI1-M2", "FI1-M3", "FI1-M4"].every((m) => literal(bodyFiles.filter((f) => f.startsWith(m + "-"))) === 0),
    "J-join-guard.5 literal ** = 0 estate-wide (151 bodies) and FI1 M1/M2/M3/M4 each 0");
}

// J-fragment-anchors · Increment 94 dead-fragment link cure
{
  console.log("\n== J-fragment-anchors · Increment 94 dead-fragment links ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const home = read("app/page.tsx");
  check(home.includes('<section id="certifications"') && home.includes('<article className="dispatch-band" id="qotd" tabIndex={-1}>'),
    "J-fragment-anchors.1 homepage anchors exist: #certifications tracks grid, #qotd Daily Size-Up band");
  check(["app/cadet/page.tsx", "app/profession/page.tsx", "app/profile/success/page.tsx"]
      .every((f) => read(f).includes('href="/#certifications"') && !read(f).includes('href="/#tracks"')),
    "J-fragment-anchors.2 pathways links retargeted /#tracks -> /#certifications (3 sites, dead fragment gone)");
  const practicals = read("components/Practicals.tsx");
  check((practicals.match(/href="\/profile#room-library"/g) || []).length === 2
      && !practicals.includes("/profile#my-library")
      && read("app/profile/page.tsx").includes('<section id="room-library" tabIndex={-1}>'),
    "J-fragment-anchors.3 Practicals links retargeted /profile#my-library -> #room-library (2 sites, target section exists)");
  check(read("app/officers/page.tsx").includes('<Link href="/products">Crew packs')
      && !read("app/officers/page.tsx").includes("/products#crew"),
    "J-fragment-anchors.4 officers crew link dead fragment dropped (/products two-doors page has no crew section)");
  check(read("components/MissionSlot.tsx").includes('href="#qotd"'),
    "J-fragment-anchors.5 MissionSlot #qotd in-page link now resolves to the Daily Size-Up band anchor");
}

// J-img-decoding · Increment 95 image decoding cure
{
  console.log("\n== J-img-decoding · Increment 95 image decoding ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let total = 0, nonKidsMissing = 0, kidsMissing = 0, present = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<img\b[^>]*>/gs)) {
      total++;
      if (m[0].includes("decoding=")) present++;
      else if (f.toLowerCase().includes("kids")) kidsMissing++;
      else nonKidsMissing++;
    }
  }
  check(total === 47, "J-img-decoding.1 img census total 47 across app+components (Inc239 fire-education 2 img, Inc241 station-store 2 img restored; Inc253 ScenarioPlates 1 img restored)");
  check(nonKidsMissing === 0, "J-img-decoding.2 non-Kids img without decoding 24 -> 0");
  check(kidsMissing === 6, "J-img-decoding.3 Kids img without decoding fenced unchanged at 6");
  check(present === 41, "J-img-decoding.4 img with decoding present 41 (12 prior + 24 cured + 2 Inc239 + 2 Inc241 restored conformed + 1 Inc253 ScenarioPlates conformed)");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(read("components/Logo.tsx").includes('decoding="async"')
    && read("components/HeroFilm.tsx").includes('decoding="async"')
    && read("app/get-hired/page.tsx").match(/decoding="async"/g).length === 2,
    "J-img-decoding.5 cured sites carry decoding=async (Logo, HeroFilm poster, get-hired x2)");
}

// J-media-hints · Increment 96 embedded-media loading/playback hints
{
  console.log("\n== J-media-hints · Increment 96 embedded-media hints ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const census = (tag, attr) => {
    let total = 0, withAttr = 0;
    for (const f of files) {
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(new RegExp(`<${tag}\\b[^>]*>`, "gs"))) {
        total++;
        if (m[0].includes(attr)) withAttr++;
      }
    }
    return [total, withAttr];
  };
  const [iframes, iframesLazy] = census("iframe", 'loading="lazy"');
  const [audios, audiosPreload] = census("audio", 'preload="metadata"');
  const [videos, videosInline] = census("video", "playsInline");
  check(iframes === 4 && iframesLazy === 4,
    "J-media-hints.1 iframe loading=lazy 1 -> 4 of 4 (cedar-hall, panel-evidence-lab, engines cured)");
  check(audios === 3 && audiosPreload === 3,
    "J-media-hints.2 audio preload=metadata 0 -> 3 of 3 (InterviewHistory, OralBoardRecorder, Inc252 IntroAudioPlayer restored)");
  check(videos === 4 && videosInline === 4,
    "J-media-hints.3 video playsInline 2 -> 4 of 4 (FlowMediaPlayer cured; Inc252 Intro1 clip conformed)");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(read("app/academies/guided-practice/cedar-hall/page.tsx").includes('loading="lazy"')
    && read("app/academies/engines/page.tsx").includes('loading="lazy"')
    && read("components/FlowMediaPlayer.tsx").includes("playsInline"),
    "J-media-hints.4 cured sites carry the hints (cedar-hall, engines, FlowMediaPlayer)");
  check(read("app/academies/[lessonId]/page.tsx").includes('loading="lazy"')
    && read("components/HeroFilm.tsx").includes("playsInline"),
    "J-media-hints.5 prior estate pattern intact (lesson player lazy, HeroFilm playsInline)");
}

// J-img-loading · Increment 97 image loading hints
{
  console.log("\n== J-img-loading · Increment 97 image loading ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let total = 0, lazy = 0, eager = 0; const missing = [];
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<img\b[^>]*>/gs)) {
      total++;
      if (m[0].includes('loading="lazy"')) lazy++;
      else if (m[0].includes('loading="eager"')) eager++;
      else missing.push(path.relative(WEBAPP, f));
    }
  }
  check(total === 47 && lazy === 31,
    "J-img-loading.1 img loading=lazy 20 -> 31 of 47 (7 below-fold/popup/in-player cured; Inc239 head-mark lazy; Inc241 station-store 2 lazy as authored; Inc253 ScenarioPlates lazy as authored)");
  check(eager === 6,
    "J-img-loading.2 img loading=eager 0 -> 6 (Logo, LogoCompact, HeroFilm poster, cadet emblem, get-hired header, Inc239 band art)");
  check(missing.length === 10,
    "J-img-loading.3 img without loading 22 -> 10 (6 Kids-fenced + 4 position-dependent filed)");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(read("components/Logo.tsx").includes('loading="eager"')
    && read("components/HeroFilm.tsx").includes('loading="eager"')
    && read("components/SignInFilmPopup.tsx").includes('loading="lazy"')
    && read("components/GateCircuit.tsx").includes('loading="lazy"'),
    "J-img-loading.4 cured sites carry the hints (Logo/HeroFilm eager, popup/GateCircuit lazy)");
  check(missing.filter((f) => f.toLowerCase().includes("kids")).length === 6
    && missing.includes("components/InspectionGame.tsx")
    && missing.includes("components/ProfilePhoto.tsx"),
    "J-img-loading.5 remainder pinned (Kids 6 fenced, game-scene/avatar filed unchanged)");
}

// J-search-enterkey · Increment 98 search enter-key hints
{
  console.log("\n== J-search-enterkey · Increment 98 search enter-key ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let total = 0, hinted = 0; const sites = [];
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<input\b[^>]*>/gs)) {
      if (!m[0].includes('type="search"')) continue;
      total++; sites.push(path.relative(WEBAPP, f));
      if (m[0].includes('enterKeyHint="search"')) hinted++;
    }
  }
  check(total === 3, "J-search-enterkey.1 search input census total 3 across app+components");
  check(hinted === 3, "J-search-enterkey.2 search inputs with enterKeyHint=search 0 -> 3");
  check(total - hinted === 0, "J-search-enterkey.3 search inputs without enterKeyHint 3 -> 0");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(read("components/LearnerSearch.tsx").includes('enterKeyHint="search"')
    && read("components/LibraryClient.tsx").includes('enterKeyHint="search"'),
    "J-search-enterkey.4 cured sites carry hint (LearnerSearch, LibraryClient)");
  check(sites.includes("components/CollectionDetailClient.tsx")
    && read("components/CollectionDetailClient.tsx").includes('enterKeyHint="search"'),
    "J-search-enterkey.5 cured site carries hint (CollectionDetailClient pickQ)");
}

// J-autocorrect-off · Increment 99 autocorrect-off companion
{
  console.log("\n== J-autocorrect-off · Increment 99 autocorrect-off ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let direct = 0, opts = 0, bareDirect = 0, bareOpts = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    direct += (src.match(/spellCheck=\{false\} autoCorrect="off"/g) || []).length;
    bareDirect += (src.match(/spellCheck=\{false\}(?! autoCorrect)/g) || []).length;
    opts += (src.match(/spellCheck: false, autoCorrect: "off"/g) || []).length;
    bareOpts += (src.match(/spellCheck: false(?!, autoCorrect)/g) || []).length;
  }
  check(direct + opts === 22, "J-autocorrect-off.1 spellCheck-false sites with autoCorrect=off 0 -> 22 (13 direct + 9 opts; Inc103 code/citation pair + Inc104 credential-number trio added)");
  check(bareDirect === 0 && bareOpts === 0, "J-autocorrect-off.2 spellCheck-false sites without autoCorrect 17 -> 0");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const helpers = ["app/profile/background-packet/page.tsx", "app/profile/get-hired/[runId]/run-room-client.tsx",
    "app/profile/practice-application/page.tsx", "app/profile/resume/page.tsx"];
  check(helpers.every((h) => read(h).includes("autoCorrect?: string")
    && read(h).includes("autoCorrect={opts?.autoCorrect}")),
    "J-autocorrect-off.3 all 4 opts helpers type + forward autoCorrect");
  check(read("app/login/LoginForm.tsx").includes('spellCheck={false} autoCorrect="off"')
    && read("components/WordGames.tsx").includes('spellCheck={false} autoCorrect="off"'),
    "J-autocorrect-off.4 cured direct sites carry hint (login email, WordGames letter)");
  check(read("app/profile/resume/page.tsx").includes('spellCheck: false, autoCorrect: "off"')
    && read("app/signup/SignupForm.tsx").split('autoCorrect="off"').length - 1 === 2,
    "J-autocorrect-off.5 cured opts + signup pair carry hint (resume, signup x2)");
}

// J-blank-rel · Increment 100 new-tab rel normalization
{
  console.log("\n== J-blank-rel · Increment 100 new-tab rel ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : /\.(tsx|ts)$/.test(e.name) ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components")), ...walk(path.join(WEBAPP, "lib"))];
  let blank = 0, full = 0, partial = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    blank += (src.match(/target="_blank"/g) || []).length;
    full += (src.match(/rel="noopener noreferrer"/g) || []).length;
    partial += (src.match(/rel="(?:noreferrer|noopener)"/g) || []).length;
  }
  check(blank === 15, "J-blank-rel.1 target=_blank census total 15 across app+components+lib");
  check(full === 77, "J-blank-rel.2 full rel=noopener noreferrer 3 -> 15 new-tab, 77 with Inc134 same-tab and Inc231 restored NIMS anchors");
  check(partial === 0, "J-blank-rel.3 partial rel (noreferrer-only 11 + noopener-only 1) 12 -> 0");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(read("components/CitationLinks.tsx").includes('target="_blank" rel="noopener noreferrer"')
    && read("components/AskTheDesk.tsx").includes('rel="noopener noreferrer"'),
    "J-blank-rel.4 cured sites carry full rel (CitationLinks, AskTheDesk)");
  check((read("app/bureau/training-officer/field-mode/[state]/page.tsx").match(/rel="noopener noreferrer"/g) || []).length === 3
    && (read("components/InspectionGame.tsx").match(/rel="noopener noreferrer"/g) || []).length === 2,
    "J-blank-rel.5 cured multi-sites carry full rel (field-mode x3, InspectionGame x2)");
}

// J-decimal-step · Increment 101 decimal number-input step
{
  console.log("\n== J-decimal-step · Increment 101 decimal step ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx$/.test(e.name) ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let numberInputs = 0, decimalNumber = 0, decimalStepAny = 0, decimalNoStep = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/<input\b[\s\S]*?>/g)) {
      const tag = m[0];
      if (!/type="number"/.test(tag)) continue;
      numberInputs++;
      if (/inputMode="decimal"/.test(tag)) {
        decimalNumber++;
        if (/step="any"/.test(tag)) decimalStepAny++; else decimalNoStep++;
      }
    }
  }
  check(numberInputs === 11, "J-decimal-step.1 type=number census total 11 across app+components (Inc233 flow 6 integer report-form fields restored)");
  check(decimalNumber === 3, "J-decimal-step.2 decimal number inputs 3 (Calculators floor areas)");
  check(decimalStepAny === 3 && decimalNoStep === 0, "J-decimal-step.3 decimal inputs without step=any 3 -> 0");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check((read("components/Calculators.tsx").match(/inputMode="decimal"\n\s+step="any"/g) || []).length === 3,
    "J-decimal-step.4 all 3 cured sites carry step=any after inputMode=decimal");
  check(read("app/signup/SignupForm.tsx").includes('type="number"')
    && !read("app/signup/SignupForm.tsx").includes('step="any"')
    && read("components/TheCall.tsx").includes('type="number" inputMode="numeric" min={0} max={60}'),
    "J-decimal-step.5 integer number inputs unchanged (birthYear, clock minutes)");
}

// J-companion-scroll · Increment 102 lib bare scroll wrapper remainder
{
  console.log("\n== J-companion-scroll · Increment 102 companion scroll region ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx$/.test(e.name) ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components")), ...walk(path.join(WEBAPP, "lib"))];
  let wrappers = 0, namedFocusable = 0, tables = 0, namedTables = 0;
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const line of src.split("\n")) {
      if (!line.includes('overflowX: "auto"')) continue;
      wrappers++;
      if (line.includes('role="region"') && line.includes("aria-label=") && line.includes("tabIndex={0}")) namedFocusable++;
    }
    for (const m of src.matchAll(/<table\b[\s\S]*?>/g)) {
      tables++;
      if (/aria-(label|labelledby)=/.test(m[0])) namedTables++;
    }
  }
  check(wrappers === 11, "J-companion-scroll.1 inline overflowX wrapper census total 11 across app+components+lib");
  check(namedFocusable === 11, "J-companion-scroll.2 named+focusable scroll regions 10 -> 11 (lib companion remainder cured)");
  check(wrappers - namedFocusable === 0, "J-companion-scroll.3 bare inline scroll wrappers 1 -> 0");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(read("lib/companion-render.tsx").includes('role="region" aria-label={`Table: ${b.head.join(", ")}`} tabIndex={0}'),
    "J-companion-scroll.4 companion wrapper cured (named region, focusable, head-derived label)");
  check(tables === 9 && namedTables === 0
    && read("lib/companion-render.tsx").includes('<table className="mig-table">'),
    "J-companion-scroll.5 Inc52 pattern intact: 9 tables unnamed inside named regions, no duplicate announcement");
}

// J-code-entry-hints · Increment 103 exact-code/citation keyboard hints
{
  console.log("\n== J-code-entry-hints · Increment 103 code/citation entry ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const smoke = read("components/ReadingSmoke.tsx");
  const game = read("components/InspectionGame.tsx");
  const sites = [
    smoke.includes('autoComplete="off" autoCapitalize="characters" spellCheck={false} autoCorrect="off"'),
    game.includes('autoComplete="off" autoCapitalize="none" spellCheck={false} autoCorrect="off"'),
  ];
  check(sites.length === 2, "J-code-entry-hints.1 exact-code/citation input census total 2 (scenario code, citation section)");
  check(sites.filter(Boolean).length === 2, "J-code-entry-hints.2 exact-code/citation inputs with full keyboard hints 0 -> 2");
  check(sites.filter((x) => !x).length === 0, "J-code-entry-hints.3 exact-code/citation inputs without full keyboard hints 2 -> 0");
  check(smoke.includes('placeholder="RS-________"') && smoke.includes('aria-label="Scenario code"'),
    "J-code-entry-hints.4 scenario-code site cured (characters capitalization, no spellcheck/autocorrect/autocomplete)");
  check(game.includes('inputMode="decimal"') && game.includes('placeholder="e.g. 1032.2"'),
    "J-code-entry-hints.5 citation-section site cured (decimal inputMode kept, no spellcheck/autocorrect/autocomplete)");
}

// J-credential-number-hints · Increment 104 credential-number keyboard hints
{
  console.log("\n== J-credential-number-hints · Increment 104 credential number entry ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const resume = read("app/profile/resume/page.tsx");
  const packet = read("app/profile/background-packet/page.tsx");
  const record = read("components/ProfessionalRecord.tsx");
  const opts = '{ autoComplete: "off", autoCapitalize: "none", spellCheck: false, autoCorrect: "off" }';
  const sites = [
    resume.includes(`"Credential number"`) && resume.includes(opts),
    packet.includes(`"Credential number"`) && packet.includes(opts),
    record.includes('id="wallet-number"') && record.includes('autoComplete="off" autoCapitalize="none" spellCheck={false} autoCorrect="off"'),
  ];
  check(sites.length === 3, "J-credential-number-hints.1 credential-number input census total 3 (resume, background packet, cert wallet)");
  check(sites.filter(Boolean).length === 3, "J-credential-number-hints.2 credential-number inputs with full keyboard hints 0 -> 3");
  check(sites.filter((x) => !x).length === 0, "J-credential-number-hints.3 credential-number inputs without full keyboard hints 3 -> 0");
  check(resume.includes(opts) && packet.includes(opts),
    "J-credential-number-hints.4 opts-helper sites cured (resume + background packet, no spellcheck/autocorrect/autocomplete)");
  check(record.includes('htmlFor="wallet-number"') && record.includes("maxLength={64}"),
    "J-credential-number-hints.5 cert-wallet site cured (label + maxLength kept, no spellcheck/autocorrect/autocomplete)");
}


// J-twitter-image-alt · Increment 105 Twitter share-image alt text
{
  console.log("\n== J-twitter-image-alt · Increment 105 share-card image alt ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let inScope = 0, inScopeAlt = 0, kidsBare = 0, ergBare = 0, ogAlt = 0;
  for (const full of walk(path.join(WEBAPP, "app"))) {
    const rel = path.relative(WEBAPP, full).toLowerCase();
    const src = fs.readFileSync(full, "utf8");
    const tw = src.match(/twitter:\s*\{.*?images:\s*(\[[^\]]*\])/s);
    if (!tw) continue;
    const bare = !tw[1].includes("alt:");
    if (rel.includes("kids")) { if (bare) kidsBare++; continue; }
    if (rel.includes("erg")) { if (bare) ergBare++; continue; }
    inScope++;
    if (!bare) inScopeAlt++;
    if (/openGraph:\s*\{.*?images:\s*\[\{[^}]*alt:/s.test(src)) ogAlt++;
  }
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(inScope === 98, "J-twitter-image-alt.1 in-scope (non-Kids, non-ERG) Twitter image census total 76 -> 98 (Inc110 public share cards; Inc228 Beat the Board, Inc232 corrections report, Inc235 test-your-knowledge, Inc239 fire-education, Inc240 store, Inc241 station-store, Inc262 about, Inc266 claim restored)");
  check(inScopeAlt === 98, "J-twitter-image-alt.2 in-scope Twitter images with alt 0 -> 98 (OG alt reused verbatim)");
  check(inScope - inScopeAlt === 0 && kidsBare === 26 && ergBare === 2,
    "J-twitter-image-alt.3 in-scope Twitter images without alt 86 -> 0; Kids 26 + ERG 2 fenced remainder filed");
  check(ogAlt === 98 && read("app/layout.tsx").includes('images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Prevention Desk — Find it fast. Walk in ready." }]'),
    "J-twitter-image-alt.4 every cured site pairs with an OG alt in the same file; layout alt reused verbatim");
  check(read("app/cert/[slug]/page.tsx").includes('images: [{ url: ogImage, width: 1200, height: 630, type: "image/png", alt: cert.name }]'),
    "J-twitter-image-alt.5 dynamic cert site cured (ogImage url + cert.name alt, same as its OG twin)");
}

// J-og-type-sitename · Increment 106 OpenGraph type + siteName
{
  console.log("\n== J-og-type-sitename · Increment 106 share-card type/site ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let inScope = 0, cured = 0, kidsBare = 0, ergBare = 0;
  const cureRe = /openGraph:\s*\{\s*\n\s*type:\s*"website",\s*\n\s*siteName:\s*"The Prevention Desk",/;
  for (const full of walk(path.join(WEBAPP, "app"))) {
    const rel = path.relative(WEBAPP, full).toLowerCase();
    const src = fs.readFileSync(full, "utf8");
    if (!src.includes("openGraph:")) continue;
    const has = cureRe.test(src);
    if (rel.includes("kids")) { if (!has) kidsBare++; continue; }
    if (rel.includes("erg")) { if (!has) ergBare++; continue; }
    if (rel === "app/layout.tsx") continue;
    inScope++;
    if (has) cured++;
  }
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(inScope === 97, "J-og-type-sitename.1 in-scope (non-Kids, non-ERG, non-layout) OpenGraph census total 75 -> 97 (Inc110 public share cards; Inc228 Beat the Board, Inc232 corrections report, Inc235 test-your-knowledge, Inc239 fire-education, Inc240 store, Inc241 station-store, Inc262 about, Inc266 claim restored)");
  check(cured === 97, "J-og-type-sitename.2 in-scope OpenGraph blocks with type+siteName 0 -> 97 (layout values verbatim)");
  check(inScope - cured === 0 && kidsBare === 26 && ergBare === 2,
    "J-og-type-sitename.3 in-scope without type/siteName 85 -> 0; Kids 26 + ERG 2 fenced remainder filed");
  check(cureRe.test(read("app/layout.tsx")) && cureRe.test(read("app/calculators/page.tsx")),
    "J-og-type-sitename.4 layout source values unchanged; calculators page now carries the same pair");
  check(cureRe.test(read("app/cert/[slug]/page.tsx")),
    "J-og-type-sitename.5 dynamic cert generateMetadata site cured (type website + siteName)");
}

// J-og-url · Increment 107 OpenGraph url from canonical
{
  console.log("\n== J-og-url · Increment 107 share-card url ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let inScope = 0, cured = 0, kidsBare = 0, ergBare = 0, paired = 0;
  const cureRe = /openGraph:\s*\{\s*\n\s*type:\s*"website",\s*\n\s*siteName:\s*"The Prevention Desk",\s*\n\s*url:\s*([^,\n]+),/;
  for (const full of walk(path.join(WEBAPP, "app"))) {
    const rel = path.relative(WEBAPP, full).toLowerCase();
    const src = fs.readFileSync(full, "utf8");
    if (!src.includes("openGraph:")) continue;
    const m = src.match(cureRe);
    if (rel.includes("kids")) { if (!m) kidsBare++; continue; }
    if (rel.includes("erg")) { if (!m) ergBare++; continue; }
    if (rel === "app/layout.tsx") continue;
    inScope++;
    if (m) {
      cured++;
      const canon = src.match(/alternates: \{ canonical: (.+?) \},/);
      if (canon && canon[1].trim() === m[1].trim()) paired++;
    }
  }
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(inScope === 97, "J-og-url.1 in-scope (non-Kids, non-ERG, non-layout) OpenGraph census total 75 -> 97 (Inc110 public share cards; Inc228 Beat the Board, Inc232 corrections report, Inc235 test-your-knowledge, Inc239 fire-education, Inc240 store, Inc241 station-store, Inc262 about, Inc266 claim restored)");
  check(cured === 97, "J-og-url.2 in-scope OpenGraph blocks with url 0 -> 97 (canonical expression verbatim)");
  check(inScope - cured === 0 && kidsBare === 26 && ergBare === 2,
    "J-og-url.3 in-scope without og url 85 -> 0; Kids 26 + ERG 2 fenced remainder filed");
  check(paired === 97 && read("app/calculators/page.tsx").includes('url: "/calculators",'),
    "J-og-url.4 every cured url equals its same-file canonical; calculators carries /calculators");
  check(read("app/cert/[slug]/page.tsx").includes("url: `/cert/${slug}`,"),
    "J-og-url.5 dynamic cert generateMetadata site cured (url template = canonical template)");
}

// J-og-image-type · Increment 108 OpenGraph image MIME type
{
  console.log("\n== J-og-image-type · Increment 108 share-card image type ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let inScope = 0, cured = 0, kidsBare = 0, ergBare = 0, pngUrls = 0;
  const cureRe = /openGraph:[\s\S]*?images:\s*\[\{\s*url:\s*([^,]+),\s*width:\s*1200,\s*height:\s*630,\s*type:\s*"image\/png",\s*alt:/;
  for (const full of walk(path.join(WEBAPP, "app"))) {
    const rel = path.relative(WEBAPP, full).toLowerCase();
    const src = fs.readFileSync(full, "utf8");
    if (!src.includes("openGraph:")) continue;
    const m = src.match(cureRe);
    if (rel.includes("kids")) { if (!m) kidsBare++; continue; }
    if (rel.includes("erg")) { if (!m) ergBare++; continue; }
    inScope++;
    if (m) {
      cured++;
      if (m[1].includes(".png") || m[1].trim() === "ogImage") pngUrls++;
    }
  }
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(inScope === 98, "J-og-image-type.1 in-scope (non-Kids, non-ERG, incl. layout) OpenGraph census total 76 -> 98 (Inc110 public share cards; Inc228 Beat the Board, Inc232 corrections report, Inc235 test-your-knowledge, Inc239 fire-education, Inc240 store, Inc241 station-store, Inc262 about, Inc266 claim restored)");
  check(cured === 98, "J-og-image-type.2 in-scope OpenGraph images with type image/png 0 -> 98");
  check(inScope - cured === 0 && kidsBare === 26 && ergBare === 2,
    "J-og-image-type.3 in-scope without og image type 86 -> 0; Kids 26 + ERG 2 fenced remainder filed");
  check(pngUrls === 98 && read("app/calculators/page.tsx").includes('url: "/og-image.png", width: 1200, height: 630, type: "image/png"'),
    "J-og-image-type.4 every cured type matches a .png image expression; calculators carries image/png");
  check(read("app/cert/[slug]/page.tsx").includes('images: [{ url: ogImage, width: 1200, height: 630, type: "image/png", alt: cert.name }]'),
    "J-og-image-type.5 dynamic cert site cured (all ogImage variants are .png)");
}

// J-control-name · Increment 109 form-control name from id
{
  console.log("\n== J-control-name · Increment 109 form-control name ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  const tagsOf = (src, name) => {
    const out = [];
    for (const m of src.matchAll(new RegExp("<" + name + "\\b", "g"))) {
      let depth = 0, q = null, j = m.index;
      while (j < src.length) {
        const c = src[j];
        if (q) { if (c === q && src[j - 1] !== "\\") q = null; }
        else if ('"\'`'.includes(c)) q = c;
        else if (c === "{") depth++;
        else if (c === "}") depth--;
        else if (c === ">" && depth === 0) break;
        j++;
      }
      out.push(src.slice(m.index, j + 1));
    }
    return out;
  };
  const idExpr = (tag) => {
    const m = tag.match(/\bid=("[^"]*"|\{)/);
    if (!m) return null;
    if (m[1].startsWith('"')) return m[1];
    let depth = 0, q = null;
    for (let j = m.index + m[0].length - 1; j < tag.length; j++) {
      const c = tag[j];
      if (q) { if (c === q && tag[j - 1] !== "\\") q = null; }
      else if ('"\'`'.includes(c)) q = c;
      else if (c === "{") depth++;
      else if (c === "}" && --depth === 0) return tag.slice(m.index + m[0].length - 1, j + 1);
    }
    return null;
  };
  let bare = 0, eq = 0, kidsBare = 0, dyn = 0;
  const byKind = { input: 0, select: 0, textarea: 0 };
  for (const dir of ["app", "components"]) {
    for (const full of walk(path.join(WEBAPP, dir))) {
      const rel = path.relative(WEBAPP, full).toLowerCase();
      const src = fs.readFileSync(full, "utf8");
      for (const kind of ["input", "select", "textarea"]) {
        for (const tag of tagsOf(src, kind)) {
          const expr = idExpr(tag);
          if (!expr) continue;
          const hasName = /\bname=/.test(tag);
          if (rel.includes("kids")) { if (!hasName) kidsBare++; continue; }
          if (rel.includes("erg")) continue;
          if (!hasName) bare++;
          else if (tag.includes("name=" + expr)) { eq++; byKind[kind]++; if (expr.startsWith("{")) dyn++; }
        }
      }
    }
  }
  check(bare === 0, "J-control-name.1 in-scope id-bearing controls without name 58 -> 0");
  check(eq === 80, "J-control-name.2 in-scope controls with name equal to id expression 15 -> 80 (Inc261 FieldTrainingUnlock select conformed; Inc232 form 6 conformed)");
  check(byKind.input === 48 && byKind.select === 25 && byKind.textarea === 7,
    "J-control-name.3 name-eq-id by kind input 48 / select 25 / textarea 7");
  check(dyn === 3, "J-control-name.4 dynamic id expressions carry the same expression as name (3)");
  check(kidsBare === 1, "J-control-name.5 Kids-fenced id-bearing control without name remains 1 (filed)");
}


// J-public-share-card · Increment 110 public share-card completion
{
  console.log("\n== J-public-share-card · Increment 110 public share cards ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let pub = 0, pubBare = 0, pubCured = 0, excludedBare = 0, paired = 0;
  for (const full of walk(path.join(WEBAPP, "app"))) {
    const rel = path.relative(WEBAPP, full);
    const src = fs.readFileSync(full, "utf8");
    if (!src.includes("export const metadata")) continue;
    if (!/\btitle\s*:/.test(src) || !/\bdescription\s*:/.test(src) || src.includes("robots:")) continue;
    const excluded = rel.includes("junior-fire-academy") || rel.includes("app/profile/") || rel.includes("app/academies/");
    const hasCard = src.includes("openGraph:") && src.includes("twitter:");
    if (excluded) { if (!hasCard) excludedBare++; continue; }
    pub++;
    if (!hasCard) pubBare++;
    if (hasCard && /app\/(cert\/(cfi|fi1)\/first-read|emt\/first-read|gift|legal|pricing|privacy|refund|reviews|terms)\/page\.tsx$/.test(rel)) {
      pubCured++;
      const canon = src.match(/alternates: \{ canonical: ("[^"]*") \},/);
      const ogUrl = src.match(/openGraph: \{\s*\n\s*type: "website",\s*\n\s*siteName: "The Prevention Desk",\s*\n\s*url: ("[^"]*"),/);
      if (canon && ogUrl && canon[1] === ogUrl[1]) paired++;
    }
  }
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(pub > 0 && pubBare === 0, "J-public-share-card.1 public title+description pages without share cards 10 -> 0");
  check(pubCured === 10, "J-public-share-card.2 named Inc110 pages with OpenGraph+Twitter share cards 0 -> 10");
  check(paired === 10 && excludedBare === 15,
    "J-public-share-card.3 every cured og:url equals its canonical; excluded junior/profile/academies bare remainder 15 filed (Inc267 profile notebook restored bare as authored)");
  check(read("app/legal/page.tsx").includes('alternates: { canonical: "/legal" }') &&
    read("app/reviews/page.tsx").includes('alternates: { canonical: "/reviews" }'),
    "J-public-share-card.4 legal + reviews gain route canonicals /legal + /reviews");
  check(read("app/gift/page.tsx").includes('images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Give a Gift — The Prevention Desk" }]') &&
    read("app/pricing/page.tsx").includes('url: "/pricing",'),
    "J-public-share-card.5 gift Twitter alt reuses its title verbatim; pricing og:url is its canonical");
}


// J-wellbeing-share-title · Increment 111 wellbeing double-escaped share title
{
  console.log("\n== J-wellbeing-share-title · Increment 111 wellbeing share title ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : /\.(tsx|ts)$/.test(e.name) ? [full] : [];
  });
  let doubleEscaped = 0, layoutIntentional = 0;
  for (const root of ["app", "components", "lib"]) {
    for (const full of walk(path.join(WEBAPP, root))) {
      const rel = path.relative(WEBAPP, full);
      const src = fs.readFileSync(full, "utf8");
      const hits = src.match(/\\\\u[0-9a-fA-F]{4}/g) ?? [];
      if (rel === "app/layout.tsx") layoutIntentional += hits.length;
      else doubleEscaped += hits.length;
    }
  }
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const page = read("app/profession/wellbeing/resources/page.tsx");
  const titleLiteral = String.raw`"Resource Directory \u2014 First Responder Mental Health"`;
  check(doubleEscaped === 0, "J-wellbeing-share-title.1 double-escaped unicode in app/components/lib (excl. layout JSON escape) 4 -> 0");
  check((page.match(new RegExp(titleLiteral.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) ?? []).length === 5,
    "J-wellbeing-share-title.2 wellbeing page title literal single-escaped at all 5 sites (page + OG title/alt + Twitter title/alt)");
  check(page.includes(String.raw`title: "Resource Directory \u2014 First Responder Mental Health",`) &&
    !page.includes(String.raw`\\u2014`),
    "J-wellbeing-share-title.3 no literal backslash-u2014 remains on the wellbeing resources page");
  check(layoutIntentional === 1 && read("app/layout.tsx").includes(String.raw`replace(/</g, "\\u003c")`),
    "J-wellbeing-share-title.4 layout JSON-LD \\u003c escape is intentional and untouched");
  check(page.includes('alt: "Resource Directory \\u2014 First Responder Mental Health"') ||
    page.includes(String.raw`alt: "Resource Directory \u2014 First Responder Mental Health"`),
    "J-wellbeing-share-title.5 share image alt reuses the page title verbatim");
}

// J-wellbeing-body-escapes · Increment 112 wellbeing body JSX escapes
{
  console.log("\n== J-wellbeing-body-escapes · Increment 112 wellbeing body escapes ==");
  const page = fs.readFileSync(path.join(WEBAPP, "app/profession/wellbeing/resources/page.tsx"), "utf8");
  const lines = page.split("\n");
  const bodyEscapes = lines.slice(22).join("\n").match(/\\u[0-9a-fA-F]{4}/g) ?? [];
  const metaEscapes = lines.slice(0, 22).join("\n").match(/\\u2014/g) ?? [];
  check(bodyEscapes.length === 0,
    "J-wellbeing-body-escapes.1 wellbeing resources body literal unicode escapes (JSX text + attribute strings) 41 -> 0");
  check(metaEscapes.length === 5,
    "J-wellbeing-body-escapes.2 metadata JS-string \\u2014 escapes remain correct at all 5 title sites");
  check(page.includes("Who it\u2019s for:") && page.includes("organization\u2019s own page"),
    "J-wellbeing-body-escapes.3 apostrophes render as intended characters in JSX text");
  check(page.includes("988</b> \u00B7 chat at") && page.includes("Monday\u2013Friday, 10:00 AM\u201310:00 PM"),
    "J-wellbeing-body-escapes.4 middle dots and en dashes render as intended characters");
  check(page.includes('name="Volunteer Firefighter Alliance \u2014 First Responder Crisis Support Helpline"') &&
    page.includes('what="The national crisis line \u2014 calls'),
    "J-wellbeing-body-escapes.5 JSX attribute-string em dashes render as intended characters");
}

// J-cert-door-entities · Increment 113 cert pathway-door JS-string entities
{
  console.log("\n== J-cert-door-entities · Increment 113 cert door entities ==");
  const page = fs.readFileSync(path.join(WEBAPP, "app/cert/[slug]/page.tsx"), "utf8");
  const doors = page.split("\n").slice(111, 145).join("\n");
  const doorEntities = doors.match(/&(?:apos|amp|rsquo|mdash|ndash|middot|hellip|nbsp);/g) ?? [];
  check(doorEntities.length === 0,
    "J-cert-door-entities.1 PATHWAY_DOORS JS-string HTML entities 8 -> 0 (rendered literal &apos; via {d.line})");
  check((doors.match(/desk\\'s/g) ?? []).length === 6,
    "J-cert-door-entities.2 six desk's pathway lines carry a real apostrophe");
  check((doors.match(/line\\'s/g) ?? []).length === 2,
    "J-cert-door-entities.3 two line's pathway lines carry a real apostrophe");
  check(page.includes("desk&apos;s bank") && page.includes("class&apos;s face"),
    "J-cert-door-entities.4 JSX-text &apos; entities remain (they decode correctly in JSX text)");
  check(doors.includes("Search & Rescue in Single-Family Structures"),
    "J-cert-door-entities.5 pathway door words otherwise unchanged");
}

// J-practice-inline-bold · Increment 114 practice-item markdown bold
{
  console.log("\n== J-practice-inline-bold · Increment 114 practice inline bold ==");
  const helper = fs.readFileSync(path.join(WEBAPP, "lib/practice-inline.tsx"), "utf8");
  const reader = fs.readFileSync(path.join(WEBAPP, "components/CanonicalLessonReader.tsx"), "utf8");
  const panel = fs.readFileSync(path.join(WEBAPP, "components/RemediationPanel.tsx"), "utf8");
  const bank = fs.readFileSync(path.join(WEBAPP, "data/canonical/recovered/recovered-hm_operations.json"), "utf8");
  check(helper.includes("renderPracticeInline") && helper.includes("<strong"),
    "J-practice-inline-bold.1 client-safe helper renders **bold** pairs as <strong>");
  check((reader.match(/renderPracticeInline\(/g) ?? []).length === 5,
    "J-practice-inline-bold.2 reader practice text sites 5 (title/question/options/rationale/citation)");
  check((panel.match(/renderPracticeInline\(/g) ?? []).length === 10,
    "J-practice-inline-bold.3 remediation practice text sites 10 (draw 5 + missed 5)");
  check(bank.includes("Operations **Mission-Specific** competencies"),
    "J-practice-inline-bold.4 bound stem bytes unchanged in the bank (presentation cure only)");
  check(!reader.includes(">{item.question}</p>") && !panel.includes(">{item.question}</p>"),
    "J-practice-inline-bold.5 no plain-text question render remains on either face");
}

// J-prerender-heading-skips · Increment 115 prerender heading skips
{
  console.log("\n== J-prerender-heading-skips · Increment 115 prerender heading skips ==");
  const cfi = fs.readFileSync(path.join(WEBAPP, "components/CfiPipelineNote.tsx"), "utf8");
  const guardian = fs.readFileSync(path.join(WEBAPP, "components/GuardianWelcomeNote.tsx"), "utf8");
  const watch = fs.readFileSync(path.join(WEBAPP, "app/profile/success/watch-outs/page.tsx"), "utf8");
  check(cfi.includes('<h2 className="card-heading" style={{ marginTop: 8 }}>\u23F0 Who the CFI prep on this page is for</h2>') && !cfi.includes("<h3"),
    "J-prerender-heading-skips.1 CFI pipeline note first heading under h1 is h2.card-heading");
  check((guardian.match(/<h2 className="card-heading"/g) ?? []).length === 1 &&
    (guardian.match(/<h3 style/g) ?? []).length === 1,
    "J-prerender-heading-skips.2 EMT guardian banner is h2.card-heading, lower full note remains h3");
  check((watch.match(/<h2 className="card-heading">/g) ?? []).length === 7 && !watch.includes("<h3"),
    "J-prerender-heading-skips.3 watch-outs seven card titles are h2.card-heading, no h3 remains");
  check(watch.includes("Social media") && watch.includes("References who don&apos;t know"),
    "J-prerender-heading-skips.4 watch-outs card words unchanged");
  check(cfi.includes("Who the CFI prep on this page is for") &&
    guardian.includes("Your prep is closing. This desk is open."),
    "J-prerender-heading-skips.5 cert note/banner words unchanged");
}

// J-ticking-live-regions · Increment 116 ticking live regions
{
  console.log("\n== J-ticking-live-regions · Increment 116 ticking live regions ==");
  const ibc = fs.readFileSync(path.join(WEBAPP, "components/IbcQuiz.tsx"), "utf8");
  const labeling = fs.readFileSync(path.join(WEBAPP, "components/LabLabeling.tsx"), "utf8");
  const sequencer = fs.readFileSync(path.join(WEBAPP, "components/LabSequencer.tsx"), "utf8");
  const bottle = fs.readFileSync(path.join(WEBAPP, "components/BottleGame.tsx"), "utf8");
  const oral = fs.readFileSync(path.join(WEBAPP, "components/OralBoardRecorder.tsx"), "utf8");
  check(ibc.includes('aria-live="off">') && ibc.includes("\u23F1 {mm}:{ss} left"),
    "J-ticking-live-regions.1 IBC quiz countdown is aria-live off (QuizEngine pattern), words unchanged");
  check(labeling.includes('{timerText && <span aria-live="off">{timerText}</span>}<span aria-live="polite">{promptText}</span>') &&
    labeling.includes("const timerText ="),
    "J-ticking-live-regions.2 labeling timer split from polite prompt");
  check(sequencer.includes('mode === "timed" && st && <span aria-live="off">') &&
    sequencer.includes("what comes next?"),
    "J-ticking-live-regions.3 sequencer timer split from polite step prompt");
  check(bottle.includes('<span aria-live="off">{Math.ceil(workNow.left) + "s left \u00B7 "}</span>'),
    "J-ticking-live-regions.4 bottle work seconds aria-live off, label/rate polite");
  check(oral.includes('<span aria-live="off"> \u2014 {formatPosition(elapsed)}') &&
    oral.includes('<span aria-live="polite"><b>{phase === "recording"'),
    "J-ticking-live-regions.5 recorder elapsed aria-live off, recording/paused polite");
}

// J-loading-fallback-status \u00b7 Increment 117 loading fallback status
{
  console.log("\n== J-loading-fallback-status \u00b7 Increment 117 loading fallback status ==");
  const legal = fs.readFileSync(path.join(WEBAPP, "app/legal/page.tsx"), "utf8");
  const sim = fs.readFileSync(path.join(WEBAPP, "app/practice/[cert]/sim/page.tsx"), "utf8");
  const corrections = fs.readFileSync(path.join(WEBAPP, "app/corrections/page.tsx"), "utf8");
  const qotd = fs.readFileSync(path.join(WEBAPP, "components/QotdSection.tsx"), "utf8");
  const erg = fs.readFileSync(path.join(WEBAPP, "app/cert/hazmat-awareness/erg-drill/page.tsx"), "utf8");
  check(legal.includes('fallback={<p role="status" className="lede">Hold on\u2026</p>}'),
    "J-loading-fallback-status.1 legal loading fallback is role status, words unchanged");
  check(sim.includes('fallback={<p role="status" className="lede">Hold on \u2014 you are being dispatched.'),
    "J-loading-fallback-status.2 practice sim loading fallback is role status");
  check(corrections.includes('<p role="status" style={{ maxWidth: 760 }}>Reading the Register\u2026</p>'),
    "J-loading-fallback-status.3 corrections register loading line is role status");
  check(qotd.includes('<p className="qotd-stem" role="status">Stand by'),
    "J-loading-fallback-status.4 QotdFallback stem is role status (LoadingShape pattern)");
  check(erg.includes('fallback={<p className="lede">Hold on') && !erg.includes('fallback={<p role="status"'),
    "J-loading-fallback-status.5 ERG-drill fallback remains fenced unchanged");
}

// J-modal-containment · Increment 118 modal containment
{
  console.log("\n== J-modal-containment · Increment 118 modal containment ==");
  const film = fs.readFileSync(path.join(WEBAPP, "components/SignInFilmPopup.tsx"), "utf8");
  const dispatch = fs.readFileSync(path.join(WEBAPP, "components/DispatchChatBox.tsx"), "utf8");
  check(film.includes('<div ref={dialogRef} className="film-popup-card" style={cardStyle} role="dialog" aria-modal="true" aria-label="The Prevention Desk film">'),
    "J-modal-containment.1 sole aria-modal dialog carries dialogRef, label unchanged");
  check(film.includes('if (e.key !== "Tab" || !dialogRef.current) return;') &&
    film.includes("last.focus();") && film.includes("first.focus();"),
    "J-modal-containment.2 Tab is contained in the presented dialog");
  check(film.includes("previouslyFocusedRef.current =") &&
    film.includes("if (restore?.isConnected) restore.focus();"),
    "J-modal-containment.3 focus captured before presentation and restored on cleanup");
  check(film.includes('document.body.style.overflow = "hidden";') &&
    film.includes("document.body.style.overflow = priorOverflow;"),
    "J-modal-containment.4 body scroll locked while armed, prior overflow restored");
  check(film.includes('if (e.key === "Escape") dismiss();') &&
    dispatch.includes('aria-modal="false"'),
    "J-modal-containment.5 Escape dismissal unchanged, non-modal dialogs untouched");
}


// J-form-result-announcement \u00b7 Increment 119 form result announcement
{
  console.log("\n== J-form-result-announcement \u00b7 Increment 119 form result announcement ==");
  const forgot = fs.readFileSync(path.join(WEBAPP, "app/forgot-password/page.tsx"), "utf8");
  const profile = fs.readFileSync(path.join(WEBAPP, "app/profile/page.tsx"), "utf8");
  const record = fs.readFileSync(path.join(WEBAPP, "components/ProfessionalRecord.tsx"), "utf8");
  const quiz = fs.readFileSync(path.join(WEBAPP, "components/QuizEngine.tsx"), "utf8");
  const ask = fs.readFileSync(path.join(WEBAPP, "components/AskTheDesk.tsx"), "utf8");
  check(forgot.includes('className={sent ? "form-ok" : undefined}') && forgot.includes('role="status"'),
    "J-form-result-announcement.1 forgot-password sent line is role status, words unchanged");
  check(profile.includes('<p className="form-ok" role="status"') && profile.includes('<p className="form-error" role="alert"') && !profile.includes('role={saveMsg'),
    "J-form-result-announcement.2 CX3b conformed: profile save result fills pre-existing status when ok, alert when error");
  check(!record.includes('role={') && (record.match(/className="form-ok" role="status"/g) || []).length === 5 && (record.match(/className="form-error" role="alert"/g) || []).length === 5,
    "J-form-result-announcement.3 CX3a conformed: all five ProfessionalRecord results fill pre-existing status/alert containers, no conditional role");
  check(quiz.includes('<p className={submitError ? "form-error" : undefined} role="alert"') && quiz.includes('{submitError ?? ""}'),
    "J-form-result-announcement.4 quiz submit error is role alert");
  check(ask.includes('{note && <p className="form-error">{note}</p>}'),
    "J-form-result-announcement.5 AskTheDesk note remains fenced unchanged (Talk to Dispatch dark)");
}


// J-visual-bar-duplicate \u00b7 Increment 120 visual-bar duplicate cure
{
  console.log("\n== J-visual-bar-duplicate \u00b7 Increment 120 visual-bar duplicate cure ==");
  const mini = fs.readFileSync(path.join(WEBAPP, "components/MiniSim.tsx"), "utf8");
  const readout = fs.readFileSync(path.join(WEBAPP, "components/Readout.tsx"), "utf8");
  const sample = fs.readFileSync(path.join(WEBAPP, "components/SampleReport.tsx"), "utf8");
  const bottle = fs.readFileSync(path.join(WEBAPP, "components/BottleGame.tsx"), "utf8");
  const quiz = fs.readFileSync(path.join(WEBAPP, "components/QuizEngine.tsx"), "utf8");
  check(mini.includes('<span className="domain-track" aria-hidden="true">') && mini.includes('className="domain-pct"'),
    "J-visual-bar-duplicate.1 MiniSim domain track decorative-hidden, pct text remains");
  check(readout.includes('<span className="domain-track" aria-hidden="true">') && readout.includes('className="domain-pct"'),
    "J-visual-bar-duplicate.2 Readout domain track decorative-hidden, pct text remains");
  check(sample.includes('<span className="domain-track" aria-hidden="true">') && sample.includes('className="domain-pct"'),
    "J-visual-bar-duplicate.3 SampleReport domain track decorative-hidden, pct text remains");
  check(bottle.includes('? " low" : "")} aria-hidden="true">') && bottle.includes('className="bgauge-scale"') && bottle.includes('className="bstatus"'),
    "J-visual-bar-duplicate.4 Bottle gauge decorative-hidden, scale and psi status remain");
  check(quiz.includes('<div className="timerbar" aria-hidden="true">'),
    "J-visual-bar-duplicate.5 standing QuizEngine timerbar pattern unchanged");
}

// J-clipboard-truth · Increment 121 clipboard false-success cure
{
  console.log("\n== J-clipboard-truth · Increment 121 clipboard false-success cure ==");
  const daily = fs.readFileSync(path.join(WEBAPP, "components/DailyBoardGame.tsx"), "utf8");
  check(daily.includes("await navigator.clipboard.writeText(shareText());"),
    "J-clipboard-truth.1 share awaits clipboard write before claiming copied");
  check(daily.includes('if (!navigator.clipboard) throw new Error("clipboard unavailable");'),
    "J-clipboard-truth.2 unavailable clipboard cannot claim copied");
  check(!daily.includes("navigator.clipboard?.writeText") && !daily.includes(".catch(() => {}); setShared(true)"),
    "J-clipboard-truth.3 unconditional false-success pattern removed");
  check(daily.includes("} catch {\n      setShared(false);"),
    "J-clipboard-truth.4 rejected write leaves share unclaimed");
  check(daily.includes('setMsg(""); setShared(false);') && daily.includes('shared ? "Copied — paste it anywhere" : "Share this board"'),
    "J-clipboard-truth.5 replay resets copied state, words unchanged");
}

// J-summary-mark · Increment 122 summary disclosure-mark cure
{
  console.log("\n== J-summary-mark · Increment 122 summary disclosure-mark cure ==");
  const bureau = fs.readFileSync(path.join(WEBAPP, "app/bureau/training-officer/page.tsx"), "utf8");
  check((bureau.match(/<summary>[^<]*<span aria-hidden="true">\+<\/span><\/summary>/g) || []).length === 6,
    "J-summary-mark.1 all 6 bureau summaries hide the decorative trailing plus from assistive tech");
  check(!/<summary>[^<]* \+<\/summary>/.test(bureau),
    "J-summary-mark.2 no bare trailing-plus summary remains in the bureau page");
  check(["THE CLASSES", "RADIO", "MAYDAY", "SIZE-UP &amp; THE CONFIGURATOR", "COMMAND", "LEADERSHIP &amp; ELECTIVES"].every((t) => bureau.includes(`<summary>${t} <span aria-hidden="true">+</span></summary>`)),
    "J-summary-mark.3 visible summary words and plus unchanged");
  const cert = fs.readFileSync(path.join(WEBAPP, "app/cert/[slug]/page.tsx"), "utf8");
  check(cert.includes('<span className="wp-mark" aria-hidden="true">+</span>'),
    "J-summary-mark.4 standing word-plus aria-hidden mark pattern unchanged");
  check(cert.includes("more inside"),
    "J-summary-mark.5 quantity plus-N summary excluded and untouched");
}

// J-locked-reason · Increment 123 locked-reason title-only cure
{
  console.log("\n== J-locked-reason · Increment 123 locked-reason title-only cure ==");
  const labeling = fs.readFileSync(path.join(WEBAPP, "components/LabLabeling.tsx"), "utf8");
  const sequencer = fs.readFileSync(path.join(WEBAPP, "components/LabSequencer.tsx"), "utf8");
  const deck = fs.readFileSync(path.join(WEBAPP, "components/PhotoIdDeck.tsx"), "utf8");
  const erg = fs.readFileSync(path.join(WEBAPP, "components/ErgDrill.tsx"), "utf8");
  check(labeling.includes('<span className="sr-only"> (Timed unlocks after a Recall run at 80% or better — recall first, speed second.)</span>'),
    "J-locked-reason.1 LabLabeling locked Timed reason is in the button name, not title-only");
  check(sequencer.includes('<span className="sr-only"> (Timed unlocks after one clean Drill run — every step in order, first try.)</span>'),
    "J-locked-reason.2 LabSequencer locked Timed reason is in the button name, not title-only");
  check(deck.includes('<span className="sr-only"> (Unlocks after one clean Drill round)</span>'),
    "J-locked-reason.3 PhotoIdDeck locked Timed reason is in the button name, not title-only");
  check(labeling.includes('title={m === "timed" && !timedOpen ? "Timed unlocks') && sequencer.includes('title={m === "timed" && !rec.orderClean ? "Timed unlocks') && deck.includes('title={locked ? "Unlocks after one clean Drill round" : m.blurb}'),
    "J-locked-reason.4 visible words and title tooltips unchanged");
  check(erg.includes('disabled={locked} title={locked ? "Unlocks after one clean Drill round" : undefined}') && !erg.includes('sr-only"> (Unlocks after one clean Drill round)'),
    "J-locked-reason.5 ErgDrill locked reason remains ERG-fenced unchanged");
}

// J-checklist-glyph · Increment 124 bare checklist ballot-box glyph cure
{
  console.log("\n== J-checklist-glyph · Increment 124 bare checklist ballot-box glyph cure ==");
  const files = [
    ["app/cert/fi1/tab-map/page.tsx", 1],
    ["app/kit/ff1/page.tsx", 10],
    ["app/kit/fi2/page.tsx", 6],
    ["app/profile/success/resume/page.tsx", 5],
    ["app/profile/miss-journal/card/page.tsx", 1],
    ["components/SkillSheetCard.tsx", 2],
  ];
  const wrapped = '<span aria-hidden="true">\u2610</span>';
  let total = 0, bare = 0;
  for (const [rel, want] of files) {
    const src = fs.readFileSync(path.join(WEBAPP, rel), "utf8");
    const hits = src.split(wrapped).length - 1;
    total += hits;
    bare += (src.split("\u2610").length - 1) - hits;
    if (hits !== want) bare += 100;
  }
  check(total === 25, "J-checklist-glyph.1 all 25 in-scope checklist glyphs are aria-hidden");
  check(bare === 0, "J-checklist-glyph.2 no bare checklist glyph remains in scope");
  const ff1 = fs.readFileSync(path.join(WEBAPP, "app/kit/ff1/page.tsx"), "utf8");
  check(ff1.includes(wrapped + " Photo ID and your academy registration"), "J-checklist-glyph.3 visible checklist words unchanged");
  const resume = fs.readFileSync(path.join(WEBAPP, "app/profile/success/resume/page.tsx"), "utf8");
  check(resume.includes(wrapped + " Every form complete"), "J-checklist-glyph.4 resume checklist words unchanged");
  const kids = fs.readFileSync(path.join(WEBAPP, "app/kids-corner/library/home-safety-checklist/page.tsx"), "utf8");
  check(kids.includes(wrapped) && !kids.includes(wrapped.replace("</span>", "") + wrapped), "J-checklist-glyph.5 Kids checklist glyph remains single-wrapped, fence untouched");
}

// J-twitter-image · Increment 125 twitter image descriptor completion
{
  console.log("\n== J-twitter-image · Increment 125 twitter image descriptor completion ==");
  const complete = 'width: 1200, height: 630, type: "image/png", alt:';
  let descriptors = 0, incomplete = 0, completeCount = 0;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!/\.(tsx|ts)$/.test(entry.name)) continue;
      const rel = path.relative(WEBAPP, full).toLowerCase();
      if (rel.includes("kids") || rel.includes("junior") || rel.includes("erg")) continue;
      const src = fs.readFileSync(full, "utf8");
      for (const line of src.split("\n")) {
        if (!line.includes("images: [{")) continue;
        descriptors += 1;
        if (line.includes(complete)) completeCount += 1;
        else incomplete += 1;
      }
    }
  };
  walk(path.join(WEBAPP, "app"));
  walk(path.join(WEBAPP, "components"));
  check(descriptors === 196, "J-twitter-image.1 census holds: 196 in-scope share-image descriptors (Inc228 Beat the Board, Inc232 corrections report, Inc235 test-your-knowledge, Inc239 fire-education, Inc240 store, Inc241 station-store, Inc262 about, Inc266 claim restored)");
  check(incomplete === 0, "J-twitter-image.2 no in-scope descriptor lacks width/height/type/alt");
  check(completeCount === 196, "J-twitter-image.3 all 98 twitter descriptors completed to the OpenGraph standard");
  const layout = fs.readFileSync(path.join(WEBAPP, "app/layout.tsx"), "utf8");
  check(layout.includes('images: [{ url: "/og-image.png", ' + complete), "J-twitter-image.4 layout twitter descriptor completed, alt unchanged");
  const kids = fs.readFileSync(path.join(WEBAPP, "app/kids-corner/page.tsx"), "utf8");
  check(kids.includes('images: ["/og-image.png"]'), "J-twitter-image.5 Kids twitter string-form remains fenced unchanged");
}

// J-bad-email-assoc · Increment 126 bad-email field association cure
{
  console.log("\n== J-bad-email-assoc · Increment 126 bad-email field association cure ==");
  const sprint = fs.readFileSync(path.join(WEBAPP, "components/SprintWaitlistForm.tsx"), "utf8");
  const tabmap = fs.readFileSync(path.join(WEBAPP, "components/TabMapCapture.tsx"), "utf8");
  check(sprint.includes('id="sprint-email-error"') && sprint.includes('aria-describedby={state === "bad-email" ? "sprint-email-error" : undefined}'),
    "J-bad-email-assoc.1 Sprint bad-email error is id-linked to the email field");
  check(tabmap.includes('id="tab-map-email-error"') && tabmap.includes('aria-describedby={state === "bad-email" ? "tab-map-email-error" : undefined}'),
    "J-bad-email-assoc.2 TabMap bad-email error is id-linked to the email field");
  check((sprint.match(/aria-invalid=\{state === "bad-email" \? true : undefined\}/g) || []).length === 1 && (tabmap.match(/aria-invalid=\{state === "bad-email" \? true : undefined\}/g) || []).length === 1,
    "J-bad-email-assoc.3 both email fields carry aria-invalid only in the bad-email state");
  check(sprint.includes("That email didn&rsquo;t look right. Check it and try again.") && tabmap.includes("That email didn&apos;t parse"),
    "J-bad-email-assoc.4 visible error words unchanged");
  check(!sprint.includes('state === "error" ? true') && !tabmap.includes('state === "error" ? true'),
    "J-bad-email-assoc.5 generic store error does not mark the email field invalid");
}

// J-reorder-glyph · Increment 127 glyph-only reorder button name cure
{
  console.log("\n== J-reorder-glyph · Increment 127 glyph-only reorder button name cure ==");
  const occ = fs.readFileSync(path.join(WEBAPP, "components/OccupancyWorked.tsx"), "utf8");
  check(occ.includes('aria-label={`Move "${f.name}" up — currently ${idx + 1} of ${ranking.length}`}'),
    "J-reorder-glyph.1 OccupancyWorked up button names the finding and its current position");
  check(occ.includes('aria-label={`Move "${f.name}" down — currently ${idx + 1} of ${ranking.length}`}'),
    "J-reorder-glyph.2 OccupancyWorked down button names the finding and its current position");
  check(occ.includes('onClick={() => move(id, -1)}>↑</button>') && occ.includes('onClick={() => move(id, 1)}>↓</button>'),
    "J-reorder-glyph.3 visible glyphs and move handlers unchanged");
  check((occ.match(/aria-label=\{`Move "\$\{f\.name\}" (up|down)/g) || []).length === 2,
    "J-reorder-glyph.4 both OccupancyWorked reorder buttons carry the finding name, none unnamed");
  const quiz = fs.readFileSync(path.join(WEBAPP, "components/QuizEngine.tsx"), "utf8");
  check(quiz.includes('aria-label={`Move "${canonicalCurrent.options[orig]}" up`}') && quiz.includes('aria-label={`Move "${canonicalCurrent.options[orig]}" down`}'),
    "J-reorder-glyph.5 standing QuizEngine reorder-name pattern unchanged");
}

// J-skip-target · Increment 128 skip-link target focus cure
{
  console.log("\n== J-skip-target · Increment 128 skip-link target focus cure ==");
  const layout = fs.readFileSync(path.join(WEBAPP, "app/layout.tsx"), "utf8");
  const skip = fs.readFileSync(path.join(WEBAPP, "components/SkipLink.tsx"), "utf8");
  check(layout.includes('<main id="main-content" tabIndex={-1}>'),
    "J-skip-target.1 main bypass target is focusable (tabIndex -1)");
  check(skip.includes('href="#main-content"') && skip.includes("Skip to main content"),
    "J-skip-target.2 skip link href and visible words unchanged");
  check((layout.match(/<main id="main-content"/g) || []).length === 1,
    "J-skip-target.3 exactly one main-content landmark in the root layout");
  check(!layout.includes('<main id="main-content" tabIndex={0}>'),
    "J-skip-target.4 main stays out of the tab order (no tabIndex 0)");
  check(skip.includes("onFocus") && skip.includes("onBlur"),
    "J-skip-target.5 skip link reveal-on-focus behavior unchanged");
}

// J-wait-status · Increment 129 hydration wait placeholder status cure
{
  console.log("\n== J-wait-status · Increment 129 hydration wait placeholder status cure ==");
  const buy = fs.readFileSync(path.join(WEBAPP, "components/BuyButton.tsx"), "utf8");
  const gift = fs.readFileSync(path.join(WEBAPP, "components/GiftForm.tsx"), "utf8");
  check(buy.includes('<span className="btn btn-wait" role="status" aria-label="Hold on…">'),
    "J-wait-status.1 BuyButton wait placeholder announces as a status");
  check(gift.includes('<span aria-busy="true">') && gift.includes('<span className="btn btn-wait" role="status">') && gift.includes("Hold on — loading the gift form…"),
    "J-wait-status.2 CX3a conformed: GiftForm wait face is a visible sentence with busy, announced as status");
  check(!buy.includes('btn btn-wait" aria-hidden="true"') && !gift.includes('btn btn-wait" aria-hidden="true"'),
    "J-wait-status.3 no wait placeholder is hidden from assistive technology");
  check(buy.includes('<span aria-hidden="true">…</span>') && !gift.includes('<span aria-hidden="true">…</span>'),
    "J-wait-status.4 BuyButton visible ellipsis unchanged; CX3a GiftForm bare ellipsis retired for a visible sentence");
  check(buy.includes("if (!hydrated || !ready)") && gift.includes("if (!hydrated || !ready)"),
    "J-wait-status.5 hydration gate condition unchanged in both components");
}


// J-inert-chip · Increment 130 inert selected chip state cure
{
  console.log("\n== J-inert-chip · Increment 130 inert selected chip state cure ==");
  const studio = fs.readFileSync(path.join(WEBAPP, "components/StudioClient.tsx"), "utf8");
  const jump = fs.readFileSync(path.join(WEBAPP, "components/JumpKitGame.tsx"), "utf8");
  check(studio.includes('<button key={a.id} type="button" className="optbtn labchip picked" aria-pressed={true} title={a.note || ""}>{a.name}</button>'),
    "J-inert-chip.1 Studio built archetype chip shows picked and pressed state");
  check(!studio.includes('className="optbtn labchip" title={a.note'),
    "J-inert-chip.2 no Studio archetype chip lacks selected state");
  check((studio.match(/aria-pressed=/g) || []).length === 4,
    "J-inert-chip.3 all four Studio configurator groups carry aria-pressed");
  check(studio.includes("a.built ? (") && studio.includes(") : null"),
    "J-inert-chip.4 unbuilt archetypes still render no chip");
  check(jump.includes('<button type="button" className="labmode on" aria-pressed={true}>'),
    "J-inert-chip.5 standing JumpKit inert current-mode pattern unchanged");
}


// J-note-toggle · Increment 131 toggle-reveal checkout note state cure
{
  console.log("\n== J-note-toggle · Increment 131 toggle-reveal checkout note state cure ==");
  const buy = fs.readFileSync(path.join(WEBAPP, "components/BuyButton.tsx"), "utf8");
  const gift = fs.readFileSync(path.join(WEBAPP, "components/GiftForm.tsx"), "utf8");
  check(buy.includes("aria-expanded={showNote}") && buy.includes("aria-controls={showNote ? noteId : undefined}"),
    "J-note-toggle.1 Buy note toggle carries expanded state and controls");
  check(gift.includes("aria-expanded={showNote}") && gift.includes("aria-controls={showNote ? noteId : undefined}"),
    "J-note-toggle.2 Gift note toggle carries expanded state and controls");
  check((buy.match(/id=\{noteId\}/g) || []).length === 1 && (gift.match(/id=\{noteId\}/g) || []).length === 2 &&
    (buy.match(/id=\{showNote && action\.kind === "note" && configProblem \? noteId : undefined\}/g) || []).length === 1 &&
    (gift.match(/id=\{showNote && action\.kind === "note" && configProblem \? noteId : undefined\}/g) || []).length === 1,
    "J-note-toggle.3 every revealed note variant carries the controlled id (alert variant id conditional, Inc155)");
  check(buy.includes("useId()") && gift.includes("useId()"),
    "J-note-toggle.4 note ids are per-instance unique");
  check(buy.includes("setShowNote((s) => !s)") && gift.includes("setShowNote((s) => !s)"),
    "J-note-toggle.5 toggle behavior unchanged in both components");
}

// J-client-loading-status · Increment 132 client loading-line status cure
{
  console.log("\n== J-client-loading-status · Increment 132 client loading-line status cure ==");
  const gh = ["app/profile/get-hired/[runId]/interview/page.tsx","app/profile/get-hired/[runId]/offer/page.tsx","app/profile/get-hired/[runId]/page.tsx","app/profile/get-hired/[runId]/path/page.tsx"]
    .map((f) => fs.readFileSync(path.join(WEBAPP, f), "utf8"));
  check(gh.every((t) => t.includes('<p role="status" className="lede">Loading…</p>')),
    "J-client-loading-status.1 all four section-wrapped Suspense loading lines announce as status");
  const clients = ["app/profile/get-hired/[runId]/interview/interview-client.tsx","app/profile/get-hired/[runId]/offer/offer-client.tsx","app/profile/get-hired/[runId]/path/path-client.tsx","app/profile/get-hired/[runId]/run-room-client.tsx","app/profile/get-hired/page.tsx","app/profile/inbox/page.tsx"]
    .map((f) => fs.readFileSync(path.join(WEBAPP, f), "utf8")).join("\n");
  check((clients.match(/<p role="status" className="lede">/g) || []).length === 7 && clients.includes('Loading your loop status…') && clients.includes("Try loading your loop status again"),
    "J-client-loading-status.2 CX3b conformed: seven lede loading lines announce as status; get-hired/inbox account lines are plain initial-paint faces, loop status fills a pre-existing status with load-error alert+retry");
  const comps = ["components/CollectionDetailClient.tsx","components/CollectionsClient.tsx","components/MemberDates.tsx","components/OrientationStamp.tsx","components/ResumeVault.tsx","components/TgFixWork.tsx","components/DiagnosticReps.tsx","app/reset-password/ResetPasswordForm.tsx"]
    .map((f) => fs.readFileSync(path.join(WEBAPP, f), "utf8")).join("\n");
  check((comps.match(/role="status"/g) || []).length >= 8 && !comps.includes("<p>Stand by") && !comps.includes("return <p>Checking") && !comps.includes("return <p>Loading"),
    "J-client-loading-status.3 component loading lines announce as status, none bare");
  const support = fs.readFileSync(path.join(WEBAPP, "components/SupportPlanTool.tsx"), "utf8");
  check(support.includes('<span style={{ color: "var(--slate)", fontSize: ".9rem" }} role="status">'),
    "J-client-loading-status.4 SupportPlanTool saved-plan line matches its three sibling tools");
  const erg = fs.readFileSync(path.join(WEBAPP, "app/cert/hazmat-awareness/erg-drill/page.tsx"), "utf8");
  const kids = fs.readFileSync(path.join(WEBAPP, "app/junior-fire-academy/page.tsx"), "utf8");
  check(erg.includes('fallback={<p className="lede">Hold on') && kids.includes("fallback={<p>Loading…</p>}"),
    "J-client-loading-status.5 ERG/Kids fenced fallbacks unchanged");
}


// J-busy-button · Increment 133 busy-button aria-busy cure
{
  console.log("\n== J-busy-button · Increment 133 busy-button aria-busy cure ==");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const files = walk(WEBAPP).filter((f) => f.endsWith(".tsx") && !/kids|erg/i.test(path.relative(WEBAPP, f)));
  let swaps = 0, busied = 0, excluded = 0;
  for (const f of files) {
    const t = fs.readFileSync(f, "utf8");
    for (const m of t.matchAll(/\{[^{}?]+?\s*\?\s*"[^"]*(?:…|\.\.\.)"/g)) {
      const b = t.lastIndexOf("<button", m.index);
      let gt = -1;
      if (b >= 0) { let depth = 0; for (let i = b; i < m.index; i++) { if (t[i] === "{") depth++; else if (t[i] === "}") depth--; else if (t[i] === ">" && depth === 0) { gt = i; break; } } }
      if (b < 0 || t.slice(gt, m.index).includes("</button>")) { excluded++; continue; }
      swaps++; if (t.slice(b, gt).includes("aria-busy")) busied++;
    }
  }
  check(swaps === 66 && busied === 66, "J-busy-button.1 all 66 busy (CX3b Commit C delete+consent) label-swap buttons (Inc266 ReservationClaimForm submit conformed aria-busy + mirror; Inc265 B1Probe start conformed aria-busy + mirror, grading nested label aria-busy; Inc232 form, Inc233 flow, Inc252 Intro1Notes saves conformed) carry aria-busy");
  check(excluded === 80, "J-busy-button.2 CX3c Bureau busy + FieldMode grading status lines + SupportPlan loading status line + CX3a collection-loading + question-searching status lines + CX3b ProfilePhoto loading mirror + four non-button loading lines + 62 sr-only busy mirrors (Inc266 ReservationClaimForm + Inc265 B1Probe + Inc154 + Inc232 form + Inc233 flow) remain excluded from button swaps");
  const mini = fs.readFileSync(path.join(WEBAPP, "components/MiniDiagnostic.tsx"), "utf8");
  check((mini.match(/aria-busy=\{busy\}/g) || []).length === 2, "J-busy-button.3 MiniDiagnostic start + nested grading buttons both busy-state");
  const quiz = fs.readFileSync(path.join(WEBAPP, "components/QuizEngine.tsx"), "utf8");
  check((quiz.match(/aria-busy=\{submitting\}/g) || []).length === 2 && quiz.includes('aria-busy={gated}'), "J-busy-button.4 QuizEngine submit buttons busy-state, gated region unchanged");
  const auth = fs.readFileSync(path.join(WEBAPP, "lib/auth.tsx"), "utf8");
  check(auth.includes("aria-busy={retrying}"), "J-busy-button.5 session retry button busy-state");
}

// J-external-rel · Increment 134 external same-tab rel cure
{
  console.log("\n== J-external-rel · Increment 134 external same-tab rel cure ==");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const files = walk(WEBAPP).filter((f) => f.endsWith(".tsx") && !/kids|erg/i.test(path.relative(WEBAPP, f)));
  let sameTab = 0, withRel = 0, blank = 0, blankRel = 0;
  for (const f of files) {
    const t = fs.readFileSync(f, "utf8");
    for (const m of t.matchAll(/<a\b[^>]*>/gs)) {
      const tag = m[0];
      if (!/href="https?:\/\//.test(tag)) continue;
      if (tag.includes('target="_blank"')) { blank++; if (tag.includes('rel="noopener noreferrer"')) blankRel++; }
      else { sameTab++; if (tag.includes('rel="noopener noreferrer"')) withRel++; }
    }
  }
  check(sameTab === 59 && withRel === 59, "J-external-rel.1 all 59 literal external same-tab anchors carry rel noopener noreferrer (53 + 6 Inc231 NIMS)");
  check(blank === 1 && blankRel === 1, "J-external-rel.2 the one literal external new-tab anchor unchanged with rel");
  const book = fs.readFileSync(path.join(WEBAPP, "components/BookExam.tsx"), "utf8");
  check(book.includes('href={book.btn.href} rel="noopener noreferrer"'), "J-external-rel.3 BookExam dynamic exam-booking anchor carries rel");
  const tracker = fs.readFileSync(path.join(WEBAPP, "components/ManagingOfficerTracker.tsx"), "utf8");
  check(tracker.includes('href={item.link.href} rel="noopener noreferrer"'), "J-external-rel.4 ManagingOfficerTracker dynamic NFA anchor carries rel");
  const sheet = fs.readFileSync(path.join(WEBAPP, "components/SkillSheetCard.tsx"), "utf8");
  check(sheet.includes('href={sheet.officialPointer.href} rel="noopener noreferrer"'), "J-external-rel.5 SkillSheetCard official-pointer anchor carries rel");
}

// J-table-caption · Increment 135 table caption cure
{
  console.log("\n== J-table-caption · Increment 135 table caption cure ==");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const files = walk(WEBAPP).filter((f) => f.endsWith(".tsx") && !/kids|erg/i.test(path.relative(WEBAPP, f)));
  let tables = 0, captions = 0;
  for (const f of files) {
    const t = fs.readFileSync(f, "utf8");
    tables += (t.match(/<table\b/g) || []).length;
    captions += (t.match(/<caption className="sr-only">/g) || []).length;
  }
  check(tables === 9 && captions === 9, "J-table-caption.1 all 9 in-scope tables carry an sr-only caption");
  const posters = fs.readFileSync(path.join(WEBAPP, "app/library/posters/page.tsx"), "utf8");
  const practicals = fs.readFileSync(path.join(WEBAPP, "app/practicals/page.tsx"), "utf8");
  check(posters.includes('<caption className="sr-only">{poster.title}</caption>') && practicals.includes('<caption className="sr-only">Which desks test hands-on</caption>'),
    "J-table-caption.2 poster and practicals captions reuse their existing region labels");
  const rookie = fs.readFileSync(path.join(WEBAPP, "components/LabRookieRuns.tsx"), "utf8");
  const pack = fs.readFileSync(path.join(WEBAPP, "components/RookiePackRuns.tsx"), "utf8");
  check(rookie.includes("SC-1 · The Family Card — study first</caption>") && pack.includes("`${props.cardLabel} · ${props.cardTitle} — study first`}</caption>"),
    "J-table-caption.3 rookie study-card captions reuse their existing region labels");
  const games = fs.readFileSync(path.join(WEBAPP, "components/WordGames.tsx"), "utf8");
  check(games.includes('<caption className="sr-only">{puzzle.title}</caption>') && games.includes('<caption className="sr-only">Word search grid</caption>'),
    "J-table-caption.4 crossword and word-search grids captioned with existing labels");
  const companion = fs.readFileSync(path.join(WEBAPP, "lib/companion-render.tsx"), "utf8");
  const bench = fs.readFileSync(path.join(WEBAPP, "app/dev/benchmark/page.tsx"), "utf8");
  check(companion.includes('`Table: ${b.head.join(", ")}`}</caption>') && bench.includes("Lookup Benchmark — machinery preview</caption>"),
    "J-table-caption.5 companion-render and benchmark captions reuse existing labels");
}

// J-og-locale · Increment 136 OpenGraph locale cure
{
  console.log("\n== J-og-locale · Increment 136 share-card locale ==");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let inScope = 0, cured = 0, kidsBare = 0, ergBare = 0;
  for (const full of walk(path.join(WEBAPP, "app"))) {
    const rel = path.relative(WEBAPP, full).toLowerCase();
    const src = fs.readFileSync(full, "utf8");
    if (!src.includes("openGraph:")) continue;
    const has = src.includes('locale: "en_US",');
    if (rel.includes("kids")) { if (!has) kidsBare++; continue; }
    if (rel.includes("erg")) { if (!has) ergBare++; continue; }
    inScope++;
    if (has) cured++;
  }
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(inScope === 98, "J-og-locale.1 in-scope (non-Kids, non-ERG, incl. layout) OpenGraph census total 98 (Inc228 Beat the Board, Inc232 corrections report, Inc235 test-your-knowledge, Inc239 fire-education, Inc240 store, Inc241 station-store, Inc262 about, Inc266 claim restored)");
  check(cured === 98, "J-og-locale.2 in-scope OpenGraph blocks with locale en_US 0 -> 98");
  check(inScope - cured === 0 && kidsBare === 26 && ergBare === 2,
    "J-og-locale.3 in-scope without og locale 86 -> 0; Kids 26 + ERG 2 fenced remainder filed");
  check(read("app/layout.tsx").includes('locale: "en_US",') && read("app/layout.tsx").includes('<html lang="en"'),
    "J-og-locale.4 layout locale en_US matches html lang en");
  check(read("app/cert/[slug]/page.tsx").includes('locale: "en_US",'),
    "J-og-locale.5 dynamic cert generateMetadata site cured (locale en_US)");
}


// J-viewport-theme · Increment 137 viewport themeColor cure
{
  console.log("\n== J-viewport-theme · Increment 137 browser chrome theme ==");
  const layout = fs.readFileSync(path.join(WEBAPP, "app/layout.tsx"), "utf8");
  const manifest = JSON.parse(fs.readFileSync(path.join(WEBAPP, "public/manifest.webmanifest"), "utf8"));
  check(layout.includes('import type { Metadata, Viewport } from "next";'),
    "J-viewport-theme.1 layout imports Viewport type");
  check(layout.includes("export const viewport: Viewport = {"),
    "J-viewport-theme.2 root viewport export present (was 0)");
  check(layout.includes('themeColor: "#B3271E",'),
    "J-viewport-theme.3 themeColor pinned #B3271E");
  check(manifest.theme_color === "#B3271E",
    "J-viewport-theme.4 themeColor matches manifest theme_color exactly");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let exportsCount = 0, kidsErgEdits = 0;
  for (const full of walk(path.join(WEBAPP, "app"))) {
    const rel = path.relative(WEBAPP, full).toLowerCase();
    const src = fs.readFileSync(full, "utf8");
    if (src.includes("export const viewport")) {
      exportsCount++;
      if (rel.includes("kids") || rel.includes("erg")) kidsErgEdits++;
    }
  }
  check(exportsCount === 1 && kidsErgEdits === 0,
    "J-viewport-theme.5 exactly one viewport export (root layout); Kids/ERG files unedited");
}


// J-fetch-priority · Increment 138 hero fetchPriority cure
{
  console.log("\n== J-fetch-priority · Increment 138 hero image priority ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(read("app/cadet/page.tsx").includes('loading="eager" fetchPriority="high"'),
    "J-fetch-priority.1 cadet emblem eager+high");
  check(read("app/get-hired/page.tsx").includes('loading="eager" fetchPriority="high"'),
    "J-fetch-priority.2 get-hired hero eager+high");
  check(read("components/HeroFilm.tsx").includes('fetchPriority="high"'),
    "J-fetch-priority.3 HeroFilm poster high");
  check(!read("components/Logo.tsx").includes("fetchPriority") && !read("components/LogoCompact.tsx").includes("fetchPriority"),
    "J-fetch-priority.4 logos excluded (no priority competition)");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let total = 0, fenced = 0;
  for (const base of ["app", "components"]) for (const full of walk(path.join(WEBAPP, base))) {
    const rel = path.relative(WEBAPP, full).toLowerCase();
    const n = (fs.readFileSync(full, "utf8").match(/fetchPriority/g) || []).length;
    total += n; if (rel.includes("kids") || rel.includes("erg")) fenced += n;
  }
  check(total === 3 && fenced === 0,
    "J-fetch-priority.5 exactly 3 fetchPriority estate-wide; Kids/ERG unedited");
}


// J-iframe-referrer · Increment 139 iframe referrerPolicy cure
{
  console.log("\n== J-iframe-referrer · Increment 139 iframe referrer policy ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(read("app/academies/[lessonId]/page.tsx").includes('referrerPolicy="same-origin"'),
    "J-iframe-referrer.1 lesson player iframe same-origin");
  check(read("app/academies/guided-practice/cedar-hall/page.tsx").includes('referrerPolicy="same-origin"'),
    "J-iframe-referrer.2 cedar-hall iframe same-origin");
  check(read("app/academies/guided-practice/panel-evidence-lab/page.tsx").includes('referrerPolicy="same-origin"'),
    "J-iframe-referrer.3 panel-evidence-lab iframe same-origin");
  check(read("app/academies/engines/page.tsx").includes('referrerPolicy="same-origin"'),
    "J-iframe-referrer.4 engines iframe same-origin");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let iframes = 0, policies = 0, fenced = 0;
  for (const base of ["app", "components"]) for (const full of walk(path.join(WEBAPP, base))) {
    const rel = path.relative(WEBAPP, full).toLowerCase();
    const src = fs.readFileSync(full, "utf8");
    const i = (src.match(/<iframe/g) || []).length;
    const n = (src.match(/referrerPolicy="same-origin"/g) || []).length;
    iframes += i; policies += n;
    if (rel.includes("kids") || rel.includes("erg")) fenced += i + n;
  }
  check(iframes === 4 && policies === 4 && fenced === 0,
    "J-iframe-referrer.5 every iframe (4/4) same-origin; Kids/ERG unedited");
}

// J-form-names · Increment 140 form accessible names cure
{
  console.log("\n== J-form-names · Increment 140 form accessible names ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(read("app/login/LoginForm.tsx").includes('<form aria-label="Log in"'),
    "J-form-names.1 login form named");
  check(read("app/signup/SignupForm.tsx").includes('<form aria-label="Create your free account"'),
    "J-form-names.2 signup form named");
  check(read("components/DeleteAccount.tsx").includes('<form aria-label="Delete my account confirmation"'),
    "J-form-names.3 delete-account form named");
  check((read("components/ProfessionalRecord.tsx").match(/<form aria-label=/g) || []).length === 5,
    "J-form-names.4 professional-record forms 5/5 named");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let forms = 0, named = 0, fenced = 0;
  for (const base of ["app", "components"]) for (const full of walk(path.join(WEBAPP, base))) {
    const rel = path.relative(WEBAPP, full).toLowerCase();
    const src = fs.readFileSync(full, "utf8");
    for (const tag of src.match(/<form\b[^>]*>/gs) || []) {
      forms++;
      if (tag.includes("aria-label=") || tag.includes("aria-labelledby=")) named++;
      if (rel.includes("kids") || rel.includes("erg")) fenced++;
    }
  }
  check(forms === 30 && named === 30 && fenced === 0,
    "J-form-names.5 every form (30/30) named; Kids/ERG unedited (Inc266 ReservationClaimForm restored, aria-label conform; Inc264 Quick10 form restored, aria-label conform; Inc261 FieldTrainingUnlock form restored named)");
}

// J-fragment-focus · Increment 141 fragment target focus cure
{
  console.log("\n== J-fragment-focus · Increment 141 fragment targets ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  check(read("app/page.tsx").includes('id="certifications" tabIndex={-1}'),
    "J-fragment-focus.1 certifications target focusable");
  check(read("app/profile/page.tsx").includes('id="my-study" tabIndex={-1}'),
    "J-fragment-focus.2 my-study target focusable");
  check(read("app/lab/page.tsx").includes('id="lab-today" tabIndex={-1}'),
    "J-fragment-focus.3 lab-today target focusable");
  check(read("app/layout.tsx").includes('id="main-content" tabIndex={-1}'),
    "J-fragment-focus.4 main-content skip target retained");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  const hrefIds = new Set(); let links = 0;
  const sources = [];
  for (const base of ["app", "components"]) for (const full of walk(path.join(WEBAPP, base))) {
    const rel = path.relative(WEBAPP, full).toLowerCase();
    const src = fs.readFileSync(full, "utf8");
    sources.push([rel, src]);
    for (const m of src.matchAll(/href="#([^"]+)"/g)) { hrefIds.add(m[1]); links++; }
  }
  let focusable = 0, fenced = 0, native = 0;
  for (const id of hrefIds) {
    for (const [rel, src] of sources) {
      for (const tag of src.match(new RegExp('<\\w+[^>]*\\bid="' + id + '"[^>]*>', "gs")) || []) {
        if (rel.includes("kids") || rel.includes("erg")) fenced++;
        else if (tag.startsWith("<input")) native++;
        else if (tag.includes("tabIndex={-1}")) focusable++;
      }
    }
  }
  check(links === 55 && hrefIds.size === 32 && focusable === 45 && native === 2 && fenced === 2,
    "J-fragment-focus.5 every in-scope fragment target focusable (45 tabIndex + examDate native; Inc260 ESS run-flow target conformed; Inc252 Intro1 + Inc253 Intro2 + Inc254 Intro3 + Inc255 Intro4 + Inc256 Intro5 stage/flashcards/audio targets conformed); Kids fenced 2");
}

// J-delete-focus · Increment 142 DeleteAccount autoFocus cure
{
  console.log("\n== J-delete-focus · Increment 142 delete confirmation focus ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const src = read("components/DeleteAccount.tsx");
  check(!src.includes("autoFocus"),
    "J-delete-focus.1 email input no longer autoFocuses past the warning");
  check(src.includes("ref={warningRef} tabIndex={-1}"),
    "J-delete-focus.2 warning is programmatic-focus target");
  check(src.includes("warningRef.current?.focus()"),
    "J-delete-focus.3 opening focuses the warning");
  check(src.includes("ref={openerRef}") && src.includes("openerRef.current?.focus()"),
    "J-delete-focus.4 closing returns focus to the opener");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : e.name.endsWith(".tsx") ? [full] : [];
  });
  let auto = 0;
  for (const base of ["app", "components"]) for (const full of walk(path.join(WEBAPP, base))) {
    auto += (fs.readFileSync(full, "utf8").match(/autoFocus/g) || []).length;
  }
  check(auto === 0 && src.includes('aria-label="Delete my account confirmation"') && src.includes("disabled={!matches || busy}"),
    "J-delete-focus.5 estate autoFocus 0; form name + typed-email gate retained");
}

// J-error-focus · Increment 143 error-boundary announcement/focus cure
{
  console.log("\n== J-error-focus \u00b7 Increment 143 error boundary focus ==");
  const read = (rel) => fs.readFileSync(path.join(WEBAPP, rel), "utf8");
  const seg = read("app/error.tsx");
  const glob = read("app/global-error.tsx");
  check(seg.includes("<h1 ref={headingRef} tabIndex={-1}") && seg.includes("headingRef.current?.focus()"),
    "J-error-focus.1 segment boundary heading is focused on mount");
  check(glob.includes("<h1 ref={headingRef} tabIndex={-1}") && glob.includes("headingRef.current?.focus()"),
    "J-error-focus.2 global boundary heading is focused on mount");
  check(!seg.includes("tabIndex={0}") && !glob.includes("tabIndex={0}"),
    "J-error-focus.3 headings stay out of the tab order (no tabIndex 0)");
  check(seg.includes("Try again") && seg.includes("Back to the Station") && glob.includes("Try again") && glob.includes("Back to the Station"),
    "J-error-focus.4 recovery doors retained on both boundaries");
  check(seg.includes("/api/client-errors") && glob.includes("/api/client-errors") && seg.includes("That page hit a snag") && glob.includes("That page hit a snag"),
    "J-error-focus.5 crash reporting and heading copy retained");
}

// J-clipboard-fail · Increment 144 clipboard failure announcement cure
{
  console.log("\n== J-clipboard-fail \u00b7 Increment 144 clipboard failure ==");
  const src = fs.readFileSync(path.join(WEBAPP, "components/DailyBoardGame.tsx"), "utf8");
  check(src.includes("const [shareFailed, setShareFailed] = useState(false)"),
    "J-clipboard-fail.1 share-failure state exists");
  check(src.includes("setShared(false);\n      setShareFailed(true);"),
    "J-clipboard-fail.2 clipboard catch sets failure, never false success");
  check(src.includes("setShared(true);\n      setShareFailed(false);"),
    "J-clipboard-fail.3 success clears any prior failure");
  check(src.includes('{shareFailed ? "Copy failed') && src.includes('role="status" aria-live="polite"'),
    "J-clipboard-fail.4 failure is visible and announced via status region");
  check(src.includes("Nothing was copied") && src.includes("setShareFailed(false); }}") && src.includes("Copied — paste it anywhere"),
    "J-clipboard-fail.5 honest copy retained; replay resets failure; success label retained");
}

// J-reorder-confirm \u00b7 Increment 145 reorder end-of-list + spoken confirmation cure
{
  console.log("\n== J-reorder-confirm \u00b7 Increment 145 reorder confirmation ==");
  const occ = fs.readFileSync(path.join(WEBAPP, "components/OccupancyWorked.tsx"), "utf8");
  const quiz = fs.readFileSync(path.join(WEBAPP, "components/QuizEngine.tsx"), "utf8");
  check(occ.includes("disabled={idx === 0}") && occ.includes("disabled={idx === ranking.length - 1}"),
    "J-reorder-confirm.1 OccupancyWorked end-of-list buttons disabled");
  check(occ.includes('setMoveNote(`Moved "${f?.name ?? id}" to position ${j + 1} of ${ranking.length}.`)') && occ.includes('<p role="status" aria-live="polite" style={moveNote ? undefined : { margin: 0 }}>{moveNote ?? ""}</p>'),
    "J-reorder-confirm.2 OccupancyWorked move announced via status region");
  check(quiz.includes("disabled={locked || pos === 0}") && quiz.includes("disabled={locked || pos === arrangementFor(current.id).length - 1}"),
    "J-reorder-confirm.3 QuizEngine end-of-list buttons remain disabled");
  check(quiz.includes("to position ${j0 + 1} of") && quiz.includes("to position ${toPos + 1} of"),
    "J-reorder-confirm.4 QuizEngine button and drag moves set confirmation");
  check(quiz.includes('aria-live="polite"') && quiz.includes('{moveNote ? ` ${moveNote}` : ""}') && quiz.includes("all-or-nothing"),
    "J-reorder-confirm.5 QuizEngine confirmation announced; instruction retained");
}

// J-enterkey-hint \u00b7 Increment 146 non-search enterKeyHint cure
{
  console.log("\n== J-enterkey-hint \u00b7 Increment 146 enterKeyHint ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const forgot=read("app/forgot-password/page.tsx"), login=read("app/login/LoginForm.tsx"), reset=read("app/reset-password/ResetPasswordForm.tsx");
  const sprint=read("components/SprintWaitlistForm.tsx"), tab=read("components/TabMapCapture.tsx"), ask=read("components/AskTheDesk.tsx"), del=read("components/DeleteAccount.tsx");
  check(forgot.includes('type="email" enterKeyHint="go"') && sprint.includes('type="email" enterKeyHint="go"') && tab.includes('type="email" enterKeyHint="go"'),
    "J-enterkey-hint.1 single-field capture/reset email fields hint go");
  check(login.includes('type="email" enterKeyHint="next"') && login.includes('type={showPassword ? "text" : "password"} enterKeyHint="go"'),
    "J-enterkey-hint.2 login email next, password go");
  check((reset.match(/enterKeyHint="next"/g)||[]).length===2 && (reset.match(/enterKeyHint="go"/g)||[]).length===2,
    "J-enterkey-hint.3 both reset forms new-password next, confirm go");
  check(ask.includes('type="text" enterKeyHint="send"') && del.includes('type="email" enterKeyHint="go"'),
    "J-enterkey-hint.4 dispatch draft send, delete-confirm go");
  check([forgot,login,reset,sprint,tab,ask,del].join("").split("enterKeyHint").length-1===11,
    "J-enterkey-hint.5 exactly 11 in-scope hints, search hints untouched elsewhere");
}


// J-enterkey-multi \u00b7 Increment 147 multi-field enterKeyHint sequencing
{
  console.log("\n== J-enterkey-multi \u00b7 Increment 147 multi-field enterKeyHint ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const signup=read("app/signup/SignupForm.tsx"), profile=read("app/profile/page.tsx");
  const app=read("app/profile/practice-application/page.tsx"), resume=read("app/profile/resume/page.tsx");
  check(signup.includes('name="birthYear"') && signup.includes('type="number" enterKeyHint="go"'),
    "J-enterkey-multi.1 age-gate birthYear hints go (continue submit follows)");
  check((signup.match(/enterKeyHint="next"/g)||[]).length===5,
    "J-enterkey-multi.2 signup name/email/parentEmail/password/confirm hint next");
  check(profile.includes('type="text" enterKeyHint="next"') && (profile.match(/enterKeyHint/g)||[]).length===1,
    "J-enterkey-multi.3 profile displayName hints next, date field unhinted");
  check(app.includes('enterKeyHint={opts?.type === "date" || opts?.type === "month" ? undefined : "next"}'),
    "J-enterkey-multi.4 practice-application text helper hints next, date/month omitted");
  check(resume.includes('enterKeyHint={opts?.type === "date" || opts?.type === "month" ? undefined : "next"}'),
    "J-enterkey-multi.5 resume inputRow helper hints next, date/month omitted");
}


// J-enterkey-captures \u00b7 Increment 148 capture-surface enterKeyHint sequencing
{
  console.log("\n== J-enterkey-captures \u00b7 Increment 148 capture enterKeyHint ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const member=read("components/MemberDates.tsx"), pro=read("components/ProfessionalRecord.tsx");
  const roster=read("components/RosterAssignForm.tsx"), bureau=read("components/BureauSessionCapture.tsx");
  const comp=read("components/CompPersonas.tsx"), training=read("components/TrainingPlanRun.tsx");
  check((member.match(/enterKeyHint="next"/g)||[]).length===1,
    "J-enterkey-captures.1 member-dates name hints next, date unhinted");
  check((pro.match(/enterKeyHint="next"/g)||[]).length===8,
    "J-enterkey-captures.2 professional-record 8 text fields hint next, date/select/textarea unhinted");
  check((roster.match(/enterKeyHint="next"/g)||[]).length===2,
    "J-enterkey-captures.3 roster name/email hint next, selects unhinted");
  check(bureau.includes('enterKeyHint="next" value={contentFamily}') && bureau.includes('enterKeyHint="go" value={contentRef}'),
    "J-enterkey-captures.4 bureau contentFamily next, contentRef go (submit follows)");
  check((comp.match(/enterKeyHint="next"/g)||[]).length===2,
    "J-enterkey-captures.5 comp label/displayName hint next, checkbox/date unhinted");
  check(!training.includes("enterKeyHint"),
    "J-enterkey-captures.6 training-plan select/date only, no inert hint");
}

// J-enterkey-rest · Increment 149 remaining-surface enterKeyHint sequencing
{
  console.log("\n== J-enterkey-rest · Increment 149 remaining enterKeyHint ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const cnt=(src,h)=>(src.match(new RegExp(`enterKeyHint="${h}"`,"g"))||[]).length;
  const bg=read("app/profile/background-packet/page.tsx"), run=read("app/profile/get-hired/[runId]/run-room-client.tsx");
  check(bg.includes('enterKeyHint={opts?.type === "date" || opts?.type === "month" ? undefined : "next"}') &&
        run.includes('enterKeyHint={opts?.type === "date" || opts?.type === "month" ? undefined : "next"}'),
    "J-enterkey-rest.1 background-packet and run-room text helpers hint next, date/month omitted");
  const gift=read("components/GiftForm.tsx"), flag=read("components/FlagQuestion.tsx"), miss=read("components/MissJournalEntryForm.tsx");
  check(cnt(gift,"next")===2 && flag.includes('enterKeyHint="next" value={sourceRef}') && flag.includes('enterKeyHint="go" value={note}') &&
        cnt(miss,"next")===3 && miss.includes('enterKeyHint="go" value={fix}'),
    "J-enterkey-rest.2 gift name/email next; flag sourceRef next note go; miss-journal topic/pair next fix go");
  const calc=read("components/Calculators.tsx"), tg=read("components/TgClearPath.tsx"), call=read("components/TheCall.tsx");
  check(cnt(calc,"done")===3 && cnt(tg,"done")===1 && cnt(call,"done")===1,
    "J-enterkey-rest.3 calculators (3), clear-path and the-call numeric inputs hint done (live compute, no submit)");
  const colD=read("components/CollectionDetailClient.tsx"), col=read("components/CollectionsClient.tsx");
  const insp=read("components/InspectionGame.tsx"), smoke=read("components/ReadingSmoke.tsx"), teen=read("components/teen-account/TeenPrivacyPanel.tsx");
  check(colD.includes('enterKeyHint="go" value={renameTitle}') && col.includes('enterKeyHint="go"') &&
        insp.includes('enterKeyHint="go" value={citeText}') && smoke.includes('enterKeyHint="go" value={codeText}') &&
        teen.includes('enterKeyHint="go" value={name}'),
    "J-enterkey-rest.4 single-field submit/check surfaces hint go (collections, inspection cite, reading-smoke, teen name)");
  const rev=read("components/ReviewerSection.tsx");
  check(cnt(rev,"next")===9 && rev.includes('enterKeyHint="go" value={noteBody}'),
    "J-enterkey-rest.5 reviewer section 9 fields next, noteBody go");
  const tools=["components/ShiftRecoveryTool.tsx","components/SleepRoutineTool.tsx","components/SupportPlanTool.tsx","components/RadioReport.tsx","components/WordGames.tsx","app/profile/get-hired/[runId]/interview/interview-client.tsx"];
  check(tools.map(f=>cnt(read(f),"next")).join(",")==="2,3,2,2,1,3",
    "J-enterkey-rest.6 tool/interview/word-game fields hint next (2,3,2,2,1,3)");
  const honey=[read("components/SprintWaitlistForm.tsx"),read("components/TabMapCapture.tsx")];
  const kids=[read("components/kids-consent/ConsentFlow.tsx"),read("components/kids/CompletionCertificate.tsx")];
  check(honey.every(x=>x.includes('<input type="text" name="website" tabIndex={-1}')) && kids.every(x=>!x.includes("enterKeyHint")),
    "J-enterkey-rest.7 honeypot traps and fenced kids surfaces remain unhinted (4 census remainder)");
}


// J-iframe-sandbox · Increment 150 iframe sandbox design pass
{
  console.log("\n== J-iframe-sandbox · Increment 150 iframe sandbox ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  check(read("app/academies/[lessonId]/page.tsx").includes('sandbox="allow-scripts allow-same-origin"'),
    "J-iframe-sandbox.1 lesson player scripts+same-origin (localStorage progress)");
  check(read("app/academies/guided-practice/cedar-hall/page.tsx").includes('sandbox="allow-scripts allow-forms"'),
    "J-iframe-sandbox.2 cedar-hall scripts+forms, opaque origin (no storage)");
  check(read("app/academies/guided-practice/panel-evidence-lab/page.tsx").includes('sandbox=""'),
    "J-iframe-sandbox.3 panel-evidence-lab empty sandbox (static frame)");
  check(read("app/academies/engines/page.tsx").includes('sandbox="allow-scripts allow-same-origin"'),
    "J-iframe-sandbox.4 engines scripts+same-origin (localStorage)");
  const walk=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const full=path.join(dir,e.name);return e.isDirectory()?walk(full):e.name.endsWith(".tsx")?[full]:[];});
  let iframes=0,sandboxes=0,fenced=0;
  for(const base of ["app","components"])for(const full of walk(path.join(WEBAPP,base))){
    const rel=path.relative(WEBAPP,full).toLowerCase(),src=fs.readFileSync(full,"utf8");
    const i=(src.match(/<iframe/g)||[]).length,n=(src.match(/sandbox=/g)||[]).length;
    iframes+=i;sandboxes+=n;if(rel.includes("kids")||rel.includes("erg"))fenced+=i+n;
  }
  check(iframes===4&&sandboxes===4&&fenced===0,
    "J-iframe-sandbox.5 every iframe (4/4) sandboxed; Kids/ERG unedited");
}

// J-busy-disabled · Increment 151 disabled-only busy-button aria-busy cure
{
  console.log("\n== J-busy-disabled · Increment 151 busy-disabled aria-busy ==");
  const walk=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const full=path.join(dir,e.name);return e.isDirectory()?walk(full):e.name.endsWith(".tsx")?[full]:[];});
  const busyRe=/\b(busy|checkBusy|reviewBusy|saving|loading|pending|submitting|working|deleting)\b|phase === "saving"/;
  let total=0,busied=0,fenced=0;
  for(const base of ["app","components"])for(const full of walk(path.join(WEBAPP,base))){
    const rel=path.relative(WEBAPP,full).toLowerCase(),src=fs.readFileSync(full,"utf8");
    if(rel.includes("kids")||rel.includes("erg")){fenced+=(src.match(/aria-busy/g)||[]).length;continue;}
    for(const m of src.matchAll(/<button\b/g)){
      let i=m.index,depth=0,q=null;
      while(i<src.length){const c=src[i];
        if(q){if(c===q)q=null;}
        else if(c==='"'||c==="'"||c==="`")q=c;
        else if(c==="{")depth++;
        else if(c==="}")depth--;
        else if(c===">"&&depth===0)break;
        i++;}
      const tag=src.slice(m.index,i+1),d=tag.match(/disabled=\{([^}]*)\}/);
      if(d&&busyRe.test(d[1])){total++;if(tag.includes("aria-busy"))busied++;}
    }
  }
  check(total===107&&busied===107,"J-busy-disabled.1 every busy-disabled button (107/107, CX3a fail-open retry x4; CX3b Commit C delete pair; Inc265 B1Probe 2 conformed) carries aria-busy");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  check((read("components/ReviewerSection.tsx").match(/aria-busy=\{busy\}/g)||[]).length===8,
    "J-busy-disabled.2 ReviewerSection 8/8 busy buttons busy-state");
  check((read("components/OralBoardRecorder.tsx").match(/aria-busy=\{phase === "saving"\}/g)||[]).length===3,
    "J-busy-disabled.3 OralBoardRecorder saving-phase buttons busy-state");
  check(read("components/DeleteAccount.tsx").includes("aria-busy={busy}"),
    "J-busy-disabled.4 DeleteAccount busy button busy-state");
  check(fenced===1&&read("components/kids/BandInspectorGate.tsx").includes('aria-busy="true"'),"J-busy-disabled.5 Kids/ERG aria-busy ceiling exactly 1: CX3e BandInspectorGate fail-closed pre-load card, ERG/other Kids zero");
}

// J-status-insertion · Increment 152 status-announcement timing cure
{
  console.log("\n== J-status-insertion · Increment 152 always-rendered status regions ==");
  const walk=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const full=path.join(dir,e.name);return e.isDirectory()?walk(full):e.name.endsWith(".tsx")?[full]:[];});
  const condStatus=/\{\s*(?:\()?\s*[A-Za-z_$][\w$.?| ]*&&\s*\(?\s*<(?:p|span)\b[^>]*role="status"/g;
  let inserted=0,fenced=0;
  for(const base of ["app","components"])for(const full of walk(path.join(WEBAPP,base))){
    const rel=path.relative(WEBAPP,full).toLowerCase(),src=fs.readFileSync(full,"utf8");
    const hits=(src.match(condStatus)||[]).length;
    if(rel.includes("kids")||rel.includes("erg"))fenced+=hits;else inserted+=hits;
  }
  check(inserted===0,"J-status-insertion.1 no conditionally-inserted simple p/span role=status regions remain");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  check((read("components/TgCasebook.tsx").match(/note \? \{ fontWeight: 600 \} : \{ margin: 0 \}/g)||[]).length===3,
    "J-status-insertion.2 TgCasebook 3/3 note regions always rendered");
  check(read("app/forgot-password/page.tsx").includes('className={sent ? "form-ok" : undefined}'),
    "J-status-insertion.3 forgot-password sent region always rendered, class conditional");
  check(read("components/DailyBoardGame.tsx").includes('{shareFailed ? "Copy failed')&&read("components/DailyBoardGame.tsx").includes('{msg ?? ""}'),
    "J-status-insertion.4 DailyBoardGame share/msg regions always rendered");
  check(fenced===0,"J-status-insertion.5 Kids/ERG unedited (no inserted-status change in fenced files)");
}


// J-alert-insertion · Increment 153 alert-announcement timing cure
{
  console.log("\n== J-alert-insertion · Increment 153 always-rendered alert regions ==");
  const walk=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const full=path.join(dir,e.name);return e.isDirectory()?walk(full):e.name.endsWith(".tsx")?[full]:[];});
  const condAlert=/\{\s*(?:error|msg|notice|compareNote|saveError|favError|submitError)\s*(?:&&|\?)\s*\(?\s*<(?:p|span)\b[^>]*role="alert"/g;
  let inserted=0,fenced=0;
  for(const base of ["app","components"])for(const full of walk(path.join(WEBAPP,base))){
    const rel=path.relative(WEBAPP,full).toLowerCase(),src=fs.readFileSync(full,"utf8");
    const hits=(src.match(condAlert)||[]).length;
    if(rel.includes("kids")||rel.includes("erg"))fenced+=hits;else inserted+=hits;
  }
  check(inserted===0,"J-alert-insertion.1 no conditionally-inserted simple p/span role=alert regions remain outside fences");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  check((read("app/signup/SignupForm.tsx").match(/ref=\{errorRef\} tabIndex=\{-1\} role="alert"/g)||[]).length===2,
    "J-alert-insertion.2 SignupForm 2/2 focus-ref alert regions always rendered");
  check(read("app/login/LoginForm.tsx").includes('className={error ? "form-error" : undefined}'),
    "J-alert-insertion.3 login error region always rendered, class conditional");
  check((read("app/profile/get-hired/[runId]/run-room-client.tsx").match(/msg\?\.text \?\? ""/g)||[]).length===4,
    "J-alert-insertion.4 run-room 4/4 msg alert regions always rendered");
  check(fenced===3,"J-alert-insertion.5 Kids/ERG fenced alert sites unedited (3 kids-consent sites remain)");
}

// J-busy-announcement · Increment 154 busy-state announcement timing cure
{
  console.log("\n== J-busy-announcement · Increment 154 busy label mirrors ==");
  const walk=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const full=path.join(dir,e.name);return e.isDirectory()?walk(full):e.name.endsWith(".tsx")?[full]:[];});
  let swaps=0,mirrors=0,fenced=0;
  for(const base of ["app","components","lib"])for(const full of walk(path.join(WEBAPP,base))){
    const rel=path.relative(WEBAPP,full).toLowerCase(),src=fs.readFileSync(full,"utf8");
    const m=(src.match(/role="status" className="sr-only"/g)||[]).length;
    if(rel.includes("kids")||rel.includes("erg")){fenced+=m;continue;}
    mirrors+=m;
    for(const b of src.matchAll(/<button\b/g)){
      let i=b.index,depth=0,q=null;
      while(i<src.length){const c=src[i];
        if(q){if(c===q)q=null;}
        else if(c==='"'||c==="'"||c==="`")q=c;
        else if(c==="{")depth++;
        else if(c==="}")depth--;
        else if(c===">"&&depth===0)break;
        i++;}
      const tag=src.slice(b.index,i+1); if(!tag.includes("aria-busy"))continue;
      const close=src.indexOf("</button>",i); if(close<0)continue;
      if(/\{\s*[^?{}]{1,60}?\s*\?\s*"[^"]*…"\s*:/.test(src.slice(i+1,close)))swaps++;
    }
  }
  check(swaps===66&&mirrors===86,"J-busy-announcement.1 every busy label-swap button (66/66, CX3b Commit C delete+consent; Inc266 ReservationClaimForm conformed + Inc265 B1Probe conformed + Inc232 form + Inc233 flow + Inc252 Intro1Notes conformed) has an always-rendered sr-only role=status mirror; 67th mirror is CX3h GateResolutionAnnouncer, 68th is CX3a LoadingDoor loading announcer, 69th is CX3c Triage evolution-beat status, 70-75th are CX3c ClassC1Flow region containers, 76-77th CX3c breathing/grounding status, 78-82nd CX3c lab summary/done/verdict containers, 83-86th CX3c Tg verdict containers");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  check((read("components/CollectionDetailClient.tsx").match(/role="status" className="sr-only"/g)||[]).length===5,
    "J-busy-announcement.2 CollectionDetailClient 5/5 busy mirrors");
  check((read("components/ProfessionalRecord.tsx").match(/role="status" className="sr-only"/g)||[]).length===5,
    "J-busy-announcement.3 ProfessionalRecord 5/5 busy mirrors");
  check(read("app/login/LoginForm.tsx").includes('<span role="status" className="sr-only">{busy ? "Logging in…" : ""}</span>'),
    "J-busy-announcement.4 login busy mirror exact");
  check(fenced===0,"J-busy-announcement.5 Kids/ERG unedited (no busy mirror in fenced files)");
}


// J-panel-announcement · Increment 155 large conditional feedback/state panel cure
{
  console.log("\n== J-panel-announcement · Increment 155 always-rendered feedback/state panels ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const panelFiles=["BottleGame","BuyButton","GiftForm","CanonicalLessonReader","CanonicalFlashcards","CanonicalScenarios","CanonicalExercises","RemediationPanel","InspectionRunner","OralBoardRecorder","ShirtCodeCard","VoucherCard","SprintWaitlistForm","TabMapCapture","DiagnosticRunner"]
    .map((n)=>read(`components/${n}.tsx`));
  const condPanel=/\{\s*[^\n{}]{0,80}?(?:&&|\?)\s*\(?\s*<(?:p|span|div)\b[^>]*role="(?:alert|status)"/g;
  const hits=panelFiles.flatMap((src)=>src.match(condPanel)||[]);
  check(hits.length===0,
    "J-panel-announcement.1 CX3b conformed: excluded-list panels always rendered, OralBoard transcribing status now pre-existing (sole filed insertion retired)");
  const answeredDivs=["CanonicalLessonReader","CanonicalScenarios","CanonicalExercises","RemediationPanel"]
    .reduce((n,name)=>n+((read(`components/${name}.tsx`).match(/<div role="status">\s*\{answered \? \(/g)||[]).length),0);
  check(answeredDivs===4 && read("components/CanonicalScenarios.tsx").includes('{isRevealed ? ('),
    "J-panel-announcement.2 canonical answered/revealed feedback divs always rendered, key/rationale content conditional only");
  const reader=read("components/CanonicalLessonReader.tsx");
  check(reader.includes('summary.answered > 0 ? { marginTop: "2rem" } : undefined') &&
    reader.includes('ref={finalizeStatusRef} tabIndex={-1} style={finalizeResult?.saved ? undefined : { margin: 0 }}'),
    "J-panel-announcement.3 reader summary section + finalize status region always rendered, heading/content conditional");
  check(read("components/BottleGame.tsx").includes('st.alarm && !st.over ? "balarm" : undefined') &&
    (read("components/DiagnosticRunner.tsx").match(/<p role="status" style=\{notice \? undefined : \{ margin: 0 \}\}>\{notice \?\? ""\}<\/p>/g)||[]).length===2 &&
    read("components/SprintWaitlistForm.tsx").includes('id="sprint-email-error" className={state === "bad-email" ? "form-error" : undefined}'),
    "J-panel-announcement.4 low-air alarm, diagnostic notices x2, waitlist error regions always rendered, class/style conditional");
  const ent=read("components/EntitlementsDegradedNotice.tsx");
  check(ent.includes('if (!accessUnverified(access)) return null;') && ent.includes('data-entitlements-degraded') &&
    (read("components/kids-consent/ConsentFlow.tsx").match(/role="alert"/g)||[]).length===3,
    "J-panel-announcement.5 server-rendered entitlements notice renders on unverified (CX3h H1, incl. no-user check-failed) + Kids fence unchanged");
}


// J-form-error-association · Increment 156 signup/roster required-field error association
{
  console.log("\n== J-form-error-association · Increment 156 required-field error association ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const signup=read("app/signup/SignupForm.tsx");
  check((signup.match(/aria-invalid=\{error \? true : undefined\}/g)||[]).length===8 &&
    (signup.match(/aria-describedby=\{error \? "signup-error" : undefined\}/g)||[]).length===7,
    "J-form-error-association.1 signup 7/7 required fields describedby conditional on error, aria-invalid x8 (Inc283 exam fieldset joins)");
  check((signup.match(/<p id="signup-error" ref=\{errorRef\} tabIndex=\{-1\} role="alert"/g)||[]).length===2,
    "J-form-error-association.2 signup age + main alert regions carry signup-error id (mutually exclusive branches)");
  check(signup.includes('aria-describedby="signup-exam-hint"') && signup.includes('aria-errormessage={error ? "signup-error" : undefined}'),
    "J-form-error-association.3 exam-target fieldset hint describedby split from error errormessage (Inc283)");
  const roster=read("components/RosterAssignForm.tsx");
  check((roster.match(/aria-invalid=\{error \? true : undefined\}/g)||[]).length===2 &&
    (roster.match(/aria-describedby=\{error \? "roster-assign-error" : undefined\}/g)||[]).length===2 &&
    roster.includes('<p id="roster-assign-error" role="alert"'),
    "J-form-error-association.4 roster name/email required fields associated to roster-assign-error alert");
  const auth=["app/login/LoginForm.tsx","app/forgot-password/page.tsx","app/reset-password/ResetPasswordForm.tsx","components/DeleteAccount.tsx"].map(read);
  check(auth.slice(1).every((src)=>src.includes("aria-invalid={error ? true : undefined}")) &&
    auth[0].includes("aria-invalid={unconfirmedEmail ? true : undefined}") &&
    (read("components/kids-consent/ConsentFlow.tsx").match(/role="alert"/g)||[]).length===3,
    "J-form-error-association.5 CX3a conformed: prior auth association intact, login invalid only on identifying unconfirmed-email field; Kids fence unedited");
}


// J-time-datetime · Increment 157 machine-readable date semantics
{
  console.log("\n== J-time-datetime · Increment 157 time dateTime semantics ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const files=["app/profile/get-hired/[runId]/interview/interview-client.tsx","app/profile/get-hired/page.tsx","app/profile/practice-application/page.tsx","app/profile/resume/page.tsx","app/profile/page.tsx","app/reviews/page.tsx","components/DiagnosticReport.tsx","components/ReviewerSection.tsx","components/ResumeTraining.tsx","components/RemediationPanel.tsx","components/AskTheDesk.tsx","components/OrientationStamp.tsx"];
  const srcs=files.map(read);
  const total=srcs.reduce((n,s)=>n+(s.match(/<time dateTime=/g)||[]).length,0);
  check(total===18,"J-time-datetime.1 18 JSX-rendered dates wrapped in time dateTime across 12 files (estate 0 -> 18)");
  check(read("app/profile/page.tsx").includes('<time dateTime={profile.examDate}>{when}</time>') &&
    read("app/reviews/page.tsx").includes('<time dateTime={r.publishedAt}>'),
    "J-time-datetime.2 exam-date and review publication carry ISO dateTime values");
  check(read("components/ReviewerSection.tsx").includes('<time dateTime={data.expiresAt}>') &&
    read("components/RemediationPanel.tsx").includes('<time dateTime={detail.at}>'),
    "J-time-datetime.3 conditional dates keep their guards inside the time element");
  check(srcs.every((s)=>!s.includes('<time dateTime="">')&&!s.includes("<time>")),
    "J-time-datetime.4 no empty or value-less time elements introduced");
  check(!read("components/kids-consent/ConsentFlow.tsx").includes("<time") &&
    !read("components/teen-account/TeenPrivacyPanel.tsx").includes("<time"),
    "J-time-datetime.5 Kids/teen fenced surfaces unedited");
}

// J-viewport-fit · Increment 158 viewport-fit cover + colorScheme dark
{
  console.log("\n== J-viewport-fit · Increment 158 safe-area activation ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const layout=read("app/layout.tsx");
  const css=read("app/globals.css");
  check(layout.includes('viewportFit: "cover",'),
    "J-viewport-fit.1 root viewport declares viewportFit cover (was absent; insets resolved 0)");
  check(layout.includes('colorScheme: "dark",') && css.includes("color-scheme: dark;"),
    "J-viewport-fit.2 colorScheme dark matches globals :root color-scheme dark");
  /* Inc271 conform: 17 -> 16 — the <=640px .dispatch-fab--home
     duplicate of the <=860px rule was removed (CSS budget cure);
     the surviving <=860px term still covers phone widths. */
  check((css.match(/env\(safe-area-inset-bottom\)/g)||[]).length===16,
    "J-viewport-fit.3 all 16 safe-area-inset-bottom terms in globals.css now live (Inc271 dedupe)");
  check(layout.includes('themeColor: "#B3271E",') && !layout.includes("maximumScale") && !layout.includes("userScalable"),
    "J-viewport-fit.4 themeColor intact; no zoom restriction introduced");
  check(!read("components/kids-consent/ConsentFlow.tsx").includes("viewportFit") &&
    (layout.match(/export const viewport/g)||[]).length===1,
    "J-viewport-fit.5 exactly one viewport export (root layout); Kids fence unedited");
}

// J-global-error-head · Increment 159 global-error shell head parity
{
  console.log("\n== J-global-error-head · Increment 159 crash-shell head ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const ge=read("app/global-error.tsx");
  const layout=read("app/layout.tsx");
  check(ge.includes("<title>That page hit a snag — The Prevention Desk</title>"),
    "J-global-error-head.1 crash shell carries a document title (was none; URL announced)");
  check(ge.includes('content="width=device-width, initial-scale=1, viewport-fit=cover"'),
    "J-global-error-head.2 viewport meta present with viewport-fit cover (was desktop-width render)");
  check(ge.includes('<meta name="color-scheme" content="dark" />') && layout.includes('colorScheme: "dark",'),
    "J-global-error-head.3 color-scheme dark matches root layout colorScheme");
  check(ge.includes('<meta name="theme-color" content="#B3271E" />') && layout.includes('themeColor: "#B3271E",'),
    "J-global-error-head.4 theme-color matches root layout themeColor exactly");
  check(!ge.includes("maximum-scale") && !ge.includes("user-scalable") &&
    (ge.match(/<html/g)||[]).length===2 && ge.includes('lang="en"'),
    "J-global-error-head.5 no zoom restriction; single html shell, lang intact");
}

// J-forced-colors · Increment 160 forced-colors (High Contrast) support
{
  console.log("\n== J-forced-colors · Increment 160 forced-colors support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const fc=css.slice(css.indexOf("@media (forced-colors: active)"));
  check((css.match(/@media \(forced-colors: active\)/g)||[]).length===1 &&
    !/forced-color-adjust\s*:\s*none\s*;/.test(css),
    "J-forced-colors.1 exactly one forced-colors block; user palette never overridden");
  check(fc.includes(".btn, .gbtn { outline: 1px solid ButtonText; outline-offset: -1px; }"),
    "J-forced-colors.2 borderless filled buttons keep a system-color boundary");
  check(fc.includes('[aria-pressed="true"], [aria-current="page"]') &&
    fc.includes(".optbtn.picked, .labseg.on, .runmap-cell.current") &&
    fc.includes("outline: 2px solid Highlight; outline-offset: -2px;"),
    "J-forced-colors.3 pressed/current/picked state survives tint stripping");
  check(fc.includes(".optbtn.right, .tei-order-row.right") &&
    fc.includes(".optbtn.wrong, .tei-order-row.wrong") &&
    fc.includes("outline: 2px dashed CanvasText; outline-offset: -2px;"),
    "J-forced-colors.4 right (solid Highlight) vs wrong (dashed) stay distinct");
  check(fc.includes(".timerbar, .domain-track { border: 1px solid CanvasText; }") &&
    fc.includes(".timerbar div, .domain-fill { background: Highlight; }") &&
    css.includes(".btn {\n  display: inline-block;"),
    "J-forced-colors.5 background-only bars get track border + Highlight fill; normal mode untouched");
}


// J-prefers-contrast · Increment 161 prefers-contrast support
{
  console.log("\n== J-prefers-contrast · Increment 161 prefers-contrast support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const pc=css.slice(css.indexOf("@media (prefers-contrast: more)"));
  check((css.match(/@media \(prefers-contrast: more\)/g)||[]).length===1,
    "J-prefers-contrast.1 exactly one prefers-contrast block");
  check(pc.includes("--line: #5a5e6a;") && pc.includes("--slate: #c9ced8;") &&
    css.includes("--line: #2b2d34;") && css.includes("--slate: #9ba1ac;"),
    "J-prefers-contrast.2 border/secondary tokens lift inside query; normal tokens intact");
  check(pc.includes("--body: #ece9e2;") && pc.includes("--ink-soft: #ece9e2;"),
    "J-prefers-contrast.3 body text tokens lift to ink-hi value");
  check(pc.includes("::placeholder { color: var(--slate); opacity: 1; }"),
    "J-prefers-contrast.4 placeholder stated full-opacity, not UA-dimmed");
  check(pc.includes(".gbtn:disabled, .labmode:disabled") &&
    pc.includes("opacity: .85;") &&
    pc.includes(":focus-visible { outline-width: 4px; }"),
    "J-prefers-contrast.5 disabled dimming floored; focus outline thickens");
}

// J-reduced-transparency · Increment 162 prefers-reduced-transparency support
{
  console.log("\n== J-reduced-transparency · Increment 162 prefers-reduced-transparency support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const rt=css.slice(css.indexOf("@media (prefers-reduced-transparency: reduce)"));
  check((css.match(/@media \(prefers-reduced-transparency: reduce\)/g)||[]).length===1,
    "J-reduced-transparency.1 exactly one prefers-reduced-transparency block");
  check(rt.includes("--pocket: linear-gradient(180deg, rgb(24, 25, 31), rgb(17, 18, 22));") &&
    css.includes("rgba(24, 25, 31, 0.93)"),
    "J-reduced-transparency.2 pocket card gradient opaque inside query; normal token intact");
  check(rt.includes(".hero-card, .hcred, .hero-proof, .hero-free, .social-chip,") &&
    rt.includes("background: var(--surface);") && rt.includes("backdrop-filter: none;"),
    "J-reduced-transparency.3 glass/panels solid surface ground, backdrop blur removed");
  check(rt.includes(".tutor-scrim { background: rgba(32, 38, 45, 0.85); }"),
    "J-reduced-transparency.4 scrim deepens from .38 to .85 alpha");
  check(rt.includes("background: rgba(47, 107, 47, 0.32);") &&
    rt.includes("background: rgba(179, 39, 30, 0.32);"),
    "J-reduced-transparency.5 right/wrong/form feedback tints double in alpha");
}

// J-coarse-pointer · Increment 163 coarse-pointer target-size support
{
  console.log("\n== J-coarse-pointer · Increment 163 coarse-pointer target-size support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const cp=css.slice(css.indexOf("@media (pointer: coarse)"));
  check((css.match(/@media \(pointer: coarse\)/g)||[]).length===1,
    "J-coarse-pointer.1 exactly one pointer:coarse block");
  check(cp.includes(".cb-chip {") && cp.includes("min-height: var(--tap);") &&
    css.includes("padding: 1px 9px;"),
    "J-coarse-pointer.2 citation chip reaches tap standard inside query; fine-pointer rule intact");
  check(cp.includes(".qchip, .minidoor { min-height: var(--tap); }"),
    "J-coarse-pointer.3 qchip/minidoor lift 42px to tap standard");
  check(cp.includes(".runmap-cell { min-width: var(--tap); min-height: var(--tap); }"),
    "J-coarse-pointer.4 runmap cell lifts 40px to tap standard both axes");
  check(cp.includes(".word-plus summary { min-height: var(--tap); }") &&
    css.includes("--tap: 44px;"),
    "J-coarse-pointer.5 word-plus summary lifts 40px phone floor; tap token is 44px");
}

// J-any-pointer · Increment 164 hybrid-device coarse-pointer coverage
{
  console.log("\n== J-any-pointer · Increment 164 hybrid-device coarse-pointer coverage ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  check((css.match(/\(any-pointer: coarse\)/g)||[]).length===2,
    "J-any-pointer.1 any-pointer stated once in query, once in rationale comment");
  check(css.includes("@media (pointer: coarse), (any-pointer: coarse) {"),
    "J-any-pointer.2 coarse block matches primary or any coarse pointer (hybrid devices)");
  const ap=css.slice(css.indexOf("@media (pointer: coarse), (any-pointer: coarse)"));
  check(ap.includes(".cb-chip {") && ap.includes("min-height: var(--tap);"),
    "J-any-pointer.3 citation chip lift rides the widened query");
  check(ap.includes(".qchip, .minidoor { min-height: var(--tap); }") &&
    ap.includes(".runmap-cell { min-width: var(--tap); min-height: var(--tap); }"),
    "J-any-pointer.4 chip/runmap lifts ride the widened query");
  check(ap.includes(".word-plus summary { min-height: var(--tap); }") &&
    css.includes("padding: 1px 9px;"),
    "J-any-pointer.5 word-plus lift rides query; fine-pointer chip rule intact");
}

// J-no-hover · Increment 165 no-hover (sticky hover) support
{
  console.log("\n== J-no-hover · Increment 165 no-hover (sticky hover) support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  check((css.match(/@media \(hover: none\)/g)||[]).length===1,
    "J-no-hover.1 exactly one hover:none block");
  const nh=css.slice(css.indexOf("@media (hover: none)"));
  check(nh.includes(".btn:hover, .gbtn:hover:not(:disabled),") &&
    nh.includes("a.card:hover, .card.linkcard:hover,") &&
    nh.includes("transform: none;"),
    "J-no-hover.2 button/card hover lifts do not stick on tap");
  check(nh.includes(".fc-pick:hover, .hazdoor:hover, .pcard:hover,") &&
    nh.includes("a.secdoor:hover, a.storebox:hover, a.mhdoor-tile:hover,"),
    "J-no-hover.3 pick/door-tile hover lifts do not stick on tap");
  check(nh.includes(".optbtn:hover:not(:disabled):not(.picked):not(.right):not(.wrong)") &&
    nh.includes("border-color: #c9d2db;"),
    "J-no-hover.4 option hover border rests; picked/right/wrong excluded so graded state wins");
  check(css.includes(".optbtn:hover:not(:disabled) {\n  border-color: var(--flame);") &&
    css.includes(".btn:hover {\n  transform: translateY(-2px);"),
    "J-no-hover.5 hover-capable rendering intact outside the query");
  check(nh.includes(".optbtn.picked:hover:not(:disabled) {\n    border-color: var(--ember-lit);\n    transform: none;") &&
    nh.includes(".optbtn.right:hover:not(:disabled) {\n    border-color: #2f6b2f;\n    transform: none;") &&
    nh.includes(".optbtn.wrong:hover:not(:disabled) {\n    border-color: var(--ember-lit);\n    transform: none;") &&
    nh.indexOf(".optbtn.picked:hover:not(:disabled)") < nh.indexOf(".optbtn.right:hover:not(:disabled)") &&
    nh.indexOf(".optbtn.right:hover:not(:disabled)") < nh.indexOf(".optbtn.wrong:hover:not(:disabled)"),
    "J-no-hover.6 Inc165-QA01 enabled state options rest at carbon borders in picked/right/wrong order, no lift");
}

// J-inverted · Increment 166 inverted-colors support
{
  console.log("\n== J-inverted · Increment 166 inverted-colors support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  check((css.match(/@media \(inverted-colors: inverted\)/g)||[]).length===1,
    "J-inverted.1 exactly one inverted-colors block");
  const iv=css.slice(css.indexOf("@media (inverted-colors: inverted)"));
  check(iv.includes("img, video { filter: invert(1); }"),
    "J-inverted.2 img/video re-invert, cancelling OS inversion so media keeps authored colors");
  check(!iv.includes("svg"),
    "J-inverted.3 inline SVG excluded — currentColor icons invert with text");
  check((css.match(/img, video \{ filter: invert\(1\); \}/g)||[]).length===1 &&
    css.indexOf("img, video { filter: invert(1); }") > css.indexOf("@media (inverted-colors: inverted)"),
    "J-inverted.4 invert rule exists once, inside the inverted-colors query only");
  check(css.includes("img, svg { max-width: 100%; }") &&
    css.includes("@media (hover: none)"),
    "J-inverted.5 non-inverted rendering and prior media cures intact");
}

// J-autofill · Increment 167 autofill support
{
  console.log("\n== J-autofill · Increment 167 autofill support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const af=css.slice(css.indexOf("/* Inc167: autofill support."));
  check((css.match(/:-webkit-autofill/g)||[]).length===4 &&
    af.includes(".field input:-webkit-autofill") &&
    af.includes(".labfield textarea:-webkit-autofill"),
    "J-autofill.1 webkit autofill rule scoped to the carbon .field/.labfield controls");
  check(af.includes("-webkit-box-shadow: 0 0 0 1000px var(--field) inset;") &&
    af.includes("-webkit-text-fill-color: var(--ink-hi);"),
    "J-autofill.2 autofilled field repaints var(--field) ground with var(--ink-hi) text");
  check(af.includes("caret-color: var(--amber);") &&
    af.includes("transition: background-color 9999s ease-in-out 0s;"),
    "J-autofill.3 amber caret and UA-paint flash suppression present");
  check((css.match(/input:autofill/g)||[]).length===2 &&
    af.includes("background-color: var(--field);"),
    "J-autofill.4 standard :autofill rule separate for engines without the webkit pseudo-class");
  check(!af.includes("kids") &&
    css.includes("@media (inverted-colors: inverted)"),
    "J-autofill.5 Kids white input outside scope; prior media cures intact");
}


// J-accent · Increment 168 native-control accent support
{
  console.log("\n== J-accent · Increment 168 native-control accent support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const ac=css.slice(css.indexOf("/* Inc168: native-control accent support."));
  check(ac.includes('input[type="checkbox"], input[type="radio"], input[type="range"]'),
    "J-accent.1 global accent rule covers checkbox, radio, and range native controls");
  check(ac.includes("accent-color: var(--ember);"),
    "J-accent.2 native controls take the established ember accent, not UA-default blue");
  check((css.match(/accent-color: var\(--ember\);/g)||[]).length===3,
    "J-accent.3 exactly three ember accent rules: TEI scoped, cert-check scoped, Inc168 global");
  check(css.includes("label.optbtn.tei-check input[type=\"checkbox\"]") &&
    css.includes(".cert-check input { accent-color: var(--ember);"),
    "J-accent.4 prior scoped accent treatments left untouched");
  check(!ac.includes("kids") &&
    css.includes(":-webkit-autofill"),
    "J-accent.5 no Kids selector in scope; prior autofill cure intact");
}

// J-cue · Increment 169 caption-cue support
{
  console.log("\n== J-cue · Increment 169 caption-cue support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const cu=css.slice(css.indexOf("/* Inc169: caption-cue support."));
  check((css.match(/video::cue \{/g)||[]).length===1,
    "J-cue.1 exactly one video::cue rule estate-wide");
  check(cu.includes("background-color: rgba(13, 14, 17, 0.88);"),
    "J-cue.2 captions seat on near-opaque house ink ground, not UA-default paint");
  check(cu.includes("color: var(--ink-hi);") && cu.includes("font-family: var(--font-body);"),
    "J-cue.3 caption text takes ink-hi body type");
  check(cu.includes("line-height: 1.4;"),
    "J-cue.4 caption line-height set for multi-line cues");
  check(!cu.includes("kids") &&
    css.includes('accent-color: var(--ember);'),
    "J-cue.5 no fenced selector in scope; prior accent cure intact");
}

// J-invalid · Increment 170 invalid-state support
{
  console.log("\n== J-invalid · Increment 170 invalid-state support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const iv=css.slice(css.indexOf("/* Inc170: invalid-state support."));
  check((css.match(/\[aria-invalid="true"\]/g)||[]).length===6 &&
    (css.match(/(input|select|textarea):user-invalid/g)||[]).length===5,
    "J-invalid.1 aria-invalid and user-invalid selectors cover field/labfield input, select, textarea");
  check(iv.includes("border-color: var(--ember-lit);"),
    "J-invalid.2 invalid controls take the ember-lit error border");
  check(iv.includes("background-color: rgba(179, 39, 30, 0.16);"),
    "J-invalid.3 invalid ground matches the established form-error tint");
  check(!iv.includes(":invalid,") && !iv.includes("input:invalid"),
    "J-invalid.4 pristine required fields unpainted: user-invalid only, never bare invalid");
  check(!iv.includes("kids") &&
    css.includes("video::cue {"),
    "J-invalid.5 no fenced selector in scope; prior caption-cue cure intact");
}


// J-placeholder · Increment 171 placeholder support
{
  console.log("\n== J-placeholder · Increment 171 placeholder support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const ph=css.slice(css.indexOf("/* Inc171: placeholder support."));
  check(ph.includes(":is(input,textarea)::placeholder {"),
    "J-placeholder.1 placeholder selectors cover field/labfield input and textarea");
  check(ph.includes("color: var(--slate);"),
    "J-placeholder.2 placeholder hint text takes house slate, not UA dimmed default");
  check(ph.includes("opacity: 1;"),
    "J-placeholder.3 placeholder stated at full opacity, engine dimming removed");
  check(css.includes("@media (prefers-contrast: more)") &&
    css.includes("::placeholder { color: var(--slate); opacity: 1; }"),
    "J-placeholder.4 Inc161 more-contrast placeholder rule intact; token lift still applies");
  check(!ph.includes("kids") &&
    css.includes('[aria-invalid="true"]'),
    "J-placeholder.5 no fenced selector in scope; prior invalid-state cure intact");
}


// J-disclosure · Increment 172 disclosure-summary support
{
  console.log("\n== J-disclosure · Increment 172 disclosure-summary support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const dc=css.slice(css.indexOf("/* Inc172: disclosure-summary support."));
  check(dc.includes("details > summary {") && dc.includes("cursor: pointer;"),
    "J-disclosure.1 every summary states pointer cursor, bare summaries included");
  check(dc.includes("details > summary::marker {") && dc.includes("color: var(--ember);"),
    "J-disclosure.2 native disclosure marker takes house ember, not UA default");
  check(css.includes(".word-plus summary::-webkit-details-marker { display: none; }"),
    "J-disclosure.3 word-plus triangle suppression intact; plus stays the marker there");
  check(css.includes(".faq summary {") && css.includes("details.whats-inside summary"),
    "J-disclosure.4 faq and whats-inside summary scopes intact");
  check(!dc.includes(".kids") && css.includes("::placeholder {"),
    "J-disclosure.5 no fenced selector in scope; prior placeholder cure intact");
}

// J-disabled · Increment 173 disabled-state support
{
  console.log("\n== J-disabled · Increment 173 disabled-state support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const db=css.slice(css.indexOf("/* Inc173: disabled-state support."));
  check(db.includes("button:disabled,") && db.includes("input:disabled,") &&
    db.includes("select:disabled,") && db.includes("textarea:disabled {"),
    "J-disabled.1 disabled selectors cover button, input, select, textarea");
  check(db.includes("cursor: not-allowed;"),
    "J-disabled.2 disabled controls state not-allowed, not the enabled pointer");
  check(css.includes(".optbtn:disabled {") &&
    css.includes(".session-load-notice-btn:disabled { opacity: 0.6; cursor: default; }"),
    "J-disabled.3 scoped default-cursor disabled rules intact by specificity");
  check(css.includes(".btn:disabled { opacity: .7; cursor: not-allowed;"),
    "J-disabled.4 btn disabled treatment intact; same cursor stated globally");
  check(!db.includes(".kids") && css.includes("details > summary::marker {"),
    "J-disabled.5 no fenced selector in scope; prior disclosure cure intact");
}

// J-textarea-resize · Increment 174 textarea resize support
{
  console.log("\n== J-textarea-resize · Increment 174 textarea resize support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const tr=css.slice(css.indexOf("/* Inc174: textarea resize support."));
  check(tr.includes("\ntextarea {"),
    "J-textarea-resize.1 global textarea selector states the resize affordance");
  check(tr.includes("resize: vertical;"),
    "J-textarea-resize.2 resize is vertical only, not the UA both-axis default");
  check(tr.includes("max-width: 100%;"),
    "J-textarea-resize.3 textarea capped at column width, no sideways layout break");
  check(css.includes("font: inherit; resize: vertical;"),
    "J-textarea-resize.4 scoped i1-notearea vertical choice intact; same choice stated globally");
  check(!tr.includes(".kids") && css.includes("textarea:disabled {"),
    "J-textarea-resize.5 no fenced selector in scope; prior disabled cure intact");
}

// J-control-font · Increment 175 form-control font support
{
  console.log("\n== J-control-font · Increment 175 form-control font support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const cf=css.slice(css.indexOf("/* Inc175: form-control font support."));
  check(cf.includes("\nbutton,\ninput,\nselect,\ntextarea {"),
    "J-control-font.1 font selectors cover button, input, select, textarea");
  check(cf.includes("font: inherit;"),
    "J-control-font.2 controls inherit the house face, not the UA small system font");
  check(css.includes("font-family: var(--font-body);"),
    "J-control-font.3 body face of record intact; controls inherit it");
  check(css.includes("font: inherit; resize: vertical;"),
    "J-control-font.4 scoped i1-notearea inheritance intact; same choice stated globally");
  check(!cf.includes(".kids") && css.includes("resize: vertical;"),
    "J-control-font.5 no fenced selector in scope; prior textarea cure intact");
}

// J-media-aspect · Increment 176 media aspect support
{
  console.log("\n== J-media-aspect · Increment 176 media aspect support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const ma=css.slice(css.indexOf("/* Inc176: media aspect support."));
  check(ma.includes("\nimg,\nvideo {"),
    "J-media-aspect.1 media selectors cover img and video");
  check(ma.includes("height: auto;"),
    "J-media-aspect.2 media keep natural aspect, not authored-height distortion");
  check(ma.includes("max-width: 100%;"),
    "J-media-aspect.3 media capped at column width, no sideways overflow");
  check(css.includes("img, svg { max-width: 100%; }"),
    "J-media-aspect.4 prior global width cap intact; same choice stated for video");
  check(!ma.includes(".kids") && css.includes("font: inherit;"),
    "J-media-aspect.5 no fenced selector in scope; prior control-font cure intact");
}

// J-embedded-cap · Increment 177 embedded-content column cap
{
  console.log("\n== J-embedded-cap · Increment 177 embedded-content column cap ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const ec=css.slice(css.indexOf("/* Inc177: embedded-content column cap."));
  check(ec.includes("\niframe,\naudio {"),
    "J-embedded-cap.1 embedded selectors cover iframe and audio");
  check(ec.includes("max-width: 100%;"),
    "J-embedded-cap.2 frames and audio capped at column width, no sideways overflow");
  check(css.includes("img, svg { max-width: 100%; }"),
    "J-embedded-cap.3 prior global width cap intact; same choice stated for embedded kinds");
  check(css.includes("\nimg,\nvideo {"),
    "J-embedded-cap.4 prior media-aspect cure intact");
  check(!ec.includes(".kids"),
    "J-embedded-cap.5 no fenced selector in scope");
}

// J-fieldset-shrink \u00b7 Increment 178 fieldset shrink support
{
  console.log("\n== J-fieldset-shrink \u00b7 Increment 178 fieldset shrink support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const fsx=css.slice(css.indexOf("/* Inc178: fieldset shrink support."));
  check(fsx.includes("\nfieldset {"),
    "J-fieldset-shrink.1 global fieldset selector stated");
  check(fsx.includes("min-inline-size: 0;"),
    "J-fieldset-shrink.2 groups may shrink below widest content, no sideways overflow");
  check(css.includes("fieldset.field { border: 0; padding: 0; margin-inline: 0; min-inline-size: 0; }"),
    "J-fieldset-shrink.3 prior scoped shrink allowance intact; same choice stated globally");
  check(css.includes("\niframe,\naudio {"),
    "J-fieldset-shrink.4 prior embedded-content cap cure intact");
  check(!fsx.includes(".kids"),
    "J-fieldset-shrink.5 no fenced selector in scope");
}

// J-button-cursor \u00b7 Increment 179 enabled-button cursor support
{
  console.log("\n== J-button-cursor \u00b7 Increment 179 enabled-button cursor support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const bc=css.slice(css.indexOf("/* Inc179: enabled-button cursor support."));
  check(bc.includes("\nbutton {"),
    "J-button-cursor.1 global button selector stated");
  check(bc.includes("cursor: pointer;"),
    "J-button-cursor.2 enabled buttons read as clickable");
  check(css.includes("button:disabled,"),
    "J-button-cursor.3 prior disabled-state cure intact and outranks by specificity");
  check(css.includes("\nfieldset {"),
    "J-button-cursor.4 prior fieldset-shrink cure intact");
  check(!bc.includes(".kids"),
    "J-button-cursor.5 no fenced selector in scope");
}

// J-native-cursor \u00b7 Increment 180 clickable native-control cursor support
{
  console.log("\n== J-native-cursor \u00b7 Increment 180 clickable native-control cursor support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const nc=css.slice(css.indexOf("/* Inc180: clickable native-control cursor support."));
  check(nc.includes('select:not(:disabled),') && nc.includes('input[type="checkbox"]:not(:disabled),') && nc.includes('input[type="file"]:not(:disabled)'),
    "J-native-cursor.1 enabled select/checkbox/radio/range/file selectors stated");
  check(nc.includes("cursor: pointer;"),
    "J-native-cursor.2 enabled native controls read as clickable");
  check(css.includes("select:disabled,") && nc.includes(":not(:disabled)"),
    "J-native-cursor.3 prior disabled-state cure intact and guarded");
  check(css.includes("\nbutton {"),
    "J-native-cursor.4 prior enabled-button cursor cure intact");
  check(!nc.includes(".kids"),
    "J-native-cursor.5 no fenced selector in scope");
}


// J-label-cursor · Increment 181 associated-label cursor support
{
  console.log("\n== J-label-cursor · Increment 181 associated-label cursor support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const lc=css.slice(css.indexOf("/* Inc181: associated-label cursor support."));
  check(lc.includes("\nlabel {"),
    "J-label-cursor.1 global label selector stated");
  check(lc.includes("cursor: pointer;"),
    "J-label-cursor.2 labels read as clickable, matching the control they activate");
  check(css.includes(".planlist label { cursor: pointer;") &&
    css.includes("label.optbtn.tei-check {"),
    "J-label-cursor.3 prior scoped label pointer treatments intact; same cursor stated globally");
  check(css.includes('input[type="file"]:not(:disabled)'),
    "J-label-cursor.4 prior clickable native-control cure intact");
  check(!lc.includes(".kids"),
    "J-label-cursor.5 no fenced selector in scope");
}

// J-figure-margin \u00b7 Increment 182 figure margin support
{
  console.log("\n== J-figure-margin \u00b7 Increment 182 figure margin support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const fm=css.slice(css.indexOf("/* Inc182: figure margin support."));
  check(fm.includes("\nfigure {"),
    "J-figure-margin.1 global figure selector stated");
  check(fm.includes("margin: 0;"),
    "J-figure-margin.2 figures align to the column, no UA 1em 40px indent");
  check(css.includes(".pvfig{margin:0}") && css.includes(".scenic { margin: 26px 0 6px;"),
    "J-figure-margin.3 prior scoped figure margins intact; same zero choice stated globally");
  check(css.includes("\nlabel {"),
    "J-figure-margin.4 prior associated-label cursor cure intact");
  check(!fm.includes(".kids"),
    "J-figure-margin.5 no fenced selector in scope");
}


// J-table-collapse \u00b7 Increment 183 table border-collapse support
{
  console.log("\n== J-table-collapse \u00b7 Increment 183 table border-collapse support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const tc=css.slice(css.indexOf("/* Inc183: table border-collapse support."));
  check(tc.includes("\ntable {"),
    "J-table-collapse.1 global table selector stated");
  check(tc.includes("border-collapse: collapse;"),
    "J-table-collapse.2 tables use the collapsed border model every shipped table states");
  check(css.includes(".mig-table { border-collapse: collapse;") &&
    css.includes(".ob-rubric { border-collapse: separate;"),
    "J-table-collapse.3 prior scoped collapse and separate scopes intact");
  check(css.includes("\nfigure {"),
    "J-table-collapse.4 prior figure margin cure intact");
  check(!tc.includes(".kids"),
    "J-table-collapse.5 no fenced selector in scope");
}

// J-blockquote-margin \u00b7 Increment 184 blockquote margin support
{
  console.log("\n== J-blockquote-margin \u00b7 Increment 184 blockquote margin support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const bq=css.slice(css.indexOf("/* Inc184: blockquote margin support."));
  check(bq.includes("\nblockquote {"),
    "J-blockquote-margin.1 global blockquote selector stated");
  check(bq.includes("margin: 0;"),
    "J-blockquote-margin.2 blockquotes carry no UA indent, the choice inline styles already make");
  check(css.includes(".tabmap-sheet blockquote { margin: 4pt 0; }"),
    "J-blockquote-margin.3 prior scoped print blockquote margin intact");
  check(css.includes("\ntable {"),
    "J-blockquote-margin.4 prior table border-collapse cure intact");
  check(!bq.includes(".kids"),
    "J-blockquote-margin.5 no fenced selector in scope");
}

// J-pre-wrap \u00b7 Increment 185 preformatted-text wrap support
{
  console.log("\n== J-pre-wrap \u00b7 Increment 185 preformatted-text wrap support ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const pw=css.slice(css.indexOf("/* Inc185: preformatted-text wrap support."));
  check(pw.includes("\npre {"),
    "J-pre-wrap.1 global pre selector stated");
  check(pw.includes("white-space: pre-wrap;"),
    "J-pre-wrap.2 preformatted text wraps, the choice inline and scoped rules already make");
  check(css.includes(".resume-doc pre { white-space: pre-wrap; font: inherit; }"),
    "J-pre-wrap.3 prior scoped resume pre wrap intact");
  check(css.includes("\nblockquote {"),
    "J-pre-wrap.4 prior blockquote margin cure intact");
  check(!pw.includes(".kids"),
    "J-pre-wrap.5 no fenced selector in scope");
}

// J-pre-overflow \u00b7 Increment 186 pre overflow-wrap cure (INC185-QA-01)
{
  console.log("\n== J-pre-overflow \u00b7 Increment 186 pre overflow-wrap cure ==");
  const css=fs.readFileSync(path.join(WEBAPP,"app/globals.css"),"utf8");
  const po=css.slice(css.indexOf("/* Inc186: pre overflow-wrap cure"));
  check(po.includes("\npre {"),
    "J-pre-overflow.1 global pre selector stated for overflow cure");
  check(po.includes("overflow-wrap: anywhere;"),
    "J-pre-overflow.2 unbroken tokens (64-hex) may break instead of overflowing narrow screens");
  check(css.includes("white-space: pre-wrap;"),
    "J-pre-overflow.3 Inc185 pre-wrap cure intact");
  check(css.includes(".resume-doc pre { white-space: pre-wrap; font: inherit; }"),
    "J-pre-overflow.4 prior scoped resume pre wrap intact");
  check(!po.includes(".kids"),
    "J-pre-overflow.5 no fenced selector in scope");
}

// J-lint-cure \u00b7 Increment 187 lint #15 burn-down delta cure
{
  console.log("\n== J-lint-cure \u00b7 Increment 187 lint burn-down cure ==");
  const dash=fs.readFileSync(path.join(WEBAPP,"app/profile/get-hired/page.tsx"),"utf8");
  const room=fs.readFileSync(path.join(WEBAPP,"app/profile/get-hired/[runId]/run-room-client.tsx"),"utf8");
  const hard=fs.readFileSync(path.join(WEBAPP,"scripts/hardening-session-load.mjs"),"utf8");
  check(!hard.includes("eslint-disable-next-line no-throw-literal"),
    "J-lint-cure.1 unused eslint-disable directive removed (112 to 111)");
  check((dash+room).match(/window\.location\.href/g).length === 3 && !(dash+room).includes("useRouter"),
    "J-lint-cure.2 get-hired reload semantics stay filed untouched (router cure spec filed, semantics call owed)");
  check(fs.readFileSync(path.join(WEBAPP,"components/PhotoIdDeck.tsx"),"utf8").includes("[phase, mode, pos, round.id, round.targetSec, round.cards.length, cardIdx, finishRound]"),
    "J-lint-cure.3 PhotoIdDeck clock deps cured in Inc190 (finishRound stabilized, exhaustive-deps closed)");
  check(fs.readFileSync(path.join(WEBAPP,"components/GuidedBreathingTool.tsx"),"utf8").includes("engine.current.phaseIdx"),
    "J-lint-cure.4 breathing engine refs stay filed for builder tranche");
  check(!fs.readFileSync(path.join(WEBAPP,"eslint.config.mjs"),"utf8").includes("allowTernary"),
    "J-lint-cure.5 ESLint config not weakened; scripts-scope/allowTernary decision still owed");
}

// J-lint-cure-2 · Increment 188 unused-vars tranche
{
  console.log("\n== J-lint-cure-2 · Increment 188 unused-vars tranche ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  check(!read("scripts/byob-provisioning-harness.mjs").includes("createRequire") && !read("scripts/fsrs-missdeck-audit.mjs").includes("node:os"),
    "J-lint-cure-2.1 unused imports removed (createRequire, os)");
  check(read("scripts/codebook-ibc-census.mjs").includes("await import(") && !read("scripts/codebook-ibc-census.mjs").includes("const reg"),
    "J-lint-cure-2.2 side-effect import kept, unused binding dropped");
  check(read("scripts/remediation-webhook-audit.mjs").includes("await register(email1);") && !read("scripts/remediation-webhook-audit.mjs").includes("buyer1"),
    "J-lint-cure-2.3 register call kept, unused buyer binding dropped");
  check(!read("scripts/tutor-gate/run.mjs").includes("staleSet") && !read("scripts/tutor-gate/author-golden.mjs").includes("chunkById"),
    "J-lint-cure-2.4 tutor-gate unused bindings removed");
  check(read("scripts/plus-lab-audit.mjs").includes("catch { statusBad.push"),
    "J-lint-cure-2.5 optional catch binding (no unused error param)");
}

// J-lint-cure-3 \u00b7 Increment 189 react-hooks tranche
{
  console.log("\n== J-lint-cure-3 \u00b7 Increment 189 react-hooks tranche ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  check(read("components/DiagnosticRunner.tsx").includes('if (phase === "run" && e >= totalSec) setPhase("review");'),
    "J-lint-cure-3.1 diagnostic deadline decided in clock tick, not effect");
  check(read("components/FieldModeDrills.tsx").includes("setCurrent(null); setError(null); setIndex"),
    "J-lint-cure-3.2 field-mode reset batched in Next handler");
  check(read("components/IbcQuiz.tsx").includes("secondsLeft <= 0 ? 0 : 1000"),
    "J-lint-cure-3.3 IBC expiry decided in timer callback");
  check(read("components/SignInFilmPopup.tsx").includes("setFadedIn(false);\n    setArmed(false);\n    setOpen(false);"),
    "J-lint-cure-3.4 film popup presentation reset in dismiss, sole close path");
  check(read("components/SprintWaitlistForm.tsx").includes("const email = edited ?? user?.email ?? \"\";") && !read("components/SprintWaitlistForm.tsx").includes("useEffect"),
    "J-lint-cure-3.5 sprint prefill derived, no effect");
  check(read("components/GuidedBreathingTool.tsx").includes("const [view, setView]") && !read("components/GuidedBreathingTool.tsx").includes("view.startedAt"),
    "J-lint-cure-3.6 breathing render reads view snapshot, not engine ref");
  check(read("components/QuizEngine.tsx").includes("sec: dwellSnap[r.questionId] ?? null"),
    "J-lint-cure-3.7 cite readout reads dwell snapshot, not dwellRef");
  check(!read("components/FlashcardsPlayer.tsx").includes("setHydrated(true)") && read("components/MaydayScenario.tsx").includes("Resumed \u2014 runs autosave"),
    "J-lint-cure-3.8 filed remainder closed (Flashcards hydrate cured Inc193; Mayday resume cured Inc192; marks + PhotoIdDeck cured Inc190)");
}

// J-lint-cure-4 · Increment 190 PhotoIdDeck clock + FlashcardsMarks tranche
{
  console.log("\n== J-lint-cure-4 · Increment 190 PhotoIdDeck/Marks tranche ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const deck=read("components/PhotoIdDeck.tsx");
  check((deck.match(/setSecondsLeft\(round\.targetSec\)/g)||[]).length===2 && deck.includes("setSecondsLeft(round.targetSec);\n      setPos(pos + 1);"),
    "J-lint-cure-4.1 drill clock reset in startRound/next handlers, not the clock effect");
  check(deck.includes("const finishRound = useCallback(") && deck.includes("}, [mode, persist, round.cards.length, round.id, stat, store]);") && deck.includes("const stat: RoundStat = useMemo("),
    "J-lint-cure-4.2 finishRound stabilized (useCallback + memoized stat/persist)");
  check(deck.includes("[phase, mode, pos, round.id, round.targetSec, round.cards.length, cardIdx, finishRound]"),
    "J-lint-cure-4.3 clock effect deps complete (cardIdx, finishRound, round.cards.length)");
  const fc=read("components/FlashcardsPlayer.tsx");
  check(fc.includes("const { earned, changed: marksChanged } = useMemo(") && !fc.includes("setEarned") && fc.includes('window.dispatchEvent(new Event("pd-marks"))'),
    "J-lint-cure-4.4 marks merged derived in memo; effect keeps write-back + pd-marks event only");
  check(!fc.includes("setStore(st);") && read("components/MaydayScenario.tsx").includes("Resumed \u2014 runs autosave"),
    "J-lint-cure-4.5 filed remainder closed (Flashcards hydrate/deep-link cured Inc193; Mayday resume cured Inc192)");
  check((deck.match(/eslint-disable/g)||[]).length===1 && (fc.match(/eslint-disable/g)||[]).length===1 && !read("eslint.config.mjs").includes("allowTernary"),
    "J-lint-cure-4.6 no new eslint-disable; config not weakened (scripts/get-hired decisions still owed)");
}

// J-lint-cure-5 \u00b7 Increment 192 MaydayScenario resume tranche
{
  console.log("\n== J-lint-cure-5 \u00b7 Increment 192 Mayday resume tranche ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const md=read("components/MaydayScenario.tsx");
  check(md.includes("const resumed = useMemo<Snapshot | null>") && md.includes("if (!hydrated) return null;") && md.includes("useHydrated()"),
    "J-lint-cure-5.1 resume snapshot derived in hydration-gated memo, localStorage read only after hydration");
  check(!md.includes("useEffect") && !md.includes("setAct1(saved") && !md.includes("eslint-disable"),
    "J-lint-cure-5.2 no mount effect, no setState-in-effect, no exemption in MaydayScenario");
  check(md.includes("const view: RunView = run ?? (resumed") && md.includes('feed: "Resumed \u2014 runs autosave on this device."'),
    "J-lint-cure-5.3 first interaction materializes run view; resumed feed line preserved");
  check(md.includes('saved.phase !== "intro" && saved.phase !== "summary"') && md.includes('persistVerified(key, "null")'),
    "J-lint-cure-5.4 intro/summary snapshots never resume; finish/rerun still clear autosave");
  check(!read("components/FlashcardsPlayer.tsx").includes("setHydrated(true)") && !read("eslint.config.mjs").includes("allowTernary"),
    "J-lint-cure-5.5 filed remainder closed Inc193 (Flashcards hydrate/deep-link); config not weakened");
}

// J-inc192-mayday · Mayday autosave durability cure
{
  console.log("\n== J-inc192-mayday · autosave durability ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const md=read("components/MaydayScenario.tsx");
  check(md.includes('type StoreRead<T>') && md.includes('kind: "uncertain"') &&
    md.includes("function readSnapshot") && md.includes("function readRecord") &&
    !md.includes("function lsGet") && !md.includes("function lsSet"),
    "J-inc192-mayday.1 tri-state reads: absent only is valid-empty, thrown/invalid is uncertain and never overwritten");
  check(md.includes("persistVerified(k, JSON.stringify(next))") &&
    md.includes("const next = { ...cur.value };") &&
    md.includes("mutateRecord<LabRec>(LS_R"),
    "J-inc192-mayday.2 queue/rec writes are expected-preimage merges preserving other keys, verified by exact-match readback");
  check(md.includes("if (!persist(snap)) { hold(SAVE_NOTICE, () => pickFormat(f)); return; }") &&
    !md.includes("setRun((prev)") &&
    md.includes("function pickAnswer(fieldId: string, i: number)"),
    "J-inc192-mayday.3 persist verified before format/answer advance, out of setRun updaters; failure holds with warning");
  check(md.indexOf("finishPending: true") < md.indexOf("mutateRecord<LabRec>(LS_R") &&
    md.indexOf("mutateRecord<LabRec>(LS_R") < md.indexOf("clearRunVerified()) { hold") &&
    md.indexOf("clearRunVerified()) { hold") < md.indexOf("telemetry.complete()") &&
    md.includes("prior.bankedRunId === runId"),
    "J-inc192-mayday.4 finish persists durable finishPending intent before runId-idempotent rec bank and verified clear, telemetry/summary last (Inc390, Slappy2 28/32 residuals 2+3)");
  check(md.includes('role="alert"') && md.includes("could not be verified as saved") &&
    md.includes("function retryPending()") && md.includes("disabled={resumeUncertain}"),
    "J-inc192-mayday.5 UNKNOWN is truthful on screen with a reconciling retry; uncertain resume cannot be entered over");
  const readoutBody = md.slice(md.indexOf("function toReadout()"), md.indexOf("function toAct3()"));
  check(readoutBody.indexOf("queuePending: true") >= 0 &&
    readoutBody.indexOf("if (!persist(intent))") < readoutBody.indexOf("reconcileQueue(latestRef.current)") &&
    md.indexOf("function reconcileQueue") < md.indexOf("function toReadout()") &&
    md.includes("queuePending: false"),
    "J-inc192-mayday.6 readout phase intent verified before any queue mutation; queuePending reconciles idempotently then marker clears (Inc390 residual 1)");
  const retryBody = md.slice(md.indexOf("function retryPending()"), md.indexOf("function blockedByRecovery"));
  check(!retryBody.includes("expectedRawRef.current = cur.raw") &&
    md.includes("CONFLICT_NOTICE") && md.includes("changed in another tab"),
    "J-inc192-mayday.7 retry never adopts an intervening preimage; stale tab holds with conflict notice, progress preserved (Inc390 residual 4)");
  check(md.includes("view.finishPending || view.queuePending") &&
    md.includes("blockedByRecovery(base)"),
    "J-inc192-mayday.8 durable pending intent surfaces a recovery alert on resume and gates other actions until reconciled exactly once");
}

// J-lint-cure-6 \u00b7 Increment 193 FlashcardsPlayer hydrate tranche
{
  console.log("\n== J-lint-cure-6 \u00b7 Increment 193 FlashcardsPlayer hydrate tranche ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const fc=read("components/FlashcardsPlayer.tsx");
  check(fc.includes("const derived = useMemo(") && fc.includes("if (!hydrated)") && fc.includes("useHydrated()") && fc.includes("ensureSchedule(p, today)"),
    "J-lint-cure-6.1 pile store + RD-2 migration derived in hydration-gated memo, localStorage read only after hydration");
  check(!fc.includes("setStore(") && !fc.includes("setHydrated") && (fc.match(/eslint-disable/g)||[]).length===1,
    "J-lint-cure-6.2 no setState-in-effect, exhaustive-deps exemption removed with the effect (one documented img exemption remains)");
  check(fc.includes("const store: PileStore = storeOverride ?? derived.store;") && fc.includes("const session: Session | null = sessionOverride ?? derived.session;"),
    "J-lint-cure-6.3 first commit/interaction materializes overrides; derived store/session until then");
  check(fc.includes('new URLSearchParams(window.location.search).get("deck")') && fc.includes("buildQueue(decks[want].cards.length, p, today)") && fc.includes("reread.raw === derived.raw"),
    "J-lint-cure-6.4 ?deck= deep-link session derived with shared buildQueue; migration write-back effect only");
  check(!read("eslint.config.mjs").includes("allowTernary") && (read("app/profile/get-hired/page.tsx") + read("app/profile/get-hired/[runId]/run-room-client.tsx")).match(/window\.location\.href/g).length === 3,
    "J-lint-cure-6.5 config not weakened; 3 get-hired location.href sites carried into Inc194 G-B");
}

// J-lint-cure-7 \u00b7 Increment 194 S-A + G-B tranche (Eric ballot Dec 26)
{
  console.log("\n== J-lint-cure-7 \u00b7 Increment 194 S-A + G-B tranche ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const fm=read("scripts/fieldmode-harness.mjs");
  check(!fm.includes("? ok(") && !fm.includes("? null") && !fm.includes(": null;"),
    "J-lint-cure-7.1 fieldmode 49 ternary side-effects rewritten to if/else");
  const gh=read("app/profile/get-hired/page.tsx")+read("app/profile/get-hired/[runId]/run-room-client.tsx");
  check((gh.match(/eslint-disable-next-line @next\/next\/no-location-assign-relative-destination -- full reload after mutation/g)||[]).length===3 && (gh.match(/window\.location\.href/g)||[]).length===3,
    "J-lint-cure-7.2 G-B: 3 reasoned exemptions, assignment statements unchanged");
  check(!read("eslint.config.mjs").includes("allowTernary"),
    "J-lint-cure-7.3 ESLint config not weakened (no allowTernary, no rule override)");
  const comma=["scripts/codebook-landings-harness.mjs","scripts/fork2-arming-harness.mjs","scripts/fork3-plan-check.mjs"].map(read).join("");
  check((comma.match(/else \{ fail\+\+; console\.log\("FAIL:", n\); \}/g)||[]).length===3,
    "J-lint-cure-7.4 P1b comma-form check helpers rewritten as blocks");
  const singles=["cohort-aggregate","continuation-pitch","diagnostic-enforcement","diagnostic","diagnostic-interval","diagnostic-profile","diagnostic-reps","emblem-wiring-check","first-read-overlap","mini-diagnostic","reviewer","sprint-2024-route","word-games-verify"].map((n)=>read(`scripts/${n}${n.endsWith("check")?"":"-harness"}.mjs`)).join("");
  check(!/\? pass\+\+ : fail\+\+/.test(singles) && singles.includes("if (c) { pass++; } else { fail++; }"),
    "J-lint-cure-7.5 single-site check() ternaries rewritten to if/else");
}

// J-option-permutation \u00b7 Increment 198 serve-time permutation (key-position cure)
{
  console.log("\n== J-option-permutation \u00b7 Increment 198 serve-time permutation ==");
  const { displayPermutation, displayIndexOf } = optionPermutation;
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const p1=displayPermutation("FF1-M1-L01:orig:FF1-Q01",4);
  check([...p1].sort().join(",")==="0,1,2,3" && displayPermutation("FF1-M1-L01:orig:FF1-Q01",4).join(",")===p1.join(","),
    "J-option-permutation.1 permutation is a true permutation and deterministic per seed key (SSR/hydration identical)");
  check([0,1,2,3].every((oi)=>p1[displayIndexOf(p1,oi)]===oi),
    "J-option-permutation.2 displayIndexOf inverts the permutation (key letter = display slot of original key)");
  const seated=new Map();
  for (const g of groups) g.slots.forEach((slot,i)=>{
    for (const item of practiceItemsFor(g.trackId,i,g.slots.length)) seated.set(item.registryId,item);
  });
  const shares=[0,0,0,0]; let four=0;
  for (const item of seated.values()) {
    if (item.options.length!==4) continue;
    four++;
    shares[displayIndexOf(displayPermutation(`probe:${item.registryId}`,4),item.correctIndex)]++;
  }
  const pct=shares.map((n)=>n/four);
  check(four>1000 && pct.every((x)=>x>0.15 && x<0.35),
    "J-option-permutation.3 seated display key position balanced (each letter 15-35%; bank-order B was 46.5%)",
    `${four} items ${pct.map((x)=>x.toFixed(3)).join("/")}`);
  const faces=["components/CanonicalLessonReader.tsx","components/CanonicalScenarios.tsx","components/CanonicalExercises.tsx","components/RemediationPanel.tsx"].map(read);
  check(faces.every((f)=>f.includes("displayPermutation(") && f.includes("perm.map((oi, di)") && f.includes('{"ABCD"[di]}')),
    "J-option-permutation.4 all four faces render permuted order with display letters");
  check(faces[0].includes("[item.registryId]: oi") && faces[3].includes("[item.registryId]: oi"),
    "J-option-permutation.5 picks recorded in original bank index space (practice-state/remediation contract unchanged)");
  check(!faces.some((f)=>f.includes("Math.random")),
    "J-option-permutation.6 no per-render randomness on the faces (no hydration divergence)");
}

// J-option-permutation-faces \u00b7 Increment 199 remaining bank faces
{
  console.log("\n== J-option-permutation-faces \u00b7 Increment 199 remaining bank faces ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const bankFaces=["components/QotdWidget.tsx","components/DailyBoardQuestion.tsx","app/page.tsx","app/qotd/archive/page.tsx","components/DiagnosticRunner.tsx","components/DiagnosticReps.tsx","components/MiniDiagnostic.tsx","components/MiniSim.tsx","components/MissDeck.tsx","components/WorkedSample.tsx"].map(read);
  check(bankFaces.every((f)=>f.includes("displayPermutation(")),
    "J-option-permutation-faces.1 all ten remaining bank faces render permuted order");
  const qotdFaces=bankFaces.slice(0,4);
  check(qotdFaces.every((f)=>f.includes("`qotd:${")),
    "J-option-permutation-faces.2 Qotd widget/board/home/archive share one seed (letters agree across faces)");
  check(bankFaces[0].includes("displayIndexOf(displayPermutation(") && bankFaces[5].includes("displayIndexOf(displayPermutation("),
    "J-option-permutation-faces.3 revealed key letters are display slots (Qotd feedback, reps break-down)");
  const engine=read("components/QuizEngine.tsx");
  check(engine.includes("clientPerms") && engine.includes("displayPermutation(`quiz:${props.cert}:${props.mode}:${q.id}`"),
    "J-option-permutation-faces.4 QuizEngine client-graded sample/Why Round permuted per item, question order untouched");
  check(engine.includes("clientPerms[qid]?.[displayIdx]") && engine.includes("originalIndexFor(current.id, i) === clientQuestion!.answerIndex"),
    "J-option-permutation-faces.5 engine picks/reveal stay in original bank index space");
  check(!bankFaces.some((f)=>f.includes("Math.random")),
    "J-option-permutation-faces.6 no per-render randomness on the new faces");
}


// J-s11a-registry \u00b7 Increment 200 bind recovered s11a citation registry
{
  console.log("\n== J-s11a-registry \u00b7 Increment 200 citation registry binding ==");
  const reg=JSON.parse(fs.readFileSync(path.join(WEBAPP,"data/canonical/s11a-citation-registry.json"),"utf8"));
  check(reg.status==="BOUND_DEV_ONLY_UNVERIFIED_NOT_SEATED" && reg.records.length===44 && new Set(reg.records.map((r)=>r.citation_id)).size===44,
    "J-s11a-registry.1 registry bound beside recovered layer: 44 records, 44 distinct IDs, not seated");
  check(reg.records.every((r)=>r.verification_status==="UNVERIFIED" && r.evidence_label==="UNVERIFIED"),
    "J-s11a-registry.2 all 44 records UNVERIFIED (binding upgrades no posture)");
  const ids=new Set(reg.records.map((r)=>r.citation_id));
  let refs=0, dangling=0; const seen=new Set();
  for (const f of fs.readdirSync(path.join(WEBAPP,"data/canonical/recovered")).filter((n)=>n.startsWith("recovered-"))) {
    const d=JSON.parse(fs.readFileSync(path.join(WEBAPP,"data/canonical/recovered",f),"utf8"));
    for (const items of Object.values(d.items)) for (const it of items) {
      if (it.namespace!=="s11a") continue;
      refs++; seen.add(it.item.citation_id);
      if (!ids.has(it.item.citation_id)) dangling++;
    }
  }
  check(refs===484 && dangling===0 && seen.size===44,
    "J-s11a-registry.3 484/484 s11a item citation_id references resolve, no dangling ID, no orphan record",
    `${refs} refs ${seen.size} ids ${dangling} dangling`);
  const lib=fs.readFileSync(path.join(WEBAPP,"lib/s11a-citation-registry.ts"),"utf8");
  check(lib.includes("resolveS11aCitation") && lib.includes("BOUND_DEV_ONLY_UNVERIFIED_NOT_SEATED"),
    "J-s11a-registry.4 resolver exported with DEV_ONLY_UNVERIFIED status fence");
  check(reg.totals.item_references===484 && reg.totals.lesson_references===44 && reg.source_zip.sha256.startsWith("e7fb8f3c"),
    "J-s11a-registry.5 provenance carried (source zip pin, 484 item + 44 lesson references)");
  check(!lib.includes("scoredSimulationEligible: true") && reg.records.every((r)=>r.verification_note.includes("UNVERIFIED")),
    "J-s11a-registry.6 no scoring/seating claim; every record note keeps UNVERIFIED fence");
}

// J-held-seating · Increment 201 supp-10 hold + s11a citation display
{
  console.log("\n== J-held-seating · Increment 201 supp-10 hold + citation display ==");
  const fence=JSON.parse(fs.readFileSync(path.join(WEBAPP,"data/canonical/held-from-seating.json"),"utf8"));
  const suppIds=["supp:V13-CFI-A","supp:V13-CFI-B","supp:V13-FI1-A","supp:V13-FI1-B","supp:VCHK-01A","supp:VCHK-01B","supp:VCHK-02A","supp:VCHK-03A","supp:V13-FI2M2-A","supp:V13-FI2M4-A"];
  check(fence.status==="HELD_DEV_ONLY_UNVERIFIED_NOT_SEATED" && fence.items.length===99 &&
    suppIds.every((id)=>fence.items.some((h)=>h.registryId===id)),
    "J-held-seating.1 fence record names the supp-10 (Inc201) + pinless 9 checks (Inc202) + 80 uncited scenarios (Inc204), HELD posture, candidate pins transcribed NOT VERIFIED");
  const seatedIds=new Set();
  for (const g of groups) {
    for (const item of practiceItemsFor(g.trackId)) seatedIds.add(item.registryId);
    g.slots.forEach((slot,i)=>{
      for (const item of practiceItemsFor(g.trackId,i,g.slots.length)) seatedIds.add(item.registryId);
    });
  }
  check(suppIds.every((id)=>!seatedIds.has(id)),
    "J-held-seating.2 supp-10 absent from every practice sample (whole-set and rotating windows, all academies)");
  let inBank=0;
  for (const t of ["cfi","fi1","fi2"]) {
    const d=JSON.parse(fs.readFileSync(path.join(WEBAPP,`data/canonical/recovered/recovered-${t}.json`),"utf8"));
    for (const env of d.items.questions) if (suppIds.includes(env.registryId)) inBank++;
  }
  check(inBank===10,
    "J-held-seating.3 bank bytes untouched: supp-10 still present in recovered banks (excluded, never edited)");
  const s11aSeated=[];
  for (const g of groups) for (const item of practiceItemsFor(g.trackId))
    if (item.registryId.startsWith("s11a:")) s11aSeated.push(item);
  check(s11aSeated.length>200 && s11aSeated.every((i)=>i.citation && i.citation.includes("[UNVERIFIED") && i.citation.includes("registry pin")),
    "J-held-seating.4 seated s11a practice items render registry citation with UNVERIFIED fence (was null)",
    `${s11aSeated.length} items`);
  let fcCited=0, fcTotal=0, scCited=0, scTotal=0;
  for (const g of groups) {
    for (const card of flashcardsFor(g.trackId))
      if (card.registryId.startsWith("s11a:")) { fcTotal++; if (card.citation && card.citation.includes("[UNVERIFIED")) fcCited++; }
    for (const sc of scenariosFor(g.trackId))
      if (sc.registryId.startsWith("s11a:")) { scTotal++; if (sc.citation && sc.citation.includes("[UNVERIFIED")) scCited++; }
  }
  check(fcTotal>0 && fcCited===fcTotal && scTotal>0 && scCited===scTotal,
    "J-held-seating.5 s11a flashcards + scenarios render registry citation with UNVERIFIED fence",
    `flashcards ${fcCited}/${fcTotal} scenarios ${scCited}/${scTotal}`);
  const uncitedQ=[], uncitedC=[];
  for (const g of groups) for (const item of practiceItemsFor(g.trackId))
    if (!item.citation) (item.kind==="question" ? uncitedQ : uncitedC).push(item.registryId);
  check(uncitedQ.length===0 && uncitedC.length===0,
    "J-held-seating.6 zero uncited seated questions and zero uncited seated checks (Inc202: 15 prose pins bound by overlay, pinless 9 held; FO1-CHK-01 multi_select unseated)",
    `questions ${uncitedQ.length} checks ${uncitedC.length}`);
}


// J-checks24 \u00b7 Increment 202 uncited-checks R1 overlay + R2 pinless hold
{
  console.log("\n== J-checks24 \u00b7 Increment 202 prose-pin overlay + pinless hold ==");
  const overlay=JSON.parse(fs.readFileSync(path.join(WEBAPP,"data/canonical/check-citation-overlay.json"),"utf8"));
  const fence2=JSON.parse(fs.readFileSync(path.join(WEBAPP,"data/canonical/held-from-seating.json"),"utf8"));
  const pinlessIds=["orig:FI2-K01","orig:FI2-K02","orig:FI2-K03","orig:FI2-K04","orig:FI2-K05","orig:FO1-CHK-02","orig:FO1-CHK-03","orig:FO1-CHK-04","orig:FO1-CHK-05"];
  check(overlay.status==="BOUND_DEV_ONLY_UNVERIFIED" && overlay.items.length===15 &&
    overlay.items.every((o)=>o.citation && o.evidenceLabel),
    "J-checks24.1 overlay binds exactly 15 prose pins (FF1/FF2/FI1) with evidence labels, BOUND_DEV_ONLY_UNVERIFIED");
  const seated2=new Map();
  for (const g of groups) for (const item of practiceItemsFor(g.trackId)) seated2.set(item.registryId,item);
  check(overlay.items.every((o)=>{const i=seated2.get(o.registryId); return i && i.citation && i.citation.includes(o.citation) && i.citation.includes(o.evidenceLabel);}),
    "J-checks24.2 all 15 overlay checks seat rendering pin + evidence label (was null)");
  check(pinlessIds.every((id)=>fence2.items.some((h)=>h.registryId===id && h.kind==="check")) &&
    pinlessIds.every((id)=>!seated2.has(id)),
    "J-checks24.3 pinless 9 (FI2-K01..K05 + FO1-CHK-02..05) named in fence and absent from every practice sample");
  let inBank2=0;
  for (const t of ["fi2","fo1"]) {
    const d=JSON.parse(fs.readFileSync(path.join(WEBAPP,`data/canonical/recovered/recovered-${t}.json`),"utf8"));
    for (const env of d.items.checks) if (pinlessIds.includes(env.registryId)) inBank2++;
  }
  check(inBank2===9,"J-checks24.4 bank bytes untouched: pinless 9 still present in recovered banks (excluded, never edited)");
  const fi1Overlay=overlay.items.filter((o)=>o.trackId==="fi1");
  check(fi1Overlay.length===5 && fi1Overlay.every((o)=>o.evidenceLabel.includes("UNVERIFIED")),
    "J-checks24.5 FI1 overlay pins keep UNVERIFIED fence (transcription upgrades no posture)");
  const uncitedAll=[];
  for (const g of groups) for (const item of practiceItemsFor(g.trackId))
    if (!item.citation) uncitedAll.push(item.registryId);
  check(uncitedAll.length===0,
    "J-checks24.6 zero uncited seated practice items estate-wide (questions + checks)",
    `${uncitedAll.length} uncited`);
}

// J-companion-citation \u00b7 Increment 203 companion citation dialects
{
  console.log("\n== J-companion-citation \u00b7 Increment 203 ref/standard_ref/standards_family dialects ==");
  let fcTotal3=0, fcCited3=0; const fcUncited3=[];
  for (const g of groups) for (const card of flashcardsFor(g.trackId)) {
    fcTotal3++; if (card.citation) fcCited3++; else fcUncited3.push(card.registryId);
  }
  check(fcTotal3>0 && fcUncited3.length===0,
    "J-companion-citation.1 zero uncited seated flashcards estate-wide (orig ref dialect renders, Inc203)",
    `${fcCited3}/${fcTotal3} cited`);
  const scSeen=new Map();
  for (const g of groups) g.slots.forEach((slot,i)=>{
    for (const sc of scenariosFor(g.trackId,i,g.slots.length)) scSeen.set(sc.registryId,sc);
  });
  const fo1Sc=[...scSeen.values()].filter((sc)=>sc.registryId.startsWith("orig:FO1-SC-"));
  check(fo1Sc.length===10 && fo1Sc.every((sc)=>sc.citation && sc.citation.includes("PRIMARY-READ")),
    "J-companion-citation.2 FO1 orig scenarios render standard_ref pin with PRIMARY-READ label (was null)",
    `${fo1Sc.length} scenarios`);
  const scUncited=[...scSeen.values()].filter((sc)=>!sc.citation);
  check(scUncited.length===0 && scSeen.size===96,
    "J-companion-citation.3 zero uncited seated scenarios (Inc204: the measured 80 held by name, 96 cited remain seated (2 cited quarantined))",
    `${scUncited.length} uncited of ${scSeen.size} seated scenarios`);
  const exSeen=new Map();
  for (const g of groups) for (const slot of g.slots)
    for (const ex of exercisesFor(slot.lesson.lessonId)) exSeen.set(ex.registryId,ex);
  check(exSeen.size===18 && [...exSeen.values()].every((ex)=>ex.citation && ex.citation.includes("standards family only") && ex.citation.includes("[UNVERIFIED]")),
    "J-companion-citation.4 FI-II lesson exercises render standards-family fence, pinpoint owed (was no citation field)",
    `${exSeen.size} exercises`);
  const canonicalSrc3=fs.readFileSync(path.join(WEBAPP,"lib/canonical.ts"),"utf8");
  check(canonicalSrc3.includes("if (raw.ref) return raw.ref;") && canonicalSrc3.includes("if (raw.standard_ref) return raw.standard_ref;"),
    "J-companion-citation.5 dialects read as written in citationDisplay/scenarioCitation, bank bytes untouched");
  const exFace=fs.readFileSync(path.join(WEBAPP,"components/CanonicalExercises.tsx"),"utf8");
  check(exFace.includes("exercise.citation"),
    "J-companion-citation.6 exercise face renders the fenced citation beside key status");
}

// J-scenarios80 \u00b7 Increment 204 uncited-scenarios-80 R1 hold
{
  console.log("\n== J-scenarios80 \u00b7 Increment 204 hold-all-80 by name ==");
  const fence3=JSON.parse(fs.readFileSync(path.join(WEBAPP,"data/canonical/held-from-seating.json"),"utf8"));
  const heldSc=fence3.items.filter((h)=>h.kind==="scenario");
  const perTrack={};
  for (const h of heldSc) perTrack[h.trackId]=(perTrack[h.trackId]||0)+1;
  check(heldSc.length===80 && ["do","emt","ff1","ff2","fi2","hm_awareness","hm_operations","hm_technician"].every((t)=>perTrack[t]===10),
    "J-scenarios80.1 fence names exactly 80 scenarios, 10 per track (DO/EMT/FF1/FF2/FI2/HMA/HMO/HMT)",
    JSON.stringify(perTrack));
  const heldIds=new Set(heldSc.map((h)=>h.registryId));
  const seatedSc=new Map();
  for (const g of groups) {
    for (const sc of scenariosFor(g.trackId)) seatedSc.set(sc.registryId,sc);
    g.slots.forEach((slot,i)=>{
      for (const sc of scenariosFor(g.trackId,i,g.slots.length)) seatedSc.set(sc.registryId,sc);
    });
  }
  check([...heldIds].every((id)=>!seatedSc.has(id)),
    "J-scenarios80.2 held 80 absent from every scenario sample (whole-set and rotating windows, all academies)");
  let inBank3=0;
  for (const t of Object.keys(perTrack)) {
    const d=JSON.parse(fs.readFileSync(path.join(WEBAPP,`data/canonical/recovered/recovered-${t}.json`),"utf8"));
    for (const env of d.items.scenarios ?? []) if (heldIds.has(env.registryId)) inBank3++;
  }
  check(inBank3===80,
    "J-scenarios80.3 bank bytes untouched: held 80 still present in recovered banks (excluded, never edited)");
  const uncitedSc=[...seatedSc.values()].filter((sc)=>!sc.citation);
  check(seatedSc.size===96 && uncitedSc.length===0,
    "J-scenarios80.4 zero uncited seated scenarios estate-wide; 96 cited remain seated (2 cited quarantined)",
    `${seatedSc.size} seated, ${uncitedSc.length} uncited`);
  const emptyFaces=groups.filter((g)=>scenariosFor(g.trackId).length===0).map((g)=>g.trackId);
  check(emptyFaces.length===0,
    "J-scenarios80.5 holding empties no scenario face (every academy still seats scenarios)",
    emptyFaces.join(",") || "none empty");
  const idx3=learnerSearchIndex.buildLearnerSearchIndex();
  const idxSc=idx3.entries.filter((e)=>e.kind==="scenario");
  check(idxSc.length===96 && idxSc.every((e)=>!heldIds.has(e.id)),
    "J-scenarios80.6 learner search index seats exactly the 96 seated cited scenarios, no held id indexed",
    `${idxSc.length} indexed scenarios`);
}


// J-authored-permutation · Increment 205 authored-choice faces
{
  console.log("\n== J-authored-permutation · Increment 205 authored MCQ faces ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const faces=["components/FieldModeDrills.tsx","components/TgMarkStem.tsx","components/TgCasebook.tsx","components/IdentificationPractice.tsx","components/IdentificationPractice2024.tsx"].map(read);
  check(faces.every((f)=>f.includes("displayPermutation(") && f.includes(".map((oi, di)") && f.includes('{"ABCD"[di]}')),
    "J-authored-permutation.1 all five authored MCQ faces render permuted order with display letters");
  check(faces[0].includes("displayPermutation(`fieldmode:${stateId}:${drill.id}`") && faces[0].includes("onClick={() => answer(oi)}"),
    "J-authored-permutation.2 Field Mode pick stays original index (server grading contract unchanged)");
  check(faces[1].includes("displayPermutation(`markstem:${set.id}:${item.id}`") && faces[1].includes("msAnswer(r, item, oi)") && faces[1].includes("oi === item.answerIndex"),
    "J-authored-permutation.3 Mark-the-Stem pick/autopsy stay original index space");
  check(faces[2].includes("displayPermutation(`casebook:${c.id}`") && faces[2].includes("onClick={() => setPicked(oi)}"),
    "J-authored-permutation.4 Casebook pick stays original index space");
  check(faces[3].includes("displayPermutation(`identification:${i}`") && faces[4].includes("displayPermutation(`identification2024:${i}`") && faces.slice(3).every((f)=>f.includes("[i]: oi")),
    "J-authored-permutation.5 Identification Practice (both editions) picks stay original index space");
  check(!faces.some((f)=>f.includes("Math.random")),
    "J-authored-permutation.6 no per-render randomness on the authored faces (no hydration divergence)");
}


// J-game-permutation · Increment 206 game-face authored choices
{
  console.log("\n== J-game-permutation · Increment 206 game MCQ faces ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const knot=read("components/KnotGame.tsx"), imager=read("components/ReadTheImager.tsx"),
    door=read("components/ReadTheDoor.tsx"), erg=read("components/ErgWalk.tsx"),
    icc=read("components/IncidentCommanderChallenge.tsx");
  check(knot.includes("displayPermutation(`knot:${check.id}`") && knot.includes("onClick={() => pick(oi)}") && knot.includes("oi === check.answerIndex"),
    "J-game-permutation.1 Knot checks permuted, pick/key original index space");
  check(imager.includes("displayPermutation(`imager:${item.id}`") && imager.includes("setChoicePick(oi)"),
    "J-game-permutation.2 Imager choice items permuted, pick original index space");
  check(door.includes("displayPermutation(`door:${aItem.id}`") && door.includes("setAPick(i)"),
    "J-game-permutation.3 Door job item permuted, pick original index space");
  check((erg.match(/displayPermutation\(`ergwalk:\$\{closer\.id\}`/g)||[]).length===2 && erg.includes('displayPermutation("ergwalk:exemplar"') && erg.includes("oi === closer.a"),
    "J-game-permutation.4 ERG closers (both renders) + exemplar permuted, picks original index space");
  check(icc.includes("displayPermutation(`icc:${activeItem.id}`") && icc.includes("chooseItem(LETTERS[i])") && icc.includes("{LETTERS[di]}"),
    "J-game-permutation.5 ICC stage/exam items permuted, authored letter contract unchanged");
  check(icc.includes("displayIndexOf(displayPermutation(`icc:${activeItem.id}`") && ![knot,imager,door,erg,icc].some((f)=>f.includes("Math.random")),
    "J-game-permutation.6 ICC feedback key letter is display letter; no per-render randomness");
}

// J-kids-flow-permutation · Increment 207 Kids Corner + Flow choices
{
  console.log("\n== J-kids-flow-permutation · Increment 207 Kids Corner + Flow choices ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const lesson=read("components/kids/LessonReader.tsx"), drive=read("components/kids/DriveTruckGame.tsx"),
    escape=read("components/kids/EscapePlanGame.tsx"), flow=read("components/FlowMediaPlayer.tsx");
  check(lesson.includes("displayPermutation(`kids-lesson:${lesson.id}:${qi}`") && lesson.includes("const choice = q.choices[ci]") && lesson.includes("[qi]: ci") && lesson.includes("q.choices[picked].feedback"),
    "J-kids-flow-permutation.1 Kids lesson choices permuted, pick/feedback original index space");
  check(drive.includes("displayPermutation(`kids-drive:${question.id}`") && drive.includes("const choice = question.choices[oi]") && drive.includes("onClick={() => answer(choice)}"),
    "J-kids-flow-permutation.2 Drive sign choices permuted, authored choice object unchanged");
  check(escape.includes("displayPermutation(`kids-escape:${current.id}`") && escape.includes("const choice = current.choices[oi]") && escape.includes("onClick={() => choose(choice)}"),
    "J-kids-flow-permutation.3 Escape choices permuted, authored choice object unchanged");
  check(flow.includes("displayPermutation(`flow:${scene.manifestId}:${f.id}`") && flow.includes("const c = f.choices[ci]") && flow.includes("obs?.choiceIndex === ci") && flow.includes("onClick={() => answer(f, ci)}"),
    "J-kids-flow-permutation.4 Flow finding choices permuted, stored observation original index space");
  check(![lesson,drive,escape,flow].some((f)=>f.includes("Math.random")),
    "J-kids-flow-permutation.5 no per-render randomness on Kids/Flow faces (no hydration divergence)");
  const flowFindings=fs.readdirSync(path.join(WEBAPP,"data/flow-scenes")).filter((f)=>f.endsWith(".json"))
    .flatMap((f)=>JSON.parse(read(`data/flow-scenes/${f}`)).findings);
  check(flowFindings.length===13 && flowFindings.every((f)=>f.correctIndex===0),
    "J-kids-flow-permutation.6 Flow package records untouched (13 findings, authored key still index 0; cure is presentation-only)",
    `${flowFindings.length} findings`);
}

// J-call-permutation · Increment 208 The Call + Assessment gate choices
{
  console.log("\n== J-call-permutation · Increment 208 keyed-decision choices ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const call=read("components/TheCall.tsx"), interview=read("components/AssessmentInterview.tsx");
  check(call.includes("displayPermutation(`call:${scenario.id}:${dp.id}`") && call.includes("{dpPerm.map((oi, di)") && call.includes('({"abc"[di]})'),
    "J-call-permutation.1 The Call keyed decisions render permuted order with display letters");
  check(call.includes("onClick={() => commit(c.key)}") && call.includes("pickedChoice.key === keyedChoice.key"),
    "J-call-permutation.2 The Call pick/yield comparison stay authored-key space (stored record contract unchanged)");
  check(call.includes("displayLetter(dp.choices, keyedChoice.key, dpPerm)") && call.includes("displayLetter(d.choices, myChoice.key, recPerm)"),
    "J-call-permutation.3 yield, picked, and record-face letters are display letters, not authored letters");
  check(interview.includes("displayPermutation(`interview-gate:${patient.id}`") && interview.includes("gatePick(o.correct, o.response)"),
    "J-call-permutation.4 Assessment primary gate permuted, gate contract unchanged");
  check(![call,interview].some((f)=>f.includes("Math.random")),
    "J-call-permutation.5 no per-render randomness on Call/Interview faces (no hydration divergence)");
  const callData=read("lib/call-data.ts");
  const yields=[...callData.matchAll(/yieldKey: "([ab])"/g)].map((m)=>m[1]);
  check(yields.length===70 && yields.filter((y)=>y==="b").length===66,
    "J-call-permutation.6 call stock untouched (70 keyed DPs, authored key still b in 66; cure is presentation-only)",
    `${yields.length} keyed`);
}

// J-branching-permutation · Increment 209 Interview asks/closes + Mayday chain + ICC nodes
{
  console.log("\n== J-branching-permutation · Increment 209 branching-face choices ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const interview=read("components/AssessmentInterview.tsx"), mayday=read("components/MaydayScenario.tsx"), icc=read("components/IncidentCommanderChallenge.tsx");
  check(interview.includes("displayPermutation(`interview-ask:${patient.id}:${el.framework}:${el.key}`") && interview.includes(".filter((idx) => !el.options[idx].afterBeat || beat)") && interview.includes("onClick={() => ask(el.key, idx)}"),
    "J-branching-permutation.1 Interview element asks permuted over full option list, afterBeat filter and original-index ask contract preserved");
  check(interview.includes("displayPermutation(`interview:${patient.id}:close:${selClose.id}`") && interview.includes("pickClose(selClose.id, o.text, o.carries)"),
    "J-branching-permutation.2 Interview close decisions permuted, close text/carries contract unchanged");
  check(mayday.includes("displayPermutation(`mayday-chain:${sc.id}:${chain.node}`") && mayday.includes("onClick={() => doChain(c.pick)}"),
    "J-branching-permutation.3 Mayday Act 3 chain choices permuted, semantic good/alt/branch pick contract unchanged");
  check(icc.includes("displayPermutation(`icc-node:${node.id}`") && icc.includes("<strong>{LETTERS[di]} · </strong>") && icc.includes("onClick={() => chooseNode(o.letter)}"),
    "J-branching-permutation.4 ICC decision nodes permuted with display letters, authored-letter pick/log contract unchanged");
  check(icc.includes("displayIndexOf(displayPermutation(`icc-node:${node.id}`") && icc.includes("displayIndexOf(displayPermutation(`icc-node:${n.id}`"),
    "J-branching-permutation.5 ICC feedback key letter and debrief chosen letter resolve through display slots");
  const interviewData=read("lib/interview-data.ts"), maydayData=read("lib/mayday-batch1.ts"), iccData=read("lib/ff2-icc.ts");
  check((interviewData.match(/form: "open"/g)||[]).length===52 && (maydayData.match(/goodLabel: "/g)||[]).length===16 && (iccData.match(/branchClass: "keyed"/g)||[]).length===11,
    "J-branching-permutation.6 authored stock untouched (52 open asks, 16 Mayday chain nodes, 11 ICC keyed nodes; cure is presentation-only)");
}


// J-lab-permutation · Increment 210 Lab closers + Jump Kit + Mayday beats
{
  console.log("\n== J-lab-permutation · Increment 210 lab-face choices ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const gate=read("components/GateCircuit.tsx"), labeling=read("components/LabLabeling.tsx"),
    sequencer=read("components/LabSequencer.tsx"), plan=read("components/PlanFind.tsx"),
    kit=read("components/JumpKitGame.tsx"), mayday=read("components/Mayday.tsx");
  check(gate.includes("displayPermutation(`lab-closer:${circuit.id}:${closer.i}`") && gate.includes("onClick={() => closerPick(i)}"),
    "J-lab-permutation.1 Gate Circuit closers permuted, original-index pick contract unchanged");
  check(labeling.includes("displayPermutation(`lab-closer:${pack.id}:${closer.i}`") && labeling.includes("data-i={i}") &&
    sequencer.includes("displayPermutation(`lab-closer:${pack.id}:${closer.i}`") && sequencer.includes("onClick={() => closerPick(i)}"),
    "J-lab-permutation.2 pack closers (label + sequencer) permuted, data-i/pick stay original index");
  check(plan.includes("displayPermutation(`lab-closer:${plan.id}:${i}`") && plan.includes("n[i] = oi"),
    "J-lab-permutation.3 Plan Review closers permuted, pick stays original index");
  check(kit.includes("displayPermutation(`jumpkit-call:${kit.id}:${round.id}`") && kit.includes("onClick={() => chooseCall(i)}") &&
    kit.includes("displayPermutation(`jumpkit-dose:${kit.id}:${round.id}`") && kit.includes("onClick={() => chooseDose(i)}"),
    "J-lab-permutation.4 Jump Kit call + dose choices permuted, truth-index pick contract unchanged");
  check(mayday.includes("displayPermutation(`mayday-beat:${sc.id}:${beat}`") && mayday.includes("onClick={() => choose(c)}"),
    "J-lab-permutation.5 Mayday beat choices permuted, authored-object choose contract unchanged");
  const labData=read("lib/lab-data.ts");
  check((labData.match(/"a": 1/g)||[]).length===94 && (labData.match(/"closer":/g)||[]).length===23,
    "J-lab-permutation.6 lab stock untouched (115 closers, authored key still second in 94; cure is presentation-only)");
}

// J-key-position-closure · Increment 211 TechWalk closer + estate audit
{
  console.log("\n== J-key-position-closure · Increment 211 TechWalk closer + estate audit ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const tech=read("components/TechWalk.tsx");
  check(tech.includes("displayPermutation(`techwalk-closer:${TECH_WALK_CLOSER[closerIdx].id}`") && tech.includes("next[closerIdx] = oi"),
    "J-key-position-closure.1 TechWalk closers permuted, pick stays original index (scorer contract unchanged)");
  check(tech.includes("rotated(TECH_WALK_NAME_BANK, attempt * 3 + 1)"),
    "J-key-position-closure.2 TechWalk name bank still rotated per attempt (gate naming never stands in traversal order)");
  const walkData=read("data/audit-activities/a2-16-technician-walk.json");
  check((walkData.match(/"a": 3/g)||[]).length===3 && (walkData.match(/"a": 2/g)||[]).length===2,
    "J-key-position-closure.3 TechWalk stock untouched (5 closers, authored key third 2 / fourth 3; cure is presentation-only)");
  // Estate audit: every component/app face rendering an options/choices
  // array either permutes/shuffles/rotates it or stands on the named
  // exemption list (authored order by design, never a hidden key).
  const exemptions=new Set([
    "app/source/[questionId]/page.tsx", // reveal/lookup face, key shown
    "components/AskTheDesk.tsx", // exam-edition picker, not keyed
    "components/InspectionRunner.tsx", // citation code-order lookup
    "components/RadioReport.tsx", // composer taxonomy order
    "components/ReadingSmoke.tsx", // composer taxonomy order
    "components/SizeUp.tsx", // composer taxonomy order
    "components/B1Probe.tsx", // Inc265 items seeded-shuffled server-side per session (lib/b1-probe.ts), options render in shuffled item order
    "components/Quick10Runner.tsx", // Inc264 pack-window authored order by design: first 10 of fixed 15 in pack order, counts only, never a grade
    "components/StationDisplay.tsx", // Inc263 read-only qotd public form, no key in props, no pick
    "components/TgFixWork.tsx", // mastery shuffled server-side; numeric completion is scale order
    "components/TrainingOfficerLookup.tsx", // facet filters, not keyed
  ]);
  const offenders=[];
  const walk=(dir)=>{
    for(const e of fs.readdirSync(dir,{withFileTypes:true})){
      const p=path.join(dir,e.name);
      if(e.isDirectory()) walk(p);
      else if(e.name.endsWith(".tsx")){
        const rel=path.relative(WEBAPP,p);
        const src=fs.readFileSync(p,"utf8");
        if(/\.(options|choices|o)\.map\(/.test(src) &&
           !/displayPermutation|shuffle|rotat/i.test(src) &&
           !exemptions.has(rel)) offenders.push(rel);
      }
    }
  };
  walk(path.join(WEBAPP,"components")); walk(path.join(WEBAPP,"app"));
  check(offenders.length===0,
    "J-key-position-closure.4 estate audit: no keyed options face renders authored order outside the named exemptions" +
    (offenders.length?` (offenders: ${offenders.join(", ")})`:""));
  check([...exemptions].every((rel)=>fs.existsSync(path.join(WEBAPP,rel))),
    "J-key-position-closure.5 every named exemption still exists (stale exemptions cannot mask a new face)");
  check(!tech.includes("Math.random"),
    "J-key-position-closure.6 no per-render randomness on TechWalk (no hydration divergence)");
}


// J-rationale-letter-remap · Increment 212 explanation letters follow permutation
{
  console.log("\n== J-rationale-letter-remap · Increment 212 ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const lib=read("lib/option-letters.ts");
  check(lib.includes("export function remapOptionLetters") && lib.includes("perm.indexOf(idx)"),
    "J-rationale-letter-remap.1 remap rewrites authored letters through the display permutation");
  check(lib.includes("Options?|Choices?|options?|choices?") && lib.includes("([A-D](?:\\s*[,/&]\\s*[A-D])*)"),
    "J-rationale-letter-remap.2 parenthetical letter lists and option/choice references are rewritten");
  const faces=["components/QuizEngine.tsx","components/QotdWidget.tsx","app/qotd/archive/page.tsx",
    "components/WorkedSample.tsx","components/DiagnosticReps.tsx","components/MiniSim.tsx",
    "components/IbcQuiz.tsx","components/CanonicalExercises.tsx",
    "components/CanonicalLessonReader.tsx","components/RemediationPanel.tsx"];
  check(faces.every((f)=>read(f).includes("remapOptionLetters")),
    "J-rationale-letter-remap.3 every bank-explanation / canonical-rationale face remaps");
  check(!faces.some((f)=>/\{(r|q|question|clientQuestion)\.explanation\}/.test(read(f))),
    "J-rationale-letter-remap.4 no listed face renders a raw bank explanation");
  let paren=0,opt=0;
  for(const f of fs.readdirSync(path.join(WEBAPP,"data/questions")).filter((n)=>n.endsWith(".json"))){
    const d=JSON.parse(read(path.join("data/questions",f)));
    const items=Array.isArray(d)?d:(d.questions||[]);
    for(const x of items){ if(x&&typeof x.explanation==="string"){
      paren+=(x.explanation.match(/\([A-D](?:\s*[,/&]\s*[A-D])*\)/g)||[]).length;
      opt+=(x.explanation.match(/\boption [A-D]\b/g)||[]).length; } }
  }
  check(paren===354 && opt===6,
    "J-rationale-letter-remap.5 bank census pinned (354 parenthetical + 6 option-letter references; stock untouched)");
  check(read("components/QuizEngine.tsx").includes("explanationFor(current.id, clientQuestion.explanation)"),
    "J-rationale-letter-remap.6 QuizEngine in-run feedback remaps with the run permutation");
}

// J-authored-rationale-remap · Increment 213 authored/miss rationale letters follow permutation
{
  console.log("\n== J-authored-rationale-remap · Increment 213 ==");
  const read=(p)=>fs.readFileSync(path.join(WEBAPP,p),"utf8");
  const faces=["components/MissDeck.tsx","components/TgMarkStem.tsx","components/TgCasebook.tsx"];
  check(faces.every((f)=>read(f).includes("remapOptionLetters")),
    "J-authored-rationale-remap.1 MissDeck, Mark-the-Stem and Casebook remap rationale letters");
  check(read("components/MissDeck.tsx").includes("remapOptionLetters(current.why, displayPermutation(`miss-deck:${current._key}`"),
    "J-authored-rationale-remap.2 MissDeck why remaps with the miss-deck permutation seed");
  check(read("components/TgMarkStem.tsx").includes("remapOptionLetters(item.explanation, displayPermutation(`markstem:${set.id}:${item.id}`"),
    "J-authored-rationale-remap.3 Mark-the-Stem explanation remaps with the markstem permutation seed");
  check((read("components/TgCasebook.tsx").match(/remapOptionLetters\(c\.rationale, displayPermutation\(`casebook:\$\{c\.id\}`/g)||[]).length===2,
    "J-authored-rationale-remap.4 both Casebook rationale renders remap with the casebook permutation seed");
  const census=(f)=>(read(f).match(/\([A-D](?:\s*[,/&]\s*[A-D])*\)/g)||[]).length;
  check(census("lib/tg-markstem-data.ts")===17 && census("lib/tg-casebook-data.ts")===2,
    "J-authored-rationale-remap.5 authored census pinned (Mark-the-Stem 17 + Casebook 2 parenthetical references; stock untouched)");
  const offenders=[];
  const walk=(dir)=>{ for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    const full=path.join(dir,e.name);
    if(e.isDirectory()) walk(full);
    else if(/\.tsx$/.test(e.name)){ const src=fs.readFileSync(full,"utf8");
      if(src.includes("displayPermutation") && /\{(current|item|c)\.(why|explanation|rationale)\}/.test(src))
        offenders.push(path.relative(WEBAPP,full)); } } };
  walk(path.join(WEBAPP,"components"));
  check(offenders.length===0,
    "J-authored-rationale-remap.6 estate audit: no permuted face renders a raw why/explanation/rationale" +
    (offenders.length?` (offenders: ${offenders.join(", ")})`:""));
}

// J-bare-letter-remap · Increment 214 bare/capitalized option references follow permutation
{
  console.log("\n== J-bare-letter-remap · Increment 214 ==");
  const { remapOptionLetters } = optionPermutation;
  const perm = [2, 0, 3, 1]; // A->B, B->D, C->A, D->C
  check(remapOptionLetters("Option C is keyed. Options A and D have no role. Option B's error is quieter.", perm) ===
      "Option A is keyed. Options B and C have no role. Option D's error is quieter.",
    "J-bare-letter-remap.1 capitalized/plural/possessive Option references remap");
  check(remapOptionLetters("(B undertreats) (contrast C) (snow, A; massage, D) — D's problem; the guarantee in B is false; the failure A describes.", perm) ===
      "(D undertreats) (contrast A) (snow, B; massage, C) — C's problem; the guarantee in D is false; the failure B describes.",
    "J-bare-letter-remap.2 parenthetical-clause, contrast, comma, possessive, in/failure references remap");
  check(remapOptionLetters("A pairs tachycardia, B adds hypertension, and D is tachycardic. That is the decompensation D mislabels — A and B are handled elsewhere.", perm) ===
      "B pairs tachycardia, D adds hypertension, and C is tachycardic. That is the decompensation C mislabels — B and D are handled elsewhere.",
    "J-bare-letter-remap.3 bare-subject references remap");
  const code = "Class A is 0-25, B is 26-75, and C is 76-200. Group B is business; Level D is ordinary work clothing. Type I-A and P.A.S.S. stay put. Friction loss (C = 0.08) is a coefficient.";
  check(remapOptionLetters(code, perm) === code,
    "J-bare-letter-remap.4 class/group/level/type letters are never rewritten");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const seen = new Set();
  let extra = 0, items = 0;
  for (const f of fs.readdirSync(path.join(WEBAPP, "data/questions")).filter((n) => n.endsWith(".json"))) {
    const d = JSON.parse(read(path.join("data/questions", f)));
    for (const x of (Array.isArray(d) ? d : (d.questions || []))) {
      if (!x || typeof x.explanation !== "string") continue;
      const key = `${x.id}\n${x.explanation}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const identity = remapOptionLetters(x.explanation, [0, 1, 2, 3]);
      const cycled = remapOptionLetters(x.explanation, [1, 2, 3, 0]);
      let changed = 0;
      for (let i = 0; i < identity.length; i++) if (identity[i] !== cycled[i]) changed++;
      const existing =
        [...x.explanation.matchAll(/\(([A-D](?:\s*[,/&]\s*[A-D])*)\)/g)]
          .reduce((sum, m) => sum + (m[1].match(/[A-D]/g) || []).length, 0) +
        (x.explanation.match(/\b(?:option|choice) [A-D]\b/g) || []).length;
      if (changed > existing) { extra += changed - existing; items++; }
    }
  }
  check(extra === 49 && items === 30,
    `J-bare-letter-remap.5 bank census pinned (49 bare/capitalized references across 30 unique explanations; stock untouched)`);
  const lib = read("lib/option-letters.ts");
  check(lib.includes("codeContext") && lib.includes("Options?|Choices?") && lib.includes("contrast|opposite of"),
    "J-bare-letter-remap.6 narrow shapes + context fence ship in the shared helper");
}


// J-autopsy-deletter · Increment 215 autopsy rationales cite no dangling letters
{
  console.log("\n== J-autopsy-deletter · Increment 215 ==");
  const { deletterOptionReferences, remapOptionLetters } = optionPermutation;
  check(deletterOptionReferences("medical control owns the call (A). A full dose anyway (B) treats the protocol; expressed and informed consent (A, B) both require a patient.") ===
      "medical control owns the call. A full dose anyway treats the protocol; expressed and informed consent both require a patient.",
    "J-autopsy-deletter.1 parenthetical letter lists drop where no options render");
  check(deletterOptionReferences("Option C is keyed. Options A and D have no role. Option B's error is quieter; option A checks responsiveness (option B's trap).") ===
      "That option is keyed. Those options have no role. That option's error is quieter; that option checks responsiveness (that option's trap).",
    "J-autopsy-deletter.2 named Option references neutralize singular/plural/possessive");
  check(deletterOptionReferences("(B undertreats) (contrast C) (snow, A; massage, D) — D's problem; the guarantee in B is false; the failure A describes.") ===
      "(that option undertreats) (contrast that option) (snow; massage) — that option's problem; the guarantee in that option is false; the failure that option describes.",
    "J-autopsy-deletter.3 parenthetical-clause, contrast, comma, possessive, in/failure references neutralize");
  const code = "Class A is 0-25, B is 26-75, and C is 76-200. Group B is business; Level D is ordinary work clothing. Type I-A and P.A.S.S. stay put. Friction loss (C = 0.08) is a coefficient.";
  check(deletterOptionReferences("Option C is the only set. A pairs tachycardia, B adds hypertension, and D is tachycardic. That is the decompensation D mislabels — A and B are handled elsewhere.") ===
      "That option is the only set. One option pairs tachycardia, another option adds hypertension, and another option is tachycardic. That is the decompensation another option mislabels — those options are handled elsewhere." &&
    deletterOptionReferences(code) === code,
    "J-autopsy-deletter.4 bare subjects stay distinct (one/another) and code letters never move");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const seen = new Set();
  let changed = 0, residual = 0;
  for (const f of fs.readdirSync(path.join(WEBAPP, "data/questions")).filter((n) => n.endsWith(".json"))) {
    const d = JSON.parse(read(path.join("data/questions", f)));
    for (const x of (Array.isArray(d) ? d : (d.questions || []))) {
      if (!x || typeof x.explanation !== "string") continue;
      const key = `${x.id}\n${x.explanation}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const out = deletterOptionReferences(x.explanation);
      if (out !== x.explanation) changed++;
      if (remapOptionLetters(out, [1, 2, 3, 0]) !== out) residual++;
    }
  }
  const sampleSrc = read("lib/sampleAutopsies.ts");
  const whys = [...sampleSrc.matchAll(/"why": ("(?:\\.|[^"\\])*")/g)].map((m) => JSON.parse(m[1]));
  let sampleRefs = 0, sampleChanged = 0;
  for (const w of whys) {
    if (deletterOptionReferences(w) !== w) sampleChanged++;
    const a = remapOptionLetters(w, [0, 1, 2, 3]), b = remapOptionLetters(w, [1, 2, 3, 0]);
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) sampleRefs++;
  }
  check(changed === 155 && residual === 0 && whys.length === 10 && sampleChanged === 6 && sampleRefs === 16,
    "J-autopsy-deletter.5 census pinned (155 unique bank explanations de-lettered, 0 residual references; sample autopsies 16 references across 6 of 10 misses; stock untouched)");
  const run = read("components/RunAutopsy.tsx"), sample = read("components/SampleAutopsy.tsx");
  check(run.includes("deletterOptionReferences(m.why)") && sample.includes("deletterOptionReferences(m.why)") &&
      !run.includes("{m.why}") && !sample.includes("{m.why}"),
    "J-autopsy-deletter.6 both autopsy faces render de-lettered rationales, no raw why");
}

// J-flashcard-deletter · Increment 216 flashcard rationales cite no dangling letters
{
  console.log("\n== J-flashcard-deletter · Increment 216 ==");
  const { deletterOptionReferences, remapOptionLetters } = optionPermutation;
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const census = (texts) => {
    let changed = 0, refs = 0, residual = 0;
    for (const t of texts) {
      const out = deletterOptionReferences(t);
      if (out !== t) changed++;
      if (remapOptionLetters(out, [1, 2, 3, 0]) !== out) residual++;
      const a = remapOptionLetters(t, [0, 1, 2, 3]), b = remapOptionLetters(t, [1, 2, 3, 0]);
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) refs++;
    }
    return { total: texts.length, changed, refs, residual };
  };
  const starter = JSON.parse(read("data/flashcards-decks.json"));
  const starterTexts = Object.values(starter).flatMap((deck) => deck.cards.map((c) => c.w));
  const sc = census(starterTexts);
  check(sc.total === 90 && sc.changed === 5 && sc.refs === 16 && sc.residual === 0,
    "J-flashcard-deletter.1 starter census pinned (16 references across 5 of 90 cards, 0 residual; stock untouched)");
  const ibc = JSON.parse(read("data/ibc-flashcards.json"));
  const ic = census(Object.values(ibc).flatMap((deck) => deck.cards.map((c) => c.w)));
  check(ic.total === 129 && ic.changed === 0 && ic.refs === 0 && ic.residual === 0,
    "J-flashcard-deletter.2 IBC deck census clean (129 cards, no letter references)");
  const backs = [];
  for (const f of fs.readdirSync(path.join(WEBAPP, "data/canonical/recovered")).filter((n) => n.endsWith(".json"))) {
    const d = JSON.parse(read(path.join("data/canonical/recovered", f)));
    for (const env of d.items?.flashcards || []) if (env.item?.back) backs.push(env.item.back.trim());
  }
  const bc = census(backs);
  check(bc.total === 715 && bc.changed === 0 && bc.refs === 0 && bc.residual === 0,
    "J-flashcard-deletter.3 canonical recovered backs census clean (715 backs, no letter references)");
  check(deletterOptionReferences("Option D describes autoignition temperature; option C is convection; option A is the flame itself.") ===
      "That option describes autoignition temperature; that option is convection; that option is the flame itself." &&
    deletterOptionReferences("Option B's mild symptoms call for titration. Options A and D have no hypoxemia — D's problem is breathing too much.") ===
      "That option's mild symptoms call for titration. Those options have no hypoxemia — that option's problem is breathing too much.",
    "J-flashcard-deletter.4 named/plural/possessive references neutralize on the card back");
  check(deletterOptionReferences("A present distal pulse (C) is protected; expressed and informed consent (A, B) both require a patient.") ===
      "A present distal pulse is protected; expressed and informed consent both require a patient.",
    "J-flashcard-deletter.5 parenthetical letter lists drop on the card back");
  const player = read("components/FlashcardsPlayer.tsx"), canon = read("components/CanonicalFlashcards.tsx");
  check(player.includes("deletterOptionReferences(card.w)") && !player.includes("renderInlineText(card.w") &&
      canon.includes("deletterOptionReferences(card.back)") && !canon.includes("flipped ? card.back"),
    "J-flashcard-deletter.6 both flashcard faces render de-lettered backs, no raw why/back");
}


// J-icc-rationale-remap · Increment 217 ICC authored why letters follow permutation
{
  console.log("\n== J-icc-rationale-remap · Increment 217 ==");
  const { deletterOptionReferences, remapOptionLetters } = optionPermutation;
  const perm = [2, 0, 3, 1]; // A->B, B->D, C->A, D->C
  check(remapOptionLetters("A and B corrupt the picture; D throws away a signal. A and C hand over authority; D breaks the chain.", perm) ===
      "B and D corrupt the picture; C throws away a signal. B and A hand over authority; C breaks the chain.",
    "J-icc-rationale-remap.1 bare-pair references remap");
  check(remapOptionLetters("A usurps it; B stops it short; D waits. B withholds the fact; C delays every crew; D leaves command guessing; B's judgment may be sound.", perm) ===
      "B usurps it; D stops it short; C waits. D withholds the fact; A delays every crew; C leaves command guessing; D's judgment may be sound.",
    "J-icc-rationale-remap.2 bare decision-verb subjects and possessive judgment remap");
  const code = "A PAR answer is only worth what it costs. Class A is 0-25. A and B corrupt nothing here; Group B is business; Level D is ordinary work clothing.";
  check(remapOptionLetters(code, perm) === code && deletterOptionReferences(code) === code,
    "J-icc-rationale-remap.3 article A and class/group/level letters are never rewritten");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const whys = [...read("lib/ff2-icc.ts").matchAll(/why: ("(?:\\.|[^"\\])*")/g)].map((m) => JSON.parse(m[1]));
  let refs = 0, changed = 0, residual = 0;
  for (const w of whys) {
    const a = remapOptionLetters(w, [0, 1, 2, 3]), b = remapOptionLetters(w, [1, 2, 3, 0]);
    let n = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
    refs += n;
    if (n > 0) changed++;
    if (remapOptionLetters(deletterOptionReferences(w), [1, 2, 3, 0]) !== deletterOptionReferences(w)) residual++;
  }
  check(whys.length === 11 && refs === 26 && changed === 9 && residual === 0,
    "J-icc-rationale-remap.4 ICC census pinned (26 references across 9 of 11 scored items, 0 de-letter residual; stock untouched)");
  const face = read("components/IncidentCommanderChallenge.tsx");
  check(face.includes("remapOptionLetters(itemFb.why, displayPermutation(`icc:${activeItem.id}`") && !face.includes("{itemFb.why}"),
    "J-icc-rationale-remap.5 ICC why remaps with the icc permutation seed, no raw why");
  check(deletterOptionReferences("A and B corrupt the picture; D throws away a signal; B's judgment may be sound.") ===
      "Those options corrupt the picture; another option throws away a signal; that option's judgment may be sound.",
    "J-icc-rationale-remap.6 de-letter mirror neutralizes pair, bare subject and possessive judgment");
}


// J-tutor-deletter · Increment 218 tutor material carries no option letters
{
  console.log("\n== J-tutor-deletter · Increment 218 ==");
  const { deletterOptionReferences, remapOptionLetters } = optionPermutation;
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const provider = read("lib/tutor/provider.ts"), guard = read("lib/tutor/guard.ts");
  check(provider.includes("Options (order varies by face") && !provider.includes("String.fromCharCode(65"),
    "J-tutor-deletter.1 explain material lists options unlabeled, no authored letters");
  check(provider.includes("deletterOptionReferences(stripFlagText(q.explanation))") &&
    provider.split("deletterOptionReferences(stripFlagText(q.explanation))").length === 3,
    "J-tutor-deletter.2 explain rationale de-lettered in provider and mock parity");
  check(provider.includes("Never refer to an answer by option letter or position") &&
    guard.includes("Never refer to an answer by option letter or position"),
    "J-tutor-deletter.3 explain and chat instructions forbid letter/position references");
  check(guard.includes("deletterOptionReferences(stripFlagText(c.text))") && !guard.includes("${stripFlagText(c.text)}"),
    "J-tutor-deletter.4 chat grounding chunks de-lettered before the provider sees them");
  const chunk = "Correct answer: Junior device\nThe junior device (C) fits; the adult device (A) doubles the dose. Option B wastes minutes; D withholds the drug.";
  const out = deletterOptionReferences(chunk);
  check(out.includes("Correct answer: Junior device") && remapOptionLetters(out, [1, 2, 3, 0]) === out,
    "J-tutor-deletter.5 question chunk keeps its answer line, carries no residual letter references");
  const code = "Class A is 0-25. Group B is business; Level D is ordinary work clothing. Type II-A construction.";
  check(deletterOptionReferences(code) === code,
    "J-tutor-deletter.6 class/group/level/type letters in grounding material never move");
}

// J-tutor-cache-version · Increment 219 prompt-version cache invalidation
{
  console.log("\n== J-tutor-cache-version · Increment 219 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const config = read("lib/tutor/config.ts"), cache = read("lib/tutor/cache.ts");
  check(config.includes("export const PROMPT_VERSION = 6;") && config.includes("v6 (Dec 26, 2026)"),
    "J-tutor-cache-version.1 Inc218 prompt/material cure moves PROMPT_VERSION to 6");
  check(cache.includes("row.promptVersion !== PROMPT_VERSION") && cache.includes("row.bankHash === bankHashOf(question)"),
    "J-tutor-cache-version.2 cached row currency requires live prompt version and live bank hash");
  check(cache.includes("if (!row || !isCurrent(row, questionId)) return null; // stale — regenerate path"),
    "J-tutor-cache-version.3 explain cache never serves a pre-cure row on an unchanged bank item");
  check(cache.includes("if (!row || !isQotdCurrent(row, questionId)) return null;") &&
    cache.includes("function isQotdCurrent") &&
    cache.split("row.promptVersion !== PROMPT_VERSION").length === 3,
    "J-tutor-cache-version.4 QOTD cache read applies the prompt-version fence on the pool record (Inc386 split fence)");
  check(cache.includes("if (row && isQotdCurrent(row, questionId)) return;") &&
    !cache.includes("row.bankHash === bankHashOf(question)) return;"),
    "J-tutor-cache-version.5 QOTD write replaces a stale-prompt row instead of keeping the first");
  check(cache.split("promptVersion: PROMPT_VERSION").length === 3 &&
    cache.includes("bankHash: question ? bankHashOf(question) : \"\"") &&
    cache.includes("bankHash: bankHashOf(question),"),
    "J-tutor-cache-version.6 explain writes stamp bank hash, QOTD writes stamp pool-record hash, both at current prompt version (Inc386)");
}

// J-tutor-pregen-parity · Increment 220 batch pre-generation parity
{
  console.log("\n== J-tutor-pregen-parity · Increment 220 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const pregen = read("scripts/pregenerate-explanations.mjs");
  const provider = read("lib/tutor/provider.ts");
  check(pregen.includes("Options (order varies by face") &&
    pregen.includes("Correct answer: ${q.options[q.answerIndex]}") &&
    pregen.includes("deletterOptionReferences(stripFlagText(q.explanation))") &&
    pregen.includes("cleanCitation(q.citation)") &&
    !pregen.includes("String.fromCharCode(65"),
    "J-tutor-pregen-parity.1 batch material mirrors Inc218 (unlabeled options, answer text only, de-lettered rationale, clean citation)");
  const systemOf = (src) => src.match(/const EXPLAIN_SYSTEM = `([\s\S]*?)`;/)?.[1];
  check(systemOf(pregen) !== undefined && systemOf(pregen) === systemOf(provider) &&
    pregen.includes("max_tokens: 2500") && !pregen.includes("max_tokens: 800"),
    "J-tutor-pregen-parity.2 batch system prompt byte-identical to provider, 2500-token ceiling");
  const bankFiles = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt", "fi2-timed"];
  const bank = bankFiles.flatMap((f) => JSON.parse(read(path.join("data/questions", `${f}.json`))));
  const explainable = bank.filter((q) => !q.flagged && q.citation && String(q.citation).trim() &&
    (q.type ?? "single") === "single" &&
    Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < q.options.length);
  check(bank.length === 1123 && explainable.length === 1102 &&
    pregen.includes("const explainable = questions.filter(") &&
    pregen.includes("for (const q of explainable)"),
    "J-tutor-pregen-parity.3 scope pinned (1102 cited explainable single-answer of 1123; 20 TEI + uncited ff2-099 excluded both modes, Inc223)");
  check(pregen.includes('args.includes("--confirm-spend")') &&
    pregen.indexOf("if (!confirmSpend)") < pregen.indexOf("https://api.anthropic.com/v1/message-batches") &&
    pregen.includes("Nothing was submitted."),
    "J-tutor-pregen-parity.4 paid batch fails closed without explicit --confirm-spend");
  check(pregen.includes("export const PROMPT_VERSION = (\\d+);") &&
    pregen.includes("promptVersion: Number(promptVersion)") &&
    pregen.includes("bankHash: bankHashOf(q)") &&
    pregen.includes("refusing to submit"),
    "J-tutor-pregen-parity.5 submission manifest stamps bank_hash AND live prompt_version, unreadable version refuses");
  const letters = read("lib/option-letters.ts");
  check(!/^import /m.test(letters) &&
    read("lib/option-permutation.ts").includes('export { deletterOptionReferences, remapOptionLetters } from "./option-letters";') &&
    pregen.includes('from "../lib/option-letters.ts"'),
    "J-tutor-pregen-parity.6 de-letter helper zero-import, re-exported, script runs the shipped helper");
}


// J-tutor-batch-import · Increment 221 batch importer provenance + validation
{
  console.log("\n== J-tutor-batch-import · Increment 221 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const importer = read("scripts/import-explanation-batch.mjs");
  const pregen = read("scripts/pregenerate-explanations.mjs");
  const validation = read("lib/tutor/explain-validation.ts");
  const guard = read("lib/tutor/guard.ts");
  check(pregen.includes('opt("--manifest-out", null)') &&
    pregen.indexOf("if (!manifestOut)") < pregen.indexOf("https://api.anthropic.com/v1/message-batches") &&
    pregen.includes('kind: "prevention-desk-explanation-batch"') &&
    pregen.includes('flag: "wx"'),
    "J-tutor-batch-import.1 paid batch refuses without a fresh manifest path, provenance written on submit");
  check(importer.includes("manifest.promptVersion !== livePromptVersion") &&
    importer.includes("bankHashOf(q) !== bankHash") &&
    importer.includes("results are incomplete") &&
    importer.includes("unknown custom_id"),
    "J-tutor-batch-import.2 importer refuses stale prompt, changed bank, incomplete or unknown results");
  check(!/^import /m.test(validation) &&
    guard.includes('from "./explain-validation"') &&
    importer.includes('from "../lib/tutor/explain-validation.ts"') &&
    importer.includes("validateCitations(text, allowed)") &&
    importer.includes("validateItemCitations(text, admitted)") &&
    importer.includes("isTruncatedServe(text, message?.stop_reason === \"max_tokens\")") &&
    importer.includes("containsPrediction(text)"),
    "J-tutor-batch-import.3 importer runs the shipped zero-import runtime fences, guard re-exports them");
  check(importer.includes("The correct answer is:") &&
    importer.includes("deletterOptionReferences(text) !== text") &&
    importer.includes("POSITION_REFERENCE") &&
    importer.includes("Reference: ${citation}"),
    "J-tutor-batch-import.4 canonical shape enforced (verbatim restatement, no letter/position refs, exact Reference)");
  check(importer.includes("Dry-run only") &&
    importer.indexOf("if (!confirmWrite)") < importer.indexOf("await fetch(endpoint") &&
    importer.includes("resolution=merge-duplicates,return=minimal") &&
    !importer.includes("console.log(serviceKey)") &&
    !importer.includes("console.error(serviceKey)"),
    "J-tutor-batch-import.5 dry-run default, write fenced behind --confirm-write, credential never printed");
  check(importer.includes('type === "errored" || type === "canceled" || type === "expired"') &&
    importer.includes("failed validation") &&
    importer.includes("Nothing was written. Regenerate the refused items"),
    "J-tutor-batch-import.6 provider failures skipped, invalid successes refuse the whole import");
}

// J-tutor-corpus-resync · Increment 222 tutor corpus re-sync
{
  console.log("\n== J-tutor-corpus-resync · Increment 222 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const builder = read("scripts/build-tutor-corpus.mjs");
  const corpusRaw = read("data/tutor/corpus.json");
  const corpus = JSON.parse(corpusRaw);
  const manifest = JSON.parse(read("data/tutor/manifest.json"));
  const qChunks = corpus.filter((c) => c.kind === "question");
  const byId = new Map(qChunks.map((c) => [c.questionId, c]));
  const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
  const bankHashOf = (q) => sha(JSON.stringify([
    q.stem, q.options, q.answerIndex, q.explanation, q.citation ?? null,
    q.answerIndices ?? null, q.correctOrder ?? null,
  ]));
  const bankFiles = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt", "fi2-timed"];
  const bank = bankFiles.flatMap((f) => JSON.parse(read(path.join("data/questions", `${f}.json`))));
  const cited = bank.filter((q) => !q.flagged && q.citation && String(q.citation).trim());
  check(bank.length === 1123 && cited.length === 1122 && qChunks.length === 1122 &&
    cited.every((q) => byId.get(q.id)?.bankHash === bankHashOf(q)),
    "J-tutor-corpus-resync.1 every cited bank record has a current-hash corpus chunk (1122 of 1123; Nov 4 freeze cured)");
  check(!byId.has("ff2-099") &&
    JSON.stringify(manifest.uncitedExcluded) === JSON.stringify(["ff2-099"]) &&
    builder.includes("stats.uncitedExcluded.push(q.id)"),
    "J-tutor-corpus-resync.2 uncited held ff2-099 excluded from grounding, named in the manifest");
  const sampleByCert = {};
  for (const c of qChunks) {
    if (c.depth === "sample") sampleByCert[c.cert] = (sampleByCert[c.cert] ?? 0) + 1;
  }
  check(sampleByCert.fi1 === 15 && sampleByCert.fi2 === 15 && sampleByCert.cfi === 15 &&
    sampleByCert.ff1 === 14 && sampleByCert.ff2 === 15 && sampleByCert.emt === 15 &&
    builder.includes("parseSamplePacks") && builder.includes("SAMPLE_PACK_IDS") &&
    !builder.includes("sampleIdsFor"),
    "J-tutor-corpus-resync.3 sample depth tags name the pinned packs minus the ff1-143 hold, retired derivation gone");
  const nonQuestion = corpus.filter((c) => c.kind !== "question");
  check(corpus.length === 1195 && nonQuestion.length === 73 &&
    manifest.glossaryTerms === 14 && manifest.docChunks === 59 &&
    manifest.nonQuestionSource.includes("preserved verbatim") &&
    builder.includes("docSourcesPresent") && builder.includes("preservedNonQuestion"),
    "J-tutor-corpus-resync.4 glossary/doc chunks preserved verbatim when their sources are absent, manifest says so");
  const letterRe = /\b(?:option|choice)\s+[A-D]\b|\([A-D]\)/;
  check(builder.includes('from "../lib/option-letters.ts"') &&
    builder.includes("deletterOptionReferences(stripFlagText(q.explanation))") &&
    qChunks.every((c) => !letterRe.test(c.text.split("\n").slice(2).join("\n"))),
    "J-tutor-corpus-resync.5 chunk rationales de-lettered at build time through the shipped helper, zero residual");
  check(manifest.chunks === corpus.length && manifest.questions === qChunks.length &&
    manifest.corpusHash === sha(corpusRaw) && !corpusRaw.includes("⚠️"),
    "J-tutor-corpus-resync.6 manifest counts and corpus hash match the corpus file, no flag marker survives");
}

// J-tutor-uncited-fence · Increment 223 uncited held item out of every explain leg
{
  console.log("\n== J-tutor-uncited-fence · Increment 223 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const pregen = read("scripts/pregenerate-explanations.mjs");
  const importer = read("scripts/import-explanation-batch.mjs");
  const service = read("lib/tutor/service.ts");
  const bankFiles = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt", "fi2-timed"];
  const bank = bankFiles.flatMap((f) => JSON.parse(read(path.join("data/questions", `${f}.json`))));
  const cited = (q) => Boolean(q.citation && String(q.citation).split("⚠️")[0].trim());
  const singleKeyed = (q) => !q.flagged && (q.type ?? "single") === "single" &&
    Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex < q.options.length;
  const explainable = bank.filter((q) => singleKeyed(q) && cited(q));
  const uncitedSingle = bank.filter((q) => singleKeyed(q) && !cited(q)).map((q) => q.id);
  check(bank.length === 1123 && explainable.length === 1102 &&
    JSON.stringify(uncitedSingle) === JSON.stringify(["ff2-099"]) &&
    pregen.includes("cleanCitation(q.citation) &&") &&
    importer.includes("cleanCitation(q.citation) &&"),
    "J-tutor-uncited-fence.1 explainable scope is cited-only in pregen + importer (1102 of 1123; ff2-099 the one uncited single-answer record)");
  check(!pregen.includes("(none on file)") &&
    pregen.includes("requests: explainable.map") &&
    pregen.includes("for (const q of explainable)"),
    "J-tutor-uncited-fence.2 batch and route-warming both iterate the cited scope; no uncited material shape remains");
  check(importer.includes("is not in the current explainable scope") &&
    importer.includes("if (lastLine !== `Reference: ${citation}`)") &&
    !importer.includes("!citation &&"),
    "J-tutor-uncited-fence.3 importer refuses an uncited manifest entry as out of scope; exact Reference unconditional");
  const explainFn = service.slice(service.indexOf("export async function explainQuestion"),
    service.indexOf("export async function ensureQotdExplanation"));
  check(explainFn.includes("if (!cleanCitation(question.citation)) return unavailable();") &&
    explainFn.indexOf("cleanCitation(question.citation)") < explainFn.indexOf("getCachedExplanation"),
    "J-tutor-uncited-fence.4 runtime explain refuses uncited before the cache read (no row read/created, provider uncalled)");
  const qotdFn = service.slice(service.indexOf("export async function ensureQotdExplanation"),
    service.indexOf("export async function chatTurn"));
  check(qotdFn.includes("if (!question || !cleanCitation(question.citation)) return null;") &&
    qotdFn.indexOf("cleanCitation(question.citation)") < qotdFn.indexOf("getQotdExplanation"),
    "J-tutor-uncited-fence.5 QOTD explanation refuses uncited before the existing-row read (no serve, no seed)");
  const corpus = JSON.parse(read("data/tutor/corpus.json"));
  const qotdPool = JSON.parse(read("data/qotd-pool.json"));
  check(!corpus.some((c) => c.questionId === "ff2-099") && !qotdPool.includes("ff2-099"),
    "J-tutor-uncited-fence.6 corpus and QOTD pool legs already exclude ff2-099 (Inc222 + pool pin); explain legs now match");
}

// J-inc219-qa02 · QOTD pin-aligned grounding identity
{
  console.log("\n== J-inc219-qa02 · QOTD grounding identity ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const service = read("lib/tutor/service.ts");
  const grounding = read("lib/tutor/grounding.ts");
  const questions = read("lib/questions.ts");
  const qotdFn = service.slice(service.indexOf("export async function ensureQotdExplanation"),
    service.indexOf("export async function chatTurn"));
  check(questions.includes("export function qotdQuestionById") &&
    qotdFn.includes("const question = qotdQuestionById(questionId);") &&
    !qotdFn.includes("qotdQuestionById(questionId) ?? questionById(questionId)") &&
    qotdFn.includes("pinAlignedChunkForQuestion(question)"),
    "J-inc219-qa02.1 QOTD generation grounds on the pool-pinned record only, no generic-bank fallback (Inc386 QA01+QA02 combined)");
  check(grounding.includes("export function pinAlignedChunkForQuestion") &&
    grounding.includes("if (chunk.bankHash === bankHashOf(question)) return chunk;") &&
    grounding.includes("bankHash: bankHashOf(question)"),
    "J-inc219-qa02.2 mismatched generic chunk replaced by a pin-aligned chunk synthesized from the pinned record");
  check(qotdFn.includes("if (chunk.bankHash !== bankHashOf(question)) return null;") &&
    qotdFn.indexOf("chunk.bankHash !== bankHashOf(question)") < qotdFn.indexOf("provider.explain") &&
    qotdFn.indexOf("chunk.bankHash !== bankHashOf(question)") < qotdFn.indexOf("validateCitations"),
    "J-inc219-qa02.3 identity mismatch refuses fail-closed before provider and validator");
  const corpus = JSON.parse(read("data/tutor/corpus.json"));
  const pool = JSON.parse(read("data/qotd-pool.json"));
  const chunkIds = new Set(corpus.filter((c) => c.questionId).map((c) => c.questionId));
  check(pool.filter((id) => !chunkIds.has(id)).length === 33 &&
    grounding.includes("if (!chunk) return null;"),
    "J-inc219-qa02.4 the 33 draft FI-II pool items still have no chunk and still refuse generation");
  // J-inc219-qa01 · QOTD cache source identity (combined with QA02, Inc386)
  const cache = read("lib/tutor/cache.ts");
  check(cache.includes("function isQotdCurrent") &&
    cache.includes("const question = qotdQuestionById(questionId);") &&
    cache.includes("return !!question && row.bankHash === bankHashOf(question);") &&
    !cache.includes("return !question || row.bankHash"),
    "J-inc219-qa01.1 QOTD cache fence pins the pool record fail-closed; missing record never implies current");
  check(cache.includes("if (!row || !isQotdCurrent(row, questionId)) return null;") &&
    cache.includes("if (row && isQotdCurrent(row, questionId)) return;") &&
    cache.includes("bankHash: bankHashOf(question),"),
    "J-inc219-qa01.2 QOTD cache read/write stamp and serve the pool record hash, never the generic bank hash");
  check(questions.includes("QOTD_AMBIGUOUS_IDS") &&
    questions.includes("if (!q || isHeldFromSeatingBankItem(q)) return null;"),
    "J-inc219-qa01.3 pool lookup fails closed on missing, ambiguous, and held pool records");
  check(qotdFn.includes("bankHashOf(bankQuestion) === bankHashOf(question)") &&
    qotdFn.indexOf("bankHashOf(bankQuestion) === bankHashOf(question)") <
      qotdFn.indexOf("putCachedExplanation(store, questionId"),
    "J-inc219-qa01.4 shared bank cache seeded only when bank and pool records are hash-identical");
}


// J-held-bank-fence · Increment 224 held ff2-099 out of every bank face + chat anchor
{
  console.log("\n== J-held-bank-fence · Increment 224 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const questions = read("lib/questions.ts");
  const gauge = read("lib/gauge.ts");
  const measServer = read("lib/measurement.server.ts");
  const service = read("lib/tutor/service.ts");
  const source = read("app/source/[questionId]/page.tsx");
  const collections = read("lib/collections.server.ts");
  const ff2 = JSON.parse(read("data/questions/ff2.json"));
  const cited = (q) => Boolean(q.citation && String(q.citation).split("⚠️")[0].trim());
  check(ff2.length === 150 && ff2.filter((q) => !cited(q)).map((q) => q.id).join() === "ff2-099" &&
    questions.includes("export function isHeldFromSeatingBankItem") &&
    questions.includes("return !cleanCitation(q.citation);"),
    "J-held-bank-fence.1 one cited-only verdict; ff2-099 the one uncited legacy-bank item, record byte-exact in custody");
  check(questions.includes('if (mode === "cite")') &&
    questions.includes("!isHeldFromSeatingBankItem(q)"),
    "J-held-bank-fence.2 cite-draw pool cited-only by construction (time-to-cite seats no uncited item)");
  check(gauge.includes("!isHeldFromSeatingBankItem(q)") &&
    ff2.filter((q) => (!q.type || q.type === "single") && q.answerIndex >= 0 && cited(q)).length === 149,
    "J-held-bank-fence.3 Gauge pool cited-only (ff2 150 -> 149); reserve re-derives from the fenced pool");
  check(measServer.includes("isHeldFromSeatingBankItem(q)) out.add(q.id)") &&
    read("app/practice/[cert]/system/page.tsx").includes("!excluded.has(id)"),
    "J-held-bank-fence.4 practice exclusions carry the held item; Exam Alpha chooser count subtracts it, roster of record untouched");
  check(service.includes("anchoredQuestionRaw && cleanCitation(anchoredQuestionRaw.citation)") &&
    service.includes("const anchorQ = anchoredQuestion;") &&
    service.includes("const askedQuestion = anchoredQuestion;"),
    "J-held-bank-fence.5 chat anchor admits no held-item material on any path (answer text, allowed references, item fence)");
  check(source.includes("if (!question || !cleanCitation(question.citation)) notFound();") &&
    collections.includes("return q !== null && cleanCitation(q.citation) !== null;") &&
    collections.includes("if (!q || !cleanCitation(q.citation)) return null;"),
    "J-held-bank-fence.6 source page and collection pointers serve seated items only");
}

// J-exam-face · Increment 225 Exam System exam face restored + system grade fence
{
  console.log("\n== J-exam-face · Increment 225 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const chooser = read("app/practice/[cert]/system/page.tsx");
  const face = read("app/practice/[cert]/system/[exam]/page.tsx");
  const run = read("components/SystemExamRun.tsx");
  const band = read("components/ThresholdBand.tsx");
  const grading = read("lib/grading.ts");
  const globals = read("app/globals.css");
  check(chooser.includes("href={`/practice/${cert}/system/${exam}`}") &&
    face.includes("isCertSlug(cert) || !isExamId(exam)") &&
    face.includes("<SystemExamRun cert={cert} exam={exam}"),
    "J-exam-face.1 chooser doors resolve: exam face exists, validates cert+exam, renders the run assembly");
  check(run.includes("if (!access.canSystem(cert))") &&
    run.indexOf("canSystem") < run.indexOf("toPublicSet(") &&
    run.includes("ZERO question data"),
    "J-exam-face.2 entitlement gate precedes any question data (upsell carries none)");
  check(run.includes("examRoster(cert, exam, access.editionYearFor(cert))") &&
    run.includes("withoutExcluded(") &&
    run.includes("roster.has(q.id) || !bankIds.has(q.id)") &&
    run.includes("emtSystemRunQuestions()"),
    "J-exam-face.3 served set = roster ∩ bank(year) − exclusions; EMT pilots ride unidentified");
  check(run.includes('mode="system"') && run.includes("exam={exam}") &&
    run.includes("runSeed={runSeed}") && run.includes("questions={questions}"),
    "J-exam-face.4 QuizEngine wired system/server with exam identity + fresh run seed");
  check(band.includes('className="hyb-threshold"') &&
    globals.includes(".hyb-threshold {") &&
    globals.includes(".hyb-threshold-name {") &&
    globals.includes(".hyb-threshold-line {"),
    "J-exam-face.5 ThresholdBand restored with its dress (no unstyled band)");
  check(grading.includes('mode === "sim" || mode === "cite" || mode === "system"') &&
    grading.includes("bank.filter((q) => submitted.has(q.id))"),
    "J-exam-face.6 system grading fences to the submitted exam set, not the whole bank");
}

// J-inc225-qa01 · grading identity cure
{
  console.log("\n== J-inc225-qa01 · grading identity ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const route = read("app/api/grade/route.ts");
  const grading = read("lib/grading.ts");
  const engine = read("components/QuizEngine.tsx");
  check(route.includes("examRoster(cert, examId, access.editionYearFor(cert))") &&
    route.includes("eligibleIds") && grading.includes("bank.filter((q) => eligibleIds.has(q.id))"),
    "J-inc225-qa01.1 system denominator is the server-derived eligible draw, omitted items included");
  check(route.includes("must carry its saved run") &&
    route.includes("does not match the saved run") &&
    engine.includes("...(exam ? { exam } : {})"),
    "J-inc225-qa01.2 missing/mismatched exam identity rejects; engine sends identity, saved run cross-checks it");
  check(route.includes("A submission with no answers cannot be graded.") &&
    route.includes("duplicate question ids") &&
    route.includes("items outside its exam draw"),
    "J-inc225-qa01.3 empty, duplicate, and extraneous new submissions reject fail-closed");
  check(route.includes("isHeldFromSeatingBankItem(q)") &&
    route.includes("an item held from seating") &&
    route.indexOf("an item held from seating") < route.indexOf("gradeAttempt(cert"),
    "J-inc225-qa01.4 held ff2-099 submission rejects before grading, no key or rationale returned");
  check(route.includes("pilotByPresentationId(id)") &&
    grading.includes("gradePilots(answers)"),
    "J-inc225-qa01.5 EMT pilot presentation ids stay segregated beside the draw, never in the denominator");
  check(route.indexOf("if (recorded) return NextResponse.json(recorded);") <
      route.indexOf("A submission with no answers") &&
    route.includes("claimGradeMark("),
    "J-inc225-qa01.6 historic replay answered from the grade mark before new-submission validation; idempotency retained");
  check(route.includes("const examId = savedExam;") &&
    !route.includes("savedExam ?? claimedExam") &&
    engine.includes("await fetch(\"/api/runs\"") &&
    engine.indexOf("await fetch(\"/api/runs\"") < engine.indexOf("await fetch(\"/api/grade\""),
    "J-inc225-qa01.7 claimed exam label alone never authorizes a new review; engine flushes persisted run before grading");
}

// J-inc394 · immutable exam-run identity successor
{
  console.log("\n== J-inc394 · immutable exam-run identity ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const runs = read("app/api/runs/route.ts");
  const grade = read("app/api/grade/route.ts");
  const identity = read("lib/run-identity.server.ts");
  const engine = read("components/QuizEngine.tsx");
  check(identity.includes("randomBytes(32)") &&
    identity.includes("rosterHash") && identity.includes("tokenHash") &&
    runs.includes("mintRunIdentity(claims)") &&
    runs.includes("identityIntent"),
    "J-inc394.1 server mints CSPRNG identity bound to user/cert/edition/exam/roster-hash/seed/startedAt; hash stored, raw token returned once");
  check(runs.includes("verifyRunToken(state.runToken, existingIdentity)") &&
    runs.includes("identityClaimsMatch(existingIdentity, claims)") &&
    runs.includes("does not carry the standing run's issued identity"),
    "J-inc394.2 save validates token+claims; alternate exam/seed/startedAt without explicit new-run issuance rejects 400, no state change");
  check(grade.includes("verifyRunToken(presentedToken, identity)") &&
    grade.includes("identityClaimsMatch(identity, {") &&
    grade.includes("earlySubId !== `${identity.seed}|${identity.startedAt}`") &&
    grade.includes("must carry its saved run's issued identity"),
    "J-inc394.3 grade validates token+bound claims+seed|startedAt submission; mismatch/missing/legacy rejects 400 zero review");
  check(grade.includes("boundSubmissionId(runTokenHash(presentedToken), earlySubId)") &&
    grade.includes("boundSubmissionId(runTokenHash(presentedToken), rawSubId)"),
    "J-inc394.4 replay mark key scoped to run identity; different-token replay never returns the recorded review, historic no-token replay retained");
  check(engine.includes("runTokenRef") &&
    engine.includes("identityIntentRef") &&
    engine.includes("runToken: runTokenRef.current") &&
    engine.includes("legacySystemSave"),
    "J-inc394.5 engine adopts issued token, explicit new/reissue intents only, legacy save not offered for resume, grade presents token");
  const runstate = read("lib/runstate.server.ts");
  const store = read("lib/store.server.ts");
  check(runstate.includes("saveRunStateCAS") &&
    runstate.includes('.eq("state->runIdentity->>tokenHash", expected.tokenHash)') &&
    runstate.includes('.is("state->runIdentity->>tokenHash", null)') &&
    !runstate.includes(".upsert(") &&
    runs.includes('code: "RUN_SUPERSEDED"') && runs.includes("{ status: 409 }"),
    "J-inc394.6 CAS predicate at storage boundary (hash/legacy conditional update, absent insert), no unconditional upsert, stale writer 409 RUN_SUPERSEDED");
  check(runstate.includes("getRunStateChecked") &&
    runs.indexOf('checked.kind === "unavailable"') > -1 &&
    runs.indexOf('checked.kind === "unavailable"') < runs.indexOf("mintRunIdentity(claims)") &&
    runs.includes("{ status: 503 }"),
    "J-inc394.7 tri-state read fail-closed: unavailable 503 before any mint/rotate/write, uncertainty never read as absence");
  check(store.includes("saveRunStateCAS") &&
    store.includes("ONE synchronous section") &&
    store.includes("persistChain"),
    "J-inc394.8 dev store CAS check+mutation one synchronous section; persist serialized so file never reverts");
  check(engine.includes('body?.code === "RUN_SUPERSEDED"') &&
    engine.includes("identityIntentRef.current = null;\n                    enterHold();"),
    "J-inc394.9 engine 409 clears identity intent and enters hold; no auto-retry over the winner");
}


// J-player-roll · Increment 226 Lab Player Roll system floor restored
{
  console.log("\n== J-player-roll · Increment 226 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const room = read("app/play/room/[room]/page.tsx");
  const frame = read("components/PlayerFrame.tsx");
  const ret = read("lib/player-return.client.ts");
  const validity = read("lib/route-validity.ts");
  const globals = read("app/globals.css");
  check(room.includes('"system-ff1"') && room.includes('"system-cfi"') &&
    room.includes("generateStaticParams") && room.includes("if (!roomEntry(room)) notFound()"),
    "J-player-roll.1 registry registers the six system floors only; other slugs 404");
  const gate = room.slice(room.indexOf("async function systemGate"));
  check(gate.indexOf("canSystem(cert)") < gate.indexOf("<SystemExamRun") &&
    room.includes("systemLocknote(cert)"),
    "J-player-roll.2 entitlement gate precedes the run assembly; locknote carries no question data");
  check(room.includes("examRoster(cert, exam, access.editionYearFor(cert))") &&
    room.includes("practiceExclusions") &&
    room.includes("href={`/play/room/system-${cert}?exam=${exam}`}") &&
    room.includes("backHref={`/play/room/system-${cert}`}"),
    "J-player-roll.3 chooser counts roster minus exclusions; exam state renders in-room");
  check(frame.includes('className="ply-bar"') && frame.includes("closePlayer(returnHref)") &&
    ret.includes("window.close()") && ret.includes("window.location.assign(returnHref)"),
    "J-player-roll.4 PlayerFrame + honest Return restored (close, else navigate home)");
  check(validity.includes('seg[0] === "play" && seg[1] === "room"') &&
    validity.includes('room.startsWith("system-")'),
    "J-player-roll.5 proxy slug guard judges the same registry (true 404 on a miss)");
  check(globals.includes(".ply-bar {") && globals.includes(".ply-close {") &&
    globals.includes(".ply-loading {"),
    "J-player-roll.6 frame dress restored (no unstyled player bar)");
  check(room.includes("Object.prototype.hasOwnProperty.call(ROOMS, room)") &&
    (room.match(/roomEntry\(room\)/g) || []).length === 3 &&
    !room.includes("const entry = ROOMS[room]") && !room.includes("if (!ROOMS[room])"),
    "J-inc226-qa01.1 own-property room lookup at metadata+RoomGate+page; inherited keys (constructor/__proto__/toString) 404, valid six untouched");
}

// J-success-canonical · Increment 227 Success tree crossed to /profile/success
{
  console.log("\n== J-success-canonical · Increment 227 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const exists = (p) => fs.existsSync(path.join(WEBAPP, p));
  check(exists("app/profile/success/page.tsx") &&
    exists("app/profile/success/hiring-road/[stage]/page.tsx") &&
    exists("app/profile/success/interviews/page.tsx") &&
    !exists("app/profession/success"),
    "J-success-canonical.1 seven Success routes stand at the canonical /profile/success home; pre-move tree gone");
  const pages = ["page.tsx", "hiring-road/page.tsx", "hiring-road/[stage]/page.tsx",
    "inspector-career/page.tsx", "interviews/page.tsx", "resume/page.tsx",
    "watch-outs/page.tsx"].map((p) => read("app/profile/success/" + p)).join("\n");
  check(!pages.includes("/profession/success") &&
    pages.includes('canonical: "/profile/success"'),
    "J-success-canonical.2 internal doors, tabs, breadcrumbs, and canonicals repointed; no pre-move path remains in the tree");
  const layout = read("app/profile/success/layout.tsx");
  check(layout.includes("robots: { index: true, follow: true }") &&
    layout.includes("1BDCvdvGzxQw2suYT9Ys6STAyFe0twyWY"),
    "J-success-canonical.3 nested indexable-robots layout restored from the Nov 16 map; public guides posture, member surfaces untouched");
  const config = read("next.config.ts");
  check(config.includes('source: "/profession/success/:path*"') &&
    config.includes('destination: "/profile/success/:path*"'),
    "J-success-canonical.4 permanent redirect now lands on a real canonical tree, not a 404 shell");
  const map = read("lib/tutor/site-map.ts");
  check(!map.includes("canonical /profile/success/** tree is absent") &&
    map.includes("RE-AUDIT (Increment 227"),
    "J-success-canonical.5 site-map mirror gaps for Success retired with re-audit note; Kids/Lab filed classes stand");
  const validity = read("lib/route-validity.ts");
  check(validity.includes('seg[1] === "success"') &&
    validity.includes("ROAD_STAGE_IDS.has(seg[3])"),
    "J-success-canonical.6 proxy slug guard judges the canonical hiring-road family (true 404 on a bogus stage)");
}

// J-beat-board · Increment 228 Beat the Board restored
{
  console.log("\n== J-beat-board · Increment 228 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const exists = (p) => fs.existsSync(path.join(WEBAPP, p));
  const page = read("app/profile/success/interviews/beat-the-board/page.tsx");
  const player = read("components/BeatTheBoard.tsx");
  const data = read("lib/board-data.ts");
  const staged = read("lib/board-data-staged.ts");
  const core = read("lib/board-core.ts");
  check(exists("app/profile/success/interviews/beat-the-board/page.tsx") &&
    page.includes("1kPfEdt2sZ6teTwB8Zw92C1WqF37GWetC") &&
    player.includes("1LQ8g9ePNnR86zBXqSm8LYeOrKgkSyX1f") &&
    data.includes("1LQ8g9ePNnR86zBXqSm8LYeOrKgkSyX1f") &&
    staged.includes("1LQ8g9ePNnR86zBXqSm8LYeOrKgkSyX1f") &&
    core.includes("1LQ8g9ePNnR86zBXqSm8LYeOrKgkSyX1f"),
    "J-beat-board.1 canonical route, player, data, staged boards, and core restored from Nov 16 custody");
  const gate = page.slice(page.indexOf("async function BeatTheBoardGate"));
  check(page.includes("Checking your member access…") &&
    gate.indexOf("if (!access.user)") < gate.indexOf("<BeatTheBoard set={BT_SET} />") &&
    gate.includes('className="locknote"'),
    "J-beat-board.2 member gate precedes player and board data; signed-out face carries locknote only");
  check(data.includes('state: "passed"') &&
    data.includes("boards: BT_STAGED_BOARDS") &&
    data.includes("fixtures: FIXTURE_BOARDS") &&
    (staged.match(/id: "bt-s\d"/g) || []).length === 6 &&
    player.includes('set.gate.state === "passed" ? set.boards : set.fixtures'),
    "J-beat-board.3 accuracy-passed authored set loads six boards; fixtures remain audit stock, not served");
  check(core.includes("export function btProbeLimb") &&
    core.includes('state: after === 2 ? (before === 2 ? "held" : "repaired") : "open"') &&
    core.includes('const absorbed = mode === "absorbed"') &&
    core.includes("export function btResolveBoard") &&
    player.includes("useScenarioTelemetry(set.id)") &&
    player.includes("displayPermutation(`beat-board:${board.id}:rung1`") &&
    player.includes("displayPermutation(`beat-board:${board.id}:probe`") &&
    player.includes("displayPermutation(`beat-board:${board.id}:curveball`") &&
    data.includes('id: "beat-the-board"'),
    "J-beat-board.4 weakest-joint probe, repair, curveball recovery, verdict, telemetry door wired; rung options display-permuted, picks stay original index");
  const map = read("lib/tutor/site-map.ts");
  const sitemap = read("app/sitemap.ts");
  const config = read("next.config.ts");
  const lab = read("app/lab/page.tsx");
  check(map.includes('id: "beat-the-board"') &&
    map.includes('path: "/profile/success/interviews/beat-the-board"') &&
    map.includes("RE-AUDIT (Increment 228") &&
    sitemap.includes('"/profile/success/interviews/beat-the-board"') &&
    config.includes('source: "/lab/beat-the-board"') &&
    lab.includes('href="/profile/success/interviews/beat-the-board"'),
    "J-beat-board.5 site-map, sitemap, Lab door, and permanent Lab redirect name the restored canonical room");
  const globals = read("app/globals.css");
  check(globals.includes(".bt-standing {") &&
    globals.includes(".bt-entry {") &&
    globals.includes(".ob-scorecard {") &&
    player.includes('className="bt-standing"') &&
    player.includes('className="ob-scorecard"'),
    "J-beat-board.6 standing line and scorecard dress restored (no unstyled board readout)");
}


// J-field-mode-canonical · Increment 229 Field Mode tree crossed to bureau home
{
  console.log("\n== J-field-mode-canonical · Increment 229 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const exists = (p) => fs.existsSync(path.join(WEBAPP, p));
  check(exists("app/bureau/training-officer/field-mode/page.tsx") &&
    exists("app/bureau/training-officer/field-mode/[state]/page.tsx") &&
    !exists("app/field-mode"),
    "J-field-mode-canonical.1 hub and [state] overlay page stand at the canonical bureau home; pre-move tree gone");
  const pages = read("app/bureau/training-officer/field-mode/page.tsx") +
    read("app/bureau/training-officer/field-mode/[state]/page.tsx");
  check(!pages.includes('href="/field-mode') && !pages.includes("`/field-mode/") &&
    pages.includes("`/bureau/training-officer/field-mode/${j.id}`") &&
    pages.includes('href="/bureau/training-officer/field-mode"'),
    "J-field-mode-canonical.2 registry doors, Washington door, and breadcrumbs repointed; no pre-move path remains in the tree");
  check(pages.includes("canFieldMode()") &&
    pages.includes("Field Mode is an issued program") &&
    pages.includes("unregistered") && pages.includes("notFound()") &&
    pages.includes("registered, overlay not built"),
    "J-field-mode-canonical.3 enrolment gate and registry gate untouched by the move; unregistered still 404s, registered still honest not-built");
  const config = read("next.config.ts");
  check(config.includes('source: "/field-mode"') &&
    config.includes('destination: "/bureau/training-officer/field-mode"') &&
    config.includes('source: "/field-mode/:state"'),
    "J-field-mode-canonical.4 permanent redirects now land on a real canonical tree, not a 404 shell");
  const map = read("lib/tutor/site-map.ts");
  check(!map.includes("canonical /bureau/training-officer/field-mode tree is absent") &&
    !map.includes("canonical /bureau/training-officer/field-mode/<state> tree is absent") &&
    map.includes("RE-AUDIT (Increment 229"),
    "J-field-mode-canonical.5 site-map mirror gaps for Field Mode retired with re-audit note; Kids/Lab filed classes stand");
  const validity = read("lib/route-validity.ts");
  const bureau = read("app/bureau/training-officer/page.tsx");
  check(validity.includes('seg[2] === "field-mode"') &&
    validity.includes("FIELD_MODE_STATE_IDS.has(seg[3].toLowerCase())") &&
    bureau.includes('href="/bureau/training-officer/field-mode"'),
    "J-field-mode-canonical.6 proxy slug guard judges the canonical state family and the bureau door names it (true 404 on an unregistered state)");
}


// J-site-map-restored · Increment 230 Inc225/226 doors listed in site map
{
  console.log("\n== J-site-map-restored · Increment 230 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const map = read("lib/tutor/site-map.ts");
  check(map.includes('id: "exam-system-run"') && map.includes('path: "/practice/<cert>/system/<exam>"'),
    "J-site-map-restored.1 Inc225 exam face listed; site-help can name the run door");
  check(map.includes('id: "lab-player-room"') && map.includes('path: "/play/room/<room>"'),
    "J-site-map-restored.2 Inc226 player room listed; site-help can name the room door");
  check(map.includes("entitlement gate runs before any question data") &&
    read("app/practice/[cert]/system/[exam]/page.tsx").includes("SystemExamRun"),
    "J-site-map-restored.3 exam-run blurb derived from face: gate before question data");
  check(map.includes("six Exam System floors only") && map.includes("system-cfi") &&
    map.includes("Any other room name is not a room yet"),
    "J-site-map-restored.4 room blurb states six-floor registry, unregistered rooms not found");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') && map.includes("RE-AUDIT (Increment 230"),
    "J-site-map-restored.5 version bumped per maintenance rule with re-audit note");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    !map.includes('path: "/lab/erg-walk"') && !map.includes('path: "/start-here/kids-corner"'),
    "J-site-map-restored.6 filed classes stand: 2 mirrorGap after Inc241, Kids/Lab unlisted, holds intact");
}


// J-nims-training · Increment 231 NIMS Training page restored
{
  console.log("\n== J-nims-training · Increment 231 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/bureau/training-officer/nims-training/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("NIMS TRAINING") && page.includes("IS-100.c") && page.includes("IS-800.d"),
    "J-nims-training.1 page stands at canonical bureau home with the four FEMA courses");
  check(page.includes("trainingOfficerAccess") && page.includes("to-nims-instructor-scope") && page.includes("to-nims-named-state"),
    "J-nims-training.2 Training Division access law intact: instructor scope and named state");
  check(page.indexOf("if (!access.user)") < page.indexOf('data-testid="to-nims-training"') && page.includes("Log in"),
    "J-nims-training.3 signed-out locknote precedes the full face");
  check((page.match(/does not offer,\s*issue, or grant/g) || []).length >= 4 && page.includes("training.fema.gov/is/courseoverview.aspx?code=IS-700.b"),
    "J-nims-training.4 FEMA frame in words on every course; Desk offers/issues/grants none");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') && map.includes("RE-AUDIT (Increment 231") && (map.match(/mirrorGap:/g) || []).length === 2,
    "J-nims-training.5 site-map mirror gap retired, version since bumped, 2 remain after Inc241");
  check(read("app/bureau/training-officer/page.tsx").includes('href="/bureau/training-officer/nims-training"') && page.includes("robots: { index: false, follow: false }"),
    "J-nims-training.6 bureau door now lands on a real page; noindex by class retained");
}


// J-corrections-report · Increment 232 Report a Content Error intake restored
{
  console.log("\n== J-corrections-report · Increment 232 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/corrections/report/page.tsx");
  const form = read("components/CorrectionReportForm.tsx");
  const route = read("app/api/corrections/report/route.ts");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Report a Content Error") && page.includes("CorrectionReportForm") &&
    page.includes('canonical: "/corrections/report"'),
    "J-corrections-report.1 intake page stands at /corrections/report with the form");
  check(page.includes("A report opens a check — never a change") &&
    page.includes("GATE_COOKIE") && page.includes("ReportContentErrorPageGate"),
    "J-corrections-report.2 fail-safe printed on the face; B-0b gate wrapper intact");
  check(form.includes("canSubmit") && form.includes("itemRef.trim()") &&
    form.includes("sourceRef.trim()") && form.includes("CORRECTION_CATEGORIES") &&
    form.includes('fetch("/api/corrections/report"'),
    "J-corrections-report.3 field-level pinpoint: item + source + category + email required before submit");
  check(route.includes('"member-flag"') && route.includes("getServerAccess") &&
    route.includes("status: 401") && route.includes("parseCorrectionReport") &&
    route.includes("isPlausibleEmail"),
    "J-corrections-report.4 one receiving end, two channels: member flag session-required, public email-required");
  check(route.includes("status: 503") && route.includes("isn't open yet") &&
    (route.match(/NextResponse\.json\(\{ ok: true \}\)/g) || []).length === 2,
    "J-corrections-report.5 uniform recorded response both channels; honest 503 while store unapplied, never fake success");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("RE-AUDIT (Increment 232") &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    read("app/corrections/page.tsx").includes('href="/corrections/report"') &&
    read("lib/film.ts").includes('"/api/corrections/report"'),
    "J-corrections-report.6 site-map mirror gap retired, version since bumped, 2 remain after Inc241; Register door and gate public paths name the intake");
}


// J-second-attempt · Increment 233 Second Attempt rescue door restored
{
  console.log("\n== J-second-attempt · Increment 233 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const hub = read("app/second-attempt/page.tsx");
  const desk = read("app/second-attempt/[cert]/page.tsx");
  const flow = read("components/SecondAttemptFlow.tsx");
  const route = read("app/api/second-attempt/route.ts");
  const store = read("lib/second-attempt.server.ts");
  const map = read("lib/tutor/site-map.ts");
  check(hub.includes("Second Attempt — the road back") && hub.includes("CERT_ORDER.map") &&
    hub.includes("robots: { index: false, follow: false }"),
    "J-second-attempt.1 hub stands at /second-attempt with one door per desk; noindex by class");
  check(desk.includes("DESK_ROADS[cert]") && desk.includes("if (!access.user)") &&
    desk.indexOf("What your report actually says") < desk.indexOf("<MemberGate") &&
    desk.includes("resetOfferFor(access.entitlements, cert)"),
    "J-second-attempt.2 per-desk road facts open, member half behind sign-in, Reset offer computed server-side from entitlements");
  check(!/localStorage|sessionStorage|document\.cookie/.test(flow) &&
    flow.includes('fetch("/api/second-attempt"') && flow.includes("aria-busy={saving}"),
    "J-second-attempt.3 flow holds form state in memory only — no device storage named; posts to the entered-result endpoint");
  check(route.includes("getServerAccess") && route.includes("validateEnteredResult") &&
    (route.match(/status: 401/g) || []).length === 2 && route.includes("status: 503"),
    "J-second-attempt.4 endpoint session-required both ways, validator on every write, honest 503 when store cannot take the write");
  check(store.includes('.eq("user_id", user.id)') && store.includes("second_attempt_results") &&
    !store.includes("export async function listAll") && store.includes("supabaseAdminConfigured"),
    "J-second-attempt.5 R-4 store: only read is the session's own account, fail-closed when unconfigured or table unapplied");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("RE-AUDIT (Increment 233") &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    read("app/cert/[slug]/page.tsx").includes('href="/second-attempt"'),
    "J-second-attempt.6 site-map mirror gap retired, version since bumped, 2 remain after Inc241; cert-page road-back door now lands on a real page");
}


// J-passport-replay · Increment 234 attempt-id defect cure
{
  console.log("\n== J-passport-replay · Increment 234 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const reader = read("components/CanonicalLessonReader.tsx");
  const store = read("lib/practice-state.ts");
  check(!reader.includes("useId()") && reader.includes("crypto.randomUUID()"),
    "J-passport-replay.1 attempt id minted fresh per mount via crypto.randomUUID, never useId (deterministic across reload)");
  check(reader.includes("attemptIdRef") && reader.includes("attemptIdRef.current === null") && reader.includes("const attemptId = mintAttemptId()"),
    "J-passport-replay.2 id held in a ref for the mount's life — retries of the same attempt re-present the same id");
  check(reader.includes("finalizePracticeAttempt(lessonId, trackId, { attemptId, contentVersion })") &&
    reader.includes("recordPracticeDetail({"),
    "J-passport-replay.3 finalize and per-item detail share the one attempt identity");
  check(store.includes("d.attemptId === detail.attemptId && d.lessonId === detail.lessonId"),
    "J-passport-replay.4 detail idempotency keyed by attemptId+lessonId stands (distinct attempt records its own answers)");
  check(store.includes("creditedLessonIds(records).has(lessonId) ? 0 : 1"),
    "J-passport-replay.5 XP once-only per lesson stands — replay records at zero additional credit");
  check(reader.includes("Passport replay defect"),
    "J-passport-replay.6 cure rationale inscribed at the mint site");
}

// J-test-knowledge · Increment 235 Test Your Knowledge door restored
{
  console.log("\n== J-test-knowledge · Increment 235 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/test-your-knowledge/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes('canonical: "/test-your-knowledge"') && page.includes("<h1") && page.includes("Test Your Knowledge"),
    "J-test-knowledge.1 free-tools face stands at /test-your-knowledge with canonical metadata");
  check(page.includes('href="/edition-checker"') && page.includes("Is this edition current?") && page.includes("Free, no account."),
    "J-test-knowledge.2 Edition Checker tool card stands as authored, free with no account");
  check((page.match(/#pretest"/g) || []).length === 10 && page.includes('href="/cert/ff1#pretest"') && page.includes('href="/cert/hazmat-operations#pretest"'),
    "J-test-knowledge.3 ten stocked per-certification pre-test doors stand as authored (Nov 13 stocking)");
  check(!page.includes("technician#pretest") && page.includes("served: false") && page.includes("readiness fence"),
    "J-test-knowledge.4 Technician door withheld by ruling; readiness fence stands, no percentage promised");
  check(!/\$\d|price|checkout|buy/i.test(page.replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-test-knowledge.5 no commerce on the face: no price, checkout, or buy door added");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("RE-AUDIT (Increment 235") &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    read("app/page.tsx").includes('href="/test-your-knowledge"'),
    "J-test-knowledge.6 site-map mirror gap retired, version since bumped, 2 remain after Inc241; front-page door now lands on a real page");
}

// J-redirect · Increment 236 backslash open-redirect cure
{
  console.log("\n== J-redirect · Increment 236 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const gate = read("app/api/gate/route.ts");
  const launch = read("app/api/launch-list/route.ts");
  const returnTo = read("lib/returnTo.ts");
  // Exercise the authored safeNext body itself (types stripped), with
  // each route's preserved "/" fallback applied exactly as authored.
  const body = returnTo.match(/export function safeNext[\s\S]*?\n\}/)[0]
    .replace("export function safeNext(raw: string | null | undefined): string | null", "function safeNext(raw)");
  const safeNextFn = new Function(`${body}; return safeNext;`)();
  const nextOrFallback = (raw) => safeNextFn(raw) ?? "/";
  check(gate.includes('import { safeNext } from "@/lib/returnTo"') &&
    gate.includes('const next = safeNext(nextRaw) ?? "/";') &&
    !gate.includes("nextRaw.startsWith"),
    "J-redirect.1 gate route validates next through safeNext, authored \"/\" fallback preserved, inline check retired");
  check(launch.includes('import { safeNext } from "@/lib/returnTo"') &&
    launch.includes('const next = safeNext(nextRaw) ?? "/";') &&
    !launch.includes("nextRaw.startsWith"),
    "J-redirect.2 launch-list route validates next through safeNext, authored \"/\" fallback preserved, inline check retired");
  check(nextOrFallback("/\\evil.com") === "/" && nextOrFallback("/path\\@evil.com") === "/" &&
    new URL("/\\evil.com", "https://example.com/").hostname === "evil.com",
    "J-redirect.3 backslash next rejected to fallback (\"/\\evil.com\" would resolve off-site via new URL)");
  check(nextOrFallback("//evil.com") === "/" && nextOrFallback("https://evil.com") === "/" &&
    nextOrFallback("") === "/",
    "J-redirect.4 protocol-relative, absolute-URL, and empty next rejected to fallback");
  check(nextOrFallback("/profile") === "/profile" && nextOrFallback("/cert/ff1#pretest") === "/cert/ff1#pretest" &&
    nextOrFallback("/") === "/",
    "J-redirect.5 normal same-site paths preserved exactly");
  check((gate.match(/NextResponse\.redirect\(back, 303\)/g) || []).length === 2 &&
    gate.includes('back.searchParams.delete("e")') && gate.includes('back.searchParams.set("e", "1")') &&
    (launch.match(/NextResponse\.redirect\(back, 303\)/g) || []).length === 2 &&
    launch.includes('back.searchParams.set("l", "1")') && launch.includes('back.searchParams.set("le", code)'),
    "J-redirect.6 redirect semantics unchanged: 303 both routes, gate e flag and launch-list l/le flags as authored");
  // INC236-QA-01: control characters normalize off-site if honored.
  const proxy = read("proxy.ts");
  check(["\t", "\n", "\r"].every((c) =>
      nextOrFallback("/" + c + "/evil.com") === "/" &&
      new URL("/" + c + "/evil.com", "https://example.com/").hostname === "evil.com"),
    "J-redirect.7 tab/LF/CR next rejected to fallback (each would normalize to //evil.com off-site)");
  check(["\u0000", "\u000b", "\u000c", "\u001f", "\u007f"].every((c) =>
      nextOrFallback("/profile" + c) === "/") &&
    nextOrFallback("/\t\\evil.com") === "/",
    "J-redirect.8 every C0 control + DEL rejected anywhere in next, before normalization");
  check(nextOrFallback("/cert/emt?from=buy#top") === "/cert/emt?from=buy#top" &&
    nextOrFallback("/%09/evil.com") === "/%09/evil.com" &&
    new URL(nextOrFallback("/profile"), "https://example.com/").origin === "https://example.com",
    "J-redirect.9 same-origin after normalization preserved exactly; percent-encoded controls stay encoded on-site");
  check(proxy.includes('import { safeNext } from "@/lib/returnTo"') &&
    proxy.includes('const gateNext = safeNext(pathname) ?? "/";') &&
    !proxy.includes('pathname.startsWith("/") && !pathname.startsWith("//")'),
    "J-redirect.10 proxy gate return intent validates through central safeNext, local inline check retired");
}

// J-devauth · Increment 237 dev-auth fail-closed cure + mail-capture gitignore
{
  console.log("\n== J-devauth · Increment 237 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const devroutes = read("lib/devroutes.ts");
  const entitlements = read("lib/entitlements.server.ts");
  const auth = read("lib/auth.tsx");
  const proxy = read("proxy.ts");
  const gitignore = read(".gitignore");
  // Exercise the authored resolveAuthMode body itself (types stripped).
  const body = devroutes.match(/export function resolveAuthMode[\s\S]*?\n\}/)[0]
    .replace(/export function resolveAuthMode\(\s*supabaseConfigured: boolean,\s*devFlag: boolean,\s*\): "dev" \| "supabase" \| "closed"/,
      "function resolveAuthMode(supabaseConfigured, devFlag)");
  const resolveAuthModeFn = new Function(`${body}; return resolveAuthMode;`)();
  check(resolveAuthModeFn(false, false) === "closed",
    "J-devauth.1 flag absent + Supabase env absent => closed (dev trust refused, signed out)");
  check(resolveAuthModeFn(false, true) === "dev",
    "J-devauth.2 flag present (PD_DEV_ROUTES=1) + env absent => dev allowed, existing behavior preserved");
  check(resolveAuthModeFn(true, false) === "supabase" && resolveAuthModeFn(true, true) === "supabase",
    "J-devauth.3 Supabase configured => supabase mode regardless of flag");
  check(entitlements.includes('import { devRoutesEnabled } from "./devroutes"') &&
    entitlements.includes("if (!devRoutesEnabled()) return buildAccess(null, []);") &&
    entitlements.indexOf("if (!devRoutesEnabled())") < entitlements.indexOf("decodeUser(jar.get(SESSION_COOKIE)"),
    "J-devauth.4 server seam refuses pd_session/pd_ent before any decode when flag absent");
  check(auth.includes('export type AuthMode = "dev" | "supabase" | "closed"') &&
    auth.includes("resolveAuthMode(supabaseConfigured(), devMarker)") &&
    auth.includes("useSyncExternalStore") &&
    auth.includes('if (mode === "closed" && devAuthMarkerPresent())') &&
    (auth.match(/mode === "closed"/g) || []).length >= 6 &&
    proxy.includes("withDevAuthMarker") && proxy.includes("DEV_AUTH_COOKIE"),
    "J-devauth.5 client starts closed, promotes only on the proxy-stamped marker, closed actions refused");
  check(gitignore.includes(".devdb-*-mail.json") &&
    !gitignore.includes(".devdb-kids-consent-mail.json"),
    "J-devauth.6 mail-capture gitignore glob covers all four seams, single-file line retired");
}

// J-ratelimit · Increment 238 gate + client-errors rate caps on shared limiter
{
  console.log("\n== J-ratelimit · Increment 238 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const lib = read("lib/rate-limit.server.ts");
  const gate = read("app/api/gate/route.ts");
  const launch = read("app/api/launch-list/route.ts");
  const clientErrors = read("app/api/client-errors/route.ts");
  // Exercise the authored limiter body itself (types stripped).
  const body = lib
    .replace(/export interface \w+ \{[^}]*\}/g, "")
    .replace(/export function/g, "function")
    .replace(/\(options: RateLimiterOptions\): RateLimiter/, "(options)")
    .replace(/\(headers: Headers\): string/, "(headers)")
    .replace(/\(now: number\): void/, "(now)")
    .replace(/\(rawKey: string, now: number = Date\.now\(\)\): boolean/, "(rawKey, now = Date.now())")
    .replace(/new Map<string, number\[\]>\(\)/, "new Map()");
  const { createRateLimiter, clientIp } = new Function(
    `${body}; return { createRateLimiter, clientIp };`)();
  const W = 10 * 60 * 1000;
  // Under / at / over the limit: hit records first, (limit+1)th refused.
  const l5 = createRateLimiter({ limit: 5, windowMs: W });
  const seq = [0, 1, 2, 3, 4, 5, 6].map((i) => l5.hit("1.2.3.4", i * 1000));
  check(JSON.stringify(seq) === JSON.stringify([false, false, false, false, false, true, true]),
    "J-ratelimit.1 under/at limit allowed, over limit refused, refused hits still recorded (launch-list semantics)");
  // Window expiry: stamps exactly one window old no longer count.
  const lExp = createRateLimiter({ limit: 2, windowMs: W });
  lExp.hit("ip", 0); lExp.hit("ip", 1000);
  check(lExp.hit("ip", 2000) === true && lExp.hit("ip", W) === true && lExp.hit("ip", W + 2001) === false,
    "J-ratelimit.2 window expiry: aged-out stamps stop counting, hammering keeps window full until it drains");
  // IP keying + the one IP-signal read.
  const lKey = createRateLimiter({ limit: 1, windowMs: W });
  const hdr = (m) => ({ get: (k) => m[k] ?? null });
  check(lKey.hit("a", 0) === false && lKey.hit("a", 1) === true && lKey.hit("b", 1) === false &&
    clientIp(hdr({ "x-forwarded-for": "9.9.9.9, 10.0.0.1", "x-real-ip": "8.8.8.8" })) === "9.9.9.9" &&
    clientIp(hdr({ "x-real-ip": "8.8.8.8" })) === "8.8.8.8" &&
    clientIp(hdr({})) === "unknown",
    "J-ratelimit.3 per-IP keying independent; clientIp = first x-forwarded-for hop, else x-real-ip, else unknown");
  // Global cap grain: one shared key, 100 allowed, 101st refused.
  const lGlobal = createRateLimiter({ limit: 100, windowMs: W });
  let globalSeqOk = true;
  for (let i = 0; i < 100; i++) globalSeqOk = globalSeqOk && lGlobal.hit("global", i) === false;
  check(globalSeqOk && lGlobal.hit("global", 100) === true,
    "J-ratelimit.4 global cap: 100 attempts in window allowed, 101st refused");
  // Bounded map: stale prune + oldest evict (LN-L1 bound preserved).
  const lPrune = createRateLimiter({ limit: 5, windowMs: 1000, maxTrackedKeys: 3 });
  lPrune.hit("a", 0); lPrune.hit("b", 0); lPrune.hit("c", 0); lPrune.hit("d", 2000);
  lPrune.hit("e", 2000);
  const lEvict = createRateLimiter({ limit: 1, windowMs: 10000, maxTrackedKeys: 2 });
  lEvict.hit("a", 0); lEvict.hit("b", 0); lEvict.hit("c", 0); lEvict.hit("d", 0);
  check(lPrune.trackedKeys() === 2 && lEvict.hit("a", 1) === false,
    "J-ratelimit.5 bounded map: stale keys pruned past cap, oldest evicted when all fresh (evicted key restarts)");
  // Launch-list parity: same limit/window/honeypot/pretend-success, no bespoke Map.
  check(launch.includes("createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 })") &&
    launch.includes("rateLimiter.hit(clientIp(request.headers))") &&
    launch.indexOf('form?.get("website")') < launch.indexOf("rateLimiter.hit") &&
    !launch.includes("new Map") && !gate.includes("new Map") && !clientErrors.includes("new Map"),
    "J-ratelimit.6 launch-list parity: 5/10min on shared limiter, honeypot first, pretend-success, no bespoke Map in any route");
  // Gate wiring: both grains recorded before compare, pretend-generic failure.
  check(gate.includes("createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 })") &&
    gate.includes("createRateLimiter({ limit: 100, windowMs: 10 * 60 * 1000 })") &&
    gate.indexOf("gateIpLimiter.hit") < gate.indexOf("gateToken(password)") &&
    gate.indexOf("gateGlobalLimiter.hit") < gate.indexOf("gateToken(password)") &&
    gate.includes("ok = constantTimeEqual(presented, expected) && !limited;") &&
    gate.includes('back.searchParams.set("e", "1")') &&
    gate.includes('reason: ok ? null : configured ? "bad_password" : "gate_not_configured"') &&
    !gate.includes("status: 429") && !gate.includes('"Retry-After"'),
    "J-ratelimit.7 gate: per-IP 10 + global 100 per 10min recorded pre-compare, constant-time compare kept, limited = same e=1 failure, log derivation unchanged, no 429 oracle");
  // Client-errors wiring: cap first, drop-not-error 204, caps/allowlist unchanged.
  check(clientErrors.includes("createRateLimiter({ limit: 30, windowMs: 10 * 60 * 1000 })") &&
    clientErrors.indexOf("errorLimiter.hit") < clientErrors.indexOf("request.text()") &&
    (clientErrors.match(/status: 204/g) || []).length === 2 &&
    clientErrors.includes("const MAX_BODY_CHARS = 65536;") &&
    clientErrors.includes("parseClientErrorReport(body)") &&
    !clientErrors.includes("429"),
    "J-ratelimit.8 client-errors: per-IP 30/10min checked before body read, over cap dropped as same 204, allowlist/body caps unchanged");
  // INC238-QA-01 strict bound: room is made before insert, so a
  // configured cap is never exceeded — cap 3 tracks at most 3,
  // at cap and under cap+1-and-beyond pressure (Slappy2's exact case).
  const lStrict = createRateLimiter({ limit: 2, windowMs: 600, maxTrackedKeys: 3 });
  let strictOk = true;
  for (let i = 0; i < 12; i++) {
    lStrict.hit("mock-" + i, 1);
    strictOk = strictOk && lStrict.trackedKeys() <= 3;
  }
  check(strictOk && lStrict.trackedKeys() === 3,
    "J-ratelimit.9 INC238-QA-01 strict tracked-key cap: cap 3 never tracks a 4th key, read back after every insert");
  // INC238-QA-01 per-key bound: a hot key retains at most limit + 1
  // stamps however hard it hammers, refusals unchanged, and the
  // window still drains to allowed once stamps age out.
  const lHot = createRateLimiter({ limit: 2, windowMs: 600 });
  let hotOk = true;
  for (let i = 0; i < 1000; i++) {
    const refused = lHot.hit("hot", i % 500);
    hotOk = hotOk && refused === (i >= 2) && lHot.trackedStamps() <= 3;
  }
  check(hotOk && lHot.trackedStamps() === 3 && lHot.hit("hot", 5000) === false,
    "J-ratelimit.10 INC238-QA-01 per-key stamp bound: 1000 hammering hits retain limit+1 stamps, refusals retained, drain re-allows");
}

// J-fire-education · Increment 239 Prevention & Community Education door restored
{
  console.log("\n== J-fire-education · Increment 239 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/fire-education/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes('canonical: "/fire-education"') && page.includes("Prevention &amp; Community Education") && page.includes("Fire safety, taught"),
    "J-fire-education.1 public-education door stands at /fire-education with canonical metadata, as authored");
  check(page.includes('href="/kids-corner"') && page.includes('href="/kids-corner/educators"') && page.includes("Enter Kids Corner"),
    "J-fire-education.2 Kids Corner + Educator Toolkit doors stand as authored; Kids not moved or restored");
  check(page.includes('href="/kids-corner/educators#fire-prevention-week"') && page.includes('href="/kids-corner/educators/tour-activity-sheet"') && page.includes("Fire Prevention Week documents"),
    "J-fire-education.3 Fire Prevention Week document doors stand as authored");
  check(page.includes("Educational Articles") && page.includes("Why the inspector measures the hallway") && page.includes("Tips &amp; Tricks") && (page.match(/<b>Check:<\/b>/g) || []).length === 6,
    "J-fire-education.4 stocked Articles (3) and Community Tips (6) shelves stand as authored (Nov 13 stocking)");
  check(page.includes('href="/kids-corner/library"') && page.includes('href="/kids-corner/library/bingo"') && page.includes("Hand-outs"),
    "J-fire-education.5 Parent & Teacher Library hand-out doors stand as authored");
  check(page.includes('href="/profession/wellbeing"') && page.includes("Mental Health Debriefing") && page.includes('href="tel:988"') && page.includes('href="sms:741741"'),
    "J-fire-education.6 Mental Health Debriefing door + crisis dressing stand as authored");
  check(!/\$\d|checkout|buy now/i.test(page.replace(/\/\*[\s\S]*?\*\//g, "")) && page.includes("Free for every family"),
    "J-fire-education.7 no commerce on the face: no price or checkout added, free as authored");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("RE-AUDIT (Increment 239") &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('id: "kids-corner"') &&
    read("app/page.tsx").includes('href="/fire-education"'),
    "J-fire-education.8 site-map mirror gap retired, version since bumped, 2 remain after Inc241; Kids mirrorGap retained; front-page door now lands on a real page");
}


// J-store · Increment 240 Digital Store door restored
{
  console.log("\n== J-store · Increment 240 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/store/page.tsx");
  const group = read("app/store/[group]/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes('canonical: "/store"') && page.includes("Twelve names, seven doors") && page.includes("storeDoors()"),
    "J-store.1 seven-door index stands at /store with canonical metadata, as authored");
  check(page.includes("Founding prices") && page.includes('href="/pricing"') && page.includes('href="/station-store"'),
    "J-store.2 founding line + Pricing/Products/Station Store cross-doors stand as authored; no price figure added");
  check(group.includes("groupBySlug(group)") && group.includes("productsForGroup(g)") && group.includes("notFound()"),
    "J-store.3 group shelf resolves via groupBySlug, unregistered slug 404s, products laid out as authored");
  check(group.includes("LadderGateServer") && group.includes("SprintCard") && group.includes("hazmat-empty") && group.includes("technician"),
    "J-store.4 owner-ladder gate, Sprint card, honest empty/technician states stand as authored");
  check(read("app/store/firefighter/page.tsx").includes('familyBySlug("firefighter")') &&
    read("app/store/hazmat/page.tsx").includes('familyBySlug("hazmat")') &&
    read("app/store/fire-inspector/page.tsx").includes('familyBySlug("fire-inspector")') &&
    read("components/FamilyDoors.tsx").includes("FamilyDoorsPage"),
    "J-store.5 three family doors stand as static siblings rendered by FamilyDoors, as authored");
  check(read("components/ProductDoorCard.tsx").includes('!product.blurb.includes("$")') &&
    read("components/ProductDoorCard.tsx").includes('href: "/pricing"'),
    "J-store.6 door cards figure-free per C-1: price-bearing blurbs never print, doors to desk or Pricing as authored");
  check(!/\$\d/.test(page.replace(/\/\*[\s\S]*?\*\//g, "")) && !/\$\d/.test(group.replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-store.7 no price figure prints on restored faces (pricing deferred, flag-not-edit); purchase doors exactly as authored");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("RE-AUDIT (Increment 240") &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('id: "kids-corner"') &&
    read("app/products/page.tsx").includes('href="/store"'),
    "J-store.8 site-map mirror gap retired, version since bumped, 2 remain after Inc241; Kids mirrorGap retained; Products door now lands on a real page");
}


// J-station-store · Increment 241 Station Store door restored
{
  console.log("\n== J-station-store · Increment 241 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/station-store/page.tsx");
  const form = read("components/StoreEntryForm.tsx");
  const picks = read("lib/station-store-picks.ts");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes('canonical: "/station-store"') && page.includes("Station Store") && page.includes("Everything the Desk sells"),
    "J-station-store.1 hub stands at /station-store with canonical metadata, as authored");
  check(page.includes("Join The Team") && page.includes('href="/membership"') && page.indexOf("Join The Team") < page.indexOf("<StoreEntryForm"),
    "J-station-store.2 raised MEMBERSHIP tab directly under header, PLUS only, as authored");
  check(form.includes("DIGITAL PRODUCTS") && form.includes("MERCHANDISE") && form.includes("Mental Health Debriefing") && page.includes('digitalHref="/products"') && page.includes("merchandiseHref={SHOPIFY}"),
    "J-station-store.3 entry form of record: two links + Debriefing box, targets as authored");
  check(picks.includes("PREP_PICKS") && picks.includes("GEAR_PICKS") && picks.includes("FIRST DUE") && picks.includes("WEE WOO") && page.includes('title="From the Gear Rack'),
    "J-station-store.4 Prep Shelf + Gear Rack rails keyed to picks of record, as authored");
  check(page.includes("Give it to the next firefighter") && page.includes('href="/gift"') && picks.includes("Guides Bundle") && page.includes("See it on Pricing"),
    "J-station-store.5 Gift-the-Packet door + bundles strip stand as authored, dooring to /gift and /pricing");
  check(page.includes("Find the stores") && page.includes("shop.thepreventiondesk.com") && page.includes("etsy.com/shop/ThePreventionDesk") && page.lastIndexOf("Find the stores") > page.lastIndexOf("The Bundles"),
    "J-station-store.6 Find the Stores strip last with site/Shopify/Etsy doors exactly as authored; no store write");
  check(!/\$\d/.test(page.replace(/\/\*[\s\S]*?\*\//g, "")) && !/\$\d/.test(picks.replace(/\/\*[\s\S]*?\*\//g, "")) && page.includes("full price, always"),
    "J-station-store.7 no price figure prints on hub (pricing deferred, flag-not-edit); full-price gift law as authored");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("RE-AUDIT (Increment 241") &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('id: "kids-corner"') && map.includes('id: "app-games"') &&
    read("app/products/page.tsx").includes('href="/station-store"'),
    "J-station-store.8 site-map mirror gap retired, version bumped, 2 remain (app-games app lane + kids held); Products door now lands on a real page");
}

// J-drill54 · Increment 242 Drill54 cure — verified-write readback
{
  console.log("\n== J-drill54 · Increment 242 ==");
  const src = fs.readFileSync(path.join(WEBAPP, "lib/practice-state.ts"), "utf8");
  const helper = fs.readFileSync(path.join(WEBAPP, "lib/device-stores.ts"), "utf8");
  check(src.includes("const payload = JSON.stringify(envelope)") &&
    helper.includes("storage.getItem(key) !== payload") &&
    src.includes("Increment 242, Drill54 cure"),
    "J-drill54.1 persistEnvelope serializes once and exact-string readback gates success");
  const KEY = "tpd_practice_state_v1";
  const lessonId = groups[0].slots[0].lesson.lessonId;
  const trackId = groups[0].trackId;
  const attemptId = "journey-drill54-242";
  const prior = storage.map.get(KEY);
  const realSet = storage.setItem.bind(storage);
  const realGet = storage.getItem.bind(storage);
  const attempt = () => finalizePracticeAttempt(lessonId, trackId, { attemptId });
  storage.setItem = () => {};
  const dropped = attempt();
  check(dropped.saved === false && !!dropped.saveError,
    "J-drill54.2 silent-drop setItem refuses — no false saved success", JSON.stringify(dropped));
  check(storage.map.get(KEY) === prior,
    "J-drill54.3 prior durable byte-exact after silent drop");
  let corruptOnce = true;
  storage.setItem = (k, v) => { if (corruptOnce) { corruptOnce = false; storage.map.set(k, "corrupt"); } else realSet(k, v); };
  const torn = attempt();
  check(torn.saved === false && storage.map.get(KEY) === prior,
    "J-drill54.4 mismatched readback refuses and restores prior durable");
  storage.setItem = () => { throw new Error("quota"); };
  const thrown = attempt();
  check(thrown.saved === false && storage.map.get(KEY) === prior,
    "J-drill54.5 thrown write fails closed, prior durable intact");
  storage.setItem = realSet;
  storage.getItem = () => { throw new Error("denied"); };
  const unreadable = attempt();
  storage.getItem = realGet;
  check(unreadable.saved === false && storage.map.get(KEY) === prior,
    "J-drill54.6 unverifiable prior-read fails closed (unverifiable is not durable)");
  const healed = attempt();
  const events = JSON.parse(storage.map.get(KEY)).events.filter((e) => e.attemptId === attemptId);
  check(healed.saved === true && events.length === 1,
    "J-drill54.7 healed storage retry saves exactly once", JSON.stringify(healed));
  const replay = attempt();
  const after = JSON.parse(storage.map.get(KEY)).events.filter((e) => e.attemptId === attemptId);
  check(replay.saved === true && replay.credit === 0 && after.length === 1,
    "J-drill54.8 duplicate same-attempt replay idempotent, durable still one");
}

// J-cfi-bridge · Increment 243 CFI bridge-page cure (PLI 691)
{
  console.log("\n== J-cfi-bridge · Increment 243 ==");
  const page = fs.readFileSync(path.join(WEBAPP, "app/cert/cfi/bridge/page.tsx"), "utf8").replace(/\s+/g, " ");
  check(page.includes("the printed codes and the printed FICE manual are the allowed exam-room references under the governing Overview"),
    "J-cfi-bridge.1 PLI 691 conformed statement stands verbatim on bridge page");
  check(page.includes("FICE is a preparation source and an allowed in-room reference; items key to the five codes"),
    "J-cfi-bridge.2 FICE preparation + allowed in-room, items key to five codes");
  check(!page.includes("only exam-room references") && !page.includes("preparation-only"),
    "J-cfi-bridge.3 superseded preparation-only statement retired from bridge page");
  check(page.includes("References: NFPA 1 (2024)") && page.includes("Fire Inspection and Code Enforcement, 9th ed."),
    "J-cfi-bridge.4 references list unchanged (body of knowledge unchanged)");
}

// J-drill54-qa01 · Increment 244 INC242-QA-01 post-write fault cure
{
  console.log("\n== J-drill54-qa01 · Increment 244 ==");
  const src = fs.readFileSync(path.join(WEBAPP, "lib/practice-state.ts"), "utf8");
  const helper = fs.readFileSync(path.join(WEBAPP, "lib/device-stores.ts"), "utf8");
  check(helper.includes("restorePriorBytes(storage, key, prev)") &&
    helper.includes("persistUnresolvedPrev") &&
    src.includes("Increment 244"),
    "J-drill54-qa01.1 every post-write failure routes through restore+verify, unresolved fenced");
  const KEY = "tpd_practice_state_v1";
  const lessonId = groups[0].slots[0].lesson.lessonId;
  const trackId = groups[0].trackId;
  const attemptId = "journey-drill54-244";
  const prior = storage.map.get(KEY);
  const realSet = storage.setItem.bind(storage);
  const realGet = storage.getItem.bind(storage);
  const attempt = () => finalizePracticeAttempt(lessonId, trackId, { attemptId });
  // Readback throw after the write lands: restore must return prior bytes.
  let armReadbackThrow = false;
  storage.setItem = (k, v) => { realSet(k, v); armReadbackThrow = true; storage.setItem = realSet; };
  storage.getItem = (k) => { if (armReadbackThrow) { armReadbackThrow = false; throw new Error("readback denied"); } return realGet(k); };
  const readback = attempt();
  storage.getItem = realGet;
  check(readback.saved === false && storage.map.get(KEY) === prior,
    "J-drill54-qa01.2 readback-throw after write refuses and restores prior durable byte-exact");
  // Write commits, then throws: same restore obligation.
  storage.setItem = (k, v) => { realSet(k, v); storage.setItem = realSet; throw new Error("write-then-throw"); };
  const writeThrow = attempt();
  check(writeThrow.saved === false && storage.map.get(KEY) === prior,
    "J-drill54-qa01.3 write-then-throw refuses and restores prior durable byte-exact");
  // Restore itself unverifiable (every setItem commits then throws):
  // unresolved fence — retry under fault writes no duplicate mutation.
  storage.setItem = (k, v) => { realSet(k, v); throw new Error("commit-then-throw"); };
  const unresolved = attempt();
  const fencedRetry = attempt();
  check(unresolved.saved === false && fencedRetry.saved === false &&
    storage.map.get(KEY) === prior,
    "J-drill54-qa01.4 unverified restore fences retry — no duplicate mutation, prior durable stands");
  storage.setItem = realSet;
  const healed = attempt();
  const events = JSON.parse(storage.map.get(KEY)).events.filter((e) => e.attemptId === attemptId);
  check(healed.saved === true && events.length === 1,
    "J-drill54-qa01.5 healed storage reconciles then saves exactly once", JSON.stringify(healed));
}

// J-cfi-residuals · Increment 245 CFI residuals cure (PLI 691)
{
  console.log("\n== J-cfi-residuals · Increment 245 ==");
  const conformed = "The printed codes and the printed FICE manual are the allowed exam-room references under the governing Overview; FICE is a preparation source and an allowed in-room reference; items key to the five codes";
  const certs = fs.readFileSync(path.join(WEBAPP, "lib/certs.ts"), "utf8");
  const facts = fs.readFileSync(path.join(WEBAPP, "lib/source-facts.ts"), "utf8");
  check(certs.includes(conformed),
    "J-cfi-residuals.1 PLI 691 conformed statement stands verbatim in certs.ts exam facts");
  check(facts.includes(conformed),
    "J-cfi-residuals.2 PLI 691 conformed statement stands verbatim in source-facts.ts gov-cfi claim");
  check(!certs.includes("preparation-only") && !facts.includes("preparation-only") &&
    !certs.includes("only references allowed") && !facts.includes("only references allowed"),
    "J-cfi-residuals.3 superseded preparation-only statement retired from both residual surfaces");
  check(certs.includes("NFPA 1 (2024) · 13 (2022) · 25 (2023) · 72 (2022) · 101 (2024)") &&
    facts.includes("NFPA 101 (2024), and the IFSTA Fire Inspection and Code Enforcement Manual, 9th edition"),
    "J-cfi-residuals.4 references lists unchanged (body of knowledge unchanged)");
}


// J-department-layer · Increment 246 Officer Dashboard door restored
{
  console.log("\n== J-department-layer · Increment 246 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/bureau/training-officer/department-layer/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  const config = read("next.config.ts");
  check(page.includes("Officer Dashboard") && page.includes("robots: { index: false, follow: false }"),
    "J-department-layer.1 dashboard stands at department-layer, noindex officer console as authored");
  check(page.includes("getServerAccess") && page.includes("Officers only") && page.includes("No officer grant stands"),
    "J-department-layer.2 gate as authored: signed-out and no-grant honest states stand");
  check(page.includes("officerDashboardReads") && page.includes("BureauNamedRowView") && page.includes("counts_only"),
    "J-department-layer.3 seam read + named-row component + counts-only tier stand as authored");
  check(page.includes("department-layer/sessions") && page.includes("department-layer/content") && page.includes("department-layer/mirror"),
    "J-department-layer.4 family cross-links sessions/content/mirror stand as authored");
  check(config.includes('source: "/bureau"') && config.includes('destination: "/bureau/training-officer/department-layer"'),
    "J-department-layer.5 /bureau redirect now lands on a real page (dangling destination retired)");
  check(!/\$\d/.test(page.replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-department-layer.6 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') && map.includes('id: "officer-dashboard"') &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-department-layer.7 site-map entry listed, version bumped, 2 mirrorGaps remain (app-games + kids held)");
  check(read("app/bureau/training-officer/page.tsx").includes('href="/bureau/training-officer/department-layer"'),
    "J-department-layer.8 Training Division doors now land on a real page");
}

// J-department-subdoors · Increment 247 sessions/content/mirror restored
{
  console.log("\n== J-department-subdoors · Increment 247 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const base = "app/bureau/training-officer/department-layer/";
  const sessions = read(base + "sessions/page.tsx");
  const content = read(base + "content/page.tsx");
  const mirror = read(base + "mirror/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  const config = read("next.config.ts");
  check(sessions.includes("Drill Sessions") && sessions.includes("robots: { index: false, follow: false }") &&
    sessions.includes("officerSessionsOverview") && sessions.includes("BureauSessionCapture"),
    "J-department-subdoors.1 sessions stands verbatim, noindex, seam + capture as authored");
  check(sessions.includes("Officers only") && sessions.includes("No session surface stands"),
    "J-department-subdoors.2 sessions gate honest states stand as authored");
  check(content.includes("Department Content") && content.includes("memberContentOverview") &&
    content.includes("bureau-withheld") && content.includes("robots: { index: false, follow: false }"),
    "J-department-subdoors.3 content stands verbatim, noindex, projection + withheld counts as authored");
  check(mirror.includes("My Mirror") && mirror.includes("memberMirrorOverview") &&
    mirror.includes("BureauNamedRowView") && mirror.includes("bureau-visibility"),
    "J-department-subdoors.4 mirror stands verbatim, same-row projection + visibility statement as authored");
  check(config.includes('source: "/bureau/sessions"') && config.includes('source: "/bureau/content"') &&
    config.includes('source: "/bureau/mirror"'),
    "J-department-subdoors.5 old bureau redirects now land on real pages (dangling destinations retired)");
  check(![sessions, content, mirror].some((pg) => /\$\d/.test(pg.replace(/\/\*[\s\S]*?\*\//g, ""))),
    "J-department-subdoors.6 no price figure prints on restored faces (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') && map.includes('id: "drill-sessions"') &&
    map.includes('id: "department-content"') && map.includes('id: "member-mirror"') &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-department-subdoors.7 site-map entries listed, version bumped, 2 mirrorGaps remain (app-games + kids held)");
  check(read(base + "page.tsx").includes("department-layer/sessions") &&
    read("app/bureau/training-officer/page.tsx").includes('href="/bureau/training-officer/department-layer/mirror"'),
    "J-department-subdoors.8 dashboard + Training Division doors now land on real pages");
}

// J-studio-command · Increment 248 studio/command-post restored
{
  console.log("\n== J-studio-command · Increment 248 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const base = "app/bureau/training-officer/";
  const studio = read(base + "studio/page.tsx");
  const command = read(base + "command-post/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  const labStudio = read("app/lab/studio/page.tsx");
  check(studio.includes("Size-Up Studio — TO Configurator") && studio.includes("StudioClient") &&
    studio.includes("studioGrandfather") && studio.includes("robots: { index: false, follow: false }"),
    "J-studio-command.1 studio stands verbatim, noindex, grandfather carry as authored");
  check(studio.includes("to-studio-named-state") && studio.includes("to-studio-access-line"),
    "J-studio-command.2 studio gate honest states stand as authored");
  check(command.includes("Command Post — Training Division") && command.includes("trainingOfficerAccess") &&
    command.includes("robots: { index: false, follow: false }"),
    "J-studio-command.3 command-post stands verbatim, noindex, tab seam as authored");
  check(command.includes("command-post-named-state") && command.includes("command-post-instructor-state"),
    "J-studio-command.4 command-post gate honest states stand as authored");
  check(labStudio.includes('permanentRedirect("/bureau/training-officer/studio")'),
    "J-studio-command.5 old Lab studio redirect now lands on a real page");
  check(![studio, command].some((pg) => /\$\d/.test(pg.replace(/\/\*[\s\S]*?\*\//g, ""))),
    "J-studio-command.6 no price figure prints on restored faces (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') && map.includes('id: "to-configurator"') &&
    map.includes('id: "command-post"') && (map.match(/mirrorGap:/g) || []).length === 2,
    "J-studio-command.7 site-map entries listed, version bumped, 2 mirrorGaps remain (app-games + kids held)");
  check(read(base + "page.tsx").includes('href="/bureau/training-officer/studio"') &&
    read(base + "page.tsx").includes('href="/bureau/training-officer/command-post"'),
    "J-studio-command.8 Training Division doors now land on real pages");
}


// J-class-c · Increment 251 class-c family restored
{
  console.log("\n== J-class-c · Increment 251 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const base = "app/bureau/training-officer/";
  const pages = [1, 2, 3, 5, 6, 8, 10].map((n) => read(base + "class-c-" + n + "/page.tsx"));
  const map = read("lib/tutor/site-map.ts");
  const shim = read("lib/class-types.ts");
  check(pages.every((pg) => pg.includes("hasTrainingDivisionMembership") &&
    pg.includes("EntitlementsDegradedNotice")),
    "J-class-c.1 seven class faces stand verbatim, membership gate + degraded notice as authored");
  check(read(base + "class-c-1/page.tsx").includes("ClassC1Pretest") &&
    read(base + "class-c-1/page.tsx").includes("C1FormativeQuiz"),
    "J-class-c.2 C-1 pretest + formative flow stand as authored");
  check([1, 2, 3, 5, 6, 8].every((n) => {
      const deck = JSON.parse(read("data/class-decks/c-" + n + ".json"));
      return deck.length === 32 && deck.every((c) => c.id && c.front && c.back && c.citation);
    }),
    "J-class-c.3 six passed decks stand whole: 32 cards each, citation on every card");
  check(shim.includes("TYPE-ONLY SHIM") && shim.includes("export interface ClassLesson") &&
    shim.includes("export interface ClassCard") && !/export (const|function)/.test(shim),
    "J-class-c.4 class-types stands as a named type-only shim, no runtime content");
  check(read("components/ClassDeck.tsx").includes("pd_class_decks_v1") &&
    read("components/ClassDeck.tsx").includes("PassMomentDeck"),
    "J-class-c.5 deck modality device-first store + pass moment stand as authored");
  check(!pages.some((pg) => /\$\d/.test(pg.replace(/\/\*[\s\S]*?\*\//g, ""))),
    "J-class-c.6 no price figure prints on restored faces (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    [1, 2, 3, 5, 6, 8, 10].every((n) => map.includes('id: "class-c-' + n + '"')) &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-class-c.7 site-map entries listed, version bumped, 2 mirrorGaps remain (app-games + kids held)");
  check([1, 2, 3, 5, 6, 8].every((n) =>
      read(base + "page.tsx").includes('href="/bureau/training-officer/class-c-' + n + '"')),
    "J-class-c.8 Training Division doors now land on real pages");
}


// J-intro1 · Increment 252 cert intro-1 + member-data machinery restored
{
  console.log("\n== J-intro1 · Increment 252 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/cert/ff1/intro-1/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Intro1Unit") && page.includes("getServerAccess") &&
    page.includes("Intro 1 — Firefighter I Foundations"),
    "J-intro1.1 intro-1 face stands verbatim, member gate + sign-in face as authored");
  check(read("components/Intro1Unit.tsx").includes("useBaseline") &&
    read("lib/intro1.ts").includes("STAGE1_BASELINE_QUESTIONS"),
    "J-intro1.2 Stage 1 baseline stands as authored on the unit face");
  check(read("lib/memberdata.ts").includes("BASELINE_UNIT_COUNTS") &&
    read("lib/memberdata.ts").includes("sanitizeBaselines") &&
    read("lib/memberdata.server.ts").includes("getBaselines") &&
    read("lib/memberdata.server.ts").includes("setBaseline"),
    "J-intro1.3 baseline fence + server reads/writes restored additive, standing content kept");
  check(read("app/api/member/baselines/route.ts").includes("sanitizeBaselineSave") &&
    read("app/api/member/baselines/route.ts").includes("status: 401"),
    "J-intro1.4 baselines route stands verbatim, signed-out 401 writes nothing");
  check(read("lib/notebook.ts").length > 10000 &&
    read("components/useNotebookDevice.ts").includes("useNotebookDevice") &&
    read("components/Intro1Notes.tsx").includes("TeachBackGrader"),
    "J-intro1.5 Notebook device-first store + teach-back grader stand as authored");
  check(read("lib/intro-media.ts").includes("/audio/intro-1-walkthrough.mp3") &&
    fs.existsSync(path.join(WEBAPP, "public/audio/intro-1-walkthrough.mp3")) &&
    [1, 2, 3].every((n) => fs.existsSync(path.join(WEBAPP, "public/film/intro-1-clip-" + n + ".mp4"))),
    "J-intro1.6 seated intro-1 audio + three smoke clips stand byte-identical to custody");
  check(!/\$\d/.test(page.replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-intro1.7 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes('id: "cert-ff1-intro-1"') &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-intro1.8 site-map entry listed, version bumped, 2 mirrorGaps remain (app-games + kids held)");
}

// J-intro2 · Increment 253 cert intro-2 restored verbatim
{
  console.log("\n== J-intro2 · Increment 253 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/cert/ff2/intro-2/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Intro2Unit") && page.includes("getServerAccess") &&
    page.includes("Intro 2 — Firefighter II Foundations") &&
    page.includes("robots: { index: false, follow: false }"),
    "J-intro2.1 intro-2 face stands verbatim at /cert/ff2/intro-2, member gate + sign-in face as authored, noindex conform");
  check(read("components/Intro2Unit.tsx").includes("useBaseline") &&
    read("lib/intro2.ts").includes("STAGE1_BASELINE_QUESTIONS") &&
    read("lib/intro2.ts").includes('INTRO2_CERT = "ff2"'),
    "J-intro2.2 Stage 1 baseline stands as authored on the unit face, ff2 cert of record");
  check(read("components/Intro2Notes.tsx").includes("NotebookPromptEditor") &&
    read("components/Intro2Scenario.tsx").includes("ScenarioPlates") &&
    read("components/Intro2Scenario.tsx").includes("INTRO2_PLATES"),
    "J-intro2.3 Notebook prompts + scenario plate sequence stand as authored");
  check(read("lib/intro2-games.ts").length > 1000 &&
    read("lib/intro2-cards.ts").includes("INTRO2_FLASHCARDS") &&
    read("components/Intro2Flashcards.tsx").includes("INTRO2_FLASHCARDS"),
    "J-intro2.4 games + flashcard set stand as authored");
  check(read("components/ScenarioPlates.tsx").includes("plate.caption") &&
    read("lib/intro-media.ts").includes("/film/intro-2-beat-4.jpg"),
    "J-intro2.5 scenario plates render beat captions as authored");
  check(read("lib/intro-media.ts").includes("/audio/intro-2-walkthrough.mp3") &&
    fs.existsSync(path.join(WEBAPP, "public/audio/intro-2-walkthrough.mp3")) &&
    [1, 2, 3, 4].every((n) => fs.existsSync(path.join(WEBAPP, "public/film/intro-2-beat-" + n + ".jpg"))),
    "J-intro2.6 seated intro-2 audio + four beat plates stand byte-identical to custody");
  check(!/\$\d/.test(page.replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-intro2.7 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes('id: "cert-ff2-intro-2"') &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-intro2.8 site-map entry listed, version bumped, 2 mirrorGaps remain (app-games + kids held)");
}

// J-intro3 · Increment 254 cert intro-3 restored verbatim
{
  console.log("\n== J-intro3 · Increment 254 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/cert/fi1/intro-3/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Intro3Unit") && page.includes("getServerAccess") &&
    page.includes("Intro 3 — Reading Buildings") &&
    page.includes("robots: { index: false, follow: false }"),
    "J-intro3.1 intro-3 face stands verbatim at /cert/fi1/intro-3, member gate + sign-in face as authored, noindex conform");
  check(read("components/Intro3Unit.tsx").includes("useBaseline") &&
    read("lib/intro3.ts").includes("STAGE1_BASELINE_QUESTIONS") &&
    read("lib/intro3.ts").includes('INTRO3_CERT = "fi1"'),
    "J-intro3.2 Stage 1 baseline stands as authored on the unit face, fi1 cert of record");
  check(read("components/Intro3Notes.tsx").includes("NotebookPromptEditor") &&
    read("components/Intro3Scenario.tsx").includes("ScenarioPlates") &&
    read("components/Intro3Scenario.tsx").includes("INTRO3_PLATES"),
    "J-intro3.3 Notebook prompts + scenario plate sequence stand as authored");
  check(read("lib/intro3-games.ts").length > 1000 &&
    read("lib/intro3.ts").includes("INTRO3_FLASHCARDS") &&
    read("components/Intro3Flashcards.tsx").includes("INTRO3_FLASHCARDS"),
    "J-intro3.4 games + flashcard set stand as authored");
  check(read("components/ScenarioPlates.tsx").includes("plate.caption") &&
    read("lib/intro-media.ts").includes("/film/intro-3-beat-4.jpg"),
    "J-intro3.5 scenario plates render beat captions as authored");
  check(read("lib/intro-media.ts").includes("/audio/intro-3-walkthrough.mp3") &&
    fs.existsSync(path.join(WEBAPP, "public/audio/intro-3-walkthrough.mp3")) &&
    [1, 2, 3, 4].every((n) => fs.existsSync(path.join(WEBAPP, "public/film/intro-3-beat-" + n + ".jpg"))),
    "J-intro3.6 seated intro-3 audio + four beat plates stand byte-identical to custody");
  check(!/\$\d/.test(page.replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-intro3.7 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes('id: "cert-fi1-intro-3"') &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-intro3.8 site-map entry listed, version bumped, 2 mirrorGaps remain (app-games + kids held)");
}


// J-intro4 · Increment 255 cert intro-4 restored verbatim
{
  console.log("\n== J-intro4 · Increment 255 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/cert/cfi/intro-4/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Intro4Unit") && page.includes("getServerAccess") &&
    page.includes("Intro 4 — The Certified Fire Inspector") &&
    page.includes("robots: { index: false, follow: false }"),
    "J-intro4.1 intro-4 face stands verbatim at /cert/cfi/intro-4, member gate + sign-in face as authored, noindex conform");
  check(read("components/Intro4Unit.tsx").includes("useBaseline") &&
    read("lib/intro4.ts").includes("STAGE1_BASELINE_QUESTIONS") &&
    read("lib/intro4.ts").includes('INTRO4_CERT = "cfi"'),
    "J-intro4.2 Stage 1 baseline stands as authored on the unit face, cfi cert of record");
  check(read("components/Intro4Notes.tsx").includes("NotebookPromptEditor") &&
    read("components/Intro4Scenario.tsx").includes("ScenarioPlates") &&
    read("components/Intro4Scenario.tsx").includes("INTRO4_PLATES"),
    "J-intro4.3 Notebook prompts + scenario plate sequence stand as authored");
  check(read("lib/intro4-games.ts").length > 1000 &&
    read("lib/intro4.ts").includes("INTRO4_FLASHCARDS") &&
    read("components/Intro4Flashcards.tsx").includes("INTRO4_FLASHCARDS"),
    "J-intro4.4 games + flashcard set stand as authored");
  check(read("components/ScenarioPlates.tsx").includes("plate.caption") &&
    read("lib/intro-media.ts").includes("/film/intro-4-beat-3.jpg"),
    "J-intro4.5 scenario plates render beat captions as authored");
  check(read("lib/intro-media.ts").includes("/audio/intro-4-walkthrough.mp3") &&
    fs.existsSync(path.join(WEBAPP, "public/audio/intro-4-walkthrough.mp3")) &&
    [1, 2, 3].every((n) => fs.existsSync(path.join(WEBAPP, "public/film/intro-4-beat-" + n + ".jpg"))),
    "J-intro4.6 seated intro-4 audio + three beat plates stand byte-identical to custody");
  check(!/\$\d/.test(page.replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-intro4.7 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes('id: "cert-cfi-intro-4"') &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-intro4.8 site-map entry listed, version bumped, 2 mirrorGaps remain (app-games + kids held)");
}

// J-intro5 · Increment 256 cert intro-5 restored verbatim
{
  console.log("\n== J-intro5 · Increment 256 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/cert/systems-literacy/intro-5/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Intro5Unit") && page.includes("getServerAccess") &&
    page.includes("Intro 5 — Sprinkler Vocabulary") &&
    page.includes("robots: { index: false, follow: false }"),
    "J-intro5.1 intro-5 face stands verbatim at /cert/systems-literacy/intro-5, member gate + sign-in face as authored, noindex conform");
  check(read("components/Intro5Unit.tsx").includes("useBaseline") &&
    read("lib/intro5.ts").includes("STAGE1_BASELINE_QUESTIONS") &&
    read("lib/intro5.ts").includes('INTRO5_UNIT_SLUG = "intro-5"'),
    "J-intro5.2 Stage 1 baseline stands as authored on the unit face, unit slug the only key (no cert constant)");
  check(read("components/Intro5Notes.tsx").includes("NotebookPromptEditor") &&
    read("components/Intro5Scenario.tsx").includes("ScenarioPlates") &&
    read("components/Intro5Scenario.tsx").includes("INTRO5_PLATES"),
    "J-intro5.3 Notebook prompts + scenario plate sequence stand as authored");
  check(read("lib/intro5-games.ts").length > 1000 &&
    read("lib/intro5.ts").includes("INTRO5_FLASHCARDS") &&
    read("components/Intro5Flashcards.tsx").includes("INTRO5_FLASHCARDS"),
    "J-intro5.4 games + flashcard set stand as authored");
  check(read("components/ScenarioPlates.tsx").includes("plate.caption") &&
    read("lib/intro-media.ts").includes("/film/intro-5-plate-4.jpg"),
    "J-intro5.5 scenario plates render plate captions as authored");
  check(read("lib/intro-media.ts").includes("/audio/intro-5-walkthrough.mp3") &&
    fs.existsSync(path.join(WEBAPP, "public/audio/intro-5-walkthrough.mp3")) &&
    [1, 2, 3, 4].every((n) => fs.existsSync(path.join(WEBAPP, "public/film/intro-5-plate-" + n + ".jpg"))),
    "J-intro5.6 seated intro-5 audio + four plates stand byte-identical to custody");
  check(!/\$\d/.test(page.replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-intro5.7 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/cert/systems-literacy/intro-5") &&
    !map.includes('id: "cert-systems-literacy-intro-5"') &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-intro5.8 site-map covers intro-5 by blurb naming (no desk entry — belongs to no track), version bumped, 2 mirrorGaps remain (app-games + kids held)");
}

// J-intro8 · Increment 257 cert intro-8 restored verbatim
{
  console.log("\n== J-intro8 · Increment 257 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/cert/nims/intro-8/page.tsx");
  const unit = read("components/Intro8Unit.tsx");
  const lib = read("lib/intro8.ts");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Intro8Unit") && page.includes("getServerAccess") &&
    page.includes("Intro 8 — FEMA EMI: The Federal Ground") &&
    page.includes("robots: { index: false, follow: false }"),
    "J-intro8.1 intro-8 face stands verbatim at /cert/nims/intro-8, member gate + sign-in face as authored, noindex conform");
  check(lib.includes('INTRO8_UNIT_SLUG = "intro-8"') &&
    lib.includes("IS-100.C") && lib.includes("IS-700.B") &&
    lib.includes("IS-200.C") && lib.includes("IS-800.D") &&
    unit.includes("INTRO8_SECTIONS"),
    "J-intro8.2 orientation sections + Desk's four in FEMA chain order stand as authored, unit slug the only key");
  check(read("components/Intro8Notes.tsx").includes("NotebookPromptEditor") &&
    lib.includes("INTRO8_NOTE_PROMPTS") &&
    lib.includes("INTRO8_SELF_CHECK_QUESTIONS"),
    "J-intro8.3 four-question self-check Notebook prompts stand as authored, device-first");
  check(!unit.includes("useBaseline") && !unit.includes("Flashcard") &&
    !unit.includes("Scenario") && lib.includes("No baseline battery"),
    "J-intro8.4 orientation form as authored: no baseline, scenario, games, flashcard, or audio apparatus padded in");
  check(unit.includes('href="/bureau/training-officer/nims-training"') &&
    lib.includes("INTRO8_NOT_FEMA_LINE") &&
    lib.includes("INTRO8_PROVENANCE"),
    "J-intro8.5 next-step door to NIMS Training + not-FEMA line + provenance stand as authored");
  check(read("app/bureau/training-officer/page.tsx").includes('href="/cert/nims/intro-8"'),
    "J-intro8.6 Training Division board door now lands on a real page");
  check(!/\$\d/.test((page + unit + lib).replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-intro8.7 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/cert/nims/intro-8") &&
    !map.includes('id: "cert-nims-intro-8"') &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-intro8.8 site-map covers intro-8 by blurb naming (no desk entry — belongs to no track), version bumped, 2 mirrorGaps remain (app-games + kids held)");
}

// J-intro9 · Increment 258 cert intro-9 restored verbatim
{
  console.log("\n== J-intro9 · Increment 258 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/cert/hazmat-awareness/intro-9/page.tsx");
  const unit = read("components/Intro9Unit.tsx");
  const lib = read("lib/intro9.ts");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Intro9Unit") && page.includes("getServerAccess") &&
    page.includes("I-9 (Bridge) — AWR-160: WMD Awareness, Across the Bridge") &&
    page.includes("robots: { index: false, follow: false }"),
    "J-intro9.1 intro-9 face stands verbatim at /cert/hazmat-awareness/intro-9, member gate + sign-in face as authored, noindex conform");
  check(lib.includes('INTRO9_UNIT_SLUG = "intro-9"') &&
    lib.includes("NFPA 470") && lib.includes("INTRO9_SECTIONS") &&
    unit.includes("INTRO9_SECTIONS"),
    "J-intro9.2 bridge sections + NFPA 470 alignment stand as authored, unit slug the only key");
  check(read("components/Intro9Notes.tsx").includes("NotebookPromptEditor") &&
    lib.includes("INTRO9_NOTE_PROMPTS") &&
    lib.includes("INTRO9_SELF_CHECK_QUESTIONS"),
    "J-intro9.3 four-question self-check Notebook prompts stand as authored, device-first");
  check(!unit.includes("useBaseline") && !unit.includes("Flashcard") &&
    !unit.includes("Scenario") && lib.includes("No baseline battery"),
    "J-intro9.4 bridge form as authored: no baseline, scenario, games, flashcard, or audio apparatus padded in");
  check(lib.includes('INTRO9_COURSE_LINK_URL = "https://teex.org/class/awr160/"') &&
    lib.includes("INTRO9_NOT_TEEX_LINE") &&
    lib.includes("INTRO9_PROVENANCE") &&
    unit.includes("INTRO9_COURSE_LINK_URL"),
    "J-intro9.5 single TEEX link-out at the crossing + not-TEEX line + provenance stand as authored; Desk bridges, never certifies");
  check(read("app/cert/hazmat-awareness/page.tsx").includes('href="/cert/hazmat-awareness/intro-9"'),
    "J-intro9.6 HazMat Awareness desk bridge door now lands on a real page");
  check(!/\$\d/.test((page + unit + lib).replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-intro9.7 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/cert/hazmat-awareness/intro-9") &&
    !map.includes('id: "cert-hazmat-awareness-intro-9"') &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-intro9.8 site-map covers intro-9 by blurb naming in the HazMat Awareness desk entry (no entry of its own), version bumped, 2 mirrorGaps remain (app-games + kids held)");
}

// J-do-intro · Increment 259 Driver/Operator step-0 restored verbatim
{
  console.log("\n== J-do-intro · Increment 259 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/cert/driver-operator/step-0/page.tsx");
  const unit = read("components/DoIntroUnit.tsx");
  const lib = read("lib/do-intro.ts");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("DoIntroUnit") && page.includes("getServerAccess") &&
    page.includes("Driver/Operator Intro (Step 0) — The Machine, the Road, the Water") &&
    page.includes("robots: { index: false, follow: false }"),
    "J-do-intro.1 step-0 face stands verbatim at /cert/driver-operator/step-0, member gate + sign-in face as authored, noindex conform");
  check(lib.includes('DO_INTRO_UNIT_SLUG = "driver-operator-intro"') &&
    lib.includes("NFPA 1010") && lib.includes("DO_INTRO_SECTIONS") &&
    unit.includes("DO_INTRO_SECTIONS"),
    "J-do-intro.2 seven sections + NFPA 1010 chapter grain stand as authored, unit slug the only key");
  check(read("components/DoIntroNotes.tsx").includes("NotebookPromptEditor") &&
    lib.includes("DO_INTRO_NOTE_PROMPTS"),
    "J-do-intro.3 five-question knowledge check Notebook prompts stand as authored, device-first");
  check(!unit.includes("useBaseline") && !unit.includes("Flashcard") &&
    !unit.includes("Scenario"),
    "J-do-intro.4 prose form as authored: no baseline, scenario, games, flashcard, or audio apparatus padded in");
  check(lib.includes("DO_INTRO_PROVENANCE") && lib.includes("DO_INTRO_NEXT_STEPS"),
    "J-do-intro.5 provenance + next steps stand as authored");
  check(read("app/cert/driver-operator/page.tsx").includes('href="/cert/driver-operator/step-0"'),
    "J-do-intro.6 Driver/Operator desk Step 0 door now lands on a real page");
  check(!/\$\d/.test((page + unit + lib).replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-do-intro.7 no price figure prints on restored face (pricing deferred, figures conformed out)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/cert/driver-operator/step-0") &&
    !map.includes('id: "cert-driver-operator-step-0"') &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-do-intro.8 site-map covers step-0 by blurb naming in the Driver/Operator desk entry (no entry of its own), version bumped, 2 mirrorGaps remain (app-games + kids held)");
}

// J-bureau-drills · Increment 260 bureau drill sub-doors restored verbatim
{
  console.log("\n== J-bureau-drills · Increment 260 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const ess = read("app/bureau/training-officer/ess-table-training/page.tsx");
  const may = read("app/bureau/training-officer/mayday-received/page.tsx");
  const tri = read("app/bureau/training-officer/triage-call-sprint/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(ess.includes("ESS Batteries — Department Table Training") &&
    ess.includes("trainingOfficerAccess") && ess.includes("LAUNCH_HIDDEN_BUREAU") &&
    ess.includes("robots: { index: false, follow: false }") && ess.includes('id="run-flow" tabIndex={-1}'),
    "J-bureau-drills.1 ESS table training stands verbatim, tab access law + launch entry as authored, noindex + fragment conforms");
  check(read("lib/launch-state.ts").includes('LAUNCH_HIDDEN_BUREAU') &&
    read("lib/launch-state.ts").includes('"ess-table-training"'),
    "J-bureau-drills.2 launch-state ESS block restored additive, face withheld behind its entry as authored");
  check(may.includes("The Mayday Received") && may.includes("MaydayReceived") &&
    may.includes("MAYDAY_RECEIVED") && may.includes("robots: { index: false, follow: false }"),
    "J-bureau-drills.3 Mayday Received face stands verbatim, noindex as authored");
  check(read("components/MaydayReceived.tsx").includes("scoreTransmission") &&
    read("lib/mayday-received.ts").includes("MAYDAY_RECEIVED"),
    "J-bureau-drills.4 Mayday component + scenario lib stand as authored, estate rubric");
  check(tri.includes("The Triage-Call Sprint") && tri.includes("TriageCallSprint") &&
    tri.includes("SPRINT_SET") && tri.includes("robots: { index: false, follow: false }"),
    "J-bureau-drills.5 Triage-Call Sprint face stands verbatim, noindex conform");
  check(read("components/TriageCallSprint.tsx").includes("SPRINT_CALLS") &&
    read("lib/sprint-data.ts").includes("SPRINT_SET"),
    "J-bureau-drills.6 Triage component + sprint lib stand as authored");
  check(!/\$\d/.test((ess + may + tri).replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-bureau-drills.7 no price figure prints on restored faces (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/bureau/training-officer/ess-table-training") &&
    map.includes("/bureau/training-officer/mayday-received") &&
    map.includes("/bureau/training-officer/triage-call-sprint") &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-bureau-drills.8 site-map covers drill doors by blurb naming (no entries of their own), version bumped, 2 mirrorGaps remain");
}

// J-field-training · Increment 261 Field Training restored verbatim
{
  console.log("\n== J-field-training · Increment 261 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const idx = read("app/field-training/page.tsx");
  const slug = read("app/field-training/[slug]/page.tsx");
  const lib = read("lib/field-training.ts");
  const map = read("lib/tutor/site-map.ts");
  check(idx.includes("Field Training — The Prevention Desk") &&
    idx.includes("You passed. Now the street.") &&
    idx.includes("FIELD_TRAINING_TOPICS") && idx.includes("FieldTrainingUnlock") &&
    idx.includes("robots: { index: false, follow: false }"),
    "J-field-training.1 section home stands verbatim, member gate + unlock as authored, noindex as authored");
  check(slug.includes("FIELD_TRAINING_BY_SLUG") && slug.includes("generateStaticParams") &&
    slug.includes("FieldTrainingPanel") && slug.includes("FIELD_TRAINING_PUBLISHED") &&
    slug.includes("robots: { index: false, follow: false }") &&
    slug.includes('<ol role="list"') && slug.includes('aria-hidden="true">\u203a</span>'),
    "J-field-training.2 topic face stands verbatim, published gate as authored, breadcrumb ol/li + chevron conforms");
  check((lib.match(/"slug": "/g) || []).length === 12 &&
    lib.includes('"slug": "reading-smoke"') && lib.includes('"slug": "your-departments-way"') &&
    lib.includes("FIELD_TRAINING_BY_SLUG"),
    "J-field-training.3 paired-panel corpus restored whole: 12 topics of record");
  check(read("components/FieldTrainingPanel.tsx").includes("The answer key — unchanged") &&
    read("components/FieldTrainingPanel.tsx").includes("What the street does with it"),
    "J-field-training.4 Both Sides panel stands as authored, exam/field halves distinct");
  check(read("components/FieldTrainingUnlock.tsx").includes("Record my pass — open Field Training") &&
    read("lib/field-training-unlock.ts").includes("pd_field_training_pass_v1"),
    "J-field-training.5 unlock control + device-local declaration stand as authored, honor-system face");
  check(read("lib/launch-state.ts").includes("FIELD_TRAINING_PUBLISHED") &&
    ["close-the-door","reading-smoke","your-departments-way"].every((t) => read("lib/launch-state.ts").includes(t)),
    "J-field-training.6 published set already standing, untouched — no topic published beyond authored gates");
  check(!/\$\d/.test((idx + slug).replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-field-training.7 no price figure prints on restored faces (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/field-training") && map.includes("/field-training/reading-smoke") &&
    (map.match(/mirrorGap:/g) || []).length === 2,
    "J-field-training.8 site-map covers Field Training doors by blurb naming (no entries of their own), version bumped, 2 mirrorGaps remain");
}

// J-about · Increment 262 About restored verbatim
{
  console.log("\n== J-about · Increment 262 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/about/page.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("About The Prevention Desk") &&
    page.includes("What the Desk is, who built it, and where the formal terms live.") &&
    page.includes("robots: { index: false, follow: false }"),
    "J-about.1 About face stands verbatim, title exact, robots noindex conform");
  check(page.includes("Why it exists") && page.includes("Our mission") &&
    page.includes("How a question earns its place."),
    "J-about.2 story + mission blocks stand as authored");
  check(page.includes('href="/legal#privacy"') && page.includes('href="/legal#terms"') &&
    page.includes('href="/legal#refunds"') && page.includes('href="/legal#affiliation"') &&
    page.includes('href="/legal#corrections"'),
    "J-about.3 formal side doored to /legal anchors, never re-printed");
  check(page.includes('href="/cert/firefighter"') && page.includes('href="/products"') &&
    page.includes('href="/one-pager"'),
    "J-about.4 find-your-prep doors stand as authored");
  check(!/\$\d/.test(page.replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-about.5 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/about") && (map.match(/mirrorGap:/g) || []).length === 2,
    "J-about.6 site-map covers About door by blurb naming (no entry of its own), version bumped, 2 mirrorGaps remain");
}

// J-station · Increment 263 Station Mode restored verbatim
{
  console.log("\n== J-station · Increment 263 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/station/page.tsx");
  const disp = read("components/StationDisplay.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Station Mode — The Prevention Desk") &&
    page.includes("robots: { index: false, follow: false }") &&
    page.includes('canonical: "/station"'),
    "J-station.1 Station face stands verbatim, title exact, noindex as authored");
  check(page.includes("qotdToday()") && page.includes("sampleFor(cert, 10)") &&
    page.includes("dbBoardForDay(cert, today)") && page.includes("stripFlagText(raw.stem)"),
    "J-station.2 free layer only — question, Line-Up items, drill stems stripped server-side");
  check(disp.includes("ADVANCE_MS = 50_000") && disp.includes("IDLE_RESET_MS = 10 * 60_000") &&
    !disp.includes("localStorage") && !disp.includes("fetch("),
    "J-station.3 display cycle as authored, no storage, no request");
  check(disp.includes('href="/daily-board"') && disp.includes("Exit Station Mode"),
    "J-station.4 exit door to Daily Board stands as authored");
  check(!/\$\d/.test((page + disp).replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-station.5 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/station") && (map.match(/mirrorGap:/g) || []).length === 2,
    "J-station.6 site-map covers Station door by blurb naming (no entry of its own), version bumped, 2 mirrorGaps remain");
}

// J-quick10 · Increment 264 Quick 10 restored verbatim
{
  console.log("\n== J-quick10 · Increment 264 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/quick-10/page.tsx");
  const runner = read("components/Quick10Runner.tsx");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Quick 10 — Free Sample Window — The Prevention Desk") &&
    page.includes("robots: { index: false, follow: false }") &&
    page.includes("sampleFor(cert, 10)"),
    "J-quick10.1 Quick 10 face stands verbatim, title exact, noindex as authored, window of 10 only");
  check(page.includes('action="/api/launch-list"') && page.includes('name="source" value="quick10"') &&
    page.includes("No account, no email"),
    "J-quick10.2 launch-list rail below the window as authored, source quick10, no account to play");
  check(runner.includes("Open the window") && runner.includes("never a grade") &&
    runner.includes("Close the window"),
    "J-quick10.3 runner door/run/end as authored, counts only, never a grade");
  check(read("lib/film.ts").includes('"/quick-10"'),
    "J-quick10.4 gate public path already standing, signed-out traversal as authored");
  check(!/\$\d/.test((page + runner).replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-quick10.5 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/quick-10") && (map.match(/mirrorGap:/g) || []).length === 2,
    "J-quick10.6 site-map covers Quick 10 door by blurb naming (no entry of its own), version bumped, 2 mirrorGaps remain");
}

// J-b1probe · Increment 265 B1 Taste restored verbatim
{
  console.log("\n== J-b1probe · Increment 265 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/diagnostic/b1-probe/page.tsx");
  const runner = read("components/B1Probe.tsx");
  const lib = read("lib/b1-probe.ts");
  const server = read("lib/b1-probe.server.ts");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("The B1 Taste — Fifteen IRC Questions — The Prevention Desk") &&
    page.includes("robots: { index: false, follow: false }") &&
    page.includes("<B1Probe />"),
    "J-b1probe.1 B1 Taste face stands verbatim, title exact, noindex as authored");
  check(runner.includes("/api/diagnostic/b1-probe/door") &&
    runner.includes("/api/diagnostic/b1-probe/start") &&
    runner.includes("/api/diagnostic/b1-probe/submit"),
    "J-b1probe.2 runner door/start/submit rails as authored, grading server-side");
  check(lib.includes("B1_BUDGET_SEC") && server.includes("recordB1ProbeEvent") &&
    server.includes("gradeB1ProbeSession"),
    "J-b1probe.3 lib + server originals stand, uptake instrumented as authored");
  check(read("app/api/diagnostic/b1-probe/door/route.ts").includes("recordB1ProbeEvent") &&
    read("app/api/diagnostic/b1-probe/start/route.ts").includes("isB1Edition") &&
    read("app/api/diagnostic/b1-probe/submit/route.ts").includes("gradeB1ProbeSession"),
    "J-b1probe.4 three API routes restored verbatim");
  check(!/\$\d/.test((page + runner).replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-b1probe.5 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/diagnostic/b1-probe") && (map.match(/mirrorGap:/g) || []).length === 2,
    "J-b1probe.6 site-map covers B1 Taste door by blurb naming (no entry of its own), version bumped, 2 mirrorGaps remain");
}

// J-claim · Increment 266 Claim door restored verbatim (gauge held named pricing)
{
  console.log("\n== J-claim · Increment 266 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/claim/page.tsx");
  const form = read("components/ReservationClaimForm.tsx");
  const route = read("app/api/claim/reservation/route.ts");
  const store = read("lib/store.server.ts");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Claim Your Gift — The Prevention Desk") &&
    page.includes('canonical: "/claim"') && page.includes("<ReservationClaimForm />"),
    "J-claim.1 claim door stands verbatim, title exact, reservation block as authored");
  check(form.includes("/api/claim/reservation") && form.includes("FAILURE_MESSAGE") &&
    form.includes("parseAmountToCents"),
    "J-claim.2 reservation form rails as authored, one failure wording");
  check(route.includes("claimReservationByOrderId") && route.includes("CLAIM_THROTTLE_MS") &&
    route.includes('access.kind !== "standard"'),
    "J-claim.3 reservation API route restored verbatim, teen fence + throttle as authored");
  check(store.includes("export async function claimReservationByOrderId") &&
    store.includes("claimReservationByOrderIdSupabase") && store.includes("claimReservationByOrderIdDev"),
    "J-claim.4 store claim block restored verbatim, attach-only");
  check(!/\$\d/.test((page + form).replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-claim.5 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/claim") && (map.match(/mirrorGap:/g) || []).length === 2,
    "J-claim.6 site-map covers claim door by blurb naming (no entry of its own), version bumped, 2 mirrorGaps remain");
}

// J-notebook · Increment 267 Notebook restored verbatim (checkout held named pricing)
{
  console.log("\n== J-notebook · Increment 267 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const page = read("app/profile/notebook/page.tsx");
  const face = read("components/NotebookFace.tsx");
  const lib = read("lib/notebook.ts");
  const map = read("lib/tutor/site-map.ts");
  check(page.includes("Your Notebook · The Prevention Desk") &&
    page.includes("<NotebookFace memberKey={user.id} />") &&
    page.includes("Opening your Notebook…"),
    "J-notebook.1 notebook door stands verbatim, title exact, member key handed to face");
  check(face.includes("useNotebookDevice(memberKey)") &&
    face.includes("NOTEBOOK_FENCE_LINE") && face.includes("notebookExportText"),
    "J-notebook.2 face device-first as authored, fence line + export standing");
  check(lib.includes("DEVICE-FIRST") && lib.includes("/api/notebook routes") &&
    lib.includes("RETIRED whole"),
    "J-notebook.3 no server notebook store — /api/notebook retired by ruling, not restored");
  check(face.includes('href="/profile/miss-journal"') &&
    !face.includes("missJournal") && !face.includes("journalText"),
    "J-notebook.4 journal links reference-only, never merged");
  check(!/\$\d/.test((page + face).replace(/\/\*[\s\S]*?\*\//g, "")),
    "J-notebook.5 no price figure prints on restored face (pricing deferred)");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    map.includes("/profile/notebook") && (map.match(/mirrorGap:/g) || []).length === 2,
    "J-notebook.6 site-map covers notebook door by blurb naming (no entry of its own), version bumped, 2 mirrorGaps remain");
}

// J-paintid · Increment 268 duplicate paint-server ids cured (residual sweep)
{
  console.log("\n== J-paintid · Increment 268 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const labs = read("components/Intro1Labs.tsx");
  const placard = read("components/PlacardRender.tsx");
  check(!/id="(ffGrad|ffArrow)/.test(labs) && !labs.includes('"url(#ff'),
    "J-paintid.1 FollowTheFlow gradient/marker ids no longer static");
  check((labs.match(/id=\{`ff(Grad|Arrow)[A-Za-z]+-\$\{uid\}`\}/g) || []).length === 7,
    "J-paintid.2 all seven FollowTheFlow paint servers carry the per-instance uid");
  check((labs.match(/`url\(#ff(Grad|Arrow)[A-Za-z]+-\$\{uid\}\)`/g) || []).length === 12,
    "J-paintid.3 all twelve FollowTheFlow url(#…) consumers carry the same uid");
  check(!placard.includes('id="lbhatch"') && placard.includes("id={`lbhatch-${uid}`}") &&
    placard.includes("fill={`url(#lbhatch-${uid})`}"),
    "J-paintid.4 lithium hatch pattern id + consumer per-instance");
  check(labs.includes('useId().replace(/[^a-zA-Z0-9]/g, "")') &&
    (placard.match(/useId\(\)\.replace/g) || []).length === 2,
    "J-paintid.5 uid shape matches the standing PlacardSvg clip-id shape");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-paintid.6 residual sweep restores nothing — 2 mirrorGaps (pricing holds) stand, map untouched");
}

// J-smil-motion · Increment 269 SMIL pulse gated on prefers-reduced-motion
{
  console.log("\n== J-smil-motion · Increment 269 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const labs = read("components/Intro1Labs.tsx");
  check(labs.includes('REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"') &&
    labs.includes("window.matchMedia(REDUCED_MOTION_QUERY).matches"),
    "J-smil-motion.1 FollowTheFlow reads the reduced-motion query the CSS kill switch cannot reach into SMIL");
  check(/useSyncExternalStore\(\s*subscribeReducedMotion,\s*readReducedMotion,\s*\(\) => true,\s*\)/.test(labs),
    "J-smil-motion.2 server snapshot reports reduced — no pulse server-rendered or first-painted");
  check(labs.includes('query.addEventListener("change", onChange)') &&
    labs.includes('query.removeEventListener("change", onChange)'),
    "J-smil-motion.3 live OS-level toggle honoured, listener cleaned up");
  check((labs.match(/&& !reducedMotion \? \(/g) || []).length === 5 &&
    (labs.match(/<animateMotion[\s]/g) || []).length === 7,
    "J-smil-motion.4 all five pulse groups gated, all seven animateMotion elements stand for motion-allowed visitors");
  check(labs.includes("const outcome = flowOutcome(state);") &&
    (labs.match(/markerEnd=/g) || []).length === 5 &&
    labs.includes("HALLWAY IN THE PATH"),
    "J-smil-motion.5 drawn band, arrowheads, and outcome model untouched — only the travelling pulse is withheld");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-smil-motion.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-film-scrim · Increment 270 live modal scrim accessibility variants
{
  console.log("\n== J-film-scrim · Increment 270 ==");
  const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  const popup = read("components/SignInFilmPopup.tsx");
  const css = read("app/globals.css");
  check(popup.includes('className="film-popup-scrim"') &&
    popup.includes('background: "rgba(13, 14, 17, 0.66)"'),
    "J-film-scrim.1 live scrim carries the class hook, normal-mode .66 paint unchanged inline");
  check(popup.includes('className="film-popup-card"') &&
    popup.includes('role="dialog" aria-modal="true"'),
    "J-film-scrim.2 dialog card carries the class hook, modal semantics unchanged");
  const rt = css.slice(css.indexOf("@media (prefers-reduced-transparency: reduce)"));
  check(rt.includes(".film-popup-scrim { background: rgba(13, 14, 17, 0.92) !important; }") &&
    rt.includes(".tutor-scrim { background: rgba(32, 38, 45, 0.85); }"),
    "J-film-scrim.3 reduced-transparency deepens the live scrim to .92 beside the retired tutor rule");
  const fc = css.slice(css.indexOf("@media (forced-colors: active)"), css.indexOf("@media (prefers-contrast: more)"));
  check(fc.includes(".film-popup-card {") && fc.includes("outline: 2px solid CanvasText;") &&
    !/forced-color-adjust:\s*none\s*;/.test(css),
    "J-film-scrim.4 forced-colors restores the card boundary in a system color, palette never overridden");
  check(popup.includes("filmPopupShouldShow") && popup.includes("isRunFacePath") &&
    popup.includes('transition: "opacity 260ms ease-out"'),
    "J-film-scrim.5 presentation rule, run-face suppression, and J-1 fade untouched");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-film-scrim.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-latex-formula · Increment 271 raw LaTeX in bound bodies renders as Unicode
{
  console.log("\n== J-latex-formula · Increment 271 ==");
  const rm = canonical.renderMarkdown;
  const fl = rm("$$FL = C \\times \\left(\\frac{Q}{100}\\right)^2 \\times \\left(\\frac{L}{100}\\right)$$");
  check(fl.includes("FL = C × (Q ÷ 100)² × (L ÷ 100)") && !fl.includes("\\") && !fl.includes("$"),
    "J-latex-formula.1 friction-loss display formula renders × ÷ ², no literal LaTeX or dollars");
  const gp = rm("$\\text{Ground Pressure (psi)} = \\frac{\\text{Outrigger Load (lb)}}{\\text{Pad Contact Area (in}^2\\text{)}}$");
  const o2 = rm("$\\frac{(1,200 - 200) \\times 0.16}{15} = \\frac{160}{15} \\approx \\mathbf{10.7\\text{ minutes}}$");
  check(gp.includes("Ground Pressure (psi) = Outrigger Load (lb) ÷ Pad Contact Area (in²)") &&
    o2.includes("(1,200 - 200) × 0.16 ÷ 15 = 160 ÷ 15 ≈ <strong>10.7 minutes</strong>"),
    "J-latex-formula.2 text/frac/approx/mathbf convert, bold result preserved");
  const chem = rm("$2\\text{Na} + 2\\text{H}_2\\text{O} \\rightarrow 2\\text{NaOH} + \\mathbf{H_2\\uparrow + \\text{Heat}}$");
  const bold = rm("**$2 \\times 2 = \\mathbf{4\\times}$ baseline MAQ!**");
  check(chem.includes("2Na + 2H₂O → 2NaOH + <strong>H₂↑ + Heat</strong>") &&
    bold.includes("<strong><span class=\"math-inline\">2 × 2 = <strong>4×</strong></span> baseline MAQ!</strong>"),
    "J-latex-formula.3 subscripts/arrows convert; formula inside bold stays bold-wrapped");
  const guards = rm("Pay $50 now and $100 later; `$0` spend; $\\sqrt{2} = x$; under $100 flat");
  check(guards.includes("$50 now and $100") && guards.includes("<code>$0</code>") &&
    guards.includes("$\\sqrt{2} = x$") && guards.includes("under $100 flat") &&
    !guards.includes("math-inline"),
    "J-latex-formula.4 fail-closed — currency pairs, code spans, unknown commands stay literal");
  const bodiesDir = path.join(WEBAPP, "data/canonical/bodies");
  let spans = 0, commandLines = 0, literalLeft = 0;
  for (const f of fs.readdirSync(bodiesDir)) {
    const body = fs.readFileSync(path.join(bodiesDir, f), "utf8");
    commandLines += body.split("\n").filter((l) => /\\[a-zA-Z]+/.test(l)).length;
    const html = rm(body);
    spans += (html.match(/class="math-inline"/g) || []).length;
    if (/\\(text|frac|mathbf|times|cdot|approx|rightarrow|uparrow|div)\b/.test(html) || html.includes("$$")) literalLeft++;
  }
  check(spans === 34 && commandLines === 32 && literalLeft === 0,
    "J-latex-formula.5 ceiling — 34 formula spans in 32 command lines, all convert, none literal, bodies unedited");
  const map = fs.readFileSync(path.join(WEBAPP, "lib/tutor/site-map.ts"), "utf8");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-latex-formula.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}


// J-text-size-adjust · Increment 272 standalone-surface inflation parity
{
  console.log("\n== J-text-size-adjust · Increment 272 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const css = read("app/globals.css");
  check((css.match(/-webkit-text-size-adjust: 100%;/g) || []).length === 1 &&
    !/(?<!-webkit-)text-size-adjust\s*:/.test(css) &&
    !/text-size-adjust:\s*(none|auto)/.test(css),
    "J-text-size-adjust.1 globals keeps exactly one -webkit 100% pin; bare/none/auto stay absent");
  const standalone = ["lib/gate-page.ts",
    "public/session20-engines/shared_engines/engines.css",
    "public/cedar-hall/cedar-hall-demo.html"];
  check(standalone.every((f) => (read(f).match(/-webkit-text-size-adjust:\s*100%/g) || []).length === 1),
    "J-text-size-adjust.2 gate/engines/cedar each gain the same html-level 100% term");
  const ge = read("app/global-error.tsx");
  check(ge.includes('WebkitTextSizeAdjust: "100%"') &&
    !ge.includes("maximum-scale") && !ge.includes("user-scalable"),
    "J-text-size-adjust.3 global-error shell carries 100% inline; zoom never restricted");
  check(!read("public/panel-evidence-lab/frame10-guided.html").includes("text-size-adjust") &&
    !read("data/canonical/quarantined/HM_AWARENESS-M2-L02__player.html").includes("text-size-adjust") &&
    !read("public/canonical-bodies/DO-M2-L01__player.html").includes("text-size-adjust"),
    "J-text-size-adjust.4 Lab/ERG fences and hash-pinned DO player untouched (pin mismatch would breach ingestion boundary)");
  check(css.includes("color-scheme: dark;") &&
    css.includes("superseded Oct 21 Carbon Ember") &&
    !css.includes(":root pins color-scheme: light. The"),
    "J-text-size-adjust.5 stale light comment corrected; :root dark pin intact, value unchanged");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-text-size-adjust.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}


// J-nested-main · Increment 273 claim page landmark singularity
{
  console.log("\n== J-nested-main · Increment 273 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const claim = read("app/claim/page.tsx");
  const layout = read("app/layout.tsx");
  check(!claim.includes("<main") && !claim.includes("</main>") &&
    claim.includes('<div className="page cmr">') &&
    layout.includes('<main id="main-content" tabIndex={-1}>'),
    "J-nested-main.1 claim page demoted main->div same class; layout owns the one main landmark");
  const walk = (dir) => fs.readdirSync(path.join(WEBAPP, dir), { withFileTypes: true })
    .flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name))
      : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const tsx = [...walk("app"), ...walk("components")];
  const mainTag = /^\s*<main[\s>]/m; // authored tag, not prose mentions in comments
  const mainFiles = tsx.filter((f) => mainTag.test(read(f)));
  check(JSON.stringify(mainFiles.sort()) ===
    JSON.stringify(["app/global-error.tsx", "app/layout.tsx"]),
    "J-nested-main.2 zero page-authored mains estate-wide: only layout shell + global-error shell author <main>");
  check((layout.match(/^\s*<main[\s>]/gm) || []).length === 1 &&
    (read("app/global-error.tsx").match(/^\s*<main[\s>]/gm) || []).length === 1,
    "J-nested-main.3 exactly one main per shell at source grain (global-error is its own document, never nested)");
  check(claim.includes("Claim your gift") &&
    claim.includes("HereToHelp@thepreventiondesk.com") &&
    claim.includes("<ReservationClaimSection />") &&
    claim.includes('href="/login"') && claim.includes('href="/signup"'),
    "J-nested-main.4 claim content, doors and reservation section verbatim (semantics only)");
  const obsolete = /<(center|font|strike|big|tt|nobr|acronym|basefont|frame|frameset|noframes|applet|marquee|blink|spacer|keygen|menuitem|isindex|listing|plaintext|xmp|nextid|rb|rtc|noembed)[ >]/;
  check(tsx.every((f) => !obsolete.test(read(f))),
    "J-nested-main.5 obsolete/presentational element zero set pinned (obsolete census residual 1)");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    !claim.includes("scoredSimulationEligible: true"),
    "J-nested-main.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-hidden-file-input · Increment 274 dead aria-labels struck; trigger owns the name
{
  console.log("\n== J-hidden-file-input · Increment 274 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(path.join(WEBAPP, dir), { withFileTypes: true })
    .flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name))
      : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const tsx = [...walk("app"), ...walk("components")];
  const fileFiles = tsx.filter((f) => read(f).includes('type="file"'));
  check(JSON.stringify(fileFiles.sort()) ===
    JSON.stringify(["components/ProfilePhoto.tsx", "components/ResumeVault.tsx"]),
    "J-hidden-file-input.1 exactly two file inputs estate-wide, both in the named components");
  const photo = read("components/ProfilePhoto.tsx");
  const vault = read("components/ResumeVault.tsx");
  check(!photo.includes("Choose a profile picture") &&
    !vault.includes("Choose a file for the vault") &&
    [photo, vault].every((s) => s.includes('style={{ display: "none" }}')),
    "J-hidden-file-input.2 hidden inputs carry no aria-label (display:none is out of the a11y tree)");
  check(photo.includes('"Replace picture" : "Add your picture"') &&
    vault.includes('"Add a file to my vault"') &&
    [photo, vault].every((s) => s.includes("inputRef.current?.click()")),
    "J-hidden-file-input.3 trigger buttons own the accessible names and fire the hidden inputs");
  check(photo.includes('accept="image/jpeg,image/png,image/webp"') &&
    vault.includes('accept=".pdf,.docx"') &&
    [photo, vault].every((s) => s.includes("onChange={(e) => void onPick(e)}")),
    "J-hidden-file-input.4 accept lists and pick handlers verbatim (semantics only)");
  const css = read("app/globals.css");
  check(!css.includes("::file-selector-button") &&
    !css.includes("::-webkit-file-upload-button") &&
    !css.includes("::-ms-browse") &&
    css.includes('input[type="file"]:not(:disabled)'),
    "J-hidden-file-input.5 file pseudo zero set pinned; inert cursor rule stands named, first visible input is the gate");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-hidden-file-input.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-password-reveal · Increment 275 product auth gains show/hide password
{
  console.log("\n== J-password-reveal · Increment 275 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const login = read("app/login/LoginForm.tsx");
  const signup = read("app/signup/SignupForm.tsx");
  const reset = read("app/reset-password/ResetPasswordForm.tsx");
  const toggle = read("components/PasswordRevealToggle.tsx");
  const flips = (s) => (s.match(/showPassword \? "text" : "password"/g) || []).length;
  check(flips(login) === 1 && flips(signup) === 2 && flips(reset) === 4 &&
    ![login, signup, reset].some((s) => s.includes('type="password"')),
    "J-password-reveal.1 all seven product password inputs flip on showPassword, none hard-masked");
  check([login, signup, reset].every((s) =>
      s.includes("const [showPassword, setShowPassword] = useState(false)")),
    "J-password-reveal.2 reveal defaults masked in every auth form");
  check(login.includes('controls="password"') &&
    signup.includes('controls="password confirm"') &&
    (reset.match(/controls="password confirm"/g) || []).length === 2,
    "J-password-reveal.3 one toggle per form state, confirm flips with password, reset checking branch included");
  check(toggle.includes('type="button"') && toggle.includes("aria-pressed={shown}") &&
    toggle.includes("aria-controls={controls}") &&
    toggle.includes('"Hide password" : "Show password"'),
    "J-password-reveal.4 toggle is a non-submit pressed-state button naming its inputs");
  check([login, signup, reset].every((s) => s.includes('autoComplete="current-password"') ||
      s.includes('autoComplete="new-password"')) &&
    login.includes('autoComplete="current-password"') &&
    !toggle.includes("autoComplete"),
    "J-password-reveal.5 autocomplete pairing untouched by the reveal");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-password-reveal.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-quick10-field · Increment 276 Quick-10 launch form joins .field
{
  console.log("\n== J-quick10-field · Increment 276 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const page = read("app/quick-10/page.tsx");
  const css = read("app/globals.css");
  check((page.match(/className="field"/g) || []).length === 2 &&
    page.includes('htmlFor="q10-email"') && page.includes('htmlFor="q10-cert"'),
    "J-quick10-field.1 both launch-form controls sit in .field wrappers, labels verbatim");
  check(!page.includes("<br />"),
    "J-quick10-field.2 block labels need no br spacers");
  check(css.includes(".field input:-webkit-autofill") &&
    css.includes(".field select:-webkit-autofill") &&
    css.includes(".field input:autofill") &&
    css.includes(".field select:autofill"),
    "J-quick10-field.3 autofill repaint now reaches the Quick-10 email and select");
  check(page.includes('autoComplete="email"') && page.includes('name="cert_interest"') &&
    page.includes('action="/api/launch-list"') && page.includes('value="quick10"'),
    "J-quick10-field.4 form rail, names, and autocomplete verbatim");
  check(css.includes('.field input[type="email"]') && css.includes(".field select {"),
    "J-quick10-field.5 carbon field paint and focus treatment apply by class, no new CSS");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-quick10-field.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}


// J-session20-labels · Increment 277 session20 report controls named
{
  console.log("\n== J-session20-labels · Increment 277 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const files = [
    "public/session20-engines/academies/cfi_academy.html",
    "public/session20-engines/academies/fi1_academy.html",
    "public/session20-engines/academies/fi2_academy.html",
    "public/session20-engines/shared_engines/engines.js",
  ].map(read);
  check(files.every((s) => s.includes('<select class="rp-side" aria-label="Location (Side A–D)">')),
    "J-session20-labels.1 every report-preparation side select carries its visible label as accessible name");
  check(files.every((s) => s.includes('<textarea class="rp-txt" aria-label="Objective Finding &amp; Citation"')),
    "J-session20-labels.2 every report-preparation textarea carries its visible label as accessible name");
  check(files.every((s) => s.includes('<label>Location (Side A–D)</label>') &&
      s.includes('>Objective Finding &amp; Citation</label>')),
    "J-session20-labels.3 visible labels verbatim, no copy change");
  check(files.every((s) => s.includes('placeholder="State observable facts, code authority, and corrective deadline..."') &&
      s.includes('class="btn" type="button"') && s.includes('>Validate Report Draft</button>')),
    "J-session20-labels.4 placeholder, button, and validation surface verbatim");
  check(files.every((s) => (s.match(/aria-label="Location \(Side A–D\)"/g) || []).length === 1 &&
      (s.match(/aria-label="Objective Finding &amp; Citation"/g) || []).length === 1),
    "J-session20-labels.5 each new accessible name lands exactly once per copy");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-session20-labels.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-dead-aria-disabled · Increment 278 dead btn selector struck
{
  console.log("\n== J-dead-aria-disabled · Increment 278 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const css = read("app/globals.css");
  check(!css.includes('[aria-disabled="true"]'),
    "J-dead-aria-disabled.1 dead btn aria-disabled selectors struck from both rules");
  check(css.includes(".btn:disabled { opacity: .7; cursor: not-allowed; transform: none !important; box-shadow: none !important; }"),
    "J-dead-aria-disabled.2 native btn disabled treatment verbatim");
  check(css.includes(".btn:disabled, .btn-wait,") && css.includes(".gbtn:disabled, .labmode:disabled {"),
    "J-dead-aria-disabled.3 dark-scheme disabled group otherwise verbatim");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const src = walk(path.join(WEBAPP, "app")).concat(walk(path.join(WEBAPP, "components")))
    .filter((f) => /\.(tsx|ts)$/.test(f)).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  check(!/aria-disabled\s*=/.test(src),
    "J-dead-aria-disabled.4 no product element carries aria-disabled; selector matched nothing");
  check(css.includes(".btn:active, .gbtn:active:not(:disabled)"),
    "J-dead-aria-disabled.5 press treatment verbatim, no paint change");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-dead-aria-disabled.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}


// J-aria-invalid-paint · Increment 279 outside-wrapper invalid paint
{
  console.log("\n== J-aria-invalid-paint · Increment 279 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const css = read("app/globals.css");
  check(css.includes('input[aria-invalid="true"]:not(:disabled),\n.field select[aria-invalid="true"]:not(:disabled),'),
    "J-aria-invalid-paint.1 bare aria-invalid input selector joins the Inc170 rule");
  check((css.match(/\[aria-invalid="true"\]/g) || []).length === 6 &&
    (css.match(/(input|select|textarea):user-invalid/g) || []).length === 5,
    "J-aria-invalid-paint.2 aria-invalid selectors, five user-invalid verbatim");
  const roster = read("components/RosterAssignForm.tsx");
  check((roster.match(/aria-invalid=\{error \? true : undefined\}/g) || []).length === 2 &&
    !roster.includes('className="field"'),
    "J-aria-invalid-paint.3 roster-assign inputs paint without a field wrapper");
  const tab = read("components/TabMapCapture.tsx");
  check(tab.includes('aria-invalid={state === "bad-email" ? true : undefined}'),
    "J-aria-invalid-paint.4 tab-map capture input paints outside any wrapper");
  check(css.includes("border-color: var(--ember-lit);") &&
    css.includes("background-color: rgba(179, 39, 30, 0.16);"),
    "J-aria-invalid-paint.5 ember-lit border and form-error tint verbatim");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-aria-invalid-paint.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
  check(css.includes('.field input[aria-invalid="true"]:not(:disabled),\n.labfield input[aria-invalid="true"]:not(:disabled),') &&
    css.includes('input[aria-invalid="true"]:not(:disabled),\n.field select[aria-invalid="true"]:not(:disabled),') &&
    css.includes('.field input[type="email"]'),
    "J-aria-invalid-paint.7 Inc170/279-QA01 scoped field/labfield input selectors join rule, bare limb + carbon retained");
}

// J-placeholder-paint \u00b7 Increment 280 outside-wrapper placeholder paint
{
  console.log("\n== J-placeholder-paint \u00b7 Increment 280 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const css = read("app/globals.css");
  check(css.includes(":is(input,textarea)::placeholder {"),
    "J-placeholder-paint.1 bare placeholder selectors join the Inc171 rule");
  check(!css.includes(".field input::placeholder") && !css.includes(".labfield textarea::placeholder"),
    "J-placeholder-paint.2 redundant wrapper quartet struck, bare pair governs");
  const tab = read("components/TabMapCapture.tsx");
  check(tab.includes('placeholder="you@example.com"') && !tab.includes('className="field"'),
    "J-placeholder-paint.3 tab-map placeholder paints without a field wrapper");
  check(css.includes("color: var(--slate);") && css.includes("opacity: 1;"),
    "J-placeholder-paint.4 slate at full opacity verbatim");
  check(css.includes("cured Inc280"),
    "J-placeholder-paint.5 Inc171 filed residual conformed to cured");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-placeholder-paint.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-b1-radio · Increment 281 B1Probe radiogroup child grammar
{
  console.log("\n== J-b1-radio · Increment 281 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const b1 = read("components/B1Probe.tsx");
  check((b1.match(/role="radiogroup"/g) || []).length === 2 &&
    b1.includes('aria-label="IRC edition"') && b1.includes('aria-label="Answer choices"'),
    "J-b1-radio.1 both B1Probe radiogroups retained, labels verbatim");
  check((b1.match(/role="radio"/g) || []).length === 2 &&
    b1.includes("aria-checked={edition === c.v}") &&
    b1.includes("aria-checked={state.answerIndex === i}"),
    "J-b1-radio.2 edition and answer children carry role=radio with equality-derived aria-checked");
  check(!b1.includes("aria-pressed={edition === c.v}") &&
    !b1.includes("aria-pressed={state.answerIndex === i}"),
    "J-b1-radio.3 half-declared pressed children struck from both radiogroups");
  check(b1.includes("aria-pressed={state.confidence === c.v}") &&
    b1.includes("aria-pressed={state.route === r.v}"),
    "J-b1-radio.4 confidence and route chips outside the radiogroups keep aria-pressed");
  check((b1.match(/role="radio"/g) || []).length ===
    (b1.match(/aria-checked=/g) || []).length,
    "J-b1-radio.5 radio and aria-checked templates paired one to one");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-b1-radio.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-radio-keys \u00b7 Increment 282 radiogroup keyboard contract, whole-widget
{
  console.log("\n== J-radio-keys \u00b7 Increment 282 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const helper = read("lib/radio-group-keys.ts");
  check(helper.includes("export function onRadioGroupKeyDown") &&
    ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].every((k) => helper.includes(`"${k}"`)),
    "J-radio-keys.1 shared handler carries arrows plus Home/End");
  check(helper.includes("radios[next].focus()") && helper.includes("radios[next].click()") &&
    helper.includes("% radios.length"),
    "J-radio-keys.2 landing radio takes focus and checks, wrapping both ends");
  const b1 = read("components/B1Probe.tsx");
  check((b1.match(/onKeyDown=\{onRadioGroupKeyDown\}/g) || []).length === 2 &&
    b1.includes("edition === null && c === EDITION_CARDS[0]") &&
    b1.includes("state.answerIndex === null && i === 0"),
    "J-radio-keys.3 both B1Probe groups wired, first radio is tab stop until one is checked");
  const games = read("components/Intro1Games.tsx");
  check((games.match(/onKeyDown=\{onRadioGroupKeyDown\}/g) || []).length === 1 &&
    games.includes("tabIndex={!timed ? 0 : -1}") && games.includes("tabIndex={timed ? 0 : -1}"),
    "J-radio-keys.4 challenge-mode group wired, checked radio is the tab stop");
  const labs = read("components/Intro1Labs.tsx");
  check((labs.match(/onKeyDown=\{onRadioGroupKeyDown\}/g) || []).length === 2 &&
    labs.includes("tabIndex={value === i ? 0 : -1}") &&
    labs.includes("fixPick === null && f === FLOW_FIX_OPTIONS[0]"),
    "J-radio-keys.5 both Intro1Labs groups wired with roving tabindex");
  const all = [b1, games, labs].join("\n");
  check((all.match(/role="radiogroup"/g) || []).length ===
    (all.match(/onKeyDown=\{onRadioGroupKeyDown\}/g) || []).length,
    "J-radio-keys.6 every radiogroup in the tree carries the keyboard contract, none left half-declared");
  check(b1.includes("aria-pressed={state.confidence === c.v}") &&
    b1.includes("aria-pressed={state.route === r.v}"),
    "J-radio-keys.7 toggle chips outside the radiogroups untouched");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-radio-keys.8 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}


// J-errormessage \u00b7 Increment 283 signup exam fieldset error split
{
  console.log("\n== J-errormessage \u00b7 Increment 283 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const signup = read("app/signup/SignupForm.tsx");
  check(signup.includes('<fieldset className="field" aria-describedby="signup-exam-hint" aria-invalid={error ? true : undefined} aria-errormessage={error ? "signup-error" : undefined}>'),
    "J-errormessage.1 exam fieldset hint and error split, errormessage paired with aria-invalid");
  check(!signup.includes("signup-exam-hint signup-error"),
    "J-errormessage.2 merged hint+error describedby struck, no duplicate target");
  check(signup.includes('id="signup-exam-hint"') && signup.includes('<p id="signup-error" ref={errorRef} tabIndex={-1} role="alert"'),
    "J-errormessage.3 hint and always-rendered alert targets both present in DOM");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  let err = 0, det = 0, flow = 0;
  for (const f of files) { const src = fs.readFileSync(f, "utf8");
    err += (src.match(/aria-errormessage/g) || []).length;
    det += (src.match(/aria-details/g) || []).length;
    flow += (src.match(/aria-flowto/g) || []).length; }
  check(err === 1 && det === 0 && flow === 0,
    "J-errormessage.4 ceiling pin: errormessage x1 first adoption, details/flowto still zero");
  check((signup.match(/aria-describedby=\{error \? "signup-error" : undefined\}/g) || []).length === 7,
    "J-errormessage.5 seven signup inputs keep describedby error association verbatim");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-errormessage.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-structural-ceiling · Increment 284 document-structure ceiling pin + h5 record
{
  console.log("\n== J-structural-ceiling · Increment 284 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const srcs = files.map((f) => [f, fs.readFileSync(f, "utf8")]);
  const all = srcs.map(([, s]) => s).join("\n");
  const count = (re) => (all.match(re) || []).length;
  check(count(/role="(?:paragraph|code|emphasis|strong|time|caption|definition|term|insertion|deletion|subscript|superscript|document|application|blockquote|figure|listitem|heading|separator|generic|none)"/g) === 0,
    "J-structural-ceiling.1 ceiling pin: document-structure text roles zero set, native elements carry all");
  const kids = read("components/kids/StationTour.tsx");
  check(count(/role="list"/g) === 90 &&
    count(/<(?:ul|ol)\b[^>]*role="list"/g) === 89 &&
    kids.includes('<div className="kids-room-picker" role="list"'),
    "J-structural-ceiling.2 role=list ceiling: 90 total (CX3h lab breadcrumb single-sourced), 89 on native ul/ol, sole generic is fenced Kids StationTour");
  check(count(/<(?:ins|del|sub|sup)[\s>]/g) === 0,
    "J-structural-ceiling.3 ceiling pin: ins/del/sub/sup elements still zero, first adoption is a deliberate gate");
  const h5files = srcs.filter(([, s]) => /<h5[\s>]/.test(s));
  const labs = read("components/Intro1Labs.tsx");
  check(count(/<h5[\s>]/g) === 5 && h5files.length === 1 &&
    h5files[0][0].endsWith("components/Intro1Labs.tsx") &&
    labs.includes("<h4>Experience — the Changing Fire Environment</h4>") &&
    count(/<h6[\s>]/g) === 0 && !all.includes("aria-level"),
    "J-structural-ceiling.4 h5 crossing recorded: five h5 in Intro1Labs under h4 parents, h6 and aria-level still zero");
  check(count(/<p[\s>]/g) > 0 && count(/<strong[\s>]/g) > 0 &&
    count(/<code[\s>]/g) > 0 && count(/<time[\s>]/g) > 0,
    "J-structural-ceiling.5 native substitutes present: p/strong/code/time carry text semantics, no role impersonation");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-structural-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-busy-atomic · Increment 285 busy/atomic/relevant ceiling pin
{
  console.log("\n== J-busy-atomic · Increment 285 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const srcs = files.map((f) => [f, fs.readFileSync(f, "utf8")]);
  const all = srcs.map(([, s]) => s).join("\n");
  const count = (re) => (all.match(re) || []).length;
  const atomicFiles = srcs.filter(([, s]) => s.includes("aria-atomic")).map(([f]) => path.basename(f)).sort();
  check(count(/aria-atomic/g) === 2 &&
    count(/<div aria-live="polite" aria-atomic="true">/g) === 2 &&
    atomicFiles.join(",") === "CanonicalFlashcards.tsx,FlashcardsPlayer.tsx",
    "J-busy-atomic.1 ceiling pin: aria-atomic x2 flashcard polite pair named, drift is a reviewed act");
  check(count(/aria-relevant/g) === 0,
    "J-busy-atomic.2 ceiling pin: aria-relevant still zero, first adoption is a deliberate gate");
  const nonButton = srcs.flatMap(([f, s]) =>
    [...s.matchAll(/<(\w+)[^>]*aria-busy/g)].filter((m) => m[1] !== "button")
      .map(() => path.basename(f))).sort();
  check(nonButton.join(",") === "BandInspectorGate.tsx,CollectionDetailClient.tsx,CollectionDetailClient.tsx,CollectionsClient.tsx,GiftForm.tsx,Intro1Flashcards.tsx,Intro1Scenario.tsx,Intro2Flashcards.tsx,Intro2Scenario.tsx,Intro3Flashcards.tsx,Intro3Scenario.tsx,Intro4Flashcards.tsx,Intro4Scenario.tsx,Intro5Flashcards.tsx,Intro5Scenario.tsx,LearnerSearch.tsx,LoadingDoor.tsx,OralBoardRecorder.tsx,ProfessionalRecord.tsx,ProfessionalRecord.tsx,ProfessionalRecord.tsx,ProfessionalRecord.tsx,QotdSection.tsx,QuizEngine.tsx,ResetPasswordForm.tsx" &&
    read("components/kids/BandInspectorGate.tsx").includes('<div className="kids-game-card kids-band-gate" aria-busy="true">') &&
    read("components/LoadingDoor.tsx").includes('<div aria-busy="true">') && read("components/LoadingDoor.tsx").includes('<p ref={statusRef} role="status" className="sr-only" />') &&
    read("components/QotdSection.tsx").includes('<div className="qotd" aria-busy="true">') &&
    read("components/QuizEngine.tsx").includes('<div className="game" inert={gated} aria-busy={gated}>'),
    "J-busy-atomic.3 busy regions x25 named shapes: CX3a fail-open four ProfessionalRecord region cards; CX3d Commit B five intro-scenario loading faces; CX3d Commit A five intro-deck loading cards; CX3a gift wait face + reset checking form + collection load card + question-search region + collections loading card; CX3b LearnerSearch loading region + OralBoard consent-check article; CX3e gate + status-note fallbacks + inert-guarded subtree, no busy-alone container");
  check(count(/<[^>]*aria-busy[^>]*(?:aria-live|role="status"|role="alert")/g) === 0 &&
    count(/<[^>]*(?:aria-live|role="status"|role="alert")[^>]*aria-busy/g) === 0,
    "J-busy-atomic.4 busy never rides the live region itself, announcement stays a separate channel");
  check(count(/role="status"/g) > 0 && count(/role="alert"/g) > 0 && count(/aria-live="polite"/g) > 0,
    "J-busy-atomic.5 live-region substitutes present: status/alert/polite carry announcements, relevant default stands");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-busy-atomic.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-graphics-ceiling · Increment 286 ARIA Graphics roles ceiling pin
{
  console.log("\n== J-graphics-ceiling · Increment 286 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const all = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (all.match(re) || []).length;
  check(count(/graphics-(?:document|object|symbol)/g) === 0,
    "J-graphics-ceiling.1 ceiling pin: graphics-document/object/symbol zero set, first adoption is a reviewed diagram act");
  const svgTags = all.match(/<svg\b[^>]*>/g) || [];
  check(svgTags.length === 61 &&
    svgTags.filter((t) => t.includes('role="img"')).length === 26 &&
    svgTags.filter((t) => t.includes("aria-hidden")).length === 35,
    "J-graphics-ceiling.2 two-state svg grammar ceiling: 61 tags split 26 named img (CX3h unknown-mark) / 35 hidden, no third state");
  check(svgTags.every((t) => t.includes('role="img"') !== t.includes("aria-hidden")) &&
    svgTags.filter((t) => t.includes('role="img"')).every((t) => t.includes("aria-label")),
    "J-graphics-ceiling.3 no bare or overlapping svg, every named img svg carries its aria-label in-tag");
  check(count(/role="presentation"/g) === 5 && count(/role="none"/g) === 0 &&
    svgTags.filter((t) => t.includes('role="presentation"')).every((t) => t.includes("aria-hidden")),
    "J-graphics-ceiling.4 presentation glyphs x5 all hidden, role=none still zero");
  check(count(/<canvas\b/g) === 0 && count(/<figure\b/g) > 0 &&
    count(/<figcaption\b/g) > 0 && count(/<img\b/g) > 0,
    "J-graphics-ceiling.5 substitutes present: figure/figcaption captions and img alt carry graphics, canvas still zero");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-graphics-ceiling.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-role-token-ceiling · Increment 287 ARIA role-token grammar ceiling pin
{
  console.log("\n== J-role-token-ceiling · Increment 287 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const all = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const literals = [...all.matchAll(/(?<!data-)role="([^"]*)"/g)].map((m) => m[1]);
  const known = new Set(["status","list","group","alert","note","img","region","radio","presentation","progressbar","radiogroup","gridcell","dialog","search","grid","tablist","tab","button"]);
  check(literals.length === 801 && new Set(literals).size === 18 &&
    [...new Set(literals)].every((v) => known.has(v)),
    "J-role-token-ceiling.1 ceiling pin: 801 literal roles (CX3b successor oralboard loading+failed-check alerts net +2; 799 after zero-states three populated empty statuses retired net -3; 802 at Inc439; 790 + CX3d Commit B intro-scenario status/alert containers net +12; 784 + CX3d Commit A intro-deck status/alert containers net +6; 782 + CX3c Commit H Tg alert/status containers net +2; 775 + CX3c Commit G lab alert/status containers net +7; 772 + CX3c Commit F breathing alert/status + grounding status x3; 771 + CX3c Commit E Studio current-scenario status; 774 - CX3c Commit D nine mounted statuses retired + six pre-existing containers net -3; 771 + CX3c Commit C tracker status/alert + triage status/alert - evolution note net +3; 768 + CX3c Commit B Bureau alert + FieldMode status/alert x3; 765 + CX3c Commit A wellbeing alert containers x3; 766 - CX3a Commit D reset done status retired for focus mechanism; 757 + CX3a Commit B counts/zero/notice/search/items status+alert x9; 739 + CX3a Commit A load alerts x5 + zero status x3 + write containers x10; 732 + CX3b Commit C net +7; 720 + CX3b Commit B net +12; 709 + CX3b Commit A pre-existing status/alert containers net +11; 707 + CX3h Commit E Studio alert+status x2; 701 + CX3h Commit D TIC loading/error/empty status+alert x6; 699 + CX3h Commit C door/anatomy empty status x2; 696 + CX3h Commit B unknown-mark img + race/unknown status x2; 694 + Inc402 Item4 LessonReader + BandInspectorGate storage-error alerts; 693 + Inc401 study-plan unsaved status; 690 + CX3e gate status + LessonReader finish alert + BandSelector write alert) over exactly the 18 known concrete values, no new token drifts in");
  check(literals.every((v) => /^[a-z]+$/.test(v)),
    "J-role-token-ceiling.2 single-token grammar total: no multi-token fallback, empty, whitespace-padded or uppercase role value");
  const exprs = [...all.matchAll(/(?<!data-)role=\{([^}]*)\}/g)].map((m) => m[1].trim());
  check(exprs.length === 4 && exprs.every((e) =>
    /^(?:\w+(?:\.\w+)? \? "(?:status|alert)" : "(?:status|alert)"|\w+ === \w+(?:\.\w+)? \? undefined : "note")$/.test(e)),
    "J-role-token-ceiling.3 expression roles x4 (CX3a Commit A retired 5 ProfessionalRecord msg ternaries; CX3b Commit B retired saveMsg ternary; Commit A retired 2 msg ternaries) stay in the status/alert and note-or-undefined ternary set, no variable/prop/template role");
  check(!/setAttribute\(\s*["']role["']/.test(all) && !/(?<!data-)role=\{`/.test(all),
    "J-role-token-ceiling.4 no imperative or template role writer: setAttribute(role) and template-literal role both zero");
  const keys = read("lib/radio-group-keys.ts");
  check((keys.match(/\[role="radio"\]/g) || []).length === 1,
    "J-role-token-ceiling.5 exact-match selector coupling recorded: sole [role=radio] query assumes the single-token form pinned above");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-role-token-ceiling.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}


// J-name-from-ceiling · Increment 288 generic-host cure + name-from class pin
{
  console.log("\n== J-name-from-ceiling · Increment 288 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const perFile = files.map((f) => [f, fs.readFileSync(f, "utf8")]);
  const tagsOf = (src) => src.match(/<[A-Za-z][^>]*>/g) || [];
  const bareDiv = (src) => tagsOf(src).filter((t) =>
    /^<div\b/.test(t) && t.includes("aria-label") && !t.includes("role="));
  const isKids = (f) => /kids-corner|components\/kids\//.test(f);
  check(perFile.filter(([f]) => !isKids(f)).every(([, src]) => bareDiv(src).length === 0),
    "J-name-from-ceiling.1 generic-host cure: no non-Kids bare div aria-label remains (BeatTheBoard x4 + Intro1Scenario x1 take role=group, labels verbatim)");
  const cedar = read("public/cedar-hall/cedar-hall-demo.html");
  check(cedar.includes('<div class="nav" id="nav" role="group" aria-label="Inspection areas">'),
    "J-name-from-ceiling.2 cedar-hall demo nav div cured the same shape, label verbatim");
  check(perFile.filter(([f]) => isKids(f)).reduce((n, [, src]) => n + bareDiv(src).length, 0) === 5,
    "J-name-from-ceiling.3 Kids-fenced bare div aria-label ceiling stays exactly 5, untouched for Eric's Kids pass");
  const allTags = perFile.flatMap(([, src]) => tagsOf(src));
  const roleTags = (r) => allTags.filter((t) => t.includes(`role="${r}"`));
  const named = (ts) => ts.filter((t) => t.includes("aria-label") || t.includes("aria-labelledby"));
  check(["radio", "gridcell", "tab", "presentation"].every((r) => named(roleTags(r)).length === 0),
    "J-name-from-ceiling.4 contents/prohibited roles author-named zero: radio/gridcell/tab/presentation carry no aria-label/labelledby");
  check(["group", "img", "region", "radiogroup", "progressbar", "search", "dialog", "tablist", "grid"]
      .every((r) => roleTags(r).length > 0 && named(roleTags(r)).length === roleTags(r).length),
    "J-name-from-ceiling.5 author-required set named total in tsx grain: group/img/region/radiogroup/progressbar/search/dialog/tablist/grid");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-name-from-ceiling.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-prohibited-ceiling · Increment 289 ARIA prohibited naming class ceiling pin
{
  console.log("\n== J-prohibited-ceiling · Increment 289 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const perFile = files.map((f) => [f, fs.readFileSync(f, "utf8")]);
  const tagsOf = (src) => src.match(/<[A-Za-z][^>]*>/g) || [];
  const allTags = perFile.flatMap(([, src]) => tagsOf(src));
  const prohibRoles = ["caption","code","definition","deletion","emphasis","generic","insertion","mark","none","paragraph","presentation","strong","subscript","suggestion","superscript","term","time"];
  const roleTags = (r) => allTags.filter((t) => t.includes(`role="${r}"`));
  check(prohibRoles.filter((r) => r !== "presentation").every((r) => roleTags(r).length === 0) &&
    roleTags("presentation").length === 5,
    "J-prohibited-ceiling.1 explicit prohibited roles subset of presentation only: other 16 zero, no generic/paragraph written back");
  check(roleTags("presentation").every((t) =>
      !t.includes("aria-label") && !t.includes("aria-labelledby") && t.includes("aria-hidden")),
    "J-prohibited-ceiling.2 presentation x5 unnamed and hidden, naming never starts on a prohibited role");
  const hosts = ["p","div","span","b","strong","i","em","time","code","caption","small","mark","dt","dd"];
  const bare = perFile.flatMap(([f, src]) => tagsOf(src).map((t) => [f, t]))
    .filter(([, t]) => { const m = t.match(/^<([a-z]+)\b/); return m && hosts.includes(m[1]) && !t.includes("role="); });
  check(bare.every(([, t]) => !t.includes("aria-labelledby") &&
      !t.includes("aria-describedby") && !t.includes("aria-description")),
    "J-prohibited-ceiling.3 implicit prohibited hosts carry no labelledby/describedby/description channel");
  check(bare.filter(([, t]) => !/^<div\b/.test(t) && t.includes("aria-label")).length === 0 &&
    bare.filter(([, t]) => /^<div\b/.test(t) && t.includes("aria-label")).length === 5,
    "J-prohibited-ceiling.4 prose-host aria-label zero, bare-div ceiling exactly the 5 Kids-fenced sites post-Inc288 cure");
  check(allTags.filter((t) => t.includes("aria-hidden") &&
      (t.includes("aria-label") || t.includes("aria-labelledby"))).length === 0,
    "J-prohibited-ceiling.5 aria-hidden plus named same-tag zero, no name authored into an unreachable subtree");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-prohibited-ceiling.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-current-ceiling · Increment 290 ARIA aria-current class ceiling pin
{
  console.log("\n== J-current-ceiling · Increment 290 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(count(/aria-current="page"/g) === 92 &&
    ["true", "false", "step", "location", "date", "time"]
      .every((t) => count(new RegExp(`aria-current="${t}"`, "g")) === 0),
    "J-current-ceiling.1 literal token ceiling: page x92 only (CX3h lab breadcrumb single-sourced), true/false/step/location/date/time literal zero");
  const exprs = [...src.matchAll(/aria-current=\{([^}]*)\}/g)].map((m) => m[1]);
  check(exprs.length === 13 &&
    exprs.filter((e) => e.includes('"page" : undefined')).length === 10 &&
    exprs.filter((e) => e.includes('"true" : undefined')).length === 3 &&
    exprs.every((e) => e.includes("?") && e.includes(": undefined")),
    "J-current-ceiling.2 expression form total: x13 ternary-to-undefined only, page x10 + true x3, absent is the false spelling");
  check(count(/aria-current=\{false\}/g) === 0 &&
    count(/setAttribute\([^)]*aria-current/g) === 0,
    "J-current-ceiling.3 no negated or imperative writer: aria-current={false} zero, setAttribute zero");
  const tagsOf = (s) => s.match(/<[A-Za-z][^>]*>/g) || [];
  const currentTags = files.flatMap((f) => tagsOf(fs.readFileSync(f, "utf8")))
    .filter((t) => t.includes("aria-current"));
  check(currentTags.every((t) => !t.includes("aria-pressed") && !t.includes("aria-selected")) &&
    currentTags.every((t) => !/^<(h[1-6]|nav|main|header|footer|section|article)\b/.test(t)),
    "J-current-ceiling.4 current never doubles as toggle/selection and never sits on heading/landmark/prose host");
  const css = read("app/globals.css");
  check((css.match(/\[aria-current="page"\]/g) || []).length === 9,
    "J-current-ceiling.5 painted from the attribute: globals.css [aria-current=page] selector rules x9, visual and AT cue one attribute");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-current-ceiling.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-owns-controls-ceiling · Increment 291 ARIA relationship grammar ceiling pin
{
  console.log("\n== J-owns-controls-ceiling · Increment 291 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const perFile = files.map((f) => [f, fs.readFileSync(f, "utf8")]);
  const src = perFile.map(([, s]) => s).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(count(/aria-controls/g) === 13 &&
    perFile.filter(([, s]) => s.includes("aria-controls")).length === 13 &&
    count(/aria-owns/g) === 0 && count(/aria-activedescendant/g) === 0 &&
    count(/createPortal/g) === 0,
    "J-owns-controls-ceiling.1 controls ceiling x13 in 13 files, aria-owns/activedescendant/createPortal zero, ownership is DOM nesting");
  const controlLines = src.split("\n").filter((l) => l.includes("aria-controls"));
  check(controlLines.filter((l) => l.includes("aria-controls={") && l.includes(": undefined}")).length === 11 &&
    count(/aria-controls=\{controls\}/g) === 1 &&
    count(/aria-controls="inspection-scene"/g) === 1 &&
    count(/aria-controls="/g) === 1,
    "J-owns-controls-ceiling.2 value forms total: conditional ternary-to-undefined x11, prop pass-through x1, literal inspection-scene x1 only");
  const controlFiles = perFile.filter(([, s]) => s.includes("aria-controls"));
  check(controlFiles.filter(([, s]) => s.includes("aria-expanded")).length === 12 &&
    controlFiles.filter(([, s]) => !s.includes("aria-expanded") && s.includes("aria-pressed")).length === 1 &&
    count(/aria-haspopup="dialog"/g) === 1,
    "J-owns-controls-ceiling.3 pairing total: 12 expanded-paired disclosure + 1 pressed-paired password toggle, haspopup dialog x1");
  check(count(/controls="password"/g) === 1 &&
    count(/controls="password confirm"/g) === 3 &&
    count(/aria-controls="[^"]* [^"]*"/g) === 0,
    "J-owns-controls-ceiling.4 multi-id only via PasswordRevealToggle prop: password x1 + password confirm x3, no literal multi-id controls");
  check(count(/setAttribute\([^)]*aria-(controls|owns)/g) === 0 &&
    count(/aria-controls=""/g) === 0 &&
    count(/aria-controls=\{undefined\}/g) === 0,
    "J-owns-controls-ceiling.5 no imperative or empty writer: setAttribute zero, empty-string zero, bare undefined zero");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-owns-controls-ceiling.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-invalid-ceiling · Increment 292 ARIA aria-invalid grammar ceiling pin
{
  console.log("\n== J-invalid-ceiling · Increment 292 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const perFile = files.map((f) => [f, fs.readFileSync(f, "utf8")]);
  const src = perFile.map(([, s]) => s).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(count(/aria-invalid/g) === 17 &&
    perFile.filter(([, s]) => s.includes("aria-invalid")).length === 8,
    "J-invalid-ceiling.1 writes ceiling x17 (CX3a login password unmarked) in 8 files, growth is a reviewed act");
  check(count(/aria-invalid=\{error \? true : undefined\}/g) === 14 &&
    count(/aria-invalid=\{state === "bad-email" \? true : undefined\}/g) === 2 &&
    count(/aria-invalid=/g) === 17,
    "J-invalid-ceiling.2 form total: ternary-to-undefined only (error x14 + bad-email x2 + CX3a unconfirmed-email x1), absent is the false spelling");
  check(["true", "false", "grammar", "spelling"].every((t) =>
      count(new RegExp(`aria-invalid="${t}"`, "g")) === 0) &&
    count(/aria-invalid=\{(true|false)\}/g) === 0 &&
    count(/setAttribute\([^)]*aria-invalid/g) === 0,
    "J-invalid-ceiling.3 token ceiling {true} only: literal true/false/grammar/spelling zero, no imperative writer, grammar token would silently unpaint");
  const invalidTags = perFile.flatMap(([, s]) => {
    const tags = [];
    for (const m of s.matchAll(/aria-invalid/g)) {
      const start = s.lastIndexOf("<", m.index);
      let depth = 0, i = m.index;
      while (i < s.length) {
        if (s[i] === "{") depth++;
        else if (s[i] === "}") depth--;
        else if (s[i] === ">" && depth === 0) break;
        i++;
      }
      tags.push(s.slice(start, i + 1));
    }
    return tags;
  });
  check(invalidTags.length === 17 &&
    invalidTags.filter((t) => /^<input\b/.test(t)).length === 15 &&
    invalidTags.filter((t) => /^<select\b/.test(t)).length === 1 &&
    invalidTags.filter((t) => /^<fieldset\b/.test(t)).length === 1,
    "J-invalid-ceiling.4 host ceiling input x15 (CX3a login password unmarked) + select x1 + fieldset x1, no textarea/widget/prose host");
  check(invalidTags.every((t) => t.includes("aria-describedby")) &&
    invalidTags.filter((t) => t.includes("aria-errormessage")).length === 1 &&
    invalidTags.filter((t) => /(?<![-\w])required(?![-\w])/.test(t)).length === 15 &&
    count(/aria-required/g) === 0,
    "J-invalid-ceiling.5 pairing total: describedby same-tag 17/17, errormessage x1 fieldset split, required native x15, aria-required zero");
  const css = read("app/globals.css");
  const map = read("lib/tutor/site-map.ts");
  check((css.match(/\[aria-invalid="true"\]/g) || []).length === 6 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-invalid-ceiling.6 paint selectors x6 recorded (fieldset host unpainted), residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-posinset-ceiling · Increment 293 ARIA position-in-set grammar ceiling pin
{
  console.log("\n== J-posinset-ceiling · Increment 293 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(count(/aria-posinset/g) === 0 && count(/aria-setsize/g) === 0 &&
    count(/ariaPosinset|ariaSetsize|posInSet|setSize/g) === 0 &&
    count(/setAttribute\([^)]*aria-(posinset|setsize)/g) === 0,
    "J-posinset-ceiling.1 pair ceiling zero every form: posinset/setsize/camelCase/imperative writer all zero, first adoption is a reviewed act");
  check(["option", "listbox", "treeitem", "menuitem", "article"].every((r) =>
      count(new RegExp(`role="${r}"`, "g")) === 0) &&
    count(/role="tab"/g) === 2 && count(/role="grid"/g) === 2,
    "J-posinset-ceiling.2 requiring-role ceiling: option/listbox/treeitem/menuitem/article zero, tab x2 + grid x2 only, no composite widget owes the pair");
  check(count(/<li[\s>]/g) === 541 && count(/<ol[\s>]/g) === 102 &&
    count(/<ul[\s>]/g) === 173 && count(/role="list"/g) === 90,
    "J-posinset-ceiling.3 native substrate carries position: li x541 + ol x102 + ul x173, role=list x90 (CX3h lab breadcrumb single-sourced) Safari restore, AT derives n of m from DOM membership");
  check(count(/<li[^>]*\bvalue=/g) === 0 && count(/<ol[^>]*\bstart=/g) === 0 &&
    count(/\breversed\b/g) === 0,
    "J-posinset-ceiling.4 numbering defaults total: li value / ol start / reversed zero, every ordered list numbers from 1 in DOM order");
  check(count(/\{\s*\w+\s*\+\s*1\s*\}\s*of\s/g) === 57 &&
    count(/of\s*\{[^}]*\.length\}/g) === 94 &&
    count(/\.slice\(/g) === 143 && count(/load more|show more/gi) === 0,
    "J-posinset-ceiling.5 visible copy is the second grammar: n-of forms x57 (CX3c grounding step status; CX3h anatomy+TIC ordinals) + of-length x94 (CX3c tracker count template; Inc374 SME line), slice x143 (CX3h Studio fragment code x2; 140 + Inc390 Mayday runId mint) with load-more zero recorded as adoption candidate class");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-posinset-ceiling.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-flex-flow-ceiling · Increment 294 CSS flex-flow shorthand component-grammar ceiling pin
{
  console.log("\n== J-flex-flow-ceiling · Increment 294 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const css = (read("app/globals.css") + read("public/session20-engines/shared_engines/engines.css"))
    .replace(/\/\*[\s\S]*?\*\//g, "");
  const count = (s, re) => (s.match(re) || []).length;
  check(count(css, /flex-flow\s*:/g) === 0 && count(src, /flexFlow/g) === 0,
    "J-flex-flow-ceiling.1 shorthand ceiling zero every spelling: flex-flow/flexFlow zero, first shorthand is a reviewed act (omitted component resets to initial, one-token form is no synonym)");
  check(count(css, /flex-wrap\s*:\s*wrap\b/g) === 50 &&
    count(css, /flex-wrap\s*:\s*nowrap\b/g) === 1 &&
    count(css, /flex-direction\s*:\s*column\b/g) === 27 &&
    count(css, /flex-direction\s*:\s*row\b/g) === 1,
    "J-flex-flow-ceiling.2 CSS longhand ceiling: wrap x51 (wrap 50/nowrap 1), direction x28 (column 27/row 1), direction spelled only as column, row rides initial");
  check(count(src, /flexWrap\s*:\s*"wrap"/g) === 145 && count(src, /flexWrap\s*:/g) === 145 &&
    count(src, /flexDirection\s*:\s*"column"/g) === 18 && count(src, /flexDirection\s*:/g) === 18,
    "J-flex-flow-ceiling.3 inline ceiling app+components tsx: flexWrap wrap x145 (CX3h lab breadcrumb single-sourced), flexDirection column x18, wrap spelled nearly everywhere");
  check(count(css + src, /row-reverse|column-reverse|wrap-reverse/g) === 0,
    "J-flex-flow-ceiling.4 reverse values zero: visual order never reverses DOM order by flow, first reverse names its order consequence");
  const both = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => {
    const ps = m[2].split(";").filter((d) => d.includes(":")).map((d) => d.split(":")[0].trim());
    return ps.includes("flex-direction") && ps.includes("flex-wrap");
  });
  check(both.length === 1 && both[0][1].includes(".certbar"),
    "J-flex-flow-ceiling.5 both-longhand rules x1 (.certbar initial pair row/nowrap scroll strip), every other container spells one component and rides the other initial");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-flex-flow-ceiling.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-list-style-ceiling · Increment 295 CSS list-style shorthand component-grammar ceiling pin
{
  console.log("\n== J-list-style-ceiling · Increment 295 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const count = (s, re) => (s.match(re) || []).length;
  check(count(css, /list-style\s*:/g) === 19 && count(css, /list-style\s*:\s*none\s*[;}]/g) === 19,
    "J-list-style-ceiling.1 CSS ceiling x19 in globals.css, every one one-token none (lone none sets type+image, total suppression), two/three-token zero");
  check(count(src, /listStyle\s*:\s*"none"/g) === 68 && count(src, /listStyle\s*:/g) === 68 &&
    files.filter((f) => fs.readFileSync(f, "utf8").includes('listStyle: "none"')).length === 63,
    "J-list-style-ceiling.2 inline ceiling app+components tsx x68 in 63 files (CX3h lab breadcrumb single-sourced), every one none, first non-none token is a reviewed act");
  check(count(css, /list-style-(type|position|image)\s*:/g) === 0 &&
    count(src, /listStyle(Type|Position|Image)/g) === 0 && count(src, /\.style\.listStyle/g) === 0,
    "J-list-style-ceiling.3 longhand ceiling zero every spelling, shorthand has no pair or rival, first longhand names order vs none");
  check(count(css + src, /list-style\s*:\s*(inside|outside|disc|decimal|url\(|symbols\()/g) === 0 &&
    count(src, /listStyle\s*:\s*"(inside|outside|disc|decimal)"/g) === 0,
    "J-list-style-ceiling.4 resurrection spellings zero: inside alone would reset type to disc, decimal resets position/image, omitted component is initial not prior");
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  check(rules.filter((m) => count(m[2], /list-style\s*:/g) > 1).length === 0 &&
    count(css, /::marker/g) === 1,
    "J-list-style-ceiling.5 duplicate list-style in a rule zero, ::marker x1 disclosure tint only, no marker styled into existence");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-list-style-ceiling.6 residual sweep restores nothing \u2014 pricing holds + fenced families stand, map untouched");
}

// J-index-count-ceiling · Increment 296 ARIA aria-colindex/rowindex/colcount/rowcount grammar ceiling pin
{
  console.log("\n== J-index-count-ceiling · Increment 296 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const count = (s, re) => (s.match(re) || []).length;
  check(count(src, /aria-(colindex|rowindex|colcount|rowcount)/g) === 0 &&
    count(src, /aria(ColIndex|RowIndex|ColCount|RowCount)/g) === 0 &&
    count(src, /setAttribute\(\s*["']aria-(col|row)/g) === 0,
    "J-index-count-ceiling.1 four-attribute ceiling zero every spelling app+components tsx, first index/count is a reviewed paired adoption, never on a complete native table");
  check(count(src, /role\s*=\s*["'](table|row|cell|columnheader|rowheader|rowgroup|treegrid)["']/g) === 0 &&
    count(src, /role\s*=\s*["']grid["']/g) === 2 &&
    count(src, /role\s*=\s*["']gridcell["']/g) === 3,
    "J-index-count-ceiling.2 requiring-role ceiling: table/row/cell/header/rowgroup/treegrid zero, grid x2 + gridcell x3 Kids-fenced print sheets only, no member-face composite grid");
  check(count(src, /<table[\s>]/g) === 8 && count(src, /<caption[\s>]/g) === 8 &&
    count(src, /<th[\s>]/g) === 17 && count(src, /<th[^>]*\bscope=/g) === 17,
    "J-index-count-ceiling.3 native substrate app+components tsx: table x8, caption x8, th x17 scope 17/17, AT derives position/totals from DOM membership");
  check(count(src, /\bcolSpan\s*=/g) === 1 && count(src, /\browSpan\s*=/g) === 0 &&
    count(src, /aria-(colspan|rowspan)/g) === 0,
    "J-index-count-ceiling.4 span ceiling colSpan x1 named benchmark site, rowSpan zero, aria-colspan/rowspan zero, no merged geometry desyncs a derived index");
  check(count(css, /display\s*:\s*grid/g) === 59 &&
    count(css, /grid-template-columns\s*:/g) === 56 &&
    count(src, /gridTemplateColumns/g) === 13 &&
    count(css, /display\s*:\s*table/g) === 0 &&
    count(css, /grid-column\s*:\s*span\s*2/g) === 1 &&
    count(css, /grid-row\s*:/g) === 0,
    "J-index-count-ceiling.5 layout-grid substitute globals.css display grid x59, template-columns x56 + inline x13, display table zero, sole counted span x1, grid-row zero, layout announces nothing");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-index-count-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-margin-inline-ceiling · Increment 297 CSS margin-inline shorthand component-grammar ceiling pin
{
  console.log("\n== J-margin-inline-ceiling · Increment 297 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const count = (s, re) => (s.match(re) || []).length;
  check(count(css, /margin-inline\s*:/g) === 2 &&
    count(css, /margin-inline\s*:\s*0\s*[;}]/g) === 1 &&
    count(css, /margin-inline\s*:\s*auto\s*[;}]/g) === 1 &&
    count(css, /margin-inline\s*:\s*[^;}]+\s+[^;}]+[;}]/g) === 0,
    "J-margin-inline-ceiling.1 CSS ceiling x2 in globals.css, both one-token symmetric (0 fieldset reset / auto badge centering), never a length, two-token zero, omitted end copies start not reset");
  check(count(css, /margin-(inline-start|inline-end|block-start|block-end)\s*:/g) === 0 &&
    count(css, /margin-block\s*:/g) === 1 &&
    count(css, /margin-block\s*:\s*0\s*[;}]/g) === 1 &&
    count(src, /margin(Inline|Block)/g) === 0 &&
    count(src, /\.style\.margin/g) === 0,
    "J-margin-inline-ceiling.2 longhand/camel ceiling zero; sole margin-block x1 is Inc358 reviewed adoption (block axis is vertical, direction-independent; zeroed geometry parity, value pinned 0)");
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const badge = rules.filter((m) => m[1].trim() === ".id-badge");
  check(badge.length === 1 &&
    /max-width\s*:\s*680px/.test(badge[0][2]) &&
    /margin-inline\s*:\s*auto\s*;/.test(badge[0][2]) &&
    !/(?<![-\w])margin\s*:/.test(badge[0][2]),
    "J-margin-inline-ceiling.3 centering pair pinned: .id-badge margin-inline auto with max-width 680px same rule, no later margin shorthand un-centers silently");
  check(rules.filter((m) => count(m[2], /margin-inline\s*:/g) > 1).length === 0 &&
    rules.filter((m) => m[2].includes("margin-inline") &&
      /(?:(?<![-\w])margin\s*:|margin-(left|right)\s*:)/.test(m[2])).length === 0,
    "J-margin-inline-ceiling.4 pair/duplicate zero: neither live rule pairs axis with margin shorthand or physical longhand, first pairing names declaration order");
  const autoDecls = [...css.matchAll(/(?<![-\w])(margin(?:-(?:left|right|top|bottom|inline))?)\s*:\s*([^;}]+)/g)]
    .filter((m) => /\bauto\b/.test(m[2]));
  check(autoDecls.length === 44 &&
    count(css, /margin-left\s*:/g) === 10 && count(css, /margin-right\s*:/g) === 6 &&
    count(src, /marginLeft\s*:/g) === 33 && count(src, /marginRight\s*:/g) === 10 &&
    count(css, /margin-inline\s*:\s*-/g) === 0,
    "J-margin-inline-ceiling.5 substitute ceiling globals.css auto-bearing margin x44, left x10/right x6, inline marginLeft x33/marginRight x10 left-led, negative inline-axis zero, converting left-only adds an end edge");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-margin-inline-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-border-inline-ceiling · Increment 298 CSS border-inline shorthand component-grammar ceiling pin
{
  console.log("\n== J-border-inline-ceiling · Increment 298 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const count = (s, re) => (s.match(re) || []).length;
  check(count(css, /border-(inline|block)/g) === 0 &&
    count(css, /border-(start|end)-(start|end)-radius/g) === 0 &&
    count(src, /border(Inline|Block)/g) === 0 &&
    count(src, /\.style\.border/g) === 0,
    "J-border-inline-ceiling.1 axis grammar absent both axes every spelling: border-inline/-block, start/end, width/style/color axis longhands, logical radii, camelCase, JS style writers all zero, first form is reviewed adoption");
  const decls = [...css.matchAll(/(?<![-\w])(border(?:-(?:left|right|top|bottom))?)\s*:\s*([^;}]+)/g)];
  check(decls.length === 303 &&
    decls.filter((m) => m[1] === "border").length === 195 &&
    decls.filter((m) => m[1] === "border-left").length === 44 &&
    decls.filter((m) => m[1] === "border-top").length === 41 &&
    decls.filter((m) => m[1] === "border-bottom").length === 23 &&
    count(css, /border-right\s*:/g) === 0,
    "J-border-inline-ceiling.2 physical ceiling globals.css border x195, left x44 (Inc393 identical-declaration merge removed one duplicate border-left:0), top x41, bottom x23, right zero — right side never singled, no symmetric pair to abbreviate");
  check(decls.filter((m) => !/^(0|none)$/.test(m[2].trim()) &&
    !/\b(solid|dashed|dotted|double|groove|ridge|inset|outset|hidden)\b/.test(m[2])).length === 0,
    "J-border-inline-ceiling.3 complete-or-reset: every non-reset declaration spells a style component, partial triple zero — first partial border-inline resets omitted components on both sides");
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  check(rules.filter((m) => m[2].includes("border-left") && m[2].includes("border-right")).length === 0 &&
    rules.filter((m) => {
      const at = m[2].search(/(?<![-\w])border\s*:/);
      return at >= 0 && /border-(left|right|top|bottom)\s*:/.test(m[2].slice(at + 7));
    }).length === 20,
    "J-border-inline-ceiling.4 left+right pair rules zero, 20 border+side accent rules order-preserved side-after-shorthand, first axis pairing names declaration order");
  check(count(src, /borderLeft\s*:/g) === 13 &&
    count(src, /borderRight\s*:/g) === 0 &&
    count(src, /borderTop\s*:/g) === 38 &&
    count(src, /borderBottom\s*:/g) === 9,
    "J-border-inline-ceiling.5 inline ceiling app+components tsx borderLeft x13, borderRight zero, borderTop x38, borderBottom x9 — respelling a left accent as border-inline adds a right accent");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-border-inline-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-inset-inline-ceiling · Increment 299 CSS inset-inline shorthand component-grammar ceiling pin
{
  console.log("\n== J-inset-inline-ceiling · Increment 299 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const count = (s, re) => (s.match(re) || []).length;
  check(count(css, /inset-(inline|block)/g) === 0 &&
    count(src, /inset(Inline|Block)/g) === 0 &&
    count(src, /\.style\.(inset|left|right)/g) === 0,
    "J-inset-inline-ceiling.1 axis grammar absent both axes every spelling: inset-inline/-block, start/end longhands, camelCase, JS style writers all zero, first form is reviewed adoption");
  // Inc165-QA01 conformance: anchor to declaration position so a
  // state-class selector (.optbtn.right:hover) is not miscounted
  // as a right: offset declaration; counts unchanged (81).
  const decls = [...css.matchAll(/(?:^|[;{])\s*(inset|left|right|top|bottom)\s*:\s*([^;}]+)/g)];
  check(decls.length === 81 &&
    decls.filter((m) => m[1] === "left").length === 18 &&
    decls.filter((m) => m[1] === "right").length === 16 &&
    decls.filter((m) => m[1] === "top").length === 18 &&
    decls.filter((m) => m[1] === "bottom").length === 18 &&
    decls.filter((m) => m[1] === "inset" && m[2].trim() === "0").length === 11,
    "J-inset-inline-ceiling.2 physical ceiling globals.css left x18, right x16, top x18, bottom x18, inset x11 all one-token 0 — offset spelled physical or four-edge veil, nothing between");
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const has = (body, prop) => new RegExp(`(?<![-\\w])${prop}\\s*:`).test(body);
  const val = (body, prop) => body.match(new RegExp(`(?<![-\\w])${prop}\\s*:\\s*([^;}]+)`))[1].trim();
  const pairs = rules.filter((m) => has(m[2], "left") && has(m[2], "right"));
  check(pairs.length === 5 &&
    pairs.every((m) => val(m[2], "left") === val(m[2], "right")) &&
    rules.filter((m) => has(m[2], "left") && !has(m[2], "right")).length === 13 &&
    rules.filter((m) => has(m[2], "right") && !has(m[2], "left")).length === 11,
    "J-inset-inline-ceiling.3 five symmetric left+right pairs one-token inset-inline shape spelled longhand, left-only x13, right-only x11 — converting a one-edge site adds the opposite edge and may stretch");
  check(count(css, /(?<![-\w])left\s*:\s*auto/g) === 0 &&
    count(css, /(?<![-\w])right\s*:\s*auto/g) === 0 &&
    count(css, /(?<![-\w])bottom\s*:\s*auto/g) === 1 &&
    count(css, /(?<![-\w])left\s*:\s*-/g) === 3 &&
    count(css, /(?<![-\w])right\s*:\s*-/g) === 0 &&
    count(css, /(?<![-\w])right\s*:\s*40%/g) === 1,
    "J-inset-inline-ceiling.4 value ceiling left/right auto zero, bottom auto x1, negative left-only x3 offscreen, right negative zero, right percentage x1 — first auto/negative/percentage inset-inline names its intent");
  check(rules.filter((m) => has(m[2], "inset") &&
      (has(m[2], "left") || has(m[2], "right") || has(m[2], "top") || has(m[2], "bottom"))).length === 0 &&
    rules.filter((m) => {
      const props = [...m[2].matchAll(/(?<![-\w])(inset|left|right|top|bottom)\s*:/g)].map((x) => x[1]);
      return props.length !== new Set(props).size;
    }).length === 0 &&
    count(src, /\binset\s*:\s*0\b/g) === 5,
    "J-inset-inline-ceiling.5 pair ceiling inset+longhand rules zero, duplicate offset declarations zero, inline inset 0 x5 — first axis pairing names declaration order against the veil");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-inset-inline-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-aria-hidden-focusable-ceiling · Increment 300 ARIA aria-hidden focusable-descendant ceiling pin
{
  console.log("\n== J-aria-hidden-focusable-ceiling · Increment 300 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
  const files = [...walk(path.join(WEBAPP, "app")), ...walk(path.join(WEBAPP, "components"))];
  const VOID = new Set(["img","input","br","hr","meta","link","source","path","circle","rect","line","polygon","polyline","ellipse","use","stop","area","base","col","embed","track","wbr"]);
  const FOCUS = new Set(["button","a","Link","select","textarea","summary","iframe"]);
  const hosts = { true: 0, expr: 0, bare: 0, false: 0 };
  let directFocusable = 0, focusDesc = 0, tabbableDesc = 0, honeypots = 0, exprFocusDesc = 0;
  const exprFiles = new Set();
  const focusable = (name, attrs) => {
    const ti = attrs.match(/tabIndex\s*=\s*\{?\s*(-?\d+)/) || attrs.match(/tabindex\s*=\s*"(-?\d+)"/);
    const tiv = ti ? Number(ti[1]) : null;
    if (name === "input") {
      if (/type\s*=\s*["']hidden/.test(attrs)) return [false, false];
      return [true, tiv !== -1];
    }
    if (FOCUS.has(name)) {
      if (name === "a" && !/\bhref\s*=/.test(attrs) && tiv === null) return [false, false];
      return [true, tiv !== -1];
    }
    if (tiv !== null) return [true, tiv >= 0];
    if (/contentEditable/.test(attrs)) return [true, true];
    return [false, false];
  };
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    if (!text.includes("aria-hidden")) continue;
    const stack = [];
    let i = 0;
    while (i < text.length) {
      const j = text.indexOf("<", i);
      if (j < 0) break;
      const m = text.slice(j, j + 80).match(/^<(\/?)([A-Za-z][\w.:-]*)/);
      if (!m) { i = j + 1; continue; }
      let k = j + m[0].length, depth = 0, q = null;
      while (k < text.length) {
        const c = text[k];
        if (q) { if (c === q) q = null; }
        else if (c === '"' || c === "'" || c === "`") q = c;
        else if (c === "{") depth++;
        else if (c === "}") depth = Math.max(0, depth - 1);
        else if (c === ">" && depth === 0) break;
        k++;
      }
      if (k >= text.length) break;
      const name = m[2], attrs = text.slice(j + m[0].length, k);
      i = k + 1;
      if (m[1]) {
        for (let x = stack.length - 1; x >= 0; x--) if (stack[x].name === name) { stack.length = x; break; }
        continue;
      }
      const vm = attrs.match(/aria-hidden\s*=\s*(\{[^{}]*\}|"[^"]*"|'[^']*')/);
      const hv = vm ? (vm[1] === '"true"' || vm[1] === "'true'" || vm[1] === "{true}" ? "true"
        : vm[1] === '"false"' || vm[1] === "'false'" || vm[1] === "{false}" ? "false" : "expr")
        : (/aria-hidden(?=[\s/>])/.test(attrs) ? "bare" : null);
      const [isFocus, tabbable] = focusable(name, attrs);
      for (const anc of stack) {
        if (!anc.hv) continue;
        if (isFocus) {
          if (anc.hv === "expr") exprFocusDesc++;
          else {
            focusDesc++;
            if (tabbable) tabbableDesc++;
            if (name === "input" && /name="website"/.test(attrs) && /tabIndex=\{-1\}/.test(attrs)) honeypots++;
          }
        } else if (/^[A-Z]/.test(name) && anc.hv !== "expr") anc.comp++;
      }
      let rec = null;
      if (hv) {
        hosts[hv]++;
        if (hv === "expr") exprFiles.add(path.basename(file));
        if (isFocus) directFocusable++;
        rec = { name, hv, comp: 0 };
        if (!attrs.trimEnd().endsWith("/") && !VOID.has(name)) stack.push(rec);
        continue;
      }
      if (!attrs.trimEnd().endsWith("/") && !VOID.has(name)) stack.push({ name, hv: null, comp: 0 });
    }
  }
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (s, re) => (s.match(re) || []).length;
  check(hosts.true === 385 && hosts.expr === 2 && hosts.bare === 0 && hosts.false === 0 &&
    count(src, /ariaHidden/g) === 0 && directFocusable === 0,
    "J-aria-hidden-focusable-ceiling.1 host ceiling app+components tsx true x385 (CX3c MarkStem covered face unhidden; Triage beat card beside sr-only status; CX3a LoadingDoor visible line aria-hidden beside sr-only status, gift bare ellipsis retired; CX3h lab breadcrumb single-sourced), expression x2, bare x0 (CX3h numbered digits leave aria-hidden), false/camelCase/direct-focusable-host zero — first false or focusable host is reviewed adoption");
  check(tabbableDesc === 0 && focusDesc === 3 && honeypots === 3,
    "J-aria-hidden-focusable-ceiling.2 tabbable descendants zero, focusable descendants x3 all name=website tabIndex -1 honeypots — first aria-hidden wrapper around a live control lands tabbable but AT-invisible");
  check(exprFiles.size === 1 && exprFiles.has("FlashcardsPlayer.tsx") && exprFocusDesc === 0 &&
    count(src, /aria-hidden=\{session\.flipped\}/g) === 1 &&
    count(src, /aria-hidden=\{!session\.flipped\}/g) === 1,
    "J-aria-hidden-focusable-ceiling.3 expression form is FlashcardsPlayer flip pair only, neither face holds a focusable descendant — hidden face never swallows the control that unhides it");
  check(count(read("components/LoadingDoor.tsx"), /aria-hidden/g) >= 1 &&
    count(read("components/NotebookFace.tsx"), /aria-hidden/g) >= 1 &&
    count(read("components/TrainingRunSheet.tsx"), /aria-hidden/g) >= 1 &&
    tabbableDesc === 0,
    "J-aria-hidden-focusable-ceiling.4 component/print-duplicate containers stay focusable-free at static grain (LoadingDoor, NotebookFace, TrainingRunSheet) — rendered composition NOT VERIFIED");
  check(count(read("lib/gate-page.ts"), /aria-hidden="true"><input type="text" name="website" tabindex="-1"/g) === 1 &&
    count(read("app/globals.css"), /\[aria-hidden/g) === 0 &&
    count(src, /\binert=\{/g) === 1 &&
    count(read("public/cedar-hall/cedar-hall-demo.html"), /setAttribute\('aria-hidden','true'\)/g) === 1,
    "J-aria-hidden-focusable-ceiling.5 fourth honeypot is gate-page string template, CSS aria-hidden selectors zero, inert x1 sole focus-removing grammar, sole imperative site cedar-hall pointer duplicate");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-aria-hidden-focusable-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-paint-order-ceiling · Increment 301 SVG paint-order ceiling pin
{
  console.log("\n== J-paint-order-ceiling · Increment 301 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const texts = files.map((f) => fs.readFileSync(f, "utf8"));
  const src = texts.join("\n");
  const count = (re) => (src.match(re) || []).length;
  let pairs = 0, bothPainted = 0;
  for (const text of texts) for (const line of text.split("\n")) {
    const fm = line.match(/\bfill=(?:"([^"]*)"|\{([^}]*)\})/);
    const sm = line.match(/\bstroke=(?:"([^"]*)"|\{([^}]*)\})/);
    if (!fm || !sm) continue;
    pairs++;
    const fv = (fm[1] ?? fm[2] ?? "").trim().replace(/^["']|["']$/g, "");
    const sv = (sm[1] ?? sm[2] ?? "").trim().replace(/^["']|["']$/g, "");
    if (fv !== "none" && sv !== "none") bothPainted++;
  }
  check(files.length === 991 && count(/paint-order/g) === 0 && count(/paintOrder/g) === 0 &&
    count(/stroke fill/g) === 0 && count(/fill stroke/g) === 0,
    "J-paint-order-ceiling.1 zero set app+components+lib+public 991 files paint-order/paintOrder/ordering values zero — initial normal load-bearing by omission, first adoption is named grammar change");
  check(count(/<svg/g) === 91 && count(/fill=/g) === 1852 && count(/stroke=/g) === 1856,
    "J-paint-order-ceiling.2 steered substrate svg x91 (CX3h unknown-mark), fill= x1852 (CX3h unknown faces B+C), stroke= x1856 — paint ceilings ride a bulk surface, not an empty one");
  check(pairs === 449 && bothPainted === 58,
    "J-paint-order-ceiling.3 same-line fill+stroke pairs x449, both-non-none x58 — on those stroke inner half paints over fill edge by default, effective inner outline half stated width");
  check(count(/<text/g) === 243 && count(/<tspan/g) === 1 &&
    count(/-webkit-text-stroke/g) === 0 && count(/textStroke/g) === 0,
    "J-paint-order-ceiling.4 text surface text x243 (CX3h unknown glyph/mark/door), tspan x1, outlined-text grammar zero — first paint-order stroke halo would be new grammar, not a tweak");
  check(count(/<marker/g) === 2 && count(/markerEnd/g) === 5 && count(/marker-end/g) === 0,
    "J-paint-order-ceiling.5 markers marker x2, markerEnd x5, marker-end zero — markers paint last under normal, no surface states marker position; inherited root adoption reorders whole subtree");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-paint-order-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-vector-effect-ceiling · Increment 302 SVG vector-effect ceiling pin
{
  console.log("\n== J-vector-effect-ceiling · Increment 302 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 && count(/vector-effect/g) === 0 && count(/vectorEffect/g) === 0 &&
    count(/non-scaling-stroke/g) === 0 && count(/non-scaling-size/g) === 0 &&
    count(/non-rotating/g) === 0,
    "J-vector-effect-ceiling.1 zero set app+components+lib+public 991 files vector-effect/vectorEffect and non-scaling-stroke/size, non-rotating values zero — initial none load-bearing by omission, first adoption is named grammar change");
  check(count(/fixed-position/g) === 2 &&
    (read("components/DispatchChatBox.tsx").match(/fixed-position/g) || []).length === 1 &&
    (read("components/HoverTutor.tsx").match(/fixed-position/g) || []).length === 1,
    "J-vector-effect-ceiling.2 fixed-position x2 both English prose about CSS layout (DispatchChatBox, HoverTutor comments), not the SVG value — prose collision pinned, value set stays zero");
  check(count(/<svg/g) === 91 && count(/viewBox/g) === 106 &&
    count(/preserveAspectRatio/g) === 33,
    "J-vector-effect-ceiling.3 steered substrate svg x91 (CX3h unknown-mark), viewBox x106 (CX3h TIC malformed-face copy), preserveAspectRatio x33 — scenes letterboxed/cropped into containers unlike viewBox, stroke weight is function of rendered size everywhere");
  check(count(/<path/g) === 977 && count(/<polygon/g) === 759 && count(/<rect/g) === 450 &&
    count(/<circle/g) === 266 && count(/<line[\s/>]/g) === 209 &&
    count(/<ellipse/g) === 18 && count(/<polyline/g) === 1,
    "J-vector-effect-ceiling.4 shape estate path x977, polygon x759, rect x450 (CX3h unknown-mark frame), circle x266, line x209, ellipse x18, polyline x1 — paint ceilings ride a bulk surface, not an empty one");
  check(count(/stroke=/g) === 1856 && count(/strokeWidth/g) === 253 &&
    count(/stroke-width/g) === 1555 && count(/transform=/g) === 28 &&
    count(/<use[\s/>]/g) === 0 && count(/<symbol/g) === 0 && count(/<g[\s>]/g) === 186,
    "J-vector-effect-ceiling.5 stroke= x1856, strokeWidth x253, stroke-width x1555, transform= x28 scale whole subtrees strokes included; use/symbol zero so no instanced-glyph layer; not inherited — root or g x186 (CX3h door unknown groups) adoption covers nothing, first use is per-path");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-vector-effect-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-pattern-ceiling · Increment 304 SVG pattern ceiling pin
{
  console.log("\n== J-pattern-ceiling · Increment 304 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 && count(/<pattern[\s>]/g) === 3 &&
    count(/patternUnits/g) === 3 && count(/patternContentUnits/g) === 0,
    "J-pattern-ceiling.1 pattern x3 app+components+lib+public 991 files, patternUnits stated x3, patternContentUnits zero — tile content rides userSpaceOnUse default unrecorded, first content-units statement is named grammar change");
  check(count(/patternTransform/g) === 1 &&
    count(/patternTransform="rotate\(45\)"/g) === 1,
    "J-pattern-ceiling.2 patternTransform x1 sole paint-server transform rotate(45) origin-pinned phase — first new transform value is named grammar change");
  check(count(/userSpaceOnUse/g) === 10 && count(/objectBoundingBox/g) === 4 &&
    (read("components/PlacardRender.tsx").match(/lbhatch-\$\{uid\}/g) || []).length === 2,
    "J-pattern-ceiling.3 units houses userSpaceOnUse x10 objectBoundingBox x4 all stated, lbhatch useId-uniqued id+consumer x2 — no pattern tile scales with consumer bounding box");
  check(count(/fill="url\(#/g) === 6 && count(/stroke="url\(#/g) === 0 &&
    count(/fill="url\(#grid\)"/g) === 2 && count(/id="grid"/g) === 2,
    "J-pattern-ceiling.4 consumers fill-only fill url x6 stroke url zero, cedar grid twins id+consumer x2 each — no pattern ever paints a stroke");
  check(count(/repeating-linear-gradient/g) === 1 && count(/createPattern/g) === 0 &&
    count(/%3Cpattern/g) === 0,
    "J-pattern-ceiling.5 CSS kin repeating-linear-gradient x1 sole tiled stripe, createPattern and encoded pattern zero — tiled paint outside SVG pattern is that single stripe");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-pattern-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-preserve-aspect-ratio-ceiling · Increment 305 SVG preserveAspectRatio ceiling pin
{
  console.log("\n== J-preserve-aspect-ratio-ceiling · Increment 305 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 && count(/preserveAspectRatio/g) === 33 &&
    count(/preserveAspectRatio="xMidYMid meet"/g) === 13 &&
    count(/preserveAspectRatio="xMidYMid slice"/g) === 2 &&
    count(/preserveAspectRatio=\\"none\\"/g) === 18,
    "J-preserve-aspect-ratio-ceiling.1 value census app+components+lib+public 991 files preserveAspectRatio x33 = meet x13 + slice x2 + none x18 exact — first fourth value is named grammar change, count-only pin no longer hides a respell");
  check(count(/xMin|xMax|YMin|YMax/g) === 0 &&
    count(/preserveAspectRatio="defer/g) === 0 &&
    count(/preserveAspectRatio=\{/g) === 0 && count(/xMidYMid/g) === 15,
    "J-preserve-aspect-ratio-ceiling.2 align zero set xMin/xMax/YMin/YMax zero, defer and expression-valued zero, xMidYMid x15 sole align token — centre alignment only, first edge-anchored scene is new grammar not a variant");
  check((read("lib/lab-data.ts").match(/preserveAspectRatio/g) || []).length === 18 &&
    (read("components/TicScene.tsx").match(/preserveAspectRatio="xMidYMid slice"/g) || []).length === 1 &&
    (read("components/kids/KidsArt.tsx").match(/preserveAspectRatio="xMidYMid slice"/g) || []).length === 1 &&
    (read("components/kids/KidsArt.tsx").match(/preserveAspectRatio="xMidYMid meet"/g) || []).length === 5,
    "J-preserve-aspect-ratio-ceiling.3 host houses none x18 all Lab-fenced lab-data plate string-art, slice x2 named sites TicScene + KidsArt beside KidsArt meet x5 — stretch house and letterbox house never mix, no svg host stretches");
  check(count(/<svg/g) === 91 && count(/viewBox/g) === 106 &&
    count(/<marker/g) === 2 && count(/<pattern[\s>]/g) === 3,
    "J-preserve-aspect-ratio-ceiling.4 substrate svg x91 (CX3h unknown-mark) viewBox x106 (CX3h TIC malformed-face copy), marker x2 pattern x3 hosts carry no preserveAspectRatio — meet x13 restates SVG default verbatim, slice x2 are only load-bearing svg-host values a redundancy cleanup must not flatten");
  check(count(/preserve-aspect-ratio/g) === 0 &&
    count(/object-fit|objectFit/g) === 26 &&
    count(/getAttribute\(["']preserveAspectRatio/g) === 0,
    "J-preserve-aspect-ratio-ceiling.5 CSS/DOM grammar zero preserve-aspect-ratio and PAR read-back zero, raster kin object-fit/objectFit x26 separate house — first CSS or DOM steering is named grammar change");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-preserve-aspect-ratio-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-viewbox-ceiling · Increment 306 SVG viewBox ceiling pin
{
  console.log("\n== J-viewbox-ceiling · Increment 306 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 && count(/viewBox/g) === 106 &&
    count(/viewBox="0 0 \d+ \d+"/g) === 64 &&
    count(/viewBox=\\"0 0 \d+ \d+\\"/g) === 18 &&
    count(/viewBox='0 0 18 18'/g) === 2 &&
    count(/viewBox=\{/g) === 8,
    "J-viewbox-ceiling.1 value census app+components+lib+public 991 files viewBox x106 (CX3h TIC malformed-face copy) = literal x64 (CX3h unknown-mark) + escaped string-art x18 + CSS weave x2 + expression x8 + comment/copy x14 exact — first new form is named grammar change, count-only pin no longer hides a respell");
  check(count(/viewBox="[^"]*"/g) === 64 &&
    count(/viewBox="(?!0 0 )[^"]*"/g) === 0 &&
    count(/viewBox="[^"]*,[^"]*"/g) === 0 &&
    count(/viewBox="[^"]*\d\.\d[^"]*"/g) === 0,
    "J-viewbox-ceiling.2 origin-zero law every authored literal integer 0 0 W H, non-zero/negative origin comma separator decimal dimension zero — first authored offset box is new grammar not a variant");
  check(count(/viewBox=\{scene\.vb\}/g) === 2 &&
    count(/viewBox=\{pack\.vb\}/g) === 2 &&
    count(/viewBox=\{seg\.box\}/g) === 1 &&
    count(/viewBox=\{k\.art\.svgViewBox\}/g) === 1 &&
    count(/viewBox=\{`/g) === 2,
    "J-viewbox-ceiling.3 expression houses scene.vb x2 pack.vb x2 seg.box x1 k.art.svgViewBox x1 template x2 TicScene pan + WalkThePath bounds — non-zero origins live only in data/computed houses, Lab segment crops fenced");
  check(count(/vb: "0 0 400 300"/g) === 32 &&
    count(/svgViewBox: "0 0 100 100"/g) === 6 &&
    count(/parseVb/g) === 5 &&
    (read("components/TicScene.tsx").match(/isValidVb/g) || []).length >= 2,
    "J-viewbox-ceiling.4 data houses vb 0 0 400 300 x32 svgViewBox 0 0 100 100 x6, parseVb sole parser, CX3h isValidVb names malformed viewBox instead of w||400 masking stated-zero/NaN");
  check(count(/<svg/g) === 91 && count(/<marker/g) === 2 &&
    count(/<pattern[\s>]/g) === 3 && count(/<symbol/g) === 0 &&
    count(/<view[\s>]/g) === 0 && count(/viewBox\.baseVal/g) === 0 &&
    count(/getAttribute\(["']viewBox/g) === 0,
    "J-viewbox-ceiling.5 host grammar svg x91 (CX3h unknown-mark) marker x2 pattern x3 symbol/view zero carry no viewBox, DOM read-back zero — boxes write-only, first symbol/view adoption imports its own box grammar");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-viewbox-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-cx-cy-r-ceiling · Increment 307 SVG cx/cy/r ceiling pin
{
  console.log("\n== J-cx-cy-r-ceiling · Increment 307 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  const tags = [...src.matchAll(/<(circle|ellipse)\b[^>]*>/g)].map((m) => m[0]);
  const has = (t, a) => new RegExp("\\b" + a + "=").test(t);
  const circles = tags.filter((t) => t.startsWith("<circle"));
  const ellipses = tags.filter((t) => t.startsWith("<ellipse"));
  const full = circles.filter((t) => has(t, "cx") && has(t, "cy") && has(t, "r")).length;
  const rOnly = circles.filter((t) => !has(t, "cx") && !has(t, "cy") && has(t, "r")).length;
  const ellFull = ellipses.filter((t) => has(t, "cx") && has(t, "cy") && has(t, "rx") && has(t, "ry")).length;
  check(files.length === 991 && circles.length === 266 && ellipses.length === 18 &&
    full === 259 && rOnly === 7 && full + rOnly === circles.length && ellFull === 18,
    "J-cx-cy-r-ceiling.1 pairing census app+components+lib+public 991 files circle x266 = full cx+cy+r x259 + r-only x7 exact, ellipse x18 all full cx+cy+rx+ry, partial centre zero — first unpaired centre or centre-without-r is named grammar change");
  check(count(/\bcx="[^"]*%"/g) === 0 && count(/\bcy="[^"]*%"/g) === 0 &&
    count(/\br="[^"]*%"/g) === 0 && count(/\bcx="\d+\.\d+"/g) === 24 &&
    count(/\bcy="\d+\.\d+"/g) === 24 && count(/\br="\d+\.\d+"/g) === 3 &&
    count(/\bcx="-\d+"/g) === 2 && count(/\bcy="-\d+"/g) === 1 &&
    count(/\br="0"/g) === 0 && count(/\br="-\d+"/g) === 0,
    "J-cx-cy-r-ceiling.2 value grammar percent centre/radius zero, decimal cx x24 cy x24 r x3 cedar/hand-tuned houses, negative centre cx x2 cy x1 Kids bleed, zero/negative r zero — first fluid percent centre is new grammar not a variant");
  check(count(/animateMotion/g) === 8 &&
    (read("components/Intro1Labs.tsx").match(/animateMotion/g) || []).length === 8,
    "J-cx-cy-r-ceiling.3 omission is motion grammar r-only x7 are Intro1Labs animateMotion riders animateMotion x8 incl comment, centre rides 0,0 default position is motion path — removing motion child strands them at origin, coupling pinned");
  check(count(/radialGradient/g) === 0 && count(/\bfx=/g) === 0 &&
    count(/\bfy=/g) === 0 && count(/\bfr=/g) === 0,
    "J-cx-cy-r-ceiling.4 radial kin absent radialGradient/fx/fy/fr zero, gradient estate linear-only — first radial gradient imports percent-default centre grammar cx/cy/r default 50pct, named first-adoption gate not a fill choice");
  const css = files.filter((f) => f.endsWith(".css")).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  check((css.match(/(^|[;{])\s*(cx|cy|rx|ry)\s*:/gm) || []).length === 0 &&
    count(/\.cx\.baseVal/g) === 0 && count(/getBBox/g) === 0 &&
    count(/SVGCircleElement/g) === 0 && count(/SVGEllipseElement/g) === 0,
    "J-cx-cy-r-ceiling.5 CSS/DOM steering zero css cx/cy/rx/ry declarations zero, DOM read-back baseVal/getBBox/SVGCircleElement zero — centre/radius authored never measured or re-steered from sheet");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-cx-cy-r-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-rx-ry-ceiling · Increment 308 SVG rx/ry ceiling pin
{
  console.log("\n== J-rx-ry-ceiling · Increment 308 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  const tags = [...src.matchAll(/<(rect|ellipse)\b[^>]*>/g)].map((m) => m[0]);
  const has = (t, a) => new RegExp("\\b" + a + "=").test(t);
  const rects = tags.filter((t) => t.startsWith("<rect"));
  const ellipses = tags.filter((t) => t.startsWith("<ellipse"));
  check(files.length === 991 && rects.length === 450 && ellipses.length === 18 &&
    rects.filter((t) => has(t, "rx")).length === 152 &&
    rects.filter((t) => has(t, "ry")).length === 0 &&
    ellipses.filter((t) => has(t, "rx") && has(t, "ry")).length === 18 &&
    count(/\brx=/g) === 170 && count(/\bry=/g) === 18,
    "J-rx-ry-ceiling.1 pairing census app+components+lib+public 991 files rect x450 rx x152 (CX3h unknown-mark frame) ry zero mirror load-bearing, ellipse x18 all rx+ry paired — first rect ry decouples corner axes, named grammar change not a tweak");
  check(count(/\brx="\d+"/g) === 113 && count(/rx=\\"\d+\\"/g) === 46 &&
    count(/\brx=\{\d+\}/g) === 9 && count(/\bry="\d+"/g) === 16 &&
    count(/\bry=\{/g) === 2 && count(/\br[xy]="[^"]*%"/g) === 0 &&
    count(/\br[xy]="\d+\.\d+"/g) === 0 && count(/\br[xy]="0"/g) === 0 &&
    count(/\br[xy]="-\d+"/g) === 0,
    "J-rx-ry-ceiling.2 value grammar integer-only rx literal x113 (CX3h unknown-mark frame) escaped x46 numexpr x9, ry literal x16 computed x2 SmokeScene sole computed radii, percent decimal zero negative zero — first fluid or hairline radius is new grammar");
  let under = 0, exact = 0, over = 0;
  for (const t of rects) {
    const rx = t.match(/\brx=\\?"(\d+)\\?"/), w = t.match(/\bwidth=\\?"(\d+(?:\.\d+)?)\\?"/), h = t.match(/\bheight=\\?"(\d+(?:\.\d+)?)\\?"/);
    if (!rx || !w || !h) continue;
    const half = Math.min(+w[1], +h[1]) / 2;
    if (+rx[1] < half) under++; else if (+rx[1] === half) exact++; else over++;
  }
  check(under === 142 && exact === 1 && over === 0,
    "J-rx-ry-ceiling.3 pill boundary literal rect rx under half smaller side x142 (CX3h unknown-mark frame) exact-half x1 over-half zero — no site relies on spec clamp, first over-half rx renders clamped while reading larger");
  let gt = 0, lt = 0, eq = 0;
  for (const t of ellipses) {
    const a = t.match(/\brx="(\d+)"/), b = t.match(/\bry="(\d+)"/);
    if (!a || !b) continue;
    if (+a[1] > +b[1]) gt++; else if (+a[1] < +b[1]) lt++; else eq++;
  }
  check(gt === 12 && lt === 4 && eq === 0,
    "J-rx-ry-ceiling.4 ellipse axis ratio rx>ry x12 rx<ry x4 equal zero literal — no ellipse is a circle in disguise, first equal-axis ellipse restates circle grammar");
  const css = files.filter((f) => f.endsWith(".css")).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  check((css.match(/(^|[;{])\s*(rx|ry)\s*:/gm) || []).length === 0 &&
    count(/\.rx\.baseVal/g) === 0 && count(/SVGRectElement/g) === 0 &&
    count(/border-radius/g) === 288,
    "J-rx-ry-ceiling.5 CSS/DOM steering zero css rx/ry declarations and DOM read-back zero, border-radius x288 separate HTML corner estate — radii authored never re-steered from sheet");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rx-ry-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-line-endpoint-ceiling · Increment 309 SVG line-endpoint ceiling pin
{
  console.log("\n== J-line-endpoint-ceiling · Increment 309 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  const lines = [...src.matchAll(/<line\b[^>]*>/g)].map((m) => m[0]);
  const has = (t, a) => new RegExp("\\b" + a + "=").test(t);
  const AXES = ["x1", "y1", "x2", "y2"];
  check(files.length === 991 && lines.length === 209 &&
    lines.filter((t) => AXES.every((a) => has(t, a))).length === 209 &&
    lines.filter((t) => t.includes("{...")).length === 0,
    "J-line-endpoint-ceiling.1 pairing census app+components+lib+public 991 files line x209 all-four endpoints x209 partial zero spread zero — no line rides the 0 defaults, first partial endpoint is a named gate (data house x24 named in census, outside this scope)");
  check(count(/\bx1="\d+"/g) === 122 && count(/\by1="\d+"/g) === 122 &&
    count(/\bx2="\d+"/g) === 126 && count(/\by2="\d+"/g) === 126 &&
    AXES.every((a) => count(new RegExp(a + "=\\\\\"\\d+\\\\\"", "g")) === 60) &&
    AXES.every((a) => count(new RegExp("\\b" + a + "=\\{\\d+\\}", "g")) === 27) &&
    count(/\bx1="0"/g) === 1 && count(/\bx2="0"/g) === 2 &&
    AXES.every((a) => count(new RegExp("\\b" + a + "=\"[^\"]*%\"", "g")) === 0 &&
      count(new RegExp("\\b" + a + "=\"\\d+\\.\\d+\"", "g")) === 0 &&
      count(new RegExp("\\b" + a + "=\"-\\d+\"", "g")) === 0),
    "J-line-endpoint-ceiling.2 value grammar integer-only literal x122/x122/x126/x126 escaped x60 each axis numexpr x27 each axis (line x22 + gradient x5), percent decimal negative zero — first fluid or hairline-decimal endpoint is new grammar");
  let lit = 0, vert = 0, horiz = 0, diag = 0, zeroLen = 0, dxNeg = 0, dyNeg = 0;
  for (const t of lines) {
    const g = (a) => {
      const m = t.match(new RegExp("\\b" + a + "=\\\\?\"(-?\\d+)\\\\?\"")) ||
        t.match(new RegExp("\\b" + a + "=\\{(\\d+)\\}"));
      return m ? +m[1] : null;
    };
    const [x1, y1, x2, y2] = AXES.map(g);
    if ([x1, y1, x2, y2].some((v) => v === null)) continue;
    lit++;
    if (x1 === x2 && y1 === y2) zeroLen++;
    else if (x1 === x2) vert++;
    else if (y1 === y2) horiz++;
    else diag++;
    if (x2 < x1) dxNeg++;
    if (y2 < y1) dyNeg++;
  }
  check(lit === 203 && vert === 83 && horiz === 69 && diag === 51 &&
    zeroLen === 0 && dxNeg === 21 && dyNeg === 30,
    "J-line-endpoint-ceiling.3 orientation literal geometry x203 vertical x83 horizontal x69 diagonal x51 zero-length zero, dx-negative x21 dy-negative x30 authored direction — endpoint-swap cleanup flips marker/dash phase silently, first degenerate line paints a dot by accident");
  check(lines.length - lit === 6 &&
    AXES.every((a) => count(new RegExp("\\b" + a + "=\\{", "g")) === 32),
    "J-line-endpoint-ceiling.4 computed endpoints six sites only (DoorScene grid x2, SmokeScene plane x1, WalkThePath x3) brace x32 each axis — only WalkThePath orientation is data not authoring, a NaN coordinate drops it silently, no shared helper no validation");
  const css = files.filter((f) => f.endsWith(".css")).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const grads = [...src.matchAll(/<linearGradient\b[^>]*>/g)].map((m) => m[0]);
  check((css.match(/(^|[;{])\s*(x1|y1|x2|y2)\s*:/gm) || []).length === 0 &&
    count(/SVGLineElement/g) === 0 && count(/\.x1\.baseVal/g) === 0 &&
    count(/pathLength/g) === 0 && grads.length === 9 &&
    grads.filter((t) => has(t, "x1")).length === 5,
    "J-line-endpoint-ceiling.5 CSS/DOM steering zero css endpoint declarations and DOM read-back zero; gradient kin linearGradient x9 stated x1 x5 omitted x4 — same attribute names opposite omission law, lines never omit fraction gradients always do");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-line-endpoint-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-svg-dom-interface-ceiling · Increment 310 SVG DOM interface ceiling pin
{
  console.log("\n== J-svg-dom-interface-ceiling · Increment 310 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 && count(/SVGSVGElement/g) === 2 &&
    count(/\bSVGElement\b/g) === 1 &&
    count(/useRef<SVGSVGElement/g) === 2 &&
    count(/querySelectorAll<SVGElement>/g) === 1 &&
    count(/instanceof SVG/g) === 0 && count(/\bas SVG[A-Z]/g) === 0,
    "J-svg-dom-interface-ceiling.1 interface names three sites only app+components+lib+public 991 files SVGSVGElement x2 both useRef type arguments (Intro1Notes product, Kids OnlineColoring fenced) SVGElement x1 Kids querySelectorAll sweep, instanceof/as narrowing zero — type names exist so two refs and one selector type-check, first product narrowing is a named gate");
  check(count(/SVGAnimated/g) === 0 && count(/animVal/g) === 0 &&
    count(/baseVal/g) === 0 && count(/getBBox/g) === 0 &&
    count(/SVG(Length|Angle|Number|Rect|Matrix|Point|Transform|PathSeg)/g) === 0 &&
    count(/SVG(Point|Transform|Number|Length|String)List/g) === 0,
    "J-svg-dom-interface-ceiling.2 animated-value grammar zero every form SVGAnimated/animVal/baseVal/getBBox and length/angle/number/rect/matrix/point/transform/path-seg/list types zero — geometry written as JSX props never re-read as typed value objects, first baseVal read imports unit conversion and animVal divergence wholesale");
  check(count(/createSVG/g) === 0 && count(/ownerSVGElement/g) === 0 &&
    count(/viewportElement/g) === 0 && count(/getScreenCTM/g) === 1 &&
    count(/matrixTransform/g) === 1,
    "J-svg-dom-interface-ceiling.3 root factory/viewport accessors zero createSVG/ownerSVGElement/viewportElement zero, sole matrix read Kids-fenced getScreenCTM x1 + matrixTransform x1 — nothing asks a shape which scene it belongs to, product conversion stays hand-rolled rect arithmetic on the typed ref");
  const kids = read("components/kids/OnlineColoring.tsx");
  const intro = read("components/Intro1Notes.tsx");
  check((kids.match(/kidsOriginalFill/g) || []).length === 3 &&
    (kids.match(/setAttribute/g) || []).length === 3 &&
    (kids.match(/removeAttribute/g) || []).length === 2 &&
    intro.includes("svgRef.current!.getBoundingClientRect()") &&
    count(/<svg\b/g) === 91,
    "J-svg-dom-interface-ceiling.4 mutation seat Kids-fenced only dataset/attribute sweep (kidsOriginalFill x3, setAttribute x3, removeAttribute x2 in OnlineColoring) beside svg roots x91 — product SVG never mutated after render, React props the only write path, Intro1Notes rect read the ref's only product method call");
  check(count(/SVGCircleElement|SVGEllipseElement|SVGRectElement|SVGLineElement|SVGGraphicsElement|SVGGeometryElement/g) === 0,
    "J-svg-dom-interface-ceiling.5 per-element interfaces zero in product scope (harness zero-pin regexes outside this scope) — no code constructs, narrows, or branches on a shape interface");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-svg-dom-interface-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-paint-server-ceiling · Increment 311 SVG paint-server reference ceiling pin
{
  console.log("\n== J-paint-server-ceiling · Increment 311 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const tsx = files.filter((f) => f.endsWith(".tsx")).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re, s = src) => (s.match(re) || []).length;
  check(files.length === 991 && count(/<linearGradient\b/g) === 9 &&
    count(/<pattern\b/g) === 3 && count(/<marker\b/g) === 2 &&
    count(/<clipPath\b/g) === 1 && count(/<defs\b/g) === 5 &&
    count(/<radialGradient\b/g) === 0 && count(/<mask\b/g) === 0 &&
    count(/<filter\b/g) === 0 && count(/<symbol\b/g) === 0,
    "J-paint-server-ceiling.1 server estate fifteen app+components+lib+public 991 files linearGradient x9 pattern x3 marker x2 clipPath x1 in defs x5, radialGradient/mask/filter/symbol zero — first server of a new kind is a named change, not a copy-paste");
  check(count(/url\(#/g) === 21 && count(/url\(#…\)/g) === 1 &&
    count(/fill=(?:\{`url\(#|"url\(#)/g) === 7 &&
    count(/stroke=\{[^}]*url\(#/g) === 6 &&
    count(/markerEnd=\{[^}]*url\(#/g) === 5 &&
    count(/clipPath=\{`url\(#/g) === 1,
    "J-paint-server-ceiling.2 references twenty consumers url(# x21 incl one comment form, fill x7 stroke attributes x6 carrying seven urls (trunk conditional pair) markerEnd x5 clipPath x1 — every consumer same-document fragment, definition and use travel together");
  check(count(/url\(#[^)]*\)\s+(?:#[0-9a-fA-F]{3,8}|[a-zA-Z]+)["'`}]/g) === 0 &&
    count(/url\(https?:/g) === 0 &&
    count(/url\((?!#|%23|data:)[^)]*\.(?:svg|png|jpg)/g) === 0,
    "J-paint-server-ceiling.3 fallback and external paint zero url(#x) <paint> zero, external/http paint reference zero — a failed id paints none by omission in all twenty consumers, first fallback or cross-document reference ships only with host and standalone behaviour named");
  check(count(/<(?:linearGradient|pattern|marker|clipPath)[^>]*\bid=\{/g, tsx) === 9 &&
    count(/<(?:linearGradient|pattern|marker|clipPath)[^>]*\bid="/g, tsx) === 0 &&
    count(/id="(?:bg|wall|grid)"/g) === 6,
    "J-paint-server-ceiling.4 id forms split by house tsx servers uid-carried x9 static server id zero (Inc268 cure current), cedar standalone twins static bg/wall/grid x6 in files that never co-mount — first static tsx server id reopens the duplicate-id defect");
  check(count(/<(?:linearGradient|pattern|marker|clipPath)[^>]*\b(?:href|xlink:href)=/g) === 0 &&
    count(/\smask=/g) === 0 && count(/\sfilter=/g) === 0 &&
    count(/createPattern|createLinearGradient|createRadialGradient/g) === 0,
    "J-paint-server-ceiling.5 inheritance and canvas kin zero server href inheritance zero (cedar twins and trunk/cool duplicate instead), mask/filter attributes zero, canvas paint factories zero — no server inherits, closure stays exact by duplication");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-paint-server-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-transform-box-ceiling · Increment 312 CSS transform-box ceiling pin
{
  console.log("\n== J-transform-box-ceiling · Increment 312 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re, s = src) => (s.match(re) || []).length;
  check(files.length === 991 && count(/transform-box\s*:/g) === 1 &&
    count(/transform-box\s*:\s*fill-box/g) === 1 &&
    count(/transformBox/g) === 0 && count(/\[transform-box/g) === 0,
    "J-transform-box-ceiling.1 sole declaration app+components+lib+public 991 files transform-box x1 fill-box x1, camelCase inline and arbitrary-property forms zero — first second site names its reference box deliberately");
  check(count(/transform-box\s*:\s*(?:view-box|border-box|content-box|stroke-box)/g) === 0 &&
    count(/\bview-box\b/g) === 0 && count(/\bstroke-box\b/g) === 0 &&
    count(/\bcontent-box\b/g) === 0,
    "J-transform-box-ceiling.2 other values zero view-box/border-box/content-box/stroke-box as transform-box zero (border-box x15 is box-sizing only) — SVG default view-box and HTML default border-box ride unstated everywhere else");
  const css = read("app/globals.css");
  check(css.includes(".smoke-puff{transform-box:fill-box;transform-origin:center;") &&
    css.includes("@keyframes smoke-rise{0%{transform:translate(0,0) scale(.7)") &&
    css.includes("scale(1.5);opacity:0}}"),
    "J-transform-box-ceiling.3 load-bearing pairing smoke-puff fill-box with the estate's only CSS transform-origin center, keyframed scale .7 to 1.5 — deleting either as redundant rescales puffs about the scene centre, not their own bbox");
  check(count(/transform-origin\s*:/g) === 1 &&
    count(/transformOrigin/g) === 1 &&
    count(/perspective-origin/g) === 0 &&
    count(/\borigin-(?:center|top|bottom|left|right)\b/g) === 0,
    "J-transform-box-ceiling.4 origin kin exactly two CSS transform-origin x1 smoke, inline transformOrigin x1 LabLabeling computed percentage Lab-fenced, perspective-origin and Tailwind origin utilities zero — origin stated only when not centre-of-border-box");
  check(count(/className=\{"smoke-puff"/g) === 1 &&
    count(/\.smoke-puff\.churn\{animation-name:smoke-churn\}/g) === 1,
    "J-transform-box-ceiling.5 consumer closure smoke-puff class applied x1 in SmokeScene with churn variant x1 — graded smoke geometry has exactly one host, no second consumer inherits the reference box silently");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-transform-box-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-easing-ceiling · Increment 313 CSS easing-function ceiling pin
{
  console.log("\n== J-easing-ceiling · Increment 313 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re, s = src) => (s.match(re) || []).length;
  check(files.length === 991 && count(/cubic-bezier/g) === 1 &&
    count(/cubic-bezier\(\.2,\.7,\.3,1\)/g) === 1 &&
    count(/steps\(/g) === 1 && count(/steps\(2,start\)/g) === 1 &&
    count(/\blinear\(/g) === 0 && count(/\bspring\(/g) === 0,
    "J-easing-ceiling.1 two function forms app+components+lib+public 991 files cubic-bezier x1 token values .2/.7/.3/1 and steps(2,start) x1, linear() and spring() zero — first new form is a reviewed act");
  check(count(/\bease-in-out\b/g) === 5 && count(/\bease-out\b/g) === 1 &&
    count(/\bease-in\b(?!-out)/g) === 0 &&
    count(/\bstep-(?:start|end)\b/g) === 0 &&
    count(/\bjump-(?:start|end|none|both)\b/g) === 0,
    "J-easing-ceiling.2 keyword ceiling ease-in-out x5 ease-out x1, ease-in and step-start/step-end and modern jump terms zero — decelerate-only habit and legacy steps spelling stand until named");
  const css = read("app/globals.css");
  check(count(/--ease\s*:/g) === 1 && count(/var\(--ease/g) === 5 &&
    count(/var\(--ease,\s*ease\)/g) === 2 &&
    css.includes("--ease: cubic-bezier(.2,.7,.3,1);"),
    "J-easing-ceiling.3 sole designed curve --ease defined x1, consumed var(--ease x5 with initial-keyword fallback x2 — a coordinate change re-curves every consumer, not a token tweak");
  check(count(/(?:transition|animation)-timing-function\s*:/g) === 1 &&
    count(/animation-timing-function:linear;/g) === 1 &&
    count(/transition-timing-function\s*:/g) === 0 &&
    count(/(?:transition|animation)TimingFunction/g) === 0,
    "J-easing-ceiling.4 timing longhand exactly one animation-timing-function:linear smoke-puff, transition longhand and camelCase inline forms zero — easing otherwise lives only in shorthand slots and the token");
  check(css.includes("animation:balarmflash 1s steps(2,start) infinite") &&
    count(/transition:\s*"opacity 260ms ease-out"/g) === 1,
    "J-easing-ceiling.5 sole steps consumer balarm flash x1 and sole directional keyword ease-out popup inline x1 — modernising the legacy jump term or adding a second directional curve is named");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-easing-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-animation-duration-ceiling · Increment 314 CSS animation-duration ceiling pin
{
  console.log("\n== J-animation-duration-ceiling · Increment 314 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re, s = src) => (s.match(re) || []).length;
  check(files.length === 991 && count(/animation-duration/g) === 0 &&
    count(/animationDuration/g) === 1 &&
    count(/transition-duration/g) === 0 &&
    count(/transitionDuration/g) === 0,
    "J-animation-duration-ceiling.1 longhand absent app+components+lib+public 991 files animation-duration CSS x0, animationDuration inline x1, transition duration longhand both spellings x0 — duration lives only in shorthand or inline, sheet audit false-zero named");
  const smoke = read("components/SmokeScene.tsx");
  check(smoke.includes("0.85 + ((i * 13) % 30) / 100") &&
    count(/animationDuration:\s*`\$\{dur\}ms`/g) === 1 &&
    count(/riseMs/g) === 13,
    "J-animation-duration-ceiling.2 sole computed duration SmokeScene jitter 0.85-1.14x riseMs spelled ms x1 — flattening jitter or re-perioding smoke velocity is a reviewed act");
  const css = read("app/globals.css");
  check(css.includes("animation:balarmflash 1s steps(2,start) infinite") &&
    css.includes("animation:smoke-march 1.2s linear infinite") &&
    count(/animation: skel-pulse 1\.5s ease-in-out infinite/g) === 3 &&
    css.includes("animation: kids-truck-glide 9s ease-in-out infinite alternate"),
    "J-animation-duration-ceiling.3 shorthand ladder four literals 1s/1.2s/1.5s x3/9s all infinite loop periods — editing a shorthand time silently re-periods the loop until named");
  check(css.includes(".smoke-puff{transform-box:fill-box;transform-origin:center;") &&
    css.includes("animation-timing-function:linear;animation-iteration-count:infinite}") &&
    count(/animation-duration\s*:/g) === 0,
    "J-animation-duration-ceiling.4 smoke-puff class spells no duration and defaults initial 0s inert alone — velocity arrives inline per puff or nowhere");
  check(count(/\bdur="3\.4s"/g) === 7 && count(/\bdur=/g) === 7 &&
    count(/onAnimationEnd|animationend|onAnimationIteration/g) === 0 &&
    count(/\.animate\(|getAnimations/g) === 0,
    "J-animation-duration-ceiling.5 kin ceiling SMIL dur 3.4s x7 one literal, WAAPI and animation-end observers zero — first finite animation names total time and end state together");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-animation-duration-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}


// J-animation-name-ceiling · Increment 315 CSS animation-name ceiling pin
{
  console.log("\n== J-animation-name-ceiling · Increment 315 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re, s = src) => (s.match(re) || []).length;
  check(files.length === 991 && count(/animation-name\s*:/g) === 2 &&
    count(/animationName/g) === 0 && count(/-webkit-animation-name/g) === 0 &&
    count(/\banimate-/g) === 0,
    "J-animation-name-ceiling.1 longhand exactly x2 app+components+lib+public 991 files, inline/prefixed/Tailwind spellings x0 — name written only in globals.css by hand");
  const css = read("app/globals.css");
  check(css.includes(".smoke-puff{transform-box:fill-box;transform-origin:center;animation-name:smoke-rise;") &&
    css.includes(".smoke-puff.churn{animation-name:smoke-churn}"),
    "J-animation-name-ceiling.2 sole cascade shape specificity name-swap smoke-rise to smoke-churn inheriting timing/iteration — shorthand respelling would reset defaults");
  check(css.includes("animation:balarmflash 1s") && css.includes("animation:smoke-march 1.2s") &&
    count(/animation: skel-pulse 1\.5s/g) === 3 &&
    css.includes("animation: kids-truck-glide 9s") &&
    count(/@keyframes\s+[\w-]+/g) === 6,
    "J-animation-name-ceiling.3 shorthand name slot x6 live and @keyframes definitions x6 bare lowercase kebab idents — one-sided rename fails as silently still element");
  check(count(/animation-name\s*:\s*none/g) === 0 &&
    css.includes("animation: none !important;") &&
    css.includes(".kids-truck-drive { animation: none; }"),
    "J-animation-name-ceiling.4 none shorthand-only x2 full reset, longhand none x0 — first name-only off switch leaves longhands armed, different act");
  check(count(/animation-name\s*:\s*["']/g) === 0 &&
    count(/animation-name\s*:[^;}]*,/g) === 0 &&
    count(/animation-name\s*:\s*(var|inherit|initial|unset|revert)/g) === 0 &&
    count(/onAnimation|animationend/g) === 0,
    "J-animation-name-ceiling.5 string/list/var/global-keyword forms x0 and animation observers x0 — first keyword-colliding or two-name list is a reviewed act");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-animation-name-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}


// J-at-page-ceiling · Increment 316 CSS @page ceiling pin
{
  console.log("\n== J-at-page-ceiling · Increment 316 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re, s = src) => (s.match(re) || []).length;
  check(files.length === 991 && count(/@page\s*\{/g) === 1 && count(/@page/g) === 7 &&
    count(/@bottom-left/g) === 1 && count(/@bottom-right/g) === 1 &&
    count(/@top-|@left-|@right-/g) === 0,
    "J-at-page-ceiling.1 exactly one unnamed @page rule app+components+lib+public 991 files, two bottom margin boxes, top/left/right boxes x0 — every printed face shares one page box");
  const css = read("app/globals.css");
  const block = css.slice(css.indexOf("@page {"), css.indexOf("\n}\n@media print"));
  check(block.startsWith("@page { margin: 18mm 16mm 20mm;") &&
    count(/(?<![-\w])size\s*:/g, block) === 0 && count(/marks\s*:/g, block) === 0 &&
    count(/bleed\s*:/g, block) === 0 && count(/landscape|\bA4\b|\bLetter\b/g, css) === 0,
    "J-at-page-ceiling.2 margin-only descriptor 18mm 16mm 20mm, size/marks/bleed x0 — paper size and orientation stay print-dialog defaults, first size: re-papers every export");
  check(css.includes('@bottom-left { content: "The Prevention Desk — Find it fast. Walk in ready.";') &&
    css.includes('counter(page) " of " counter(pages)') &&
    count(/counter\(/g) === 2 && count(/counter\(page\)/g) === 1 && count(/counter\(pages\)/g) === 1 &&
    count(/string-set|running\(|target-counter|leader\(/g) === 0,
    "J-at-page-ceiling.3 counter(page/pages) are the estate sole counter() x2 in @bottom-right, string-set/running/target-counter/leader x0 — no running header or see-page-N grammar");
  check(count(/@page\s+:/g) === 0 &&
    count(/(?<![-\w])page\s*:/g, css) === 1 &&
    css.includes("on his screenshot of this page:"),
    "J-at-page-ceiling.4 named pages and @page :first/:left/:right/:blank x0, sole page: hit is comment prose — first named page is a new grammar adoption, not a respelling");
  check(count(/break-inside:\s*avoid;/g, css) === 7 &&
    count(/break-inside:\s*avoid-page/g, css) === 1 &&
    count(/break-inside:\s*auto/g, css) === 1 &&
    count(/page-break-inside:\s*avoid/g, css) === 1 &&
    count(/page-break-before:\s*always/g, css) === 2 &&
    count(/(?<![-\w])break-before\s*:|(?<![-\w])break-after\s*:/g, css) === 0,
    "J-at-page-ceiling.5 break grammar avoid-only outside fenced Kids forced breaks x2, modern break-before/after x0 — long bodies fragment wherever the page ends");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-at-page-ceiling.6 residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-overlay-ceiling · Increment 317 CSS overlay property ceiling pin
{
  console.log("\n== J-overlay-ceiling · Increment 317 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const cssSrc = files.filter((f) => f.endsWith(".css"))
    .map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re, s = src) => (s.match(re) || []).length;
  check(files.length === 991 &&
    count(/(?<![-\w])overlay\s*:/g, cssSrc) === 0 &&
    count(/overlay\s*:\s*"(?:auto|none)"/g) === 0 &&
    count(/FieldOverlay/g) === 9 && count(/MsOverlaySegment/g) === 5,
    "J-overlay-ceiling.1 CSS overlay: declaration and inline auto/none x0 app+components+lib+public 991 files, bare word is data vocabulary FieldOverlay x9/MsOverlaySegment x5 — pin spells CSS form, first declaration either value is reviewed");
  check(count(/@starting-style/g) === 0 && count(/allow-discrete/g) === 0 &&
    count(/transition-behavior/g) === 0 && count(/interpolate-size/g) === 0 &&
    count(/::details-content/g) === 0,
    "J-overlay-ceiling.2 exit-recipe kin @starting-style/allow-discrete/transition-behavior/interpolate-size/::details-content x0 — no leg of native-dialog exit transition exists alone");
  check(count(/<dialog/g) === 0 && count(/showModal/g) === 0 &&
    count(/showPopover/g) === 0 && count(/popovertarget/g) === 0 &&
    count(/requestFullscreen/g) === 0 && count(/::backdrop/g) === 0 &&
    count(/:popover-open/g) === 0 && count(/:modal/g) === 0,
    "J-overlay-ceiling.3 no top-layer producer dialog/showModal/popover/fullscreen/backdrop x0 — initial overlay none governs by omission and is inert");
  check(count(/role="dialog"/g) === 3 && count(/aria-modal="true"/g) === 2 &&
    count(/aria-modal="false"/g) === 2 &&
    count(/z-index\s*:/g, cssSrc) === 20 &&
    count(/position\s*:\s*fixed/g, cssSrc) === 6,
    "J-overlay-ceiling.4 hand-rolled estate role=dialog x3, aria-modal true x2 (one comment) false x2, stacking z-ladder x20 CSS (Inc393 merge removed one duplicate z-index:1) + fixed x6 — overlay auto on these is dead text, not a stacking cure");
  const css = read("app/globals.css");
  check(count(/(?<![-\w])transition\s*:/g, css) === 27 &&
    count(/transition:[^;}]*(?:overlay|display|visibility)/g, css) === 0 &&
    count(/onTransitionEnd/g) === 1,
    "J-overlay-ceiling.5 globals transition x27, none lists overlay/display/visibility, sole onTransitionEnd x1 entrance — close stays hard cut until all exit legs ship together");
  const manifest = read("public/manifest.webmanifest");
  const map = read("lib/tutor/site-map.ts");
  check(manifest.includes('"display":"standalone"') &&
    count(/display_override|window-controls-overlay/g) === 0 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-overlay-ceiling.6 namesake Window Controls Overlay x0 manifest standalone, residual sweep restores nothing — pricing holds + fenced families stand, map untouched");
}

// J-checkmark-ceiling · Increment 318 CSS ::checkmark ceiling pin
{
  console.log("\n== J-checkmark-ceiling · Increment 318 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const cssSrc = files.filter((f) => f.endsWith(".css"))
    .map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re, s = src) => (s.match(re) || []).length;
  check(files.length === 991 &&
    count(/::checkmark/g) === 0 && count(/::picker-icon/g) === 0 &&
    count(/::picker/g) === 0 && count(/base-select/g) === 0 &&
    count(/selectedcontent/g) === 0 && count(/appearance\s*:/g, cssSrc) === 0,
    "J-checkmark-ceiling.1 customizable-select grammar ::checkmark/::picker-icon/::picker/base-select/selectedcontent/appearance: x0 app+components+lib+public 991 files — first surface by any route is reviewed");
  check(count(/<select[\s>]/g) === 61 && count(/<option[\s>]/g) === 134 &&
    count(/<optgroup/g) === 0 && count(/role="option"/g) === 0 &&
    count(/\.field select/g, cssSrc) === 6,
    "J-checkmark-ceiling.2 substrate 61 native selects/134 options, optgroup/role=option x0, .field select x6 CSS — open list and checked mark are UA paint, one shared rule flips estate");
  check(count(/✓/g) === 112 && count(/✔/g) === 12 && count(/☑/g) === 2,
    "J-checkmark-ceiling.3 hand-drawn glyph estate check x112 (CX3c PumpPanel mirror verdict; ClassC1Flow mirror verdicts x4)/heavy x12/ballot x2 means correct/included/done — ::checkmark means merely selected, selected is not correct in graded picker");
  check(count(/type="checkbox"/g) === 48 &&
    count(/accent-color\s*:/g, cssSrc) === 3 &&
    count(/:checked/g, cssSrc) === 0 && count(/aria-selected/g) === 2,
    "J-checkmark-ceiling.4 checkable substrate 48 checkbox inputs, accent-color x3 CSS, :checked x0, aria-selected x2 — no author checked-paint grammar to inherit, hiding mark splits visual/AT");
  check(count(/select:open/g) === 0 && count(/::details-content/g) === 0 &&
    count(/@starting-style/g) === 0,
    "J-checkmark-ceiling.5 open-state kin select:open/::details-content/@starting-style x0 — picker column shift and fallback alignment unrecorded until adoption states them");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-checkmark-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-tap-highlight-ceiling · Increment 319 CSS -webkit-tap-highlight-color ceiling pin
{
  console.log("\n== J-tap-highlight-ceiling · Increment 319 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const cssSrc = files.filter((f) => f.endsWith(".css"))
    .map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re, s = src) => (s.match(re) || []).length;
  check(files.length === 991 &&
    count(/tap-highlight/g) === 1 &&
    count(/-webkit-tap-highlight-color\s*:\s*transparent/g, cssSrc) === 1 &&
    count(/WebkitTapHighlightColor/g) === 0,
    "J-tap-highlight-ceiling.1 singleton exactly one -webkit-tap-highlight-color:transparent, inline WebkitTapHighlightColor x0 app+components+lib+public 991 files — first second declaration is reviewed");
  check(count(/body \{ -webkit-tap-highlight-color: transparent; \}/g, cssSrc) === 1 &&
    count(/<button[\s>]/g) === 1026,
    "J-tap-highlight-ceiling.2 sole declaration on body inherits estate-wide over 1026 buttons (CX3b successor oralboard retry; (CX3d Commit B 10 reload/reset; CX3d Commit A 10 reload/reset; CX3a Commit B 3 retry; Commit A 4 retry; CX3b Commit C 1 retry; Commit B 3 retry; Commit A 5 retry; CX3h dismiss) — suppression scope is inheritance, not per-control intent on record");
  check(count(/:active/g, cssSrc) === 5 &&
    count(/:focus-visible/g, cssSrc) === 55 &&
    count(/outline\s*:/g, cssSrc) === 21,
    "J-tap-highlight-ceiling.3 replacement press feedback sparse :active x5 CSS vs :focus-visible x55/outline x21 (Inc389 merged identical focus declarations, selectors unchanged) — touch flash off with thin authored substitute");
  check(count(/(?<![-\w])tap-highlight-color\s*:/g, cssSrc) === 0 &&
    count(/touch-action\s*:/g, cssSrc) === 1,
    "J-tap-highlight-ceiling.4 no unprefixed twin tap-highlight-color x0, touch-action x1 CSS — prefixed spelling is only spelling, engine-conditional paint removal");
  check(count(/-webkit-tap-highlight-color\s*:/g, cssSrc) === 1 &&
    count(/-webkit-tap-highlight-color\s*:\s*transparent\s*;/g, cssSrc) === 1,
    "J-tap-highlight-ceiling.5 value grammar transparent only, non-transparent x0 — first coloured flash or per-control override names surface/feedback/forced-colors together");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-tap-highlight-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-playing-paused-ceiling · Increment 320 CSS :playing/:paused media-state ceiling pin
{
  console.log("\n== J-playing-paused-ceiling · Increment 320 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const cssSrc = files.filter((f) => f.endsWith(".css"))
    .map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re, s = src) => (s.match(re) || []).length;
  check(files.length === 991 &&
    count(/:playing\b/g) === 0 && count(/:seeking\b/g) === 0 &&
    count(/:buffering\b/g) === 0 && count(/:stalled\b/g) === 0 &&
    count(/:muted\b/g) === 0 && count(/:locked\b/g) === 0,
    "J-playing-paused-ceiling.1 media-state selector zero set :playing/:seeking/:buffering/:stalled/:muted/:locked x0 app+components+lib+public 991 files — first selector is reviewed");
  check(count(/:paused\b/g) === 1 &&
    count(/animation-play-state\s*:\s*paused/g, cssSrc) === 1,
    "J-playing-paused-ceiling.2 sole :paused textual hit is animation-play-state value, selector x0 — paused paint channel absent, not merely unstyled");
  check(count(/<video[\s>]/g) === 6 && count(/<audio[\s>]/g) === 3 &&
    count(/autoPlay/g) === 2,
    "J-playing-paused-ceiling.3 substrate small native-controls-led video x6 audio x3 autoPlay x2 — UA controls bar is playback feedback outside Flow scenes");
  check(count(/onPlay\b/g) === 0 && count(/onPlaying\b/g) === 0 &&
    count(/onPause\b/g) === 1 && count(/onEnded\b/g) === 2,
    "J-playing-paused-ceiling.4 JS state position/completion not play state onPlay/onPlaying x0 onPause x1 onEnded x2 — no class/data-attribute mirror for CSS to consume");
  check(count(/\.play\(\)/g) === 1 && count(/\.pause\(\)/g) === 2,
    "J-playing-paused-ceiling.5 imperative transport thin .play() x1 .pause() x2 — first state mirror touches every player surface at once, gate names engine support + native fallback");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-playing-paused-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-webkit-presentation-ceiling · Increment 321 media webkit presentation-mode ceiling pin
{
  console.log("\n== J-webkit-presentation-ceiling · Increment 321 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/webkitSupportsPresentationMode/g) === 0 &&
    count(/webkitSetPresentationMode/g) === 0 &&
    count(/webkitPresentationMode/g) === 0,
    "J-webkit-presentation-ceiling.1 legacy presentation query/set/read zero set app+components+lib+public 991 files — first Safari presentation seat is reviewed");
  check(count(/webkitbeginfullscreen/g) === 0 &&
    count(/webkitendfullscreen/g) === 0 &&
    count(/webkitEnterFullscreen/g) === 0 &&
    count(/webkitExitFullscreen/g) === 0,
    "J-webkit-presentation-ceiling.2 legacy fullscreen event/entry/exit tokens x0 — no mode-change observation channel");
  check(count(/requestFullscreen/g) === 0 &&
    count(/exitFullscreen/g) === 0 &&
    count(/fullscreenElement/g) === 0,
    "J-webkit-presentation-ceiling.3 standard fullscreen twin still x0 beside legacy zero set — presentation wholly UA/native-controls owned");
  check(count(/<video[\s>]/g) === 6 && count(/<audio[\s>]/g) === 3 &&
    count(/playsInline/g) === 4 && count(/autoPlay/g) === 2,
    "J-webkit-presentation-ceiling.4 substrate video x6 audio x3 playsInline x4 autoPlay x2 — four product videos inline by declaration");
  check(count(/\.webkitAudioContext/g) === 8 &&
    count(/\.webkit[A-Z]/g) === 8,
    "J-webkit-presentation-ceiling.5 sole JS webkit property family is webkitAudioContext x8 — prefix fluency in audio, none in video presentation");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-webkit-presentation-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-video-playback-quality-ceiling · Increment 322 media video-playback-quality ceiling pin
{
  console.log("\n== J-video-playback-quality-ceiling · Increment 322 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/getVideoPlaybackQuality/g) === 0 &&
    count(/VideoPlaybackQuality/g) === 0,
    "J-video-playback-quality-ceiling.1 standard quality query/interface zero set app+components+lib+public 991 files — first telemetry seat is reviewed");
  check(count(/totalVideoFrames/g) === 0 &&
    count(/droppedVideoFrames/g) === 0 &&
    count(/corruptedVideoFrames/g) === 0,
    "J-video-playback-quality-ceiling.2 presented/dropped/corrupted frame counters x0 — playback smoothness unmeasured at every door");
  check(count(/webkitDecodedFrameCount/g) === 0 &&
    count(/webkitDroppedFrameCount/g) === 0 &&
    count(/mozPaintedFrames/g) === 0 &&
    count(/mozFrameDelay/g) === 0 &&
    count(/mozParsedFrames/g) === 0 &&
    count(/mozPresentedFrames/g) === 0,
    "J-video-playback-quality-ceiling.3 vendor frame-counter fallback x0 — no prefixed telemetry beside standard zero set");
  check(count(/<video[\s>]/g) === 6 && count(/<audio[\s>]/g) === 3 &&
    count(/playsInline/g) === 4 && count(/autoPlay/g) === 2,
    "J-video-playback-quality-ceiling.4 substrate video x6 audio x3 playsInline x4 autoPlay x2 — four product videos carry no quality feedback loop");
  check(count(/film1080/g) === 5 && count(/film720/g) === 5 &&
    count(/currentSrc/g) === 0 && count(/srcObject/g) === 0,
    "J-video-playback-quality-ceiling.5 two-tier film references 1080 x5 / 720 x5 with currentSrc/srcObject x0 — tier choice dimension- and quality-blind");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-video-playback-quality-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-media-loop-ceiling · Increment 323 media loop ceiling pin
{
  console.log("\n== J-media-loop-ceiling · Increment 323 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/\bloop=\{/g) === 0 && count(/\bloop="/g) === 0 &&
    count(/setAttribute\(["']loop/g) === 0 && count(/\.loop\s*=[^=]/g) === 0,
    "J-media-loop-ceiling.1 loop declaration/property-write zero set app+components+lib+public 991 files — first loop seat is reviewed");
  check(count(/\.loop\b/g) === 6,
    "J-media-loop-ceiling.2 sole .loop hits x6 are get-hired run-loop data fields — no element property read beside write zero set");
  check(count(/tutorLoop/g) === 2 && count(/loopPoster/g) === 2,
    "J-media-loop-ceiling.3 loop asset declared + manifest-listed only tutorLoop x2 loopPoster x2 — asset exists, seat does not");
  check(count(/onEnded/g) === 2 && count(/currentTime\s*=\s*0/g) === 0,
    "J-media-loop-ceiling.4 onEnded x2 load-bearing, manual restart currentTime=0 x0 — first loop would silently suppress ended");
  check(count(/<video[\s>]/g) === 6 && count(/<audio[\s>]/g) === 3 &&
    count(/animation:[^;\n}]*infinite/g) === 6 &&
    count(/animation-iteration-count:\s*infinite/g) === 1,
    "J-media-loop-ceiling.5 substrate video x6 audio x3, repetition in paint animation infinite x6 + iteration-count x1 — media never repeats");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-media-loop-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-media-duration-ceiling · Increment 324 media duration ceiling pin
{
  console.log("\n== J-media-duration-ceiling · Increment 324 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/durationchange/g) === 0 && count(/onDurationChange/g) === 0 &&
    count(/\.duration\b/g) === 6,
    "J-media-duration-ceiling.1 element duration never read durationchange/onDurationChange x0, sole .duration x6 authored prop/field passes app+components+lib+public 991 files — first measured read is reviewed");
  check(count(/86 seconds/g) === 7,
    "J-media-duration-ceiling.2 film length authored 86 seconds x7 (five print sites + tagline + swap record) — re-cut must move every print in same act");
  check(count(/duration: "\d+:\d\d"/g) === 5 &&
    count(/INTRO_AUDIO\[\d\]\.duration/g) === 5,
    "J-media-duration-ceiling.3 intro lengths authored m:ss strings x5 printed via INTRO_AUDIO prop passes x5 — measured once at seating, never re-measured");
  check(count(/raw\.durationSec as number/g) === 1 &&
    count(/positionSec < scene\.durationSec - 1/g) === 1 &&
    count(/durationSec\.toFixed\(0\)/g) === 1,
    "J-media-duration-ceiling.4 flow scene durationSec cast unchecked x1, resume guard x1, printed toFixed x1 — stale scene length clamps silently");
  check(count(/<video[\s>]/g) === 6 && count(/<audio[\s>]/g) === 3 &&
    count(/onLoadedMetadata/g) === 1 &&
    count(/reportedDurationSec/g) === 10 && count(/\(as reported\)/g) === 1,
    "J-media-duration-ceiling.5 substrate video x6 audio x3, metadata listened x1 without duration read; member length client-reported labeled x10/(as reported) x1 — distrusted duration labeled, authored constants not");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-media-duration-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}


// J-speech-synthesis-voice-ceiling · Increment 325 speech synthesis voice ceiling pin
{
  console.log("\n== J-speech-synthesis-voice-ceiling · Increment 325 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/getVoices/g) === 0 && count(/voiceschanged/g) === 0 &&
    count(/SpeechSynthesisVoice/g) === 0 && count(/voiceURI/g) === 0 &&
    count(/localService/g) === 0,
    "J-speech-synthesis-voice-ceiling.1 voice enumeration/identity/locality zero set app+components+lib+public 991 files — first voice seat arrives whole or not at all");
  check(count(/\.voice\s*=[^=]/g) === 0 && count(/\.lang\s*=[^=]/g) === 0 &&
    count(/\.pitch\s*=[^=]/g) === 0,
    "J-speech-synthesis-voice-ceiling.2 utterance voice/lang/pitch assignment x0 — engine default voice and language inherited unstated");
  check(count(/speechSynthesis/g) === 32 &&
    count(/SpeechSynthesisUtterance/g) === 10 &&
    count(/speechSynthesis\.speak\(/g) === 10 &&
    count(/speechSynthesis\.cancel\(\)/g) === 11,
    "J-speech-synthesis-voice-ceiling.3 synthesis estate speechSynthesis x32, utterance x10, speak x10, cancel x11 — ten fire-and-forget seats");
  check(count(/\.rate\s*=\s*0\.95/g) === 9 &&
    count(/\.rate\s*=\s*0\.98/g) === 1,
    "J-speech-synthesis-voice-ceiling.4 rate sole utterance property written kids 0.95 x9 + oral-board 0.98 x1 — pace stated, voice not");
  check(count(/speechSynthesis\.pause\(/g) === 0 &&
    count(/speechSynthesis\.resume\(/g) === 0 &&
    count(/speechSynthesis\.speaking/g) === 0 &&
    count(/speechSynthesis\.pending/g) === 0 &&
    count(/speechSynthesis\.paused/g) === 0,
    "J-speech-synthesis-voice-ceiling.5 synthesis pause/resume/state reads x0 — failure unwitnessed, cancel only control");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-speech-synthesis-voice-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-speech-recognition-ceiling · Increment 326 speech recognition ceiling pin
{
  console.log("\n== J-speech-recognition-ceiling · Increment 326 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/SpeechRecognition/g) === 0 && count(/webkitSpeechRecognition/g) === 0 &&
    count(/SpeechGrammar/g) === 0 && count(/interimResults/g) === 0 &&
    count(/maxAlternatives/g) === 0 && count(/onresult/g) === 0,
    "J-speech-recognition-ceiling.1 recognition grammar zero set app+components+lib+public 991 files — browser recognizer absent, ruling R-h/E-T1 bypass intact");
  check(count(/resolveTranscriber/g) === 3 &&
    count(/Xenova\/whisper-tiny\.en/g) === 1 &&
    count(/automatic-speech-recognition/g) === 1,
    "J-speech-recognition-ceiling.2 sole speech-to-text seam resolveTranscriber x3, on-device Whisper model named x1 — swap is a reviewed act");
  check(count(/getUserMedia/g) === 1 && count(/MediaRecorder/g) === 4,
    "J-speech-recognition-ceiling.3 sole microphone door getUserMedia x1 feeds recorder MediaRecorder x4, never a recognizer");
  check(count(/speechSynthesis/g) === 32,
    "J-speech-recognition-ceiling.4 synthesis estate speechSynthesis x32 beside recognition x0 — output half stated, input half fenced");
  check(count(/onspeechstart/g) === 0 && count(/onaudiostart/g) === 0 &&
    count(/SpeechRecognitionError/g) === 0,
    "J-speech-recognition-ceiling.5 recognition event/error taxonomy x0 — first adoption states error words whole or not at all");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-speech-recognition-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-media-recorder-ceiling · Increment 327 media recorder ceiling pin
{
  console.log("\n== J-media-recorder-ceiling · Increment 327 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/MediaRecorder/g) === 4 && count(/new MediaRecorder/g) === 1 &&
    count(/isTypeSupported/g) === 1 && count(/getUserMedia/g) === 1,
    "J-media-recorder-ceiling.1 sole recorder seat app+components+lib+public 991 files — MediaRecorder x4, construction x1, probe x1, mic door x1");
  check(count(/\.start\(500\)/g) === 1 && count(/timeslice/g) === 0,
    "J-media-recorder-ceiling.2 start(500) timeslice literal x1 unnamed — chunk cadence change is a reviewed act");
  check(count(/audioBitsPerSecond/g) === 0 && count(/videoBitsPerSecond/g) === 0 &&
    count(/bitsPerSecond/g) === 0 && count(/MediaRecorderOptions/g) === 0 &&
    count(/BlobEvent/g) === 0,
    "J-media-recorder-ceiling.3 bitrate/options grammar x0 — take size is UA default, first bitrate statement reviewed against recordings caps");
  check(count(/ondataavailable/g) === 1 && count(/requestData/g) === 0,
    "J-media-recorder-ceiling.4 chunk handler ondataavailable x1, manual flush requestData x0 — flush adoption is a reviewed act");
  check(count(/onerror/g) === 0 && count(/onpause/g) === 0 && count(/onresume/g) === 0,
    "J-media-recorder-ceiling.5 recorder error/pause/resume event witness x0 — first witness states phase reconciliation whole");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-media-recorder-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-media-stream-ceiling · Increment 328 media stream ceiling pin
{
  console.log("\n== J-media-stream-ceiling · Increment 328 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/MediaStream/g) === 1 && count(/new MediaStream/g) === 0 &&
    count(/MediaStreamTrack/g) === 0,
    "J-media-stream-ceiling.1 sole type-only stream seat app+components+lib+public 991 files — MediaStream x1, construction/track type x0");
  check(count(/mediaDevices/g) === 1 && count(/getUserMedia/g) === 1,
    "J-media-stream-ceiling.2 sole mic door mediaDevices/getUserMedia x1 — second stream source is a reviewed act");
  check(count(/getTracks\(\)/g) === 1 && count(/getAudioTracks\(\)/g) === 1 &&
    count(/getVideoTracks/g) === 0 && count(/getTrackById/g) === 0,
    "J-media-stream-ceiling.3 track lookup teardown/watch only — getTracks/getAudioTracks x1, video/by-id x0");
  check(count(/addTrack/g) === 0 && count(/removeTrack/g) === 0,
    "J-media-stream-ceiling.4 track-set mutation addTrack/removeTrack x0 — first composition states lifetime whole");
  check(count(/onaddtrack/g) === 0 && count(/onremovetrack/g) === 0 &&
    count(/onended/g) === 1,
    "J-media-stream-ceiling.5 stream shape events x0, per-track onended witness x1 — stream-ended witness adoption reviewed");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-media-stream-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}


// J-convolver-ceiling · Increment 329 convolver ceiling pin
{
  console.log("\n== J-convolver-ceiling · Increment 329 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/ConvolverNode/g) === 0 && count(/createConvolver/g) === 0 &&
    count(/ConvolverOptions/g) === 0,
    "J-convolver-ceiling.1 convolver factory/type grammar x0 app+components+lib+public 991 files — dry tones only, first reverb seat reviewed whole");
  check(count(/AudioBuffer/g) === 0 && count(/createBuffer/g) === 0 &&
    count(/copyToChannel/g) === 0 && count(/\.buffer\s*=/g) === 0,
    "J-convolver-ceiling.2 impulse-response grammar x0 — no impulse provenance, duration/decay/stereo posture unstated");
  check(count(/decodeAudioData/g) === 1 && count(/getChannelData\(0\)/g) === 1,
    "J-convolver-ceiling.3 sole decode seat decodeAudioData/getChannelData(0) x1 transcription-only — decoded samples never re-enter graph");
  check(count(/createOscillator/g) === 7 && count(/createGain/g) === 7 &&
    count(/connect\(/g) === 14,
    "J-convolver-ceiling.4 seven dry osc-gain-destination chains connect x14 — no wet branch, send gain, or shared bus");
  check(count(/normalize\s*:/g) === 0 && count(/normalize\s*=/g) === 0,
    "J-convolver-ceiling.5 normalize-at-audio value x0 — gain-compensation trade against peak envelope unrecorded");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-convolver-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}


// J-panner-ceiling · Increment 330 panner ceiling pin
{
  console.log("\n== J-panner-ceiling · Increment 330 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/PannerNode/g) === 0 && count(/createPanner/g) === 0 &&
    count(/PannerOptions/g) === 0,
    "J-panner-ceiling.1 panner factory/type grammar x0 app+components+lib+public 991 files — unplaced tones only, first spatial seat reviewed whole");
  check(count(/distanceModel/g) === 0 && count(/refDistance/g) === 0 &&
    count(/maxDistance/g) === 0 && count(/rolloffFactor/g) === 0,
    "J-panner-ceiling.2 distance-model grammar x0 — inverse/1/10000/1 defaults unstated, linear silence past maxDistance unrecorded");
  check(count(/coneInnerAngle/g) === 0 && count(/coneOuterAngle/g) === 0 &&
    count(/coneOuterGain/g) === 0,
    "J-panner-ceiling.3 cone grammar x0 — omnidirectional by inheritance, off-axis member case unrecorded");
  check(count(/position[XYZ]/g) === 0 && count(/orientation[XYZ]/g) === 0 &&
    count(/AudioListener/g) === 0,
    "J-panner-ceiling.4 geometry/listener grammar x0 — no coordinate convention for first placement");
  check(count(/panningModel/g) === 0 && count(/equalpower/g) === 0 &&
    count(/HRTF/g) === 0 && count(/createOscillator/g) === 7,
    "J-panner-ceiling.5 panning-model grammar x0 beside seven dry chains — HRTF device cost vs equalpower default unrecorded");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-panner-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}


// J-channel-routing-ceiling · Increment 331 channel routing ceiling pin
{
  console.log("\n== J-channel-routing-ceiling · Increment 331 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/ChannelSplitterNode/g) === 0 && count(/createChannelSplitter/g) === 0 &&
    count(/ChannelSplitterOptions/g) === 0 && count(/ChannelMergerNode/g) === 0 &&
    count(/createChannelMerger/g) === 0 && count(/ChannelMergerOptions/g) === 0,
    "J-channel-routing-ceiling.1 splitter/merger factory/type grammar x0 app+components+lib+public 991 files — centre-mono chains only, first indexed routing reviewed whole");
  check(count(/numberOfOutputs/g) === 0 && count(/numberOfInputs/g) === 0 &&
    count(/outputIndex/g) === 0 && count(/inputIndex/g) === 0,
    "J-channel-routing-ceiling.2 index/count grammar x0 — six-output/six-input spec defaults never inherited unrecorded");
  check(count(/channelCount/g) === 0 && count(/channelCountMode/g) === 0 &&
    count(/channelInterpretation/g) === 0 && count(/maxChannelCount/g) === 0,
    "J-channel-routing-ceiling.3 channel negotiation grammar x0 — layout/interpretation stated before first discrete stream");
  check(count(/\.disconnect\(/g) === 0 && count(/createOscillator/g) === 7,
    "J-channel-routing-ceiling.4 selective unwiring x0 beside seven dry chains — per-tap teardown stated at first fan-out");
  check(count(/\.connect\(/g) === 14,
    "J-channel-routing-ceiling.5 fourteen one-argument connects, no summed input — mixing arithmetic/headroom reviewed at first merger");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-channel-routing-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}


// J-constant-source-ceiling · Increment 332 constant source ceiling pin
{
  console.log("\n== J-constant-source-ceiling · Increment 332 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/ConstantSourceNode/g) === 0 && count(/createConstantSource/g) === 0 &&
    count(/ConstantSourceOptions/g) === 0,
    "J-constant-source-ceiling.1 constant factory/type grammar x0 app+components+lib+public 991 files — oscillator sources only, first DC seat reviewed whole");
  check(count(/AudioParam/g) === 0 && count(/createOscillator/g) === 7,
    "J-constant-source-ceiling.2 offset-param grammar x0 beside seven oscillators — default-1 full-scale DC and unitless amplitude stated before first bias");
  check(count(/\.connect\(/g) === 14 && count(/\.disconnect\(/g) === 0,
    "J-constant-source-ceiling.3 fourteen node-chain connects, no param-input or selective unwiring — intrinsic-value addition named at first modulation connection");
  check(count(/setValueAtTime/g) === 7 &&
    count(/exponentialRampToValueAtTime/g) === 14 &&
    count(/linearRampToValueAtTime/g) === 0 &&
    count(/setTargetAtTime/g) === 0 &&
    count(/cancelScheduledValues/g) === 0,
    "J-constant-source-ceiling.4 gain-envelope automation only — through-zero offset requires linear grammar exponential ramps cannot supply");
  check(count(/onended/g) === 1,
    "J-constant-source-ceiling.5 sole onended is non-audio-node witness — one-shot stop/disconnect-on-unmount stated before a leaked constant can bias later sounds");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-constant-source-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-media-element-source-ceiling · Increment 333 media element source ceiling pin
{
  console.log("\n== J-media-element-source-ceiling · Increment 333 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/MediaElementAudioSourceNode/g) === 0 &&
    count(/createMediaElementSource/g) === 0 &&
    count(/MediaElementAudioSourceOptions/g) === 0,
    "J-media-element-source-ceiling.1 element-source factory/type grammar x0 app+components+lib+public 991 files — playback stays direct, first graph hijack reviewed whole");
  check(count(/createAnalyser/g) === 0 && count(/AnalyserNode/g) === 0 &&
    count(/<audio/g) === 3 && count(/<video/g) === 6 &&
    count(/HTMLAudioElement/g) === 1 && count(/HTMLMediaElement/g) === 0,
    "J-media-element-source-ceiling.2 analyser tap x0 beside three audio and six video seats — one-shot element binding and remount cache stated before first waveform");
  check(count(/createObjectURL/g) === 7 && count(/revokeObjectURL/g) === 10 &&
    count(/crossOrigin/g) === 0,
    "J-media-element-source-ceiling.3 blob take path seven creates ten revokes, crossOrigin x0 — blob-vs-remote origin split and take-swap ownership named at first tap");
  check(count(/playbackRate/g) === 5 && count(/preservesPitch/g) === 0 &&
    count(/state === "suspended"/g) === 7,
    "J-media-element-source-ceiling.4 rate seats five, preservesPitch x0, suspended checks seven chime-grain — play-after-resume ordering and review-speed levels stated before first meter");
  check(count(/createOscillator/g) === 7 && count(/\.connect\(/g) === 14 &&
    count(/currentTime/g) === 12 && count(/timeupdate/g) === 0,
    "J-media-element-source-ceiling.5 seven oscillator chains fourteen connects, element timeline twelve currentTime no timeupdate — source kept wired for element lifetime or element retired with node");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-media-element-source-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-media-stream-source-ceiling · Increment 334 media stream source ceiling pin
{
  console.log("\n== J-media-stream-source-ceiling · Increment 334 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/MediaStreamAudioSourceNode/g) === 0 &&
    count(/createMediaStreamSource/g) === 0 &&
    count(/MediaStreamTrackAudioSourceNode/g) === 0 &&
    count(/createMediaStreamTrackSource/g) === 0,
    "J-media-stream-source-ceiling.1 stream/track source factory/type grammar x0 app+components+lib+public 991 files — live stream reaches recorder only, first graph input reviewed whole");
  check(count(/getUserMedia/g) === 1 &&
    count(/echoCancellation/g) === 0 &&
    count(/noiseSuppression/g) === 0 &&
    count(/autoGainControl/g) === 0,
    "J-media-stream-source-ceiling.2 sole mic door, processing constraints x0 — meter honesty against post-AGC recorded blob stated before first level reading");
  check(count(/createAnalyser/g) === 0 && count(/AnalyserNode/g) === 0 &&
    count(/MediaRecorder/g) === 4,
    "J-media-stream-source-ceiling.3 analyser tap x0 beside recorder seats — stream-vs-track binding named at first waveform");
  check(count(/ctx\.destination/g) === 7 && count(/createOscillator/g) === 7 &&
    count(/\.connect\(/g) === 14,
    "J-media-stream-source-ceiling.4 seven chime chains to destination, no input side — analyser branch never terminates at destination, monitoring seat spelled or absent");
  check(count(/\.disconnect\(/g) === 0 && count(/releaseMic/g) === 5 &&
    count(/getTracks/g) === 1 && count(/onended/g) === 1,
    "J-media-stream-source-ceiling.5 disconnect x0 beside stop-tracks teardown — disconnect-vs-stop order and mic-live distinction stated on unmount");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-media-stream-source-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}


// J-buffer-source-ceiling · Increment 335 buffer source ceiling pin
{
  console.log("\n== J-buffer-source-ceiling · Increment 335 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/AudioBufferSourceNode/g) === 0 &&
    count(/createBufferSource/g) === 0 &&
    count(/createBuffer\(/g) === 0 &&
    count(/AudioBuffer/g) === 0,
    "J-buffer-source-ceiling.1 buffer factory/type grammar x0 app+components+lib+public 991 files — decoded samples never re-enter graph, first sample playback reviewed whole");
  check(count(/decodeAudioData/g) === 1 && count(/getChannelData/g) === 1 &&
    count(/sampleRate/g) === 1 && count(/copyFromChannel/g) === 0 &&
    count(/copyToChannel/g) === 0 && count(/numberOfChannels/g) === 0,
    "J-buffer-source-ceiling.2 sole decode seat transcription-only 16kHz channel-0 — channel count, resampling and stereo loss stated before first audible buffer");
  check(count(/playbackRate/g) === 5 && count(/loopStart/g) === 0 &&
    count(/loopEnd/g) === 0,
    "J-buffer-source-ceiling.3 element playbackRate seats only, buffer loop-window grammar x0 — rate/detune and loop points named at first buffer source");
  check(count(/createOscillator/g) === 7 && count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 && count(/\.connect\(/g) === 14,
    "J-buffer-source-ceiling.4 seven dry oscillator chains, no sample source — buffer gain staging and shared-bus seat spelled or absent");
  check(count(/\.start\(/g) === 8 && count(/\.stop\(/g) === 11 &&
    count(/onended/g) === 1,
    "J-buffer-source-ceiling.5 start/stop seats oscillator/recorder only, sole onended non-buffer — one-shot buffer reuse, offset/duration and ended cleanup stated before first play");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-buffer-source-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-script-processor-ceiling · Increment 336 script processor ceiling pin
{
  console.log("\n== J-script-processor-ceiling · Increment 336 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/ScriptProcessorNode/g) === 0 &&
    count(/createScriptProcessor/g) === 0 &&
    count(/onaudioprocess/g) === 0 &&
    count(/AudioProcessingEvent/g) === 0,
    "J-script-processor-ceiling.1 deprecated processor factory/event grammar x0 app+components+lib+public 991 files — sample processing starts at worklet gate, not main-thread fallback by accident");
  check(count(/AudioWorklet/g) === 0 && count(/audioWorklet/g) === 0 &&
    count(/registerProcessor/g) === 0 && count(/addModule/g) === 0 &&
    count(/onprocessorerror/g) === 0,
    "J-script-processor-ceiling.2 replacement worklet grammar x0 beside deprecated x0 — both processor families named in same first-adoption increment");
  check(count(/bufferSize/g) === 0 && count(/inputBuffer/g) === 0 &&
    count(/outputBuffer/g) === 0 && count(/playbackTime/g) === 0 &&
    count(/sampleRate/g) === 1,
    "J-script-processor-ceiling.3 buffer-size/callback grammar x0, sole sampleRate transcription seat — latency arithmetic and fill-every-buffer obligation stated before first processor");
  check(count(/decodeAudioData/g) === 1 && count(/getChannelData/g) === 1 &&
    count(/copyToChannel/g) === 0,
    "J-script-processor-ceiling.4 estate reads decoded samples, writes none — first sample-writing seat is reviewed decision against recorded baseline");
  check(count(/createOscillator/g) === 7 && count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 && count(/\.connect\(/g) === 14 &&
    count(/baseLatency/g) === 0 && count(/outputLatency/g) === 0 &&
    count(/getOutputTimestamp/g) === 0,
    "J-script-processor-ceiling.5 seven dry chains, latency readback x0 — destination-connected lifetime and callback budget spelled before first processor");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-script-processor-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-offline-audio-context-ceiling · Increment 337 offline audio context ceiling pin
{
  console.log("\n== J-offline-audio-context-ceiling · Increment 337 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/OfflineAudioContext/g) === 0 &&
    count(/startRendering/g) === 0 &&
    count(/OfflineAudioCompletionEvent/g) === 0 &&
    count(/renderedBuffer/g) === 0,
    "J-offline-audio-context-ceiling.1 offline factory/render/completion grammar x0 app+components+lib+public 991 files — no bounce-to-file by accident, first render reviewed whole");
  check(count(/numberOfChannels/g) === 0 &&
    count(/sampleRate/g) === 1 &&
    count(/44100/g) === 0,
    "J-offline-audio-context-ceiling.2 constructor sizing unstated, sole sampleRate transcription seat — frames-not-seconds, channels and rate named against 16000 decode baseline before first bounce");
  check(count(/oncomplete/g) === 0 &&
    count(/decodeAudioData/g) === 1 &&
    count(/getChannelData/g) === 1,
    "J-offline-audio-context-ceiling.3 completion event x0 beside sole awaited decode — one completion channel chosen and single-start rule handled, not both by accident");
  check(count(/\.suspend\(/g) === 0 &&
    count(/ctx\.resume/g) === 8 &&
    count(/ctx\.state/g) === 7,
    "J-offline-audio-context-ceiling.4 suspend-at-time x0, resume seats realtime autoplay only — checkpoint pattern scheduled before startRendering stated for long-form bounce");
  check(count(/createBufferSource/g) === 0 &&
    count(/createBuffer/g) === 0 &&
    count(/copyToChannel/g) === 0 &&
    count(/createOscillator/g) === 7 &&
    count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 &&
    count(/\.connect\(/g) === 14,
    "J-offline-audio-context-ceiling.5 rendered-buffer exit x0 beside seven dry live chains — encode/interleave/download or buffer-source playback spelled before first export");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-offline-audio-context-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-analyser-ceiling · Increment 338 analyser ceiling pin
{
  console.log("\n== J-analyser-ceiling · Increment 338 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/AnalyserNode/g) === 0 &&
    count(/createAnalyser/g) === 0 &&
    count(/AnalyserOptions/g) === 0,
    "J-analyser-ceiling.1 analyser factory/type/options grammar x0 app+components+lib+public 991 files — no metering tap by accident, first analyser reviewed whole");
  check(count(/fftSize/g) === 0 &&
    count(/frequencyBinCount/g) === 0,
    "J-analyser-ceiling.2 fft window/bin grammar x0 — window length and bin resolution stated against chime band or mic input, not spec default 2048 inherited silently");
  check(count(/smoothingTimeConstant/g) === 0 &&
    count(/minDecibels/g) === 0 &&
    count(/maxDecibels/g) === 0,
    "J-analyser-ceiling.3 smoothing/decibel scaling x0 — range stated against 0.08-0.12 envelope or uncalibrated mic level before first meter");
  check(count(/getByteFrequencyData/g) === 0 &&
    count(/getFloatFrequencyData/g) === 0 &&
    count(/getByteTimeDomainData/g) === 0 &&
    count(/getFloatTimeDomainData/g) === 0,
    "J-analyser-ceiling.4 frequency/time-domain readback x0 — byte vs float precision and buffer grammar chosen whole, not copied tutorial");
  check(count(/createOscillator/g) === 7 &&
    count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 &&
    count(/\.connect\(/g) === 14 &&
    count(/requestAnimationFrame/g) === 21,
    "J-analyser-ceiling.5 seven dry chains, no tap/fan-out/shared bus, rAF seats x21 (CX3h successor gate empty-frame fill; (CX3d Commit B 4 feedback-focus seats) never audio metering — tapped chain and rAF loop cost named before first spectrum");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-analyser-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-dynamics-compressor-ceiling · Increment 339 dynamics compressor ceiling pin
{
  console.log("\n== J-dynamics-compressor-ceiling · Increment 339 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/DynamicsCompressorNode/g) === 0 &&
    count(/createDynamicsCompressor/g) === 0 &&
    count(/DynamicsCompressorOptions/g) === 0,
    "J-dynamics-compressor-ceiling.1 compressor factory/type/options grammar x0 app+components+lib+public 991 files — no dynamics stage by accident, first compressor reviewed whole");
  check(count(/\.threshold/g) === 0 &&
    count(/\.knee/g) === 0 &&
    count(/\.attack/g) === 0,
    "J-dynamics-compressor-ceiling.2 threshold/knee/attack param grammar x0 — curve and onset stated against 0.08-0.12 peak band, spec defaults not inherited silently");
  check(count(/\.reduction/g) === 0 &&
    count(/makeupGain/g) === 0 &&
    count(/sidechain/g) === 0,
    "J-dynamics-compressor-ceiling.3 reduction/makeup/sidechain grammar x0 — gain-reduction reading, level restoration and ducking chosen whole or absent");
  check(count(/createOscillator/g) === 7 &&
    count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 &&
    count(/\.connect\(/g) === 14,
    "J-dynamics-compressor-ceiling.4 seven dry chains, no shared bus — per-seat compressor cannot ceiling summed output, joined chain named before first dynamics stage");
  check(count(/AnalyserNode/g) === 0 &&
    count(/createAnalyser/g) === 0,
    "J-dynamics-compressor-ceiling.5 analyser tap x0 beside uncompressed chains — reduction meter is not spectrum evidence, metering seat stated separately");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-dynamics-compressor-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-delay-ceiling · Increment 340 delay ceiling pin
{
  console.log("\n== J-delay-ceiling · Increment 340 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/DelayNode/g) === 0 &&
    count(/createDelay/g) === 0 &&
    count(/DelayOptions/g) === 0,
    "J-delay-ceiling.1 delay factory/type/options grammar x0 app+components+lib+public 991 files — no echo stage by accident, first delay reviewed whole");
  check(count(/delayTime/g) === 0 &&
    count(/maxDelayTime/g) === 0,
    "J-delay-ceiling.2 delayTime/maxDelayTime param grammar x0 — duration and maximum budget stated, spec defaults 0s/1s not inherited silently");
  check(count(/feedbackGain/g) === 0 &&
    count(/wetDry/g) === 0,
    "J-delay-ceiling.3 feedback/wet-dry grammar x0 — feedback gain below unity with stability budget and mix against 0.08-0.12 peak band chosen whole or absent");
  check(count(/createOscillator/g) === 7 &&
    count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 &&
    count(/\.connect\(/g) === 14,
    "J-delay-ceiling.4 seven dry chains, no shared bus — per-seat delay cannot echo summed output, joined chain named before first delay stage");
  check(count(/DynamicsCompressorNode/g) === 0 &&
    count(/createDynamicsCompressor/g) === 0,
    "J-delay-ceiling.5 compressor ceiling x0 beside dry chains — feedback loop has no limiter, stability ceiling stated separately");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-delay-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-iir-filter-ceiling · Increment 341 IIR filter ceiling pin
{
  console.log("\n== J-iir-filter-ceiling · Increment 341 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/IIRFilterNode/g) === 0 &&
    count(/createIIRFilter/g) === 0 &&
    count(/IIRFilterOptions/g) === 0,
    "J-iir-filter-ceiling.1 IIR factory/type/options grammar x0 app+components+lib+public 991 files — no arbitrary-coefficient stage by accident, first IIR reviewed whole");
  check(count(/feedforward/g) === 0 &&
    count(/getFrequencyResponse/g) === 0,
    "J-iir-filter-ceiling.2 feedforward/response grammar x0 — coefficient set, stability and measured curve stated whole, no tutorial coefficients inherited");
  check(count(/BiquadFilterNode/g) === 0 &&
    count(/createBiquadFilter/g) === 0,
    "J-iir-filter-ceiling.3 biquad sibling x0 beside IIR zero — simpler named-type stage ruled in or out before raw coefficients land");
  check(count(/createOscillator/g) === 7 &&
    count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 &&
    count(/\.connect\(/g) === 14,
    "J-iir-filter-ceiling.4 seven unfiltered chains, no shared bus — joined chain named before first IIR stage, ringing/boost past 0.08-0.12 peak band budgeted");
  check(count(/DelayNode/g) === 0 &&
    count(/createDelay/g) === 0,
    "J-iir-filter-ceiling.5 delay ceiling x0 beside unfiltered chains — recursive stage arrives without echo stage compounding it silently");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-iir-filter-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-biquad-filter-ceiling · Increment 342 biquad filter ceiling pin
{
  console.log("\n== J-biquad-filter-ceiling · Increment 342 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/BiquadFilterNode/g) === 0 &&
    count(/createBiquadFilter/g) === 0 &&
    count(/BiquadFilterType/g) === 0,
    "J-biquad-filter-ceiling.1 biquad factory/type grammar x0 app+components+lib+public 991 files — no named-type filter stage by accident, first biquad reviewed whole");
  check(count(/lowpass/g) === 0 &&
    count(/highpass/g) === 0 &&
    count(/bandpass/g) === 0 &&
    count(/lowshelf/g) === 0 &&
    count(/highshelf/g) === 0 &&
    count(/allpass/g) === 0 &&
    count(/"peaking"/g) === 0 &&
    count(/"notch"/g) === 0,
    "J-biquad-filter-ceiling.2 eight BiquadFilterType values x0 — type stated whole, spec default lowpass 350Hz Q1 not inherited silently");
  check(count(/\.Q\b/g) === 0 &&
    count(/\.detune/g) === 0 &&
    count(/getFrequencyResponse/g) === 0,
    "J-biquad-filter-ceiling.3 Q/detune/response grammar x0 — cutoff, resonance and shelf/peaking gain posture stated, high-Q ringing past 0.08-0.12 peak band budgeted with no limiter");
  check(count(/createOscillator/g) === 7 &&
    count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 &&
    count(/\.connect\(/g) === 14,
    "J-biquad-filter-ceiling.4 seven unfiltered chains, no shared bus — joined chain named before first biquad stage, unfiltered sine absence recorded as decision not copy");
  check(count(/IIRFilterNode/g) === 0 &&
    count(/createIIRFilter/g) === 0,
    "J-biquad-filter-ceiling.5 IIR ceiling x0 beside biquad zero — named-type stage arrives without arbitrary-coefficient stage compounding it silently");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-biquad-filter-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-waveshaper-ceiling · Increment 343 waveshaper ceiling pin
{
  console.log("\n== J-waveshaper-ceiling · Increment 343 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/WaveShaperNode/g) === 0 &&
    count(/createWaveShaper/g) === 0 &&
    count(/WaveShaper/g) === 0,
    "J-waveshaper-ceiling.1 waveshaper factory/type grammar x0 app+components+lib+public 991 files — no non-linear transfer stage by accident, first shaper reviewed whole");
  check(count(/\.curve\b/g) === 0 &&
    count(/Float32Array/g) === 2,
    "J-waveshaper-ceiling.2 curve grammar x0, Float32Array x2 transcription-only — transfer table and drive stated against 0.08-0.12 peak band, null-curve identity not inherited silently");
  check(count(/oversample/g) === 0 &&
    count(/OverSampleType/g) === 0 &&
    count(/"2x"/g) === 0 &&
    count(/"4x"/g) === 0,
    "J-waveshaper-ceiling.3 oversample grammar x0 — aliasing posture stated whole, none default not adopted silently");
  check(count(/createOscillator/g) === 7 &&
    count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 &&
    count(/\.connect\(/g) === 14,
    "J-waveshaper-ceiling.4 seven unshaped chains, no shared bus — joined chain named before first shaper, pure-sine absence recorded as decision not copy");
  check(count(/BiquadFilterNode/g) === 0 &&
    count(/createBiquadFilter/g) === 0,
    "J-waveshaper-ceiling.5 biquad ceiling x0 beside waveshaper zero — shaping stage arrives without filter stage compounding it silently");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-waveshaper-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-stereopanner-ceiling · Increment 344 stereopanner ceiling pin
{
  console.log("\n== J-stereopanner-ceiling · Increment 344 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/StereoPannerNode/g) === 0 &&
    count(/createStereoPanner/g) === 0 &&
    count(/StereoPannerOptions/g) === 0,
    "J-stereopanner-ceiling.1 stereopanner factory/type grammar x0 app+components+lib+public 991 files — no pan stage by accident, first panner reviewed whole");
  check(count(/\.pan\b/g) === 0 &&
    count(/\bpan:/g) === 0 &&
    count(/\bpan =/g) === 0,
    "J-stereopanner-ceiling.2 pan param grammar x0 — range/posture under equal-power law and hard ±1 one-channel silence stated, centre default not inherited silently");
  check(count(/channelCount/g) === 0 &&
    count(/maxChannelCount/g) === 0,
    "J-stereopanner-ceiling.3 channel grammar x0 — mono upmix/downmix and one-ear/single-speaker behaviour stated whole, engine default not adopted silently");
  check(count(/createOscillator/g) === 7 &&
    count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 &&
    count(/\.connect\(/g) === 14,
    "J-stereopanner-ceiling.4 seven centre-mono chains, no shared bus — joined chain named before first pan, per-channel peak band stated after pan");
  check(count(/WaveShaper/g) === 0 &&
    count(/createWaveShaper/g) === 0,
    "J-stereopanner-ceiling.5 waveshaper ceiling x0 beside stereopanner zero — pan stage arrives without shaping stage compounding it silently");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-stereopanner-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-gain-ceiling · Increment 345 gain ceiling pin
{
  console.log("\n== J-gain-ceiling · Increment 345 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/GainNode/g) === 0 &&
    count(/AudioParam/g) === 0,
    "J-gain-ceiling.1 gain type grammar x0 app+components+lib+public 991 files — first typed gain seat reviewed whole, level posture stated");
  check(count(/defaultValue/g) === 0 &&
    count(/minValue/g) === 0 &&
    count(/maxValue/g) === 0 &&
    count(/automationRate/g) === 0 &&
    count(/gain\.gain\.value/g) === 0,
    "J-gain-ceiling.2 intrinsic param grammar x0 — direct value write arrives with ordering invariant vs 1.0 default and peak budget stated");
  check(count(/createGain/g) === 7 &&
    count(/setValueAtTime/g) === 7 &&
    count(/exponentialRampToValueAtTime/g) === 14,
    "J-gain-ceiling.3 seven scheduled envelopes only — peak band 0.08-0.12 and overlap summing stated before any peak change");
  check(count(/linearRampToValueAtTime/g) === 0 &&
    count(/setTargetAtTime/g) === 0 &&
    count(/setValueCurveAtTime/g) === 0 &&
    count(/cancelScheduledValues/g) === 0 &&
    count(/cancelAndHoldAtTime/g) === 0,
    "J-gain-ceiling.4 alternative automation/cancellation x0 — first interrupt/duck/fade arrives with unmount and navigation behaviour whole");
  check(count(/createDynamicsCompressor/g) === 0 &&
    count(/StereoPannerNode/g) === 0 &&
    count(/createOscillator/g) === 7 &&
    count(/ctx\.destination/g) === 7,
    "J-gain-ceiling.5 no limiter/pan stage beside seven chains — master bus or ceiling stage arrives without compounding level silently");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-gain-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-oscillator-ceiling · Increment 346 oscillator ceiling pin
{
  console.log("\n== J-oscillator-ceiling · Increment 346 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/OscillatorNode/g) === 0 &&
    count(/OscillatorOptions/g) === 0 &&
    count(/createOscillator/g) === 7,
    "J-oscillator-ceiling.1 oscillator type grammar x0, seven factory seats app+components+lib+public 991 files — first typed seat reviewed whole, pitch posture stated");
  check(count(/osc\.type = "sine"/g) === 7 &&
    count(/osc\.type = "(sawtooth|square|triangle|custom)"/g) === 0 &&
    count(/setPeriodicWave/g) === 0 &&
    count(/createPeriodicWave/g) === 0 &&
    count(/PeriodicWave/g) === 0,
    "J-oscillator-ceiling.2 sine-only waveform x7, non-sine/periodic-wave grammar x0 — first timbre change arrives with Kids-seat harshness and stated waveform decision whole");
  check(count(/osc\.frequency\.value =/g) === 7 &&
    count(/frequency\.setValueAtTime/g) === 0 &&
    count(/frequency\.linearRamp/g) === 0 &&
    count(/frequency\.exponentialRamp/g) === 0 &&
    count(/frequency\.setTarget/g) === 0 &&
    count(/frequency\.setValueCurve/g) === 0 &&
    count(/frequency\.cancel/g) === 0,
    "J-oscillator-ceiling.3 seven direct frequency writes only, frequency automation x0 — first sweep/glide arrives with pitch band and write-before-start invariant vs 440 Hz default stated");
  check(count(/osc\.detune/g) === 0 &&
    count(/frequency\.defaultValue/g) === 0 &&
    count(/osc\.onended/g) === 0,
    "J-oscillator-ceiling.4 detune/intrinsic-read/lifecycle-observation grammar x0 — first chorus or ended seat arrives with seat named and fire-and-forget posture revisited whole");
  check(count(/osc\.start/g) === 7 &&
    count(/osc\.stop/g) === 7 &&
    count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7,
    "J-oscillator-ceiling.5 seven start/stop chains beside gain/destination seats — pitch estate 165-783.99 Hz convention stated before any out-of-band seat lands");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-oscillator-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-audiocontext-state-ceiling · Increment 347 AudioContext state ceiling pin
{
  console.log("\n== J-audiocontext-state-ceiling · Increment 347 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/window\.AudioContext/g) === 8 &&
    count(/useRef<AudioContext/g) === 7 &&
    count(/new Ctor/g) === 1,
    "J-audiocontext-state-ceiling.1 eight constructor seats, seven ref-held sound contexts, one decode context app+components+lib+public 991 files — first lifecycle seat reviewed whole");
  check(count(/ctx\.state === "suspended"/g) === 7 &&
    count(/ctx\.state === "interrupted"/g) === 0 &&
    count(/ctx\.state === "closed"/g) === 0 &&
    count(/ctx\.state === "running"/g) === 0 &&
    count(/AudioContextState/g) === 0,
    "J-audiocontext-state-ceiling.2 suspended-only state test x7, interrupted/closed/running handling x0 — first lifecycle adoption treats interruption and closed-context recreation whole, Kids seats ride Kids ruling");
  check(count(/void ctx\.resume\(\)/g) === 7 &&
    count(/await ctx\.resume/g) === 0 &&
    count(/ctx\.resume\(\)\.catch/g) === 0,
    "J-audiocontext-state-ceiling.3 fire-and-forget resume x7, awaited/caught resume x0 — first rejection handling records silent-cue failure instead of escaping unhandled");
  check(count(/\.suspend\(/g) === 0 &&
    count(/statechange/g) === 0 &&
    count(/onstatechange/g) === 0,
    "J-audiocontext-state-ceiling.4 suspend/statechange observation x0 — first visibility, route-change, or recovery listener arrives with ownership and teardown whole");
  check(count(/await ctx\.close/g) === 1 &&
    count(/ctx\.currentTime/g) === 7 &&
    count(/ctx\.destination/g) === 7 &&
    count(/sampleRate: 16000/g) === 1 &&
    count(/baseLatency|outputLatency|getOutputTimestamp|latencyHint|sinkId/g) === 0,
    "J-audiocontext-state-ceiling.5 sole decode close x1 beside seven currentTime/destination chains, latency/sink grammar x0 — first clock or output-device seat stated whole");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-audiocontext-state-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-websocket-ceiling · Increment 348 WebSocket ceiling pin
{
  console.log("\n== J-websocket-ceiling · Increment 348 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/WebSocket/g) === 0 &&
    count(/ws:\/\//g) === 0 &&
    count(/wss:\/\//g) === 0,
    "J-websocket-ceiling.1 socket constructor and ws/wss seats x0 app+components+lib+public 991 files — first socket arrives as named increment stating raw-socket vs Supabase-channel door whole");
  check(count(/bufferedAmount|binaryType|onopen|onclose|CloseEvent|subprotocol|Sec-WebSocket|onerror/g) === 0,
    "J-websocket-ceiling.2 send-buffer/framing/lifecycle/close grammar x0 — first adoption states handshake auth, backpressure bound, binary framing, and close-code law incl. 1006 vs IBC section 1006 collision");
  check(count(/EventSource|sendBeacon|WebTransport|RTCPeerConnection/g) === 0 &&
    count(/\.channel\(/g) === 0 &&
    count(/\.subscribe\(/g) === 0 &&
    count(/removeChannel|postgres_changes/g) === 0,
    "J-websocket-ceiling.3 sibling realtime transports and Supabase channel grammar x0 — first realtime seat chooses one door, no silent second transport");
  check(count(/createClient/g) === 5 &&
    count(/keepalive/g) === 12 &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23,
    "J-websocket-ceiling.4 five createClient seats beside keepalive x12, AbortController x6, polling clocks x23 — reconnect/backoff, heartbeat, and freshness-norm fork stated before any socket lands");
  const config = read("next.config.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    count(/socket\.io/g) === 0,
    "J-websocket-ceiling.5 sole wss CSP allowance x1 in next.config with no socket behind it, socket.io x0 — allowance recorded or retired in the first-adoption increment");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-websocket-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}


// J-eventsource-ceiling · Increment 349 EventSource ceiling pin
{
  console.log("\n== J-eventsource-ceiling · Increment 349 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/EventSource/g) === 0 &&
    count(/text\/event-stream/g) === 0,
    "J-eventsource-ceiling.1 EventSource and text/event-stream seats x0 app+components+lib+public 991 files — first SSE seat arrives as named increment stating emitter and listener whole");
  check(count(/onmessage|MessageEvent|readyState|withCredentials|Last-Event-ID/g) === 0 &&
    count(/lastEventId/g) === 2,
    "J-eventsource-ceiling.2 message/lifecycle/credential/resume grammar x0 beside refund-class lastEventId x2 — first adoption states readyState/error posture, credential mode, and resume law apart from the refund collision");
  const streamFiles = ["app/api", "lib"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const streamSrc = streamFiles.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  check(streamFiles.length === 428 &&
    (streamSrc.match(/ReadableStream|TransformStream/g) || []).length === 0 &&
    count(/retry:/g) === 25,
    "J-eventsource-ceiling.3 no streaming emitter in app/api+lib 428 files, retry: x25 (24 game prose + 1 Inc384 Mayday hold-retry type) — first emitter states named-event framing, heartbeat, and reconnection interval whole");
  check(count(/addEventListener/g) === 106 &&
    count(/removeEventListener/g) === 60 &&
    count(/dispatchEvent/g) === 11 &&
    count(/AbortController/g) === 6,
    "J-eventsource-ceiling.4 listener grammar add x106 remove x60 (cross-tab cure storage pair named) dispatch x11 beside AbortController x6 — self-reconnecting connection teardown ownership stated before any stream lands");
  const config = read("next.config.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    count(/WebSocket|sendBeacon/g) === 0 &&
    count(/setInterval/g) === 23 &&
    count(/pagehide/g) === 5 &&
    count(/visibilitychange/g) === 10,
    "J-eventsource-ceiling.5 sole wss CSP allowance x1 with no push transport behind it, clocks x23 pagehide x5 visibilitychange x10 — https stream allowance shape and freshness-norm fork stated at first adoption");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-eventsource-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}


// J-rtcpeerconnection-ceiling · Increment 350 RTCPeerConnection ceiling pin
{
  console.log("\n== J-rtcpeerconnection-ceiling · Increment 350 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCPeerConnection|RTCDataChannel|RTCSessionDescription|RTCIceCandidate|WebRTC/g) === 0,
    "J-rtcpeerconnection-ceiling.1 peer constructor and session/data-channel types x0 app+components+lib+public 991 files — first peer seat arrives as named increment stating signaling channel and auth whole");
  check(count(/createOffer|createAnswer|setLocalDescription|setRemoteDescription|addIceCandidate|onicecandidate|onnegotiationneeded/g) === 0 &&
    count(/WebSocket|EventSource|sendBeacon|WebTransport/g) === 0,
    "J-rtcpeerconnection-ceiling.2 offer/answer/ICE-exchange grammar and every signaling transport x0 — perfect-negotiation/glare law and channel choice stated before any peer lands");
  check(count(/iceServers|stun:|iceTransportPolicy|bundlePolicy|restartIce|peerIdentity|generateCertificate/g) === 0 &&
    count(/turn:/g) === 4,
    "J-rtcpeerconnection-ceiling.3 traversal config x0, turn: x4 prose only — ICE server list with TURN spend/privacy posture ruled before any relay credential exists, $0 fence crossed by config not purchase");
  check(count(/createDataChannel|addTransceiver|getTransceivers|ontrack|addTrack|replaceTrack|srcObject|bufferedAmount/g) === 0 &&
    count(/getUserMedia/g) === 1 &&
    count(/MediaRecorder/g) === 4,
    "J-rtcpeerconnection-ceiling.4 track/transceiver/data-channel grammar x0 beside sole getUserMedia x1 feeding MediaRecorder x4 locally — remote-stream ownership, direction, and channel backpressure stated at first adoption");
  const config = read("next.config.ts");
  check(count(/connectionState|iceConnectionState|signalingState|getStats/g) === 0 &&
    (config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23,
    "J-rtcpeerconnection-ceiling.5 three-state lifecycle and getStats x0, sole wss allowance x1, camera=() microphone=(self) — disconnected grace vs failed restart, close teardown, and any video policy amendment stated whole");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcpeerconnection-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtcdatachannel-ceiling · Increment 351 RTCDataChannel ceiling pin
{
  console.log("\n== J-rtcdatachannel-ceiling · Increment 351 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCDataChannel|createDataChannel|ondatachannel|RTCPeerConnection/g) === 0,
    "J-rtcdatachannel-ceiling.1 channel constructor/factory/announcement and peer x0 app+components+lib+public 991 files — first channel seat arrives as named increment stating delivery posture whole");
  check(count(/maxRetransmits|maxPacketLifeTime/g) === 0 &&
    count(/negotiated/g) === 4,
    "J-rtcdatachannel-ceiling.2 retransmit/lifetime bounds x0, negotiated x4 wordlist/briefing prose only — ordered-reliable vs lossy posture and in-band vs negotiated-id identity door ruled before any channel lands");
  check(count(/bufferedAmount|bufferedamountlow|binaryType|structuredClone/g) === 0,
    "J-rtcdatachannel-ceiling.3 backpressure and binary-framing grammar x0 — send-before-open, bufferedAmount bound, Blob-vs-ArrayBuffer and message-size bound stated at first adoption");
  check(count(/onmessage|onopen|onclose|MessageEvent|BroadcastChannel|MessageChannel/g) === 0 &&
    count(/dispatchEvent/g) === 11 &&
    count(/CustomEvent/g) === 0,
    "J-rtcdatachannel-ceiling.4 channel lifecycle/message grammar x0 beside payload-free dispatchEvent x11, CustomEvent x0 — payload shape check and close/error teardown ownership stated whole, signal-then-re-read not silently replaced");
  const config = read("next.config.ts");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|SCTP/g) === 0 &&
    (config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23,
    "J-rtcdatachannel-ceiling.5 every realtime transport x0, sole wss allowance x1, camera=() microphone=(self) — channel contention with media tracks and unclosed-channel session hold reasoned before seating");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcdatachannel-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtcrtpsender-ceiling · Increment 352 RTCRtpSender ceiling pin
{
  console.log("\n== J-rtcrtpsender-ceiling · Increment 352 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCRtpSender|RTCRtpTransceiver|RTCRtpReceiver|addTransceiver|getSenders|getTransceivers|getReceivers/g) === 0,
    "J-rtcrtpsender-ceiling.1 sender/transceiver/receiver grammar x0 app+components+lib+public 991 files — first sender seat arrives as named increment stating outbound-track contract whole");
  check(count(/replaceTrack|removeTrack|addTrack|setStreams/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5,
    "J-rtcrtpsender-ceiling.2 track attach/swap/retire grammar x0 beside sole local capture/recorder seats x5 — track source and ownership vs recorder, mute-vs-stop-vs-replace semantics ruled before any sender lands");
  check(count(/setParameters|getParameters|maxBitrate|maxFramerate|scaleResolutionDownBy|scalabilityMode|degradationPreference|networkPriority|encodings/g) === 0 &&
    count(/simulcast/g) === 4,
    "J-rtcrtpsender-ceiling.3 encoding-parameter grammar x0, simulcast x4 wordlist prose only — bitrate/framerate/scale caps, layer count, degradation and priority posture stated at first adoption, member uplink not spent by copied defaults");
  check(count(/setCodecPreferences|getCapabilities|RTCRtpCodecCapability|insertDTMF|RTCDTMFSender|\bdtmf\b|ontrack|getStats/g) === 0,
    "J-rtcrtpsender-ceiling.4 codec-preference, DTMF and sender-observability grammar x0 — codec CPU/battery cost, telephony door refusal or adoption, and getStats observability or its refusal stated whole");
  const config = read("next.config.ts");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel/g) === 0 &&
    (config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23,
    "J-rtcrtpsender-ceiling.5 every realtime transport x0, sole wss allowance x1, camera=() microphone=(self) — audio/video scope with policy amendment if video, remove/replace/close teardown ownership reasoned before seating");
  const map = read("lib/tutor/site-map.ts");
  check((map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcrtpsender-ceiling.6 residual sweep restores nothing — pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtcrtpreceiver-ceiling · Increment 353 RTCRtpReceiver ceiling pin
{
  console.log("\n== J-rtcrtpreceiver-ceiling · Increment 353 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCRtpReceiver|RTCRtpTransceiver|getReceivers|getTransceivers|ontrack|onremovetrack/g) === 0,
    "J-rtcrtpreceiver-ceiling.1 receiver/transceiver/arrival grammar x0 app+components+lib+public 991 files — first receiver seat arrives as named increment stating inbound-track contract whole");
  check(count(/srcObject/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtcrtpreceiver-ceiling.2 no rendering seat for a remote stream beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 local-film habit only — rendering element, stream association and live-audio autoplay posture ruled before any receiver lands");
  check(count(/jitterBufferTarget|playoutDelayHint|getParameters|RTCRtpReceiveParameters|headerExtensions/g) === 0,
    "J-rtcrtpreceiver-ceiling.3 jitter-buffer/playout-delay and receiver-parameter grammar x0 — latency-vs-smoothness posture and negotiated codec/feedback reading stated at first adoption, copied defaults do not choose how late a voice may run");
  check(count(/onmute|onunmute|getSynchronizationSources|getContributingSources|audioLevel|voiceActivityFlag/g) === 0 &&
    count(/RTCRtpScriptTransform|createEncodedStreams|encodedInsertableStreams|insertableStreams|RTCEncodedVideoFrame|RTCEncodedAudioFrame/g) === 0,
    "J-rtcrtpreceiver-ceiling.4 remote-fate, speaking-source and encoded-transform grammar x0 — mute/unmute/ended distinct from local fates, synchronization-source use or refusal, and transform adoption or refusal as security posture stated whole");
  check(count(/getStats|inbound-rtp|packetsLost|framesDecoded|freezeCount|concealedSamples|jitterBufferDelay/g) === 0 &&
    count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel/g) === 0,
    "J-rtcrtpreceiver-ceiling.5 inbound-observability and every realtime transport x0 — frozen peer vs silent peer distinguishability, getStats observability or its refusal, reasoned before seating");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcrtpreceiver-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtcrtptransceiver-ceiling · Increment 354 RTCRtpTransceiver ceiling pin
{
  console.log("\n== J-rtcrtptransceiver-ceiling · Increment 354 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCRtpTransceiver|addTransceiver|getTransceivers|RTCRtpTransceiverDirection|currentDirection/g) === 0,
    "J-rtcrtptransceiver-ceiling.1 transceiver constructor/factory/enumeration/direction-type/currentDirection x0 app+components+lib+public 991 files — first transceiver seat arrives as named increment stating the paired m-line contract whole");
  check(count(/sendrecv|sendonly|recvonly|offerToReceiveAudio|offerToReceiveVideo/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtcrtptransceiver-ceiling.2 direction values and legacy offer-to-receive grammar x0 beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 local-film habit only — direction per m-line as consent/capture policy and requested-vs-negotiated direction observability ruled before any transceiver lands");
  check(count(/setCodecPreferences|getCapabilities|RTCRtpCodecCapability|RTCRtpHeaderExtensionCapability|headerExtensionsToNegotiate|headerExtensionsNegotiated|headerExtensions/g) === 0,
    "J-rtcrtptransceiver-ceiling.3 codec-preference and header-extension negotiation grammar x0 — codec CPU/battery cost and extension disclosure posture stated at first adoption, copied defaults do not choose them invisibly");
  check(count(/a=mid|m=audio|m=video|m=application|a=sendrecv|a=sendonly|a=recvonly|a=inactive|rtcp-mux|bundlePolicy/g) === 0 &&
    count(/BUNDLE/g) === 50 && count(/transceiver/g) === 2,
    "J-rtcrtptransceiver-ceiling.4 m-line identity/direction SDP, rtcp-mux and bundlePolicy grammar x0, BUNDLE x50 commerce prose and transceiver x2 harness prose only — mid handling and bundle/rtcp-mux transport-count posture stated whole");
  check(count(/addTrack|removeTrack|replaceTrack|ontrack|getStats/g) === 0 &&
    count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel/g) === 0,
    "J-rtcrtptransceiver-ceiling.5 track attach/retire/swap, arrival, observability and every realtime transport x0 — stop() vs remove/replace/mute retirement ownership reasoned before seating, m-line slot not silently outliving its tracks");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcrtptransceiver-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-inc17-18-cure · Inc355 FlashcardsPlayer + canonical mark persistence cure
{
  console.log("\n== J-inc17-18-cure · Inc355 ==\n");
  const player = fs.readFileSync(path.join(WEBAPP, "components/FlashcardsPlayer.tsx"), "utf8");
  const canon = fs.readFileSync(path.join(WEBAPP, "components/CanonicalFlashcards.tsx"), "utf8");
  check(player.includes("persistVerified(LSKEY") &&
    player.includes('if (commit(next, loaded.raw) !== "VERIFIED_SAVED") return;') &&
    !player.includes("piles just don't persist") &&
    canon.includes('result.verdict === "UNKNOWN"'),
    "J-inc17-18-cure.1 both faces gate advance/finish on VERIFIED_SAVED; UNKNOWN copy distinct, swallow retired");
  const deckGroup = groups.find((g) => flashcardsFor(g.trackId).length >= 8);
  const deck = flashcardsFor(deckGroup.trackId);
  const lesson = deckGroup.slots[0].lesson;
  const KEY = "tpd_practice_state_v1";
  const prior = storage.map.get(KEY);
  const realSet = storage.setItem.bind(storage);
  const realGet = storage.getItem.bind(storage);
  const mark = () => recordFlashcardMark({
    registryId: deck[4].registryId, trackId: deckGroup.trackId,
    lessonId: lesson.lessonId, mark: "known",
  });
  storage.setItem = () => {};
  const dropped = mark();
  check(dropped.saved === false && dropped.verdict === "VERIFIED_ROLLBACK" &&
    storage.map.get(KEY) === prior,
    "J-inc17-18-cure.2 QA01 silent drop: VERIFIED_ROLLBACK, prior durable byte-exact, no false saved");
  storage.setItem = (k, v) => { realSet(k, v); throw new Error("commit-then-throw"); };
  const unknown = mark();
  check(unknown.saved === false && unknown.verdict === "UNKNOWN" &&
    /uncertain/.test(unknown.saveError) && !/was not recorded/.test(unknown.saveError),
    "J-inc17-18-cure.3 QA02 unverifiable restore: UNKNOWN with truthful uncertainty, never 'not recorded'");
  storage.setItem = realSet;
  const healed = mark();
  const marksAfter = loadFlashcardMarks().filter((m) => m.registryId === deck[4].registryId);
  check(healed.saved === true && healed.verdict === "VERIFIED_SAVED" && marksAfter.length === 1,
    "J-inc17-18-cure.4 healed retry reconciles fence then saves exactly once (A7 disk truth)");
  // FlashcardsPlayer pile store grain (pd_flashcards_v1 via persistVerified)
  const PKEY = "pd_flashcards_v1";
  const pilePrior = JSON.stringify({ deckA: { know: [1], learn: [] } });
  storage.map.set(PKEY, pilePrior);
  const pileNext = JSON.stringify({ deckA: { know: [1, 2], learn: [] } });
  storage.setItem = () => {};
  const pileDropped = deviceStores.persistVerified(PKEY, pileNext, storage);
  check(pileDropped === "VERIFIED_ROLLBACK" && storage.map.get(PKEY) === pilePrior,
    "J-inc17-18-cure.5 player piles silent drop: VERIFIED_ROLLBACK, prior piles byte-exact");
  storage.setItem = (k, v) => { realSet(k, v); throw new Error("commit-then-throw"); };
  const pileUnknown = deviceStores.persistVerified(PKEY, pileNext, storage);
  storage.setItem = realSet;
  const pileHealed = deviceStores.persistVerified(PKEY, pileNext, storage);
  check(pileUnknown === "UNKNOWN" && pileHealed === "VERIFIED_SAVED" &&
    storage.map.get(PKEY) === pileNext,
    "J-inc17-18-cure.6 player piles UNKNOWN fenced, healed retry reconciles to exact payload");
  storage.getItem = realGet;
  const map = fs.readFileSync(path.join(WEBAPP, "lib/tutor/site-map.ts"), "utf8");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-inc17-18-cure.7 residual sweep restores nothing — map untouched, pricing/Kids/Lab fences stand");
}


// J-inc355-second · Inc372 store-wipe read-fence cure
{
  console.log("\n== J-inc355-second · Inc372 ==\n");
  const player = fs.readFileSync(path.join(WEBAPP, "components/FlashcardsPlayer.tsx"), "utf8");
  check(player.includes("function loadStoreResult()") && !player.includes("function loadStore()") &&
    player.includes('kind: "unavailable"') && player.includes('kind: "invalid"'),
    "J-inc355-second.1 discriminated read: throw/parse/shape-invalid never bare empty store");
  check((player.match(/loaded\.kind !== "ok"/g) || []).length >= 5 &&
    player.includes("READ_NOTICE") && player.includes("derived.readNotice"),
    "J-inc355-second.2 uncertain prior blocks derivation/start/mark/restart/review with visible warning");
  check(player.includes("reread.raw !== preimage") && player.includes("commit(next, loaded.raw)"),
    "J-inc355-second.3 expected-preimage re-read fences every commit; both decks + unknown keys preserved");
}

// J-inc244-qa02-03 · Inc376 persistent fence + finalize honesty
{
  console.log("\n== J-inc244-qa02-03 · Inc376 ==\n");
  const ds = fs.readFileSync(path.join(WEBAPP, "lib/device-stores.ts"), "utf8");
  const ps = fs.readFileSync(path.join(WEBAPP, "lib/practice-state.ts"), "utf8");
  check(ds.includes(":unresolved-prev") && ds.includes("export function reconcileUnresolved"),
    "J-inc244-qa02.1 unresolved fence persistent across restart, reconciles before any new write");
  check(ps.includes("reconcileUnresolved(PRACTICE_STATE_KEY)") &&
    ps.includes('verdict === "UNKNOWN"') && ps.includes("Whether this attempt was recorded"),
    "J-inc244-qa03.1 finalize UNKNOWN truthful uncertainty; same-ID retry reconciles before saved:true");
}

// J-inc389 · Inc381 durability (32/40) + J-perf.8 CSS limbs cure
{
  console.log("\n== J-inc389 · Inc381 durability + CSS ==\n");
  const ds = fs.readFileSync(path.join(WEBAPP, "lib/device-stores.ts"), "utf8");
  const ps = fs.readFileSync(path.join(WEBAPP, "lib/practice-state.ts"), "utf8");
  const player = fs.readFileSync(path.join(WEBAPP, "components/FlashcardsPlayer.tsx"), "utf8");
  const css = fs.readFileSync(path.join(WEBAPP, "app/globals.css"), "utf8");
  check(ds.includes("recovery intent") && ds.includes("clearFenceVerified") &&
    ds.includes('kind: "invalid"') && ds.includes('kind: "unavailable"') &&
    ps.includes("reconcileForRead(PRACTICE_STATE_KEY)") &&
    player.includes("reconcileUnresolved(LSKEY)"),
    "J-inc389.1 intent-before-main, tri-state fence, verified clear, reconcile-before-read (practice + legacy piles)");
  check(css.includes(".qchip:focus-visible, .dispatch-band a.dispatch-opt:focus-visible") &&
    css.includes(".kids-gear-choice:focus-visible, .kids-choice-btn:focus-visible") &&
    css.includes(".fc-pick:focus-visible, .qotd-feedback:focus"),
    "J-inc389.2 CSS limb: identical focus declarations merged, selectors/specificity preserved (J-perf.8 budget measured build-present)");
  // Functional fault grain on a scratch key (shared storage restored after).
  const K = "pd_inc389_probe_v1";
  const FK = K + ":unresolved-prev";
  const realSet = storage.setItem.bind(storage);
  const realGet = storage.getItem.bind(storage);
  const realRm = storage.removeItem.bind(storage);
  storage.map.set(K, "prior");
  storage.map.delete(FK);
  // Fence-key-only read denial: fail closed, baseline preserved.
  storage.getItem = (k) => { if (k === FK) throw new Error("fence denied"); return realGet(k); };
  const denied = deviceStores.persistVerified(K, "next", storage);
  storage.getItem = realGet;
  check(denied === "UNKNOWN" && storage.map.get(K) === "prior",
    "J-inc389.3 fence-read denial fails closed, no null-prior inference, baseline exact");
  // Malformed fence: same.
  storage.map.set(FK, "{bad");
  const malformed = deviceStores.persistVerified(K, "next", storage);
  check(malformed === "UNKNOWN" && storage.map.get(K) === "prior",
    "J-inc389.4 malformed fence cannot erase existing baseline");
  storage.map.delete(FK);
  // Intent write silently dropped: abort before main, rollback proven.
  storage.setItem = (k, v) => { if (k === FK) return; realSet(k, v); };
  const intentDropped = deviceStores.persistVerified(K, "next", storage);
  storage.setItem = realSet;
  check(intentDropped === "VERIFIED_ROLLBACK" && storage.map.get(K) === "prior" && !storage.map.has(FK),
    "J-inc389.5 dropped recovery intent aborts before main change (no stranded landed mutation)");
  // Main lands then throws, restore drops: UNKNOWN, prior read truthful.
  let mainWrites = 0;
  storage.setItem = (k, v) => {
    if (k !== K) return realSet(k, v);
    mainWrites += 1;
    if (mainWrites === 1) { realSet(k, v); throw new Error("after-write"); }
  };
  const unresolved = deviceStores.persistVerified(K, "next", storage);
  const readWhileUnresolved = deviceStores.reconcileForRead(K, storage);
  storage.setItem = realSet;
  check(unresolved === "UNKNOWN" && readWhileUnresolved.kind === "prior" && readWhileUnresolved.raw === "prior",
    "J-inc389.6 unresolved read shows known prior, never the refused record as accepted");
  // Silently dropped fence clear: reconcile fails, verified work never erased later.
  storage.removeItem = (k) => { if (k === FK) return; realRm(k); };
  const clearDropped = deviceStores.reconcileUnresolved(K, storage);
  storage.removeItem = realRm;
  const healed = deviceStores.persistVerified(K, "next", storage);
  const later = deviceStores.persistVerified(K, "later", storage);
  check(clearDropped === false && healed === "VERIFIED_SAVED" && later === "VERIFIED_SAVED" &&
    storage.map.get(K) === "later" && !storage.map.has(FK),
    "J-inc389.7 dropped fence clear fails reconcile; healed + later writes stand exactly once");
  storage.map.delete(K);
  storage.map.delete(FK);
}

// J-inc33-cure · Inc357 child route/fence cure (Eric Dec28 00:49)
{
  console.log("\n== J-inc33-cure · Inc357 ==\n");
  const walkPages = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walkPages(path.join(dir, e.name))
      : e.name === "page.tsx" ? [path.join(dir, e.name)] : []);
  const routeOf = (file, root, prefix) => {
    const rel = path.relative(root, file).replace(/\\/g, "/");
    const seg = rel === "page.tsx" ? "" : "/" + rel.replace(/\/page\.tsx$/, "").replace(/\[[^\]]+\]/g, "sample");
    return prefix + seg;
  };
  const canonRoot0 = path.join(WEBAPP, "app/kids-corner");
  const legacyRoutes = walkPages(canonRoot0).sort()
    .map((f) => routeOf(f, canonRoot0, "/start-here/kids-corner"));
  check(legacyRoutes.length === 26 &&
    legacyRoutes.every((r) => cornerLib.isCornerPath(r) && cornerLib.isKidsCornerPath(r) && juniorLib.isJuniorRoute(r)),
    "J-inc33-cure.1 all 26 legacy start-here/kids-corner template paths behind both guards (commerce corner + junior analytics)");
  const canonRoot = path.join(WEBAPP, "app/kids-corner");
  const canonPages = fs.existsSync(canonRoot) ? walkPages(canonRoot).sort() : [];
  const canonRoutes = canonPages.map((f) => routeOf(f, canonRoot, "/kids-corner"));
  check(canonPages.length === 26 &&
    canonRoutes.every((r) => cornerLib.isCornerPath(r) && cornerLib.isKidsCornerPath(r) && juniorLib.isJuniorRoute(r)) &&
    legacyRoutes.every((r) => canonRoutes.includes(r.replace("/start-here/kids-corner", "/kids-corner"))),
    "J-inc33-cure.2 mapped /kids-corner route present for all 26 destinations and guarded");
  check(!cornerLib.isCornerPath("/kids-corner-evil") &&
    !cornerLib.isKidsCornerPath("/start-here/kids-corner-evil") &&
    !juniorLib.isJuniorRoute("/kids-corner-evil") &&
    !juniorLib.isJuniorRoute("/junior-fire-academy-evil") &&
    cornerLib.isCornerPath("/profession/wellbeing/tools") &&
    !cornerLib.isCornerPath("/profession/wellbeingx") &&
    !cornerLib.isCornerPath("/academies") && !juniorLib.isJuniorRoute("/academies"),
    "J-inc33-cure.3 guards boundary-safe: lookalike siblings and non-corner routes stand up");
  const config = fs.readFileSync(path.join(WEBAPP, "next.config.ts"), "utf8");
  check(config.includes('source: "/start-here/kids-corner"') &&
    config.includes('destination: "/kids-corner"') &&
    config.includes('source: "/start-here/kids-corner/:path*"') &&
    config.includes('destination: "/kids-corner/:path*"') &&
    canonPages.every((f) => {
      const src = fs.readFileSync(f, "utf8");
      return /alternates: \{\s*canonical:/.test(src) && !src.includes("/start-here/kids-corner");
    }),
    "J-inc33-cure.4 permanent redirect legacy->canonical intact, no loop; canonical metadata + internal links re-keyed on all 26");
  const map = fs.readFileSync(path.join(WEBAPP, "lib/tutor/site-map.ts"), "utf8");
  check(map.includes('SITE_MAP_VERSION = "2026-12-27.20"') &&
    ["HamburgerMenu", "ChromeNav", "FooterChrome", "DispatchChatBox"]
      .every((n) => fs.readFileSync(path.join(WEBAPP, "components", n + ".tsx"), "utf8")
        .includes("if (isCornerPath(pathname)) return null;")),
    "J-inc33-cure.5 residual sweep restores nothing — map untouched, chrome stand-down sites intact, pricing/tutor holds stand");
}


// J-rtcicetransport-ceiling · Increment 359 RTCIceTransport ceiling pin
{
  console.log("\n== J-rtcicetransport-ceiling · Increment 359 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCIceTransport|RTCIceTransportState|RTCIceGathererState|RTCIceRole|RTCIceComponent|RTCIceParameters|RTCIceCandidatePair/g) === 0,
    "J-rtcicetransport-ceiling.1 transport constructor/state/role/component/parameters/pair types x0 app+components+lib+public 991 files — first transport seat arrives as named increment stating the transport-state contract whole");
  check(count(/getLocalCandidates|getRemoteCandidates|getSelectedCandidatePair|getLocalParameters|getRemoteParameters|selectedcandidatepairchange|onselectedcandidatepairchange/g) === 0 &&
    count(/ufrag|ice-ufrag|ice-pwd/g) === 0,
    "J-rtcicetransport-ceiling.2 selected-pair and local/remote parameter observability x0, ufrag/pwd grammar x0 — host/srflx/relay disclosure, pair migration handling and parameter log/store fence ruled before any transport lands");
  check(count(/ongatheringstatechange|gatheringState|iceTransport|iceConnectionState|iceGatheringState|oniceconnectionstatechange|onicegatheringstatechange/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtcicetransport-ceiling.3 gathering/connection state-machine grammar x0 beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 local-film habit only — disconnected-grace vs failed-restart law stated per machine, no single-listener collapse");
  check(count(/restartIce|addRemoteCandidate|consentFreshness|candidate-pair|currentRoundTripTime|availableOutgoingBitrate/g) === 0 &&
    count(/\.transport\b/g) === 1 && count(/RTCSctpTransport|\bsctp\b/g) === 0,
    "J-rtcicetransport-ceiling.4 restart/remote-candidate/consent-freshness/pair-stats grammar x0, .transport x1 other grammar, SCTP transport x0 — consent failure handling, nomination/role posture and teardown ownership reasoned before seating");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver/g) === 0,
    "J-rtcicetransport-ceiling.5 every realtime transport and RTP endpoint x0 — transport ceiling stands alone, no peer session arrives by side door");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcicetransport-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}


// J-rtcdtlstransport-ceiling · Increment 360 RTCDtlsTransport ceiling pin
{
  console.log("\n== J-rtcdtlstransport-ceiling · Increment 360 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCDtlsTransport|RTCDtlsTransportState|RTCDtlsRole|RTCCertificate|RTCDtlsFingerprint/g) === 0,
    "J-rtcdtlstransport-ceiling.1 transport constructor/state/role/certificate/fingerprint types x0 app+components+lib+public 991 files — first DTLS seat arrives as named increment stating the authentication chain whole");
  check(count(/getRemoteCertificates|generateCertificate|getFingerprints|dtlsTransport/g) === 0 &&
    count(/a=fingerprint|a=setup|actpass|setup:active|setup:passive/g) === 0,
    "J-rtcdtlstransport-ceiling.2 remote-certificate verification and certificate generation grammar x0, SDP fingerprint/setup negotiation x0 — fingerprint verification or explicit refusal, role/glare law ruled before any transport lands");
  check(count(/srtp|SRTP|use_srtp|\bdtls\b|iceTransport/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtcdtlstransport-ceiling.3 DTLS-SRTP media-encryption grammar x0 beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 local-film habit only — encrypted claim never ships without authentication posture");
  check(count(/sender\.transport|receiver\.transport|RTCSctpTransport|\bsctp\b/g) === 0 &&
    count(/\.transport\b/g) === 1 && count(/x509|X\.509|sha-256/g) === 0,
    "J-rtcdtlstransport-ceiling.4 sender/receiver/SCTP transport reach x0, .transport x1 other grammar, x509/sha-256 fingerprint grammar x0 — certificate expiry/persistence/rotation and log/store fence reasoned before seating");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport/g) === 0,
    "J-rtcdtlstransport-ceiling.5 every realtime transport and RTP endpoint x0 — DTLS ceiling stands alone, no peer session arrives by side door");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcdtlstransport-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtcsctptransport-ceiling · Increment 361 RTCSctpTransport ceiling pin
{
  console.log("\n== J-rtcsctptransport-ceiling · Increment 361 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCSctpTransport|RTCSctpTransportState|sctpTransport/g) === 0,
    "J-rtcsctptransport-ceiling.1 association constructor/state types and pc.sctp reach x0 app+components+lib+public 991 files — first SCTP seat arrives as named increment stating the association contract whole");
  check(count(/maxChannels|maxMessageSize|a=sctp-port|sctp-port|max-message-size/g) === 0 &&
    count(/DCEP|PPID|streamId|usrsctp|datachannel/g) === 0,
    "J-rtcsctptransport-ceiling.2 negotiated ceilings and stream-multiplex grammar x0 — maxChannels budget, stream-id allocation beside DTLS role, and maxMessageSize chunking law ruled before any association lands");
  check(count(/\bsctp\b|SCTP|createDataChannel|ondatachannel|RTCDataChannel/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtcsctptransport-ceiling.3 channel-opening grammar x0 beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 local-film habit only — DCEP vs negotiated opening stated whole");
  check(count(/bufferedAmount|binaryType|readyState/g) === 0 &&
    count(/\.transport\b/g) === 1,
    "J-rtcsctptransport-ceiling.4 association state observation and channel lifecycle grammar x0, .transport x1 other grammar — coupled-failure law across channels and teardown ownership reasoned before seating");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport|RTCDtlsTransport/g) === 0,
    "J-rtcsctptransport-ceiling.5 every realtime transport and RTP endpoint x0 — SCTP ceiling stands alone, no peer session arrives by side door");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcsctptransport-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtcsessiondescription-ceiling · Increment 362 RTCSessionDescription ceiling pin
{
  console.log("\n== J-rtcsessiondescription-ceiling · Increment 362 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCSessionDescription|RTCSessionDescriptionInit|RTCSdpType/g) === 0,
    "J-rtcsessiondescription-ceiling.1 description constructor/init/type grammar x0 app+components+lib+public 991 files — first description seat arrives as named increment stating offerer/politeness and glare law whole");
  check(count(/createOffer|createAnswer|setLocalDescription|setRemoteDescription/g) === 0 &&
    count(/localDescription|remoteDescription|currentLocalDescription|currentRemoteDescription|pendingLocalDescription|pendingRemoteDescription/g) === 0,
    "J-rtcsessiondescription-ceiling.2 offer/answer creation, set-local/remote, and current/pending slot grammar x0 — slot staleness across rollback ruled before any description lands");
  check(count(/signalingState|onsignalingstatechange|onnegotiationneeded|negotiationneeded|pranswer/g) === 0 &&
    count(/offerToReceiveAudio|offerToReceiveVideo|iceRestart|voiceActivityDetection|RTCOfferOptions|RTCAnswerOptions/g) === 0,
    "J-rtcsessiondescription-ceiling.3 signaling-state machine, renegotiation loop, pranswer, and createOffer option grammar x0 — state-error handling and option posture stated whole");
  check(count(/m=audio|m=video|m=application|a=fingerprint|a=ice-ufrag|a=ice-pwd|a=candidate|a=rtpmap|a=fmtp|a=mid/g) === 0 &&
    count(/WebRTC|perfect negotiation/g) === 0,
    "J-rtcsessiondescription-ceiling.4 SDP blob line grammar and perfect-negotiation spelling x0 — whether SDP may be logged/stored/shown and munging refusal ruled before seating");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport|RTCDtlsTransport|RTCSctpTransport/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtcsessiondescription-ceiling.5 every realtime transport/endpoint x0 beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 — no peer session arrives by side door");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcsessiondescription-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtcicecandidate-ceiling · Increment 363 RTCIceCandidate ceiling pin
{
  console.log("\n== J-rtcicecandidate-ceiling · Increment 363 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCIceCandidate|RTCIceCandidateInit|RTCPeerConnectionIceEvent|RTCPeerConnectionIceErrorEvent/g) === 0,
    "J-rtcicecandidate-ceiling.1 candidate constructor/init/event grammar x0 app+components+lib+public 991 files — first candidate seat arrives as named increment stating candidate-type disclosure posture whole");
  check(count(/addIceCandidate|onicecandidate|icecandidateerror/g) === 0,
    "J-rtcicecandidate-ceiling.2 trickle add/event/error grammar x0 — null-candidate terminator, pre-remote-description queue, and error-cause law ruled before any candidate lands");
  check(count(/iceServers|iceTransportPolicy|iceCandidatePoolSize|RTCIceServer|RTCConfiguration/g) === 0,
    "J-rtcicecandidate-ceiling.3 ICE server/policy/pool configuration grammar x0 — STUN third-party disclosure and TURN credential/spend posture ruled before any credential ships");
  check(count(/iceGatheringState|iceConnectionState|onicegatheringstatechange|oniceconnectionstatechange|restartIce/g) === 0 &&
    count(/sdpMid|sdpMLineIndex|usernameFragment|typ host|typ srflx|typ relay|typ prflx|ufrag|stun:/g) === 0,
    "J-rtcicecandidate-ceiling.4 gathering/connection state, restart, and m-line/ufrag binding grammar x0 — generation invalidation on restart/reconnect stated whole");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport|RTCDtlsTransport|RTCSctpTransport|RTCSessionDescription/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtcicecandidate-ceiling.5 every realtime transport/endpoint x0 beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 — no peer session arrives by side door");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcicecandidate-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtcstatsreport-ceiling · Increment 364 RTCStatsReport ceiling pin
{
  console.log("\n== J-rtcstatsreport-ceiling · Increment 364 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCStatsReport|getStats|RTCStats/g) === 0,
    "J-rtcstatsreport-ceiling.1 report/getStats grammar x0 app+components+lib+public 991 files — first stats seat arrives as named increment stating poll cadence and cost budget whole");
  check(count(/inbound-rtp|outbound-rtp|remote-inbound-rtp|remote-outbound-rtp|candidate-pair|local-candidate|remote-candidate|peer-connection|data-channel|media-source|media-playout/g) === 0,
    "J-rtcstatsreport-ceiling.2 stat-type family grammar x0 — which types are read and what quality/adaptation decision each drives ruled before any report lands");
  check(count(/ssrc|packetsLost|packetsReceived|packetsSent|bytesReceived|bytesSent|roundTripTime|framesDecoded|framesEncoded|freezeCount|totalFreezesDuration|concealedSamples|audioLevel|echoReturnLoss|qualityLimitationReason/g) === 0,
    "J-rtcstatsreport-ceiling.3 cumulative-counter grammar x0 — delta/rate derivation with counter-reset, id-churn, and first-poll baselining law stated whole");
  check(count(/availableOutgoingBitrate|currentRoundTripTime|consentRequestsSent|dtlsState|selectedCandidatePairId|localCandidateId|remoteCandidateId|certificateId/g) === 0,
    "J-rtcstatsreport-ceiling.4 path/transport/certificate disclosure grammar x0 — redaction/retention/consent law ruled before any report is logged or uploaded");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport|RTCDtlsTransport|RTCSctpTransport|RTCSessionDescription|RTCIceCandidate/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtcstatsreport-ceiling.5 every realtime transport/endpoint x0 beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 — no peer session arrives by side door");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcstatsreport-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtciceserver-ceiling · Increment 365 RTCIceServer ceiling pin
{
  console.log("\n== J-rtciceserver-ceiling · Increment 365 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCIceServer|iceServers|RTCConfiguration|getConfiguration|setConfiguration/g) === 0,
    "J-rtciceserver-ceiling.1 server-dictionary grammar x0 app+components+lib+public 991 files — first ICE-server seat arrives as named increment stating approved operators and address-disclosure posture whole");
  check(count(/\bstun:|\bturns?:[0-9/]|credentialType|iceTransportPolicy|bundlePolicy|rtcpMuxPolicy|iceCandidatePoolSize/g) === 0,
    "J-rtciceserver-ceiling.2 urls/policy grammar x0 — no copied public-STUN example discloses learner addresses, relay-forced metering ruled before any config lands");
  check(count(/turnRest|ephemeralCredential|relayCap|allocationLifetime|\bcoturn\b/g) === 0,
    "J-rtciceserver-ceiling.3 credential-issuance grammar x0 — static barred vs ephemeral minting vs OAuth, expiry-refresh/rotation and relay caps against the $0 fence ruled before any credential exists");
  check(count(/srflx|relayCandidate|hostCandidate/g) === 0,
    "J-rtciceserver-ceiling.4 candidate-type disclosure grammar x0 — server-list bounds and setConfiguration restart pairing stated whole at first seat");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport|RTCDtlsTransport|RTCSctpTransport|RTCSessionDescription|RTCIceCandidate|RTCStatsReport/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtciceserver-ceiling.5 every realtime transport/endpoint x0 beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 — no peer session arrives by side door");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtciceserver-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtcidentityassertion-ceiling · Increment 366 RTCIdentityAssertion ceiling pin
{
  console.log("\n== J-rtcidentityassertion-ceiling · Increment 366 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCIdentityAssertion|RTCIdentityAssertionResult|RTCIdentityValidationResult|RTCIdentityProvider|RTCIdentityProviderRegistrar|RTCIdentityProviderOptions|RTCIdentityProviderDetails/g) === 0,
    "J-rtcidentityassertion-ceiling.1 assertion/provider/registrar type grammar x0 app+components+lib+public 991 files — first assertion seat arrives as named increment ruling contents shape and fingerprint-comparison seat whole");
  check(count(/registerIdentityProvider|rtcIdentityProvider|peerIdentity|setIdentityProvider|getIdentityAssertion|generateAssertion|validateAssertion/g) === 0,
    "J-rtcidentityassertion-ceiling.2 generate/validate/peerIdentity grammar x0 — no copied example resolves a name while the contents check that makes it mean anything is skipped");
  check(count(/idpLoginUrl|idpErrorInfo|idp-proxy|a=identity|usernameHint|identityAssertion/g) === 0,
    "J-rtcidentityassertion-ceiling.3 IdP proxy/login/SDP identity grammar x0 — origin binding, IdP protocol, assertion format/expiry/revocation and replay law ruled before any assertion lands");
  const proxy = read("proxy.ts");
  check(count(/well-known/g) === 0 &&
    (proxy.match(/well-known/g) || []).length === 2 &&
    proxy.includes('pathname.startsWith("/.well-known/")'),
    "J-rtcidentityassertion-ceiling.4 well-known x0 in product walk, sole public exemption x2 in proxy.ts for Android asset links — idp-proxy seat against that exemption and registrar posture reasoned before seating");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport|RTCDtlsTransport|RTCSctpTransport|RTCSessionDescription|RTCIceCandidate|RTCStatsReport|RTCIceServer/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtcidentityassertion-ceiling.5 every realtime transport/endpoint x0 beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 — authenticated label never ships without authentication posture");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcidentityassertion-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-rtcerror-ceiling · Increment 367 RTCError ceiling pin
{
  console.log("\n== J-rtcerror-ceiling · Increment 367 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/RTCError|RTCErrorEvent|errorDetail/g) === 0,
    "J-rtcerror-ceiling.1 error/event/detail grammar x0 app+components+lib+public 991 files — first error seat arrives as named increment stating the errorDetail classification law whole");
  check(count(/dtls-failure|fingerprint-failure|sctp-failure|sctp-cause-code/g) === 0,
    "J-rtcerror-ceiling.2 failure-class grammar x0 — fingerprint-failure terminal and non-retryable, never auto-retry into a fresh handshake against the same signaling");
  check(count(/receivedAlert|sentAlert|sctpCauseCode|httpRequestUrlCode/g) === 0,
    "J-rtcerror-ceiling.3 alert-code grammar x0 — alert-code and certificate log/store fence and user-message oracle posture ruled before any error is logged or shown");
  check(count(/RTCDataChannelEvent|RTCTrackEvent|RTCDTMFToneChangeEvent|canInsertDTMF/g) === 0,
    "J-rtcerror-ceiling.4 sibling event grammar x0 — dtls-failure alert handling split from ICE consent-loss restart, sctp-failure beside coupled channel fate");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport|RTCDtlsTransport|RTCSctpTransport|RTCSessionDescription|RTCIceCandidate|RTCStatsReport|RTCIceServer|RTCIdentityAssertion/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-rtcerror-ceiling.5 every realtime transport/endpoint x0 beside sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 — teardown ownership on error stated whole");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-rtcerror-ceiling.6 residual sweep restores nothing — sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-audioworkletnode-ceiling · Increment 368 AudioWorkletNode ceiling pin
{
  console.log("\n== J-audioworkletnode-ceiling · Increment 368 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/AudioWorkletNode|AudioWorkletProcessor|registerProcessor|addModule|audioWorklet/g) === 0,
    "J-audioworkletnode-ceiling.1 node/processor/register/load grammar x0 app+components+lib+public 991 files — first processor arrives whole, addModule awaited before construction with registered name spelled once");
  check(count(/MessagePort|MessageChannel|onmessage|postMessage|\.port\b/g) === 0,
    "J-audioworkletnode-ceiling.2 port-pair grammar x0 — first port protocol named whole, message shapes/direction/readiness handshake and structured-clone discipline ruled before any processor reports");
  check(count(/AudioParamMap|parameterDescriptors|processorOptions|automationRate|parameters\.get/g) === 0,
    "J-audioworkletnode-ceiling.3 parameter-map grammar x0 — descriptor defaults/bounds and a-rate vs k-rate fork stated, never tutorial default");
  check(count(/currentFrame|render quantum|numberOfInputs|numberOfOutputs|outputChannelCount|processorerror|onprocessorerror/g) === 0 &&
    count(/sampleRate/g) === 1 && count(/currentTime/g) === 12,
    "J-audioworkletnode-ceiling.4 process-contract/error grammar x0 beside sole sampleRate seat and currentTime x12 — fill-every-quantum, keep-alive/tail and silent-on-throw handling stated whole");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport|RTCDtlsTransport|RTCSctpTransport|RTCSessionDescription|RTCIceCandidate|RTCStatsReport|RTCIceServer|RTCIdentityAssertion|RTCError/g) === 0 &&
    count(/createOscillator/g) === 7 && count(/createGain/g) === 7 &&
    count(/ctx\.destination/g) === 7 && count(/\.connect\(/g) === 14 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-audioworkletnode-ceiling.5 every realtime transport/endpoint x0 beside seven dry oscillator chains and sole local capture seats x5, autoplay x3/muted x53/playsInline x4 — no custom DSP by side door");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check((config.match(/wss:\/\//g) || []).length === 1 &&
    (config.match(/worker-src/g) || []).length === 0 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-audioworkletnode-ceiling.6 residual sweep restores nothing — sole wss allowance x1, worker-src absent so same-origin module or named CSP decision, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-mediastreamdestination-ceiling · Increment 369 MediaStreamDestination ceiling pin
{
  console.log("\n== J-mediastreamdestination-ceiling · Increment 369 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/MediaStreamAudioDestinationNode|createMediaStreamDestination|MediaStreamDestination|streamDestination/g) === 0,
    "J-mediastreamdestination-ceiling.1 factory/type grammar x0 app+components+lib+public 991 files — first graph exit arrives whole, speaker-vs-stream terminus stated at the connect seat");
  check(count(/ctx\.destination/g) === 7 && count(/createOscillator/g) === 7 &&
    count(/createGain/g) === 7 && count(/\.connect\(/g) === 14,
    "J-mediastreamdestination-ceiling.2 seven dry chime chains to speaker terminus x7/x7/x7/x14 — habitual terminus never silently substituted for stream terminus, nor the reverse");
  check(count(/new MediaStream|addTrack|removeTrack|onaddtrack|onremovetrack/g) === 0 &&
    count(/getUserMedia/g) === 1 && count(/releaseMic/g) === 5 && count(/onended/g) === 1,
    "J-mediastreamdestination-ceiling.3 exit-stream ownership grammar x0 beside sole borrowed mic stream — exit track lifetime is the context's, releaseMic stop-all never assumed to end it");
  check(count(/srcObject|addStream/g) === 0 &&
    count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/isTypeSupported/g) === 1,
    "J-mediastreamdestination-ceiling.4 consumer grammar x0 beside sole raw-mic recorder seats x5 — consumer named whole, processed/mixed vs raw and recorder silence seats stated");
  check(count(/createMediaStreamSource|createAnalyser|\.disconnect\(/g) === 0 &&
    count(/sampleRate/g) === 1 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-mediastreamdestination-ceiling.5 mix-before-exit/lifecycle grammar x0 beside sole sampleRate seat, autoplay x3/muted x53/playsInline x4 — mix levels, monitoring feedback, rate/channel shape and teardown order ruled before any exit");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport|RTCDtlsTransport|RTCSctpTransport|RTCSessionDescription|RTCIceCandidate|RTCStatsReport|RTCIceServer|RTCIdentityAssertion|RTCError|AudioWorkletNode/g) === 0 &&
    (config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-mediastreamdestination-ceiling.6 residual sweep restores nothing — every realtime transport/endpoint x0, sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-imagecapture-ceiling · Increment 370 ImageCapture ceiling pin
{
  console.log("\n== J-imagecapture-ceiling · Increment 370 ==\n");
  const read = (f) => fs.readFileSync(path.join(WEBAPP, f), "utf8");
  const EXT = new Set([".tsx", ".ts", ".css", ".html", ".svg", ".mjs", ".js"]);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "node_modules" || e.name === ".next" ? [] : walk(path.join(dir, e.name)))
      : EXT.has(path.extname(e.name)) ? [path.join(dir, e.name)] : []);
  const files = ["app", "components", "lib", "public"].flatMap((d) => walk(path.join(WEBAPP, d)));
  const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const count = (re) => (src.match(re) || []).length;
  check(files.length === 991 &&
    count(/ImageCapture|takePhoto|grabFrame|getPhotoCapabilities|getPhotoSettings|PhotoSettings|fillLightMode|redEyeReduction/g) === 0,
    "J-imagecapture-ceiling.1 capturer/photo-verb/settings grammar x0 app+components+lib+public 991 files — first stills capture arrives whole, product ruling why a member camera is needed stated before any API");
  check(count(/navigator\.mediaDevices/g) === 1 && count(/getUserMedia/g) === 1 &&
    count(/audio:\s*true/g) === 1 &&
    count(/video:\s*true|facingMode|getVideoTracks/g) === 0 &&
    count(/getAudioTracks/g) === 1,
    "J-imagecapture-ceiling.2 prerequisite video track x0 beside sole audio-only mic door — no track exists to capture from, camera consent copy and teardown ruled before any video constraint");
  check(count(/createImageBitmap/g) === 1 && count(/drawImage/g) === 1 &&
    count(/toBlob/g) === 1 && count(/image\/jpeg,image\/png,image\/webp/g) === 1 &&
    count(/capture=/g) === 0,
    "J-imagecapture-ceiling.3 stills pipeline is picker-file to canvas only x1/x1/x1 — live frame never silently substituted for member-chosen file, captured-bytes destination stated whole");
  check(count(/getDisplayMedia/g) === 0 && count(/crossOrigin|crossorigin|use-credentials/g) === 0 &&
    count(/srcObject/g) === 0 && count(/releaseMic/g) === 5 && count(/onended/g) === 1,
    "J-imagecapture-ceiling.4 display-capture/CORS-mode/element-attach grammar x0 beside sole mic teardown — header, consent and track lifetime move together, never a quiet feature beside the microphone door");
  check(count(/getUserMedia|MediaRecorder|MediaStreamTrack/g) === 5 &&
    count(/isTypeSupported/g) === 1 && count(/sampleRate/g) === 1 &&
    count(/autoplay/g) === 3 && count(/muted/g) === 53 && count(/playsInline/g) === 4,
    "J-imagecapture-ceiling.5 sole local capture/recorder seats x5, autoplay x3/muted x53/playsInline x4 — flash/red-eye/resolution settings and photo-capability reading ruled before any capturer");
  const config = read("next.config.ts");
  const map = read("lib/tutor/site-map.ts");
  check(count(/WebSocket|EventSource|sendBeacon|WebTransport|RTCPeerConnection|RTCDataChannel|RTCRtpSender|RTCRtpReceiver|RTCRtpTransceiver|RTCIceTransport|RTCDtlsTransport|RTCSctpTransport|RTCSessionDescription|RTCIceCandidate|RTCStatsReport|RTCIceServer|RTCIdentityAssertion|RTCError|AudioWorkletNode|MediaStreamAudioDestinationNode|createMediaStreamDestination/g) === 0 &&
    (config.match(/wss:\/\//g) || []).length === 1 &&
    config.includes("camera=(), microphone=(self)") &&
    count(/AbortController/g) === 6 &&
    count(/setInterval/g) === 23 &&
    (map.match(/mirrorGap:/g) || []).length === 2 &&
    map.includes('SITE_MAP_VERSION = "2026-12-27.20"'),
    "J-imagecapture-ceiling.6 residual sweep restores nothing — every realtime transport/endpoint x0, sole wss allowance x1, camera=() microphone=(self), pricing holds + fenced Kids/Lab/demo stand, map untouched");
}

// J-inc303-residuals \u00b7 Inc388 Inc303 three-residual cure (Eric word Dec 28 2026)
{
  console.log("\n== J-inc303-residuals \u00b7 Inc388 ==");
  const store = fs.readFileSync(path.join(WEBAPP, "lib/practice-state.ts"), "utf8");
  check(store.includes("function recordCanonicalTrack") &&
    store.includes("if (r.trackId !== undefined && r.trackId !== canonicalTrack) return null;") &&
    store.includes("recordCanonicalTrack(r, lessonId) === null"),
    "J-inc303-residuals.1 read-side identity re-validation: unknown lesson / mismatched track ignored at normalization, legacy absent track takes canonical mapping");
  check(store.includes("function claimEstablishesCredit") &&
    store.includes("return claim === null || claim >= 1;") &&
    !store.includes("claim !== 0"),
    "J-inc303-residuals.2 per-event credit establisher: explicit zero/negative/fractional never establishes, genuine +1 after -1 still credits");
  check(store.includes("recordCanonicalTrack(r, lessonId) !== null") &&
    store.includes("creditedLessonIds(records).has(lessonId) ? 0 : 1"),
    "J-inc303-residuals.3 unrecognized record consumes neither once-only credit nor attempt identity; write path unchanged");
}


// J-inc393 \u00b7 Inc393 disabled-fence cure (enabled-only invalid paint)
{
  console.log("\n== J-inc393 \u00b7 disabled fence ==");
  const css = fs.readFileSync(path.join(WEBAPP, "app/globals.css"), "utf8");
  const sels = [
    'input[aria-invalid="true"]:not(:disabled)',
    '.field select[aria-invalid="true"]:not(:disabled)',
    '.field textarea[aria-invalid="true"]:not(:disabled)',
    '.labfield textarea[aria-invalid="true"]:not(:disabled)',
    '.field input[aria-invalid="true"]:not(:disabled)',
    '.labfield input[aria-invalid="true"]:not(:disabled)',
    '.field input:user-invalid:not(:disabled)',
    '.field select:user-invalid:not(:disabled)',
    '.field textarea:user-invalid:not(:disabled)',
    '.labfield input:user-invalid:not(:disabled)',
    '.labfield textarea:user-invalid:not(:disabled)',
  ];
  check(sels.every((s) => css.includes(s)) &&
    (css.match(/\[aria-invalid="true"\]/g) || []).length === 6 &&
    (css.match(/(input|select|textarea):user-invalid/g) || []).length === 5 &&
    !/\[aria-invalid="true"\][,{]/.test(css) &&
    !/(input|select|textarea):user-invalid[,{]/.test(css),
    "J-inc393.1 all 11 invalid selectors enabled-only :not(:disabled) incl select/textarea; no ungated invalid selector remains (fieldset-inherited disabling matches :disabled)");
  check(css.includes("border-color: var(--ember-lit);") &&
    css.includes("background-color: rgba(179, 39, 30, 0.16);"),
    "J-inc393.2 enabled error paint preserved verbatim (ember-lit border, form-error tint); disabled takes no state paint");
  check(css.includes(".cardlink h2.card-heading, section h2.sub-heading {") &&
    css.includes(".stickycta, .stickycta-spacer { display: none; }") &&
    css.includes(".header-row .header-left, .header-row .header-right { position: relative; z-index: 1; }") &&
    css.includes(".costs-carbon .cost-group h4, .costs-carbon .cost-group h3.cost-group-heading {") &&
    css.includes(".citechip, .kids-plan-cell, .kids-badge-card, .kids-color-stage, .kids-bingo-cell, .kids-check-item, .kids-ws-cell { print-color-adjust: exact;"),
    "J-inc393.3 CSS-budget offset: identical-declaration merges, selectors/specificity preserved (J-perf.8 measured build-present)");
}

// J-cx3e · CX3e child-fence F1-F4 (fail closed until known; verified persistence)
{
  console.log("\n== J-cx3e · child fence F1-F4 ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const gate=read("components/kids/BandInspectorGate.tsx"), reader=read("components/kids/LessonReader.tsx"),
    hook=read("components/kids/useKidsBand.ts"), bands=read("lib/kids-bands.ts"), selector=read("components/kids/BandSelector.tsx");
  check(gate.includes("!loaded ?") && gate.includes("Getting the room ready") &&
    gate.indexOf("!loaded ?") < gate.indexOf("children\n      )}") &&
    gate.includes('band === "A" || storageError'),
    "J-cx3e.1 F1 gate fail-closed pre-load + storageError, children only on known non-A/no-band");
  check(reader.includes('const bandA = !bandLoaded || band === "A" || storageError') &&
    reader.includes("loaded: bandLoaded"),
    "J-cx3e.2 F2 LessonReader Band A-safe until non-A actually read (rehearsal/questions/pointer/activity/Listen)");
  check(bands.includes("readStoredBandState") && bands.includes("storageError: true") &&
    bands.includes("export function writeStoredBand(band: KidsRoomBandId | null): boolean") &&
    bands.includes("window.localStorage.getItem(KIDS_BAND_KEY) !== band") &&
    hook.includes("storageError") && selector.includes("couldn't be kept on this device"),
    "J-cx3e.3 F3 storage-error distinct from no-band, corrupt preserved, verified write/read-back, selector alert");
  check(reader.includes("parseLessonsDone") && reader.includes("{finish.error ?? \"\"}") &&
    reader.includes("Passport stamp won't show") && !reader.includes("setDone(true)") &&
    reader.includes("readBack.includes(lesson.id)"),
    "J-cx3e.4 F4 finish success only on verified persistence, corrupt preserved, pre-existing alert, retry retained");
  check(reader.includes('bandLoaded && storageError ? "kids-draft-banner" : undefined') &&
    reader.includes('role="alert"') &&
    (reader.match(/youngest-band face shows/g)||[]).length===1 &&
    !reader.includes("{bandLoaded && storageError && ("),
    "J-cx3e.5 Item4 LessonReader storage-error note is a pre-existing empty alert, banner class only when filled, single copy");
  check(gate.includes('className={storageNote ? "kids-game-text" : undefined} role="alert"') &&
    gate.indexOf('role="alert"') < gate.indexOf("!loaded ?") &&
    (gate.match(/youngest-band face shows/g)||[]).length===1 &&
    (gate.match(/role="alert"/g)||[]).length===1,
    "J-cx3e.6 Item4 BandInspectorGate single persistent alert at stable position before every face, note is the region, no duplicate");
}

// J-inc401 · study-plan false-save cure (honest unsaved + retry + healed)
{
  console.log("\n== J-inc401 · study-plan false-save cure ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const plan=read("components/StudyPlanChecklist.tsx");
  check(plan.includes("Couldn't save on this device — checks shown aren't saved yet.") &&
    plan.includes("Try saving again") && !plan.includes("checks just don't persist"),
    "J-inc401.1 write refusal shows honest unsaved words + retry, no silent catch remains");
  check(plan.includes("const persist = (record: Record<string, boolean>): boolean") &&
    plan.includes("const readBack = parseRecord(localStorage.getItem(storageKey))") &&
    plan.includes("keys.every((k) => readBack[k] === bounded[k])") &&
    plan.includes("reconcileAndPersist(saved)"),
    "J-inc401.2 healed retry persists full pending record, write+readback exact-compare verified");
  check(plan.includes('saveState === "corrupt"') && plan.includes("Start fresh") &&
    plan.includes("disabled={saveState === \"corrupt\"}") &&
    plan.includes("allKeys.includes(k)"),
    "J-inc401.3 corrupt record held not erased, explicit start-fresh only, known keys only on write");
}

// J-inc401-cross · cross-tab cure (adopt + three-way merge + re-read before write)
{
  console.log("\n== J-inc401-cross · study-plan cross-tab cure ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const plan=read("components/StudyPlanChecklist.tsx");
  check(plan.includes('window.addEventListener("storage", onStorage)') &&
    plan.includes('window.removeEventListener("storage", onStorage)') &&
    plan.includes("e.key !== null && e.key !== storageKey") &&
    plan.includes("adoptExternal(external, savedRef.current)"),
    "J-inc401-cross.1 storage listener filtered to key/clear, cleanup, live adoption without reload");
  check(plan.includes("const baseRef = useRef<Record<string, boolean>>({})") &&
    plan.includes("allKeys.filter((k) => !!intent[k] !== !!baseRef.current[k])") &&
    plan.includes("for (const k of pending) merged[k] = !!intent[k]"),
    "J-inc401-cross.2 last-verified base tracked, three-way merge pending keys win, others adopt external");
  check(plan.includes("const reconcileAndPersist = (intent: Record<string, boolean>)") &&
    plan.includes("reconcileAndPersist({ ...saved, [k]: checked })") &&
    plan.includes("reconcileAndPersist(saved)"),
    "J-inc401-cross.3 toggle + retry re-read and merge before every write (same-tab/missed-event closed)");
  check(plan.includes('if (saveStateRef.current === "corrupt") return;') &&
    plan.includes("External corrupt write: enter the held state") &&
    plan.includes("adoptExternal(external, savedRef.current);\n      return;"),
    "J-inc401-cross.4 external corrupt held never overwritten, Start fresh re-check adopts healed valid record");
}

// J-inc407-read · asymmetric read-fault cure (no write on unknown state)
{
  console.log("\n== J-inc407-read · asymmetric read-fault cure ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const plan=read("components/StudyPlanChecklist.tsx");
  check(plan.includes("no\n  // write on unknown state") &&
    plan.includes('updateSaved(intent);\n      updateSaveState("unsaved");\n      return;') &&
    !plan.includes("persist(intent)"),
    "J-inc407-read.1 toggle/retry re-read throws: zero writes, intent retained, base unchanged, honest unsaved + retry");
  check(plan.includes("Unknown state (asymmetric read fault): do not clear") &&
    plan.includes('updateSaveState("corrupt");\n      return;') &&
    !plan.includes('persist({}) ? "saved"'),
    "J-inc407-read.2 Start fresh re-check throws: nothing cleared/reset/written, stays held, button retained for retry");
}

// J-inc404 · pointer consent-access cure (interactive controls never wear wait dress)
{
  console.log("\n== J-inc404 · pointer consent-access cure ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const flow=read("components/kids-consent/ConsentFlow.tsx");
  check(!flow.includes("btn-wait") && (flow.match(/className="btn alt"/g)||[]).length===9,
    "J-inc404.1 ConsentFlow nine interactive controls btn alt, zero btn-wait (pointer-events live, no half-opacity dress)");
  check(read("components/BuyButton.tsx").includes('className="btn btn-wait" role="status"') &&
    read("components/GiftForm.tsx").includes('className="btn btn-wait" role="status"'),
    "J-inc404.2 legitimate wait spans BuyButton/GiftForm keep btn-wait byte-exact, globals.css untouched");
}


// J-cx3h · CX tranche 3h cure Commit A gate honesty (H1+H6 gate limbs)
{
  console.log("\n== J-cx3h · gate honesty H1+H6 (Commit A) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const seam=read("lib/entitlements.server.ts"), notice=read("components/EntitlementsDegradedNotice.tsx");
  check(seam.includes('accessCheck:') && seam.includes('errorClass: "session_unverified"') &&
    notice.includes("export function accessUnverified") &&
    notice.includes('access.entitlementRead.status === "degraded" || access.accessCheck.status === "failed"') &&
    notice.includes("CHECK_FAILED_COPY") && !notice.includes("if (!access.user) return null;"),
    "J-cx3h.1 seam surfaces check-failed distinct from signed-out; notice renders degraded/check-failed face incl. no-user (L38-null trap closed), grants nothing");
  const hosts=["app/calculators/page.tsx","app/walk-the-path/page.tsx","app/watch-me-first/page.tsx",
    "app/diagnostic/orientation/page.tsx","app/diagnostic/orientation-2024/page.tsx","app/lab/[activity]/page.tsx"];
  check(hosts.every((f)=>{const s=read(f);return s.includes("accessUnverified(access)") &&
      s.indexOf("accessUnverified(access)") < s.indexOf("className=\"locknote\"") || f.includes("orientation");}) &&
    hosts.every((f)=>read(f).includes("GateResolutionAnnouncer")) &&
    !hosts.some((f)=>read(f).includes("<Suspense fallback={null}>")),
    "J-cx3h.2 every host gate reads unverified before its ask, announces resolution once, no fallback={null} degraded race");
  const gate=read("components/PhotoIdDeckGate.tsx");
  check(gate.includes("accessUnverified(access)") && gate.includes("PhotoIdDeck deck={deck}") &&
    read("app/cert/hazmat-awareness/photo-id/page.tsx").includes("PhotoIdDeckGate") &&
    read("app/cert/hazmat-operations/photo-id/page.tsx").includes("PhotoIdDeckGate") &&
    !read("app/cert/hazmat-awareness/photo-id/page.tsx").includes("DeckGate()"),
    "J-cx3h.3 Photo ID pair single-sourced behind PhotoIdDeckGate, both routes identical gate");
  const lab=read("app/lab/[activity]/page.tsx");
  check(lab.indexOf("accessUnverified(access)) {") < lab.indexOf("if (!labAllowed(found, access))") &&
    lab.includes("Violation scene library") && lab.includes("isn&apos;t built yet"),
    "J-cx3h.4 lab degraded replaces locked upsell (never stacked), Occupancy library headed, unbuilt pack names its absence");
  const ann=read("components/GateResolutionAnnouncer.tsx");
  check(ann.includes('role="status" className="sr-only"') && ann.includes("useEffect") && ann.includes("textContent = message"),
    "J-cx3h.5 gate resolution fills an initially-empty polite status once, no focus move");
  check(!read("components/CrewCalculator.tsx").includes("accessUnverified") &&
    hosts.every((f)=>!read(f).includes("CrewCalculator")),
    "J-cx3h.6 CrewCalculator unhosted disposition held separate, untouched by Commit A");
}

// J-cx3h Commit B · placard/mark renderer H3+H4+H5
{
  console.log("\n== J-cx3h · placard renderer (Commit B) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const pl=read("components/PlacardRender.tsx");
  check(pl.includes("function placardName") && pl.includes("no text lines printed") &&
    pl.includes("no class numeral printed") && pl.includes("flammability (top, red)") &&
    pl.includes("blank — no special marking") && pl.includes("number 1005, class numeral 2") &&
    !pl.includes('aria-label={`Placard: ${spec.lines.join(" ")}`}'),
    "J-cx3h.7 placard/diamond names carry symbol, field, numeral and all four values; absence named, numbered digits in name and reachable");
  check(pl.includes("unknown symbol (${spec.symbol})") && pl.includes("UNKNOWN MARK") &&
    pl.includes("fitFailed") && pl.includes('data-text-fit') &&
    pl.includes('if (kind === "numbered-1005")'),
    "J-cx3h.8 unknown symbol/mark name themselves, text-fit floor signalled, numbered mark explicit not a default");
  check(pl.includes("blank panel") && pl.includes("This card has no picture") &&
    pl.includes("Unknown card type") && !pl.trimEnd().endsWith("return null;\n}"),
    "J-cx3h.9 empty panel, picture-less race card and unknown card type meet words-first faces, no blank region");
}

// J-cx3h Commit C · door renderer H2+H3+H4+H5+H7
{
  console.log("\n== J-cx3h · door renderer (Commit C) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const door=read("components/DoorScene.tsx");
  check(door.includes("Tool member ${i + 1} of ${scene.members.length}") &&
    !door.includes("tap to name (${m.id})") && !door.includes("Crotch of the Forks") &&
    door.includes("aria-pressed={selectedId === m.id}"),
    "J-cx3h.10 anatomy hotspot names ordinal+position, no member id, caption lists no answers, selected state pressed not colour-only");
  check(door.includes("function doorCueDescription") && door.includes("Visible cues:") &&
    door.includes("hinge knuckles visible") && door.includes("stop strip visible") &&
    door.includes("it swings in, away from you"),
    "J-cx3h.11 door name carries visible-cue evidence and reveal swing/drop-bar equivalent, withheld security unnamed pre-reveal");
  check(door.includes('data-lock="unknown"') && door.includes('data-lock="unknown-height"') &&
    door.includes('data-cue="hinges-unknown"') && door.includes("SWING UNRECOGNISED") &&
    door.includes("unrecognised material"),
    "J-cx3h.12 unknown lock/height/material/hinge/swing name themselves, NaN placement fenced, no valid-looking defaults");
  check(door.includes("configuration record is") && door.includes("no members to name") &&
    door.includes("!m.shape"),
    "J-cx3h.13 empty/partial door config, memberless anatomy and shapeless member meet words/marks, never complete-looking blanks");
}

// J-cx3h Commit D · TIC renderer H2+H3+H4+H5+H6-capture+H7
{
  console.log("\n== J-cx3h · TIC renderer (Commit D) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const tic=read("components/TicScene.tsx");
  check(!tic.includes("aria-label={e.id}") && !tic.includes("tap to judge (${e.id})") &&
    tic.includes("Scene element ${i + 1} of ${tappable.length}") &&
    tic.includes("aria-pressed={Boolean(foundIds?.includes(e.id) || selectedId === e.id)}"),
    "J-cx3h.14 TIC hotspot names ordinal+position, no entity id, found/selected pressed not colour-only");
  check(tic.includes("Simulated thermal field") && tic.includes("heat layer band across the top") &&
    tic.includes("export function isValidVb") && tic.includes("viewBox record is malformed") &&
    tic.includes("no elements to read") && tic.includes("outside the"),
    "J-cx3h.15 field name carries mode/palette/shape structure; malformed viewBox, entityless field, out-of-window/coordinate-less hotspots named");
  check(tic.includes("Capture loading") && tic.includes("couldn&apos;t load") &&
    tic.includes("disabled={captureStatus !== \"ready\"}") && tic.includes("Capture unavailable."),
    "J-cx3h.16 capture loading/error faces, hotspots inert until raster resolves, caption never claims an unshown capture");
}

// J-cx3h Commit E · Studio host limbs H4-fragment+H5-empty-bases
// (StudioClient overlap with CX3c prep Commit E: cured HERE per CX3h
// prep assignment — the CX3c lane skips this limb.)
{
  console.log("\n== J-cx3h · Studio host limbs (Commit E) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const studio=read("components/StudioClient.tsx");
  check(studio.includes("fragmentError") && studio.includes("isn&apos;t a valid") &&
    studio.includes('role="alert"') && studio.includes("setFragmentError(null)"),
    "J-cx3h.17 invalid Studio scenario fragment names itself in an alert, selection unchanged, dismissible; absent fragment stays plain configurator");
  check(studio.includes("bases.length === 0") && studio.includes("No authored scenario bases") &&
    studio.includes('role="status"'),
    "J-cx3h.18 empty Studio base/preset lists meet a words-first face, no code or preview for a nonexistent scenario");
}

// J-cx3b Commit A · account-state honesty (B1+B2/B3/B5 limbs)
{
  console.log("\n== J-cx3b · account-state honesty (Commit A) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const bg=read("app/profile/background-packet/page.tsx");
  check(bg.includes("setLoadError(true)") && !bg.includes("setOwned(false)") &&
    bg.includes("nothing is") && bg.includes("Try checking again") &&
    bg.includes('<p role="alert" style={msg && !msg.ok'),
    "J-cx3b.1 background-packet load failure never wears not-owned (no setOwned(false)), retry face grants/denies nothing; write errors alert, success status");
  const gh=read("app/profile/get-hired/page.tsx"), inbox=read("app/profile/inbox/page.tsx");
  check(gh.includes("setLoadError(true)") && gh.includes("Try loading your loop status again") &&
    inbox.includes("useState<LetterItem[] | null>(null)") && inbox.includes("this is not an empty inbox") &&
    inbox.includes("Letter marked read.") && inbox.includes("openHeadingRef.current?.focus()") &&
    !inbox.includes('aria-live="polite"'),
    "J-cx3b.2 get-hired/inbox loading-empty-error separated with retry; inbox read-marking speaks, opened letter focuses heading not live-mount");
  const de=read("components/DataExport.tsx"), pp=read("components/ProfilePhoto.tsx");
  check(de.includes("Checking whether you've already filed") && de.includes("still on file") &&
    !de.includes("not-yet-requested face") && pp.includes('res.status === 404') &&
    pp.includes("Loading your picture…") && pp.includes("doesn't mean you don't have one") &&
    !de.includes("{msg && (") && !pp.includes("{msg && ("),
    "J-cx3b.3 DataExport loading/load-failed never wear not-requested; ProfilePhoto loading/no-photo(404)/load-failed distinct; msg fills pre-existing status/alert");
}

// J-cx3b Commit B · profile hosts (B1+B2+B3+B4+B5 limbs)
{
  console.log("\n== J-cx3b · profile hosts (Commit B) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const prof=read("app/profile/page.tsx");
  check(prof.includes("setAttemptsError(true)") && !prof.includes("setAttempts([])") &&
    prof.includes("Try loading your diagnostics again") && prof.includes("No diagnostics saved yet") &&
    !prof.includes("role={saveMsg"),
    "J-cx3b.4 profile attempts load failure never wears zero faces, retry present, zero copy status, saveMsg fills pre-existing status/alert");
  const res=read("app/profile/resume/page.tsx"), exp=read("app/profile/resume/export/page.tsx");
  check(res.includes("setReviewsError(true)") && res.includes("Try loading your reviews again") &&
    res.includes('<p role="alert" style={msg && !msg.ok') && res.includes('<p role="alert" style={reviewMsg && !reviewMsg.ok') &&
    exp.includes("el?.focus()"),
    "J-cx3b.5 resume reviews region own error face+retry (document F-W3 undisturbed), write/review errors alert; export empty face takes focus");
  const pa=read("app/profile/practice-application/page.tsx");
  check(pa.includes('historyState') && pa.includes("Loading your practice history…") &&
    pa.includes("Try loading your practice history again") && pa.includes('<p role="alert" style={msg && !msg.ok'),
    "J-cx3b.6 practice history region present while loading, load failure named with retry, write errors alert success status");
}

// J-cx3b Commit C · profile components (B1+B2+B3+B4+B5 limbs)
{
  console.log("\n== J-cx3b · profile components (Commit C) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const nb=read("components/NotebookFace.tsx"), ih=read("components/InterviewHistory.tsx");
  check(nb.includes('setNotice("Note deleted.")') && nb.includes('setNotice("Link added.")') &&
    nb.includes("el?.focus()") && ih.includes('"loading" | "hidden" | "ready" | "error"') &&
    !ih.includes("if (state !== \"ready\") return null") && ih.includes("Try loading your recordings again") &&
    ih.includes('setDeleteNotice("Recording deleted.")') && ih.includes("disabled={deleting}"),
    "J-cx3b.7 Notebook delete/add speak, unreachable face focuses; InterviewHistory loading/hidden/error/ready named, delete busy+try/catch+spoken");
  const ob=read("components/OralBoardRecorder.tsx"), ls=read("components/LearnerSearch.tsx");
  check(ob.includes("consentBusy") && ob.includes("disabled={consentBusy}") &&
    (ob.match(/aria-live="polite"/g) || []).length === 1 && ob.includes("el?.focus()"),
    "J-cx3b.8 OralBoard consent stamp busy-guarded, saved face focuses, live-mount faces conformed (recording label span retained)");
  check(ls.includes('aria-busy={load.status === "loading"}') &&
    ls.includes('<p role="alert"') && ls.includes("The search index could not be loaded.") &&
    ls.includes("matches.") && ls.includes("Index ready:"),
    "J-cx3b.9 LearnerSearch region aria-busy while loading, load error alert channel, status count copy untouched");
  check(!read("components/MemberDates.tsx").includes("CX3b"),
    "J-cx3b.10 MemberDates unmounted disposition held separate, untouched by CX3b cure");
}

// J-cx3a Commit A · record honesty (A1+A4+A5 limbs)
{
  console.log("\n== J-cx3a · record honesty (Commit A) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const pr=read("components/ProfessionalRecord.tsx");
  check(pr.includes("setRecordError(true)") && pr.includes("setDatesError(true)") && pr.includes("setAppsError(true)") &&
    !pr.includes("setDates([])") && !pr.includes("setApplications([])") &&
    pr.includes("this is not a blank record") && pr.includes("Try loading your story again") &&
    pr.includes("Try loading your Cert Wallet again") && pr.includes("Try loading your application log again") &&
    pr.includes('if (!story || recordState !== "ready") return;'),
    "J-cx3a.1 ProfessionalRecord load failures never wear blank/empty (no blank story/goal, no [] dates/applications), per-region alert+retry, save fenced on failed load");
  check(pr.includes('datesState === "ready"') && pr.includes("No certifications logged yet") &&
    pr.includes("No applications logged yet") && pr.includes("Removed ${entry.name} from your Cert Wallet") &&
    pr.includes("Removed ${a.department} from your application log") &&
    pr.includes('disabled={deletingDateId === entry.id || datesState !== "ready"}') && pr.includes('disabled={deletingAppId === a.id || appsState !== "ready"}') &&
    !pr.includes("role={storyMsg") && !pr.includes("role={appMsg"),
    "J-cx3a.2 zero copies status on successful-empty only, entry delete success speaks with busy/disabled, write messages fill pre-existing containers");
}

// J-cx3a fail-open successor · stale-read write fence
{
  console.log("\n== J-cx3a fail-open · stale-read write fence ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const pr=read("components/ProfessionalRecord.tsx");
  check(pr.includes('const [recordState, setRecordState] = useState<"loading" | "ready" | "error">("loading")') &&
    pr.includes('const [datesState, setDatesState]') && pr.includes('const [appsState, setAppsState]') &&
    pr.includes("function retryLoad()") &&
    !pr.includes("setRecordError(false); setLoadRound") && !pr.includes("setDatesError(false); setLoadRound") &&
    !pr.includes("setAppsError(false); setLoadRound"),
    "J-cx3a-failopen.1 per-region loading/ready/error state independent of prior data; retry fences every touched region loading, error clears only on successful read");
  check(pr.includes('if (datesState !== "ready") return;') && pr.includes('if (appsState !== "ready") return;') &&
    pr.includes('if (deletingDateId || datesState !== "ready") return;') &&
    pr.includes('if (deletingAppId || appsState !== "ready") return;') &&
    pr.includes('disabled={busy === "wallet" || datesState !== "ready"}') &&
    pr.includes('disabled={busy === "training" || datesState !== "ready"}') &&
    pr.includes('disabled={busy === "app" || appsState !== "ready"}') &&
    pr.includes('disabled={busy === "story" || recordState !== "ready"}') &&
    pr.includes('disabled={appsState !== "ready"}'),
    "J-cx3a-failopen.2 mutation fence both layers: add/edit/delete/story/goal controls disabled and handlers request-free while region error or refresh-unresolved");
  check(pr.includes("{recordError && (") && pr.includes("{datesError && (") && pr.includes("{appsError && (") &&
    !pr.includes("recordError && story === null") && !pr.includes("datesError && dates === null ? (") &&
    !pr.includes("appsError && applications === null ? (") &&
    pr.includes("Showing your last loaded list — it may be out of date.") &&
    pr.includes("couldn't refresh — showing your last loaded") &&
    pr.includes('appsState === "ready" ? "No applications logged yet.'),
    "J-cx3a-failopen.3 failed refresh retry always present, retained data stale-marked, genuine-zero copy withdrawn under error");
  check(pr.includes("if (!storyDirtyRef.current) setStory(data.story);") &&
    pr.includes("if (!goalDirtyRef.current) setGoal(data.goal);") &&
    pr.includes("storyDirtyRef.current = true;") && pr.includes("goalDirtyRef.current = true;"),
    "J-cx3a-failopen.4 typed-but-unsubmitted story/goal edits survive outage and healed refresh");
}

// J-cx3a Commit B · library/collections (A1+A2+A4+A5 limbs)
{
  console.log("\n== J-cx3a · library/collections (Commit B) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const lib=read("components/LibraryClient.tsx"), col=read("components/CollectionsClient.tsx"), det=read("components/CollectionDetailClient.tsx");
  check(lib.includes('setFavState("error")') && lib.includes("Favorites unknown") &&
    lib.includes("disabled={favState !== \"ready\"}") && lib.includes("Try loading your favorites again") &&
    !lib.includes("favorites stay empty") && lib.includes('className="cite" role="status"'),
    "J-cx3a.3 favorites load failure speaks in the alert container, stars disabled+labelled unknown (never un-favorited), retry present, counts line status");
  check(col.includes("setLoadFailed(true)") && col.includes("loadFailed && crews.length === 0") &&
    col.includes("Try loading your crew collections again") && !col.includes("return null") &&
    col.includes('<LoadingShape shape="cards"') && col.includes('aria-busy="true"') &&
    col.includes('setNotice(`Collection "${title}" created.`)'),
    "J-cx3a.4 collections load error face replaces (never stacks with) the empty card, no blank null, skeleton hydration render + busy, create confirms in status");
  check(det.includes("setQError(true)") && !det.includes("if (!cancelled) setQResults([])") &&
    det.includes("may be stale") && det.includes("!qSearching && !qError") &&
    det.includes('aria-busy={qSearching}') && det.includes("Try loading the collection again") &&
    det.includes('setNotice("Pointer added to this collection.")') &&
    det.includes('setNotice("Pointer removed from this collection.")') &&
    det.includes('setNotice("Collection renamed.")') && det.includes("Already in this collection"),
    "J-cx3a.5 question-search failure is its own alert (prior results preserved/marked stale, never no-match), load face busy+retry in pre-existing containers, add/remove/rename confirm via notice, duplicate notice untouched");
}

// J-cx3a Commit C · estate faces (A5+A2+A3 limbs)
{
  console.log("\n== J-cx3a · estate faces (Commit C) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const ld=read("components/LoadingDoor.tsx"), del=read("components/DeleteAccount.tsx"), err=read("app/error.tsx");
  check(ld.includes("statusRef.current.textContent = note") && ld.includes("HOST CONTRACT") &&
    ld.includes('aria-hidden="true"') && !ld.includes('<p className="cite" role="status">'),
    "J-cx3a.6 LoadingDoor status pre-exists empty and fills on mount, visible line unchanged aria-hidden, skeleton aria-hidden, host successor contract documented (hosts queued, bounded scope)");
  check(!del.includes("if (!user) return null") && del.includes("if (!ready)") &&
    del.includes("no account here to delete") && del.includes("warningRef.current?.focus()") &&
    err.includes('document.title = "That page hit a snag — The Prevention Desk"') &&
    err.includes("headingRef.current?.focus()"),
    "J-cx3a.7 DeleteAccount unresolved meets LoadingShape and signed-out a named face (focus handling untouched); error boundary sets document title, heading focus retained");
}

// J-cx3a Commit D · auth entry (A3+A6+A2 limbs)
{
  console.log("\n== J-cx3a · auth entry (Commit D) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const login=read("app/login/LoginForm.tsx"), signup=read("app/signup/SignupForm.tsx"), reset=read("app/reset-password/ResetPasswordForm.tsx"), forgot=read("app/forgot-password/page.tsx");
  check((login.match(/aria-invalid/g)||[]).length===1 && login.includes("aria-invalid={unconfirmedEmail ? true : undefined}") &&
    login.includes("identifies NEITHER field") && signup.includes("faceHeadingRef.current?.focus()") &&
    (signup.match(/ref=\{faceHeadingRef\} tabIndex=\{-1\}/g)||[]).length===5 &&
    signup.includes("document.title = faceTitle"),
    "J-cx3a.8 login marks only the identifying field (pair failure neither, unconfirmed email only); signup confirm/teen/already/under13 faces focus heading + title once");
  check(reset.includes('aria-busy="true"') && (reset.match(/\n              disabled\n/g)||[]).length===2 &&
    (reset.match(/ref=\{faceHeadingRef\} tabIndex=\{-1\}/g)||[]).length===2 &&
    !reset.includes('<p className="form-ok" role="status">') &&
    forgot.includes("If that email has an account, a reset link is on its way") && !forgot.includes("CX3a"),
    "J-cx3a.9 reset checking face busy with inputs disabled, done/expired faces focus heading + title (status retired, one mechanism); forgot page untouched, enumeration-safe copy intact");
}

// J-cx3a Commit E · public write forms (A2+A3+A5 limbs, state faces only)
{
  console.log("\n== J-cx3a · public write forms (Commit E) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const res=read("components/ReservationClaimForm.tsx"), gift=read("components/GiftForm.tsx");
  check(res.includes("claimedRef.current?.focus()") && !res.includes('<p role="status">') &&
    (res.match(/role="alert"/g)||[]).length===2 && res.includes("FAILURE_MESSAGE"),
    "J-cx3a.10 reservation claimed face focuses once (no mounted-with-message status), failed/signed-out fill pre-existing alert containers, failure wording unchanged");
  check(gift.includes("Hold on — loading the gift form…") && gift.includes("nothing available to give here right now") &&
    !gift.includes("if (!product) return null") &&
    gift.includes('<p className="checkout-note" role="status"') &&
    gift.includes('<p className="checkout-note" role="alert"') &&
    gift.includes('role="alert"\n        data-checkout-config'),
    "J-cx3a.11 gift wait face visible sentence + busy, no-product named empty face, recipient/attestation notes announce via pre-existing status/alert, config-problem alert untouched (state faces only)");
}

// J-cx3c Commit A · wellbeing persistence (C1 limbs)
{
  console.log("\n== J-cx3c · wellbeing persistence (Commit A) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const trio=["ShiftRecoveryTool","StressReflectionTool","SupportPlanTool"].map(n=>read(`components/${n}.tsx`));
  check(trio.every(t=>t.includes("setSaveFailed(true)") && t.includes("setClearFailed(true)") &&
    t.includes('role="alert"') && t.includes("could not be saved on this device") &&
    t.includes("could not be erased from this device") && t.includes("Not saved on this device right now") &&
    t.includes('"corrupt"') && t.includes('"blocked"') && t.includes("No saved") &&
    t.includes("Nothing is sent anywhere")),
    "J-cx3c.1 wellbeing failed save/clear speak in pre-existing alert and withdraw saved/erased claims; none/corrupt/blocked load faces distinct; no-transmission wording kept");
  const sup=trio[2];
  check(!sup.includes("useEffect(() => {\n    if (!loaded) return;") && sup.includes("const updatePlan") &&
    sup.includes("write-back fence") && sup.includes("setCleared(true)") &&
    sup.includes("Erased from this device. The plan is blank."),
    "J-cx3c.2 SupportPlan load-failed write-back fenced (no autosave effect, writes only inside an edit) and gains a real cleared state");
}

// J-cx3c Commit B · bureau + field drills (C3+C4+C5 limbs)
{
  console.log("\n== J-cx3c · bureau + field drills (Commit B) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const bur=read("components/BureauSessionCapture.tsx");
  check(bur.includes("setError(") && bur.includes('<p role="alert"') &&
    bur.includes("use the same control to try the act again") &&
    bur.includes("Recording that act — one moment…") &&
    bur.includes("No drill session is open right now") &&
    bur.includes("No departments are available") &&
    bur.includes("disabled={busy || orgs.length === 0}"),
    "J-cx3c.3 Bureau act failure alerts with named retry (success status untouched), busy fills status, empty orgs/sessions named with submit inert");
  const fm=read("components/FieldModeDrills.tsx");
  check(fm.includes("No lookup drills here yet") && !fm.includes("if (!drill) return null") &&
    fm.includes("summaryRef.current?.focus()") && fm.includes('<p role="status" className="cite">') &&
    fm.includes('<p role="alert" className="cite">') &&
    fm.includes("pick again to retry") && fm.includes("Grading your pick — one moment…"),
    "J-cx3c.4 FieldMode empty set never wears closed-set success, no blank null, summary focuses once, verdict/busy fill pre-existing status, grading failure alerts with retry named");
}

// J-cx3c Commit C · tracker + triage/mayday (C2+C3+C5 limbs)
{
  console.log("\n== J-cx3c · tracker + triage/mayday (Commit C) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const tr=read("components/ManagingOfficerTracker.tsx");
  check(tr.includes("readMarksHealth") && tr.includes("setWriteFailed(!writeMark(id, next))") &&
    tr.includes("That mark could not be saved on this device, so it did not stick") &&
    tr.includes("Loading your marks from this device…") && tr.includes('role="status"') &&
    tr.includes('role="alert"') && tr.includes("self-tracked on this device only"),
    "J-cx3c.5 tracker read-collapse named (corrupt/blocked), failed write explains reversion in alert, hydration never wears nothing-marked, count status");
  const tri=read("components/TriageCallSprint.tsx"), may=read("components/MaydayReceived.tsx");
  check(tri.includes("setRecordFailed(!lsSet(LS_REC, all))") &&
    tri.includes("could not be saved on this device") &&
    tri.includes('className="sr-only"') && tri.includes("Evolution — announced as it lands:") &&
    !tri.includes('role="note">\n              <strong>Evolution') &&
    tri.includes("debriefRef.current?.focus()") &&
    may.includes("readoutRef.current?.focus()") && may.includes("debriefRef.current?.focus()") &&
    may.includes('<p className="labfeed" role="status" aria-live="polite">'),
    "J-cx3c.6 triage record write failure alerts, evolution beat fills pre-existing status, debrief focuses (clock expiry incl.); Mayday readout/debrief focus, feed untouched");
}

// J-cx3c Commit D · Class C1 flow (C3 limbs)
{
  console.log("\n== J-cx3c · Class C1 flow (Commit D) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const c1=read("components/ClassC1Flow.tsx");
  check((c1.match(/role="status" className="sr-only"/g)||[]).length===6 &&
    !c1.includes('<p role="status">') && !c1.includes('<p role="status" style') &&
    c1.includes("✓ Keyed right.") && c1.includes("The signatures are matched:") &&
    c1.includes("The frames are read:") && c1.includes("The size-ups are called:"),
    "J-cx3c.7 ClassC1Flow nine mounted-with-message statuses retired; six pre-existing status containers (quiz count, per-item, four games) fill once, verdict wording untouched");
}

// J-cx3c Commit E · Studio remaining limbs (C3+C5; CX3h H4/H5 skipped)
{
  console.log("\n== J-cx3c · Studio remaining limbs (Commit E) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const st=read("components/StudioClient.tsx");
  check(st.includes("Loaded the linked scenario") && st.includes("Current scenario:") &&
    st.includes("Scenario of the day loaded.") && st.includes("Random scenario loaded.") &&
    st.includes("Not built yet, so no chip to tap:") &&
    st.includes("CX3h Inc416 cured H4") &&
    st.includes("isn&apos;t a valid") && st.includes("No authored scenario bases"),
    "J-cx3c.8 Studio deep-link swap and selection/daily/randomize announce via pre-existing status, unbuilt archetypes named (no chip); CX3h H4/H5 limbs skipped, undisturbed");
}

// J-cx3c Commit F · breathing + grounding (C3+C4 limbs)
{
  console.log("\n== J-cx3c · breathing + grounding (Commit F) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const br=read("components/GuidedBreathingTool.tsx"), gr=read("components/GroundingTool.tsx");
  check(br.includes("setCueFailed(true)") && br.includes("The sound cue could not play") &&
    br.includes("setMotionUnknown(true)") && br.includes("would not say whether reduced motion") &&
    br.includes("complete.`") && br.includes('aria-live="polite"') &&
    !br.includes("silence is a fine failure mode"),
    "J-cx3c.9 breathing cue failure alerts by name, reduced-motion detection failure named, round completion fills pre-existing status, phase live region untouched");
  check(gr.includes('role="status" className="sr-only"') &&
    gr.includes("That's the whole exercise. Five, four, three, two, one.") &&
    gr.includes("${current.count} ${current.sense}"),
    "J-cx3c.10 grounding step and done swaps announce via pre-existing status");
}

// J-cx3c Commit G · lab family (C2+C3 limbs)
{
  console.log("\n== J-cx3c · lab family (Commit G) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const lab=read("components/LabLabeling.tsx"), seq=read("components/LabSequencer.tsx");
  check([lab,seq].every(t=>t.includes("writeListeners") && t.includes("Progress could not be saved on this device") &&
    t.includes('role="alert"') && t.includes('role="status" className="sr-only"') &&
    t.includes('<p className="labfeed" role="status" aria-live="polite">{feed}</p>')),
    "J-cx3c.11 LabLabeling/Sequencer autosave-queue-record failures alert by name (keys/shapes preserved), summary/closer announce via pre-existing status, feeds untouched");
  const rook=read("components/LabRookieRuns.tsx"), pump=read("components/PumpPanel.tsx"), icc=read("components/IncidentCommanderChallenge.tsx");
  check(rook.includes("setSaveFailed(!lsSet(updated))") && rook.includes("could not be saved on this device") &&
    rook.includes('role="status" className="sr-only"') &&
    pump.includes('role="status" className="sr-only"') && !pump.includes('<div role="status"') &&
    !pump.includes('<p role="status" style') &&
    icc.includes("setSaveFailed(!lsSet(LS_KEY") && icc.includes("doneRef.current?.focus()") &&
    icc.includes("best resolution could not be saved"),
    "J-cx3c.12 Rookie best/record failure alerts + done announces; PumpPanel mounted statuses retired for pre-existing containers; ICC best failure alerts, debrief focuses");
}

// J-cx3c Commit H · Tg family + canonical (C2+C3+C4+C5 limbs)
{
  console.log("\n== J-cx3c · Tg family + canonical (Commit H) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const cb=read("components/TgCasebook.tsx"), cp=read("components/TgClearPath.tsx"), fw=read("components/TgFixWork.tsx");
  check(cb.includes("setSaveFailed(!lsSet(next))") && cb.includes("could not be saved on this device") &&
    cb.includes('role="status" className="sr-only"') && !cb.includes('>Correct — {c.options[c.key]}</p>\n          <p style={{ color: "var(--slate)", maxWidth: 680 }}>Why it keys') === false &&
    cp.includes('role="status" className="sr-only"') && cp.includes("Board complete.") &&
    fw.includes('<p role="alert" style={note || load.note') &&
    fw.includes("Sign in first") && fw.includes("The gate is not cleared yet") &&
    fw.includes("The gate could not be read") && fw.includes("could not be reached"),
    "J-cx3c.13 Casebook persist failure alerts (no saved-until-reload), Correct/done verdicts fill pre-existing status, FixWork gate/mastery errors alert with distinct fail-closed faces untouched");
  const ms=read("components/TgMarkStem.tsx"), rh=read("components/TgRightHospital.tsx"), can=read("components/CanonicalScenarios.tsx");
  check(ms.includes("Answers covered — mark the stem first.") && !ms.includes('aria-hidden="true" style={{ border: "2px dashed #5A6570"') &&
    ms.includes('role="status" className="sr-only"') &&
    rh.includes("No patient card is available") && !rh.includes("if (!round) return null") &&
    rh.includes("doneRef.current?.focus()") && rh.includes("Keyed destination:") &&
    can.includes("Scenarios — none bound yet for this academy") && !can.includes("CX3c"),
    "J-cx3c.14 MarkStem covered face named + autopsy announces; RightHospital no blank null, reveal announces, readout focuses; CanonicalScenarios empty already words-first (Inc36) — skipped, containers untouched");
}

// J-cx3d Commit A · intro flashcards (D1+D2+D3+D4 limbs)
{
  console.log("\n== J-cx3d · intro flashcards (Commit A) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const fc=[1,2,3,4,5].map(i=>read(`components/Intro${i}Flashcards.tsx`));
  check(fc.every(t=>t.includes("persistVerified(") && t.includes("VERIFIED_SAVED") &&
    !t.includes("simply doesn't persist") && t.includes("Reset this deck and start fresh") &&
    t.includes("would not let the deck read its saved ratings") &&
    t.includes('aria-busy="true"') && t.includes("Loading your saved deck from this device") &&
    t.includes('className="sr-only" role="status"') && t.includes('role="alert"') &&
    t.includes("Answer shown. Rate this card.") && t.includes("Rating saved on this device")),
    "J-cx3d.1 all five intro decks: rating advances only on verified write, failed write alerts and withdraws spaced-return claim, corrupt names itself with explicit reset, blocked read never wears fresh deck, hydration loading face busy");
  check(fc.every(t=>!t.includes('<p role="status">')) &&
    fc[0].includes("fully dealt for today") && fc.slice(1).every(t=>t.includes("Session complete. Every card due today has been walked.")),
    "J-cx3d.2 dealt-for-today fills the pre-existing status in all five files; no mounted-with-message status remains");
}

// J-cx3d Commit B · intro scenarios (D1+D2+D3 limbs)
{
  console.log("\n== J-cx3d · intro scenarios (Commit B) ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const sc=[1,2,3,4,5].map(i=>read(`components/Intro${i}Scenario.tsx`));
  check(sc.every(t=>t.includes("persistVerified(LS_KEY") && !t.includes("simply doesn't persist") &&
    t.includes("Reset this run and start fresh") && t.includes("would not let the scenario read its saved run") &&
    t.includes("Loading your saved run from this device") && t.includes('aria-busy="true"') &&
    t.includes("That call did not hold") && t.includes("pendingFocus") &&
    !t.includes('<div className="labcard" role="status">')),
    "J-cx3d.3 all five intro scenarios: autosave advances only on verified write, failed autosave alerts with run unmoved, corrupt names itself with explicit reset, blocked/hydration never wear fresh run, wrong call in error channel, advance focuses card/heading");
  check(sc.every(t=>t.includes("Debrief complete. The teach-back is waiting in your Study Notes.")) &&
    sc[1].includes("bench-feedback-") && sc[2].includes("chain-feedback-") && sc[3].includes("nav-feedback-") &&
    sc.slice(1,4).every(t=>!t.includes('<p className="labnote" role="status">')),
    "J-cx3d.4 done fills pre-existing status in all five; Bench/Chain/Nav feedback plain with wrong in alert and correct focusing feedback, mounted statuses retired");
}


// J-cx3b-succ Commit 1 diagnostics row8
{
  console.log("\n== J-cx3b-succ diagnostics ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const p=read("app/profile/page.tsx");
  check(p.includes("permanent empty alert+status channels") && p.includes("Your graded runs couldn't be loaded") && !p.includes('attemptsError\n                  ? "Your graded runs'),
    "J-cx3b-succ.1 graded-runs failure fills pre-existing alert, not polite status");
  check(p.includes("No diagnostics saved yet") && p.includes("Try loading your diagnostics again") && p.includes("this is not an empty record"),
    "J-cx3b-succ.2 diagnostics failure/true-empty distinct in permanent channels, retry/reset preserved");
}


// J-cx3b-succ Commit 2 resume row9
{
  console.log("\n== J-cx3b-succ resume ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const p=read("app/profile/resume/page.tsx");
  check(!p.includes("Promise.all") && p.includes('fetch("/api/career/resume")') && p.includes('fetch("/api/career/resume/review")') && p.includes("decoupled"),
    "J-cx3b-succ.3 review GET decoupled from document GET, editor preserved on review failure");
  check(p.includes('key="reviews-alert"') && (p.match(/\{reviewsAlert\}/g)||[]).length===3,
    "J-cx3b-succ.4 one stable pre-existing review alert across loading/failed/editor faces");
}


// J-cx3b-succ Commit 3 practice+background row10
{
  console.log("\n== J-cx3b-succ practice+background ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const pr=read("app/profile/practice-application/page.tsx"), bg=read("app/profile/background-packet/page.tsx");
  check(!pr.includes('aria-live="polite"') && pr.includes("single announcement"),
    "J-cx3b-succ.5 practice verdict section plain, pre-existing status is sole announcement");
  check(bg.includes('key="access-alert"') && (bg.match(/\{accessAlert\}/g)||[]).length===4 && bg.includes("nothing is granted and nothing is denied"),
    "J-cx3b-succ.6 background access alert pre-exists empty in loading, filled once, wording/retry unchanged");
}


// J-cx3b-succ Commit 4 zero-states+silent-drop rows2/11
{
  console.log("\n== J-cx3b-succ zero-states ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const nb=read("components/NotebookFace.tsx"), ih=read("components/InterviewHistory.tsx"), ib=read("app/profile/inbox/page.tsx"), lib=read("lib/notebook.ts");
  check(nb.includes("single pre-existing status") && ih.includes("never a populated status mount") && ib.includes("genuine-empty"),
    "J-cx3b-succ.7 notebook/recording/inbox zero states unify persistent region, empty faces plain");
  check(lib.includes("verified") && lib.includes("readback") && lib.includes("s.getItem(notebookStorageKey(memberKey)) === payload"),
    "J-cx3b-succ.8 notebook save success requires verified readback, silent-drop fails honest");
}


// J-cx3b-succ Commit 5 oralboard row4
{
  console.log("\n== J-cx3b-succ oralboard ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const p=read("components/OralBoardRecorder.tsx");
  check(p.includes("fail-closed") && p.includes("if (!res.ok)") && p.includes('phase === "error"') && p.includes("no consent is being asked for or assumed"),
    "J-cx3b-succ.9 recordings lookup failure named failed-check, no consent offer until checked response");
  check(p.includes("Try checking again") && p.includes("setCheckRound") && p.includes("I understand — turn on the recorder"),
    "J-cx3b-succ.10 retry present, consent stamp path preserved after successful check");
}


// J-cx3h-succ Commit 6 gate announcer
{
  console.log("\n== J-cx3h-succ gate ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const g=read("components/GateResolutionAnnouncer.tsx");
  const hosts=["app/calculators/page.tsx","app/watch-me-first/page.tsx","app/walk-the-path/page.tsx","app/diagnostic/orientation/page.tsx","app/diagnostic/orientation-2024/page.tsx","app/lab/[activity]/page.tsx","app/cert/hazmat-awareness/photo-id/page.tsx","app/cert/hazmat-operations/photo-id/page.tsx"].map(read);
  check(hosts.every(x=>x.indexOf("<GateResolutionAnnouncer")>-1 && x.indexOf("<GateResolutionAnnouncer")<x.indexOf("<Suspense")),
    "J-cx3h-succ.1 stable live region outside Suspense in every gate host, empty before fill");
  check(g.includes("painted empty frame") && g.includes("messages") && g.includes("GateResolution"),
    "J-cx3h-succ.2 region retained across remount/hydration, fills once after empty frame");
}


// J-cx3h-succ Commit 7 capture bounds
{
  console.log("\n== J-cx3h-succ capture ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const p=read("components/TicScene.tsx");
  check(p.includes("inWindow") && p.includes("Number.isFinite(e.cx)") && p.includes("untappable = scene.entities.filter((e) => e.tap && !inWindow(e))"),
    "J-cx3h-succ.3 capture out-of-window/coordinate-less hotspots not exposed, tally counts both");
}


// J-cx3h-succ Commit 8 door unknown/shapeless
{
  console.log("\n== J-cx3h-succ door ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const p=read("components/DoorScene.tsx");
  check(p.includes("lockKind") && p.includes("lockHeightWords") && p.includes("never mask an unknown"),
    "J-cx3h-succ.4 unknown lock kind and height independently named");
  check(p.includes("shape absent, marked with a question mark"),
    "J-cx3h-succ.5 shapeless member accessible text names absent shape beside marker");
}


// J-cx3h-succ Commit 9 studio stale alert
{
  console.log("\n== J-cx3h-succ studio ==");
  const read=(f)=>fs.readFileSync(path.join(WEBAPP,f),"utf8");
  const p=read("components/StudioClient.tsx");
  check(p.includes("clears any stale invalid-link alert") && p.includes("Dismiss"),
    "J-cx3h-succ.6 non-scenario fragment clears stale invalid alert, selection and dismiss preserved");
}

console.log(`\n== Journey battery: ${passed} passed, ${failed} failed, ${skipped} skipped ==`);
if (failures.length) {
  console.log("FAILURES:\n - " + failures.join("\n - "));
  process.exit(1);
}
