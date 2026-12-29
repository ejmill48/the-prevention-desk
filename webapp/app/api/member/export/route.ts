import { NextResponse } from "next/server";
import { listAttempts } from "@/lib/attempts.server";
import { getServerAccess } from "@/lib/entitlements.server";
import { practiceTimeSummary } from "@/lib/memberdata";
import { getProfileForExport, listFavorites, listMemberDates } from "@/lib/memberdata.server";
import { getResumeDoc, listPracticeSubmissions, listReviews } from "@/lib/career.server";
import { getPacketDoc } from "@/lib/packet.server";

/**
 * TDOC-9 (reshaped) — the member's own data export, server half.
 *
 * Returns exactly the exportable member data the server holds:
 * profile, entitlements, graded-run history (scores, domain
 * breakdowns, dates, measured practice time), library favorites, and
 * member-entered dates. The profile page assembles the downloaded
 * file from this payload plus the stores that live on the member's
 * device by design (QOTD streak, Miss Deck, autopsy snapshots,
 * device-saved sample reports) and its computed Desk Marks.
 *
 * THE BOUNDARY (license law): no question stems, no answer keys, no
 * rationales — those are bank content, not member data, and an
 * export carrying them would be a bank-extraction channel. Attempt
 * rows here are the AttemptRecord shape (scores/domains/dates),
 * which has never carried item text; attempt ANSWERS are not read
 * at all. Identity comes only from the access seam: a signed-out
 * request gets a 401 and no data, and every read is keyed by the
 * caller's own id — there is no parameter that names another member.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to export your data." }, { status: 401 });
  }
  const user = access.user;
  const [profile, attempts, favorites, memberDates, careerResume, careerReviews, practiceApplications, backgroundPacket] =
    await Promise.all([
      getProfileForExport(user),
      listAttempts(user),
      listFavorites(user),
      listMemberDates(user),
      getResumeDoc(user),
      listReviews(user),
      listPracticeSubmissions(user),
      getPacketDoc(user),
    ]);
  return NextResponse.json({
    exportedAt: new Date().toISOString(),
    account: { id: user.id, email: user.email },
    profile,
    entitlements: access.entitlements.map((e) => ({
      productSlug: e.productSlug,
      source: e.source,
      startsAt: e.startsAt,
      expiresAt: e.expiresAt,
    })),
    practiceTime: practiceTimeSummary(attempts),
    // listAttempts' standing window — printed in the export itself
    // so the file never implies a completeness it doesn't have.
    attemptsNote: "Your most recent 100 graded runs.",
    attempts: attempts.map((a) => ({
      cert: a.cert,
      mode: a.mode,
      total: a.total,
      correct: a.correct,
      pct: a.pct,
      scaledScore: a.scaledScore,
      domainScores: a.domainScores,
      durationSeconds: a.durationSeconds,
      date: a.createdAt,
    })),
    favorites,
    memberDates,
    // Career tools (migration 0017): the member's own resume document,
    // saved reviews, and practice submissions are their data — they
    // export with everything else, and only ever to themselves.
    careerResume,
    careerReviews,
    practiceApplications,
    // Background Packet Builder (migration 0019): the member's own
    // personal-history packet document is their data — it exports
    // with everything else, and only ever to themselves.
    backgroundPacket,
  });
}
