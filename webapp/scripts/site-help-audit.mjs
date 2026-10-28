#!/usr/bin/env node
/**
 * SITE-HELP + DISPATCH WELCOME — the exercise battery (Eric's ruling
 * Oct 21, 2026, 15:14 PDT; door amendment 15:17 PDT; welcome-by-status
 * amendment 15:21 PDT).
 *
 * Runs against a locally booted `next start` instance on the DEV store
 * with TUTOR_PROVIDER=mock (the study side is deterministic under the
 * mock; the site-help lane is deterministic by construction — it never
 * calls a provider). Prereq: `npm run build` has run.
 * Usage: node scripts/site-help-audit.mjs — exit 1 on any failure.
 *
 * Cases (the amended checker set):
 *   WELCOME — one per REAL status (free · owner · plus · crew seat ·
 *             crew pack buyer): right variant, right default scope,
 *             no cross-tier leakage in the text. Plus (U-1 lane,
 *             Oct 21, 2026): the tool-only buyer routes to the tool
 *             variant (draft words — Eric pass pending), and the five
 *             ruled variants are compared byte-for-byte against
 *             goldens captured from the pre-U-1 tree when
 *             PD_WELCOME_GOLDENS points at the golden file.
 *   SITE-HELP — free member asks NAVIGATION → answered, labeled,
 *             map-true · owner/plus navigation → answered · map
 *             silence → the scripted "map doesn't cover that", no
 *             invented door · site-help never leaks study content.
 *   STUDY   — free member asks a STUDY question → declined with the
 *             greeting's framing, no study content · owner study →
 *             served as a study answer (no site-help labeling).
 *   LOGGING — PLUS history shows site-help turns under their own
 *             kind ("sitehelp"), separate from study turns ("chat").
 *
 * Harness hygiene mirrors scripts/tutor-audit.mjs (per-run isolated
 * store dir, pid-derived ports, boot identity, proven-silent ports).
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  acquireBatteryLocks,
  assertBootIdentity,
  assertPortSilent,
  batteryPort,
  cleanupStoreDir,
  hygienePreflight,
  isolatedStoreDir,
  sleep,
} from "./harness-hygiene.mjs";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = isolatedStoreDir("sitehelp");
const PORT = batteryPort("PD_SITEHELP_PORT", 4300, 90);
const BASE = `http://127.0.0.1:${PORT}`;

let passed = 0;
let failed = 0;
const failures = [];
function check(cond, label, detail = "") {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    failures.push(label);
    console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
  }
}
async function section(name, fn) {
  console.log(`\n== ${name}`);
  try {
    await fn();
  } catch (e) {
    failed += 1;
    failures.push(`${name} threw`);
    console.log(`  ✗ SECTION THREW: ${e instanceof Error ? e.message : e}`);
  }
}

function startServer(port, env) {
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: WEBAPP,
    env: { ...process.env, ...env },
    stdio: "pipe",
    detached: true,
  });
  child.stderr.on("data", (d) => {
    const s = String(d);
    if (/error/i.test(s)) process.stderr.write(`[server ${port}] ${s}`);
  });
  return child;
}
async function waitReady(base, tries = 90) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`${base}/`);
      if (res.status < 500) return true;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  return false;
}
async function stopServer(child) {
  if (!child) return;
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    try {
      child.kill("SIGTERM");
    } catch {
      /* already gone */
    }
  }
  await sleep(900);
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {
    /* already gone */
  }
  await sleep(300);
}

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  ANTHROPIC_API_KEY: "",
  // The pre-launch gate veil (proxy.ts) is not the surface under
  // test — the battery boots behind it, as the tutor battery does.
  GATE_ENABLED: "0",
  PD_DEVDB_DIR: STORE_DIR,
};
const MOCK_ENV = { ...CLEAN_ENV, TUTOR_ENABLED: "1", TUTOR_PROVIDER: "mock" };

