import type { Metadata } from "next";
import Link from "next/link";
import { HostPortrait } from "@/components/kids/KidsArt";
import { LESSONS, LESSONS_META } from "@/lib/kids-lessons";
import KidsDoor from "@/components/kids/KidsDoor";

/**
 * Fire Safety Academy — the lessons hub (prompt Phase 8; Dev
 * Tranche 3, 2026-10-23). All ten lessons stand here as DRAFTS:
 * scripts written and structured, no audio produced, every card
 * labeled, publication gated on Eric's accuracy pass (Gate
 * Block G). The hub says so in the open.
 */
export const metadata: Metadata = {
  title: "Fire Safety Academy Lessons — Kids Corner",
  alternates: { canonical: "/kids-corner/lessons" },
  openGraph: {
    title: "Fire Safety Academy Lessons — Kids Corner",
    description: "Ten short fire-safety lessons for young learners, with narration scripts, review questions, and family activities. No account, and finishing is noted only on your device.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Fire Safety Academy Lessons — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fire Safety Academy Lessons — Kids Corner",
    description: "Ten short fire-safety lessons for young learners, with narration scripts, review questions, and family activities. No account, and finishing is noted only on your device.",
    images: ["/og-image.png"],
  },
  description:
    "Ten short fire-safety lessons for young learners, with narration scripts, review questions, and family activities. No account, and finishing is noted only on your device.",
};

export default function LessonsHubPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Fire Safety Academy</span>
      </nav>

      <header className="kids-subhead">
        <h1>🎓 Fire Safety Academy</h1>
        <p className="kids-welcome">
          Ten short lessons with the crew — one safety idea at a time, with
          questions and a family activity in every lesson.
        </p>
      </header>

      <p className="kids-draft-banner" role="note">
        🎧 Read along on screen, or tap Listen — the buttons read each
        script aloud with your device&apos;s voice, the same words you
        see on the page. No recordings are used.
      </p>

      <div className="kids-badge-grid">
        {LESSONS.map((lesson) => (
          <article key={lesson.id} className="kids-badge-card">
            <p className="kids-badge-emoji" aria-hidden="true">{lesson.hostEmoji}</p>
            <div className="kids-host">
              <HostPortrait host={lesson.host} />
            </div>
            <p className="kids-host-line">With {lesson.host}</p>
            <h3>Lesson {lesson.number}: {lesson.title}</h3>
            <p>{lesson.objectives}</p>
            
            <Link
              className="kids-btn kids-btn-plain"
              href={`/kids-corner/lessons/${lesson.id}`}
            >
              Open the lesson →
            </Link>
          </article>
        ))}
      </div>

      {/* Know the Gear — the equipment poster door (CD placement
          build package, Nov 10, 2026): a look-and-learn face in
          this family, beside the lessons. The Kids Corner hub face
          is unchanged by the build; the door seats here. */}
      <div className="kids-badge-grid">
        <article className="kids-badge-card">
          <p className="kids-badge-emoji" aria-hidden="true">🧰</p>
          <h3>Know the Gear</h3>
          <p>The tools and equipment firefighters use on the job.</p>
          <Link
            className="kids-btn kids-btn-plain"
            href="/kids-corner/know-the-gear"
          >
            Open the poster →
          </Link>
        </article>
      </div>

      <KidsDoor className="kids-grownups" ariaLabel="For grown-ups: about the lessons" title="For grown-ups">
        <p>
          <b>{LESSONS_META.ageGroup}.</b> Each lesson pairs its narration
          script with review questions and a completion activity to do
          together. Every safety line is drawn from published NFPA and USFA
          guidance and the Academy&apos;s verified teaching canon, with the
          sources named on each lesson page. Every lesson has passed the
          program&apos;s expert accuracy review; no audio track exists or
          is claimed — the Listen buttons use your device&apos;s voice. Marking a lesson finished
          stores only its name in this browser, on this device, which the
          Passport reads.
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
