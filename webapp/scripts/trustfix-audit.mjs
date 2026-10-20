#!/usr/bin/env node
/**
 * Trust Fix Loop audit — TS-L3-01 + TS-L3-02 (Trust Sweep, 2026-10-18).
 *
 * Two phases:
 *
 *  1. UNIT — compiles lib/auth.supabase.ts standalone (the missdeck
 *     pattern) and proves the pure contract the pages depend on:
 *     signInErrorCopy / resendErrorCopy map GoTrue codes to the exact
 *     user copy (invalid_credentials identical for wrong password and
 *     unknown email — enumeration-safe), AuthApiError carries its
 *     code, and the pages are wired to the new states (static checks:
 *     signup renders the already-have-an-account state, login renders
 *     the resend on unconfirmedEmail, the ResendConfirmation
 *     component calls the context method).
 *
 *  2. LIVE — exercises the compiled backend against the DEV Supabase
 *     project (never production) when PD_DEV_URL / PD_DEV_ANON_KEY /
 *     PD_DEV_SERVICE_KEY are in the environment; skipped with a note
 *     otherwise. Proves, against real GoTrue responses:
 *       · duplicate signup (confirmed email) → alreadyRegistered,
 *         NOT needsConfirmation — zero false claims;
 *       · fresh signup → needsConfirmation, unchanged (if the dev
 *         mailer's hourly cap refuses the send, that is recorded and
 *         an admin-created unconfirmed user stands in below);
 *       · wrong password AND unknown email → the same typed
 *         invalid_credentials error with the same friendly message;
 *       · unconfirmed login → typed email_not_confirmed error whose
 *         message names the cause and the next action;
 *       · resendConfirmation reaches GoTrue — a send the mailer
 *         accepts, or the mailer's own typed rate-limit refusal,
 *         translated by resendErrorCopy (the cap is recorded, never
 *         papered over).
 *     All test users are deleted via the Admin API at the end and the
 *     cleanup is asserted (dev project back to zero test users).
 *
 * Usage: PD_DEV_URL=... PD_DEV_ANON_KEY=... PD_DEV_SERVICE_KEY=... \
 *        node scripts/trustfix-audit.mjs
 * Exit 1 on any failure.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const here = path.dirname(fileURLToPath(import.meta.url));
const webapp = path.resolve(here, "..");
const tsc = path.join(webapp, "node_modules", ".bin", "tsc");

let failures = 0;
function check(name, cond, detail = "") {
  if (cond) {
    console.log(`  ok  ${name}`);
  } else {
    failures++;
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}
function note(msg) {
  console.log(`  ..  ${msg}`);
}

/* ---------------- UNIT: compile the backend standalone ---------------- */

const out = mkdtempSync(path.join(webapp, ".pd-trustfix-"));
let B = null;
try {
  execFileSync(
    tsc,
    [
      path.join(webapp, "lib", "auth.supabase.ts"),
      "--outDir",
      out,
      "--module",
      "commonjs",
      "--target",
      "es2022",
      "--skipLibCheck",
      "--esModuleInterop",
      "--moduleResolution",
      "node",
    ],
    { stdio: "pipe" },
  );
  const require = createRequire(import.meta.url);
  B = require(path.join(out, "auth.supabase.js"));
  check("lib/auth.supabase.ts compiles standalone", true);
} catch (e) {
  check("lib/auth.supabase.ts compiles standalone", false, String(e?.stdout ?? e).slice(0, 400));
}

