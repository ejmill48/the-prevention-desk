// Training Division commerce wiring harness (Commerce Wiring Batch,
// Oct 28, 2026; re-derived for Pricing Simplification Move 1,
// Oct 28, 2026 — PLUS10 + the PLUS member packet price RETIRED by
// seat ruling; the TD 15% member seat price is the estate's SOLE
// member price). Pure-logic suites over the compiled catalog +
// entitlement layer + checkout composition:
//   A. catalog — the membership entry's shape; the legacy slug binds
//      no product; exactly one td_membership in the catalog; NO
//      product carries a member packet price (plusPrice retired).
//   B. PLUS composition — isPlus / hasTrainingDivisionMembership over
//      fabricated rows: member-only · plus-only · both (two
//      INDEPENDENT terms, proven by time travel) · neither · expired
//      membership · lapsed PLUS under a live membership; priceFor
//      reads the SHELF price for everyone, carriers included.
//   C. seat prices — tdMemberSeatPriceCents / tdSeatPriceFor:
//      member vs non-member vs PLUS-only vs expired-membership.
//   D. grant fences — tdSeatDiscountFence's full matrix (incl. the
//      PLUS10-style 90% seat amount recognized by NO posture) and
//      the RETIRED-PLUS10 fence: a payment at the retired member
//      amount is refused by name for member and non-member alike.
//   E. checkout composition — with LS env set in-process: the TD
//      code rides for a member seat purchase; PLUS10-shaped opts
//      ride NO code (the checkout vocabulary no longer carries
//      them); TD opts + PLUS10-shaped opts together → the TD code
//      alone rides; the membership itself is a normal sellable
//      product (no kind fence); the diagnostic kind fence still
//      refuses.
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

process.env.NEXT_PUBLIC_LS_STORE_ID = "12345";
process.env.NEXT_PUBLIC_LS_STORE_SLUG = "teststore";
process.env.NEXT_PUBLIC_LS_VARIANTS = JSON.stringify({
  "crew-5": "111",
  "training-division-membership": "222",
  "fi1-guide": "333",
  "diagnostic-2021": "444",
});
process.env.NEXT_PUBLIC_LS_VARIANT_UUIDS = JSON.stringify({
  "crew-5": "uuid-crew5",
  "training-division-membership": "uuid-td",
  "fi1-guide": "uuid-guide",
  "diagnostic-2021": "uuid-diag",
});
process.env.NEXT_PUBLIC_LEMONSQUEEZY_TD_MEMBER_CODE = "TDCODE-TEST";

