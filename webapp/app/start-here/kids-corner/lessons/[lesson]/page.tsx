import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LessonReader from "@/components/kids/LessonReader";
import { LESSONS } from "@/lib/kids-lessons";

/**
 * One Fire Safety Academy lesson (prompt Phase 8; Dev Tranche 3,
 * 2026-10-23). A DRAFT surface, labeled as such on the page and in
 * the data: narration script + transcript, review questions, and a
 * completion activity. No audio exists; the reader's Listen buttons
 * use the device's own speech.
 */
export function generateStaticParams() {
  return LESSONS.map((l) => ({ lesson: l.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lesson: string }>;
}): Promise<Metadata> {
  const { lesson } = await params;
  const found = LESSONS.find((l) => l.id === lesson);
  const title = found
    ? `Lesson ${found.number}: ${found.title} — Fire Safety Academy — Kids Corner`
    : "Lesson — Fire Safety Academy — Kids Corner";
  const description = found
    ? `Lesson: ${found.title}. ${found.objectives}`
    : "A Fire Safety Academy lesson from Kids Corner.";
  return {
    title,
    description,
    alternates: { canonical: `/start-here/kids-corner/lessons/${lesson}` },
    openGraph: {
      title,
      description,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lesson: string }>;
}) {
  const { lesson } = await params;
  const found = LESSONS.find((l) => l.id === lesson);
  if (!found) notFound();

  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <Link href="/start-here/kids-corner/lessons">Fire Safety Academy</Link> ›{" "}
        <span aria-current="page">Lesson {found.number}: {found.title}</span>
      </nav>

      <header className="kids-subhead">
        <h1>{found.hostEmoji} Lesson {found.number}: {found.title}</h1>
      </header>

      <LessonReader lesson={found} />

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner/lessons">
          ⬅ All lessons
        </Link>
      </footer>
    </div>
  );
}