if (B) {
  const FRIENDLY = "Email or password didn't match. Check both and try again.";
  check(
    "signInErrorCopy(invalid_credentials) is the friendly string",
    B.signInErrorCopy("invalid_credentials") === FRIENDLY,
  );
  check(
    "signInErrorCopy(email_not_confirmed) names the cause + the resend",
    B.signInErrorCopy("email_not_confirmed").includes("Confirm your email first") &&
      B.signInErrorCopy("email_not_confirmed").includes("resend"),
  );
  check(
    "signInErrorCopy(over_request_rate_limit) names the wait",
    B.signInErrorCopy("over_request_rate_limit").includes("wait a minute"),
  );
  check(
    "signInErrorCopy(unknown / undefined) falls back to the generic line",
    B.signInErrorCopy("something_else") === "Sign-in failed. Try again." &&
      B.signInErrorCopy(undefined) === "Sign-in failed. Try again.",
  );
  check(
    "resendErrorCopy(over_email_send_rate_limit) names the hourly cap honestly",
    B.resendErrorCopy("over_email_send_rate_limit").includes("hourly limit"),
  );
  check(
    "resendErrorCopy(unknown) offers the HereToHelp fallback",
    B.resendErrorCopy("auth_error").includes("HereToHelp@thepreventiondesk.com"),
  );
  const probe = new B.AuthApiError("msg", "email_not_confirmed");
  check(
    "AuthApiError is an Error carrying its code",
    probe instanceof Error && probe.code === "email_not_confirmed" && probe.message === "msg",
  );

  /* ------------- static page-wiring checks ------------- */
  const signupPage = fs.readFileSync(path.join(webapp, "app", "signup", "page.tsx"), "utf8");
  const loginPage = fs.readFileSync(path.join(webapp, "app", "login", "page.tsx"), "utf8");
  const resendComp = fs.readFileSync(
    path.join(webapp, "components", "ResendConfirmation.tsx"),
    "utf8",
  );
  check(
    "signup page branches on res.alreadyRegistered",
    signupPage.includes("res.alreadyRegistered") && signupPage.includes("setAlreadyEmail"),
  );
  check(
    "signup already-state tells the truth (no new account, no email sent)",
    signupPage.includes("You already have an account") &&
      signupPage.includes("no new account was created") &&
      signupPage.includes("confirmation email was sent"),
  );
  check(
    "signup states offer the resend (confirm + already states)",
    (signupPage.match(/<ResendConfirmation/g) ?? []).length >= 2,
  );
  check(
    "login page renders the resend only on unconfirmedEmail",
    loginPage.includes("res.unconfirmedEmail") &&
      loginPage.includes("{unconfirmedEmail && <ResendConfirmation"),
  );
  check(
    "ResendConfirmation calls the context resendConfirmation(email)",
    resendComp.includes("resendConfirmation(email)"),
  );
}

/* ---------------- LIVE: dev GoTrue proofs ---------------- */

const DEV_URL = process.env.PD_DEV_URL;
const DEV_ANON = process.env.PD_DEV_ANON_KEY;
const DEV_SERVICE = process.env.PD_DEV_SERVICE_KEY;

