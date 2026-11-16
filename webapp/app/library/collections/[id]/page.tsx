import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import CollectionDetailClient from "@/components/CollectionDetailClient";
import { LoadingShape } from "@/components/LoadingDoor";
import { LAB_CARDS } from "@/lib/lab-lookup";
import { buildLibraryCatalog } from "@/lib/library";

export const metadata: Metadata = {
  title: "Crew Collection — The Prevention Desk",
  description:
    "One crew's shared collection of pointers and notes. Every pointer opens through your own account — a crewmate's save never lends their access.",
  // A crew's own collection — noindex by class (SEO census, Oct 23, 2026).
  robots: { index: false, follow: false },
};

/**
 * FORK-3 — a crew-shared collection's page. The shell is static
 * (title + the add-pointer picker's metadata, which is catalog data,
 * not content); the collection itself is fetched client-side from
 * /api/member/collections/[id], which resolves every pointer
 * through the reader's own entitlements and answers 404 to anyone
 * outside the crew — so this page never serializes a pointer, a
 * title, or a note to a non-member. (Params are awaited inside the
 * Suspense boundary, the Lab page's pattern — Next 16 refuses to
 * prerender a route that touches params outside one.)
 */
export default function CollectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <section className="mbr">
      <p className="eyebrow">
        <Link href="/library">My Library</Link> · Crew collection
      </p>
      <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>🤝 Crew Collection</h1>
      <Suspense fallback={<LoadingShape shape="cards" note="Stand by — loading the collection…" />}>
        <CollectionGate params={params} />
      </Suspense>
    </section>
  );
}

async function CollectionGate({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const catalog = buildLibraryCatalog().map((i) => ({ key: i.key, title: i.title }));
  const labs = LAB_CARDS.map((c) => ({ id: c.id, title: c.title }));
  return <CollectionDetailClient collectionId={id} catalog={catalog} labs={labs} />;
}
