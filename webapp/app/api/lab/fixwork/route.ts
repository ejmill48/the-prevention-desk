import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import {
  buildChainPayload,
  evaluateGate,
  getProcedureProgress,
  gradeMastery,
  isKnownProcedure,
  masteryCheckPublic,
  masteryCooldown,
  masteryResponseBody,
  recordMasteryResult,
  recordWorkedCorrectView,
} from "@/lib/fixwork.server";

/**
 * Fix the Work (NGR-02) — the server-side gate is the product.
 *
 *   GET  ?procedure=&round=  → chain payload, ONLY when the gate passes
 *   POST { action: "viewed",  procedure }        → record a worked-correct viewing
 *   POST { action: "mastery", procedure, answers } → server-grade the mastery check
 *
 * The prior-knowledge + mastery gate (digestion §A1; QA condition is law)
 * is enforced HERE, on the server: identity comes only from the server
 * access seam (verified Supabase token in production, the dev session
 * cookie locally) — a signed-out request gets a 401 and nothing else.
 * A signed-in student whose procedure_progress row is incomplete gets a
 * 403 whose body carries ONLY gate state (what remains) plus the keyless
 * mastery check (prompts + options — keys never serialize) and ZERO
 * chain bytes: no chain text, no planted index, no correct values exist
 * in that response. Deep-link, refresh, and second-tab requests all
 * re-run this same check, so every bypass path fails closed.
 *
 * Content hold: the only procedure that exists today is the synthetic
 * TEST-ONLY arithmetic chain (mechanics proof). Real chains are held
 * for Watch Me First's worked-correct scripts + Eric's accuracy pass —
 * see hidden_files/tranche-gold/Fix the Work - Content Hold - 2026-10-19.md.
 *
 * LAUNCH STATE (Nov 11, 2026 — GATE IN THE FOLD, seat ruling over the
 * Door Completeness Audit): while "fix-the-work" stands in
 * LAUNCH_HIDDEN_LAB (lib/launch-state.ts), this route refuses before
 * any access or gate work — the page's withheld face is the member
 * surface, and this refusal is its server twin. The synthetic pool
 * stays in tree behind the gate and does not serve: no chain byte,
 * no gate state, and no mastery key moves while listed, for any
 * account class. Deleting the launch-state entry restores this
 * route with the page.
 */
function launchWithheld(): NextResponse | null {
  if (!LAUNCH_HIDDEN_LAB.has("fix-the-work")) return null;
  return NextResponse.json(
    { error: "Fix the Work is not serving right now." },
    { status: 403 },
  );
}

export async function GET(request: Request) {
  const withheld = launchWithheld();
  if (withheld) return withheld;
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to open Fix the Work." }, { status: 401 });
  }
  const url = new URL(request.url);
  const procedure = url.searchParams.get("procedure");
  if (!isKnownProcedure(procedure)) {
    return NextResponse.json({ error: "Unknown procedure." }, { status: 400 });
  }
  const progress = await getProcedureProgress(access.user, procedure);
  const gate = evaluateGate(progress);
  if (!gate.open) {
    // Gate state ONLY: what remains + the keyless mastery check the
    // student clears it with. No chain bytes — by construction this
    // branch never touches a chain definition.
    return NextResponse.json(
      { gate, masteryCheck: masteryCheckPublic() },
      { status: 403 },
    );
  }
  const roundRaw = Number(url.searchParams.get("round"));
  const round = Number.isFinite(roundRaw) && roundRaw >= 1 ? Math.trunc(roundRaw) : 1;
  return NextResponse.json({ gate, chain: buildChainPayload(round) });
}

export async function POST(request: Request) {
  const withheld = launchWithheld();
  if (withheld) return withheld;
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to open Fix the Work." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const { action, procedure, answers } = (body ?? {}) as {
    action?: unknown;
    procedure?: unknown;
    answers?: unknown;
  };
  if (!isKnownProcedure(procedure)) {
    return NextResponse.json({ error: "Unknown procedure." }, { status: 400 });
  }

  if (action === "viewed") {
    // VIEWED SEAM — client-callable ONLY while procedures are synthetic
    // TEST-ONLY; before any real procedure ships, the stamp must be
    // issued server-side by the Watch Me First completion path and this
    // action removed or token-bound.
    //
    // (Play-test F3, W7: today this is a client self-attestation — the
    // gate screen calls it for the synthetic TEST-ONLY procedure, and
    // Watch Me First (NGR-03) will call the same seam when its scripts
    // exist. There is no WMF completion event to bind the stamp to yet,
    // so this action stays named and fenced here, never silent.)
    const ok = await recordWorkedCorrectView(access.user, procedure);
    if (!ok) {
      return NextResponse.json({ error: "The viewing couldn't be recorded." }, { status: 503 });
    }
    const gate = evaluateGate(await getProcedureProgress(access.user, procedure));
    return NextResponse.json({ ok: true, gate });
  }

  if (action === "mastery") {
    // Graded HERE, server-side, against keys that live only in
    // lib/fixwork.server.ts.
    //
    // W7 / F2 cooldown: the persisted burst-window accounting is
    // checked BEFORE grading. A blocked POST is not graded, does not
    // advance the accounting, and gets a plain 429 retry message.
    const progress = await getProcedureProgress(access.user, procedure);
    const cooldown = masteryCooldown(
      progress?.masteryAttempts ?? 0,
      progress?.lastMasteryAttemptAt ?? null,
      Date.now(),
    );
    if (cooldown.blocked) {
      return NextResponse.json(
        { error: "Too many mastery attempts in a short window — please wait a few minutes, then try the mastery check again." },
        { status: 429 },
      );
    }
    // W7 / F2 oracle closure: the response body is shaped by
    // masteryResponseBody — a FAILED attempt returns { passed, total }
    // ONLY (no score, no per-item information); only a PASS carries
    // the score. Gate state is re-read by the client's next GET.
    const { score, total, passed } = gradeMastery(answers);
    await recordMasteryResult(access.user, procedure, score, passed);
    return NextResponse.json(masteryResponseBody({ score, total, passed }));
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
