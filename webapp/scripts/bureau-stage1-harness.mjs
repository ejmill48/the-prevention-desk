// Bureau Console Stage 1 — privacy + firewall harness (Oct 26, 2026).
// Pure-seam suites over lib/bureau.ts (the server faces are proven by
// the rig drive; this harness proves the LOGIC the seam enforces):
//   A. F-1 tagging resolution (seat / personal / ambiguous / comp)
//   B. threshold suppression (§6.1 tiers + gates + suppression log shape)
//   C. differencing resistance across synthetic period pairs
//   D. export parity (export === screen read, byte-identical)
//   E. the dual-entitlement firewall set on seeded accounts
//   F. consent join + member-mirror projection identity
//   G. benchmarking silence (§6.4: <10 eligible peers → no distribution)
//   H. fields 4/6 firewall (cure suite, Oct 26, 2026: fields 3/4/6 ←
//      this seat's seat-tagged runs only; field 5 pinned as built)
//   I. the combined Cure Round 2 (Oct 26, 2026): SF-1's loader legs
//      (shared fencedReadout · per-member-safe load) + fieldlist_v2
//      (field 5 seat-scoped on BOTH faces; v1 consents do not join
//      under v2; no member-view window survives into any field)
import { readFileSync } from "node:fs";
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

const certs = asUrl(tr("certs.ts"));
const products = asUrl(tr("products.ts", [['"./certs"', `"${certs}"`]]));
const readiness = asUrl(tr("readiness.server.ts"));
const B = await import(
  asUrl(
    tr("bureau.ts", [
      ['"./products"', `"${products}"`],
      ['"./readiness.server"', `"${readiness}"`],
    ]),
  )
);
// Cure round 2: the member surface's own modules — readiness (the
// words) + the shared F-1 readout (lib/fenced-readout.ts, the module
// BOTH load paths import), so Suite I's ground truth is computed
// with the member surface's real function over the real shared
// readout, never a re-implementation.
const R = await import(readiness);
const ibc = asUrl(tr("ibc.ts"));
const F = await import(
  asUrl(tr("fenced-readout.ts", [['"./ibc"', `"${ibc}"`]])),
);

let pass = 0;
let fail = 0;
const suites = {};
let currentSuite = "?";
const suite = (name) => {
  currentSuite = name;
  suites[name] = { pass: 0, fail: 0 };
};
const check = (name, cond) => {
  if (cond) {
    pass++;
    suites[currentSuite].pass++;
  } else {
    fail++;
    suites[currentSuite].fail++;
    console.log(`  ✗ [${currentSuite}] ${name}`);
  }
};

/* ── fixtures ─────────────────────────────────────────────────────── */

const NOW = new Date("2026-10-26T12:00:00Z");
const P = { start: "2026-10-01T00:00:00Z", end: "2026-11-01T00:00:00Z" };
const P_PREV = { start: "2026-09-01T00:00:00Z", end: "2026-10-01T00:00:00Z" };

const ent = (id, userId, productSlug, source, orderId, opts = {}) => ({
  id,
  userId,
  productSlug,
  source,
  orderId,
  startsAt: opts.startsAt ?? "2026-01-01T00:00:00Z",
  expiresAt: opts.expiresAt ?? null,
});

const mkSeat = (id, memberUserId, opts = {}) => ({
  id,
  orgId: opts.orgId ?? "org-1",
  stationId: opts.stationId ?? null,
  crewId: opts.crewId ?? null,
  orderRef: opts.orderRef ?? "PD-CREW-0001",
  seatNo: opts.seatNo ?? 1,
  status: opts.status ?? "activated",
  memberUserId,
  memberName: opts.memberName ?? `Member ${id}`,
  memberEmail: opts.memberEmail ?? `${memberUserId}@example.org`,
  title: opts.title ?? "Fire Inspector I Exam System",
  cert: opts.cert ?? "fi1",
  entitlementSource: "crew_pack",
  assignedAt: opts.assignedAt ?? "2026-09-15T00:00:00Z",
  activationAt: opts.activationAt ?? "2026-09-20T00:00:00Z",
  disclosureDeliveredAt: "2026-09-18T00:00:00Z",
  firstAccessAt: null,
  revokedAt: opts.revokedAt ?? null,
  revokeReason: null,
  createdAt: "2026-09-15T00:00:00Z",
});

const mkConsent = (seat, opts = {}) => ({
  id: `consent-${seat.id}`,
  seatId: seat.id,
  memberUserId: seat.memberUserId,
  orgId: seat.orgId,
  cert: seat.cert,
  fieldListVersion: opts.version ?? "fieldlist_v2",
  instrument: opts.instrument ?? "bridge_delivery",
  toNameShown: "Chief Example",
  toOrgShown: "Example Fire Department",
  deliveredAt: "2026-09-18T00:00:00Z",
  acceptedAt: "2026-09-19T00:00:00Z",
  status: opts.status ?? "active",
  createdAt: "2026-09-18T00:00:00Z",
  updatedAt: "2026-09-19T00:00:00Z",
});

let attSeq = 0;
const mkAttempt = (userId, opts = {}) => ({
  id: `att-${++attSeq}`,
  userId,
  cert: opts.cert ?? "fi1",
  mode: opts.mode ?? "system",
  total: 10,
  correct: opts.correct ?? 8,
  pct: opts.pct ?? 80,
  scaledScore: null,
  domainScores: opts.domains ?? [
    { domain: "Administration", total: 10, correct: 8, pct: 80 },
  ],
  createdAt: opts.at ?? "2026-10-10T12:00:00Z",
  durationSeconds: 600,
  entitlementSource: opts.source === undefined ? "seat" : opts.source,
  seatId: opts.seatId ?? null,
  orgId: opts.orgId ?? "org-1",
  orderRef: opts.orderRef ?? "PD-CREW-0001",
});

