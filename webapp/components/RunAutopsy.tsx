"use client";

import { useState } from "react";
import { CitationLinks, CodebookNote, codebookLandings, hasCodebookLinks } from "@/components/CitationLinks";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import ReviewCarousel from "@/components/ReviewCarousel";

import {
  CLASS_META,
  CLASS_ORDER,
  SHOT_LABELS,
  groupByDomain,
  isShot,
  seedTutor,
  tutorSeedText,
  type AutopsySnapshot,
} from "@/lib/missdeck";

/**
 * The Run Autopsy — the titled weak-spot artifact (GF-2 readout +
 * COMP2-2 artifact), rendered on run end screens and re-rendered from
 * the saved snapshot on the profile. full=false is the domain-level
 * autopsy (GF-2 tier line for unsaved sample runs): per-domain miss
 * counts + classes + fixes, without the question-by-question read.
 * The artifact carries NO paid pointer — the end screen's own packet
 * pointer (funnel law) stays the only one.
 *
 * BOUNDARY (Eric, Oct 20, 2026; Phase 2 Lane C): the autopsy is an
 * in-portal artifact ONLY. It renders in full on screen — every miss
 * with its stem, answers, and SOURCE CHECK rationale — and it has NO
 * print/save affordance: bank content never leaves through a profile
 * or run surface. The former "Print / save this autopsy" path was
 * removed under that ruling (reversible on Eric's word; see the Lane C
 * build record).
 *
 * THE RESULTS FORM (Doors, Not Scrolls — CD's Review Carousel
 * addendum on Eric's form ruling, Nov 12, 2026, 19:20 PST, this
 * face the exhibit; Division's Run Autopsy content mapping,
 * PLI-sustained against its pre-conform element census): the
 * artifact is a SUMMARY HEAD + a REVIEW CAROUSEL. The head keeps
 * the title, the run line, the preamble's honesty sentences
 * whole (the artifact's promise — head class, never card class),
 * the Miss read, the By-book split, and the highest-leverage
 * fixes with their doors; each domain group becomes a DOOR on
 * the head opening the carousel at that domain's first card. One
 * miss per card — domain + position · stem · both answers (the
 * Not-answered form included) · the shot line where carried ·
 * the class label + definition — and the SOURCE CHECK (the why
 * whole, the citation as stocked, the citation links, and the
 * family codebook note exactly once, inside the first linked
 * card's expander) rides the card's own expander, never the card
 * face. No strengths door: the snapshot carries misses only, and
 * the mapping's honest-grain rule prints none where the data
 * names no touched sections. The domain tier builds NO carousel
 * (no per-miss stock there) — the head carries the whole artifact
 * and the save line stands as its door, the tier distinction
 * intact. The Oct 20 in-portal boundary and the no-paid-pointer
 * law stand in every form; the tutor door stands at the foot.
 *
 * THE TUTOR DOOR (J-8 — Master List Entry 3088, SETTLED-B, Nov 2,
 * 2026): the "Talk to Dispatch about this run" door renders through
 * ProfileDoorLink, whose knock — member or visitor — now opens the
 * Dispatch chat box in place; the href (default /profile#ask-the-desk;
 * MissDeck passes the same door) stands as the door's identity and
 * static fallback, and the knock never navigates to it. The onClick
 * seed (seedTutor) composes first, exactly as before, so the box's
 * tutor opens on this run's seed.
 */
