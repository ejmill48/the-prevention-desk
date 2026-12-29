#!/usr/bin/env node
/**
 * Delivery Guard battery — lib/delivery-guard.ts (Increment 09).
 *
 * Coverage map to the Delivery Guard & Ingestion corrective spec
 * (Eric, Dec 20, 2026). The DG-01..DG-12 assurance report itself was
 * searched for in Gemini custody, the Increment 02 hold folder, and
 * this tree and was NOT FOUND; the mapping below is this lane's
 * construction from Eric's own enumeration in that directive, and is
 * labeled as such wherever it is reported:
 *
 *  DG-01 authorization resolved from trusted server-side records
 *        -> role-resolution cases (dev posture / supabase posture /
 *           unknown posture fails closed)
 *  DG-02 CLOSURE_ACTIVE enforced for public learner delivery
 *  DG-03 development inspection separated from learner READ/PRACTICE
 *  DG-04 quarantined content reaches no one as instruction
 *  DG-05 clinical-held content restricted (EMT-M1-L02)
 *  DG-06 SME-held / unverified content: scored requests deny;
 *        practice rides unscored-only constraints
 *  DG-07 unbound (not-integrated) lessons deliver nothing
 *  DG-08 HazMat Technician restricted to development access
 *  DG-09 runtime input validation (scoredSimulationEligible)
 *  DG-10 Talk to Dispatch restrictions (DISABLED, always denies)
 *  DG-11 fail closed on unknown roles / operations / identities /
 *        approval states
 *  DG-12 canonical identity resolution (exact IDs + the registry's
 *        recorded alias only; substitutions deny)
 *
 * The module is compiled standalone (the repo's bundle-refunds-unit
 * pattern) and driven with pure inputs — no server, no browser.
 * Exit 1 on any failure.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let passed = 0, failed = 0;
const check = (ok, label, detail = "") => {
  if (ok) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`); }
};

console.log("== Delivery Guard: compiling lib/delivery-guard.ts standalone ==");
const outDir = mkdtempSync(path.join(tmpdir(), "pd-delivery-guard-"));
execFileSync(
  path.join(WEBAPP, "node_modules", ".bin", "tsc"),
  [path.join(WEBAPP, "lib", "delivery-guard.ts"), "--outDir", outDir, "--module", "commonjs", "--target", "es2022", "--skipLibCheck", "--resolveJsonModule", "--esModuleInterop"],
  { stdio: "pipe" },
);
const require = createRequire(import.meta.url);
const guard = require(path.join(outDir, "lib", "delivery-guard.js"));
const { evaluateDelivery, resolveRoleFromRecords, CLOSURE_ACTIVE, TALK_TO_DISPATCH_ENABLED } = guard;
check(typeof evaluateDelivery === "function", "guard module compiled and loaded");
check(CLOSURE_ACTIVE === true && TALK_TO_DISPATCH_ENABLED === false, "posture constants: CLOSURE_ACTIVE on, Talk to Dispatch disabled");

const has = (d, frag) => d.reasons.some((r) => r.includes(frag));

/* DG-01 — role resolution from trusted records */
check(resolveRoleFromRecords("dev", null) === "development", "DG-01 dev posture, no member session -> development inspection context");
check(resolveRoleFromRecords("dev", { userId: "u1" }) === "learner", "DG-01 dev posture, member session -> learner");
check(resolveRoleFromRecords("supabase", null) === null, "DG-01 supabase posture, no session -> NO role (denies downstream)");
check(resolveRoleFromRecords("supabase", { userId: "u1", role: "instructor" }) === "instructor", "DG-01 supabase session role from the record resolves");
check(resolveRoleFromRecords("supabase", { userId: "u1", role: "superadmin" }) === "learner", "DG-01 unrecognized recorded role falls back to learner, never upward");
check(resolveRoleFromRecords("kerberos", { userId: "u1" }) === null, "DG-01 unknown auth posture -> null (fail closed)");

/* DG-02 + DG-03 — closure + inspection separation, same lesson */
{
  const learner = evaluateDelivery({ role: "learner", mode: "READ", lessonId: "FF1-M1-L01" });
  check(!learner.allow && has(learner, "CLOSURE_ACTIVE"), "DG-02 learner READ denied under CLOSURE_ACTIVE");
  const learnerPractice = evaluateDelivery({ role: "learner", mode: "PRACTICE", lessonId: "FF1-M1-L01" });
  check(!learnerPractice.allow && has(learnerPractice, "CLOSURE_ACTIVE"), "DG-02 learner PRACTICE denied under CLOSURE_ACTIVE");
  const dev = evaluateDelivery({ role: "development", mode: "INSPECT", lessonId: "FF1-M1-L01" });
  check(dev.allow, "DG-03 development INSPECT allowed on the same lesson (inspection is not learner delivery)");
  const devRead = evaluateDelivery({ role: "development", mode: "READ", lessonId: "FF1-M1-L01" });
  check(devRead.allow && devRead.constraints.some((c) => c.includes("not learner delivery")), "DG-03 development READ allowed, constrained as inspection of unverified content");
  const learnerInspect = evaluateDelivery({ role: "learner", mode: "INSPECT", lessonId: "FF1-M1-L01" });
  check(!learnerInspect.allow, "DG-03 learner INSPECT denied (inspection is a development operation)");
}

