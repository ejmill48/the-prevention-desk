// Free-Door Machinery harness (Idea Runs #2 + #7, Oct 26, 2026).
// Part A — Tab Map capture wiring: the REAL launch-list route
// (transpiled in-memory, next/server stubbed, both outbound fetches
// stubbed at the fetch layer, gate-klaviyo-bridge-harness pattern)
// receives the Tab Map door's exact form shape and must (a) store
// the signup in launch_list with source "tab-map" + cert_interest
// "Fire Inspector I", (b) fire exactly one fresh Klaviyo subscribe
// (the bridge posture), (c) answer 303 → /cert/fi1/tab-map?l=1.
// Plus: an unrecognized source still falls back to "gate" (the
// widening changed nothing else on the rail).
// Part B — Lookup Benchmark math: the REAL lib/lookup-benchmark.ts
// aggregator over fixture rows (test-only, constructed here, never
// served): exact medians/accuracy on a publishable cell · the n=9
// vs n=10 boundary · differencing resistance (published cells are
// byte-identical whether a suppressed neighbour holds 0 or 9 runs;
// the report carries NO totals and no field from which a suppressed
// cell's median or run count could be derived) · empty state.
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };

/* ── Part A — capture wiring ─────────────────────────────────────── */
process.env.LAUNCH_LIST_SUPABASE_URL = "https://stub-supabase.test";
process.env.LAUNCH_LIST_SUPABASE_ANON_KEY = "stub-anon-key";
process.env.KLAVIYO_PRIVATE_API_KEY = "stub-klaviyo-key";

let fetchCalls = [];
globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  fetchCalls.push({ url: u, init });
  const respond = (status, body) => ({ status, text: async () => body, json: async () => (body ? JSON.parse(body) : {}) });
  if (u.includes("/rest/v1/launch_list")) return respond(201, "");
  if (u.includes("a.klaviyo.com")) return respond(202, "");
  throw new Error(`harness: unexpected fetch to ${u}`);
};
const realError = console.error;
console.error = () => {};

const nextServerStub = `data:text/javascript;base64,${Buffer.from(
  `export const NextResponse = {
     redirect(url, status) {
       const r = new Response(null, { status });
       Object.defineProperty(r, "location", { value: String(url) });
       return r;
     },
   };`, "utf8").toString("base64")}`;
let routeJs = ts.transpileModule(
  readFileSync(`${W}/app/api/launch-list/route.ts`, "utf8"),
  { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } },
).outputText;
routeJs = routeJs.split('from "next/server"').join(`from "${nextServerStub}"`);
const route = await import(`data:text/javascript;base64,${Buffer.from(routeJs, "utf8").toString("base64")}`);

async function postForm(fields) {
  fetchCalls = [];
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  const req = new Request("https://rig.test/cert/fi1/tab-map", { method: "POST", body: form });
  return route.POST(req);
}

// The Tab Map door's exact submitted shape (components/TabMapCapture.tsx).
const resp = await postForm({
  next: "/cert/fi1/tab-map", source: "tab-map", cert_interest: "Fire Inspector I",
  website: "", email: "Candidate@Example.com",
});
check("A1 tab-map submit answers 303", resp.status === 303);
check("A2 redirect returns to the door with ?l=1", String(resp.location ?? "").includes("/cert/fi1/tab-map") && String(resp.location ?? "").includes("l=1"), String(resp.location ?? ""));
const storeCall = fetchCalls.find((c) => c.url.includes("/rest/v1/launch_list"));
check("A3 exactly one launch_list store call", fetchCalls.filter((c) => c.url.includes("/rest/v1/launch_list")).length === 1);
const stored = storeCall ? JSON.parse(storeCall.init.body) : {};
check("A4 stored source is tab-map", stored.source === "tab-map", JSON.stringify(stored));
check("A5 stored cert_interest is Fire Inspector I", stored.cert_interest === "Fire Inspector I");
check("A6 stored email is the signup, lowercased", stored.email === "candidate@example.com");
const bridgeCall = fetchCalls.find((c) => c.url.includes("a.klaviyo.com"));
check("A7 exactly one Klaviyo bridge call rides the store", fetchCalls.filter((c) => c.url.includes("a.klaviyo.com")).length === 1);
const bridgeBody = bridgeCall ? JSON.parse(bridgeCall.init.body) : {};
check("A8 bridge payload is a fresh subscribe to WyLvUY (no consented_at, no historical_import)",
  bridgeBody?.data?.relationships?.list?.data?.id === "WyLvUY" &&
  !JSON.stringify(bridgeBody).includes("consented_at") &&
  !JSON.stringify(bridgeBody).includes("historical_import"));
check("A9 bridge custom_source names the tab-map door", String(bridgeBody?.data?.attributes?.custom_source ?? "").includes("tab-map"));

// Rail regression: an unrecognized source still falls back to "gate".
const resp2 = await postForm({ next: "/", source: "bogus", email: "other@example.com", website: "" });
const store2 = fetchCalls.find((c) => c.url.includes("/rest/v1/launch_list"));
check("A10 unrecognized source still falls back to gate", store2 ? JSON.parse(store2.init.body).source === "gate" : false);
check("A11 fallback submit still answers success", resp2.status === 303 && String(resp2.location ?? "").includes("l=1"));
console.error = realError;