const mkOrg = (opts = {}) => ({
  id: "org-1",
  name: "Example Fire Department",
  orgType: "career",
  paused: opts.paused ?? false,
  pauseReason: opts.paused ? "consent incident" : null,
  pausedAt: opts.paused ? "2026-10-05T00:00:00Z" : null,
  createdAt: "2026-09-01T00:00:00Z",
});

/** A cohort of n activated+consented members on org-1. */
const cohort = (n, opts = {}) => {
  const seats = [];
  const consents = [];
  for (let i = 1; i <= n; i++) {
    const seat = mkSeat(`seat-${i}`, `user-${i}`, { seatNo: i });
    seats.push(seat);
    if (!opts.unconsented?.includes(i)) consents.push(mkConsent(seat));
  }
  return { seats, consents };
};

/* ── A. F-1 tagging resolution ────────────────────────────────────── */

suite("A-tagging");

const seatA = mkSeat("seat-A", "user-A");
const seatRow = ent("e-seat", "user-A", "fi1-system", "admin", "PD-CREW-0001");
const resolve = (over) =>
  B.resolveAttemptTag({
    userId: "user-A",
    mode: "system",
    cert: "fi1",
    seats: [seatA],
    entryContext: null,
    now: NOW,
    ...over,
  });

check("seat-only cover → seat", resolve({ entitlements: [seatRow] }).source === "seat");
check(
  "seat tag carries seat/org/order identity",
  (() => {
    const t = resolve({ entitlements: [seatRow] });
    return t.seatId === "seat-A" && t.orgId === "org-1" && t.orderRef === "PD-CREW-0001";
  })(),
);
check(
  "personal purchase only → personal",
  resolve({ entitlements: [ent("e1", "user-A", "fi1-system", "purchase", "LS-ORDER-9")] }).source ===
    "personal",
);
check(
  "comp (admin, orderId null) → personal, never seat",
  resolve({ entitlements: [ent("e2", "user-A", "fi1-system", "admin", null)] }).source === "personal",
);
check(
  "admin row pointing at a REVOKED seat → personal",
  resolve({
    entitlements: [seatRow],
    seats: [mkSeat("seat-A", "user-A", { status: "revoked", revokedAt: "2026-10-01T00:00:00Z" })],
  }).source === "personal",
);
check(
  "admin row pointing at ANOTHER member's seat → personal",
  resolve({ entitlements: [seatRow], seats: [mkSeat("seat-A", "user-Z")] }).source === "personal",
);
check(
  "seat for fi2 does not cover an fi1 run → personal",
  resolve({
    entitlements: [ent("e3", "user-A", "fi2-system", "admin", "PD-CREW-0001")],
    cert: "fi1",
    seats: [mkSeat("seat-A", "user-A", { cert: "fi2", title: "Fire Inspector II Exam System" })],
  }).source === "personal",
);
check(
  "expired seat entitlement row covers nothing → personal",
  resolve({
    entitlements: [ent("e4", "user-A", "fi1-system", "admin", "PD-CREW-0001", { expiresAt: "2026-06-01T00:00:00Z" })],
  }).source === "personal",
);
check(
  "both-cover unstamped → ambiguous (aggregate-only)",
  resolve({
    entitlements: [seatRow, ent("e5", "user-A", "plus-1yr", "purchase", "LS-PLUS-1")],
  }).source === "ambiguous",
);
check(
  "both-cover stamped by org entry context → seat",
  resolve({
    entitlements: [seatRow, ent("e5", "user-A", "plus-1yr", "purchase", "LS-PLUS-1")],
    entryContext: "org",
  }).source === "seat",
);
check(
  "seat (System) + personal PLUS, sim run → personal (seat never covers sim)",
  resolve({
    entitlements: [seatRow, ent("e5", "user-A", "plus-1yr", "purchase", "LS-PLUS-1")],
    mode: "sim",
    cert: "fi2",
  }).source === "personal",
);
check(
  "simtaste → personal-class (free member surface, covered by nothing)",
  resolve({ entitlements: [], mode: "simtaste", cert: "fi2" }).source === "personal",
);
check(
  "promo row covering → personal-class",
  resolve({ entitlements: [ent("e6", "user-A", "fi1-system", "promo", null)] }).source === "personal",
);
check(
  "diagnostic enrolment under a live FI-1 seat → seat",
  B.resolveDiagnosticTag({
    userId: "user-A",
    entitlements: [seatRow],
    seats: [seatA],
    entryContext: null,
    now: NOW,
  }).source === "seat",
);
check(
  "diagnostic enrolment with personal cover only → personal",
  B.resolveDiagnosticTag({
    userId: "user-A",
    entitlements: [ent("e7", "user-A", "fi1-system", "purchase", "LS-1")],
    seats: [seatA],
    entryContext: null,
    now: NOW,
  }).source === "personal",
);

/* ── B. threshold suppression ─────────────────────────────────────── */

suite("B-threshold");

