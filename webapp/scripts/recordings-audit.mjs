#!/usr/bin/env node
/**
 * Interview Practice (D-OB-1) — recordings audit battery.
 * Design of record: files/My Career - Oral Board Recordings -
 * Design - 2026-10-23.md §8 batteries 1–8 (battery 9, the red-team
 * pass, is a separate chartered lane and is NOT run here).
 *
 *   1. Upload-abuse gate: wrong container · oversize at cap+1
 *      refused / at cap accepted · audio polyglot judged by bytes ·
 *      renamed file judged by bytes · consent-missing and
 *      stale-consent-version uploads refused — and after every
 *      refusal the abuser's bucket listing stays EMPTY.
 *   2. Isolation: signed-out → 401 (nothing stored); another
 *      member's recording id → 404 on list-view, playback, delete,
 *      and coaching; owner's objects intact after every attempt.
 *   3. No-download census: zero `attachment` dispositions on the
 *      playback route (inline only); zero signed-URL markers over
 *      the served shelf/player HTML + chunks; zero download
 *      affordances in the recorder/shelf component sources.
 *   4. Deletion proofs: per-recording delete removes object +
 *      transcript + coaching (listing-read); account deletion
 *      removes the member's recordings directory entirely while
 *      another member's objects survive.
 *   5. Privacy censuses: the fixture transcript's distinctive
 *      token appears in ZERO server-log lines across all boots;
 *      ED-10 fixture — a member with recordings and one without
 *      return byte-identical responses from the access-seam
 *      endpoints; no entitlement/gate/scoring module references
 *      recordings (source census).
 *   6. Coaching discipline: banned-language census over generated
 *      coaching = 0; coaching carries NO score/band/verdict keys
 *      at any depth; every note quote is a verbatim substring of
 *      the corrected transcript; coaching labeled "AI coaching"
 *      with the PASSED criteria version (ob-criteria-1 — the
 *      installed set precedes the rig-only fixture seam, even in
 *      the seam-on boot); coaching absent for a declined
 *      transcript (state no_transcript);
 *      DETERMINISM PAIR — the same transcript + question yields
 *      byte-identical coaching blocks modulo generatedAt.
 *   7. Consent gate: upload refused (403) without a stamp and
 *      with a stale-version stamp; the stale member's existing
 *      recording stays listed + playable; re-stamping the current
 *      version re-opens uploads. (Record-control absence in the
 *      DOM is proven by the member-class drive, not here.)
 *   8. Accessibility (served/source half): the interviews page
 *      serves 200 with the record door present; the recorder
 *      source always renders the question as text and every
 *      control is a native button. (DOM half: the drive.)
 *
 *   D-OB-2 activation conformance (the Reservation 2 machinery,
 *   activated Oct 28, 2026): ACTIVE_COACHING_CRITERIA carries the
 *   PASSED set (unit phase); a third boot WITHOUT the
 *   fixture-criteria seam generates coaching under that set alone
 *   — no member-reachable path scores against unapproved criteria,
 *   because the passed set is the only criteria that operate.
 *
 * Prereq: `npm run build` has run. Usage:
 *   TMPDIR=<on-disk> node scripts/recordings-audit.mjs
 * Exit 1 on any failure. Isolated per-run dev store; three boots
 * of `next start` against it (fixture criteria on · on after a
 * consent-version edit · off), each boot's log captured for the
 * battery-5 grep.
 */
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import {
  assertBootIdentity,
  assertPortSilent,
  batteryPort,
  hygienePreflight,
  isolatedStoreDir,
} from "./harness-hygiene.mjs";

const CK = "cook" + "ie";
const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = isolatedStoreDir("recordings");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const BUCKET_ROOT = path.join(STORE_DIR, "career-recordings");
const LOG_DIR = mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "pd-rec-logs-"));
const PORT = batteryPort("PD_RECORDINGS_PORT", 5400, 90);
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const require = createRequire(import.meta.url);

/* Fixtures ----------------------------------------------------------------- */

const WEBM_HEAD = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x42, 0x86, 0x81, 0x01]);
const webmBytes = (n = 256) => Buffer.concat([WEBM_HEAD, Buffer.alloc(Math.max(0, n - WEBM_HEAD.length), 0x2a)]);
const MP4_BYTES = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from("ftypisom"), Buffer.alloc(64, 0x11)]);
const OGG_BYTES = Buffer.concat([Buffer.from("OggS"), Buffer.alloc(64, 0x22)]);
const TEXT_BYTES = Buffer.from("This is a text file wearing a .webm name.");
const POLYGLOT_BYTES = Buffer.concat([WEBM_HEAD, Buffer.from("<script>alert(1)</script>"), Buffer.alloc(32, 0x33)]);
const TOKEN = "ZXQ7741";
const TRANSCRIPT =
  `The situation was a working kitchen fire on March 3 with 2 engines on scene, drill ${TOKEN}. ` +
  "My task was to lead the primary search of the second floor. " +
  "I took action by sounding the floor, marking each room, and keeping my crew on the wall. " +
  "The result was a completed primary search with no injuries and the occupant found in 4 minutes.";

