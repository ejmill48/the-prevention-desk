// VC8-LIVE-7 regression matrix (Dec 23, 2026) — node:test, no deps.
// Exercises signUpToDesk's response-shape logic by transpiling
// mobile/lib/signin.ts with stubbed config/mobile-session modules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = fs.mkdtempSync(path.join(os.tmpdir(), "pd-signup-"));
fs.mkdirSync(path.join(out, "lib"), { recursive: true });
fs.copyFileSync(path.join(MOBILE, "lib/signin.ts"), path.join(out, "lib/signin.ts"));
fs.writeFileSync(path.join(out, "lib/config.ts"), `
export const API_BASE_URL = "https://api.test";
export const SUPABASE_URL = "https://supa.test";
export const SUPABASE_ANON_KEY = "anon";
export const supabaseConfigured = () => true;
`);
fs.writeFileSync(path.join(out, "lib/mobile-session.ts"), `
export class ServerAnsweredError extends Error { constructor(t){ super(t); this.serverText = t; } }
export const exchanged = [];
export async function exchangeSupabaseSession(base, token){ exchanged.push(token); }
export async function saveMobileToken(){}
`);
try {
  execFileSync(process.execPath, [process.env.TPD_TSC || path.join(MOBILE, "../webapp/node_modules/typescript/bin/tsc"),
    path.join(out, "lib/signin.ts"), "--outDir", out, "--module", "commonjs", "--target", "es2022", "--skipLibCheck", "--esModuleInterop"], { stdio: "pipe" });
} catch { /* tsc type errors against the stubs do not block emit; the existence check below is the gate */ }
if (!fs.existsSync(path.join(out, "signin.js"))) throw new Error("transpile produced no signin.js");
const require = createRequire(import.meta.url);
const { signUpToDesk } = require(path.join(out, "signin.js"));
const session = require(path.join(out, "mobile-session.js"));

function stubFetch(handler) { globalThis.fetch = handler; }
const jsonRes = (status, obj) => Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(obj) });

test("session shape: registration with immediate session exchanges once", async () => {
  session.exchanged.length = 0;
  stubFetch(() => jsonRes(200, { access_token: "tok-1", user: { id: "u1" } }));
  const r = await signUpToDesk("a@b.c", "pw");
  assert.equal(r.ok, true); assert.equal(r.confirmSent, false);
  assert.deepEqual(session.exchanged, ["tok-1"]);
});

test("nested user shape: confirmation pending succeeds, no exchange", async () => {
  session.exchanged.length = 0;
  stubFetch(() => jsonRes(200, { user: { id: "u2", email: "a@b.c" }, session: null }));
  const r = await signUpToDesk("a@b.c", "pw");
  assert.equal(r.ok, true); assert.equal(r.confirmSent, true);
  assert.deepEqual(session.exchanged, []);
});

test("FLAT user shape (the VC8-LIVE-7 false negative): succeeds as confirmSent", async () => {
  session.exchanged.length = 0;
  stubFetch(() => jsonRes(200, { id: "u3", email: "a@b.c", confirmation_sent_at: "2026-12-23T00:00:00Z" }));
  const r = await signUpToDesk("a@b.c", "pw");
  assert.equal(r.ok, true); assert.equal(r.confirmSent, true);
  assert.deepEqual(session.exchanged, []);
});

test("duplicate account: answered error surfaces GoTrue text, not unreachable", async () => {
  stubFetch(() => jsonRes(422, { msg: "User already registered" }));
  const r = await signUpToDesk("a@b.c", "pw");
  assert.equal(r.ok, false); assert.match(r.error, /already registered/);
  assert.equal(r.unreachable, undefined);
});

test("network failure: unreachable flag set", async () => {
  stubFetch(() => Promise.reject(new TypeError("fetch failed")));
  const r = await signUpToDesk("a@b.c", "pw");
  assert.equal(r.ok, false); assert.equal(r.unreachable, true);
});

test("closure-controlled HTTP error (503 maintenance body): answered, not unreachable", async () => {
  stubFetch(() => jsonRes(503, { message: "Service paused" }));
  const r = await signUpToDesk("a@b.c", "pw");
  assert.equal(r.ok, false); assert.match(r.error, /paused/);
  assert.equal(r.unreachable, undefined);
});

test("closure-controlled HTTP 200 with non-JSON body: generic failure, not success, not unreachable", async () => {
  stubFetch(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.reject(new Error("bad json")) }));
  const r = await signUpToDesk("a@b.c", "pw");
  assert.equal(r.ok, false); assert.equal(r.unreachable, undefined);
});
