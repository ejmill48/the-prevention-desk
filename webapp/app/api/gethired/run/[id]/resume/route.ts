import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  claimRunStep,
  consumeReviewToken,
  createLetter,
  getInterview,
  getRun,
  listLetters,
  releaseRunClaim,
  unspentReviewCount,
  updateRun,
} from "@/lib/gethired.server";
import { inGameReviewHistory } from "@/lib/gethired-loop.server";
import { getResumeDoc } from "@/lib/career.server";
import { checkResumeText, resumeTextOf } from "@/lib/career";
import {
  crossCheckApplicationResume,
  judgeGameApplication,
  resumeScore,
} from "@/lib/gethired";
import { runResumeReview } from "@/lib/career-review.server";
import { evaluatePosting, postingById } from "@/lib/gethired-bank";
import {
  isLetter1Revealed,
  letterDateLabel,
  readAnswersEnvelope,
  readBandRound,
  readScreenResult,
  sealedRunViewForStored,
  wrapBandRound,
} from "@/lib/gethired-view";

/**
 * The resume round (Wave 2a). POST → { ok, view (band revealed) }.
 *
 * Guards (stage gating — every denial is a 4xx with NO state change):
 *  · signed-out → 401 · another member's run → 404.
 *  · the band is already issued → the sealed view, idempotently.
 *  · status must be awaiting_letter → else 409.
 *  · Letter 1 must have revealed (its stamped time, OR the 3rd-visit
 *    rule) → else 409 "your letter hasn't arrived yet" + the DATE.
 *  · the screening outcome must have been ADVANCE → else 409.
 *
 * Snapshot rule (design §3.4): the resume text graded is a COPY on
 * the run — the member's current career resume (career seam:
 * getResumeDoc + resumeTextOf), or an optional pasted text in the
 * body (a run-specific turn-in; stored on the run only — the living
 * document is never touched by the game).
 *
 * Grading order is the fence: the band is computed FIRST, from the
 * deterministic inputs only (resumeScore over checkResumeText facts
 * + the Class C cross-checks + judgeGameApplication). The in-game
 * E5(b) review runs AFTER, on the snapshot, and its findings are
 * stored as color commentary BELOW the grade — AI output never
 * enters a band input, and if the review throws, the band still
 * issues. The band reveal is immediate (the band page IS the reveal
 * surface); Letter 2 — the inbox copy of the same verdict (an
 * interview invitation for Band 4, a routing letter for Bands 1–3) —
 * is created with revealAt = now.
 *
 * NOTE on the task's seam name: the career seam exports the resume
 * document reader as getResumeDoc (lib/career.server.ts); resumeTextOf
 * is lib/career's assembler. Same seam, real names.
 */
