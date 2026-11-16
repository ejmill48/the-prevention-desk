// Gift-Mail Instrument — machinery harness (Nov 12, 2026).
// Drives the REAL seam (lib/gift-mail.server.ts) transpiled in
// the estate idiom, with ./auth.supabase stubbed behind a flag
// (globalThis.__PD_SB__) and fetch stubbed per case. Proves the
// instrumented conform (seat order, Nov 12, 2026 — the Part 4
// refusal, ops_errors 3dedf4ba, recorded NOT DELIVERED with
// its cause stranded in the function console): a delivery
// failure's ops detail now inscribes WHY — Resend's HTTP
// status + error class on a refusal, the thrown class on a
// failed send, the missing env half on the no-sender channel —
// while the send's outcomes stand unchanged: delivered stays
// delivered, refused stays refused, and the dev capture still
// captures exactly once per message id.
// Suites:
//   A. wired + Resend 200 → delivered (channel "resend"),
//      and the fetch carried the idempotency key
//   B. wired + Resend 403, Resend-shaped JSON {name, message}
//      → resend-error; the detail (built by the production
//      giftDeliveryFailureDetail) carries http=403 +
//      provider=validation_error + the provider message;
//      the message is one-lined, de-quoted, truncated at 200
//   C. wired + Resend 500, non-JSON body → provider class
//      "unparseable-body"; the raw body reaches no record
//   D. wired + Resend 422, JSON without a name → provider
//      class "unnamed-body", its message still carried
//   E. wired + fetch throws a TypeError → thrown=TypeError
//   F. no key (production-shaped) → no-sender,
//      missing=RESEND_API_KEY; fetch never called
//   G. key standing, From absent (production-shaped) →
//      no-sender, missing=RESEND_FROM; fetch never called
//   H. no env + dev-shaped → dev-capture delivered, captured
//      once (the idempotent re-entry stands)
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const DIR = mkdtempSync(join(tmpdir(), "gift-mail-"));
process.env.PD_DEVDB_DIR = DIR;

