import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { accessUnverified, EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import GateResolutionAnnouncer, { GateResolution } from "@/components/GateResolutionAnnouncer";
import { WATCHME_DATA } from "@/lib/watchme-data";
import WatchMeFirst from "@/components/WatchMeFirst";

/**
 * Watch Me First (NGR-03, Gold Games W4) — the scripted replay player:
 * two authored families (EMT oxygen, the ranch-house radio report),
 * each printing its source basis on its opener, fading Replay 1 -> 4
 * until the family's own Lab run goes unaided. The scripts are member
 * content: the gate runs on the SERVER — a signed-out visitor's
 * response carries the locknote and ZERO script data (the Daily Board /
 * Why Round gate pattern).
 */
export const metadata: Metadata = {
  title: "Watch Me First — The Prevention Desk",
  alternates: { canonical: "/watch-me-first" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/watch-me-first",
    locale: "en_US",
    title: "Watch Me First — The Prevention Desk",
    description: "Watch an expert work the call, thinking out loud — predict at the freezes, then supply the reasoning, then the actions, then run it alone.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Watch Me First — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Watch Me First — The Prevention Desk",
    description: "Watch an expert work the call, thinking out loud — predict at the freezes, then supply the reasoning, then the actions, then run it alone.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Watch Me First — The Prevention Desk" }],
  },
  description:
    "Watch an expert work the call, thinking out loud — predict at the freezes, then supply the reasoning, then the actions, then run it alone.",
};

export default function WatchMeFirstPage() {
  return (
    <section>
      <p className="qotd-domain">Play &amp; Practice · Watch Me First</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>👀 Watch Me First</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Every scenario family opens the same way: <b>watch an expert work it first, thinking out
        loud</b> — freezing at the decisions to ask what you would do next and what you are watching
        for. Once in each script the expert makes a recoverable error <b>and catches it, on the
        face of the script</b>. Then the help fades, replay by replay, until the last run is the
        family&apos;s own activity, unaided. Every script prints its source basis before the first
        replay starts.
      </p>
      <GateResolutionAnnouncer gateId="watch-me-first" />
      <Suspense fallback={<p role="status" className="lede">Hold on — checking your access…</p>}>
        <ReplayGate />
      </Suspense>
    </section>
  );
}

async function ReplayGate() {
  await connection();
  const access = await getServerAccess();

  if (accessUnverified(access)) {
    return (
      <>
        <GateResolution gateId="watch-me-first" message="Access check finished — we can't verify your account right now." />
        <EntitlementsDegradedNotice access={access} retryHref="/watch-me-first" />
      </>
    );
  }
  if (!access.user) {
    return (
      <>
        <GateResolution gateId="watch-me-first" message="Access check finished — sign-in is needed for Watch Me First." />
      <div className="locknote">
        🔒 Watch Me First is member content — both authored replays (Oxygen, Start to Finish and
        The Ranch House, Watched First) are free with a member account.
        <br />
        <Link className="btn" href="/signup" style={{ marginTop: 12 }}>
          Join free
        </Link>{" "}
        <Link className="btn alt" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>{" "}
        <Link className="btn alt" href="/lab" style={{ marginTop: 12 }}>
          See the Training Lab
        </Link>
      </div>
      </>
    );
  }

  return (
    <>
      <GateResolution gateId="watch-me-first" message="Access check finished — Watch Me First is open." />
      <WatchMeFirst data={WATCHME_DATA} />
    </>
  );
}