export default function RunAutopsy({
  snap,
  full,
  cert,
  tutorHref = "/profile#ask-the-desk",
}: {
  snap: AutopsySnapshot;
  full: boolean;
  cert: string;
  tutorHref?: string;
}) {
  const counts = {} as Record<string, number>;
  for (const m of snap.misses) counts[m.cls] = (counts[m.cls] || 0) + 1;
  const classLine = CLASS_ORDER.filter((c) => counts[c])
    .map((c) => `${CLASS_META[c as keyof typeof CLASS_META].label} × ${counts[c]}`)
    .join(" · ");
  // F4 family flag: this family's dark misses explain themselves only
  // when a sibling miss carries a chip.
  const familyLinks = snap.misses.some((mm) => hasCodebookLinks(mm.citation));
  // The carousel's stock: the domain groups flattened in the head's
  // own order, each card carrying its domain; a domain door opens
  // the carousel at its group's first card. The codebook note
  // prints exactly once — inside the first linked card's expander.
  const groups = groupByDomain(snap.misses);
  const cards = groups.flatMap((g) => g.misses.map((m) => ({ m, domain: g.domain })));
  const doorStarts: number[] = [];
  {
    let acc = 0;
    for (const g of groups) {
      doorStarts.push(acc);
      acc += g.misses.length;
    }
  }
  const firstLinkedCard = cards.findIndex((c) => hasCodebookLinks(c.m.citation));
  const [openAt, setOpenAt] = useState<number | null>(null);

  return (
    <div className="autopsy-artifact">
      <h3>🩺 Run Autopsy — your weak-spot report</h3>
      <p style={{ color: "var(--slate)" }}>
        {snap.certName} · {snap.runLabel} · {snap.dateStr} · {snap.score} of {snap.total}
      </p>
      <p>
        Every miss from this run, sorted by domain and read by the Desk. A miss is labeled only
        when this run carried the signal — where it didn&apos;t, the Desk says so instead of
        guessing. Pace, never a prediction: this is where the next reps go.
      </p>
      {classLine && (
        <p>
          <b>Miss read:</b> {classLine}
        </p>
      )}
      {snap.bookSplit && (
        <p>
          <b>By book:</b> 2021 IBC — {snap.bookSplit.ibc.correct} of {snap.bookSplit.ibc.total}{" "}
          correct · IFC/other — {snap.bookSplit.other.correct} of {snap.bookSplit.other.total}{" "}
          correct
        </p>
      )}
      {snap.fixes.length > 0 && (
        <>
          <h4>Your highest-leverage fixes (max three)</h4>
          {snap.fixes.map((f, i) => (
            <p key={f.cls}>
              <b>Fix {i + 1}.</b> {f.line}{" "}
              <ProfileDoorLink href={f.href}>{f.label} →</ProfileDoorLink>
            </p>
          ))}
        </>
      )}
      {full ? (
        <>
          <div className="card" style={{ marginTop: 12 }}>
            {groups.map((g, gi) => (
              <button
                key={g.domain}
                type="button"
                onClick={() => setOpenAt(doorStarts[gi])}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: 12,
                  width: "100%",
                  padding: "10px 2px",
                  background: "none",
                  border: "none",
                  borderTop: gi > 0 ? "1px solid var(--line)" : undefined,
                  cursor: "pointer",
                  font: "inherit",
                  textAlign: "left",
                }}
              >
                <span>
                  <b>{g.domain}</b> — {g.misses.length}{" "}
                  {g.misses.length === 1 ? "miss" : "misses"}
                </span>
                <span aria-hidden="true">→</span>
              </button>
            ))}
          </div>
          {openAt !== null && cards.length > 0 ? (
            <ReviewCarousel
              key={openAt}
              items={cards}
              railNoun="Miss"
              barLabel="Misses reviewed"
              initialIndex={openAt}
              onClose={() => setOpenAt(null)}
              closeLabel="Back to the head"
              renderCard={({ m, domain }) => {
                const meta = CLASS_META[m.cls] ?? CLASS_META.unclassified;
                return (
                  <article className="card autopsy-miss" style={{ marginTop: 14 }}>
                    <p className="cite" style={{ margin: 0 }}>
                      {domain}
                    </p>
                    <p style={{ marginTop: 8 }}>
                      <b>{m.stem}</b>
                    </p>
                    <p>
                      {m.yourAnswer == null ? (
                        <span style={{ color: "var(--ember-d)" }}>
                          <b>Not answered.</b>
                        </span>
                      ) : (
                        <>Your answer: {m.yourAnswer}</>
                      )}{" "}
                      · Correct: <b>{m.correctAnswer}</b>
                    </p>
                    {isShot(m.shot) && (
                      <p>
                        You said: <b>{SHOT_LABELS[m.shot]}</b>
                      </p>
                    )}
                    <p>
                      <span className="autopsy-class">{meta.label}</span>{" "}
                      <span style={{ color: "var(--slate)" }}>{meta.def}</span>
                    </p>
                  </article>
                );
              }}
              renderSource={({ m }, i) => (
                <>
                  {i === firstLinkedCard ? (
                    <CodebookNote
                      landings={codebookLandings(snap.misses.map((mm) => mm.citation))}
                    />
                  ) : null}
                  <p>
                    {m.citation && <span className="citechip">SOURCE CHECK</span>}{" "}
                    {m.why}
                    {m.citation && !m.why.includes(m.citation) ? <i> ({m.citation})</i> : null}
                  </p>
                  {m.citation ? (
                    <CitationLinks citation={m.citation} accentCert={cert} familyHasLinks={familyLinks} />
                  ) : null}
                </>
              )}
            />
          ) : null}
        </>
      ) : (
        <>
          {groupByDomain(snap.misses).map((g) => {
            const cc = {} as Record<string, number>;
            for (const m of g.misses) cc[m.cls] = (cc[m.cls] || 0) + 1;
            const cl = CLASS_ORDER.filter((c) => cc[c])
              .map((c) => `${CLASS_META[c as keyof typeof CLASS_META].label} × ${cc[c]}`)
              .join(" · ");
            return (
              <p key={g.domain}>
                <b>{g.domain}</b> — {g.misses.length}{" "}
                {g.misses.length === 1 ? "miss" : "misses"}
                {cl ? ` · ${cl}` : ""}
              </p>
            );
          })}
          <p style={{ color: "var(--slate)" }}>
            Save the report (free) and the full autopsy opens — every miss with its SOURCE CHECK
            rationale, classified. Either way, every miss above is already in your Due at the
            Desk pile.
          </p>
        </>
      )}
      <p className="autopsy-actions">
        <ProfileDoorLink
          className="gbtn alt"
          href={tutorHref}
          onClick={() => seedTutor(cert, tutorSeedText(snap))}
        >
          🎓 Talk to Dispatch about this run
        </ProfileDoorLink>
      </p>
    </div>
  );
}
