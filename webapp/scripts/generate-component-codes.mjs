#!/usr/bin/env node
/**
 * Component-code pool generator (migration 0029; Ruling Sheet — Material
 * Plus Shirt Bundle §5.3). Generates a pool of unique, single-use
 * Shopify discount codes for one component, in TWO artifacts:
 *
 *   --out <pool.json>        rows in the dev-store / load shape, ready to
 *                            seed .devdb-component-codes.json (dev) or to
 *                            transcribe into the 0029 loading INSERT
 *                            (production, service role only).
 *   --shopify-out <list.txt> the bare code list, one per line — the
 *                            operator's checklist for creating the codes
 *                            ON SHOPIFY (each: fixed amount = the
 *                            component's anchor, single-use, scoped to
 *                            the EMT-1 product, expiry = the pool's).
 *
 * CODES ARE VALUE ($29.99 / $39.99 each). The artifacts belong in the
 * sales ledger + the inventory table ONLY — never in chat, tickets, or
 * git. This script refuses to overwrite an existing file and refuses to
 * write inside the webapp tree.
 *
 * Code shape: PD<TEE|CREW>-XXXXXXXX — 8 chars from an unambiguous
 * alphabet (no 0/O/1/I/L), crypto-random; uniqueness is enforced within
 * the run and the shape leaves ~10^12 combinations per component.
 *
 * Usage:
 *   node scripts/generate-component-codes.mjs --component emt-shirt-tee \
 *     --count 10 --days 90 --note "Pool 2026-__-A" \
 *     --out /path/pool-tee.json --shopify-out /path/pool-tee-shopify.txt
 */
import { randomInt } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SPECS = {
  "emt-shirt-tee": { tag: "TEE", amountCents: 2999 },
  "emt-shirt-crew": { tag: "CREW", amountCents: 3999 },
};
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : null;
}

const component = arg("component");
const count = Number(arg("count") ?? "0");
const days = Number(arg("days") ?? "90");
const note = arg("note") ?? "";
const out = arg("out");
const shopifyOut = arg("shopify-out");

if (!SPECS[component]) {
  console.error(`--component must be one of: ${Object.keys(SPECS).join(", ")}`);
  process.exit(2);
}
if (!Number.isInteger(count) || count < 1 || count > 500) {
  console.error("--count must be an integer 1..500");
  process.exit(2);
}
if (!out || !shopifyOut) {
  console.error("both --out (pool JSON) and --shopify-out (code list) are required");
  process.exit(2);
}
for (const p of [out, shopifyOut]) {
  const abs = path.resolve(p);
  if (abs.startsWith(WEBAPP)) {
    console.error(`refusing to write value-bearing codes inside the webapp tree: ${abs}`);
    process.exit(2);
  }
  if (fs.existsSync(abs)) {
    console.error(`refusing to overwrite an existing file: ${abs}`);
    process.exit(2);
  }
}

const spec = SPECS[component];
const seen = new Set();
const codes = [];
while (codes.length < count) {
  let body = "";
  for (let i = 0; i < 8; i++) body += ALPHABET[randomInt(ALPHABET.length)];
  const code = `PD${spec.tag}-${body}`;
  if (seen.has(code)) continue;
  seen.add(code);
  codes.push(code);
}

const now = new Date();
const expiresAt = new Date(now.getTime() + days * 86_400_000).toISOString();
const rows = codes.map((code, i) => ({
  id: `pool-${component}-${now.getTime()}-${i}`,
  code,
  component,
  status: "in_stock",
  assignedUserId: null,
  assignedOrderId: null,
  poolNote: note,
  assignedAt: null,
  revealedAt: null,
  redeemedAt: null,
  shopifyOrderRef: null,
  codeExpiresAt: expiresAt,
  createdAt: new Date(now.getTime() + i).toISOString(),
}));

fs.writeFileSync(path.resolve(out), JSON.stringify({ codes: rows }, null, 1), "utf8");
fs.writeFileSync(path.resolve(shopifyOut), codes.join("\n") + "\n", "utf8");

console.log(
  `Generated ${count} ${component} codes (fixed amount $${(spec.amountCents / 100).toFixed(2)}, ` +
    `expiry ${expiresAt}).\n` +
    `  pool JSON:    ${path.resolve(out)}\n` +
    `  shopify list: ${path.resolve(shopifyOut)}\n` +
    `On Shopify, create EACH code as: fixed amount $${(spec.amountCents / 100).toFixed(2)} off, ` +
    `applies to the EMT-1 product only, usage limit 1, ends ${expiresAt}. ` +
    `Then load the pool rows (0029 header) and record the pool in the sales ledger. ` +
    `Code VALUES are never printed here, pasted into chat, or committed.`,
);
