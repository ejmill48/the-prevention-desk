#!/usr/bin/env node
/**
 * PRERENDER-WARNING PROBE — Website Construction Increment 27.
 *
 * Defect (filed by the Batch 25 k6 load check): every GET /flashcards
 * logged `unstable value new Date() while prerendering` (988/988
 * requests, ~860 B of log per request) while still answering 200.
 * Root cause: EntitlementsDegradedGate (components/
 * EntitlementsDegradedNotice.tsx) called getServerAccess() without
 * first awaiting connection() — the one gate in the estate that did
 * not sequence itself after the request the way every page gate
 * does (await connection(); await getServerAccess()). During the
 * partial-prerender pass the entitlement read therefore ran, and
 * buildAccess -> isPlus evaluated its `new Date()` default inside
 * the prerender, which Cache Components flags as an unstable value.
 * Cure: the gate awaits connection() first, exactly like every
 * other gate; entitlement semantics are unchanged (the notice still
 * renders only for a signed-in member whose read is degraded).
 *
 * This probe boots the production build twice and asserts at the
 * HTTP + server-log layer:
 *  A. GATE_ENABLED=0 (development posture):
 *     - 10x GET /flashcards signed-out -> 200, locknote face, zero
 *       deck data serialized, and ZERO `unstable value` lines in
 *       the server log;
 *     - GET /flashcards signed-in (dev pd_session cookie) -> 200,
 *       member face with deck data, still zero unstable lines
 *       (entitlement behavior unchanged);
 *     - sample sibling faces that mount EntitlementsDegradedGate
 *       (/library, /daily-board, /lab) signed-out -> 200, still
 *       zero unstable lines.
 *  B. GATE_ENABLED=1 + GATE_PASSWORD set: GET /flashcards with no
 *     gate cookie -> 401 gate face, zero unstable lines.
 *
 * Requires a production build (`.next`) — run `npm run build`
 * first. Exit 1 on any failure. HTTP/log-level evidence only;
 * browser/screen-reader/real-device NOT TESTED.
 *
 * Increment 28 extension — ClarityGate sequencing: the layout's
 * ClarityGate had the same unsequenced shape, dormant until
 * NEXT_PUBLIC_CLARITY_ID is configured (inlined at build time).
 * Set PROBE_CLARITY_ID to the (dummy, local-only) ID the build was
 * made with and Boot A additionally asserts the configured
 * posture: home face 200 carrying data-clarity-mask="True" and
 * the inlined ID, still zero unstable lines. Leave it unset for
 * an unconfigured build: home face 200 with NO clarity mask
 * (dormant posture unchanged), still zero unstable lines. No
 * network call to Clarity is made either way — the tag bootstrap
 * is asserted as served markup only, never executed.
 */
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// A deck-card stem that appears only in data/flashcards-decks.json
// (verified by source search; the gate face's own taste questions
// reuse other card stems, so the marker must be deck-only).
const DECK_ONLY = "Interior wall and ceiling finish materials are classified by";
/* Inc379 (Inc27 A1): partial-leak detectors — partial stem and
 * marker variants register, not only the exact full stem. */
const deckLeak = (text) =>
  text.includes(DECK_ONLY) ||
  /Interior wall and ceiling finish/.test(text) ||
  /origpool\s*:/.test(text);
let passed = 0, failed = 0;
const check = (ok, label, detail = "") => {
  if (ok) { passed++; console.log(`  ✓ ${label}`); }
  else { failed++; console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`); }
};

async function boot(port, env) {
  const child = spawn(path.join(WEBAPP, "node_modules", ".bin", "next"), ["start", "-p", String(port)], {
    cwd: WEBAPP,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  for (let i = 0; i < 60 && !log.includes("Ready"); i++) {
    await new Promise((r) => setTimeout(r, 500));
  }
  if (!log.includes("Ready")) throw new Error(`server on ${port} did not boot: ${log.slice(-300)}`);
  return { child, log: () => log };
}

const unstableCount = (log) => (log.match(/unstable[\s_-]*value/gi) || []).length;

async function get(port, p, cookie) {
  const r = await fetch(`http://127.0.0.1:${port}${p}`, {
    headers: cookie ? { Cookie: cookie } : {},
    redirect: "manual",
  });
  return { status: r.status, text: await r.text() };
}

