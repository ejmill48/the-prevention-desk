// Gate → Klaviyo bridge harness (Oct 26, 2026).
// Proves the bridge wired into app/api/launch-list/route.ts with BOTH
// outbound calls stubbed at the fetch layer (PostgREST store + Klaviyo
// subscribe). The route module is transpiled in-memory (cite-harness
// pattern); its only import, next/server, is replaced with a minimal
// NextResponse.redirect stub so the module runs under plain node.
// Cases: (a) insert success → exactly one subscribe call, payload =
// signup email + list WyLvUY, fresh-subscribe shape (no consented_at,
// no historical_import — Klaviyo's schema rejects consented_at unless
// the job is a historical import, and an import would not fire the
// flow; fresh consent is stamped by Klaviyo at processing time),
// private-key auth header, key never in the payload; (b) insert failure
// (500, and duplicate-without-23505) → zero subscribe calls, route's
// normal failure answer unchanged; (c) Klaviyo 500 and Klaviyo network
// throw → route still answers its normal success, failure logged with
// the signup email; (d) key absent → route still succeeds, zero calls,
// skip logged. Plus: duplicate signup (409 + 23505) → success answer,
// no second subscribe (already captured); honeypot → success, no
// store, no subscribe.
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();

// ---- env (set before the route module is imported) -----------------
const BASE_ENV = {
  LAUNCH_LIST_SUPABASE_URL: "https://stub-supabase.test",
  LAUNCH_LIST_SUPABASE_ANON_KEY: "stub-anon-key",
  KLAVIYO_PRIVATE_API_KEY: "pk_test_bridge_harness_key",
};
for (const [k, v] of Object.entries(BASE_ENV)) process.env[k] = v;

// ---- fetch stub -----------------------------------------------------
let storeBehavior = { status: 201, body: "" };
let klaviyoBehavior = { status: 202, body: "" };
let fetchCalls = [];
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  fetchCalls.push({ url: u, init });
  const respond = (status, body) => ({
    status,
    text: async () => body,
    json: async () => (body ? JSON.parse(body) : {}),
  });
  if (u.includes("/rest/v1/launch_list")) {
    if (storeBehavior.throw) throw new Error("stub store network failure");
    return respond(storeBehavior.status, storeBehavior.body);
  }
  if (u.includes("a.klaviyo.com")) {
    if (klaviyoBehavior.throw) throw new Error("stub klaviyo network failure");
    return respond(klaviyoBehavior.status, klaviyoBehavior.body);
  }
  throw new Error(`harness: unexpected fetch to ${u}`);
};

// ---- console.error capture (bridge failures must be logged) --------
let errorLines = [];
const realError = console.error;
console.error = (...args) => {
  errorLines.push(args.map(String).join(" "));
};

