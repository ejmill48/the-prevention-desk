import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { addReview, getResumeDoc, listReviews } from "@/lib/career.server";
import { runResumeReview } from "@/lib/career-review.server";
import { resumeTextOf } from "@/lib/career";

/**
 * E5(b) resume review (Career Path Deep Build, 2026-10-19) — the
 * member asks for a review of THEIR OWN saved resume document, and
 * only then is its text read for feedback.
 *
 *   GET  → { reviews: CareerReviewRecord[] }  (their saved reviews)
 *   POST → runs a review over the saved document, stores the result
 *          in the member's own record, and returns it.
 *
 * The fences live in lib/career-review.server.ts (rubric-grounded,
 * verbatim-quote validation, banned-outcome-language drops, honest
 * provider naming). This route logs nothing about the document — only
 * that a review ran. When no provider may serve (production without a
 * key), the answer is the honest unavailable state, never a fake.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your reviews." }, { status: 401 });
  }
  return NextResponse.json({ reviews: await listReviews(access.user) });
}

export async function POST() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to request a review." }, { status: 401 });
  }
  const doc = await getResumeDoc(access.user);
  if (!doc) {
    return NextResponse.json(
      { error: "Save your resume first — the review reads the document in your account." },
      { status: 400 },
    );
  }
  const { text, source } = resumeTextOf(doc);
  if (text.trim().length < 40) {
    return NextResponse.json(
      { error: "There's too little in your resume to review yet — fill in the outline or paste a draft first." },
      { status: 400 },
    );
  }
  const outcome = await runResumeReview(text);
  if (!outcome) {
    return NextResponse.json(
      { error: "The Automated rubric review isn't available right now. Your self-check still works — it's the same rubric." },
      { status: 503 },
    );
  }
  const record = await addReview(access.user, {
    createdAt: new Date().toISOString(),
    provider: outcome.provider,
    source,
    findings: outcome.findings,
    dropped: outcome.dropped,
  });
  if (!record) {
    return NextResponse.json({ error: "The review ran but didn't save — try again." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, review: record });
}
