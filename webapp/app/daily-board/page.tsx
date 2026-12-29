import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import { DAILYBOARD_DATA, type DailyBoard } from "@/lib/dailyboard-data";
import { dbArchiveDays, dbBoardForDay, dbDayNumber, dbStarter } from "@/lib/dailyboard";
import DailyBoardGame from "@/components/DailyBoardGame";
import DailyBoardQuestion from "@/components/DailyBoardQuestion";
import { QotdFallback } from "@/components/QotdSection";
import RunDueStep from "@/components/RunDueStep";
import { listAttempts } from "@/lib/attempts.server";
import { fallbackStep, summarizeRun } from "@/lib/dailyboard-run";
import { qotdToday } from "@/lib/questions";

/**
 * The Daily Board — the member's daily home (Three Features Web
 * Scope §1, Nov 1, 2026): today's run in order on one face —
 * (a) Today's Question, the day's Daily Size-Up item read from the
 * same selection /qotd uses; (b) Your Run (signed-in only): the due
 * count from the device Miss Deck pile, the sections the member's
 * recent misses concentrate in, and the next step those compute;
 * (c) the Daily Line-Up, the daily grouping board — the NGR-01 game
 * below, unchanged: same route, same gates, same data.
 *
 * Gates run on the SERVER throughout: a signed-out visitor's
 * response carries the Question panel's public form (the exposure
 * /qotd itself gives), the Run sign-in door, the Line-Up locknote,
 * and ZERO Run data and ZERO board data; a non-PLUS member's
 * response carries no archive boards. No timer, no day-chain
 * counter — the Board writes nothing to any day-chain key, and
 * rendering it records nothing.
 */
export const metadata: Metadata = {
  title: "The Daily Board — The Prevention Desk",
  alternates: { canonical: "/daily-board" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/daily-board",
    locale: "en_US",
    title: "The Daily Board — The Prevention Desk",
    description: "Your daily home at the Desk: today's question, your run — due cards, recent misses, the next step — and today's Line-Up board for your certification.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Daily Board — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Daily Board — The Prevention Desk",
    description: "Your daily home at the Desk: today's question, your run — due cards, recent misses, the next step — and today's Line-Up board for your certification.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Daily Board — The Prevention Desk" }],
  },
  description:
    "Your daily home at the Desk: today's question, your run — due cards, recent misses, the next step — and today's Line-Up board for your certification.",
};

export default function DailyBoardPage() {
  return (
    <section>
      <p className="eyebrow">Play &amp; Practice · The Daily Board</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>📋 The Daily Board</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Your daily home at the Desk, in order: <b>today&apos;s question</b> — the one the whole
        Desk got; <b>your run</b> — due cards, recent misses, and the next step your own evidence
        computes; and <b>today&apos;s Line-Up</b>, the daily board for your certification.
      </p>
      <p style={{ marginTop: 14 }}>
        <Link className="btn alt" href="/station">
          📺 Station Mode — put today on the house screen →
        </Link>{" "}
        <span style={{ color: "var(--slate)" }}>
          The shared-screen display for the crew room: this same day, in big type,
          cycling on its own. No sign-in, nothing recorded.
        </span>
      </p>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <div style={{ marginTop: 20 }}>
        <Suspense fallback={<QotdFallback />}>
          <DailyBoardQuestion />
        </Suspense>
      </div>
      <Suspense fallback={<p role="status" className="lede">Hold on — assembling your run…</p>}>
        <RunGate />
      </Suspense>
      <h2 style={{ marginTop: 34 }}>🧩 The Daily Line-Up</h2>
      <p className="lede" style={{ maxWidth: 680 }}>
        One grouping puzzle a day for <b>your</b> certification: 16 deliberately confusable items —
        meds against their rules, findings against their families, placards against their classes —
        that sort into four groups of four, with exactly one right partition. A correct group locks
        and prints its rule. Four mistakes end the board and print all four rules, so a lost board
        still teaches. <b>No timer. No streak.</b> New to the form? The 8-item starter board for
        your certification is the on-ramp.
      </p>
      <Suspense fallback={<p role="status" className="lede">Hold on — checking your access…</p>}>
        <BoardGate />
      </Suspense>
    </section>
  );
}

