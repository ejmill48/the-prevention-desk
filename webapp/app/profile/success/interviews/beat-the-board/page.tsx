import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import BeatTheBoard from "@/components/BeatTheBoard";
import { BT_SET } from "@/lib/board-data";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * Restored Inc228 (Dec 26, 2026) in this isolated tree. The Nov 16,
 * 2026 served face in Catalog custody
 * (`1kPfEdt2sZ6teTwB8Zw92C1WqF37GWetC`) carries the breadcrumb,
 * title, lede, ladder-room heading, member-access fallback, closing
 * copy, and doors below; the player, authored boards, fixtures, and
 * scoring core return from the component source map
 * (`1LQ8g9ePNnR86zBXqSm8LYeOrKgkSyX1f`). Beat the Board is a
 * member-tier instrument (lib/scenario-telemetry.ts), so the server
 * gate precedes the player and its board data: a signed-out response
 * receives the public face and locknote only.
 */
export const metadata: Metadata = {
  title: "Beat the Board — The Oral-Board Ladder",
  description:
    "One board question, three rungs: the plain ask, a probe at the weakest joint of your answer, and a curveball that changes a fact mid-answer. Scored on structure and composure — never on how your voice sounds.",
  alternates: { canonical: "/profile/success/interviews/beat-the-board" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profile/success/interviews/beat-the-board",
    locale: "en_US",
    title: "Beat the Board — The Oral-Board Ladder",
    description: "One board question, three rungs: the plain ask, a probe at the weakest joint of your answer, and a curveball that changes a fact mid-answer. Scored on structure and composure — never on how your voice sounds.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Beat the Board — The Oral-Board Ladder" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Beat the Board — The Oral-Board Ladder",
    description: "One board question, three rungs: the plain ask, a probe at the weakest joint of your answer, and a curveball that changes a fact mid-answer. Scored on structure and composure — never on how your voice sounds.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Beat the Board — The Oral-Board Ladder" }],
  },
};

export default function BeatTheBoardPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{
            color: "var(--slate)",
            fontSize: ".9rem",
            margin: "1em 0",
            padding: 0,
            listStyle: "none",
            display: "flex",
            flexWrap: "wrap",
            columnGap: "0.35em",
          }}
        >
          <li>
            <Link href="/">Home</Link> <span aria-hidden="true">/</span>{" "}
          </li>
          <li>
            <Link href="/profile/success">Set Yourself Up for Success</Link>{" "}
            <span aria-hidden="true">/</span>{" "}
          </li>
          <li>
            <Link href="/profile/success/interviews">Interviews</Link>{" "}
            <span aria-hidden="true">/</span>{" "}
          </li>
          <li>
            <span aria-current="page">Beat the Board</span>
          </li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Get Hired · The oral board · The ladder</p>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🥊 Beat the Board</h1>
        <p className="lede">
          One board question, three rungs: the panel asks it plain, probes the weakest
          joint of your answer, then changes a fact mid-answer and watches you absorb it.
          Practice is the gym; the Ladder is the meet.
        </p>
      </section>
      <section>
        <h2>The ladder room</h2>
        <Suspense
          fallback={
            <p role="status" className="lede">
              Checking your member access…
            </p>
          }
        >
          <BeatTheBoardGate />
        </Suspense>
      </section>
      <section>
        <p>
          Beat the Board builds on the practice on the Interviews page — the practice set
          is the gym; this ladder is the meet. It scores your structure and your composure
          — never your accent, your pitch, or how you speak. The TD officer boards variant
          rides the same ladder on the Training Division side.
        </p>
        <p>
          <Link className="btn alt" href="/profile/success/interviews">
            Back to Interviews
          </Link>{" "}
          <Link className="btn alt" href="/profile/success/interviews#practice-set">
            The practice set — the gym
          </Link>{" "}
          <Link className="btn alt" href="/profile/success/interviews#record">
            Record an answer
          </Link>{" "}
          <Link className="btn alt" href="/profile/success">
            Set Yourself Up for Success
          </Link>
        </p>
      </section>
    </>
  );
}

async function BeatTheBoardGate() {
  await connection();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <div className="locknote">
        🔒 Members only — Beat the Board is part of the free member library. Become a
        member (free, just your email) to face the panel, or log in if you already have an
        account.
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

  return <BeatTheBoard set={BT_SET} />;
}
