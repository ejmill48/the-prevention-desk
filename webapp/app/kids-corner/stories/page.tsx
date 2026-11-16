import type { Metadata } from "next";
import Link from "next/link";
import { HostPortrait } from "@/components/kids/KidsArt";
import { STORIES, STORIES_META } from "@/lib/kids-stories";
import KidsDoor from "@/components/kids/KidsDoor";

/**
 * Safety Stories — the story shelf (prompt Phase 2 nav card 8;
 * Dev Stage 4, 2026-10-23). Original stories about the crew
 * practicing the room's canon safety ideas, one idea per story.
 * All nine stand PUBLISHED (Stories 1–5 flipped Oct 26, 2026;
 * Stories 6–9 on Eric's SME pass, Oct 31, 2026); none is
 * recorded — each card's Listen note says so, and nothing here
 * claims otherwise.
 */
export const metadata: Metadata = {
  title: "Safety Stories — Kids Corner",
  alternates: { canonical: "/kids-corner/stories" },
  openGraph: {
    title: "Safety Stories — Kids Corner",
    description: "Original stories about the Junior Fire Academy crew and the safety ideas they practice. Read together; no account, nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Safety Stories — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Safety Stories — Kids Corner",
    description: "Original stories about the Junior Fire Academy crew and the safety ideas they practice. Read together; no account, nothing collected.",
    images: ["/og-image.png"],
  },
  description:
    "Original stories about the Junior Fire Academy crew and the safety ideas they practice. Read together; no account, nothing collected.",
};

export default function StoriesHubPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Safety Stories</span>
      </nav>

      <header className="kids-subhead">
        <h1>📖 Safety Stories</h1>
        <p className="kids-welcome">
          Stories about the crew — Captain Blaze, Inspector Ember, Medic
          Max, the Rookie, and Rescue — and the safety ideas they
          practice. Read them together, talk about them together.
        </p>
      </header>

      <p className="kids-draft-banner" role="note">
        🎧 Read along on screen, or tap Listen — the button on each story
        reads it aloud with your device&apos;s voice, the same words you
        see on the page. No recordings are used. Reading a story saves
        nothing and sends nothing.
      </p>

      <div className="kids-badge-grid">
        {STORIES.map((story) => (
          <article key={story.id} className="kids-badge-card">
            <p className="kids-badge-emoji" aria-hidden="true">{story.hostEmoji}</p>
            <div className="kids-host">
              <HostPortrait host={story.host} />
            </div>
            <p className="kids-host-line">With {story.host}</p>
            <h3>Story {story.number}: {story.title}</h3>
            <p>{story.idea}</p>
            
            <Link
              className="kids-btn kids-btn-plain"
              href={`/kids-corner/stories/${story.id}`}
            >
              Read the story →
            </Link>
          </article>
        ))}
      </div>

      <KidsDoor className="kids-grownups" ariaLabel="For grown-ups: about the stories" title="For grown-ups">
        <p>
          <b>{STORIES_META.ageGroup}.</b> Each story practices one safety
          idea drawn from the Academy&apos;s verified teaching canon —
          the sources are named on every story page. A story is never
          quizzed or scored; each ends with a talk-about-it-together
          prompt instead. Every story has passed the program&apos;s
          expert accuracy review.
        </p>
      </KidsDoor>

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href="/kids-corner">
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
