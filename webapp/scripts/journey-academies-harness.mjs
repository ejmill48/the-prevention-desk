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
      include: ["lib/canonical.ts", "lib/practice-state.ts"],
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
for (const f of ["canonical.js", "practice-state.js"]) {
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
  flashcardsFor,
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
      `J-${t}.4b practice: the full sample serves (5 questions + 3 checks) — no dialect is silently dropped`,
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
    const rawById = new Map(
      [...(rawBank.items.questions ?? []), ...(rawBank.items.checks ?? [])].map((e) => [e.registryId, e.item]),
    );
    const declaredKey = (item) => {
      if (typeof item.answer_index === "number") return item.answer_index;
      if (typeof item.correct_index === "number") return item.correct_index;
      const letter = (item.correct_answer ?? item.correct_key ?? "").toString().trim().toUpperCase();
      const opts = item.options ?? item.choices;
      if (Array.isArray(opts)) return "ABCD".indexOf(letter);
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

console.log(`\n== Journey battery: ${passed} passed, ${failed} failed ==`);
if (failures.length) {
  console.log("FAILURES:\n - " + failures.join("\n - "));
  process.exit(1);
}
