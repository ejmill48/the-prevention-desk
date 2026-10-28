import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StoryReader from "@/components/kids/StoryReader";
import { STORIES } from "@/lib/kids-stories";

/**
 * One Safety Story (prompt Phase 2 card 8 + Phase 21 deliverable
 * 7; Dev Stage 4, 2026-10-23). A DRAFT surface, labeled as such
 * on the page and in the data: story text on screen, a Listen
 * button on the device's own speech, the safety idea, and a
 * talk-together prompt. Reading stores nothing.
 */
export function generateStaticParams() {
  return STORIES.map((s) => ({ story: s.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ story: string }>;
}): Promise<Metadata> {
  const { story } = await params;
  const found = STORIES.find((s) => s.id === story);
  const title = found
    ? `Story ${found.number}: ${found.title} — Safety Stories — Kids Corner`
    : "Story — Safety Stories — Kids Corner";
  const description = found
    ? `Story: ${found.title}. ${found.idea}`
    : "A Kids Corner safety story.";
  return {
    title,
    description,
    alternates: { canonical: `/start-here/kids-corner/stories/${story}` },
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

export default async function StoryPage({
  params,
}: {
  params: Promise<{ story: string }>;
}) {
  const { story } = await params;
  const found = STORIES.find((s) => s.id === story);
  if (!found) notFound();

  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <Link href="/start-here/kids-corner/stories">Safety Stories</Link> ›{" "}
        <span aria-current="page">Story {found.number}: {found.title}</span>
      </nav>

      <header className="kids-subhead">
        <h1>{found.hostEmoji} Story {found.number}: {found.title}</h1>
      </header>

      <StoryReader story={found} />

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner/stories">
          ⬅ All stories
        </Link>
      </footer>
    </div>
  );
}
