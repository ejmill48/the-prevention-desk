"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { FieldClaim, FieldTrainingTopic } from "@/lib/field-training";
import {
  readFieldTrainingPassSnapshot,
  subscribeFieldTrainingPass,
} from "@/lib/field-training-unlock";
import FieldTrainingUnlock from "@/components/FieldTrainingUnlock";

/**
 * The Both Sides panel (CURE-09, Oct 30, 2026; design §5 Form A).
 * Rendered by the topic page ONLY when the topic's slug stands in
 * FIELD_TRAINING_PUBLISHED (Eric's accuracy pass landed) — the
 * page renders the honest accuracy-review face otherwise, and no
 * panel content reaches the member. On this side of publication,
 * the panel itself opens on the member's self-reported pass
 * (design §6.2): no declaration on this device, no panel — the
 * locked face below carries the unlock control instead.
 *
 * The two halves are visually distinct BY DESIGN (§5): the exam
 * half is the key, unchanged, in the Desk's ordinary card; the
 * field half carries the amber rule — the street's surface, never
 * mistaken for the key.
 */
export default function FieldTrainingPanel({ topic }: { topic: FieldTrainingTopic }) {
  const declaration = useSyncExternalStore(
    subscribeFieldTrainingPass,
    readFieldTrainingPassSnapshot,
    () => null,
  );

  if (!declaration) {
    return (
      <section>
        <p style={{ maxWidth: 680 }}>
          <strong>This panel opens on your recorded pass.</strong> Field Training
          is written for the far side of the exam — it pairs what the key says
          with what the street does, and it is not exam prep. Record your pass
          and the panel opens; nothing else is asked.
        </p>
        <FieldTrainingUnlock />
        <p style={{ marginTop: 20 }}>
          <Link className="btn alt" href="/field-training">
            Back to Field Training →
          </Link>{" "}
          <Link className="btn alt" href="/profile">
            My Career →
          </Link>
        </p>
      </section>
    );
  }

  return (
    <section>
      <p style={{ maxWidth: 720, color: "var(--slate)" }}>
        Fence class: <strong>{topic.fenceClass}</strong> — {topic.fenceNote}
      </p>

      <article className="card" style={{ maxWidth: 760, marginBottom: 16 }}>
        <span className="status">On the Exam</span>
        <h2 style={{ marginTop: 6 }}>The answer key — unchanged</h2>
        <p style={{ color: "var(--slate)" }}>{topic.examProse}</p>
        <ClaimList claims={topic.examClaims} />
        <p style={{ color: "var(--slate)", marginBottom: 0 }}>
          Anchors: {topic.examAnchors}. Where the street and the textbook part
          below, the key does not move — you still answer the exam the exam&apos;s
          way.
        </p>
      </article>

      <article
        className="card"
        style={{
          maxWidth: 760,
          marginBottom: 16,
          borderLeft: "4px solid var(--amber)",
          background: "var(--field)",
        }}
      >
        <span className="status">In the Field</span>
        <h2 style={{ marginTop: 6 }}>What the street does with it</h2>
        <ClaimList claims={topic.fieldClaims} />
        <p style={{ color: "var(--slate)", marginBottom: 0 }}>
          The field half teaches recognition and judgment from published
          research and practice literature. It never teaches hands-on technique:
          the mechanics belong to your supervised training, your department, and
          your officers.
        </p>
      </article>

      <article className="card" style={{ maxWidth: 760, marginBottom: 16 }}>
        <span className="status">The Safety Floor</span>
        <p style={{ marginBottom: 0 }}>{topic.safetyFloor}</p>
      </article>

      <article className="card" style={{ maxWidth: 760, marginBottom: 16 }}>
        <span className="status">Where the Field Half Comes From</span>
        <h3 style={{ marginTop: 6 }}>The source hierarchy, as printed</h3>
        <p style={{ marginBottom: 0, color: "var(--slate)" }}>{topic.hierarchy}</p>
      </article>

      <p style={{ maxWidth: 720, color: "var(--slate)" }}>
        The Lab variant of this pairing — the {topic.formCFamily} family — builds
        in the Lab program; this panel is the reading half of the pairing.
      </p>
      <p>
        <Link className="btn alt" href="/field-training">
          Back to Field Training →
        </Link>{" "}
        <Link className="btn alt" href="/profile">
          My Career →
        </Link>
      </p>
    </section>
  );
}

function ClaimList({ claims }: { claims: FieldClaim[] }) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {claims.map((claim) => (
        <div key={claim.id}>
          <p style={{ margin: "0 0 2px" }}>
            <strong>{claim.head}</strong>
          </p>
          <p style={{ margin: 0, color: "var(--ink-soft)" }}>{claim.text}</p>
        </div>
      ))}
    </div>
  );
}