async function call(base, method, p, { cookie, body } = {}) {
  const res = await fetch(`${base}${p}`, {
    method,
    headers: {
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}
const post = (base, p, opts) => call(base, "POST", p, opts);
const get = (base, p, opts) => call(base, "GET", p, opts);

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
/** ents: product slugs (source "purchase") or full entitlement rows. */
async function makeUser(base, email, ents = []) {
  const res = await post(base, "/api/dev/register", { body: { email, displayName: "Audit" } });
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = res.data.userId;
  const now = new Date().toISOString();
  const rows = ents.map((e, i) =>
    typeof e === "string"
      ? { id: `audit-${stamp}-${i}`, userId, productSlug: e, source: "purchase", orderId: null, startsAt: now, expiresAt: null }
      : { id: `audit-${stamp}-${i}`, userId, startsAt: now, expiresAt: null, ...e },
  );
  return {
    userId,
    email,
    cookie: `pd_session=${b64url({ id: userId, email })}; pd_ent=${b64url(rows)}`,
  };
}

// A distinctive bank stem fragment — study content that must never
// appear in a site-help answer or in the free study decline.
const fi2 = JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", "fi2.json"), "utf8"));
const stemFragment = fi2[0].stem.slice(0, 60);
const anchoredId = fi2[0].id;

let server = null;
try {
  acquireBatteryLocks(WEBAPP, "sitehelp");
  await hygienePreflight([PORT], "set PD_SITEHELP_PORT to a free base port");
  server = startServer(PORT, MOCK_ENV);
  const ready = await waitReady(BASE);
  assertBootIdentity(server, ready, "site-help main");

  const free = await makeUser(BASE, `free-${stamp}@audit.test`, []);
  const owner = await makeUser(BASE, `owner-${stamp}@audit.test`, ["fi2-guide"]);
  const plus = await makeUser(BASE, `plus-${stamp}@audit.test`, ["plus-3mo"]);
  const crewSeat = await makeUser(BASE, `seat-${stamp}@audit.test`, [
    { productSlug: "fi2-system", source: "admin", orderId: "PD-CREW-0001" },
  ]);
  const crewBuyer = await makeUser(BASE, `buyer-${stamp}@audit.test`, ["crew-5"]);
  // U-1 (ruled Oct 21, 2026): the tool-only buyer — Background Packet
  // Builder only. Owner tier by ruling, its own welcome variant.
  const toolBuyer = await makeUser(BASE, `tool-${stamp}@audit.test`, ["background-packet-builder"]);
  const welcomed = {};

  await section("WELCOME — one variant per real status, no cross-tier leakage", async () => {
    const anon = await get(BASE, "/api/tutor/welcome", {});
    check(anon.status === 401, "visitor welcome → 401");

    const wFree = await get(BASE, "/api/tutor/welcome", { cookie: free.cookie });
    check(wFree.status === 200 && wFree.data.status === "free", "free status resolved", JSON.stringify(wFree.data).slice(0, 120));
    check(wFree.data.defaultScope === "site-help", "free welcome opens site help");
    check(/free member/.test(wFree.data.welcome) && /navigating the site/.test(wFree.data.welcome), "free welcome carries Eric's framing");
    check(/Once you promote/.test(wFree.data.welcome), "free welcome names what promotion adds");
    check(!/study plan/.test(wFree.data.welcome) && !/conversation history/.test(wFree.data.welcome), "free welcome promises no PLUS scope as held");

    const wOwner = await get(BASE, "/api/tutor/welcome", { cookie: owner.cookie });
    check(wOwner.data.status === "owner", "owner status resolved", JSON.stringify(wOwner.data).slice(0, 120));
    check(wOwner.data.defaultScope === "study", "owner welcome opens study help");
    check(/packet owner/.test(wOwner.data.welcome) && /ICC Fire Inspector II/.test(wOwner.data.welcome), "owner welcome names their actual desk");
    check(!/study plan/.test(wOwner.data.welcome) && !/conversation history/.test(wOwner.data.welcome), "owner welcome carries NO PLUS features");
    check(!/crew seat/.test(wOwner.data.welcome), "owner welcome carries NO crew scope");

    const wPlus = await get(BASE, "/api/tutor/welcome", { cookie: plus.cookie });
    check(wPlus.data.status === "plus", "plus status resolved", JSON.stringify(wPlus.data).slice(0, 120));
    check(/PLUS/.test(wPlus.data.welcome) && /study plan/.test(wPlus.data.welcome) && /conversation history/.test(wPlus.data.welcome), "plus welcome carries the real PLUS scope");
    check(!/crew/.test(wPlus.data.welcome), "plus welcome carries NO crew scope");

    const wSeat = await get(BASE, "/api/tutor/welcome", { cookie: crewSeat.cookie });
    check(wSeat.data.status === "crew-seat", "crew seat status resolved from the seat grant", JSON.stringify(wSeat.data).slice(0, 120));
    check(/crew seat/.test(wSeat.data.welcome) && /ICC Fire Inspector II/.test(wSeat.data.welcome) && /collections/.test(wSeat.data.welcome), "crew seat welcome names the seat, its desk, and collections");
    check(!/study plan/.test(wSeat.data.welcome) && !/conversation history/.test(wSeat.data.welcome), "crew seat welcome carries NO PLUS features");

    const wBuyer = await get(BASE, "/api/tutor/welcome", { cookie: crewBuyer.cookie });
    check(wBuyer.data.status === "crew-buyer", "crew pack buyer status resolved", JSON.stringify(wBuyer.data).slice(0, 120));
    check(/crew pack/.test(wBuyer.data.welcome) && /no seat on this account/.test(wBuyer.data.welcome), "buyer welcome is truthful: pack held, no seat");
    check(!/at full depth/.test(wBuyer.data.welcome), "buyer welcome claims NO seat depth");

    welcomed.free = wFree; welcomed.owner = wOwner; welcomed.plus = wPlus;
    welcomed["crew-seat"] = wSeat; welcomed["crew-buyer"] = wBuyer;

    const wTool = await get(BASE, "/api/tutor/welcome", { cookie: toolBuyer.cookie });
    check(wTool.status === 200 && wTool.data.status === "tool-buyer", "tool-only buyer routed to the tool variant (U-1)", JSON.stringify(wTool.data).slice(0, 120));
    check(wTool.data.defaultScope === "study", "tool welcome opens study help (owner tier, ratified)");
    check(/Background Packet Builder/.test(wTool.data.welcome), "tool welcome names the tool actually held");
    check(/sample depth/.test(wTool.data.welcome), "tool welcome states the sample-depth truth");
    check(!/bundle's picks/.test(wTool.data.welcome), "tool welcome carries NO BYOB sentence (U-1)");
    check(!/study plan/.test(wTool.data.welcome) && !/conversation history/.test(wTool.data.welcome), "tool welcome promises NO PLUS features");
  });

  await section("WELCOME GOLDENS — the five ruled variants unchanged byte-for-byte (U-1 lane)", async () => {
    const gpath = process.env.PD_WELCOME_GOLDENS;
    if (!gpath) {
      console.log("  (skipped — PD_WELCOME_GOLDENS not set; goldens captured pre-U-1 from the pristine tree)");
      return;
    }
    const golden = JSON.parse(fs.readFileSync(gpath, "utf8"));
    for (const k of ["free", "owner", "plus", "crew-seat", "crew-buyer"]) {
      const g = golden[k]?.data ?? {};
      const mine = welcomed[k]?.data ?? {};
      check(
        mine.status === g.status && mine.defaultScope === g.defaultScope && mine.welcome === g.welcome,
        `${k} welcome byte-identical to the pre-U-1 golden`,
        `status ${mine.status}/${g.status} · scope ${mine.defaultScope}/${g.defaultScope} · text ${mine.welcome === g.welcome ? "same" : "DIFFERS"}`,
      );
    }
  });

  await section("SITE-HELP — navigation answered, labeled, map-true", async () => {
    const nav1 = await post(BASE, "/api/tutor/chat", {
      cookie: free.cookie,
      body: { scope: "site-help", message: "Where is my Desk Check?" },
    });
    check(nav1.status === 200, "free navigation → 200", `got ${nav1.status}`);
    check(nav1.data.answerKind === "site-help", "free navigation labeled site-help");
    check(/site map/.test(nav1.data.scopeLine ?? ""), "site-help scope line names the site map", nav1.data.scopeLine ?? "(none)");
    check((nav1.data.reply ?? "").includes("/profile#my-study"), "Desk Check answer points at the true door", (nav1.data.reply ?? "").slice(0, 160));
    check(Array.isArray(nav1.data.siteDoors) && nav1.data.siteDoors.length > 0, "site doors ride the response");
    check(!(nav1.data.reply ?? "").includes(stemFragment), "site-help leaks NO study content");

    const nav2 = await post(BASE, "/api/tutor/chat", {
      cookie: free.cookie,
      body: { scope: "site-help", message: "Where do the flashcards live?" },
    });
    check(/flashcard/i.test(nav2.data.reply ?? "") && /Open it at/.test(nav2.data.reply ?? ""), "flashcards answer names the door", (nav2.data.reply ?? "").slice(0, 160));
    check(nav2.data.usage?.used === 2, "site-help turns meter on the shared counter", JSON.stringify(nav2.data.usage));

    const nav3 = await post(BASE, "/api/tutor/chat", {
      cookie: owner.cookie,
      body: { scope: "site-help", message: "Where is the Exam Sim?" },
    });
    check(nav3.data.answerKind === "site-help" && /sim/i.test(nav3.data.reply ?? ""), "owner navigation answered in the site scope");
    check((nav3.data.siteDoors ?? []).some((d) => d.path.includes("/sim")), "Exam Sim door path is map-true", JSON.stringify(nav3.data.siteDoors));

    const nav4 = await post(BASE, "/api/tutor/chat", {
      cookie: plus.cookie,
      body: { scope: "site-help", message: "How do I reset my password?" },
    });
    check((nav4.data.reply ?? "").includes("/forgot-password"), "plus navigation answered, true door", (nav4.data.reply ?? "").slice(0, 160));

    const silence = await post(BASE, "/api/tutor/chat", {
      cookie: owner.cookie,
      body: { scope: "site-help", message: "Where is the gift shop?" },
    });
    check(silence.status === 200 && /site map doesn't cover that/.test(silence.data.reply ?? ""), "map silence is said plainly", (silence.data.reply ?? "").slice(0, 120));
    check(!/Open it at/.test(silence.data.reply ?? ""), "map silence invents NO door");
  });

  await section("STUDY — members-only, free declined with the welcome framing", async () => {
    const decline = await post(BASE, "/api/tutor/chat", {
      cookie: free.cookie,
      body: { message: "Explain this question to me", questionId: anchoredId },
    });
    check(decline.status === 200 && decline.data.refusal === "scope", "free study ask → scope decline", `got ${decline.status}/${decline.data.refusal}`);
    check(/^That's a study question/.test(decline.data.reply ?? ""), "decline opens with the framing", (decline.data.reply ?? "").slice(0, 80));
    check(/free member/.test(decline.data.reply ?? "") && /navigating the site/.test(decline.data.reply ?? "") && /Once you promote/.test(decline.data.reply ?? ""), "decline carries the greeting's framing");
    check(!(decline.data.reply ?? "").includes(stemFragment), "decline leaks NO study content");
    check(decline.data.answerKind === undefined, "decline is not dressed as site help");

    const study = await post(BASE, "/api/tutor/chat", {
      cookie: owner.cookie,
      body: { message: "Explain this question to me", questionId: anchoredId },
    });
    check(study.status === 200 && typeof study.data.reply === "string" && study.data.reply.length > 0, "owner study ask → served", `got ${study.status}`);
    check(study.data.answerKind === undefined, "study answer carries NO site-help label");
    check(/Answered from/.test(study.data.scopeLine ?? ""), "study answer carries the study scope line", study.data.scopeLine ?? "(none)");
    check(study.data.refusal === undefined, "study answer is not a refusal");
  });

  await section("LOGGING — site-help turns keep their own kind", async () => {
    const hist = await get(BASE, "/api/tutor/history", { cookie: plus.cookie });
    const convos = hist.data.conversations ?? [];
    const msgs = convos.flatMap((c) => c.messages ?? []);
    const siteMsgs = msgs.filter((m) => m.kind === "sitehelp");
    check(siteMsgs.length >= 2, "history carries sitehelp-kind turns", `found ${siteMsgs.length}`);
    check(siteMsgs.every((m) => m.role !== "assistant" || /Open it at|site map doesn't cover/.test(m.content)), "sitehelp assistant rows are navigation text only");
  });
} finally {
  await stopServer(server);
  await assertPortSilent(PORT, "site-help main");
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nSITE-HELP BATTERY: ${passed} passed · ${failed} failed`);
if (failures.length) {
  console.log("Failures:");
  for (const f of failures) console.log(`  - ${f}`);
}
process.exit(failed > 0 ? 1 : 0);