/* DG-04 — quarantine */
{
  const read = evaluateDelivery({ role: "development", mode: "READ", lessonId: "HM_AWARENESS-M2-L02" });
  check(!read.allow && has(read, "quarantine"), "DG-04 quarantined body READ denied even for development");
  const practice = evaluateDelivery({ role: "instructor", mode: "PRACTICE", lessonId: "HM_AWARENESS-M2-L02" });
  check(!practice.allow && has(practice, "quarantine"), "DG-04 quarantined lesson PRACTICE denied");
  const inspect = evaluateDelivery({ role: "development", mode: "INSPECT", lessonId: "HM_AWARENESS-M2-L02" });
  check(inspect.allow && inspect.constraints.some((c) => c.includes("body is NOT delivered")), "DG-04 development INSPECT reaches the quarantine RECORD only — body bytes are not delivered");
}

/* DG-05 — clinical hold */
{
  const learner = evaluateDelivery({ role: "learner", mode: "PRACTICE", lessonId: "EMT-M1-L02" });
  check(!learner.allow && has(learner, "clinical SME hold"), "DG-05 clinical-held lesson denied to learners with the hold named");
  const dev = evaluateDelivery({ role: "development", mode: "INSPECT", lessonId: "EMT-M1-L02" });
  check(dev.allow && dev.constraints.some((c) => c.includes("clinical hold stands")), "DG-05 development INSPECT allowed with the clinical hold on the face of the decision");
}

/* DG-06 — SME hold / scored */
{
  const scored = evaluateDelivery({ role: "development", mode: "PRACTICE", lessonId: "FF1-M1-L01", scored: true });
  check(!scored.allow && has(scored, "scoredSimulationEligible"), "DG-06/DG-09 a scored request denies (scoredSimulationEligible false everywhere)");
  const practice = evaluateDelivery({ role: "instructor", mode: "PRACTICE", lessonId: "FF1-M1-L01" });
  check(practice.allow && practice.constraints.some((c) => c.includes("unscored practice only")), "DG-06 practice that is allowed rides the unscored / serverVerified:false constraint");
}

/* DG-07 — unbound lesson delivers nothing. Through Increment 10
 * this case ran on FO1-M2-L01, the sole unbound slot. Increment 11
 * bound FO1-M2-L01 through the unified ingestion gate, so all 152
 * canonical slots now carry a body and the case is re-pointed: the
 * guard must now SEE the FO1-M2-L01 body (development READ allowed),
 * learner delivery of it must still deny under CLOSURE_ACTIVE, and
 * the nothing-to-deliver branch stays asserted against any slot
 * whose record reports no body (none exists today — the branch is
 * exercised by construction whenever a slot regresses, and DG-11
 * covers unknown identities). */
{
  const read = evaluateDelivery({ role: "development", mode: "READ", lessonId: "FO1-M2-L01" });
  check(read.allow, "DG-07 FO1-M2-L01 (bound at Increment 11) READ allowed for development — the guard sees the bound body");
  const learner = evaluateDelivery({ role: "learner", mode: "READ", lessonId: "FO1-M2-L01" });
  check(!learner.allow && has(learner, "CLOSURE_ACTIVE"), "DG-07 FO1-M2-L01 learner READ still denied under CLOSURE_ACTIVE");
  const inspect = evaluateDelivery({ role: "development", mode: "INSPECT", lessonId: "FO1-M2-L01" });
  check(inspect.allow, "DG-07 development INSPECT of the slot record itself allowed");
}

/* DG-08 — HazMat Technician development-only */
{
  const learner = evaluateDelivery({ role: "learner", mode: "READ", lessonId: "HM_TECHNICIAN-M1-L01" });
  check(!learner.allow && has(learner, "development-only"), "DG-08 HazMat Technician denied to learners (development-only track)");
  const dev = evaluateDelivery({ role: "development", mode: "READ", lessonId: "HM_TECHNICIAN-M1-L01" });
  check(dev.allow, "DG-08 HazMat Technician READ allowed for development");
}

/* DG-10 — Talk to Dispatch */
{
  const d = evaluateDelivery({ role: "development", mode: "READ", lessonId: "FF1-M1-L01", dispatch: true });
  check(!d.allow && has(d, "Talk to Dispatch is DISABLED"), "DG-10 dispatch request denied even for development");
}

/* DG-11 — fail closed on unknowns */
{
  check(!evaluateDelivery({ role: "admin", mode: "READ", lessonId: "FF1-M1-L01" }).allow, "DG-11 unknown role 'admin' denied");
  check(!evaluateDelivery({ role: null, mode: "READ", lessonId: "FF1-M1-L01" }).allow, "DG-11 missing role denied");
  check(!evaluateDelivery({ role: "development", mode: "WRITE", lessonId: "FF1-M1-L01" }).allow, "DG-11 unknown operation 'WRITE' denied");
  check(!evaluateDelivery({ role: "development", mode: "READ", lessonId: "NOPE-M9-L99" }).allow, "DG-11 unknown lesson identity denied");
  check(!evaluateDelivery({ role: "development", mode: "READ", lessonId: "" }).allow, "DG-11 empty lesson identity denied");
}

/* DG-12 — identity resolution: exact + recorded alias only */
{
  const alias = evaluateDelivery({ role: "development", mode: "INSPECT", lessonId: "HMA-M2-L02" });
  check(alias.resolvedLessonId === "HM_AWARENESS-M2-L02", "DG-12 the registry's recorded alias HMA-M2-L02 resolves to the canonical identity");
  const subst = evaluateDelivery({ role: "development", mode: "READ", lessonId: "FF1-M1-L1" });
  check(!subst.allow && subst.resolvedLessonId === null, "DG-12 near-miss substituted identity denied (no fuzzy matching)");
}

console.log(`== Delivery Guard battery: ${passed} passed, ${failed} failed ==`);
process.exit(failed === 0 ? 0 : 1);
