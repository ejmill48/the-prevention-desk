// Ops Re-send Route — machinery harness (Nov 12, 2026).
// Drives the REAL route (app/api/internal/ops/resend-gift-
// delivery/route.ts) transpiled in the estate idiom, with its
// store / catalog / gifts / observability imports stubbed
// behind globalThis.__OPS__ and the REAL gift-mail seam
// (lib/gift-mail.server.ts, ./auth.supabase stubbed behind
// globalThis.__PD_SB__) composed underneath it — the route is
// proven against the production seam, not a copy. Proves the
// build of record (files/Ops Re-send Route - BUILD RECORD
// (App) - 2026-11-12.md):
//   A. OPS_RESEND_SECRET unset → 503 not_armed, no send
//   B. missing / wrong x-ops-secret → 401 unauthorized
//   C. malformed body / missing orderId → 400 bad_request
//   D. unknown order id → 404 order_not_found
//   E. non-gift · held · refunded rows → the one closed 404
//   F. delivered marker standing → 200 already_delivered,
//      the seam never touched (no fetch)
//   G. order read error · service key unset → 500
//      store_unavailable, no send attempted on a partial read
//   H. delivered, recipient HAS an account → the account
//      variant under the leg's message id (Idempotency-Key
//      gift-<orderId>), the row records the delivery, ops
//      stays silent — and a second POST answers
//      already_delivered without a second send
//   I. delivered, recipient has NO account → the signup
//      variant, marker kind gift-signup
//   J. Resend refuses (403) → 502 refused with the
//      instrumented tail; the ops inscription is the leg's
//      own (scope gift-mail · operation delivery · the
//      instrumented detail); no marker is written
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const DIR = mkdtempSync(join(tmpdir(), "ops-resend-"));
process.env.PD_DEVDB_DIR = DIR;

const tr = (src, reps = []) => {
  let js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const trFile = (p, reps = []) => tr(readFileSync(p, "utf8"), reps);
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;

/* The REAL seam, its auth stubbed exactly as the gift-mail
   harness stubs it. */
const stubAuth = asUrl(`export const supabaseConfigured = () => globalThis.__PD_SB__ === true;`);
const seam = asUrl(
  trFile(`${W}/lib/gift-mail.server.ts`, [['"./auth.supabase"', `"${stubAuth}"`]]),
);

/* The route's remaining imports, stubbed at the seam grain:
   the stubs delegate to globalThis.__OPS__ at call time, so
   each case re-shapes the world without re-importing. The
   gifts stub carries the module's own constants + lockout set
   verbatim (lib/gifts.ts, read at build time). */
const stubNext = asUrl(
  `export const NextResponse = { json: (body, init) => ({ status: init?.status ?? 200, body }) };`,
);
const stubProducts = asUrl(
  `export const productBySlug = (slug) => globalThis.__OPS__.products[slug];`,
);
const stubGifts = asUrl(`
  export const GIFT_PRICE_HELD_STATUS = "held_gift_price";
  export const GIFT_PRODUCT_HELD_STATUS = "held_gift_product";
  export const GIFT_RECIPIENT_HELD_STATUS = "held_gift_recipient";
  const LOCKOUT = new Set(["refunded", "disputed"]);
  export function giftRefundLockout(s) { return typeof s === "string" && LOCKOUT.has(s); }
`);
const stubStore = asUrl(`
  export const resolvePackBuyer = async (input) => globalThis.__OPS__.resolveBuyer(input);
  export const profileDisplayName = async (email) => globalThis.__OPS__.displayName(email);
`);
const stubSupabase = asUrl(`
  export const supabaseAdminConfigured = () => globalThis.__OPS__.adminConfigured === true;
  export const supabaseAdmin = () => globalThis.__OPS__.admin;
`);
const stubObs = asUrl(
  `export const recordOpsError = async (rec) => { globalThis.__OPS__.opsErrors.push(rec); return true; };`,
);

const route = asUrl(
  trFile(`${W}/app/api/internal/ops/resend-gift-delivery/route.ts`, [
    ['from "next/server"', `from "${stubNext}"`],
    ['from "@/lib/products"', `from "${stubProducts}"`],
    ['from "@/lib/gifts"', `from "${stubGifts}"`],
    ['from "@/lib/store.server"', `from "${stubStore}"`],
    ['from "@/lib/supabase.server"', `from "${stubSupabase}"`],
    ['from "@/lib/gift-mail.server"', `from "${seam}"`],
    ['from "@/lib/observability.server"', `from "${stubObs}"`],
  ]),
);
const R = await import(route);

let pass = 0;
let fail = 0;
const check = (name, cond) => {
  if (cond) {
    pass++;
  } else {
    fail++;
    console.log(`FAIL: ${name}`);
  }
};

/* The route + seam narrate failures to console.error by
   design; the harness asserts on answers, not narration. */
const realError = console.error;
console.error = () => {};

const realFetch = globalThis.fetch;
let fetchCalls = [];
const stubFetch = (impl) => {
  fetchCalls = [];
  globalThis.fetch = async (url, init) => {
    fetchCalls.push({ url, init });
    return impl(url, init);
  };
};
const resWith = (status, bodyText) => async () => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => bodyText,
});
const noFetch = async () => {
  throw new Error("fetch must not be called in this case");
};