// Let streamed responses + log writes settle before counting.
const settle = () => new Promise((r) => setTimeout(r, 750));

try {
  console.log("== Boot A — GATE_ENABLED=0 (development posture) ==");
  const a = await boot(3117, { GATE_ENABLED: "0" });
  try {
    // Increment 28: ClarityGate posture on the home face, which
    // mounts no EntitlementsDegradedGate — any unstable warning
    // here is the layout gate's alone.
    const clarityId = process.env.PROBE_CLARITY_ID ?? "";
    const home = await get(3117, "/");
    await settle();
    check(home.status === 200, "GET / signed-out -> 200 (ClarityGate home face)");
    if (clarityId) {
      check(
        home.text.includes('data-clarity-mask="True"'),
        "Clarity-configured build: body carries data-clarity-mask (strict masking on)",
      );
      check(home.text.includes(clarityId), "Clarity-configured build: dummy ID inlined in served markup");
    } else {
      check(
        !home.text.includes("data-clarity-mask"),
        "Clarity-unconfigured build: no clarity mask (dormant posture unchanged)",
      );
    }
    check(
      unstableCount(a.log()) === 0,
      `zero \`unstable value\` warnings after home face (Clarity ${clarityId ? "configured" : "unconfigured"})`,
      `count=${unstableCount(a.log())}`,
    );

    let all200 = true, allLocknote = true, anyDeck = false;
    for (let i = 0; i < 10; i++) {
      const r = await get(3117, "/flashcards");
      if (r.status !== 200) all200 = false;
      if (!r.text.includes("Members play the decks free")) allLocknote = false;
      if (deckLeak(r.text)) anyDeck = true;
    }
    await settle();
    check(all200, "10x GET /flashcards signed-out -> 200 every time");
    check(allLocknote, "signed-out face carries the member locknote");
    check(!anyDeck, "signed-out face serializes zero deck data");
    check(
      unstableCount(a.log()) === 0,
      "zero `unstable value` warnings in server log after 10 signed-out /flashcards",
      `count=${unstableCount(a.log())}`,
    );

    const session = Buffer.from(
      JSON.stringify({ id: "inc27-probe-user", email: "inc27-probe@example.invalid" }),
      "utf8",
    ).toString("base64url");
    const member = await get(3117, "/flashcards", `pd_session=${session}; pd_ent=${Buffer.from("[]").toString("base64url")}`);
    await settle();
    check(member.status === 200, "GET /flashcards signed-in (dev session) -> 200");
    check(deckLeak(member.text), "signed-in face carries the decks (entitlement behavior unchanged)");
    check(
      unstableCount(a.log()) === 0,
      "still zero `unstable value` warnings after signed-in /flashcards",
      `count=${unstableCount(a.log())}`,
    );

    for (const p of ["/library", "/daily-board", "/lab"]) {
      const r = await get(3117, p);
      check(r.status === 200, `GET ${p} signed-out -> 200 (sibling EntitlementsDegradedGate face)`);
    }
    await settle();
    check(
      unstableCount(a.log()) === 0,
      "still zero `unstable value` warnings after sibling gate faces",
      `count=${unstableCount(a.log())}`,
    );
  } finally {
    a.child.kill("SIGTERM");
  }

  console.log("== Boot B — GATE_ENABLED=1, GATE_PASSWORD set ==");
  const b = await boot(3118, { GATE_ENABLED: "1", GATE_PASSWORD: "inc27-probe-local-only" });
  try {
    const r = await get(3118, "/flashcards");
    await settle();
    check(r.status === 401, `no-cookie /flashcards -> 401 gate face (got ${r.status})`);
    check(!deckLeak(r.text), "gate face carries no deck data");
    check(
      unstableCount(b.log()) === 0,
      "zero `unstable value` warnings in gate-on server log",
      `count=${unstableCount(b.log())}`,
    );
  } finally {
    b.child.kill("SIGTERM");
  }
} catch (e) {
  failed++;
  console.log(`  ✗ FAIL: probe error — ${e instanceof Error ? e.message : String(e)}`);
}

console.log(`\n== Prerender-warning probe: ${passed} passed, ${failed} failed ==`);
if (failed) process.exit(1);
