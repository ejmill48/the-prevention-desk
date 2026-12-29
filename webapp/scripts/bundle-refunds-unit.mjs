#!/usr/bin/env node
/**
 * Bundle refund-math unit battery — lib/bundle-refunds.ts (the universal
 * invariant specialized to the component-leg bundles; Ruling Sheet —
 * Material Plus Shirt Bundle §2, Option A adopted Oct 22, 2026).
 *
 * Compiles the pure module standalone (mirroring gethired-unit.mjs) and
 * proves:
 *  1. Every PRINTED split in the sheet, to the cent:
 *     A1 tee $139 redeemed → $109.01 · A1 crewneck $149 redeemed →
 *     $109.01 · A2 $249 voucher revealed + shirt redeemed → $115.01
 *     (the floor) · A2 voucher revealed only → $145.00 · Voucher Bundle
 *     $229 revealed → $125.00 (the existing printed remainder) ·
 *     nothing triggered → full paid.
 *  2. Reveal alone keeps NOTHING on the shirt leg (the point of no
 *     return is redemption, not reveal).
 *  3. The invariant itself, fuzzed: 0 ≤ refund ≤ paid for every input
 *     combination; refund falls (never rises) as kept legs are added;
 *     the window closing (day 8) zeroes every shape; kept-leg straight
 *     totals above paid floor at $0, never negative.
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

console.log("== Bundle refunds unit: compiling lib/bundle-refunds.ts standalone ==");
const outDir = mkdtempSync(path.join(tmpdir(), "pd-bundle-refunds-"));
execFileSync(
  path.join(WEBAPP, "node_modules", ".bin", "tsc"),
  [
    path.join(WEBAPP, "lib", "bundle-refunds.ts"),
    "--outDir", outDir,
    "--module", "commonjs",
    "--target", "es2022",
    "--skipLibCheck",
  ],
  { stdio: "pipe" },
);
check(fs.existsSync(path.join(outDir, "bundle-refunds.js")), "standalone compile produced bundle-refunds.js");
const require = createRequire(import.meta.url);
const { bundleRefundQuote } = require(path.join(outDir, "bundle-refunds.js"));

const base = { packetAccessed: false, voucherRevealed: false, shirt: null, daysSincePurchase: 3 };
const q = (over) => bundleRefundQuote({ ...base, ...over });

console.log("\n== 1 · the printed splits, to the cent ==");
check(q({ paidCents: 13900, shirt: { form: "tee", redeemed: true } }).refundCents === 10901,
  "A1 tee $139, shirt redeemed, packet unaccessed → $109.01");
check(q({ paidCents: 14900, shirt: { form: "crew", redeemed: true } }).refundCents === 10901,
  "A1 crewneck $149, shirt redeemed, packet unaccessed → $109.01");
const a2Both = q({ paidCents: 24900, voucherRevealed: true, shirt: { form: "tee", redeemed: true } });
check(a2Both.refundCents === 11501, "A2 $249, voucher revealed + shirt redeemed → floor $115.01", `got ${a2Both.refundCents}`);
check(a2Both.keptLegs.join(",") === "voucher,shirt-tee", "A2 both: kept legs named voucher + shirt-tee");
check(q({ paidCents: 24900, voucherRevealed: true }).refundCents === 14500,
  "A2 voucher revealed only → $145.00");
check(q({ paidCents: 22900, voucherRevealed: true }).refundCents === 12500,
  "Voucher Bundle $229 revealed → $125.00 (the existing printed remainder)");
check(q({ paidCents: 13900 }).refundCents === 13900, "A1 nothing triggered → full $139");
check(q({ paidCents: 24900 }).refundCents === 24900, "A2 nothing triggered → full $249");

console.log("\n== 2 · reveal is NOT redemption (the shirt leg's point of no return) ==");
check(q({ paidCents: 13900, shirt: { form: "tee", redeemed: false } }).refundCents === 13900,
  "A1 shirt revealed-but-unredeemed → full $139 (code voided on refund)");
check(q({ paidCents: 24900, voucherRevealed: false, shirt: { form: "tee", redeemed: true } }).refundCents === 21901,
  "A2 shirt redeemed, voucher UNrevealed → $249 − $29.99 = $219.01");

console.log("\n== 3 · the invariant, fuzzed over every leg combination ==");
let invariantOk = true;
let monotoneOk = true;
for (const paidCents of [13900, 14900, 22900, 24900]) {
  for (const packetAccessed of [false, true]) {
    for (const voucherRevealed of [false, true]) {
      for (const shirt of [null, { form: "tee", redeemed: false }, { form: "tee", redeemed: true }, { form: "crew", redeemed: true }]) {
        for (const daysSincePurchase of [0, 7, 8, 40]) {
          const r = bundleRefundQuote({ paidCents, packetAccessed, voucherRevealed, shirt, daysSincePurchase });
          if (!(r.refundCents >= 0 && r.refundCents <= paidCents)) invariantOk = false;
          if (daysSincePurchase > 7 && r.refundCents !== 0) invariantOk = false;
          // The invariant itself, recomputed independently: kept legs at
          // straight prices, floored at 0, capped at paid, window-gated.
          if (daysSincePurchase <= 7) {
            const kept =
              (packetAccessed ? 15800 : 0) +
              (voucherRevealed ? 10400 : 0) +
              (shirt?.redeemed ? (shirt.form === "tee" ? 2999 : 3999) : 0);
            if (r.refundCents !== Math.min(paidCents, Math.max(0, paidCents - kept))) invariantOk = false;
            if (r.keptCents !== kept) invariantOk = false;
          }
        }
      }
    }
  }
}
for (const paidCents of [13900, 24900]) {
  const none = q({ paidCents }).refundCents;
  const shirtOnly = q({ paidCents, shirt: { form: "tee", redeemed: true } }).refundCents;
  const both = q({ paidCents, voucherRevealed: true, shirt: { form: "tee", redeemed: true } }).refundCents;
  if (!(none >= shirtOnly && shirtOnly >= both)) monotoneOk = false;
}
check(invariantOk, "refund = clamp(paid − kept straight total) everywhere; day 8 zeroes all");
check(monotoneOk, "refund never rises as kept legs are added");
const floored = q({ paidCents: 13900, packetAccessed: true, voucherRevealed: true, shirt: { form: "tee", redeemed: true } });
check(floored.refundCents === 0 && floored.keptCents === 15800 + 10400 + 2999,
  "kept straight total above paid floors at $0 with the full kept tally");

console.log(`\nBundle refunds unit: ${passed} passed, ${failed} failed`);
if (failures.length) console.log(`Failures: ${failures.join(" · ")}`);
process.exit(failed ? 1 : 0);
