import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import TgFixWork from "@/components/TgFixWork";

/**
 * Fix the Work (NGR-02) — standalone Lab route (static segment wins over
 * [activity], per the Tranche Gold build pattern; the Lab hub is not
 * edited by this lane — the coordinator hooks the door at integration).
 *
 * The page itself carries NO chain content and performs NO gate: the
 * gate lives entirely in /api/lab/fixwork, which the client component
 * calls. A signed-out or ungated response renders the gate screen and
 * zero chain bytes — the same fail-closed posture as the static/app
 * pages, which call the same API.
 */
export const metadata: Metadata = {
  title: "Fix the Work — The Prevention Desk",
  alternates: { canonical: "/lab/fix-the-work" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab/fix-the-work",
    locale: "en_US",
    title: "Fix the Work — The Prevention Desk",
    description: "Find the planted error in a fictional classmate's worked chain, name it, repair it — served only after the server-side worked-correct + mastery gate clears.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Fix the Work — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fix the Work — The Prevention Desk",
    description: "Find the planted error in a fictional classmate's worked chain, name it, repair it — served only after the server-side worked-correct + mastery gate clears.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Fix the Work — The Prevention Desk" }],
  },
  description:
    "Find the planted error in a fictional classmate's worked chain, name it, repair it — served only after the server-side worked-correct + mastery gate clears.",
};

export default function FixTheWorkPage() {
  // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census item 20):
  // this game's content awaits Eric's accuracy pass. Removing "fix-the-work"
  // from LAUNCH_HIDDEN_LAB (lib/launch-state.ts) restores the playable
  // game below the day the pass lands.
  // PRESENCE CURE (QA batch-2, Oct 29, 2026): while the game is listed,
  // its route renders this honest face — the game named, its
  // accuracy-review state stated, doors out — instead of the generic
  // 404 template, which claimed a built game "doesn't exist." The
  // withholding itself is unchanged: no chains render, for any account
  // class, until the pass lands.
  if (LAUNCH_HIDDEN_LAB.has("fix-the-work")) {
    return (
      <section>
        <p className="qotd-domain">Training Lab · Fix the Work</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🔧 Fix the Work</h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          A fictional classmate hands in a fully worked multi-step chain with
          errors planted in it. Your job: find the bad step, name the kind of
          error, repair the chain, and watch it re-resolve.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          Fix the Work stands in the Lab room — its chains run the Desk&apos;s
          worked procedures: egress, maximum allowable quantities,
          pump-discharge pressure.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Still completing — in accuracy review.</strong> The game is
          built; its real chains are held while the worked-correct examples
          they build on are finished (the Watch Me First scripts) and each
          chain batch passes the Desk&apos;s accuracy review. This route
          opens as the playable game when the chains pass — until then this
          face, not a play button, is its honest state.
        </p>
        <DoorRow
          label="From here"
          doors={[
            { href: "/lab", label: "Back to the Training Lab" },
            { href: "/watch-me-first", label: "Watch Me First" },
            { href: "/lab/game-deposits", label: "Game deposits" },
          ]}
        />
        <p style={{ marginTop: 20 }}>
          <Link className="btn alt" href="/lab">
            Back to the Training Lab →
          </Link>
        </p>
      </section>
    );
  }
  return (
    <section>
      <p className="qotd-domain">Training Lab · Fix the Work</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🔧 Fix the Work</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        A fictional classmate — Dana — hands in a fully worked multi-step chain with{" "}
        <b>errors planted in it</b>. Your job: find the bad step, name the kind of error, repair the
        chain, and watch it re-resolve. The autopsy then lays the planted error over the correct
        version in the same view, labeled as planted.
      </p>
      <p className="lede" style={{ maxWidth: 680 }}>
        <b>The gate comes first, and it is checked on the server:</b> a chain is served only after
        you have seen the same procedure worked correctly <i>and</i> passed its mastery check.{" "}
        <b>No timer. No pass prediction.</b> The real chains — egress, MAQ, pump-discharge-pressure —
        are held until Watch Me First&apos;s worked-correct scripts exist and each chain batch
        passes the Desk&apos;s accuracy review; what runs today is a synthetic TEST-ONLY arithmetic
        chain that proves the gate and the mechanics.
      </p>
      <TgFixWork />
    </section>
  );
}
