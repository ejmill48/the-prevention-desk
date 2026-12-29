import { NextResponse } from "next/server";
import { isCertSlug } from "@/lib/certs";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import {
  clearRunState,
  getRunState,
  getRunStateChecked,
  saveRunStateCAS,
  type RunStateExpected,
} from "@/lib/runstate.server";
import { clampSimDeadline, sanitizeRunState } from "@/lib/runstate";
import { examRoster, isExamId, type ExamId } from "@/lib/exam-sets";
import {
  identityClaimsMatch,
  mintRunIdentity,
  rosterHashOf,
  rotateRunIdentity,
  verifyRunToken,
} from "@/lib/run-identity.server";
import type { CertSlug, ExamRunState } from "@/lib/types";

/**
 * In-progress paid-run persistence (RR-L15-02) — the autosave behind
 * the webapp Exam System / Timed Run's save-and-resume promise.
 *
 *   GET    ?cert=&mode=  → { state: ExamRunState | null }
 *   PUT    { cert, mode, state } → { ok: true, updatedAt }
 *   DELETE ?cert=&mode=  → { ok: true }
 *
 * Identity comes ONLY from the server access seam (verified Supabase
 * token in production, the dev session cookie locally) — a signed-out
 * request gets a 401 and writes nothing, ever. Reads and writes of a
 * run require the same entitlement that opens the run itself
 * (canSystem / canSim, mirroring /api/grade's gate exactly), so a
 * lapsed entitlement can neither resume nor overwrite a run; DELETE
 * stays open to any signed-in owner so an abandoned run can always
 * be discarded. The state carries the student's own answers and the
 * run seed — never question text, never keys.
 */

type RunMode = ExamRunState["mode"];

function parseTarget(certRaw: unknown, modeRaw: unknown): { cert: CertSlug; mode: RunMode } | null {
  if (typeof certRaw !== "string" || !isCertSlug(certRaw)) return null;
  if (modeRaw !== "system" && modeRaw !== "sim") return null;
  if (modeRaw === "sim" && certRaw !== "fi2") return null; // the Sim exists for FI-II only (mirrors /api/grade)
  return { cert: certRaw, mode: modeRaw };
}

