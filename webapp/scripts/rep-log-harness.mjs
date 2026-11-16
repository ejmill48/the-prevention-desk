// CURE-08 — Skills Check rep log drive harness (Oct 30, 2026).
//
// Drives the rep log the way a member's browser drives it: real
// HTTP against a running build's member door
// (POST/GET /api/practicals/reps) plus the dev-fenced tally read
// (/api/dev/rep-log/tally). Personas ride the dev session cookies
// (pd_session / pd_ent, base64url JSON — the dev access seam's own
// shape), so the insider derivation is exercised on its three
// limbs: owner/domain/admin-source are insider; a plain member and
// a purchasing member are not.
//
// Usage: node scripts/rep-log-harness.mjs [full|persist]
//   full    — negatives, the full lifecycle, tally, read-backs.
//   persist — read-backs + tally totals only (run after a server
//             restart to prove the log persisted where it says).
// Base URL: REPLOG_BASE (default http://127.0.0.1:5329).

const BASE = process.env.REPLOG_BASE ?? "http://127.0.0.1:5329";
const PHASE = process.argv[2] ?? "full";

const b64url = (v) => Buffer.from(JSON.stringify(v), "utf8").toString("base64url");
const cookiesFor = (user, entitlements) => {
  const parts = [`pd_session=${b64url({ id: user.id, email: user.email })}`];
  if (entitlements) parts.push(`pd_ent=${b64url(entitlements)}`);
  return parts.join("; ");
};

const A = { id: "cure08-member-a", email: "member.a@example.com" };
const B = { id: "cure08-member-b", email: "qa@thepreventiondesk.com" };
const C = { id: "cure08-member-c", email: "member.c@example.org" };
const D = { id: "cure08-member-d", email: "reviewer.d@example.net" };
const COOKIE = {
  A: cookiesFor(A, null),
  B: cookiesFor(B, null),
  C: cookiesFor(C, [{ productSlug: "ff1-guide", source: "purchase" }]),
  D: cookiesFor(D, [{ productSlug: "ff1-guide", source: "admin" }]),
};

