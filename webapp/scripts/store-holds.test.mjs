/**
 * Store-holds pin suite — the held-family status strings are ledger
 * vocabulary (data contracts: rows in the orders ledger carry these
 * exact values), so they are pinned at source grain. Also pins the
 * step-1 extraction's shape (CodeScene cleanup, Dec 23, 2026): the
 * declarations live in lib/store-holds.ts and store.server.ts
 * re-exports them, so the module surface is unchanged.
 * Run: npm test (runs alongside the canonical suite).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const holds = readFileSync(new URL("../lib/store-holds.ts", import.meta.url), "utf8");
const server = readFileSync(new URL("../lib/store.server.ts", import.meta.url), "utf8");

const PINS = {
  LADDER_HELD_STATUS: "held_ladder_prerequisite",
  PLUS_HELD_STATUS: "held_plus_membership",
  PLUS_CAP_HELD_STATUS: "held_plus_savings_cap",
  PLUS10_RETIRED_HELD_STATUS: "held_plus10_retired",
  TD_SEAT_HELD_STATUS: "held_td_seat_discount",
  DISCOUNT_BINDING_HELD_STATUS: "held_discount_binding",
  CFI_HELD_STATUS: "held_cfi_prerebase",
  TEEN_HELD_STATUS: "held_teen_account",
  RESERVATION_STATUS: "reservation_deposit",
  RESERVATION_REFUNDED_STATUS: "reservation_refunded",
  RESERVATION_DISPUTED_STATUS: "reservation_disputed",
};

for (const [name, value] of Object.entries(PINS)) {
  test(`${name} pinned to "${value}" in store-holds.ts`, () => {
    assert.ok(
      holds.includes(`export const ${name} = "${value}";`),
      `${name} declaration with the pinned value not found in lib/store-holds.ts`,
    );
  });
  test(`${name} NOT redeclared in store.server.ts`, () => {
    assert.ok(
      !server.includes(`export const ${name} =`),
      `${name} must live only in lib/store-holds.ts`,
    );
  });
}

test("ladderPrerequisiteHeld lives in store-holds.ts only", () => {
  assert.ok(holds.includes("export function ladderPrerequisiteHeld("));
  assert.ok(!server.includes("export function ladderPrerequisiteHeld("));
});

test("store.server.ts re-exports the holds surface", () => {
  assert.ok(server.includes('} from "./store-holds";'));
  for (const name of [...Object.keys(PINS), "ladderPrerequisiteHeld"]) {
    assert.ok(server.includes(name), `${name} missing from the store.server.ts holds import/re-export`);
  }
});