const W = process.cwd();
const tr = (f, reps = []) => {
  let js = ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;

const certs = asUrl(tr("certs.ts"));
const products = asUrl(tr("products.ts", [['"./certs"', `"${certs}"`]]));
const P = await import(products);
const E = await import(
  asUrl(tr("entitlements.ts", [['"./products"', `"${products}"`]])),
);
const gifts = asUrl(tr("gifts.ts", [['"./products"', `"${products}"`]]));
const byob = asUrl(
  tr("byob.ts", [
    ['"./certs"', `"${certs}"`],
    ['"./products"', `"${products}"`],
  ]),
);
const C = await import(
  asUrl(
    tr("checkout.ts", [
      ['"./gifts"', `"${gifts}"`],
      ['"./products"', `"${products}"`],
      ['"./byob"', `"${byob}"`],
    ]),
  ),
);

let pass = 0;
let fail = 0;
const failures = [];
const check = (name, cond) => {
  if (cond) {
    pass++;
    console.log(`  ✓ ${name}`);
  } else {
    fail++;
    failures.push(name);
    console.log(`  ✗ ${name}`);
  }
};

const DAY = 86_400_000;
const T0 = new Date("2026-10-28T12:00:00.000Z");
const iso = (d) => d.toISOString();
const row = (slug, startOffsetDays, termDays) => ({
  productSlug: slug,
  startsAt: iso(new Date(T0.getTime() + startOffsetDays * DAY)),
  expiresAt: termDays === null ? null : iso(new Date(T0.getTime() + (startOffsetDays + termDays) * DAY)),
});
const memberRow = row("training-division-membership", 0, 365);
const plusRow = row("plus-1yr", 0, 365);
const plusShortRow = row("plus-3mo", 0, 90);

console.log("== A. catalog");
{
  const m = P.productBySlug("training-division-membership");
  check("membership product resolves", !!m);
  check("kind is td_membership", m?.kind === "td_membership");
  check("price is $199", m?.price === 199);
  check("termDays is 365", m?.termDays === 365);
  check("no plusPrice (no member packet price on any product — Move 1)", P.PRODUCTS.every((p) => p.plusPrice === undefined));
  check("legacy slug binds NO product", P.productBySlug("training-officer-addon") === undefined);
  check("exactly one td_membership in the catalog", P.PRODUCTS.filter((p) => p.kind === "td_membership").length === 1);
  check("TRAINING_DIVISION_MEMBERSHIP_SLUG names the product", E.TRAINING_DIVISION_MEMBERSHIP_SLUG === "training-division-membership");
  check("legacy seam exports are gone", E.TRAINING_OFFICER_ADDON_SLUG === undefined && E.canAccessTrainingOfficerAddon === undefined);
}

console.log("== B. PLUS composition");
{
  check("member-only → isPlus", E.isPlus([memberRow], T0) === true);
  check("member-only → has membership", E.hasTrainingDivisionMembership([memberRow], T0) === true);
  check("plus-only → isPlus", E.isPlus([plusRow], T0) === true);
  check("plus-only → NO membership (PLUS alone never includes it)", E.hasTrainingDivisionMembership([plusRow], T0) === false);
  check("both → isPlus + membership", E.isPlus([memberRow, plusShortRow], T0) && E.hasTrainingDivisionMembership([memberRow, plusShortRow], T0));
  // Two independent terms: at T0+100d the 90-day PLUS term has
  // lapsed while the 365-day membership term still stands — PLUS
  // reads on the MEMBERSHIP's dates alone, and vice versa.
  const later = new Date(T0.getTime() + 100 * DAY);
  check("at +100d the short PLUS row itself is inactive", E.isActive(plusShortRow, later) === false);
  check("at +100d the membership row is still active", E.isActive(memberRow, later) === true);
  check("at +100d isPlus still true — carried by the membership term alone", E.isPlus([memberRow, plusShortRow], later) === true);
  const afterBoth = new Date(T0.getTime() + 400 * DAY);
  check("at +400d both terms lapsed → isPlus false", E.isPlus([memberRow, plusShortRow], afterBoth) === false);
  check("neither → isPlus false, membership false", E.isPlus([], T0) === false && E.hasTrainingDivisionMembership([], T0) === false);
  const expiredMember = row("training-division-membership", -400, 365);
  check("expired membership → isPlus false", E.isPlus([expiredMember], T0) === false);
  check("expired membership → membership false", E.hasTrainingDivisionMembership([expiredMember], T0) === false);
  check("isPlusCarryingSlug: plus_term yes", E.isPlusCarryingSlug("plus-6mo") === true);
  check("isPlusCarryingSlug: membership yes", E.isPlusCarryingSlug("training-division-membership") === true);
  check("isPlusCarryingSlug: packet no", E.isPlusCarryingSlug("fi1-guide") === false);
  check("isPlusCarryingSlug: unknown slug no", E.isPlusCarryingSlug("nope") === false);
  const guide = P.productBySlug("fi1-guide");
  check("member-only holder reads SHELF via priceFor (member packet price retired — Move 1)", E.priceFor(guide, [memberRow], T0) === guide.price);
  check("non-holder reads shelf (priceFor)", E.priceFor(guide, [], T0) === guide.price);
}

console.log("== C. seat prices");
{
  const crew5 = P.productBySlug("crew-5");
  const crew10 = P.productBySlug("crew-10");
  const guide = P.productBySlug("fi1-guide");
  check("crew-5 member price = 29325¢ ($293.25)", E.tdMemberSeatPriceCents(crew5) === 29325);
  check("crew-10 member price = 50065¢ ($500.65)", E.tdMemberSeatPriceCents(crew10) === 50065);
  check("packet carries no TD member price", E.tdMemberSeatPriceCents(guide) === undefined);
  check("membership itself carries no TD member price", E.tdMemberSeatPriceCents(P.productBySlug("training-division-membership")) === undefined);
  check("member pays the member price (crew-5)", E.tdSeatPriceFor(crew5, [memberRow], T0) === 293.25);
  check("member pays the member price (crew-10)", E.tdSeatPriceFor(crew10, [memberRow], T0) === 500.65);
  check("non-member pays shelf (crew-5)", E.tdSeatPriceFor(crew5, [], T0) === 345);
  check("PLUS-only holder pays shelf — PLUS alone confers no seat discount", E.tdSeatPriceFor(crew5, [plusRow], T0) === 345);
  const expiredMember = row("training-division-membership", -400, 365);
  check("expired membership pays shelf", E.tdSeatPriceFor(crew5, [expiredMember], T0) === 345);
}

console.log("== D. grant fences");
{
  check("shelf seat price grants for anyone", E.tdSeatDiscountFence([], "crew-5", 34500, T0).ok === true);
  check("member price grants for a member", E.tdSeatDiscountFence([memberRow], "crew-5", 29325, T0).ok === true);
  const nm = E.tdSeatDiscountFence([], "crew-5", 29325, T0);
  check("member price REFUSED for a non-member (not_td_member)", nm.ok === false && nm.reason === "not_td_member");
  const em = E.tdSeatDiscountFence([row("training-division-membership", -400, 365)], "crew-5", 29325, T0);
  check("member price REFUSED for an expired membership (not_td_member)", em.ok === false && em.reason === "not_td_member");
  const plus10Style = E.tdSeatDiscountFence([memberRow], "crew-5", 31050, T0);
  check("PLUS10-style 90% seat amount refused even for a member (unrecognized_amount) — no stacking, order 1", plus10Style.ok === false && plus10Style.reason === "unrecognized_amount");
  const plus10Style2 = E.tdSeatDiscountFence([memberRow, plusRow], "crew-5", 31050, T0);
  check("90% seat amount refused for a member+PLUS holder too — no stacking, order 2", plus10Style2.ok === false && plus10Style2.reason === "unrecognized_amount");
  check("no recorded amount never trips the fence", E.tdSeatDiscountFence([], "crew-5", null, T0).ok === true);
  check("packet slug is out of the TD fence's scope", E.tdSeatDiscountFence([], "fi1-guide", 12345, T0).ok === true);
  check("membership slug itself is out of scope", E.tdSeatDiscountFence([], "training-division-membership", 19900, T0).ok === true);
  // The RETIRED-PLUS10 fence (Move 1): a payment at the retired
  // member amount (90% of shelf — 5310¢ on the $59 Guide) is refused
  // BY NAME for anyone — member and non-member alike; the shelf
  // amount and out-of-scope slugs pass untouched.
  const rf1 = E.retiredPlus10Fence("fi1-guide", 5310);
  check("retired fence: member paying the retired amount REFUSED (plus10_retired)", rf1.ok === false && rf1.reason === "plus10_retired");
  const rf2 = E.retiredPlus10Fence("fi1-guide", 5310);
  check("retired fence: non-member paying the retired amount REFUSED (plus10_retired)", rf2.ok === false && rf2.reason === "plus10_retired");
  check("retired fence: shelf amount passes", E.retiredPlus10Fence("fi1-guide", 5900).ok === true);
  check("retired fence: crew slug out of the retired scope", E.retiredPlus10Fence("crew-5", 31050).ok === true);
  check("retired fence: no recorded amount never trips it", E.retiredPlus10Fence("fi1-guide", null).ok === true);
}

console.log("== E. checkout composition");
{
  const user = { id: "u1", email: "officer@example.test" };
  const tdUrl = C.checkoutUrl("crew-5", user, { tdDiscount: true, tdCode: C.tdMemberDiscountCode() });
  check("member seat checkout URL mints", typeof tdUrl === "string");
  check("TD code rides the URL", tdUrl?.includes("checkout%5Bdiscount_code%5D=TDCODE-TEST") === true);
  const plusShaped = C.checkoutUrl("fi1-guide", user, { plusDiscount: true, issuedCode: "PLUSCODE-TEST" });
  check("PLUS10-shaped opts ride NO code (checkout vocabulary retired — Move 1)", plusShaped !== null && !plusShaped.includes("discount_code"));
  const bothUrl = C.checkoutUrl("crew-5", user, { tdDiscount: true, tdCode: "TDCODE-TEST", plusDiscount: true, issuedCode: "PLUSCODE-TEST" });
  check("TD opts + PLUS10-shaped opts → TD code rides", bothUrl?.includes("TDCODE-TEST") === true);
  check("TD opts + PLUS10-shaped opts → PLUS code does NOT ride (TD slot unaffected)", bothUrl?.includes("PLUSCODE-TEST") === false);
  check("TD opts + PLUS10-shaped opts → exactly one discount_code param", (bothUrl?.match(/discount_code/g) ?? []).length === 1);
  const noCodeUrl = C.checkoutUrl("crew-5", user, { tdDiscount: true, tdCode: null });
  check("tdDiscount without a configured code → no code rides (shelf charge)", noCodeUrl !== null && !noCodeUrl.includes("discount_code"));
  const memberBuy = C.checkoutUrl("training-division-membership", user, {});
  check("membership checkout URL mints like any priced product (no kind fence)", typeof memberBuy === "string" && memberBuy.includes("uuid-td"));
  check("diagnostic kind fence still refuses", C.checkoutUrl("diagnostic-2021", user, {}) === null);
  check("tdMemberDiscountCode reads the env", C.tdMemberDiscountCode() === "TDCODE-TEST");
}

console.log(`\nTD-COMMERCE HARNESS: ${pass} passed / ${fail} failed`);
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(` - ${f}`);
  process.exit(1);
}