/* A minimal PostgREST-shaped builder over in-memory rows:
   select().eq().maybeSingle() for the read, update().eq()
   awaited for the marker write — the two chains the route
   runs, at the grain the route runs them. */
class QB {
  constructor(rows) {
    this.rows = rows;
    this.col = null;
    this.val = null;
    this.patch = null;
  }
  select() {
    return this;
  }
  update(patch) {
    this.patch = patch;
    return this;
  }
  eq(col, val) {
    this.col = col;
    this.val = val;
    return this;
  }
  async maybeSingle() {
    const OPS = globalThis.__OPS__;
    if (OPS.readError) return { data: null, error: OPS.readError };
    const r = this.rows.find((x) => String(x[this.col]) === String(this.val));
    return { data: r ?? null, error: null };
  }
  then(res, rej) {
    const OPS = globalThis.__OPS__;
    const r = this.rows.find((x) => String(x[this.col]) === String(this.val));
    if (r && this.patch) Object.assign(r, this.patch);
    return Promise.resolve({ error: OPS.writeError ?? null }).then(res, rej);
  }
}

const OPS = () => globalThis.__OPS__;
function resetOps() {
  globalThis.__OPS__ = {
    adminConfigured: true,
    admin: null,
    readError: null,
    writeError: null,
    opsErrors: [],
    profiles: {},
    displayNames: {},
    products: {
      "driver-operator-guide": {
        name: "Driver/Operator Guide",
        blurb: "The complete driver/operator study guide. Built from the book.",
      },
    },
    resolveBuyer: (input) => OPS().profiles[input.userEmail.trim().toLowerCase()] ?? null,
    displayName: (email) => OPS().displayNames[email.trim().toLowerCase()] ?? null,
  };
}
const setOrders = (rows) => {
  OPS().admin = { from: () => new QB(rows) };
};

const giftRow = (over = {}) => ({
  id: "ORDER-1",
  product_slug: "driver-operator-guide",
  status: "paid",
  raw: {
    via: "lemonsqueezy",
    gift: true,
    user_email: "recipient@example.test",
    recipient_name: "Recipient",
    recipient_email: "recipient@example.test",
    purchaser_email: "giver@example.test",
  },
  ...over,
});

