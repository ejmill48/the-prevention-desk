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

/**
 * The Daily Board (NGR-01) — one grouping puzzle per certification per UTC
 * day: 16 confusable items, four groups of four, one right partition.
 * Today's board + the per-cert starter board are free-member content; the
 * archive (every past board day since the October 20, 2026 launch epoch)
 * is PLUS, on the QOTD-archive tier terms. The gate runs on the SERVER:
 * a signed-out visitor's response carries the locknote and ZERO board
 * data, and a non-PLUS member's response carries no archive boards.
 * No timer, no day-chain counter — the Daily Board writes nothing to any day-chain key.
 */
export const metadata: Metadata = {
  title: "The Daily Line-Up — The Prevention Desk",
  alternates: { canonical: "/daily-board" },
  openGraph: {
    title: "The Daily Line-Up — The Prevention Desk",
    description: "One grouping puzzle a day for your certification: 16 confusable items, four groups of four, one right partition. No timer, no streak.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "The Daily Line-Up — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Daily Line-Up — The Prevention Desk",
    description: "One grouping puzzle a day for your certification: 16 confusable items, four groups of four, one right partition. No timer, no streak.",
    images: ["/og-image.png"],
  },
  description:
    "One grouping puzzle a day for your certification: 16 confusable items, four groups of four, one right partition. No timer, no streak.",
};

export default function DailyBoardPage() {
  return (
    <section>
      <p className="eyebrow">Play &amp; Practice · The Daily Line-Up</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🧩 The Daily Line-Up</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        One grouping puzzle a day for <b>your</b> certification: 16 deliberately confusable items —
        meds against their rules, findings against their families, placards against their classes —
        that sort into four groups of four, with exactly one right partition. A correct group locks
        and prints its rule. Four mistakes end the board and print all four rules, so a lost board
        still teaches. <b>No timer. No streak.</b> New to the form? The 8-item starter board for
        your certification is the on-ramp.
      </p>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <BoardGate />
      </Suspense>
    </section>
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
