#!/usr/bin/env node
/**
 * Owner-label unit battery — the Defect #7 follow-on (Oct 30, 2026):
 * the OWNER class in lib/entitlements.ts (memberAccessClass /
 * MEMBER_LABEL_TEXT / memberLabel) and the owner-comp record
 * signature (isOwnerCompRecord).
 *
 * Compiles the pure module standalone (mirroring gethired-unit.mjs)
 * and proves, on the Defect #7 cure's six seeded account shapes
 * plus the owner shape:
 *  1. Every non-owner shape's class + label + badge is BYTE-
 *     IDENTICAL to the cure as built (the follow-on moves nothing
 *     for paid / granted / free accounts, marker or no marker).
 *  2. The owner shape (admin PLUS + All-Access, permanent) reads
 *     GRANTED without the marker — the rows alone never make an
 *     owner (the anti-(C) proof: no identity is read here) — and
 *     OWNER with it; the marker outranks a purchase row and goes
 *     silent when no active row stands.
 *  3. The record signature: an owner-comp operation record (its
 *     granted ∪ already-active partition covering every PLUS term
 *     + All-Access) satisfies isOwnerCompRecord; the Diagnostic
 *     enrolment's one-route records — which reuse the "owner-comp"
 *     kind — never do; a reviewer-comp record never does; a
 *     signature slug missing fails the record.
 *
 * No server, no network. Exit 1 on any failure.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

let passed = 0;
let failed = 0;
function check(cond, label, detail = "") {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

console.log("== Owner-label unit: compiling lib/entitlements.ts standalone ==");
const outDir = mkdtempSync(path.join(tmpdir(), "pd-owner-label-"));
execFileSync(
  path.join(WEBAPP, "node_modules", ".bin", "tsc"),
  [
    path.join(WEBAPP, "lib", "entitlements.ts"),
    "--outDir", outDir,
    "--module", "commonjs",
    "--target", "es2022",
    "--skipLibCheck",
  ],
  { stdio: "pipe" },
);
check(fs.existsSync(path.join(outDir, "entitlements.js")), "standalone compile produced entitlements.js");
const require = createRequire(import.meta.url);
const ent = require(path.join(outDir, "entitlements.js"));
const { PRODUCTS } = require(path.join(outDir, "products.js"));

const NOW = new Date("2026-10-30T12:00:00Z");
let seq = 0;
const row = (productSlug, source, expiresAt = null) => ({
  id: `e${++seq}`,
  userId: "u-test",
  productSlug,
  source,
  orderId: source === "purchase" ? "ord-test" : null,
  startsAt: "2026-10-01T00:00:00Z",
  expiresAt,
});
const plusSlugs = PRODUCTS.filter((p) => p.kind === "plus_term").map((p) => p.slug);
check(plusSlugs.length === 3, "catalog carries exactly the three PLUS terms", plusSlugs.join(","));

const cls = (list, ownerComp) => ent.memberAccessClass(list, NOW, { ownerComp });
const lbl = (list, ownerComp) => ent.memberLabel(list, NOW, { ownerComp });
const badge = (list, ownerComp) => ent.MEMBER_LABEL_TEXT[cls(list, ownerComp)].badge;

// The cure's six seeded shapes (record §2), marker absent.
console.log("== Cure shapes, marker absent — outputs byte-identical to the cure ==");
const grantedPlus = [row("plus-1yr", "admin", "2026-11-07T03:32:35Z"), row("all-access", "admin"), row("ff1-guide", "admin")];
check(cls(grantedPlus, false) === "granted" && lbl(grantedPlus, false) === "GRANTED MEMBER" && badge(grantedPlus, false) === "Granted Member", "granted-plus → GRANTED MEMBER / Granted Member");
const paidPlus = [row("plus-1yr", "purchase", "2027-05-01T00:00:00Z"), row("ff1-guide", "purchase")];
check(cls(paidPlus, false) === "paid" && lbl(paidPlus, false) === "PAID MEMBER" && badge(paidPlus, false) === "Paid Member", "paid-plus → PAID MEMBER / Paid Member");
const grantedNonPlus = [row("ff1-guide", "admin")];
check(cls(grantedNonPlus, false) === "granted", "granted-nonplus → granted");
const paidNonPlus = [row("ff1-guide", "purchase")];
check(cls(paidNonPlus, false) === "paid", "paid-nonplus → paid");
const freeShape = [];
check(cls(freeShape, false) === "free" && lbl(freeShape, false) === "FREE MEMBER", "free → FREE MEMBER");
// Default-argument calls (no opts at all) — the pre-follow-on call shape.
check(ent.memberAccessClass(grantedPlus, NOW) === "granted" && ent.memberLabel(grantedPlus, NOW) === "GRANTED MEMBER", "default-arg calls reproduce the cure exactly");

// The owner shape: the cure's drive shape (admin PLUS + All-Access, permanent).
console.log("== Owner shape — the marker, never the rows, makes the owner ==");
const ownerRows = [row("plus-1yr", "admin"), row("plus-3mo", "admin"), row("plus-6mo", "admin"), row("all-access", "admin"), row("ff1-guide", "admin")];
check(cls(ownerRows, false) === "granted" && lbl(ownerRows, false) === "GRANTED MEMBER", "owner rows WITHOUT marker → GRANTED MEMBER (shape alone is not provenance)");
check(cls(ownerRows, true) === "owner" && lbl(ownerRows, true) === "OWNER" && badge(ownerRows, true) === "Owner", "owner rows WITH marker → OWNER / Owner");
check(cls([...ownerRows, row("emt-guide", "purchase")], true) === "owner", "marker outranks a purchase row (owner class ahead of paid)");
check(cls([row("plus-1yr", "admin", "2026-10-01T00:00:00Z")], true) === "free", "marker with no ACTIVE row → free (the marker requires access standing)");
check(cls(freeShape, true) === "free", "marker on an empty account → free");

// The record signature (isOwnerCompRecord).
console.log("== Record signature — kind alone names nothing ==");
const scopeSlugs = PRODUCTS.map((p) => p.slug).filter((s) => !/^byob-\d+$/.test(s));
check(
  ent.isOwnerCompRecord({ kind: "owner-comp", slugsGranted: scopeSlugs, slugsAlreadyActive: [] }),
  "owner-comp record, full partition in granted → owner",
);
const half = Math.floor(scopeSlugs.length / 2);
check(
  ent.isOwnerCompRecord({ kind: "owner-comp", slugsGranted: scopeSlugs.slice(0, half), slugsAlreadyActive: scopeSlugs.slice(half) }),
  "owner-comp record, partition split granted/already (idempotent re-run form) → owner",
);
check(
  !ent.isOwnerCompRecord({ kind: "owner-comp", slugsGranted: ["diagnostic-2021"], slugsAlreadyActive: [] }),
  "diagnostic enrolment record (kind owner-comp, one route slug) → NOT owner",
);
check(
  !ent.isOwnerCompRecord({ kind: "owner-comp", slugsGranted: ["diagnostic-2024"], slugsAlreadyActive: [] }),
  "diagnostic enrolment record, 2024 route → NOT owner",
);
check(
  !ent.isOwnerCompRecord({ kind: "reviewer-comp", slugsGranted: scopeSlugs, slugsAlreadyActive: [] }),
  "reviewer-comp record, full coverage → NOT owner (kind gate)",
);
check(
  !ent.isOwnerCompRecord({ kind: "owner-comp", slugsGranted: scopeSlugs.filter((s) => s !== "all-access"), slugsAlreadyActive: [] }),
  "owner-comp record missing All-Access → NOT owner",
);
check(
  !ent.isOwnerCompRecord({ kind: "owner-comp", slugsGranted: scopeSlugs.filter((s) => s !== "plus-3mo"), slugsAlreadyActive: [] }),
  "owner-comp record missing one PLUS term → NOT owner",
);
check(
  ent.ownerCompSignatureSlugs().join(",") === [...plusSlugs, "all-access"].join(","),
  "signature = the catalog's PLUS terms + all-access, derived not copied",
);

console.log(`\nOwner-label unit: ${passed} passed, ${failed} failed.`);
process.exit(failed ? 1 : 0);