const SECRET = "ops-secret-1";
const arm = () => {
  process.env.OPS_RESEND_SECRET = SECRET;
};
const disarm = () => {
  delete process.env.OPS_RESEND_SECRET;
};
const wireSender = () => {
  process.env.RESEND_API_KEY = "key-1";
  process.env.RESEND_FROM = "HereToHelp@thepreventiondesk.com";
  globalThis.__PD_SB__ = true;
};
const ARMED = { "x-ops-secret": SECRET };
const post = (body, headers = {}) =>
  R.POST(
    new Request("http://ops.invalid/api/internal/ops/resend-gift-delivery", {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

/* A — not armed. */
resetOps();
disarm();
setOrders([giftRow()]);
stubFetch(noFetch);
{
  const r = await post({ orderId: "ORDER-1" }, ARMED);
  check("A: secret unset → 503", r.status === 503);
  check("A: body is not_armed", r.body?.error === "not_armed");
  check("A: no send attempted", fetchCalls.length === 0);
}

/* B — unauthorized. */
arm();
{
  const r1 = await post({ orderId: "ORDER-1" });
  check("B: no header → 401 unauthorized", r1.status === 401 && r1.body?.error === "unauthorized");
  const r2 = await post({ orderId: "ORDER-1" }, { "x-ops-secret": "wrong-secret" });
  check("B: wrong secret → 401 unauthorized", r2.status === 401 && r2.body?.error === "unauthorized");
  check("B: no send attempted", fetchCalls.length === 0);
}

/* C — bad body. */
{
  const r1 = await post("this is not json", ARMED);
  check("C: unparseable body → 400 bad_request", r1.status === 400 && r1.body?.error === "bad_request");
  const r2 = await post({}, ARMED);
  check("C: missing orderId → 400 bad_request", r2.status === 400 && r2.body?.error === "bad_request");
  const r3 = await post({ orderId: 42 }, ARMED);
  check("C: non-string orderId → 400 bad_request", r3.status === 400 && r3.body?.error === "bad_request");
  const r4 = await post({ orderId: "   " }, ARMED);
  check("C: blank orderId → 400 bad_request", r4.status === 400 && r4.body?.error === "bad_request");
}

/* D — unknown order. */
resetOps();
arm();
setOrders([]);
{
  const r = await post({ orderId: "ORDER-9" }, ARMED);
  check("D: unknown id → 404 order_not_found", r.status === 404 && r.body?.error === "order_not_found");
  check("D: no send attempted", fetchCalls.length === 0);
}

/* E — the one closed 404: non-gift · held · refunded. */
{
  const plain = giftRow();
  delete plain.raw.gift;
  setOrders([plain]);
  const r1 = await post({ orderId: "ORDER-1" }, ARMED);
  check("E: a non-gift row → 404", r1.status === 404 && r1.body?.error === "order_not_found");

  setOrders([giftRow({ status: "held_gift_price" })]);
  const r2 = await post({ orderId: "ORDER-1" }, ARMED);
  check("E: a held gift → 404 (no delivery was ever attempted)", r2.status === 404 && r2.body?.error === "order_not_found");

  setOrders([giftRow({ status: "refunded" })]);
  const r3 = await post({ orderId: "ORDER-1" }, ARMED);
  check("E: a refunded gift → 404 (the refund lockout)", r3.status === 404 && r3.body?.error === "order_not_found");
  check("E: no send attempted", fetchCalls.length === 0);
}

/* F — already delivered: the marker answers, the seam rests. */
{
  const row = giftRow();
  row.raw.gift_mail_delivery = {
    state: "delivered",
    at: "2026-11-12T21:00:00.000Z",
    channel: "resend",
    kind: "gift-account",
    via: "ops-resend",
  };
  setOrders([row]);
  const r = await post({ orderId: "ORDER-1" }, ARMED);
  check("F: delivered marker → 200 already_delivered", r.status === 200 && r.body?.status === "already_delivered");
  check("F: no send attempted", fetchCalls.length === 0);
  check("F: ops stays silent", OPS().opsErrors.length === 0);
}

/* G — store unavailable: no send on a partial read. */
{
  OPS().readError = { message: "connection reset" };
  setOrders([giftRow()]);
  const r1 = await post({ orderId: "ORDER-1" }, ARMED);
  check("G: order read error → 500 store_unavailable", r1.status === 500 && r1.body?.error === "store_unavailable");
  OPS().readError = null;
  OPS().adminConfigured = false;
  const r2 = await post({ orderId: "ORDER-1" }, ARMED);
  check("G: service key unset → 500 store_unavailable", r2.status === 500 && r2.body?.error === "store_unavailable");
  check("G: no send attempted", fetchCalls.length === 0);
  OPS().adminConfigured = true;
}

/* H — sent, account variant; the marker closes the loop. */
resetOps();
arm();
wireSender();
{
  const row = giftRow();
  setOrders([row]);
  OPS().profiles["recipient@example.test"] = { id: "user-1", email: "recipient@example.test" };
  OPS().displayNames["giver@example.test"] = "Giver Name";
  stubFetch(resWith(200, JSON.stringify({ id: "em_1" })));
  const r = await post({ orderId: "ORDER-1" }, ARMED);
  check("H: delivered → 200 sent", r.status === 200 && r.body?.status === "sent");
  check("H: exactly one send", fetchCalls.length === 1);
  check(
    "H: the send carries the leg's idempotency key (gift-<orderId>)",
    fetchCalls[0]?.init.headers["Idempotency-Key"] === "gift-ORDER-1",
  );
  const sent = JSON.parse(fetchCalls[0]?.init.body ?? "{}");
  check("H: the send addresses the recipient", sent.to === "recipient@example.test");
  check("H: the account variant (the sign-in door)", typeof sent.text === "string" && sent.text.includes("/login"));
  check("H: the giver line names the purchaser's display name", sent.subject?.startsWith("Giver Name sent you Driver/Operator Guide") === true);
  const marker = row.raw.gift_mail_delivery;
  check("H: the row records the delivery", marker?.state === "delivered");
  check("H: the marker carries kind + channel + via", marker?.kind === "gift-account" && marker?.channel === "resend" && marker?.via === "ops-resend");
  check("H: the row's recorded facts did not move", row.raw.recipient_email === "recipient@example.test" && row.status === "paid");
  check("H: ops stays silent on success", OPS().opsErrors.length === 0);

  stubFetch(noFetch);
  const r2 = await post({ orderId: "ORDER-1" }, ARMED);
  check("H: a second POST → already_delivered", r2.status === 200 && r2.body?.status === "already_delivered");
  check("H: no second send", fetchCalls.length === 0);
}

/* I — sent, signup variant. */
{
  const row = giftRow();
  setOrders([row]);
  OPS().profiles = {};
  stubFetch(resWith(200, JSON.stringify({ id: "em_2" })));
  const r = await post({ orderId: "ORDER-1" }, ARMED);
  check("I: delivered → 200 sent", r.status === 200 && r.body?.status === "sent");
  const sent = JSON.parse(fetchCalls[0]?.init.body ?? "{}");
  check("I: the signup variant (the create-account door)", typeof sent.text === "string" && sent.text.includes("/signup"));
  check("I: the marker carries kind gift-signup", row.raw.gift_mail_delivery?.kind === "gift-signup");
}

/* J — refused: the instrumented inscription, the 502 tail. */
{
  const row = giftRow();
  setOrders([row]);
  stubFetch(
    resWith(403, JSON.stringify({ name: "validation_error", message: "The domain is not verified." })),
  );
  const r = await post({ orderId: "ORDER-1" }, ARMED);
  check("J: refused → 502", r.status === 502);
  check("J: body names the refusal", r.body?.status === "refused");
  check(
    "J: the answer's detail is the inscribed tail",
    r.body?.detail === 'channel=resend-error http=403 provider=validation_error msg="The domain is not verified."',
  );
  check("J: exactly one ops inscription", OPS().opsErrors.length === 1);
  const rec = OPS().opsErrors[0] ?? {};
  check("J: the inscription is the leg's own (scope · operation)", rec.scope === "gift-mail" && rec.operation === "delivery");
  check(
    "J: the inscribed detail is the standing wording + the instrumented tail",
    rec.detail ===
      'gift delivery for order ORDER-1 (driver-operator-guide) to the recipient was not delivered; the grant stands and the delivery is re-sendable from the ops record; channel=resend-error http=403 provider=validation_error msg="The domain is not verified."',
  );
  check("J: no marker written on a refusal", row.raw.gift_mail_delivery === undefined);
}

console.error = realError;
globalThis.fetch = realFetch;
disarm();
console.log(`ops-resend-harness: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