{
  const { seats, consents } = cohort(3);
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts: [], diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  check("n=3 → counts_only tier", read.tier === "counts_only");
  check("n=3 → no rows, no aggregates, no domain cells",
    read.rows === null && read.aggregates === null && read.domainCells === null);
  check("n=3 → counts still publish (seats activated = 3)",
    read.counts.seatsActivated === 3 && read.counts.seatsPurchased === 3);
  check("n=3 → threshold_n_lt_5 gate fired with count 3",
    read.gatesFired.some((g) => g.gate === "threshold_n_lt_5" && g.count === 3));
}
{
  const { seats, consents } = cohort(7);
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts: [], diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  check("n=7 → aggregates tier", read.tier === "aggregates");
  check("n=7 → aggregates publish, rows + domain cells withheld",
    read.aggregates !== null && read.rows === null && read.domainCells === null);
  check("n=7 → domain-blocked gate fired",
    read.gatesFired.some((g) => g.gate === "threshold_n_lt_10_domain_blocked" && g.count === 7));
}
{
  const { seats, consents } = cohort(12);
  const attempts = [];
  // Domain "Rare" touched by exactly 2 members; "Common" by 4.
  for (const i of [1, 2]) {
    attempts.push(mkAttempt(`user-${i}`, {
      seatId: `seat-${i}`,
      domains: [{ domain: "Rare", total: 5, correct: 3, pct: 60 }],
    }));
  }
  for (const i of [3, 4, 5, 6]) {
    attempts.push(mkAttempt(`user-${i}`, {
      seatId: `seat-${i}`,
      domains: [{ domain: "Common", total: 5, correct: 4, pct: 80 }],
    }));
  }
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  check("n=12 → named tier", read.tier === "named");
  check("n=12 → 12 named rows (all consented)", read.rows?.length === 12);
  check("domain cell with 2 members is excluded by the grouping",
    !read.domainCells?.some((c) => c.domain === "Rare"));
  check("domain cell with 4 members publishes",
    read.domainCells?.some((c) => c.domain === "Common" && c.members === 4));
  check("no published cell under 3 members",
    (read.domainCells ?? []).every((c) => c.members >= 3));
  check("field 3 counts seat-tagged runs (member 1 = 1)",
    read.rows?.find((r) => r.memberName === "Member seat-1")?.measuredRuns === 1);
}
{
  const { seats, consents } = cohort(12);
  const read = B.readCohort({
    org: mkOrg({ paused: true }), seats, consents, attempts: [], diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  check("paused org (consent incident) → counts_only at any n", read.tier === "counts_only");
  check("pause gate fired", read.gatesFired.some((g) => g.gate === "pause_counts_only"));
}
{
  // Churn boundaries (Stage 1 CURE, S-2 — replaces the original block,
  // which asserted nothing about churn: it built a prevSeats variant it
  // never used). Real comparison rosters via staggered activationAt:
  // a seat activated 2026-10-10 is in P's roster but not P_PREV's.
  // 1 late activation → churn 1 < 3 → delta nulled. 3 late → churn 3
  // → delta published.
  const lateCohort = (lateCount) => {
    const seats = [];
    const consents = [];
    for (let i = 1; i <= 12; i++) {
      const seat = mkSeat(`seat-L${i}`, `user-L${i}`, {
        seatNo: i,
        activationAt: i <= lateCount ? "2026-10-10T00:00:00Z" : "2026-09-20T00:00:00Z",
      });
      seats.push(seat);
      consents.push(mkConsent(seat));
    }
    return { seats, consents };
  };
  const attempts = [mkAttempt("user-L12", { seatId: "seat-L12" })];
  const one = lateCohort(1);
  const readOne = B.readCohort({
    org: mkOrg(), seats: one.seats, consents: one.consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: P_PREV,
  });
  check("named tier with comparison period still returns rows", readOne.tier === "named");
  check("churn exactly 1 (< 3) → delta nulled + gate fired with count 1",
    readOne.aggregates?.deltaMeasuredRuns === null &&
      readOne.gatesFired.some((g) => g.gate === "churn_lt_3_delta_nulled" && g.count === 1));
  const three = lateCohort(3);
  const readThree = B.readCohort({
    org: mkOrg(), seats: three.seats, consents: three.consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: P_PREV,
  });
  check("churn exactly 3 → delta published, no churn gate",
    readThree.aggregates?.deltaMeasuredRuns === 1 &&
      !readThree.gatesFired.some((g) => g.gate === "churn_lt_3_delta_nulled"));
}
{
  // Churn < 3 nulls deltas: comparison period BEFORE any activation
  // (empty roster) vs current roster of 12 → churn 12 ≥ 3 → delta lives.
  // Then same roster both periods → churn 0 → delta nulled + gate.
  const { seats, consents } = cohort(12);
  const EARLY = { start: "2026-08-01T00:00:00Z", end: "2026-09-01T00:00:00Z" };
  const attempts = [mkAttempt("user-1", { seatId: "seat-1" })];
  const grown = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: EARLY,
  });
  check("churn ≥ 3 → delta published (levels + delta)", grown.aggregates?.deltaMeasuredRuns === 1);
  const stable = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: P_PREV,
  });
  check("churn 0 (< 3) → delta nulled, levels only", stable.aggregates?.deltaMeasuredRuns === null);
  check("churn gate fired with count 0",
    stable.gatesFired.some((g) => g.gate === "churn_lt_3_delta_nulled" && g.count === 0));
}

/* ── C. differencing resistance ───────────────────────────────────── */

suite("C-differencing");

