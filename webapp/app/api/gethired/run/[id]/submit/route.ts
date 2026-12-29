import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import {
  claimRunStep,
  createLetter,
  getInterview,
  getRun,
  listLetters,
  releaseRunClaim,
  updateRun,
} from "@/lib/gethired.server";
import { judgeGameApplication } from "@/lib/gethired";
import { isEmptyPracticeAnswers } from "@/lib/career";
import { accessFor, consumeForRun } from "@/lib/gethired-access.server";
import { evaluatePosting, postingById } from "@/lib/gethired-bank";
import {
  letterDateLabel,
  nextLetterRevealISO,
  readAnswersEnvelope,
  readScreenResult,
  sealedRunViewForStored,
} from "@/lib/gethired-view";

/**
 * Submit the application — THE consumption point (Wave 2a).
 *
 * RT-01 CLAIM DISCIPLINE (Red Team fix, Oct 19, 2026): before any
 * consumption, judging, or letter-writing, this route must WIN the
 * run's own submit claim — one atomic conditional transition
 * (claimRunStep; the consumeUnlock pattern promoted to the run).
 * Exactly one parallel racer can win it. Losers consume nothing,
 * judge nothing, and write no letters: they wait briefly for the
 * winner's stored state and return it idempotently (or, if the
 * winner released without completing — an honest pre-spend refusal —
 * contend for the claim themselves). A claim older than
 * GH_CLAIM_STALE_MS (10 minutes, lib/gethired.server.ts) whose step
 * never completed may be re-claimed, so a crashed winner is never a
 * life sentence for the run. Sequential idempotence is unchanged:
 * a run whose consumedAt is set returns its stored state verbatim.
 *
 * RT-03 SEAL DISCIPLINE (Foundation Amendment governs): the response
 * carries ONLY the provisional advancement fact — { passed } — where
 * an integrity-failed run reports passed:false, true and complete
 * (it does not advance). NO integrity flag, reason, or vocabulary
 * that distinguishes integrity from an ordinary screen-out rides
 * this response or the run room's post-submit state; the integrity
 * letter and its findings reveal on the letter's schedule, like
 * every verdict. Response: { ok, passed, provisional: true,
 * letterDate, view } — the view is the sealed view, pre-reveal by
 * construction, so it cannot distinguish the outcomes either.
 */