type Ctx = { params: Promise<{ id: string }> };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(request: Request, ctx: Ctx) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ ok: false, error: "Sign in to turn in your resume." }, { status: 401 });
  }
  const user = access.user;
  const { id } = await ctx.params;
  const run = await getRun(user, id);
  if (!run) {
    return NextResponse.json({ ok: false, error: "That run isn't in your record." }, { status: 404 });
  }
  const letters = await listLetters(user, run.id);

  if (readBandRound(run.screenJson)) {
    const interview = await getInterview(user, run.id);
    return NextResponse.json({ ok: true, alreadyIssued: true, view: sealedRunViewForStored(run, letters, interview) });
  }
  if (run.status !== "awaiting_letter") {
    return NextResponse.json(
      { ok: false, error: "The resume round isn't open for this run — it opens when your Letter 1 arrives and only for applications that cleared screening." },
      { status: 409 },
    );
  }
  const now = new Date();
  if (!isLetter1Revealed(run, letters, now)) {
    return NextResponse.json(
      {
        ok: false,
        error: run.letter1RevealAt
          ? `Your letter hasn't arrived yet — it arrives ${letterDateLabel(run.letter1RevealAt)}. The resume round opens when it does.`
          : "Your letter hasn't arrived yet. The resume round opens when it does.",
        letterDate: run.letter1RevealAt ? letterDateLabel(run.letter1RevealAt) : null,
      },
      { status: 409 },
    );
  }
  const screen = readScreenResult(run.screenJson);
  if (!screen || screen.integrityFail || !screen.screen.passed) {
    return NextResponse.json(
      { ok: false, error: "This run didn't clear screening, so there is no resume round — the letter carries your routing instead." },
      { status: 409 },
    );
  }
  const env = readAnswersEnvelope(run.answersJson);
  if (!env.practice) {
    return NextResponse.json({ ok: false, error: "This run's application is missing — the resume has nothing to be graded against." }, { status: 409 });
  }

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    /* body optional — the career resume is the default turn-in */
  }
  const raw = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const pasted = typeof raw.text === "string" ? raw.text.trim().slice(0, 20000) : "";

  let resumeText: string;
  let resumeSource: string;
  if (pasted.length >= 40) {
    resumeText = pasted;
    resumeSource = "pasted_turn_in";
  } else {
    const doc = await getResumeDoc(user);
    if (!doc) {
      return NextResponse.json(
        { ok: false, error: "You have no saved resume to turn in — build one in the Resume Builder, or paste this run's resume text here." },
        { status: 400 },
      );
    }
    const assembled = resumeTextOf(doc);
    if (assembled.text.trim().length < 40) {
      return NextResponse.json(
        { ok: false, error: "Your saved resume is nearly empty — there's too little to grade. Fill it in, or paste this run's resume text here." },
        { status: 400 },
      );
    }
    resumeText = assembled.text;
    resumeSource = "career_resume";
  }

  // RT-07 CLAIM DISCIPLINE (Red Team fix, Oct 19, 2026): before any
  // judging, review, token consumption, or letter-writing, this
  // route must WIN the run's resume claim — one atomic conditional
  // transition (claimRunStep; the consumeUnlock pattern promoted to
  // the run). Exactly one parallel racer can win; losers run no
  // review, spend no token, and write no duplicate Letter 2 — they
  // wait briefly for the winner's band round and return it via the
  // alreadyIssued path. A claim older than GH_CLAIM_STALE_MS whose
  // step never completed may be re-claimed (a crashed winner is
  // never a life sentence).
  let claimStamp: string | null = null;
  for (let attempt = 0; attempt < 50 && !claimStamp; attempt++) {
    claimStamp = await claimRunStep(user, run.id, "resume");
    if (claimStamp) break;
    const fresh = await getRun(user, run.id);
    if (fresh && readBandRound(fresh.screenJson)) {
      const [freshLetters, freshInterview] = await Promise.all([listLetters(user, run.id), getInterview(user, run.id)]);
      return NextResponse.json({ ok: true, alreadyIssued: true, view: sealedRunViewForStored(fresh, freshLetters, freshInterview) });
    }
    if (!fresh?.resumeClaimedAt) continue; // claim released — contend again
    if (attempt === 49) {
      const [freshLetters, freshInterview] = await Promise.all([listLetters(user, run.id), getInterview(user, run.id)]);
      return NextResponse.json({ ok: true, view: sealedRunViewForStored(fresh ?? run, freshLetters, freshInterview) });
    }
    await sleep(100);
  }
  if (!claimStamp) {
    const [freshLetters, freshInterview] = await Promise.all([listLetters(user, run.id), getInterview(user, run.id)]);
    return NextResponse.json({ ok: true, view: sealedRunViewForStored(run, freshLetters, freshInterview) });
  }

  const posting = postingById(run.postingId);
  const evaluation = posting ? evaluatePosting(env.practice, posting) : { gate: { failed: false, findings: [] } };
  const today = new Date();
  const facts = checkResumeText(resumeText, today).facts;
  const resumeScoreValue = resumeScore(facts);
  const crossCheckFindings = crossCheckApplicationResume(env.practice, resumeText, today);
  // THE BAND — computed here, from deterministic inputs only, BEFORE
  // any review call exists in this request.
  const result = judgeGameApplication(env.practice, today, resumeScoreValue, resumeText, evaluation.gate);
  if (result.integrityFail) {
    // RT-06 (Red Team fix, Oct 19, 2026): a pattern that only becomes
    // visible when the resume is cross-checked against the
    // application (F2+F4 and kin) returns the integrity shape with
    // composed:null. That is a VERDICT, not an error: complete the
    // run honestly — store the integrity result (in the band round,
    // where the adapter and the letter renderer read it), issue the
    // integrity letter with reveal = THIS round's reveal (now — the
    // band surface, the schedule the submit stage's letter would
    // have had at its own reveal), set the forced Band 1 and a
    // TERMINAL status (completed — the slot releases, the next loop
    // can draw), and return the sealed view. Never a 409 loop, never
    // a swallowed verdict. No review runs and no token is spent on
    // an integrity outcome.
    const integrityRevealAt = new Date().toISOString();
    const updatedIntegrity = await updateRun(user, run.id, {
      resumeText,
      resumeSource,
      resumeScore: resumeScoreValue,
      appScore: result.applicationScore,
      finalBand: 1,
      capped: false,
      classBGateFailure: result.core.classBGateFailure || evaluation.gate.failed,
      resumeRevealAt: integrityRevealAt,
      status: "completed",
      screenJson: wrapBandRound(screen, {
        result,
        resumeScoreValue,
        crossCheckFindings,
        review: null,
        reviewBasis: "none",
      }),
    });
    if (!updatedIntegrity) {
      await releaseRunClaim(user, run.id, "resume", claimStamp);
      return NextResponse.json({ ok: false, error: "The integrity verdict was computed but didn't save — try again." }, { status: 502 });
    }
    await createLetter(user, { runId: run.id, kind: "integrity", revealAt: integrityRevealAt });
    const [freshLetters, freshInterview] = await Promise.all([listLetters(user, run.id), getInterview(user, run.id)]);
    return NextResponse.json({
      ok: true,
      view: sealedRunViewForStored(updatedIntegrity, freshLetters, freshInterview),
      review: null,
      reviewBasis: "none",
      crossCheckFindings,
    });
  }
  if (!result.composed || result.composed.stage !== "band_issued" || !result.finalBand) {
    await releaseRunClaim(user, run.id, "resume", claimStamp);
    return NextResponse.json(
      { ok: false, error: "The band couldn't be issued from this run's record — nothing was changed." },
      { status: 409 },
    );
  }
  const band = result.finalBand;

  // E5(b) color commentary — after the band, fenced, fail-soft, and
  // PAID FOR by exactly one basis, in this order (coordinator wiring,
  // wave 2c; economics per adopted E-2):
  //   (1) the account has never had an in-game review → free_first;
  //   (2) PLUS member with no in-game review yet this term month →
  //       plus (SIMPLIFICATION, recorded: "term month" is read as the
  //       current calendar month — the ledger stores no term-month
  //       boundaries to read instead);
  //   (3) an unspent ai_review token → token (consumeReviewToken,
  //       the guarded claim — settled AFTER the review runs, so a
  //       provider failure never burns a token; a lost claim race
  //       discards the review rather than serving an unpaid one);
  //   (4) otherwise none — no review this round; the deterministic
  //       grade and band above stand exactly as computed.
  // An allowance is only spent when a review actually RAN: when the
  // provider serves nothing (production without a key), the basis
  // records "none" and nothing is consumed.
  const reviewHistory = await inGameReviewHistory(user);
  let reviewBasis: "free_first" | "plus" | "token" | "none" = "none";
  if (reviewHistory.count === 0) reviewBasis = "free_first";
  else if (
    access.isPlus &&
    !(reviewHistory.lastAt && reviewHistory.lastAt.slice(0, 7) === new Date().toISOString().slice(0, 7))
  ) {
    reviewBasis = "plus";
  } else if ((await unspentReviewCount(user)) > 0) reviewBasis = "token";

  let review: { provider: string; findings: unknown[]; dropped: number } | null = null;
  if (reviewBasis !== "none") {
    try {
      const outcome = await runResumeReview(resumeText);
      if (outcome) {
        if (reviewBasis === "token") {
          const spent = await consumeReviewToken(user, run.id);
          if (!spent) reviewBasis = "none"; // claim lost ⇒ unpaid review is discarded
          else review = { provider: outcome.provider, findings: outcome.findings as unknown[], dropped: outcome.dropped };
        } else {
          review = { provider: outcome.provider, findings: outcome.findings as unknown[], dropped: outcome.dropped };
        }
      } else {
        reviewBasis = "none"; // no provider served — nothing spent
      }
    } catch {
      review = null; // the band issues regardless — commentary is color
      reviewBasis = "none";
    }
  }

  const resumeRevealAt = new Date().toISOString();
  const updated = await updateRun(user, run.id, {
    resumeText,
    resumeSource,
    resumeScore: resumeScoreValue,
    appScore: result.applicationScore,
    composite: result.composed.compositeScore,
    finalBand: band.band,
    capped: band.capped,
    classBGateFailure: result.composed.classBGateFailure,
    resumeRevealAt,
    status: "band_issued",
    screenJson: wrapBandRound(screen, {
      result,
      resumeScoreValue,
      crossCheckFindings,
      review,
      reviewBasis,
    }),
  });
  if (!updated) {
    // The band never landed, so the claim releases — a retry must
    // be able to contend immediately, not wait out the stale bound.
    await releaseRunClaim(user, run.id, "resume", claimStamp);
    return NextResponse.json({ ok: false, error: "The band was computed but didn't save — try again." }, { status: 502 });
  }

  // Letter 2: the inbox copy of the same verdict, revealed now.
  await createLetter(user, {
    runId: run.id,
    kind: band.band === 4 ? "interview_invite" : "terminal",
    revealAt: resumeRevealAt,
  });

  const [freshLetters, interview] = await Promise.all([listLetters(user, run.id), getInterview(user, run.id)]);
  return NextResponse.json({
    ok: true,
    view: sealedRunViewForStored(updated, freshLetters, interview),
    // The review rides BELOW the grade, as its own labeled block —
    // never inside the sealed view's band object. reviewBasis is the
    // ledger story: how this round's review was paid for.
    review,
    reviewBasis,
    crossCheckFindings,
  });
}