/* ── Part B — benchmark math ─────────────────────────────────────── */
const benchJs = ts.transpileModule(
  readFileSync(`${W}/lib/lookup-benchmark.ts`, "utf8"),
  { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } },
).outputText;
const B = await import(`data:text/javascript;base64,${Buffer.from(benchJs, "utf8").toString("base64")}`);

const DOMAINS = ["General Inspection Administration", "General Provisions for Fire Safety", "Occupancies", "Regulated Materials and Processes"];
const domainOf = (id) => (id.startsWith("a-") ? DOMAINS[0] : id.startsWith("b-") ? DOMAINS[1] : id.startsWith("c-") ? DOMAINS[2] : id.startsWith("d-") ? DOMAINS[3] : null);
// One fixture run: 2 items in `dom` (prefix p): one correct at t1, one wrong at t2.
const run = (p, t1, t2, domItems = 2) => ({
  at: "2026-10-26T00:00:00.000Z",
  items: Array.from({ length: domItems }, (_, i) => ({ itemId: `${p}-${i}`, correct: i === 0, timeSec: i === 0 ? t1 : t2 })),
});

// B1 — empty state: no rows → every cell suppressed, no numbers anywhere.
const empty = B.aggregateBenchmark([], DOMAINS, domainOf);
check("B1 empty rows → state empty", empty.state === "empty");
check("B2 empty report carries no numbers at all", !/"medianTimeCorrectSec":\s*[0-9]|"runs":\s*[0-9]|"accuracyPct":\s*[0-9]/.test(JSON.stringify(empty)));

// B2 — exactness on a publishable cell: 10 runs in domain A,
// correct times 10,20,...,100 → median 55; accuracy 10/20 = 50%.
const rowsA10 = Array.from({ length: 10 }, (_, i) => run("a", (i + 1) * 10, 999));
const repA = B.aggregateBenchmark(rowsA10, DOMAINS, domainOf);
const cellA = repA.cells[0];
check("B3 10 runs → cell publishes", cellA.suppressed === false && cellA.runs === 10);
check("B4 median-on-correct exact (55)", cellA.medianTimeCorrectSec === 55, String(cellA.medianTimeCorrectSec));
check("B5 accuracy exact (50%)", cellA.accuracyPct === 50, String(cellA.accuracyPct));
check("B6 untouched domains stay suppressed; state thin", repA.state === "thin" && repA.cells.slice(1).every((c) => c.suppressed));

// B3 — boundary: 9 runs suppress (with NO count), the 10th publishes.
const repA9 = B.aggregateBenchmark(rowsA10.slice(0, 9), DOMAINS, domainOf);
check("B7 n=9 → suppressed", repA9.cells[0].suppressed === true);
check("B8 n=9 cell leaks no count and no stats", repA9.cells[0].runs === null && repA9.cells[0].medianTimeCorrectSec === null && repA9.cells[0].accuracyPct === null);

// B4 — differencing resistance: published A is byte-identical whether
// suppressed neighbour B holds 0 or 9 runs; and the whole report has
// no totals field from which B could be recovered by subtraction.
const rowsB9 = Array.from({ length: 9 }, (_, i) => run("b", 42 + i, 7));
const repAB = B.aggregateBenchmark([...rowsA10, ...rowsB9], DOMAINS, domainOf);
check("B9 published neighbour byte-identical with 0 vs 9 suppressed runs behind B",
  JSON.stringify(repAB.cells[0]) === JSON.stringify(cellA));
check("B10 report carries no totals (no totalRuns / total / overall fields)",
  !("totalRuns" in repAB) && !("total" in repAB) && !("overall" in repAB) && !("consentedRuns" in repAB));
check("B11 suppressed neighbour's median (46) appears nowhere in the report",
  !JSON.stringify(repAB).includes('"medianTimeCorrectSec":46'));
check("B12 suppressed neighbour's run count appears nowhere as its runs value",
  repAB.cells[1].runs === null && !JSON.stringify(repAB.cells[1]).includes("9"));

// B5 — state ready when every domain publishes.
const rowsAll = [
  ...rowsA10,
  ...Array.from({ length: 10 }, () => run("b", 30, 5)),
  ...Array.from({ length: 10 }, () => run("c", 30, 5)),
  ...Array.from({ length: 10 }, () => run("d", 30, 5)),
];
const repAll = B.aggregateBenchmark(rowsAll, DOMAINS, domainOf);
check("B13 all domains ≥ floor → state ready, none suppressed", repAll.state === "ready" && repAll.cells.every((c) => !c.suppressed));

// B6 — unresolvable items never count (cannot be placed, cannot leak in).
const rowsJunk = [...rowsA10, { at: "2026-10-26T00:00:00.000Z", items: [{ itemId: "zz-1", correct: true, timeSec: 1 }] }];
const repJunk = B.aggregateBenchmark(rowsJunk, DOMAINS, domainOf);
check("B14 unresolvable item changes nothing", JSON.stringify(repJunk.cells[0]) === JSON.stringify(cellA));

console.log(`free-door-machinery: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