type Ctx = { params: Promise<{ id: string }> };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(_request: Request, ctx: Ctx) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to submit your application." }, { status: 401 });
  }
  const user = access.user;
  const { id } = await ctx.params;
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  const run = await getRun(user, id);
  if (!run) {
    return NextResponse.json({ ok: false, error: "That run isn't in your record." }, { status: 404 });
  }

  const sealedResponse = async (r: NonNullable<typeof run>, extra: Record<string, unknown> = {}) => {
    const [letters, interview] = await Promise.all([listLetters(user, r.id), getInterview(user, r.id)]);
    const stored = readScreenResult(r.screenJson);
    return NextResponse.json({
      ok: true,
      passed: stored ? stored.screen.passed : false,
      provisional: true,
      letterDate: r.letter1RevealAt ? letterDateLabel(r.letter1RevealAt) : null,
      view: sealedRunViewForStored(r, letters, interview),
      ...extra,
    });
  };

  // F-2 (QA recheck, Oct 19, 2026): a submit is only TRUTHFULLY
  // idempotent once the twin's step has COMPLETED — consumedAt is
  // stamped before the verdict lands, so a racer arriving (or
  // losing) mid-step must wait for the stored result, never report
  // the half-state, and never 409 "nothing was submitted or spent"
  // about a run its twin did submit and spend. isComplete /
  // waitForCompletion are that rule, applied at entry, on a claim
  // loss, and after any failed eligibility / token-claim check.
  const isComplete = (r: NonNullable<typeof run>) =>
    Boolean(r.consumedAt && readScreenResult(r.screenJson));
  const waitForCompletion = async (r0: NonNullable<typeof run>) => {
    let r = r0;
    for (let i = 0; i < 50 && !isComplete(r); i++) {
      if (!r.consumedAt || !r.submitClaimedAt) break; // not mid-step
      await sleep(100);
      const fresh = await getRun(user, r.id);
      if (!fresh) break;
      r = fresh;
    }
    return r;
  };
  const twinSettledResponse = async () => {
    const fresh = (await getRun(user, run.id)) ?? run;
    const settled = await waitForCompletion(fresh);
    return isComplete(settled) ? sealedResponse(settled, { alreadySubmitted: true }) : null;
  };

  // Idempotence: already consumed ⇒ the stored state, verbatim —
  // waiting out a twin's in-flight step first when one is mid-step.
  if (run.consumedAt) {
    const settled = await waitForCompletion(run);
    return sealedResponse(settled, { alreadySubmitted: true });
  }
  if (run.status !== "in_application" && run.status !== "drawn") {
    return NextResponse.json(
      { ok: false, error: "This run can't be submitted from its current state." },
      { status: 409 },
    );
  }
  const env = readAnswersEnvelope(run.answersJson);
  if (!env.practice) {
    return NextResponse.json(
      { ok: false, error: "There's no application to submit yet — fill in the form first." },
      { status: 400 },
    );
  }
  // Emptiness gate (Stage 7 cure, 2026-10-22): a saved all-blank
  // form is a draft, not a submission — refuse BEFORE the claim, so
  // the loop is not consumed, nothing is judged, and no letter is
  // written. The applicant can fill the form in and submit for real.
  if (isEmptyPracticeAnswers(env.practice)) {
    return NextResponse.json(
      { ok: false, error: "That application is empty — fill in the form first. Nothing was submitted or spent." },
      { status: 400 },
    );
  }
  const posting = postingById(run.postingId);
  if (!posting) {
    return NextResponse.json({ ok: false, error: "This run's posting is missing from the bank." }, { status: 500 });
  }

  // THE CLAIM — won before any consumption/judging/letter-writing.
  // Losers poll the stored state: the winner's completion
  // (consumedAt) converts them to the idempotent response; a
  // released claim lets a loser contend in turn; after the wait
  // bound a loser returns the current stored state (200, unspent,
  // unjudged) rather than acting.
  let claimStamp: string | null = null;
  for (let attempt = 0; attempt < 50 && !claimStamp; attempt++) {
    claimStamp = await claimRunStep(user, run.id, "submit");
    if (claimStamp) break;
    const fresh = await getRun(user, run.id);
    if (fresh && isComplete(fresh)) return sealedResponse(fresh, { alreadySubmitted: true });
    if (!fresh?.submitClaimedAt && !fresh?.consumedAt) continue; // claim released unspent — contend again
    if (attempt === 49) {
      const settled = await waitForCompletion(fresh ?? run);
      return sealedResponse(settled);
    }
    await sleep(100);
  }
  if (!claimStamp) return sealedResponse(run);

  // Eligibility is re-checked at submit — this check governs. A
  // refusal here spent nothing, so the claim releases for the retry.
  const info = await accessFor(user, access);
  if (!info.eligible) {
    // F-2: before any 409 that says "nothing was submitted", prove
    // it — a twin may have settled this run while we checked.
    const twin = await twinSettledResponse();
    if (twin) return twin;
    await releaseRunClaim(user, run.id, "submit", claimStamp);
    return NextResponse.json(
      {
        ok: false,
        error: info.nextFreeDate
          ? `No loop is available right now — your next free loop opens ${info.nextFreeDate}. Nothing was submitted or spent.`
          : "No loop is available right now. Nothing was submitted or spent.",
        nextFreeDate: info.nextFreeDate,
      },
      { status: 409 },
    );
  }

  // Consume first (stamp or token claim). A failed token claim ⇒
  // ineligible, never a half-state: nothing else has been written.
  const via = await consumeForRun(user, run, info);
  if (!via) {
    // F-2, same rule on the lost-token-claim path: re-read first.
    const twin = await twinSettledResponse();
    if (twin) return twin;
    await releaseRunClaim(user, run.id, "submit", claimStamp);
    return NextResponse.json(
      {
        ok: false,
        error: info.nextFreeDate
          ? `That loop couldn't be spent — your next free loop opens ${info.nextFreeDate}. Nothing was submitted.`
          : "That loop couldn't be spent. Nothing was submitted.",
        nextFreeDate: info.nextFreeDate,
      },
      { status: 409 },
    );
  }

  const evaluation = evaluatePosting(env.practice, posting);
  const result = judgeGameApplication(env.practice, new Date(), null, undefined, evaluation.gate);
  const revealAt = nextLetterRevealISO(new Date());

  // The store write carries the verdict; if it fails after
  // consumption, the stamp stands (the run exists — a failed later
  // step never un-stamps) and the player retries against the
  // idempotence path above once the record lands.
  const updated = await updateRun(user, run.id, {
    screenJson: result,
    appScore: result.applicationScore,
    classBGateFailure:
      result.core.classBGateFailure || evaluation.gate.failed,
    letter1RevealAt: revealAt,
    status: "awaiting_letter",
  });
  if (!updated) {
    return NextResponse.json(
      { ok: false, error: "The judging ran but the verdict didn't save — reload your run; if it shows as submitted, it landed." },
      { status: 502 },
    );
  }

  const kind = result.integrityFail ? "integrity" : result.screen.passed ? "resume_invite" : "terminal";
  await createLetter(user, { runId: run.id, kind, revealAt });

  return sealedResponse(updated);
}
