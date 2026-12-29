import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  FIELD_TRAINING_BY_SLUG,
  FIELD_TRAINING_TOPICS,
  type FieldTrainingTopic,
} from "@/lib/field-training";
import { FIELD_TRAINING_PUBLISHED } from "@/lib/launch-state";
import FieldTrainingPanel from "@/components/FieldTrainingPanel";

/**
 * FIELD TRAINING — one paired topic (CURE-09, Oct 30, 2026; design
 * of record: the Adopted Field Training Design §§3–6).
 *
 * Three honest states, in order:
 *   signed out        → the topic named, its pairing stated, the
 *                       door to sign in. No panel content.
 *   signed in, topic  → the accuracy-review face (the QA batch-2
 *   not yet published   Presence form): the pairing and its state
 *                       stated whole; the panel renders for NO
 *                       account class until Eric's accuracy pass
 *                       publishes the topic
 *                       (FIELD_TRAINING_PUBLISHED).
 *   published         → the Both Sides panel, which itself opens
 *                       on the member's self-reported pass
 *                       (components/FieldTrainingPanel.tsx).
 */

/* Member surface — noindex by class. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** The twelve topics of record — the shells prerender per slug
 *  (the cert desks' shape); any other slug renders on demand and
 *  meets the shell's notFound(). */
export function generateStaticParams() {
  return FIELD_TRAINING_TOPICS.map((topic) => ({ slug: topic.slug }));
}

export default async function FieldTrainingTopicPage(props: {
  params: Promise<{ slug: string }>;
}) {
  // The slug resolves in the shell, before the Suspense child
  // streams: an unknown slug must answer a true 404 (the cert
  // desks' awaited-params shape), not a streamed 200 carrying the
  // not-found face. The session read stays in the child.
  const { slug } = await props.params;
  const topic = FIELD_TRAINING_BY_SLUG.get(slug);
  if (!topic) notFound();

  return (
    <Suspense fallback={<p>Opening the topic…</p>}>
      <TopicGate topic={topic} />
    </Suspense>
  );
}

async function TopicGate({ topic }: { topic: FieldTrainingTopic }) {
  await connection();
  const access = await getServerAccess();
  const published = FIELD_TRAINING_PUBLISHED.has(topic.slug);

  return (
    <>
      <TopicHeader topic={topic} />
      {/* Reading Smoke cross-reference door (blueprint ASSEMBLY
          2026-10-31 §7 — the adjacency fence as drawn): the door
          POINTS at the Lab home; it does not reside in this family,
          carries no panel progression, and is not gated by this
          panel's pass — the Lab instrument's content gate is its
          own Step 5 accuracy pass. */}
      {topic.slug === "reading-smoke" && (
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          The reps live in the Lab:{" "}
          <Link href="/lab/reading-smoke">Reading Smoke — the Lab&apos;s smoke-reading trainer</Link>{" "}
          sits in the Lab&apos;s Size-Up family, beside this topic — adjacent, never merged. The
          Lab run is its own record: this panel&apos;s pass does not gate it, its runs never
          advance this panel, and its content stands behind its own accuracy pass.
        </p>
      )}
      {!access.user ? (
        <section>
          <p style={{ maxWidth: 720, color: "var(--slate)" }}>
            This pairing sits behind your sign-in and your own recorded pass —
            Field Training is written for the far side of the exam, so it never
            stands where it could be studied as prep.
          </p>
          <p>
            <Link href="/login">Sign in</Link> ·{" "}
            <Link href="/signup">Create an account</Link>
          </p>
          <Doors />
        </section>
      ) : !published ? (
        <section>
          <p style={{ maxWidth: 720 }}>
            <strong>Still completing — in accuracy review; it opens the day the Desk&apos;s accuracy pass lands.</strong>
          </p>
          <p style={{ maxWidth: 720, color: "var(--slate)" }}>
            Fence class: <strong>{topic.fenceClass}</strong> — {topic.fenceNote}
          </p>
          <p style={{ maxWidth: 720, color: "var(--slate)" }}>
            The Lab variant of this pairing — the {topic.formCFamily} family —
            builds in the Lab program.
          </p>
          <Doors />
        </section>
      ) : (
        <FieldTrainingPanel topic={topic} />
      )}
    </>
  );
}

function TopicHeader({ topic }: { topic: FieldTrainingTopic }) {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/field-training">Field Training</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">{topic.name}</span></li>
        </ol>
      </nav>
      <p className="qotd-domain">
        Field Training · Topic {topic.number} of 12 · {topic.track}
      </p>
      <h1 style={{ fontSize: "2.4rem", margin: "8px 0 6px" }}>{topic.name}</h1>
      {topic.subtitle ? (
        <p className="lede" style={{ maxWidth: 720 }}>
          {topic.subtitle}
        </p>
      ) : null}
      <p style={{ maxWidth: 720, color: "var(--slate)" }}>
        The pairing: {topic.examAnchors} — the exam answer, unchanged, beside
        what the street does with it.
      </p>
    </>
  );
}

function Doors() {
  return (
    <p style={{ marginTop: 20 }}>
      <Link className="btn alt" href="/field-training">
        Back to Field Training →
      </Link>{" "}
      <Link className="btn alt" href="/profile">
        My Career →
      </Link>
    </p>
  );
}