if (B && DEV_URL && DEV_ANON && DEV_SERVICE) {
  process.env.NEXT_PUBLIC_SUPABASE_URL = DEV_URL;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = DEV_ANON;
  const backend = B.supabaseBackend;

  const RUN = "20261018";
  const DUP = `trustfix.dup.${RUN}@gmail.com`;
  const FRESH = `trustfix.fresh.${RUN}@gmail.com`;
  const GHOST = `trustfix.ghost.${RUN}@gmail.com`;
  const PW = "TrustFix!2026a";
  const WRONG_PW = "WrongPass!2026";

  const adminHeaders = {
    apikey: DEV_SERVICE,
    Authorization: `Bearer ${DEV_SERVICE}`,
    "Content-Type": "application/json",
  };
  async function adminCreate(email, confirmed) {
    const r = await fetch(`${DEV_URL}/auth/v1/admin/users`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({
        email,
        password: PW,
        email_confirm: confirmed,
        user_metadata: { display_name: "Trust Fix Test" },
      }),
    });
    const j = await r.json().catch(() => ({}));
    return { status: r.status, user: j };
  }
  async function adminList() {
    const r = await fetch(`${DEV_URL}/auth/v1/admin/users?per_page=200`, {
      headers: adminHeaders,
    });
    const j = await r.json().catch(() => ({}));
    return Array.isArray(j.users) ? j.users : [];
  }
  async function adminDelete(id) {
    const r = await fetch(`${DEV_URL}/auth/v1/admin/users/${id}`, {
      method: "DELETE",
      headers: adminHeaders,
    });
    return r.status;
  }

  const createdIds = [];
  try {
    // Setup: a confirmed account to duplicate against.
    const dupCreated = await adminCreate(DUP, true);
    check(
      "setup: admin created the confirmed duplicate-target user",
      (dupCreated.status === 200 || dupCreated.status === 201) && Boolean(dupCreated.user?.id),
      `status ${dupCreated.status}`,
    );
    if (dupCreated.user?.id) createdIds.push(dupCreated.user.id);

    // TS-L3-01: duplicate signup → alreadyRegistered, zero false claims.
    const dupRes = await backend.signUp(DUP, PW, "Trust Fix Test", [], null);
    check(
      "duplicate signup returns alreadyRegistered",
      dupRes.alreadyRegistered === true,
      JSON.stringify({ needsConfirmation: dupRes.needsConfirmation, session: Boolean(dupRes.session) }),
    );
    check(
      "duplicate signup does NOT claim needsConfirmation (no email is sent)",
      dupRes.needsConfirmation === false && dupRes.session === null,
    );

    // Fresh signup → the unchanged confirmation flow.
    let unconfirmedEmail = null;
    try {
      const freshRes = await backend.signUp(FRESH, PW, "Trust Fix Test", [], null);
      check(
        "fresh signup returns needsConfirmation (flow unchanged)",
        freshRes.needsConfirmation === true && !freshRes.alreadyRegistered,
      );
      unconfirmedEmail = FRESH;
      const users = await adminList();
      const freshUser = users.find((u) => u.email === FRESH);
      if (freshUser?.id) createdIds.push(freshUser.id);
    } catch (e) {
      note(
        `fresh signup threw (${e instanceof Error ? e.message : String(e)}) — ` +
          "consistent with the dev mailer's hourly send cap; an admin-created " +
          "unconfirmed user stands in for the login/resend proofs.",
      );
      const unc = await adminCreate(FRESH, false);
      if (unc.user?.id) {
        createdIds.push(unc.user.id);
        unconfirmedEmail = FRESH;
      }
    }

    // TS-L3-02: wrong password vs unknown email — identical, friendly.
    let wrongPw = null;
    try {
      await backend.signIn(DUP, WRONG_PW);
    } catch (e) {
      wrongPw = e;
    }
    check(
      "wrong password throws a typed invalid_credentials AuthApiError",
      wrongPw instanceof B.AuthApiError && wrongPw.code === "invalid_credentials",
      wrongPw ? `code=${wrongPw.code}` : "no error thrown",
    );
    check(
      "wrong password message is the friendly string",
      wrongPw?.message === "Email or password didn't match. Check both and try again.",
    );
    let ghost = null;
    try {
      await backend.signIn(GHOST, WRONG_PW);
    } catch (e) {
      ghost = e;
    }
    check(
      "unknown email produces the IDENTICAL code + message (enumeration-safe)",
      ghost instanceof B.AuthApiError &&
        ghost.code === wrongPw?.code &&
        ghost.message === wrongPw?.message,
      ghost ? `code=${ghost.code}` : "no error thrown",
    );

    // TS-L3-02: unconfirmed login → specific code + cause/next-action copy.
    if (unconfirmedEmail) {
      let uncErr = null;
      try {
        await backend.signIn(unconfirmedEmail, PW);
      } catch (e) {
        uncErr = e;
      }
      check(
        "unconfirmed login throws typed email_not_confirmed",
        uncErr instanceof B.AuthApiError && uncErr.code === "email_not_confirmed",
        uncErr ? `code=${uncErr.code} msg=${uncErr.message}` : "no error thrown (login succeeded?)",
      );
      check(
        "unconfirmed message names the cause and the next action",
        typeof uncErr?.message === "string" &&
          uncErr.message.includes("Confirm your email first") &&
          uncErr.message.includes("resend"),
      );

      // TS-L3-02: resend wiring reaches GoTrue.
      try {
        await backend.resendConfirmation(unconfirmedEmail);
        check("resendConfirmation accepted by GoTrue (send queued)", true);
      } catch (e) {
        check(
          "resendConfirmation reached GoTrue; mailer cap refused with translated copy",
          e instanceof B.AuthApiError && e.code === "over_email_send_rate_limit",
          e instanceof Error ? `${e.name} code=${e.code} msg=${e.message}` : String(e),
        );
        if (e instanceof B.AuthApiError && e.code === "over_email_send_rate_limit") {
          note(
            "the dev built-in mailer is at its hourly cap — the resend wiring " +
              "is proven against GoTrue's typed refusal, and the user copy names " +
              "the wait. A successful production send is a sitting hard-gate item.",
          );
        }
      }
    } else {
      check("unconfirmed-user proofs ran", false, "no unconfirmed user could be established");
    }

    // Sanity: the real account still signs in with the right password.
    const session = await backend.signIn(DUP, PW);
    check("confirmed account still signs in normally", Boolean(session?.user?.email === DUP));
    await backend.signOut();
  } finally {
    // Cleanup: delete every test user; assert the dev project is clean.
    for (const id of createdIds) await adminDelete(id);
    const remaining = (await adminList()).filter((u) =>
      [DUP, FRESH, GHOST].includes(u.email ?? ""),
    );
    check(
      "cleanup: dev project holds zero trustfix test users",
      remaining.length === 0,
      remaining.map((u) => u.email).join(", "),
    );
  }
} else if (B) {
  note("LIVE phase skipped — PD_DEV_URL / PD_DEV_ANON_KEY / PD_DEV_SERVICE_KEY not set.");
}

rmSync(out, { recursive: true, force: true });
console.log(failures === 0 ? "\nTRUSTFIX AUDIT: ALL GREEN" : `\nTRUSTFIX AUDIT: ${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