{
  // Two cohorts identical except member 12's extra runs in domain
  // "Rare" — the Rare cell sits at 2 members in BOTH, so it is
  // suppressed in both and the published domain distributions are
  // byte-identical: the difference between the cohorts is invisible.
  const base = cohort(12);
  const attemptsA = [1, 2].map((i) =>
    mkAttempt(`user-${i}`, {
      seatId: `seat-${i}`,
      domains: [{ domain: "Rare", total: 5, correct: 3, pct: 60 }],
    }),
  );
  const attemptsB = [
    ...attemptsA,
    mkAttempt("user-2", {
      seatId: "seat-2",
      domains: [{ domain: "Rare", total: 5, correct: 4, pct: 80 }],
    }),
  ];
  const readA = B.readCohort({
    org: mkOrg(), seats: base.seats, consents: base.consents,
    attempts: attemptsA, diagnosticRuns: [], period: P, comparisonPeriod: null,
  });
  const readB = B.readCohort({
    org: mkOrg(), seats: base.seats, consents: base.consents,
    attempts: attemptsB, diagnosticRuns: [], period: P, comparisonPeriod: null,
  });
  check("sub-threshold cell suppressed in both periods",
    !readA.domainCells?.some((c) => c.domain === "Rare") &&
      !readB.domainCells?.some((c) => c.domain === "Rare"));
  check("published domain distributions identical across the pair",
    JSON.stringify(readA.domainCells) === JSON.stringify(readB.domainCells));
  // Period pair over time: same roster, churn 0 → no delta field to
  // difference against; the levels that DO publish are cohort totals.
  const pair = B.readCohort({
    org: mkOrg(), seats: base.seats, consents: base.consents,
    attempts: attemptsB, diagnosticRuns: [], period: P, comparisonPeriod: P_PREV,
  });
  check("period pair with stable roster exposes no delta (churn gate)",
    pair.aggregates?.deltaMeasuredRuns === null);
}

/* ── D. export parity ─────────────────────────────────────────────── */

suite("D-export-parity");

{
  const { seats, consents } = cohort(12);
  const attempts = [mkAttempt("user-1", { seatId: "seat-1" })];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: P_PREV,
  });
  const exported = B.exportCohortRead(read);
  check("export is byte-identical to the screen read serialization",
    exported === JSON.stringify(read));
  check("export parses back to the identical read (no second query path)",
    JSON.stringify(JSON.parse(exported)) === JSON.stringify(read));
  const read2 = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: P_PREV,
  });
  check("two exports over identical inputs are byte-identical",
    B.exportCohortRead(read2) === exported);
  const countsRead = B.readCohort({
    org: mkOrg(), seats: cohort(3).seats, consents: cohort(3).consents,
    attempts: [], diagnosticRuns: [], period: P, comparisonPeriod: null,
  });
  check("export parity holds at the counts-only tier too",
    B.exportCohortRead(countsRead) === JSON.stringify(countsRead) &&
      JSON.parse(B.exportCohortRead(countsRead)).rows === null);
}

/* ── E. dual-entitlement firewall set ─────────────────────────────── */

suite("E-firewall");

