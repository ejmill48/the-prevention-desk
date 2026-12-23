/**
 * Order-records pin suite — the order-record field names and raw
 * Supabase keys the grant path writes are ledger vocabulary (the
 * claim-heal and reconciliation reads key on these exact strings),
 * so they are pinned at source grain. Also pins the step-2
 * extraction's shape (CodeScene cleanup, Dec 23, 2026): the family
 * lives in lib/order-records.ts and store.server.ts imports it back,
 * re-exporting only GrantInput (its one previously-exported name).
 * Run: npm test (runs alongside the canonical + store-holds suites).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const records = readFileSync(new URL("../lib/order-records.ts", import.meta.url), "utf8");
const server = readFileSync(new URL("../lib/store.server.ts", import.meta.url), "utf8");

const MEMBERS = [
  "giftRecordOf",
  "giftRawOf",
  "discountRecordOf",
  "discountRawOf",
  "byobVerdictOf",
  "byobRecordOf",
  "byobHeldRecordOf",
  "byobRawOf",
];

test("order-records: the whole family is declared in lib/order-records.ts", () => {
  assert.match(records, /export interface GrantInput \{/);
  for (const name of MEMBERS) {
    assert.match(records, new RegExp(`export function ${name}\\(`), name);
  }
});

test("order-records: store.server.ts imports the family and re-exports GrantInput only", () => {
  assert.match(server, /from "\.\/order-records";/);
  assert.match(server, /export type \{ GrantInput \} from "\.\/order-records";/);
  for (const name of MEMBERS) {
    assert.doesNotMatch(server, new RegExp(`function ${name}\\(`), name);
  }
});

test("order-records: GrantInput carries its contract fields", () => {
  for (const field of [
    "userEmail: string",
    "userId?: string | null",
    "productSlug: string",
    "orderId: string",
    "orderStatus?: string | null",
    "amountCents?: number",
    "termDays?: number | null",
    "gift?: { recipientName: string; purchaserEmail: string } | null",
    'discount?: { code: string; state: "unknown_code" } | null',
    "byobPicks?: readonly string[] | null",
    "byobPicksRaw?: string | null",
  ]) {
    assert.ok(records.includes(field), field);
  }
});

test("order-records: ledger field names are pinned", () => {
  for (const field of [
    "recipientName: input.gift.recipientName",
    "recipientEmail: input.userEmail.trim().toLowerCase()",
    "purchaserEmail: input.gift.purchaserEmail",
    "byob_picks: verdict.picks",
    "byob_held: verdict.reason",
    "byob_picks_raw: input.byobPicksRaw ?? null",
    "recipient_name: input.gift.recipientName",
    "recipient_email: input.userEmail.trim().toLowerCase()",
    "purchaser_email: input.gift.purchaserEmail",
    'return { code: input.discount.code, boundEmail: null, state: "unknown_code" };',
    'return { discount_code: input.discount.code, discount_state: "unknown_code" };',
  ]) {
    assert.ok(records.includes(field), field);
  }
});

test("order-records: the family stays pure — no store/db/mailer coupling", () => {
  for (const bad of ["supabase", "await ", "sendTeenMail", "supabaseAdmin", "fetch("]) {
    assert.ok(!records.includes(bad), bad);
  }
  assert.match(records, /from "\.\/byob";/);
  assert.match(records, /from "\.\/types";/);
});
