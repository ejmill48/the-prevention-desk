"use client";

import { useEffect, useRef } from "react";

/**
 * LoadingDoor / LoadingShape — the holding skeleton for the career
 * doors (O1-20 cure, 2026-10-21; design direction AV-8 / D-15:
 * content-shaped skeletons instead of text placeholders).
 *
 * Before this component, every career door's `!ready` first paint was
 * a bare "Stand by — loading your account…" line: a visitor's first
 * contact with the surface was a content-free loader. The cure keeps
 * the loading state HONEST — it is still loading, the surface's own
 * loading line still prints, and the skeleton bars are inert shapes
 * (aria-hidden, no fake content, no invented progress) — but first
 * paint now carries the surface's identity: its ruled label where it
 * has one, its title, a one-line statement of what the surface is
 * (the surface's own door copy), and a skeleton of its shape, so a
 * cold visitor is oriented instead of blanked. The resolved states
 * behind it (the signed-out doors, the member rooms) are unchanged.
 *
 * QotdFallback (components/QotdSection.tsx) is the estate's earlier
 * shaped fallback and the pattern this follows.
 *
 * CX3a A5 (Dec 29, 2026): the loading line's status region pre-exists
 * empty and is filled on mount (the GateResolutionAnnouncer shape),
 * so the announcement is a transition assistive technology hears,
 * not a node inserted with its text. The visible line is unchanged
 * and aria-hidden; the sr-only status carries the same words once.
 * Skeleton stays aria-hidden; no fabricated progress.
 *
 * HOST CONTRACT (documented, bounded scope per CX3A prep): when a
 * host replaces this loading face with its resolved face, the host
 * owes the successor announcement — focus to the resolved heading
 * OR a pre-existing status region filled on transition, never both,
 * never neither. Host conformance across the usages is NOT cured
 * here; it rides a later tranche and is graded only within that
 * scope. This file guarantees the loading announcement only.
 */

export type LoadingShapeKind =
  | "form" // stacked field cards (the practice application)
  | "sections" // stacked section cards (the background packet)
  | "document" // a document page (resume builder / resume export)
  | "hub" // profile head + door cards (My Career)
  | "library" // search field + shelf cards (My Library)
  | "cards" // a plain card grid (the glossary gate)
  | "lines"; // bare lines, for spots already inside an identified card

function Bar({
  w = "100%",
  h = 14,
  style,
}: {
  w?: string;
  h?: number;
  style?: React.CSSProperties;
}) {
  return <div className="skel-bar" style={{ width: w, height: h, ...style }} />;
}

function FieldShape() {
  return (
    <div style={{ marginTop: 16 }}>
      <Bar w="32%" h={11} />
      <div className="skel-field" />
    </div>
  );
}

function CardShape({
  headingW = "42%",
  lines = ["96%", "88%", "64%"],
  style,
}: {
  headingW?: string;
  lines?: string[];
  style?: React.CSSProperties;
}) {
  return (
    <div className="card" style={style}>
      <Bar w="26%" h={11} />
      <Bar w={headingW} h={19} style={{ marginTop: 12 }} />
      {lines.map((w, i) => (
        <Bar key={i} w={w} h={13} style={{ marginTop: i === 0 ? 14 : 9 }} />
      ))}
    </div>
  );
}

export function LoadingShape({
  shape,
  note,
}: {
  shape: LoadingShapeKind;
  note: string;
}) {
  const statusRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (statusRef.current) statusRef.current.textContent = note;
  }, [note]);
  return (
    <div aria-busy="true">
      <p className="cite" aria-hidden="true">
        {note}
      </p>
      <p ref={statusRef} role="status" className="sr-only" />
      <div className="skel" aria-hidden="true">
        {shape === "lines" && (
          <>
            <Bar w="92%" />
            <Bar w="76%" style={{ marginTop: 10 }} />
            <Bar w="58%" style={{ marginTop: 10 }} />
          </>
        )}

        {shape === "form" && (
          <>
            <div className="card">
              <Bar w="22%" h={11} />
              <FieldShape />
              <FieldShape />
              <FieldShape />
              <div className="skel-btn" style={{ marginTop: 22 }} />
            </div>
            <CardShape style={{ marginTop: 18 }} headingW="36%" lines={["94%", "70%"]} />
          </>
        )}

        {shape === "sections" && (
          <>
            <CardShape headingW="38%" />
            <CardShape style={{ marginTop: 18 }} headingW="30%" lines={["90%", "82%", "55%"]} />
            <CardShape style={{ marginTop: 18 }} headingW="44%" lines={["96%", "68%"]} />
          </>
        )}

        {shape === "document" && (
          <div className="card" style={{ maxWidth: 760 }}>
            <Bar w="38%" h={22} style={{ margin: "6px auto 0" }} />
            <Bar w="54%" h={12} style={{ margin: "12px auto 0" }} />
            <Bar w="28%" h={16} style={{ marginTop: 28 }} />
            <Bar w="96%" style={{ marginTop: 12 }} />
            <Bar w="90%" style={{ marginTop: 9 }} />
            <Bar w="72%" style={{ marginTop: 9 }} />
            <Bar w="24%" h={16} style={{ marginTop: 24 }} />
            <Bar w="94%" style={{ marginTop: 12 }} />
            <Bar w="86%" style={{ marginTop: 9 }} />
            <Bar w="60%" style={{ marginTop: 9 }} />
            <div className="skel-btn" style={{ marginTop: 26 }} />
          </div>
        )}

        {shape === "hub" && (
          <>
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div className="skel-bar" style={{ width: 56, height: 56, borderRadius: "50%", flex: "none" }} />
              <div style={{ flex: 1, maxWidth: 420 }}>
                <Bar w="62%" h={20} />
                <Bar w="88%" h={12} style={{ marginTop: 10 }} />
              </div>
            </div>
            <div className="cards" style={{ marginTop: 24 }}>
              <CardShape headingW="52%" lines={["94%", "66%"]} />
              <CardShape headingW="44%" lines={["90%", "72%"]} />
              <CardShape headingW="58%" lines={["96%", "60%"]} />
            </div>
          </>
        )}

        {shape === "library" && (
          <>
            <div className="card">
              <Bar w="24%" h={11} />
              <div className="skel-field" style={{ marginTop: 10 }} />
            </div>
            <div className="cards" style={{ marginTop: 18 }}>
              <CardShape headingW="55%" lines={["92%", "64%"]} />
              <CardShape headingW="46%" lines={["88%", "70%"]} />
              <CardShape headingW="60%" lines={["94%", "58%"]} />
            </div>
          </>
        )}

        {shape === "cards" && (
          <div className="cards">
            <CardShape headingW="50%" lines={["94%", "78%"]} />
            <CardShape headingW="42%" lines={["88%", "66%"]} />
            <CardShape headingW="56%" lines={["92%", "72%"]} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoadingDoor({
  eyebrow,
  title,
  lede,
  note,
  shape,
}: {
  /** The surface's ruled label, where it has one (e.g. ENTRY LEVEL APPLICATION). */
  eyebrow?: string;
  title: string;
  /** One line: what this surface is, in the surface's own door copy. */
  lede: string;
  /** The honest loading line — the surface's own "Stand by…" text. */
  note: string;
  shape: LoadingShapeKind;
}) {
  return (
    <section>
      {eyebrow && <span className="status">{eyebrow}</span>}
      <h1>{title}</h1>
      <p className="lede" style={{ marginTop: 8 }}>
        {lede}
      </p>
      <LoadingShape shape={shape} note={note} />
    </section>
  );
}