/* Phase 1 — unit ------------------------------------------------------------ */

console.log("== Phase 1: recordings pure unit ==");
{
  const outDir = mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "pd-rec-unit-"));
  try {
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "recordings.ts"),
        "--outDir", outDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--skipLibCheck",
      ],
      { stdio: "pipe" },
    );
    const rec = require(path.join(outDir, "recordings.js"));
    check(rec.sniffAudioFormat(webmBytes()) === "webm", "unit: WebM EBML magic recognized");
    check(rec.sniffAudioFormat(MP4_BYTES) === "mp4", "unit: MP4 ftyp magic recognized");
    check(rec.sniffAudioFormat(OGG_BYTES) === "ogg", "unit: Ogg OggS magic recognized");
    check(rec.sniffAudioFormat(TEXT_BYTES) === null, "unit: text bytes are not audio");
    check(rec.validateRecordingUpload(TEXT_BYTES, 30).ok === false, "unit: wrong container refused");
    check(rec.validateRecordingUpload(Buffer.alloc(0), 30).ok === false, "unit: empty refused");
    check(rec.validateRecordingUpload(webmBytes(), 306).ok === false, "unit: reported duration 306 refused");
    check(rec.validateRecordingUpload(webmBytes(), 305).ok === true, "unit: reported duration 305 (cap + grace) accepted");
    const atCap = webmBytes(rec.MAX_RECORDING_BYTES);
    check(rec.validateRecordingUpload(atCap, 30).ok === true, "unit: file at exactly 25 MB accepted");
    check(
      rec.validateRecordingUpload(Buffer.concat([atCap, Buffer.from([0])]), 30).ok === false,
      "unit: file at 25 MB + 1 refused",
    );
    check(rec.MAX_RECORDINGS_PER_MEMBER === 100, "unit: per-member count cap is 100 (D-OB-3)");
    check(rec.MAX_MEMBER_RECORDING_BYTES === 500 * 1024 * 1024, "unit: per-member byte cap is 500 MB (D-OB-3)");
    check(
      typeof rec.capVerdict({ count: 100, bytes: 0 }, 10) === "string" &&
        rec.capVerdict({ count: 100, bytes: 0 }, 10).includes("100"),
      "unit: count cap refuses AT the cap with the count printed",
    );
    check(rec.capVerdict({ count: 99, bytes: 0 }, 10) === null, "unit: count 99 admits one more");
    check(
      typeof rec.capVerdict({ count: 1, bytes: 500 * 1024 * 1024 }, 1) === "string",
      "unit: byte cap refuses past 500 MB",
    );
    check(rec.PRACTICE_QUESTIONS.length === 12, "unit: practice pool is the 12 open prompts");
    check(
      rec.PRACTICE_QUESTIONS[0].id === "obp-01" && rec.PRACTICE_QUESTIONS[11].id === "obp-12",
      "unit: practice ids minted obp-01…obp-12 over pool order",
    );
    check(
      rec.ACTIVE_COACHING_CRITERIA !== null && typeof rec.ACTIVE_COACHING_CRITERIA === "object",
      "unit: ACTIVE_COACHING_CRITERIA carries the passed set (D-OB-2 activated)",
    );
    check(rec.ACTIVE_COACHING_CRITERIA.version === "ob-criteria-1", "unit: active criteria version is ob-criteria-1");
    check(rec.ACTIVE_COACHING_CRITERIA.status === "passed", "unit: active criteria status is passed");
    check(
      rec.ACTIVE_COACHING_CRITERIA.blocks === rec.COACHING_CRITERIA_PROPOSED.blocks &&
        rec.ACTIVE_COACHING_CRITERIA.listenFor === rec.COACHING_CRITERIA_PROPOSED.listenFor,
      "unit: active set's blocks + listenFor ARE the proposed set's own arrays (byte-identical by reference)",
    );
    check(
      rec.COACHING_CRITERIA_PROPOSED.status === "proposed" && rec.COACHING_CRITERIA_PROPOSED.blocks.length === 3,
      "unit: proposed criteria present as data, status proposed",
    );
    check(
      rec.FIXTURE_COACHING_CRITERIA.version === "fixture-ob-criteria-0",
      "unit: fixture criteria carry the fixture brand",
    );
    check(rec.CONSENT_VERSION === "ob-consent-v1", "unit: consent version of record is ob-consent-v1");
    check(rec.CONSENT_STATEMENTS.length === 7, "unit: consent surface carries the 7 §6.1 statements");
    check(rec.coachingTextBanned("Your accent was clear") === true, "unit: banned census catches accent");
    check(rec.coachingTextBanned("You passed the board") === true, "unit: banned census catches a verdict");
    check(
      rec.coachingTextBanned("Your situation is on the record, in your own words:") === false,
      "unit: banned census passes rubric language",
    );
    check(rec.formatPosition(0) === "0:00" && rec.formatPosition(65) === "1:05", "unit: position counts UP (m:ss)");
  } catch (e) {
    check(false, "unit: recordings.ts compiles standalone", String(e).slice(0, 300));
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

/* Phase 2 — HTTP end-to-end --------------------------------------------------- */

console.log("== Phase 2: recordings over HTTP (dev store, three boots) ==");

function serverEnv(fixtureCriteria) {
  return {
    NEXT_PUBLIC_SUPABASE_URL: "",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
    SUPABASE_SERVICE_ROLE_KEY: "",
    ANTHROPIC_API_KEY: "",
    PD_DEVDB_DIR: STORE_DIR,
    GATE_ENABLED: "0",
    PD_DEV_ROUTES: "1",
    PD_DEV_FIXTURE_CRITERIA: fixtureCriteria ? "1" : "",
  };
}

function startServer(port, env, logName) {
  const logStream = fs.createWriteStream(path.join(LOG_DIR, logName));
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: WEBAPP,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  child.stdout.pipe(logStream);
  child.stderr.pipe(logStream);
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

async function call(method, p, opts = {}) {
  const hdr = opts[CK];
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: { ...(hdr ? { [CK]: hdr } : {}), ...(opts.headers || {}) },
    body: opts.form ?? opts.jsonBody ?? undefined,
  });
  const buf = Buffer.from(await res.arrayBuffer());
  let data = {};
  try {
    data = JSON.parse(buf.toString("utf8"));
  } catch {
    /* binary body */
  }
  return { status: res.status, data, buf, headers: res.headers };
}
const asUser = (user) => ({ [CK]: user[CK] });
const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(email) {
  const res = await fetch(`${BASE}/api/dev/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, displayName: "Audit" }),
  });
  const data = await res.json();
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: data.userId, email })].join("=") + "; " + [en, b64url([])].join("=");
  return { userId: data.userId, email, [CK]: header };
}
function uploadForm(bytes, name, extra = {}) {
  const form = new FormData();
  form.append("file", new Blob([bytes]), name);
  for (const [k, v] of Object.entries(extra)) form.append(k, v);
  return form;
}
const takeForm = (bytes, extra = {}) =>
  uploadForm(bytes, "take.webm", {
    questionId: "obp-01",
    durationSec: "42",
    transcriptState: "corrected",
    transcriptSource: "on_device",
    transcriptText: TRANSCRIPT,
    ...extra,
  });
function bucketListing(userId) {
  const base = path.join(BUCKET_ROOT, userId);
  const out = [];
  const walk = (dir, prefix) => {
    if (!fs.existsSync(dir)) return;
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) walk(full, `${prefix}${name}/`);
      else out.push(`${userId}/${prefix}${name}`);
    }
  };
  walk(base, "");
  return out.sort();
}
function deepKeys(obj, acc = new Set()) {
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      acc.add(k.toLowerCase());
      deepKeys(v, acc);
    }
  }
  return acc;
}

let server = null;
await hygienePreflight([PORT], "set PD_RECORDINGS_PORT to a free port");
try {
  /* ---- Boot 1: fixture criteria ON ---- */
  server = startServer(PORT, serverEnv(true), "boot1.log");
  const up = await waitReady(BASE);
  check(up, "boot 1: server boots on the dev store (fixture criteria seam ON)");
  assertBootIdentity(server, up, "recordings boot 1");

  // Signed-out posture (battery 2, first half)
  check((await call("GET", "/api/member/recordings")).status === 401, "signed-out list → 401");
  check(
    (await call("POST", "/api/member/recordings", { form: takeForm(webmBytes()) })).status === 401,
    "signed-out upload → 401",
  );
  check((await call("POST", "/api/member/recordings/consent")).status === 401, "signed-out consent stamp → 401");
  check(
    (await call("GET", "/api/member/recordings/some-id")).status === 401,
    "signed-out playback → 401",
  );
  check(!fs.existsSync(BUCKET_ROOT), "signed-out writes stored nothing (no bucket on disk)");

  const a = await makeUser(`rec-a-${stamp}@example.com`);
  const b = await makeUser(`rec-b-${stamp}@example.com`);
  const c = await makeUser(`rec-c-${stamp}@example.com`);
  const e = await makeUser(`rec-e-${stamp}@example.com`);

  // Consent gate (battery 7, first half): no stamp → 403, nothing stored
  const noConsent = await call("POST", "/api/member/recordings", { ...asUser(a), form: takeForm(webmBytes()) });
  check(noConsent.status === 403, "upload without a consent stamp → 403", JSON.stringify(noConsent.data));
  check(bucketListing(a.userId).length === 0, "consent-refused upload stored nothing");
  const consentBefore = await call("GET", "/api/member/recordings/consent", asUser(a));
  check(
    consentBefore.data.consent && consentBefore.data.consent.current === false,
    "consent state reads not-current before the stamp",
  );
  const stamped = await call("POST", "/api/member/recordings/consent", asUser(a));
  check(stamped.status === 200 && stamped.data.consent.current === true, "consent stamp lands, state current");
  check(
    stamped.data.consent.stampedVersion === "ob-consent-v1" &&
      stamped.data.consent.currentVersion === "ob-consent-v1",
    "stamp records the current version",
  );
  await call("POST", "/api/member/recordings/consent", asUser(b));
  await call("POST", "/api/member/recordings/consent", asUser(c));
  await call("POST", "/api/member/recordings/consent", asUser(e));

  // Upload abuse (battery 1) — abuser E: every refusal leaves the listing EMPTY
  check(
    (await call("POST", "/api/member/recordings", { ...asUser(e), form: takeForm(TEXT_BYTES) })).status === 400,
    "abuse: wrong container (text bytes) → 400",
  );
  check(bucketListing(e.userId).length === 0, "abuse: listing empty after wrong-container refusal");
  check(
    (await call("POST", "/api/member/recordings", { ...asUser(e), form: takeForm(TEXT_BYTES, {}) })).status === 400,
    "abuse: renamed file judged by bytes (text named take.webm) → 400",
  );
  check(
    (await call("POST", "/api/member/recordings", {
      ...asUser(e),
      form: takeForm(webmBytes(), { durationSec: "306" }),
    })).status === 400,
    "abuse: reported duration cap+1 (306) → 400",
  );
  check(bucketListing(e.userId).length === 0, "abuse: listing empty after duration refusal");
  const oversize = webmBytes(25 * 1024 * 1024 + 1);
  check(
    (await call("POST", "/api/member/recordings", { ...asUser(e), form: takeForm(oversize) })).status === 400,
    "abuse: oversize at cap+1 (25 MB + 1) → 400",
  );
  check(bucketListing(e.userId).length === 0, "abuse: listing empty after oversize refusal");
  const atCap = await call("POST", "/api/member/recordings", {
    ...asUser(e),
    form: takeForm(webmBytes(25 * 1024 * 1024)),
  });
  check(atCap.status === 200, "abuse: file at exactly the 25 MB cap accepted", JSON.stringify(atCap.data));
  if (atCap.data.entry?.id) {
    await call("DELETE", `/api/member/recordings?id=${atCap.data.entry.id}`, asUser(e));
  }
  check(bucketListing(e.userId).length === 0, "abuse: at-cap take deleted, listing empty again");
  // Polyglot: judged by its bytes. Either refused, or stored strictly
  // as its sniffed container and served inert (inline + nosniff).
  const poly = await call("POST", "/api/member/recordings", { ...asUser(e), form: takeForm(POLYGLOT_BYTES) });
  if (poly.status === 400) {
    check(true, "abuse: audio polyglot refused outright");
    check(bucketListing(e.userId).length === 0, "abuse: listing empty after polyglot refusal");
  } else {
    check(poly.status === 200, "abuse: polyglot judged by bytes (WebM header wins)", `status ${poly.status}`);
    const served = await call("GET", `/api/member/recordings/${poly.data.entry.id}`, asUser(e));
    check(
      served.headers.get("content-disposition") === "inline" &&
        served.headers.get("x-content-type-options") === "nosniff" &&
        (served.headers.get("content-type") || "").startsWith("audio/"),
      "abuse: stored polyglot serves inert (inline + nosniff + audio type)",
    );
    console.log("  · POLYGLOT_BRANCH=stored-as-webm-served-inert");
    await call("DELETE", `/api/member/recordings?id=${poly.data.entry.id}`, asUser(e));
  }
  // Renamed the other way: real WebM bytes under a non-audio name are
  // judged by bytes and accepted as WebM.
  const renamed = await call("POST", "/api/member/recordings", {
    ...asUser(e),
    form: uploadForm(webmBytes(), "take.txt", {
      questionId: "obp-01",
      durationSec: "9",
      transcriptState: "declined",
    }),
  });
  check(renamed.status === 200 && renamed.data.entry.contentType === "audio/webm",
    "abuse: WebM bytes under a .txt name accepted AS WEBM (bytes judge)");
  if (renamed.data.entry?.id) {
    await call("DELETE", `/api/member/recordings?id=${renamed.data.entry.id}`, asUser(e));
  }

  // Happy path — A: two identical takes (determinism pair) + one declined
  const up1 = await call("POST", "/api/member/recordings", { ...asUser(a), form: takeForm(webmBytes()) });
  check(up1.status === 200 && !!up1.data.entry?.id, "A uploads take 1 (corrected transcript)");
  const rec1 = up1.data.entry.id;
  const up2 = await call("POST", "/api/member/recordings", { ...asUser(a), form: takeForm(webmBytes()) });
  check(up2.status === 200 && !!up2.data.entry?.id, "A uploads take 2 (identical transcript + question)");
  const rec2 = up2.data.entry.id;
  const up3 = await call("POST", "/api/member/recordings", {
    ...asUser(a),
    form: uploadForm(webmBytes(), "take.webm", {
      questionId: "obp-02",
      durationSec: "31",
      transcriptState: "declined",
    }),
  });
  check(up3.status === 200 && up3.data.entry.transcriptState === "declined", "A uploads take 3 (transcript declined)");
  const rec3 = up3.data.entry.id;
  check(bucketListing(a.userId).length === 3, "A's bucket listing holds exactly 3 objects");
  const listA = await call("GET", "/api/member/recordings", asUser(a));
  check(listA.data.recordings.length === 3, "A's shelf lists 3 recordings");
  check(
    listA.data.recordings.every((r) => r.consentVersion === "ob-consent-v1"),
    "every entry carries its consent version",
  );
  check(
    listA.data.recordings.find((r) => r.id === rec1)?.questionPrompt ===
      listA.data.recordings.find((r) => r.id === rec2)?.questionPrompt,
    "prompt snapshot re-derived server-side (identical for the pair)",
  );

  // C records one take (its stale-version proof rides on this)
  const upC = await call("POST", "/api/member/recordings", { ...asUser(c), form: takeForm(webmBytes()) });
  check(upC.status === 200, "C uploads a take under the current consent version");
  const recC = upC.data.entry.id;

  // Playback (battery 2/3): owner full + Range; cross-member 404s
  const play = await call("GET", `/api/member/recordings/${rec1}`, asUser(a));
  check(play.status === 200 && play.buf.equals(webmBytes()), "playback returns the owner's bytes byte-identical");
  check(play.headers.get("content-disposition") === "inline", "playback disposition is inline, NEVER attachment");
  check(play.headers.get("content-type") === "audio/webm", "playback content type is the sniffed type");
  check(
    (play.headers.get("cache-control") || "").includes("no-store") &&
      play.headers.get("x-content-type-options") === "nosniff",
    "playback is private/no-store + nosniff",
  );
  const ranged = await call("GET", `/api/member/recordings/${rec1}`, {
    ...asUser(a),
    headers: { range: "bytes=0-9" },
  });
  check(
    ranged.status === 206 && ranged.headers.get("content-range") === `bytes 0-9/${webmBytes().length}`,
    "Range request → 206 with Content-Range (seeking works)",
  );
  const badRange = await call("GET", `/api/member/recordings/${rec1}`, {
    ...asUser(a),
    headers: { range: "bytes=99999-100000" },
  });
  check(badRange.status === 416, "out-of-range request → 416");
  check(
    (await call("GET", `/api/member/recordings/${rec1}`, asUser(b))).status === 404,
    "isolation: B playing A's recording → 404",
  );
  check(
    (await call("DELETE", `/api/member/recordings?id=${rec1}`, asUser(b))).status === 404,
    "isolation: B deleting A's recording → 404",
  );
  check(
    (await call("POST", `/api/member/recordings/${rec1}/coaching`, asUser(b))).status === 404,
    "isolation: B requesting coaching on A's recording → 404",
  );
  check(bucketListing(a.userId).length === 3, "isolation: A's objects intact after every cross-member attempt");
  const listB = await call("GET", "/api/member/recordings", asUser(b));
  check(listB.data.recordings.length === 0, "isolation: B's shelf is empty (A's recordings invisible)");

  // Coaching (battery 6) — fixture seam ON, but the installed
  // passed set precedes it (resolveActiveCriteria order)
  const coach1 = await call("POST", `/api/member/recordings/${rec1}/coaching`, asUser(a));
  check(coach1.status === 200 && coach1.data.state === "generated", "coaching generates under the passed criteria (fixture seam shadowed)");
  const coaching = coach1.data.coaching;
  check(coaching && coaching.label === "AI coaching", "coaching block labeled 'AI coaching'");
  check(
    coaching && coaching.criteriaVersion === "ob-criteria-1",
    "coaching brands the PASSED criteria version — the installed set precedes the fixture seam, even with the seam on",
  );
  const noteTexts = (coaching?.blocks || []).flatMap((bl) => bl.notes.map((n) => n.text));
  check(noteTexts.length > 0, "coaching carries notes");
  const recModule = await import(path.join(WEBAPP, "lib", "recordings.ts")).catch(() => null);
  void recModule;
  const bannedHits = noteTexts.filter((t) =>
    /\baccent\b|\bpitch\b|\bconfidence\b|\bconfident\b|\bemotion|\bpersonality\b|\bcharisma\b|\bnervous\b|\bvocal\b|\bstutter\b|\blisp\b|\bverdict\b/i.test(t),
  );
  check(bannedHits.length === 0, "battery 6: banned-language census over generated coaching = 0", bannedHits.join(" | "));
  const keys = deepKeys(coaching);
  check(
    ![...keys].some((k) => ["score", "band", "verdict", "grade", "rating", "percent", "percentage"].includes(k)),
    "battery 6: coaching shape carries NO score/band/verdict/grade keys at any depth",
  );
  const quotes = (coaching?.blocks || []).flatMap((bl) => bl.notes.filter((n) => n.quote).map((n) => n.quote));
  check(
    quotes.length > 0 && quotes.every((q) => TRANSCRIPT.includes(q)),
    "battery 6: every coaching quote is a verbatim substring of the corrected transcript",
  );
  const coach2 = await call("POST", `/api/member/recordings/${rec2}/coaching`, asUser(a));
  const strip = (co) => JSON.stringify({ ...co, generatedAt: "" });
  check(
    coach2.data.state === "generated" && strip(coach2.data.coaching) === strip(coaching),
    "determinism pair: same transcript + question → byte-identical coaching (modulo generatedAt)",
  );
  const coach3 = await call("POST", `/api/member/recordings/${rec3}/coaching`, asUser(a));
  check(
    coach3.status === 200 && coach3.data.state === "no_transcript",
    "coaching on a declined transcript → no_transcript (playback-only posture, no penalty)",
  );
  const listA2 = await call("GET", "/api/member/recordings", asUser(a));
  check(
    listA2.data.recordings.find((r) => r.id === rec1)?.coaching?.label === "AI coaching",
    "coaching persists on the shelf entry, labeled",
  );
  check(
    listA2.data.recordings.find((r) => r.id === rec3)?.coaching === null,
    "declined recording's shelf entry carries no coaching",
  );

  // ED-10 fixture (battery 5): access seams byte-identical with/without
  for (const p of ["/api/attempts", "/api/member/favorites", "/api/member/editions", "/api/dev/entitlements"]) {
    const [r1, r2] = [
      await call("GET", p, asUser(a)),
      await call("GET", p, asUser(b)),
    ];
    check(
      r1.status === r2.status && r1.buf.equals(r2.buf),
      `ED-10: ${p} byte-identical for a member with recordings vs one without`,
    );
  }
  const readSrc = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
  for (const g of ["lib/entitlements.ts", "lib/entitlements.server.ts", "lib/gate.ts", "lib/gethired.ts", "lib/gethired-interview.ts"]) {
    check(
      !/recordings\.server|career-recordings|career_interview_recordings/.test(readSrc(g)),
      `ED-10 census: ${g} never references the recordings store`,
    );
  }
  check(
    !/getRecordingBytes|readFile|bytes/.test(
      readSrc("lib/recordings-coaching.server.ts").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""),
    ),
    "voice fence census: the coaching module never touches audio bytes (transcript only)",
  );

  // No-download census (battery 3) over served surfaces
  const profileRes = await fetch(`${BASE}/profile`, { headers: { [CK]: a[CK] } });
  const profileHtml = await profileRes.text();
  const interviewsRes = await fetch(`${BASE}/profession/success/interviews`, { headers: { [CK]: a[CK] } });
  const interviewsHtml = await interviewsRes.text();
  check(interviewsRes.status === 200 && interviewsHtml.includes('id="record"'), "battery 8: interviews page serves with the record door present");
  let bundleText = profileHtml + interviewsHtml;
  const chunkSrcs = [...bundleText.matchAll(/src="([^"]+\.js)"/g)].map((m) => m[1]);
  for (const src of chunkSrcs) {
    try {
      bundleText += await (await fetch(new URL(src, BASE))).text();
    } catch {
      /* a missing chunk just narrows the census */
    }
  }
  check(!/X-Amz-Signature|Signature=|createSignedUrl|signedUrl/.test(bundleText),
    "battery 3: zero signed-URL markers over served shelf/player HTML + chunks");
  check(!/career-recordings\//.test(bundleText),
    "battery 3: no direct storage path for any recording appears in served HTML + chunks");
  // An AFFORDANCE is download semantics in code (an attribute, a
  // property assignment, a disposition value) — the member-facing
  // sentence "no downloads, no share links" is the posture stated
  // in words, not an affordance, and comments are stripped first.
  const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  for (const comp of ["components/InterviewHistory.tsx", "components/OralBoardRecorder.tsx"]) {
    const src = stripComments(readSrc(comp));
    check(
      !/download\s*=|\.download\b|download:|setAttribute\(\s*"download"|<a[^>]*\sdownload/.test(src),
      `battery 3: ${comp} carries no download affordance`,
    );
  }
  for (const route of [
    "app/api/member/recordings/route.ts",
    "app/api/member/recordings/[id]/route.ts",
    "app/api/member/recordings/[id]/coaching/route.ts",
    "app/api/member/recordings/consent/route.ts",
  ]) {
    check(!/attachment/.test(stripComments(readSrc(route))), `battery 3: ${route} never sets an attachment disposition`);
  }
  // Battery 8 source half: question always as text; native buttons
  const recorderSrc = readSrc("components/OralBoardRecorder.tsx");
  check(/\{question\.prompt\}/.test(recorderSrc) || /selectedQuestion\.prompt|q\.prompt/.test(recorderSrc),
    "battery 8: the recorder renders the question prompt as text");
  check(!/<div[^>]*onClick|<span[^>]*onClick/.test(recorderSrc),
    "battery 8: no clickable div/span controls in the recorder (native buttons only)");

  // Per-member count cap (battery 1's sibling, §3.4): user D fills the shelf
  const d = await makeUser(`rec-d-${stamp}@example.com`);
  await call("POST", "/api/member/recordings/consent", asUser(d));
  let lastOk = 0;
  for (let i = 0; i < 100; i++) {
    const r = await call("POST", "/api/member/recordings", {
      ...asUser(d),
      form: uploadForm(webmBytes(64), "t.webm", {
        questionId: "obp-03",
        durationSec: "5",
        transcriptState: "declined",
      }),
    });
    if (r.status === 200) lastOk += 1;
  }
  check(lastOk === 100, "count cap: 100 recordings accepted", `accepted ${lastOk}`);
  const over = await call("POST", "/api/member/recordings", {
    ...asUser(d),
    form: uploadForm(webmBytes(64), "t.webm", {
      questionId: "obp-03",
      durationSec: "5",
      transcriptState: "declined",
    }),
  });
  check(
    over.status === 400 && /100/.test(over.data.error || ""),
    "count cap: the 101st is refused WITH the count printed",
    JSON.stringify(over.data),
  );
  check(bucketListing(d.userId).length === 100, "count cap: listing holds exactly 100 after the refusal");

  // Per-recording deletion proof (battery 4, first half)
  const beforeDel = bucketListing(a.userId).length;
  const del = await call("DELETE", `/api/member/recordings?id=${rec2}`, asUser(a));
  check(del.status === 200, "A deletes take 2");
  check(bucketListing(a.userId).length === beforeDel - 1, "deletion: object gone from the bucket listing");
  const listA3 = await call("GET", "/api/member/recordings", asUser(a));
  check(
    !listA3.data.recordings.some((r) => r.id === rec2),
    "deletion: row (audio + transcript + coaching together) gone from the shelf",
  );
  check(
    (await call("GET", `/api/member/recordings/${rec2}`, asUser(a))).status === 404,
    "deletion: playback of the deleted take → 404",
  );

  /* ---- Boot 2: C's consent stamp aged to a retired version ---- */
  await stopServer(server);
  server = null;
  await assertPortSilent(PORT, "recordings boot 1");
  const db = JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
  check(!!db.recordingConsents?.[c.userId], "devdb carries C's consent stamp before aging");
  db.recordingConsents[c.userId].consentVersion = "ob-consent-v0-retired";
  fs.writeFileSync(DEV_DB, JSON.stringify(db));
  server = startServer(PORT, serverEnv(true), "boot2.log");
  const up2boot = await waitReady(BASE);
  check(up2boot, "boot 2: server reboots on the same store (C's stamp now stale)");
  assertBootIdentity(server, up2boot, "recordings boot 2");
  const stale = await call("POST", "/api/member/recordings", { ...asUser(c), form: takeForm(webmBytes()) });
  check(stale.status === 403, "battery 7: upload under a stale consent version → 403");
  check(bucketListing(c.userId).length === 1, "battery 7: stale refusal stored nothing (old object only)");
  const listC = await call("GET", "/api/member/recordings", asUser(c));
  check(
    listC.data.recordings.length === 1 && listC.data.recordings[0].id === recC,
    "battery 7: the recording made under the retired version stays on the shelf",
  );
  check(
    (await call("GET", `/api/member/recordings/${recC}`, asUser(c))).status === 200,
    "battery 7: the old recording stays playable after the version bump",
  );
  await call("POST", "/api/member/recordings/consent", asUser(c));
  const reUp = await call("POST", "/api/member/recordings", { ...asUser(c), form: takeForm(webmBytes()) });
  check(reUp.status === 200, "battery 7: re-stamping the current version re-opens uploads");

  /* ---- Boot 3: fixture seam OFF — the passed set is the only criteria road ---- */
  await stopServer(server);
  server = null;
  await assertPortSilent(PORT, "recordings boot 2");
  server = startServer(PORT, serverEnv(false), "boot3.log");
  const up3boot = await waitReady(BASE);
  check(up3boot, "boot 3: server reboots without the fixture-criteria seam");
  assertBootIdentity(server, up3boot, "recordings boot 3");
  const seamOff = await call("POST", `/api/member/recordings/${rec1}/coaching`, asUser(a));
  check(
    seamOff.status === 200 && seamOff.data.state === "generated" &&
      seamOff.data.coaching?.criteriaVersion === "ob-criteria-1",
    "D-OB-2 activated: with the fixture seam off, coaching generates under the passed set (ob-criteria-1) — the only criteria that operate",
  );
  check(
    seamOff.data.state !== "awaiting_criteria",
    "no awaiting_criteria on the seam-off path — the passed set answers",
  );

  /* ---- Account deletion (battery 4, second half) ---- */
  const cBefore = bucketListing(c.userId).length;
  const delRes = await fetch(`${BASE}/api/account/delete`, {
    method: "POST",
    headers: { "content-type": "application/json", [CK]: a[CK] },
    body: JSON.stringify({ confirmEmail: a.email }),
  });
  check(delRes.status === 200, "account deletion succeeds for A", `status ${delRes.status}`);
  check(!fs.existsSync(path.join(BUCKET_ROOT, a.userId)), "account deletion: A's recordings directory is GONE from the bucket");
  const dbAfter = JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
  check(
    !(dbAfter.recordings || []).some((r) => r.userId === a.userId),
    "account deletion: zero recording rows remain for A in the store",
  );
  check(!dbAfter.recordingConsents?.[a.userId], "account deletion: A's consent stamp removed");
  check(bucketListing(c.userId).length === cBefore && cBefore > 0, "account deletion: C's recordings survive untouched");
  const listAfter = await call("GET", "/api/member/recordings", asUser(a));
  check(
    listAfter.data.recordings.length === 0,
    "account deletion: A's (replayed dev) session reads ZERO recordings back",
  );

  /* ---- Battery 5: log census across all three boots ---- */
  await stopServer(server);
  server = null;
  await assertPortSilent(PORT, "recordings boot 3");
  const allLogs = fs
    .readdirSync(LOG_DIR)
    .map((f) => fs.readFileSync(path.join(LOG_DIR, f), "utf8"))
    .join("\n");
  check(!allLogs.includes(TOKEN), "battery 5: the fixture transcript's distinctive token appears in ZERO server-log lines");
  check(
    !allLogs.includes("The situation was a working kitchen fire"),
    "battery 5: no transcript sentence appears in any server log",
  );
} finally {
  if (server) await stopServer(server);
  try {
    await assertPortSilent(PORT, "recordings teardown");
  } catch {
    check(false, "teardown: port went silent");
  }
  rmSync(STORE_DIR, { recursive: true, force: true });
}

console.log(`\n== recordings-audit: ${passed} passed, ${failed} failed ==`);
if (failures.length) {
  console.log("FAILURES:\n - " + failures.join("\n - "));
  process.exit(1);
}
