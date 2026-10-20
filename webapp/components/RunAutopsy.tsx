"use client";

import ProfileDoorLink from "@/components/ProfileDoorLink";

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
 * pointer (funnel law) stays the only one. Print runs through the
 * designed print system (body.printing-autopsy shows only the
 * artifact; see globals.css).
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

  function print() {
    document.body.classList.add("printing-autopsy");
    const done = () => {
      document.body.classList.remove("printing-autopsy");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
    setTimeout(done, 1000);
  }

  return (
    <div className="autopsy-artifact">
      <p className="print-masthead">
        THE PREVENTION DESK — BUILT BY PROFESSIONALS. BACKED BY THE CODE.
      </p>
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
        groupByDomain(snap.misses).map((g) => (
          <div key={g.domain}>
            <h4>
              {g.domain} — {g.misses.length} {g.misses.length === 1 ? "miss" : "misses"}
            </h4>
            {g.misses.map((m, i) => {
              const meta = CLASS_META[m.cls] ?? CLASS_META.unclassified;
              return (
                <div className="autopsy-miss" key={i}>
                  <p>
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
                  <p>
                    {m.citation && <span className="citechip">SOURCE CHECK</span>}{" "}
                    {m.why}
                    {m.citation && !m.why.includes(m.citation) ? <i> ({m.citation})</i> : null}
                  </p>
                </div>
              );
            })}
          </div>
        ))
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
        <button type="button" className="gbtn" onClick={print}>
          🖨️ Print / save this autopsy
        </button>{" "}
        <ProfileDoorLink
          className="gbtn alt"
          href={tutorHref}
          onClick={() => seedTutor(cert, tutorSeedText(snap))}
        >
          🎓 Ask the Desk about this run
        </ProfileDoorLink>
      </p>
    </div>
  );
}