let pass = 0, fail = 0;
const check = (name, cond, extra = "") => {
  if (cond) pass++; else fail++;
  console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? ` — ${extra}` : ""}`);
};

async function req(method, pathName, { cookie, body } = {}) {
  const res = await fetch(`${BASE}${pathName}`, {
    method,
    headers: {
      ...(cookie ? { cookie } : {}),
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await res.json(); } catch { /* named by the status checks */ }
  return { status: res.status, json };
}
const post = (who, body) => req("POST", "/api/practicals/reps", { cookie: COOKIE[who], body });
const getOwn = (who) => req("GET", "/api/practicals/reps", { cookie: COOKIE[who] });

const SHEET = "hma-1";
const PATHWAY = "hazmat-awareness";

async function readBacksAndTally() {
  const a = await getOwn("A");
  check("A read-back: 200 with its 7 events", a.status === 200 && a.json?.events?.length === 7,
    `status ${a.status}, events ${a.json?.events?.length}`);
  const kinds = (a.json?.events ?? []).map((e) => e.kind).join(",");
  check("A read-back: events in the rep's life order",
    kinds === "rep_opened,rep_completed,drill_prescribed,rep_completed,rep_completed,rep_opened,rep_completed", kinds);
  check("A read-back: every event is A's and non-insider",
    (a.json?.events ?? []).every((e) => e.memberKey === A.id && e.insider === false));
  const broke = (a.json?.events ?? [])[1];
  check("A read-back: the not-clean rep's break steps stored as sorted numbers only",
    broke?.outcome === "not-clean" && JSON.stringify(broke?.breakSteps) === "[3,7]",
    JSON.stringify(broke?.breakSteps));
  check("A read-back: no event carries a free-text field",
    (a.json?.events ?? []).every((e) => !("critique" in e) && !("note" in e) && !("text" in e)));

  const b = await getOwn("B");
  check("B read-back: 1 event, insider by the Desk-domain limb",
    b.status === 200 && b.json?.events?.length === 1 && b.json.events[0].insider === true);
  const d = await getOwn("D");
  check("D read-back: 1 event, insider by the admin-grant limb",
    d.status === 200 && d.json?.events?.length === 1 && d.json.events[0].insider === true);
  const c = await getOwn("C");
  check("C read-back: 2 events, a purchase grant is NOT insider",
    c.status === 200 && c.json?.events?.length === 2 && c.json.events.every((e) => e.insider === false));

  const t = await req("GET", "/api/dev/rep-log/tally");
  const tally = t.json?.tally;
  check("tally: 200 on the dev face", t.status === 200 && t.json?.ok === true && tally?.face === "dev-json",
    `status ${t.status}`);
  if (!tally) return;
  check("tally totals: 11 events (5 opened · 5 completed · 1 drill)",
    tally.totals.events === 11 && tally.totals.repOpened === 5 &&
    tally.totals.repCompleted === 5 && tally.totals.drillPrescribed === 1,
    JSON.stringify(tally.totals));
  check("tally totals: insider events labeled (2), mental events labeled (2)",
    tally.totals.insiderEvents === 2 && tally.totals.mentalEvents === 2);
  check("tally pool: first non-insider openers only — 2 of cap 30, none past cap",
    tally.pool.openers === 2 && tally.pool.cap === 30 && tally.totals.openersPastPoolCap === 0);
  const cell = tally.completion.bySheet[SHEET];
  check("tally completion hma-1 (physical only): opened 2 · completed 4 · event ratio 2 · member rate 1",
    cell?.opened === 2 && cell?.completed === 4 && cell?.eventRatio === 2 &&
    cell?.openers === 2 && cell?.completers === 2 && cell?.openerCompletionRate === 1,
    JSON.stringify(cell));
  check("tally completion pooled matches the sheet cell (only hma-1 counts)",
    tally.completion.pooled.opened === 2 && tally.completion.pooled.completed === 4 &&
    tally.completion.pooled.openerCompletionRate === 1);
  const mentalCell = tally.completion.bySheet["hma-2"];
  check("tally completion hma-2: the mental rep is recorded but never counted (opened 0)",
    mentalCell !== undefined && mentalCell.opened === 0 && mentalCell.completed === 0 &&
    mentalCell.eventRatio === null,
    JSON.stringify(mentalCell));
  check("tally second-clean return: 2 pairs with a first completion, 1 returner, rate 0.5",
    tally.secondCleanReturn.pairsWithFirstCompletion === 2 &&
    tally.secondCleanReturn.returnerPairs === 1 && tally.secondCleanReturn.rate === 0.5,
    JSON.stringify(tally.secondCleanReturn));
  check("tally most-failed lines: step 3 ×1 and step 7 ×1, aggregate only",
    JSON.stringify(tally.mostFailedLines) === JSON.stringify([{ step: 3, breaks: 1 }, { step: 7, breaks: 1 }]),
    JSON.stringify(tally.mostFailedLines));
}

if (PHASE === "full") {
  // The fences first: nothing records without an account, and the
  // grammar refuses what the requirements note forbids.
  const anon = await req("POST", "/api/practicals/reps", {
    body: { kind: "rep_opened", sheetId: SHEET, pathway: PATHWAY, mode: "station" },
  });
  check("signed-out POST records nothing (401)", anon.status === 401, `status ${anon.status}`);
  const anonGet = await req("GET", "/api/practicals/reps");
  check("signed-out read-back refused (401)", anonGet.status === 401, `status ${anonGet.status}`);

  const critique = await post("A", {
    kind: "rep_completed", sheetId: SHEET, pathway: PATHWAY, mode: "station",
    outcome: "not-clean", breakSteps: [3], critique: "I froze on the plug step",
  });
  check("a free-text field is refused — F-1 is a code property (400)",
    critique.status === 400, `status ${critique.status}`);
  const selfInsider = await post("A", {
    kind: "rep_opened", sheetId: SHEET, pathway: PATHWAY, mode: "station", insider: true,
  });
  check("a self-declared insider flag is refused (400)", selfInsider.status === 400, `status ${selfInsider.status}`);
  const cleanBreak = await post("A", {
    kind: "rep_completed", sheetId: SHEET, pathway: PATHWAY, mode: "station",
    outcome: "clean", breakSteps: [3],
  });
  check("clean-with-break-steps is a contradiction, refused (400)",
    cleanBreak.status === 400, `status ${cleanBreak.status}`);
  const bareNotClean = await post("A", {
    kind: "rep_completed", sheetId: SHEET, pathway: PATHWAY, mode: "station", outcome: "not-clean",
  });
  check("not-clean without a break step is refused (400)",
    bareNotClean.status === 400, `status ${bareNotClean.status}`);

  // The lifecycle, in a rep's life order.
  const seq = [
    ["A", { kind: "rep_opened", sheetId: SHEET, pathway: PATHWAY, mode: "station" }],
    ["A", { kind: "rep_completed", sheetId: SHEET, pathway: PATHWAY, mode: "station", outcome: "not-clean", breakSteps: [7, 3] }],
    ["A", { kind: "drill_prescribed", sheetId: SHEET, pathway: PATHWAY, drillId: "erg-drill-l1" }],
    ["A", { kind: "rep_completed", sheetId: SHEET, pathway: PATHWAY, mode: "station", outcome: "clean" }],
    ["A", { kind: "rep_completed", sheetId: SHEET, pathway: PATHWAY, mode: "station", outcome: "clean" }],
    ["A", { kind: "rep_opened", sheetId: "hma-2", pathway: PATHWAY, mode: "mental" }],
    ["A", { kind: "rep_completed", sheetId: "hma-2", pathway: PATHWAY, mode: "mental", outcome: "clean" }],
    ["C", { kind: "rep_opened", sheetId: SHEET, pathway: PATHWAY, mode: "partner" }],
    ["C", { kind: "rep_completed", sheetId: SHEET, pathway: PATHWAY, mode: "partner", outcome: "clean" }],
    ["B", { kind: "rep_opened", sheetId: SHEET, pathway: PATHWAY, mode: "station" }],
    ["D", { kind: "rep_opened", sheetId: SHEET, pathway: PATHWAY, mode: "station" }],
  ];
  let recorded = 0;
  for (const [who, body] of seq) {
    const r = await post(who, body);
    if (r.status === 200 && r.json?.recorded === true) recorded++;
    else console.log(`  lifecycle step failed: ${who} ${body.kind} → ${r.status} ${JSON.stringify(r.json)}`);
  }
  check("lifecycle: all 11 events recorded (200 {recorded:true})", recorded === 11, `${recorded}/11`);

  await readBacksAndTally();
} else if (PHASE === "persist") {
  await readBacksAndTally();
} else {
  console.log(`unknown phase: ${PHASE}`);
  process.exit(2);
}

console.log(`REP-LOG HARNESS (${PHASE}): ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
