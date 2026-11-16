// U10 Rescue Door harness (Oct 27, 2026).
// Proves, against the REAL pure modules (transpiled in place, the
// diagnostic-enforcement harness's mechanism):
//   · the EMT journey arithmetic (distance · 15-day clock ·
//     remediation gate · six-chance ceiling);
//   · the validator's report-form refusals + injection discipline;
//   · the ICC readout (cap counting · weakest entered area) and the
//     NFPA readout (window math · relative marks);
//   · the diagnosis routing per family;
//   · the Reset price: owner price REFUSED to non-owners at the
//     mechanism level, PLUS-alone refused (the named fork), and the
//     ownsPacket/canAccessSystem mirror on every non-PLUS shape;
//   · the V5 seam's exact firing conditions;
//   · catalog invariants (kind · gate · fences) and the copy /
//     storage / R-4 censuses over the new surfaces.
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const tr = (f, reps = []) => {
  let js = ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
const typesStubUrl = asUrl(`export {};`);
const certsUrl = asUrl(tr("certs.ts", [['from "./types"', `from "${typesStubUrl}"`]]));
const productsUrl = asUrl(
  tr("products.ts", [
    ['from "./certs"', `from "${certsUrl}"`],
    ['from "./types"', `from "${typesStubUrl}"`],
  ]),
);
const countdownUrl = asUrl(
  tr("countdownPlan.ts", [
    ['from "./certs"', `from "${certsUrl}"`],
    ['from "./types"', `from "${typesStubUrl}"`],
  ]),
);
const entUrl = asUrl(
  tr("entitlements.ts", [
    ['from "./products"', `from "${productsUrl}"`],
    ['from "./types"', `from "${typesStubUrl}"`],
  ]),
);
const saUrl = asUrl(
  tr("second-attempt.ts", [
    ['from "./certs"', `from "${certsUrl}"`],
    ['from "./entitlements"', `from "${entUrl}"`],
    ['from "./countdownPlan"', `from "${countdownUrl}"`],
    ['from "./types"', `from "${typesStubUrl}"`],
  ]),
);
const giftsUrl = asUrl(tr("gifts.ts", [['from "./products"', `from "${productsUrl}"`]]));

const P = await import(productsUrl);
const E = await import(entUrl);
const SA = await import(saUrl);
const G = await import(giftsUrl);

let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail = "") {
  if (cond) {
    pass++;
  } else {
    fail++;
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
  }
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const TODAY = "2026-10-27";
const ent = (slug, expiresAt = null) => ({
  productSlug: slug,
  orderId: null,
  startsAt: "2026-01-01T00:00:00.000Z",
  expiresAt,
});

/* ------------------------- EMT journey ------------------------- */
const emtEntry = SA.validateEnteredResult(
  { cert: "emt", outcome: "fail", examDate: "2026-10-20", attemptNumber: 1, scaledScore: 812 },
  TODAY,
);
check("EMT fail entry validates", emtEntry !== null);
const emt = SA.emtReadout(emtEntry);
check("EMT distance = 950 − 812 = 138", emt?.distancePoints === 138, `got ${emt?.distancePoints}`);
check(
  "EMT earliest retest: 2026-10-20 + 15 days = 2026-11-04",
  emt?.earliestRetestDate === "2026-11-04",
  `got ${emt?.earliestRetestDate}`,
);
console.log(`  EMT arithmetic of record: exam 2026-10-20 → distance ${emt?.distancePoints} points → earliest retest ${emt?.earliestRetestDate}`);
check("EMT attempt 1: no remediation gate", emt?.remediationRequired === false);
check("EMT attempt 1: 5 chances remain", emt?.attemptsRemaining === 5);
const emt3 = SA.emtReadout(
  SA.validateEnteredResult(
    { cert: "emt", outcome: "fail", examDate: "2026-10-20", attemptNumber: 3, scaledScore: 900 },
    TODAY,
  ),
);
check("EMT attempt 3: remediation gate opens (next is the 4th)", emt3?.remediationRequired === true);
const emt6 = SA.emtReadout(
  SA.validateEnteredResult(
    { cert: "emt", outcome: "fail", examDate: "2026-10-20", attemptNumber: 6, scaledScore: 700 },
    TODAY,
  ),
);
check("EMT attempt 6: ceiling reached, 0 remain", emt6?.ceilingReached === true && emt6?.attemptsRemaining === 0);

/* ---------------------- validator battery ---------------------- */
const refuse = (name, input) =>
  check(`validator refuses: ${name}`, SA.validateEnteredResult(input, TODAY) === null);
refuse("EMT fail at the passing point (950)", { cert: "emt", outcome: "fail", examDate: "2026-10-20", attemptNumber: 1, scaledScore: 950 });
refuse("EMT fail with no score", { cert: "emt", outcome: "fail", examDate: "2026-10-20", attemptNumber: 1, scaledScore: null });
refuse("EMT fail below the scale floor (99)", { cert: "emt", outcome: "fail", examDate: "2026-10-20", attemptNumber: 1, scaledScore: 99 });
refuse("EMT attempt 7 (past the six chances)", { cert: "emt", outcome: "fail", examDate: "2026-10-20", attemptNumber: 7, scaledScore: 800 });
refuse("EMT pass carrying a failing score", { cert: "emt", outcome: "pass", examDate: "2026-10-20", attemptNumber: 1, scaledScore: 800 });
refuse("ICC pass carrying a numeric score", { cert: "fi1", outcome: "pass", examDate: "2026-10-20", edition: "2024", scaledScore: 60 });
refuse("ICC fail at the passing score (75)", { cert: "fi1", outcome: "fail", examDate: "2026-10-20", edition: "2024", scaledScore: 75 });
refuse("ICC area pct 101", { cert: "fi1", outcome: "fail", examDate: "2026-10-20", edition: "2024", scaledScore: 60, areas: [{ area: "X", pctCorrect: 101, deskDomain: "Occupancies" }] });
refuse("ICC area matched to a non-domain", { cert: "fi1", outcome: "fail", examDate: "2026-10-20", edition: "2024", scaledScore: 60, areas: [{ area: "X", pctCorrect: 50, deskDomain: "Not A Domain" }] });
refuse("ICC unruled edition (2018)", { cert: "fi1", outcome: "fail", examDate: "2026-10-20", edition: "2018", scaledScore: 60 });
refuse("NFPA entry carrying a score (none is disclosed)", { cert: "cfi", outcome: "fail", examDate: "2026-10-20", attemptNumber: 1, authorizationDate: "2026-03-01", scaledScore: 500, relative: [{ domain: "Administration", standing: "behind" }] });
refuse("NFPA attempt 4 (three is the window's count)", { cert: "cfi", outcome: "fail", examDate: "2026-10-20", attemptNumber: 4, authorizationDate: "2026-03-01", relative: [{ domain: "Administration", standing: "behind" }] });
refuse("NFPA exam outside the 12-month window", { cert: "cfi", outcome: "fail", examDate: "2026-06-01", attemptNumber: 1, authorizationDate: "2025-01-01", relative: [{ domain: "Administration", standing: "behind" }] });
refuse("NFPA with no relative marks", { cert: "cfi", outcome: "fail", examDate: "2026-10-20", attemptNumber: 1, authorizationDate: "2026-03-01", relative: [] });
refuse("NFPA mark on a non-program domain", { cert: "cfi", outcome: "fail", examDate: "2026-10-20", attemptNumber: 1, authorizationDate: "2026-03-01", relative: [{ domain: "Legal Aspects", standing: "behind" }] });
refuse("FF entry carrying a score", { cert: "ff1", outcome: "fail", examDate: "2026-10-20", scaledScore: 500 });
refuse("exam dated in the future", { cert: "emt", outcome: "fail", examDate: "2026-12-01", attemptNumber: 1, scaledScore: 800 });
refuse("unknown cert", { cert: "nope", outcome: "fail", examDate: "2026-10-20" });
refuse("non-object input", "a score report");
const ok = (name, input) => check(`validator accepts: ${name}`, SA.validateEnteredResult(input, TODAY) !== null);
ok("EMT pass with no score", { cert: "emt", outcome: "pass", examDate: "2026-10-20", attemptNumber: 1, scaledScore: null });
ok("ICC fail with areas", { cert: "fi2", outcome: "fail", examDate: "2026-10-20", edition: "2021", scaledScore: 61, areas: [{ area: "General Provisions for Fire Safety", pctCorrect: 20, deskDomain: "General Provisions for Fire Safety" }] });
ok("NFPA fail with marks", { cert: "cfi", outcome: "fail", examDate: "2026-10-20", attemptNumber: 2, authorizationDate: "2026-03-01", relative: [{ domain: "Occupancy Requirements", standing: "behind" }] });
ok("FF bare fail", { cert: "ff2", outcome: "fail", examDate: "2026-10-20" });

/* Injection discipline: extra fields are dropped by construction. */
const injected = SA.validateEnteredResult(
  {
    cert: "emt", outcome: "fail", examDate: "2026-10-20", attemptNumber: 1, scaledScore: 812,
    userId: "someone-else", price: 29, discount: "PLUS10", productSlug: "retake-reset",
  },
  TODAY,
);
check(
  "injected keys never enter the stored entry",
  injected !== null && !("userId" in injected) && !("price" in injected) && !("discount" in injected) && !("productSlug" in injected),
  `keys: ${injected ? Object.keys(injected).join(",") : "null"}`,
);

/* ------------------------- ICC readout ------------------------- */
const iccHist = [1, 2, 3, 4, 5, 6].map((n) =>
  SA.validateEnteredResult(
    { cert: "fi1", outcome: "fail", examDate: `2026-0${n}-15`, edition: "2024", scaledScore: 60, areas: [] },
    TODAY,
  ),
);
const icc6 = SA.iccReadout(iccHist);
check("ICC: 6 entered attempts inside the window reach the cap", icc6?.attemptsInWindow === 6 && icc6?.capReached === true, `got ${icc6?.attemptsInWindow}`);
const iccAreas = SA.validateEnteredResult(
  {
    cert: "fi1", outcome: "fail", examDate: "2026-10-20", edition: "2024", scaledScore: 61,
    areas: [
      { area: "General Inspection Administration", pctCorrect: 81, deskDomain: "General Inspection Administration" },
      { area: "General Provisions for Fire Safety", pctCorrect: 20, deskDomain: "General Provisions for Fire Safety" },
      { area: "Occupancies", pctCorrect: 50, deskDomain: "Occupancies" },
    ],
  },
  TODAY,
);
const iccR = SA.iccReadout([iccAreas]);
check("ICC: weakest entered area starts the readout", iccR?.weakestArea?.area === "General Provisions for Fire Safety" && iccR?.weakestArea?.pctCorrect === 20);
check("ICC: areas ranked weakest-first", eq(iccR?.areasRanked.map((a) => a.pctCorrect), [20, 50, 81]));

/* ------------------------- NFPA readout ------------------------ */
const nfpaEntry = SA.validateEnteredResult(
  {
    cert: "cfi", outcome: "fail", examDate: "2026-10-20", attemptNumber: 2, authorizationDate: "2026-01-15",
    relative: [
      { domain: "Administration", standing: "middle" },
      { domain: "Occupancy Requirements", standing: "behind" },
    ],
  },
  TODAY,
);
const nfpa = SA.nfpaReadout(nfpaEntry);
check("NFPA: window end = authorization + 12 months (2027-01-15)", nfpa?.windowEnd === "2027-01-15", `got ${nfpa?.windowEnd}`);
check("NFPA: attempt 2 of 3 → 1 remains", nfpa?.attemptsRemaining === 1);
check("NFPA: behind domains read as entered", eq(nfpa?.behindDomains, ["Occupancy Requirements"]));

/* -------------------------- diagnosis -------------------------- */
const diagIcc = SA.diagnose("fi1", [iccAreas], []);
check("diagnosis: ICC runs on entered areas", diagIcc.basis === "entered-areas" && diagIcc.weakestDomain === "General Provisions for Fire Safety");
const attempts = [
  {
    id: "a1", userId: "u", cert: "emt", mode: "practice", total: 20, correct: 12, pct: 60, scaledScore: null,
    domainScores: [
      { domain: "Primary Assessment", total: 10, correct: 9, pct: 90 },
      { domain: "Operations", total: 10, correct: 3, pct: 30 },
    ],
    createdAt: "2026-10-01T00:00:00.000Z",
  },
];
const diagEmt = SA.diagnose("emt", [emtEntry], attempts);
check("diagnosis: EMT runs on measured attempts", diagEmt.basis === "measured-attempts" && diagEmt.weakestDomain === "Operations", `got ${diagEmt.basis}/${diagEmt.weakestDomain}`);
const diagNone = SA.diagnose("emt", [emtEntry], []);
check("diagnosis: nothing measured → blueprint rotation", diagNone.basis === "blueprint-rotation" && diagNone.weakestDomain === null);

/* ------------------------ the price ---------------------------- */
const offerCases = [
  ["no entitlements", [], "fi1", 59],
  ["fi1 system owned", [ent("fi1-system")], "fi1", 29],
  ["fi1 system owned — fi2 still standalone", [ent("fi1-system")], "fi2", 59],
  ["fi1 system EXPIRED", [ent("fi1-system", "2026-06-01T00:00:00.000Z")], "fi1", 59],
  ["PLUS alone (the fork: NOT ownership)", [ent("plus-1yr")], "fi1", 59],
  ["All-Access → fi1 owner", [ent("all-access")], "fi1", 29],
  ["All-Access → cfi NOT owner (CFI fenced out of AA)", [ent("all-access")], "cfi", 59],
  ["Systems Bundle → fi1 owner", [ent("systems-bundle")], "fi1", 29],
  ["Systems Bundle → fi2 owner", [ent("systems-bundle")], "fi2", 29],
  ["Systems Bundle → emt NOT owner", [ent("systems-bundle")], "emt", 59],
  ["Career Track → fi2 owner", [ent("career-track")], "fi2", 29],
  ["Systems Bundle → ff1 owner (Q-2 widening, Nov 1, 2026)", [ent("systems-bundle")], "ff1", 29],
  ["Career Track → ff1 owner (Q-2 widening, Nov 1, 2026)", [ent("career-track")], "ff1", 29],
  ["Systems Bundle → ff2 NOT owner (the widening stops at ff1)", [ent("systems-bundle")], "ff2", 59],
  ["Career Track → ff2 NOT owner (the widening stops at ff1)", [ent("career-track")], "ff2", 59],
  ["EMT Voucher Bundle → emt owner", [ent("emt-voucher-bundle")], "emt", 29],
  ["EMT Exam Room Kit → emt owner", [ent("emt-exam-room-kit")], "emt", 29],
  ["FI-I Exam Room Kit → fi1 owner", [ent("fi1-exam-room-kit")], "fi1", 29],
  ["CFI system in hand (grant shape) → cfi owner", [ent("cfi-system")], "cfi", 29],
  ["owner-ladder upgrade rung → fi1 owner", [ent("fi1-system-upgrade")], "fi1", 29],
];
for (const [name, list, cert, want] of offerCases) {
  const offer = SA.resetOfferFor(list, cert);
  check(`price: ${name} → $${want}`, offer.price === want && offer.owner === (want === 29), `got $${offer.price}`);
}
/* Mirror discipline: on every NON-PLUS shape, ownsPacketForCert must
 * agree with the access layer's own canAccessSystem; the PLUS shape
 * is the one named divergence, asserted explicitly. */
for (const [name, list, cert] of offerCases) {
  if (name.startsWith("PLUS")) continue;
  check(
    `mirror: ownsPacket == canAccessSystem (${name})`,
    SA.ownsPacketForCert(list, cert) === E.canAccessSystem(list, cert),
  );
}
check(
  "divergence is exactly the PLUS clause: canAccessSystem(PLUS) true, ownsPacket false",
  E.canAccessSystem([ent("plus-1yr")], "fi1") === true && SA.ownsPacketForCert([ent("plus-1yr")], "fi1") === false,
);

/* --------------------------- V5 seam ---------------------------- */
check("V5 seam fires: PLUS + fail", SA.v5SeamApplies(true, emtEntry) === true);
check("V5 seam silent: PLUS + pass", SA.v5SeamApplies(true, { ...emtEntry, outcome: "pass" }) === false);
check("V5 seam silent: non-PLUS + fail", SA.v5SeamApplies(false, emtEntry) === false);
check("V5 seam silent: PLUS + no result", SA.v5SeamApplies(true, null) === false);
check(
  "V5 seam sentence is the sheet's, verbatim",
  SA.V5_SEAM_SENTENCE === "V5 gives TIME, the Reset gives the PLAN. Neither includes the other.",
);

/* ----------------------- catalog invariants --------------------- */
const reset = P.productBySlug("retake-reset");
check("catalog: retake-reset exists", !!reset);
check("catalog: kind is retake-reset", reset?.kind === "retake-reset");
check("catalog: standalone price $59", reset?.price === 59);
check("catalog: gated pilot-path (renders on no shelf)", reset?.gated === "pilot-path");
check("catalog: no cert claims it", reset?.cert === undefined);
check("catalog: no plusPrice (PLUS10 never scopes)", reset?.plusPrice === undefined);
check("catalog: 42 products (47 − the 5 retired BYOB entries — Pricing Simplification Move 3, Oct 28, 2026)", P.PRODUCTS.length === 42, `got ${P.PRODUCTS.length}`);
for (const c of ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"]) {
  check(`catalog: productsForCert(${c}) excludes the Reset`, !P.productsForCert(c).some((p) => p.slug === "retake-reset"));
}
check("fence: gifts refuse the Reset", G.isGiftableProduct("retake-reset") === false);

/* ------------------------- copy census -------------------------- */
const newSurfaces = [
  "lib/second-attempt.ts",
  "components/SecondAttemptFlow.tsx",
  "app/second-attempt/page.tsx",
  "app/second-attempt/[cert]/page.tsx",
  "app/api/second-attempt/route.ts",
];
const surfaceText = newSurfaces.map((f) => readFileSync(path.join(W, f), "utf8")).join("\n");
const banned = ["pass next time", "guaranteed pass", "you will pass", "we guarantee you", "pass guarantee", "guarantee your", "guaranteed to pass"];
for (const phrase of banned) {
  check(`copy census: no “${phrase}”`, !surfaceText.toLowerCase().includes(phrase));
}
check("copy census: the response-guarantee sentence IS present", surfaceText.includes(SA.RESPONSE_GUARANTEE_LINE.split(":")[0]));

/* ------------------------ storage census ------------------------ */
for (const f of newSurfaces) {
  const text = readFileSync(path.join(W, f), "utf8");
  check(`storage census: ${f} names no web-storage API`, !/localStorage|sessionStorage/.test(text));
}
const flowText = readFileSync(path.join(W, "components/SecondAttemptFlow.tsx"), "utf8");
check("storage census: the entry form has no file input", !/type="file"|FormData/.test(flowText));

/* -------------------------- R-4 census -------------------------- */
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}
const readers = [];
for (const root of ["app", "components", "lib"]) {
  for (const file of walk(path.join(W, root))) {
    const text = readFileSync(file, "utf8");
    // Access, not prose: an import of the server module, the table
    // name, or the API path. (The pure module's header names the
    // server module in a sentence; it imports nothing and reads
    // nothing, and this census measures reads.)
    if (/second_attempt_results|second-attempt\.server"|second-attempt\.server'|api\/second-attempt/.test(text)) {
      readers.push(path.relative(W, file));
    }
  }
}
const expectedReaders = [
  "app/api/second-attempt/route.ts",
  "app/second-attempt/[cert]/page.tsx",
  "components/SecondAttemptFlow.tsx",
  "lib/second-attempt.server.ts",
].sort();
check(
  "R-4 census: the entered-result store has exactly its four named readers/writers",
  eq([...readers].sort(), expectedReaders),
  `got ${readers.sort().join(", ")}`,
);
const checkoutText = readFileSync(path.join(W, "lib/checkout.ts"), "utf8");
check(
  "fence: checkout refuses kind retake-reset by kind, before variant lookup",
  checkoutText.includes('fencedProduct.kind === "retake-reset"'),
);
const compText = readFileSync(path.join(W, "lib/comp.server.ts"), "utf8");
check("fence: reviewer comp skips the Reset kind", compText.includes('product.kind === "retake-reset"'));

console.log(`\nsecond-attempt harness: ${pass} passed, ${fail} failed`);
if (failures.length) {
  console.log("FAILURES:");
  for (const f of failures) console.log(`  · ${f}`);
  process.exit(1);
}