{
  const { seats, consents } = cohort(12);
  // Member 1 (dual-entitlement): 2 seat runs, 3 personal runs,
  // 1 ambiguous run, 1 untagged history run — all in period.
  const attempts = [
    mkAttempt("user-1", { seatId: "seat-1", source: "seat" }),
    mkAttempt("user-1", { seatId: "seat-1", source: "seat" }),
    mkAttempt("user-1", { source: "personal" }),
    mkAttempt("user-1", { source: "personal" }),
    mkAttempt("user-1", { source: "personal" }),
    mkAttempt("user-1", { source: "ambiguous", seatId: "seat-1" }),
    mkAttempt("user-1", { source: null }),
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const row1 = read.rows?.find((r) => r.memberName === "Member seat-1");
  check("personal runs NEVER increment field 3 (2 seat of 7 total)", row1?.measuredRuns === 2);
  check("ambiguous run excluded from field 3, counted in aggregates",
    read.aggregates?.ambiguousRuns === 1);
  check("untagged history run is aggregate-only (untaggedRuns = 1, field 3 untouched)",
    read.aggregates?.untaggedRuns === 1 && row1?.measuredRuns === 2);
  check("aggregate measuredRuns counts seat-tagged only",
    read.aggregates?.measuredRuns === 2);
}
{
  // Comp runs are tagged "personal" at the seam (Suite A) — here the
  // cohort consequence: a comp-covered run never reaches field 3.
  const { seats, consents } = cohort(12);
  const attempts = [mkAttempt("user-2", { source: "personal" })];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  check("comp/personal run leaves field 3 at 0",
    read.rows?.find((r) => r.memberName === "Member seat-2")?.measuredRuns === 0);
}
{
  // Diagnostics are the second source relation: seat-tagged
  // completions count; personal-tagged do not; incomplete sessions
  // never reach the seam as runs (loadDiagnosticRuns' contract).
  const { seats, consents } = cohort(12);
  const diagnosticRuns = [
    { userId: "user-3", cert: "fi1", createdAt: "2026-10-12T12:00:00Z", entitlementSource: "seat", seatId: "seat-3", orgId: "org-1" },
    { userId: "user-3", cert: "fi1", createdAt: "2026-10-13T12:00:00Z", entitlementSource: "personal", seatId: null, orgId: null },
    { userId: "user-3", cert: "fi1", createdAt: "2026-10-14T12:00:00Z", entitlementSource: null, seatId: null, orgId: null },
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts: [], diagnosticRuns,
    period: P, comparisonPeriod: null,
  });
  check("seat-tagged diagnostic completion increments field 3",
    read.rows?.find((r) => r.memberName === "Member seat-3")?.measuredRuns === 1);
  check("personal + untagged diagnostics stay out of field 3 (aggregates carry them)",
    read.aggregates?.measuredRuns === 1 && read.aggregates?.untaggedRuns === 1);
}
{
  // simtaste: tagged personal-class at the seam and EXCLUDED from
  // field 3 by the seat-only counting rule (Stage 1 seam definition).
  const { seats, consents } = cohort(12);
  const attempts = [
    mkAttempt("user-4", { mode: "simtaste", cert: "fi2", source: "personal" }),
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  check("simtaste run never counts as a measured run",
    read.rows?.find((r) => r.memberName === "Member seat-4")?.measuredRuns === 0 &&
      read.aggregates?.measuredRuns === 0);
}

/* ── F. consent join + mirror identity ────────────────────────────── */

suite("F-consent-mirror");

{
  // 12 activated; member 12 has NO consent record; member 11's record
  // is "left"; member 10's carries fieldlist_v1 (superseded — the
  // current version is fieldlist_v2 since Cure Round 2, Oct 26, 2026).
  const seats = [];
  const consents = [];
  for (let i = 1; i <= 12; i++) {
    const seat = mkSeat(`seat-${i}`, `user-${i}`, { seatNo: i });
    seats.push(seat);
    if (i === 12) continue;
    if (i === 11) consents.push(mkConsent(seat, { status: "left" }));
    else if (i === 10) consents.push(mkConsent(seat, { version: "fieldlist_v1" }));
    else consents.push(mkConsent(seat));
  }
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts: [], diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  check("n counts activated members regardless of consent (n = 12 → named tier)",
    read.tier === "named" && read.aggregates?.members === 12);
  check("unconsented member is ABSENT from the named relation (not filtered at render)",
    !read.rows?.some((r) => r.memberName === "Member seat-12"));
  check("member who left is absent from named rows forward",
    !read.rows?.some((r) => r.memberName === "Member seat-11"));
  check("consent at a non-current field-list version does not join",
    !read.rows?.some((r) => r.memberName === "Member seat-10"));
  check("exactly the 9 fully-consented members appear", read.rows?.length === 9);

  // Mirror: member 12 sees their OWN row (identical projection) even
  // though no officer can; another member asking for it gets null.
  const mirror = B.readMemberMirrorRow({
    userId: "user-12",
    seat: seats[11],
    memberAttempts: [],
    diagnosticRuns: [],
    period: P,
  });
  check("mirror returns the member's own row without an officer-side consent join",
    mirror !== null && mirror.memberName === "Member seat-12");
  check("mirror refuses another member's seat",
    B.readMemberMirrorRow({
      userId: "user-1", seat: seats[11], memberAttempts: [], diagnosticRuns: [], period: P,
    }) === null);
  const officerRow = read.rows?.find((r) => r.memberName === "Member seat-1");
  const mirrorRow1 = B.readMemberMirrorRow({
    userId: "user-1", seat: seats[0], memberAttempts: [], diagnosticRuns: [], period: P,
  });
  check("mirror projection is IDENTICAL to the officer row (same six fields)",
    JSON.stringify(mirrorRow1) === JSON.stringify(officerRow));
  check("named row carries EXACTLY the signed six fields (8 keys: fields 1–2 are pairs)",
    JSON.stringify(Object.keys(officerRow ?? {}).sort()) ===
      JSON.stringify([
        "activationDate", "activationStatus", "deskCheck", "lastActiveDate",
        "measuredRuns", "memberName", "title", "weakestDomain",
      ]) &&
      B.FIELD_LIST_V1.length === 6);
}

/* ── G. benchmarking silence ──────────────────────────────────────── */

suite("G-benchmark");

{
  const dist = new Map(
    Array.from({ length: 12 }, (_, i) => [`org-${i}`, { "On pass pace": 3 }]),
  );
  check("<10 eligible departments → NO distribution at all",
    B.peerDistribution({
      eligibleOrgIds: Array.from({ length: 9 }, (_, i) => `org-${i}`),
      distributions: dist, period: P,
    }) === null);
  const ten = B.peerDistribution({
    eligibleOrgIds: Array.from({ length: 10 }, (_, i) => `org-${i}`),
    distributions: dist, period: P,
  });
  check("10 eligible departments → pooled distribution publishes",
    ten !== null && ten.peers === 10 && ten.distribution["On pass pace"] === 30);
}

/* ── H. fields 4/6 firewall (Stage 1 CURE suite, S-2) ────────────── */
// Added by the cure lane (Oct 26, 2026) after the independent verify
// found fields 4 and 6 were sourced from ALL the member's runs — the
// builder's suites never attacked 4/6. Every case below mixes seat /
// personal / ambiguous / untagged runs so it would FAIL on the
// pre-cure derivation (proven: this suite ran against the pre-cure
// lib/bureau.ts in an isolated copy — see the Cure Record). The cure
// boundary: fields 3, 4, 6 ← THIS SEAT's seat-tagged runs on the title
// only (attempts + diagnostic completions); field 5 stood as built
// under fieldlist_v1 (the member's own Desk Check surface, all-runs).
// RE-PINNED at Cure Round 2 (Oct 26, 2026): fieldlist_v2 seat-scopes
// field 5 — the field-5 pin below now asserts the SEAT-set verdict,
// and Suite I carries the combined cure's constructions.

suite("H-fields46-firewall");

const rowOf = (read, i) => read.rows?.find((r) => r.memberName === `Member seat-${i}`);
const seatRunH = (user, seat, at, domain, pct) =>
  mkAttempt(user, {
    seatId: seat, source: "seat", at, pct, correct: Math.round(pct / 10),
    domains: [{ domain, total: 10, correct: Math.round(pct / 10), pct }],
  });
const classRunH = (user, source, at, domain, pct, opts = {}) =>
  mkAttempt(user, {
    source, at, pct, correct: Math.round(pct / 10),
    domains: [{ domain, total: 10, correct: Math.round(pct / 10), pct }],
    ...opts,
  });

{
  // Member 1 (dual-entitlement): 3 strong seat runs early (SeatDomain),
  // 3 weak personal runs LATER (PersonalDomain), + a seat-tagged
  // diagnostic completion between them (2026-10-08).
  const { seats, consents } = cohort(10);
  const attempts = [
    seatRunH("user-1", "seat-1", "2026-10-05T12:00:00Z", "SeatDomain", 90),
    seatRunH("user-1", "seat-1", "2026-10-06T12:00:00Z", "SeatDomain", 90),
    seatRunH("user-1", "seat-1", "2026-10-07T12:00:00Z", "SeatDomain", 90),
    classRunH("user-1", "personal", "2026-10-20T12:00:00Z", "PersonalDomain", 20),
    classRunH("user-1", "personal", "2026-10-21T12:00:00Z", "PersonalDomain", 20),
    classRunH("user-1", "personal", "2026-10-22T12:00:00Z", "PersonalDomain", 20),
  ];
  const diagnosticRuns = [
    { userId: "user-1", cert: "fi1", createdAt: "2026-10-08T12:00:00Z", entitlementSource: "seat", seatId: "seat-1", orgId: "org-1" },
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns,
    period: P, comparisonPeriod: null,
  });
  const row = rowOf(read, 1);
  check("field 3 counts seat attempts + seat diagnostic (= 4)", row?.measuredRuns === 4);
  check("field 4 = last SEAT-tagged activity incl. diagnostics (2026-10-08); later personal runs do not move it",
    row?.lastActiveDate === "2026-10-08");
  check("field 6 derives from seat-tagged runs only (= SeatDomain, never PersonalDomain)",
    row?.weakestDomain === "SeatDomain");
  check("field 5 (fieldlist_v2): the SEAT-set verdict \"On pass pace\" — the later personal runs that read \"Not yet\" under v1's all-runs derivation no longer move it",
    row?.deskCheck === "On pass pace");
}
{
  // Personal-only member: no seat-tagged activity at all.
  const { seats, consents } = cohort(10);
  const attempts = [
    classRunH("user-2", "personal", "2026-10-15T12:00:00Z", "PersonalDomain", 30),
    classRunH("user-2", "personal", "2026-10-16T12:00:00Z", "PersonalDomain", 30),
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const row = rowOf(read, 2);
  check("personal-only member: field 3 = 0", row?.measuredRuns === 0);
  check("personal-only member: field 4 null (no seat-tagged activity)", row?.lastActiveDate === null);
  check("personal-only member: field 6 null (no seat-tagged run supports one)", row?.weakestDomain === null);
  check("personal-only member: field 5 (fieldlist_v2) = \"No runs yet\" — the unmeasured posture; personal runs do not measure the seat",
    row?.deskCheck === "No runs yet");
}
{
  // Cross-cert: a personal run on fi2 must not move the fi1 seat row.
  const { seats, consents } = cohort(10);
  const attempts = [
    seatRunH("user-3", "seat-3", "2026-10-05T12:00:00Z", "SeatDomain", 80),
    classRunH("user-3", "personal", "2026-10-25T12:00:00Z", "OtherDomain", 80, { cert: "fi2" }),
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const row = rowOf(read, 3);
  check("field 4 ignores a personal run on another cert (stays 2026-10-05)",
    row?.lastActiveDate === "2026-10-05");
  check("field 6 stays on the seat title's seat runs (= SeatDomain)",
    row?.weakestDomain === "SeatDomain");
}
{
  // Ambiguous-only + untagged-only members: aggregate-only runs are
  // never a named-row source for fields 4/6 either.
  const { seats, consents } = cohort(10);
  const attempts = [
    classRunH("user-4", "ambiguous", "2026-10-18T12:00:00Z", "AmbigDomain", 25, { seatId: "seat-4" }),
    classRunH("user-5", null, "2026-10-19T12:00:00Z", "HistoryDomain", 25),
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const row4 = rowOf(read, 4);
  const row5 = rowOf(read, 5);
  check("ambiguous-only member: field 4 null + field 6 null",
    row4?.lastActiveDate === null && row4?.weakestDomain === null);
  check("untagged-history member: field 4 null + field 6 null",
    row5?.lastActiveDate === null && row5?.weakestDomain === null);
}
{
  // Another seat's runs are not THIS seat's activity: a seat-tagged
  // run carrying a different seat id (a second org's seat for the same
  // member) never moves this row's fields 4/6.
  const { seats, consents } = cohort(10);
  const attempts = [
    seatRunH("user-6", "seat-6", "2026-10-05T12:00:00Z", "SeatDomain", 80),
    classRunH("user-6", "seat", "2026-10-26T12:00:00Z", "ForeignDomain", 20, { seatId: "seat-foreign", orgId: "org-2" }),
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const row = rowOf(read, 6);
  check("field 4 ignores a run tagged to a DIFFERENT seat (stays 2026-10-05)",
    row?.lastActiveDate === "2026-10-05");
  check("field 6 ignores a different seat's runs (= SeatDomain)",
    row?.weakestDomain === "SeatDomain");
  check("field 3 counts only this seat's runs (= 1)", row?.measuredRuns === 1);
}
{
  // Diagnostics on field 4: a PERSONAL diagnostic later than the seat
  // activity does not move it; a seat diagnostic does (block 1 above).
  const { seats, consents } = cohort(10);
  const attempts = [seatRunH("user-7", "seat-7", "2026-10-05T12:00:00Z", "SeatDomain", 80)];
  const diagnosticRuns = [
    { userId: "user-7", cert: "fi1", createdAt: "2026-10-28T12:00:00Z", entitlementSource: "personal", seatId: null, orgId: null },
    { userId: "user-7", cert: "fi1", createdAt: "2026-10-27T12:00:00Z", entitlementSource: "ambiguous", seatId: "seat-7", orgId: "org-1" },
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns,
    period: P, comparisonPeriod: null,
  });
  const row = rowOf(read, 7);
  check("personal + ambiguous diagnostics do not move field 4 (stays 2026-10-05)",
    row?.lastActiveDate === "2026-10-05");
}
{
  // Mirror WITH data (cures Suite F's empty-set mirror check): mixed
  // tags + a seat diagnostic — mirror ≡ officer row byte-identical,
  // and the cured fields 4/6 ride both.
  const { seats, consents } = cohort(10);
  const attempts = [
    seatRunH("user-1", "seat-1", "2026-10-05T12:00:00Z", "SeatDomain", 90),
    classRunH("user-1", "personal", "2026-10-20T12:00:00Z", "PersonalDomain", 40),
    classRunH("user-1", null, "2026-09-01T12:00:00Z", "HistoryDomain", 70),
  ];
  const diagnosticRuns = [
    { userId: "user-1", cert: "fi1", createdAt: "2026-10-08T12:00:00Z", entitlementSource: "seat", seatId: "seat-1", orgId: "org-1" },
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns,
    period: P, comparisonPeriod: null,
  });
  const officerRow = rowOf(read, 1);
  const mirror = B.readMemberMirrorRow({
    userId: "user-1", seat: seats[0], memberAttempts: attempts, diagnosticRuns, period: P,
  });
  check("mirror WITH data is byte-identical to the officer row",
    JSON.stringify(mirror) === JSON.stringify(officerRow));
  check("mirror field 3 = seat attempt + seat diagnostic (= 2)", mirror?.measuredRuns === 2);
  check("mirror field 4 = 2026-10-08 (seat diagnostic), field 6 = SeatDomain",
    mirror?.lastActiveDate === "2026-10-08" && mirror?.weakestDomain === "SeatDomain");
}

/* ── I. combined Cure Round 2 — SF-1 loader legs + fieldlist_v2 ──── */

suite("I-cure2-field5v2");

// A pre-fence SEAT-tagged Timed Run, stored the way the legacy defect
// left it: total = the whole timed bank (102), pct over 102.
const seatSimPrefence = (user, seat, at, correct) => ({
  ...mkAttempt(user, {
    seatId: seat, source: "seat", mode: "sim", at, correct,
    domains: [
      { domain: "Administration", total: 10, correct: 8, pct: 80 },
      { domain: "Field Operations", total: 10, correct: 8, pct: 80 },
    ],
  }),
  total: 102,
  pct: Math.round((correct / 102) * 100),
  scaledScore: Math.round((correct / 102) * 100),
});

{ // I-A: the shared readout itself (one definition, both load paths).
  const raw = seatSimPrefence("user-x", "seat-x", "2026-10-20T12:00:00Z", 45);
  const fenced = F.fencedReadout(raw);
  check("I-A fencedReadout: pre-fence fi1 sim (total 102, 45 correct) re-reads over the 60 draw (pct 75)",
    fenced.total === 60 && fenced.pct === 75 && fenced.scaledScore === 75 && fenced.correct === 45);
  check("I-A fencedReadout: domain scores pass through untouched (their denominators are the bank's)",
    JSON.stringify(fenced.domainScores) === JSON.stringify(raw.domainScores));
  const post = { ...raw, total: 60, pct: 75, scaledScore: 75 };
  const nonSim = { ...raw, mode: "system" };
  check("I-A fencedReadout: post-fence sims and non-sim rows pass through unchanged",
    JSON.stringify(F.fencedReadout(post)) === JSON.stringify(post) &&
    JSON.stringify(F.fencedReadout(nonSim)) === JSON.stringify(nonSim));
}

{ // I-B: pre-fence SEAT sims — the audit's legacy shape on the seat set.
  const { seats, consents } = cohort(10);
  const rawAttempts = [
    seatSimPrefence("user-1", "seat-1", "2026-10-20T12:00:00Z", 45),
    seatSimPrefence("user-1", "seat-1", "2026-10-21T12:00:00Z", 45),
    seatSimPrefence("user-1", "seat-1", "2026-10-22T12:00:00Z", 45),
  ];
  const fencedAttempts = rawAttempts.map(F.fencedReadout);
  const readRaw = B.readCohort({
    org: mkOrg(), seats, consents, attempts: rawAttempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts: fencedAttempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const rowRaw = rowOf(readRaw, 1);
  const row = rowOf(read, 1);
  check("I-B control: over the UNFENCED load the seat verdict reads \"Not yet\" (44% — the SF-1 leg-1 defect's shape)",
    rowRaw?.deskCheck === "Not yet");
  check("I-B officer field 5 over the fenced load = \"On pass pace\" (75% over the draw, weakest domain 80)",
    row?.deskCheck === "On pass pace");
  const mirror = B.readMemberMirrorRow({
    userId: "user-1", seat: seats[0], memberAttempts: fencedAttempts, diagnosticRuns: [], period: P,
  });
  check("I-B mirror byte-identical to the officer row (the same fenced seat set on both faces)",
    JSON.stringify(mirror) === JSON.stringify(row));
  check("I-B pace books the fenced verdict (\"On pass pace\" = 1)",
    read.aggregates?.paceDistribution?.["On pass pace"] === 1);
  check("I-B fencing moves no count: field 3 = 3 and aggregate measuredRuns = 3 on BOTH loads",
    row?.measuredRuns === 3 && rowRaw?.measuredRuns === 3 &&
    read.aggregates?.measuredRuns === 3 && readRaw.aggregates?.measuredRuns === 3);
}

{ // I-C: the v2 flip — seat runs weak, personal runs strong + late.
  const { seats, consents } = cohort(10);
  const attempts = [
    classRunH("user-1", "seat", "2026-10-05T12:00:00Z", "Main", 20, { seatId: "seat-1" }),
    classRunH("user-1", "seat", "2026-10-06T12:00:00Z", "Main", 20, { seatId: "seat-1" }),
    classRunH("user-1", "seat", "2026-10-07T12:00:00Z", "Main", 20, { seatId: "seat-1" }),
    classRunH("user-1", "personal", "2026-10-20T12:00:00Z", "Main", 90),
    classRunH("user-1", "personal", "2026-10-21T12:00:00Z", "Main", 90),
    classRunH("user-1", "personal", "2026-10-22T12:00:00Z", "Main", 90),
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const row = rowOf(read, 1);
  check("I-C the flip is real: the v1 all-runs derivation reads \"Close — one domain is dragging\" on this fixture",
    R.readinessForCert(attempts, "fi1").verdict === "Close — one domain is dragging");
  check("I-C officer field 5 = the SEAT-set verdict \"Not yet\" (personal runs no longer feed field 5)",
    row?.deskCheck === "Not yet");
  const mirror = B.readMemberMirrorRow({
    userId: "user-1", seat: seats[0], memberAttempts: attempts, diagnosticRuns: [], period: P,
  });
  check("I-C mirror byte-identical — the member sees the SAME seat-set verdict, not a personal-runs variant",
    JSON.stringify(mirror) === JSON.stringify(row));
  check("I-C pace books the seat verdict (\"Not yet\" = 1)",
    read.aggregates?.paceDistribution?.["Not yet"] === 1);
}

{ // I-D: no seat runs — the unmeasured posture on BOTH faces.
  const { seats, consents } = cohort(10);
  const attempts = [
    classRunH("user-2", "personal", "2026-10-20T12:00:00Z", "Main", 90),
    classRunH("user-2", "personal", "2026-10-21T12:00:00Z", "Main", 90),
    classRunH("user-2", "personal", "2026-10-22T12:00:00Z", "Main", 90),
  ];
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const row = rowOf(read, 2);
  check("I-D the member's own all-runs verdict is \"On pass pace\" (their account surface keeps its words)",
    R.readinessForCert(attempts, "fi1").verdict === "On pass pace");
  check("I-D officer field 5 = \"No runs yet\" — no seat runs, no measured posture; personal strength is invisible",
    row?.deskCheck === "No runs yet");
  const mirror = B.readMemberMirrorRow({
    userId: "user-2", seat: seats[1], memberAttempts: attempts, diagnosticRuns: [], period: P,
  });
  check("I-D mirror byte-identical (\"No runs yet\" on the member's face too)",
    JSON.stringify(mirror) === JSON.stringify(row));
}

{ // I-E: no window survives — seat runs older than a member's latest
  // 100 attempts still source field 5 whole (the load is not windowed).
  const { seats, consents } = cohort(10);
  const attempts = [
    seatRunH("user-1", "seat-1", "2026-10-02T12:00:00Z", "SeatDomain", 90),
    seatRunH("user-1", "seat-1", "2026-10-03T12:00:00Z", "SeatDomain", 90),
    seatRunH("user-1", "seat-1", "2026-10-04T12:00:00Z", "SeatDomain", 90),
  ];
  for (let k = 0; k < 105; k++) {
    const at = new Date(Date.UTC(2026, 9, 5, 0, 0, 0) + k * 3600_000).toISOString();
    attempts.push(classRunH("user-1", "personal", at, "PersonalDomain", 30));
  }
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const row = rowOf(read, 1);
  check("I-E field 5 = \"On pass pace\" from seat runs sitting beyond the member's latest 100 attempts",
    row?.deskCheck === "On pass pace");
  check("I-E field 3 = 3 and aggregate measuredRuns = 3 — the 105 personal runs count nowhere",
    row?.measuredRuns === 3 && read.aggregates?.measuredRuns === 3);
  check("I-E pace books \"On pass pace\" = 1",
    read.aggregates?.paceDistribution?.["On pass pace"] === 1);
}

{ // I-F: the version transition itself (Scope §3.1) — a record that
  // still carries fieldlist_v1 does not join under fieldlist_v2.
  const seats = [];
  const consents = [];
  for (let i = 1; i <= 11; i++) {
    const seat = mkSeat(`seat-${i}`, `user-${i}`, { seatNo: i });
    seats.push(seat);
    consents.push(mkConsent(seat, i === 11 ? { version: "fieldlist_v1" } : {}));
  }
  const read = B.readCohort({
    org: mkOrg(), seats, consents, attempts: [], diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  check("I-F under v2 the v1-record member is absent from named rows (10 of 11)",
    read.tier === "named" && read.rows?.length === 10 &&
    !read.rows?.some((r) => r.memberName === "Member seat-11"));
  const consentsV2 = consents.map((c) =>
    c.seatId === "seat-11" ? { ...c, fieldListVersion: "fieldlist_v2" } : c);
  const read2 = B.readCohort({
    org: mkOrg(), seats, consents: consentsV2, attempts: [], diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  check("I-F once the member's record carries fieldlist_v2, named reporting begins for them (11 of 11)",
    read2.rows?.length === 11);
  check("I-F the current version constant is fieldlist_v2 (v1 stands as the historical signed version)",
    B.FIELD_LIST_VERSION === "fieldlist_v2");
}

{ // I-G: the loader cure is inert off the legacy shape — with no
  // pre-fence sim in the data, raw and fenced loads read identically.
  const { seats, consents } = cohort(10);
  const attempts = [
    seatRunH("user-1", "seat-1", "2026-10-05T12:00:00Z", "SeatDomain", 90),
    classRunH("user-1", "personal", "2026-10-20T12:00:00Z", "PersonalDomain", 40),
  ];
  const a = B.readCohort({
    org: mkOrg(), seats, consents, attempts, diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  const b = B.readCohort({
    org: mkOrg(), seats, consents, attempts: attempts.map(F.fencedReadout), diagnosticRuns: [],
    period: P, comparisonPeriod: null,
  });
  check("I-G read over raw rows === read over fenced rows when no pre-fence sim exists",
    JSON.stringify(a) === JSON.stringify(b));
}

/* ── report ───────────────────────────────────────────────────────── */

for (const [name, s] of Object.entries(suites)) {
  console.log(`suite ${name}: ${s.pass} passed, ${s.fail} failed`);
}
console.log(`\nbureau-stage1-harness: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