const tr = (f, reps = []) => {
  let js = ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;

const stubAuth = asUrl(`export const supabaseConfigured = () => globalThis.__PD_SB__ === true;`);
const mail = asUrl(tr("gift-mail.server.ts", [['"./auth.supabase"', `"${stubAuth}"`]]));
const M = await import(mail);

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

/* The seam narrates its failures to console.error by design;
   the harness asserts on results, not on the narration. */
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
const setEnv = (kv) => {
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM;
  for (const [k, v] of Object.entries(kv)) process.env[k] = v;
};
const sb = (on) => {
  globalThis.__PD_SB__ = on;
};

const message = M.buildGiftAccountMail({
  messageId: "gift-harness-1",
  to: "recipient@example.test",
  recipientName: "Recipient",
  productName: "Driver/Operator Guide",
  productWhatItIs: null,
  giverName: "Giver",
  giftMessage: null,
  nowIso: "2026-11-12T20:20:28.000Z",
});
const detail = (r) => M.giftDeliveryFailureDetail("ORDER-1", "driver-operator-guide", r);
const WORDING =
  "gift delivery for order ORDER-1 (driver-operator-guide) to the recipient was not delivered; the grant stands and the delivery is re-sendable from the ops record; ";

/* A — delivered, unchanged. */
setEnv({ RESEND_API_KEY: "key-1", RESEND_FROM: "HereToHelp@thepreventiondesk.com" });
sb(true);
stubFetch(resWith(200, JSON.stringify({ id: "em_1" })));
{
  const r = await M.sendGiftMail(message);
  check("A: Resend 200 → delivered", r.delivered === true);
  check("A: channel is resend", r.channel === "resend");
  check("A: messageId rides through", r.messageId === "gift-harness-1");
  check(
    "A: the fetch carried the Idempotency-Key (the send itself unchanged)",
    fetchCalls.length === 1 && fetchCalls[0].init.headers["Idempotency-Key"] === "gift-harness-1",
  );
  check("A: a delivered result's diagnostic is the bare channel", M.giftMailFailureDiagnostic(r) === "channel=resend");
}

/* B — refused 403, Resend-shaped body. */
stubFetch(resWith(403, JSON.stringify({ name: "validation_error", message: "The domain is not verified." })));
{
  const r = await M.sendGiftMail(message);
  check("B: 403 → not delivered", r.delivered === false && r.channel === "resend-error");
  check("B: httpStatus inscribed", r.httpStatus === 403);
  check("B: providerError is the body's name", r.providerError === "validation_error");
  check("B: providerMessage carried", r.providerMessage === "The domain is not verified.");
  const d = detail(r);
  check("B: detail keeps the standing wording", d.startsWith(WORDING));
  check(
    "B: detail carries http + provider + msg",
    d === `${WORDING}channel=resend-error http=403 provider=validation_error msg="The domain is not verified."`,
  );
}
stubFetch(
  resWith(403, JSON.stringify({ name: "validation_error", message: `bad "quoted"\n${"x".repeat(300)}` })),
);
{
  const r = await M.sendGiftMail(message);
  check("B2: provider message truncated at 200", typeof r.providerMessage === "string" && r.providerMessage.length === 200);
  check("B2: provider message one-lined + de-quoted", !/["\n]/.test(r.providerMessage ?? ""));
  const d = detail(r);
  check("B2: the raw body never reaches the detail", !d.includes("x".repeat(201)));
}

/* C — refused 500, non-JSON body. */
stubFetch(resWith(500, "<html><body>Internal Server Error</body></html>"));
{
  const r = await M.sendGiftMail(message);
  check("C: 500 → not delivered (resend-error)", r.delivered === false && r.channel === "resend-error");
  check("C: httpStatus inscribed", r.httpStatus === 500);
  check("C: provider class is unparseable-body", r.providerError === "unparseable-body");
  check("C: no providerMessage invented", r.providerMessage === undefined);
  check(
    "C: detail carries http=500 provider=unparseable-body",
    detail(r) === `${WORDING}channel=resend-error http=500 provider=unparseable-body`,
  );
  check("C: the raw body reaches no record", !detail(r).includes("Internal Server Error"));
}

/* D — refused 422, JSON without a name. */
stubFetch(resWith(422, JSON.stringify({ message: "Recipient address is invalid." })));
{
  const r = await M.sendGiftMail(message);
  check("D: provider class is unnamed-body", r.providerError === "unnamed-body");
  check(
    "D: detail carries http=422 provider=unnamed-body + its message",
    detail(r) === `${WORDING}channel=resend-error http=422 provider=unnamed-body msg="Recipient address is invalid."`,
  );
}

/* E — the send throws. */
stubFetch(async () => {
  throw new TypeError("fetch failed");
});
{
  const r = await M.sendGiftMail(message);
  check("E: a thrown send → not delivered (resend-error)", r.delivered === false && r.channel === "resend-error");
  check("E: errorClass is the exception's class", r.errorClass === "TypeError");
  check("E: no httpStatus on a throw", r.httpStatus === undefined);
  check("E: detail carries thrown=TypeError", detail(r) === `${WORDING}channel=resend-error thrown=TypeError`);
}

/* F — no key, production-shaped. */
setEnv({});
sb(true);
stubFetch(async () => {
  throw new Error("fetch must not be called on the no-sender channel");
});
{
  const r = await M.sendGiftMail(message);
  check("F: no key → not delivered (no-sender)", r.delivered === false && r.channel === "no-sender");
  check("F: missing is RESEND_API_KEY", r.missing === "RESEND_API_KEY");
  check("F: fetch never called", fetchCalls.length === 0);
  check("F: detail carries missing=RESEND_API_KEY", detail(r) === `${WORDING}channel=no-sender missing=RESEND_API_KEY`);
}

/* G — key standing, From absent, production-shaped. */
setEnv({ RESEND_API_KEY: "key-1" });
{
  const r = await M.sendGiftMail(message);
  check("G: key without From → not delivered (no-sender)", r.delivered === false && r.channel === "no-sender");
  check("G: missing is RESEND_FROM", r.missing === "RESEND_FROM");
  check("G: fetch never called", fetchCalls.length === 0);
  check("G: detail carries missing=RESEND_FROM", detail(r) === `${WORDING}channel=no-sender missing=RESEND_FROM`);
}

/* H — dev-shaped: the capture still captures, once. */
setEnv({});
sb(false);
{
  const r1 = await M.sendGiftMail(message);
  check("H: dev-shaped → delivered to capture", r1.delivered === true && r1.channel === "dev-capture");
  const r2 = await M.sendGiftMail(message);
  check("H: re-entry still delivered", r2.delivered === true && r2.channel === "dev-capture");
  const captured = await M.readGiftMailCapture();
  check("H: captured exactly once", captured.length === 1 && captured[0].messageId === "gift-harness-1");
}

console.error = realError;
globalThis.fetch = realFetch;
console.log(`gift-mail-harness: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
