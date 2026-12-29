import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerAccess } from "@/lib/entitlements.server";
import { FIELD_TRAINING_TOPICS } from "@/lib/field-training";
import { FIELD_TRAINING_PUBLISHED } from "@/lib/launch-state";
import FieldTrainingUnlock from "@/components/FieldTrainingUnlock";

/**
 * FIELD TRAINING — the section home (CURE-09, Oct 30, 2026; design
 * of record: the Adopted Field Training Design §§3–6, Eric's
 * ruling Oct 27, 2026).
 *
 * "You passed. Now the street." Twelve paired topics stand here in
 * the program's own order: each pairs the exam half — the bank
 * items the member already answered, the key unchanged — with the
 * field half: what current research and practice literature say
 * the street does with the same knowledge. The section is
 * POST-PASS by design (§6.4): it never appears in acquisition or
 * exam-prep surfaces, because its field half would corrupt
 * answers if it were studied as prep. It opens on the member's
 * self-reported pass (§6.2) — no verification, no credential
 * asserted — and each topic's panel renders only after Eric's
 * accuracy pass publishes it (FIELD_TRAINING_PUBLISHED).
 */

/* Member surface — noindex by class (the retaker pathway and the
 * /profile subtree carry the same posture). */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Field Training — The Prevention Desk",
  description:
    "You passed. Now the street. Twelve paired topics: the exam answer, unchanged, beside what the research says the street does with it.",
};

export default function FieldTrainingHomePage() {
  // Sync shell (the estate's runtime-data page shape): every data
  // access happens inside the Suspense child.
  return (
    <Suspense fallback={<p>Opening Field Training…</p>}>
      <HomeGate />
    </Suspense>
  );
}

async function HomeGate() {
  // Request-time render: the access seam reads the session cookie.
  await connection();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <section>
        <p className="qotd-domain">Field Training</p>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>
          You passed. Now the street.
        </h1>
        <p className="lede" style={{ maxWidth: 720 }}>
          Field Training is the Desk&apos;s post-pass section: twelve topics that
          pair the exam answer you already gave — the key, unchanged — with what
          current research and practice literature say the street does with the
          same knowledge.
        </p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          It sits behind your sign-in and your own recorded pass, so it can
          never be mistaken for exam prep: the field half is written for the far
          side of the exam.
        </p>
        <p>
          <Link href="/login">Sign in</Link> · <Link href="/signup">Create an account</Link>
        </p>
      </section>
    );
  }

  return (
    <section>
      <p className="qotd-domain">Field Training</p>
      <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>
        You passed. Now the street.
      </h1>
      <p className="lede" style={{ maxWidth: 720 }}>
        Twelve paired topics. On the left of every pairing, the exam half: the
        bank items you already answered, the key unchanged. On the right, the
        field half: what peer-reviewed research and practice literature say the
        street does with the same knowledge — recognition and judgment, never
        technique, which belongs to your supervised training and your
        department.
      </p>
      <p style={{ maxWidth: 720, color: "var(--slate)" }}>
        Where the street and the textbook part, the panel names the divergence
        and the key stands. Your department&apos;s own way outranks everything
        printed here — the last topic in the set teaches exactly that.
      </p>

      <h2 style={{ marginTop: 28 }}>Your recorded pass</h2>
      <FieldTrainingUnlock />

      <h2 style={{ marginTop: 28 }}>The twelve topics</h2>
      <div style={{ display: "grid", gap: 10, maxWidth: 760 }}>
        {FIELD_TRAINING_TOPICS.map((topic) => {
          const published = FIELD_TRAINING_PUBLISHED.has(topic.slug);
          return (
            <article key={topic.slug} className="card">
              <span className="status">
                Topic {topic.number} · {topic.track}
              </span>
              <h3 style={{ margin: "6px 0 4px" }}>
                <Link href={`/field-training/${topic.slug}`}>{topic.name}</Link>
              </h3>
              <p style={{ margin: "0 0 4px", color: "var(--slate)" }}>
                {topic.subtitle ? `${topic.subtitle} · ` : ""}
                {topic.examAnchors}
              </p>
              <p style={{ margin: 0, color: "var(--slate)" }}>
                {published
                  ? "Open — on your recorded pass."
                  : "Still completing — in accuracy review; it opens the day the Desk's accuracy pass lands."}
              </p>
            </article>
          );
        })}
      </div>

      <p style={{ marginTop: 20 }}>
        <Link className="btn alt" href="/profile">
          Back to My Career →
        </Link>
      </p>
    </section>
  );
}