export async function GET(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your saved run." }, { status: 401 });
  }
  const url = new URL(request.url);
  const target = parseTarget(url.searchParams.get("cert"), url.searchParams.get("mode"));
  if (!target) {
    return NextResponse.json({ error: "Unknown run target." }, { status: 400 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const allowed = target.mode === "sim" ? access.canSim() : access.canSystem(target.cert);
  if (!allowed) {
    return NextResponse.json(
      { error: "This practice set requires the matching purchase or PLUS." },
      { status: 403 },
    );
  }
  const examRaw = url.searchParams.get("exam");
  const exam: ExamId | undefined =
    examRaw && isExamId(examRaw) ? examRaw : undefined;
  const stored = await getRunState(access.user, target.cert, target.mode, exam);
  // Inc394: the bound identity (claims + token hash) never leaves the
  // server; the client learns only that an identity was issued, so a
  // resume without the token can take the explicit reissue path.
  const state = stored
    ? {
        ...stored,
        runToken: null,
        runIdentity: null,
        runIdentityIssued: stored.runIdentity ? true : undefined,
      }
    : null;
  // serverNow rides along so the engine can anchor its Sim clock to
  // the server's time, not the device's (TDOC-2): the offset computed
  // here is what the tick and the resume math consume.
  return NextResponse.json({ state, serverNow: Date.now() });
}

export async function PUT(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to save your run." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const {
    cert: certRaw,
    mode: modeRaw,
    state: stateRaw,
    identityIntent,
  } = (body ?? {}) as {
    cert?: unknown;
    mode?: unknown;
    state?: unknown;
    identityIntent?: unknown;
  };
  const target = parseTarget(certRaw, modeRaw);
  if (!target) {
    return NextResponse.json({ error: "Unknown run target." }, { status: 400 });
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const allowed = target.mode === "sim" ? access.canSim() : access.canSystem(target.cert);
  if (!allowed) {
    return NextResponse.json(
      { error: "This practice set requires the matching purchase or PLUS." },
      { status: 403 },
    );
  }
  // The payload never names its own run: cert/mode come from the
  // validated target, and the state is re-stamped server-side — a
  // client cannot save a run under a cert or mode it didn't address.
  const state = sanitizeRunState(stateRaw, target.cert, target.mode);
  if (!state) {
    return NextResponse.json({ error: "Run state is malformed." }, { status: 400 });
  }
  const nowMs = Date.now();
  // Inc394 — immutable exam-run identity. A system exam run is
  // issued a server token on its first accepted save, bound to
  // user/cert/edition/exam/roster-hash/seed/startedAt. Every later
  // save must present that token with matching claims; a save naming
  // a different exam/seed/startedAt without an explicit new-run
  // issuance rejects 400 with NO state change — switching exams is a
  // distinct new run, never a silent replacement of the standing
  // one. The explicit intents are the only doors past a standing
  // identity: "new" (fresh start / discard / exam switch, distinct
  // token) and "reissue" (the authenticated owner resuming the SAME
  // bound claims without the token — rotation; the prior token stops
  // verifying). A pre-Inc394 legacy save carries no identity and is
  // not gradeable: only an explicit "new" replaces it.
  let issuedToken: string | null = null;
  let runIdentity = state.runIdentity ?? null;
  // Inc396 CAS: the expected standing identity this save validated
  // against. Sim mode is out of the named defect and stays "any".
  let expected: RunStateExpected = { kind: "any" };
  if (target.mode === "system") {
    const checked = await getRunStateChecked(access.user, target.cert, target.mode);
    if (checked.kind === "unavailable") {
      // Uncertainty is not absence: no identity is minted, rotated,
      // or written against an unread standing row.
      return NextResponse.json(
        { error: "The saved run couldn't be read — nothing was saved." },
        { status: 503 },
      );
    }
    const existing = checked.kind === "found" ? checked.state : null;
    const standingIdentity = existing?.runIdentity ?? null;
    expected = standingIdentity
      ? { kind: "hash", tokenHash: standingIdentity.tokenHash }
      : existing
        ? { kind: "legacy" }
        : { kind: "absent" };
    const existingIdentity = existing?.runIdentity ?? null;
    const editionYear = access.editionYearFor(target.cert) ?? null;
    const claims =
      state.exam && isExamId(state.exam)
        ? {
            userId: access.user.id,
            cert: target.cert,
            editionYear,
            exam: state.exam,
            rosterHash: rosterHashOf(
              examRoster(target.cert, state.exam, editionYear ?? undefined),
            ),
            seed: state.seed,
            startedAt: state.startedAt,
          }
        : null;
    const rejectIdentity = () =>
      NextResponse.json(
        {
          error:
            "This save does not carry the standing run's issued identity — start a fresh run or resume the saved run.",
        },
        { status: 400 },
      );
    if (!claims) {
      // No exam identity to bind: never overwrite a standing issued
      // run with an unbound save.
      if (existingIdentity && identityIntent !== "new") return rejectIdentity();
      runIdentity = null;
    } else if (
      existingIdentity &&
      verifyRunToken(state.runToken, existingIdentity) &&
      identityClaimsMatch(existingIdentity, claims)
    ) {
      runIdentity = existingIdentity;
    } else if (identityIntent === "new" || (!existing && !state.runToken)) {
      const minted = mintRunIdentity(claims);
      runIdentity = minted.identity;
      issuedToken = minted.token;
    } else if (
      identityIntent === "reissue" &&
      existingIdentity &&
      identityClaimsMatch(existingIdentity, claims)
    ) {
      const rotated = rotateRunIdentity(existingIdentity);
      runIdentity = rotated.identity;
      issuedToken = rotated.token;
    } else {
      return rejectIdentity();
    }
  }
  // TDOC-2 — the Sim's deadline is SERVER-ANCHORED at save: the
  // stored deadline is the earliest of the run's existing anchor, the
  // client's claim, and the server's own bound (now + limit + slack).
  // An honest client's claim always wins the min unchanged; no save
  // can ever push a deadline out. The clamped value returns with the
  // response and the engine adopts it as the run's deadline.
  let deadlineAt: string | null = state.deadlineAt ?? null;
  if (target.mode === "sim") {
    const existing = await getRunState(access.user, target.cert, target.mode);
    deadlineAt = clampSimDeadline(existing, state, nowMs);
  }
  const saved = {
    ...state,
    deadlineAt,
    updatedAt: new Date(nowMs).toISOString(),
    // The raw token is never stored server-side — hash only, inside
    // the bound identity.
    runToken: null,
    runIdentityIssued: runIdentity ? true : undefined,
    runIdentity,
  };
  const outcome = await saveRunStateCAS(access.user, saved, expected);
  if (outcome === "superseded") {
    // Inc396: a concurrent writer committed a newer identity after
    // this save validated. The standing row is byte-unchanged, no
    // token is issued to the loser, and the engine holds instead of
    // retrying its intent over the winner.
    return NextResponse.json(
      {
        error:
          "This run was superseded by a newer saved run — resume the standing run or start fresh.",
        code: "RUN_SUPERSEDED",
      },
      { status: 409 },
    );
  }
  if (outcome !== "committed") {
    // Honest failure: the engine keeps the run in the browser and
    // says so — it never pretends a save landed that didn't.
    return NextResponse.json({ error: "The run couldn't be saved." }, { status: 503 });
  }
  return NextResponse.json({
    ok: true,
    updatedAt: saved.updatedAt,
    serverNow: nowMs,
    deadlineAt,
    // Returned exactly once at issuance/rotation; absent on ordinary
    // saves, where the client already holds the token.
    ...(issuedToken ? { runToken: issuedToken } : {}),
  });
}

export async function DELETE(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to manage your saved run." }, { status: 401 });
  }
  const url = new URL(request.url);
  const target = parseTarget(url.searchParams.get("cert"), url.searchParams.get("mode"));
  if (!target) {
    return NextResponse.json({ error: "Unknown run target." }, { status: 400 });
  }
  // The four-way split (Nov 7, 2026): a delete naming an exam
  // clears the server row only when the row holds THAT exam's run -
  // a sibling exam's saved run is not this request's to discard.
  // (The caller's own device mirror for the exam clears regardless,
  // client-side.) A delete naming no exam clears as always.
  const examRaw = url.searchParams.get("exam");
  if (examRaw && isExamId(examRaw)) {
    const current = await getRunState(access.user, target.cert, target.mode);
    if (current && current.exam !== examRaw) {
      return NextResponse.json({ ok: true });
    }
  }
  await clearRunState(access.user, target.cert, target.mode);
  return NextResponse.json({ ok: true });
}