// ---- import the route with next/server stubbed ----------------------
const nextServerStub = `data:text/javascript;base64,${Buffer.from(
  `export const NextResponse = {
     redirect(url, status) {
       const r = new Response(null, { status });
       Object.defineProperty(r, "location", { value: String(url) });
       return r;
     },
   };`,
  "utf8",
).toString("base64")}`;
let routeJs = ts.transpileModule(
  readFileSync(`${W}/app/api/launch-list/route.ts`, "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;
routeJs = routeJs.split('"next/server"').join(`"${nextServerStub}"`);
const routeUrl = `data:text/javascript;base64,${Buffer.from(routeJs, "utf8").toString("base64")}`;
const { POST } = await import(routeUrl);

// ---- drive helpers ---------------------------------------------------
let ipCounter = 0;
function signup(email, extra = {}) {
  const fd = new FormData();
  fd.set("email", email);
  fd.set("next", "/");
  for (const [k, v] of Object.entries(extra)) fd.set(k, v);
  ipCounter += 1; // fresh IP per call — the route's rate limit is per-IP
  return POST(
    new Request("http://rig.test/api/launch-list", {
      method: "POST",
      body: fd,
      headers: { "x-forwarded-for": `10.9.8.${ipCounter}` },
    }),
  );
}
const klaviyoCalls = () => fetchCalls.filter((c) => c.url.includes("a.klaviyo.com"));
const storeCalls = () => fetchCalls.filter((c) => c.url.includes("/rest/v1/launch_list"));
function reset(behavior = {}) {
  fetchCalls = [];
  errorLines = [];
  storeBehavior = behavior.store ?? { status: 201, body: "" };
  klaviyoBehavior = behavior.klaviyo ?? { status: 202, body: "" };
  process.env.KLAVIYO_PRIVATE_API_KEY = BASE_ENV.KLAVIYO_PRIVATE_API_KEY;
}

let pass = 0;
let fail = 0;
const check = (name, cond) => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}`); }
};

// (a) insert success → exactly one subscribe call, correct payload ----
reset();
const resA = await signup("Bridge.Buyer@Example.com", { cert_interest: "Fire Inspector I" });
check("(a) route answers the normal success redirect (303 → ?l=1)",
  resA.status === 303 && (resA.location ?? "").includes("l=1"));
check("(a) exactly one store call", storeCalls().length === 1);
check("(a) exactly one Klaviyo subscribe call", klaviyoCalls().length === 1);
const k = klaviyoCalls()[0];
check("(a) subscribe hits the profile-subscription endpoint",
  k.url === "https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs/");
check("(a) POST + private-key auth header + revision header",
  k.init.method === "POST" &&
  k.init.headers.Authorization === `Klaviyo-API-Key ${BASE_ENV.KLAVIYO_PRIVATE_API_KEY}` &&
  typeof k.init.headers.revision === "string" && k.init.headers.revision.length > 0);
const payload = JSON.parse(k.init.body);
const prof = payload.data?.attributes?.profiles?.data?.[0];
check("(a) payload type is profile-subscription-bulk-create-job",
  payload.data?.type === "profile-subscription-bulk-create-job");
check("(a) payload carries the signup email (lowercased by the route)",
  prof?.attributes?.email === "bridge.buyer@example.com");
check("(a) consent is SUBSCRIBED",
  prof?.attributes?.subscriptions?.email?.marketing?.consent === "SUBSCRIBED");
check("(a) NO consented_at in the payload (fresh subscribe — the endpoint rejects the field without historical_import; Klaviyo stamps consent at processing)",
  !("consented_at" in (prof?.attributes?.subscriptions?.email?.marketing ?? {})) &&
  !JSON.stringify(payload).includes("consented_at"));
check("(a) list relationship is the Desk List WyLvUY",
  payload.data?.relationships?.list?.data?.id === "WyLvUY" &&
  payload.data?.relationships?.list?.data?.type === "list");
check("(a) NO historical_import flag anywhere in the payload",
  !JSON.stringify(payload).includes("historical_import"));
check("(a) the API key never appears in the payload",
  !k.init.body.includes(BASE_ENV.KLAVIYO_PRIVATE_API_KEY));

// (b) insert failure → zero subscribe calls ----------------------------
reset({ store: { status: 500, body: "boom" } });
const resB = await signup("fail.store@example.com");
check("(b) store 500 → route's normal failure answer (303 → ?le=2)",
  resB.status === 303 && (resB.location ?? "").includes("le=2"));
check("(b) store 500 → zero Klaviyo calls", klaviyoCalls().length === 0);
reset({ store: { status: 409, body: '{"code":"42501","message":"other constraint"}' } });
const resB2 = await signup("fail.dup@example.com");
check("(b) store 409 without 23505 → failure answer, zero Klaviyo calls",
  (resB2.location ?? "").includes("le=2") && klaviyoCalls().length === 0);

// (c) Klaviyo failure → route still succeeds, failure logged ----------
reset({ klaviyo: { status: 500, body: '{"errors":[{"detail":"server boom"}]}' } });
const resC = await signup("klaviyo.fails@example.com");
check("(c) Klaviyo 500 → route still answers success",
  resC.status === 303 && (resC.location ?? "").includes("l=1"));
check("(c) Klaviyo 500 → failure logged with the signup email for hand-retry",
  errorLines.some((l) => l.includes("klaviyo bridge failed") && l.includes("klaviyo.fails@example.com")));
reset({ klaviyo: { throw: true } });
const resC2 = await signup("klaviyo.down@example.com");
check("(c) Klaviyo network throw → route still answers success, failure logged",
  resC2.status === 303 && (resC2.location ?? "").includes("l=1") &&
  errorLines.some((l) => l.includes("klaviyo bridge failed") && l.includes("klaviyo.down@example.com")));

// (d) key absent → succeeds, skip logged, zero calls -------------------
reset();
delete process.env.KLAVIYO_PRIVATE_API_KEY;
const resD = await signup("no.key@example.com");
check("(d) key absent → route still answers success",
  resD.status === 303 && (resD.location ?? "").includes("l=1"));
check("(d) key absent → zero Klaviyo calls", klaviyoCalls().length === 0);
check("(d) key absent → skip logged, naming the missing env var",
  errorLines.some((l) => l.includes("KLAVIYO_PRIVATE_API_KEY unset")));
check("(d) skip line carries the FULL signup email + the hand-retry instruction (independently actionable, like the failure lines)",
  errorLines.some((l) => l.includes("klaviyo bridge skipped") && l.includes("no.key@example.com") &&
    l.includes("retry by hand: subscribe this email to list WyLvUY")));

// duplicate signup (already captured) → success, no second subscribe --
reset({ store: { status: 409, body: '{"code":"23505","message":"duplicate key"}' } });
const resDup = await signup("already.on@example.com");
check("dup: 409 + 23505 → normal success answer",
  resDup.status === 303 && (resDup.location ?? "").includes("l=1"));
check("dup: no subscribe call (no fresh insert to mirror)", klaviyoCalls().length === 0);

// honeypot → pretend success, nothing stored, nothing bridged ---------
reset();
const resHp = await signup("bot@example.com", { website: "http://spam.example" });
check("honeypot: success answer, zero store calls, zero Klaviyo calls",
  (resHp.location ?? "").includes("l=1") && storeCalls().length === 0 && klaviyoCalls().length === 0);

console.error = realError;
console.log(`\ngate-klaviyo-bridge-harness: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