/**
 * Your Run — the Board's personal panel. Signed-out: the sign-in
 * door stands where the panel would be, and no Run data is read or
 * rendered. Signed-in: the member's own attempts (lib/attempts
 * .server listAttempts — the profile Tool Roll's rows) feed
 * lib/dailyboard-run's computation; the due count is the device
 * pile's, read client-side by RunDueStep (there is no server due
 * state to read — the pile is device-local by design).
 */
async function RunGate() {
  await connection();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <div className="locknote" style={{ marginTop: 24 }}>
        🏃 <b>Your Run</b> is yours alone — your due cards, the sections your recent misses
        concentrate in, and the next step they compute. It assembles from your own account the
        moment you sign in; nothing here is guessed for a visitor.
        <br />
        <Link className="btn" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>{" "}
        <Link className="btn alt" href="/signup" style={{ marginTop: 12 }}>
          Join free
        </Link>
      </div>
    );
  }

  const attempts = await listAttempts(access.user);
  const summary = summarizeRun(attempts);
  const step = fallbackStep(summary, qotdToday().cert);
  const certNames: Record<string, string> = {};
  for (const slug of CERT_ORDER) certNames[slug] = CERTS[slug].name;

  return (
    <div style={{ marginTop: 24 }}>
      <h2>🏃 Your Run</h2>
      <RunDueStep fallback={step} certNames={certNames}>
        {summary.windowRuns === 0 ? (
          <p style={{ marginTop: 10, maxWidth: 680 }}>
            No graded runs on the books yet — nothing missed, nothing filed. Your Run starts
            today: the starter board for your certification is in the Line-Up below, and every
            graded run you finish starts feeding this panel.
          </p>
        ) : summary.missedSections.length === 0 ? (
          <p style={{ marginTop: 10 }}>
            ✅ Your last {summary.windowRuns} measured{" "}
            {summary.windowRuns === 1 ? "run" : "runs"} came back clean — no misses filed, no
            sections dragging.
          </p>
        ) : (
          <>
            <p style={{ marginTop: 10 }}>Your recent misses concentrate in:</p>
            <ul style={{ marginTop: 6, display: "grid", gap: 6 }}>
              {summary.missedSections.slice(0, 3).map((s) => (
                <li key={`${s.cert}:${s.domain}`}>
                  <Link href={`/practice/${s.cert}`}>{s.domain}</Link> ({certNames[s.cert]}) —{" "}
                  {s.missed} missed of {s.total} across your last {summary.windowRuns} measured{" "}
                  {summary.windowRuns === 1 ? "run" : "runs"}.
                </li>
              ))}
            </ul>
          </>
        )}
      </RunDueStep>
    </div>
  );
}

async function BoardGate() {
  await connection();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <div className="locknote">
        🔒 The Daily Line-Up is member content — today&apos;s board for your certification and its
        starter board are free with a member account. The archive of every past board is a PLUS shelf.
        <br />
        <Link className="btn" href="/signup" style={{ marginTop: 12 }}>
          Join free
        </Link>{" "}
        <Link className="btn alt" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>
      </div>
    );
  }

  const today = dbDayNumber();
  const todayBoards: Record<string, DailyBoard> = {};
  const starters: Record<string, DailyBoard> = {};
  const certNames: Record<string, string> = {};
  for (const slug of CERT_ORDER) {
    todayBoards[slug] = dbBoardForDay(slug, today);
    starters[slug] = dbStarter(slug);
    certNames[slug] = CERTS[slug].name;
  }
  // Archive gate: PLUS or All-Access (U-2 ruling, Oct 21, 2026).
  const archive = access.canArchives()
    ? Object.fromEntries(
        CERT_ORDER.map((slug) => [
          slug,
          dbArchiveDays().map((day) => ({ day, board: dbBoardForDay(slug, day) })),
        ]),
      )
    : null;

  return (
    <>
      <DailyBoardGame
        certOrder={[...CERT_ORDER]}
        certNames={certNames}
        todayDay={today}
        todayBoards={todayBoards}
        starters={starters}
        archive={archive}
      />
      {!access.canArchives() && (
        <p className="lede" style={{ marginTop: 20 }}>
          Missed a day? Every past board — from the launch day, October 20, 2026, forward — is filed
          in the archive, a PLUS member shelf.{" "}
          <Link href="/products">See PLUS + products</Link>
        </p>
      )}
      <p style={{ display: "none" }} data-dailyboard-epoch={DAILYBOARD_DATA.epoch} />
    </>
  );
}
