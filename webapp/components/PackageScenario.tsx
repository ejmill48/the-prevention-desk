"use client";

import { useState } from "react";
import type { PackageDecisionPoint } from "@/lib/package-types";
import { renderInlineText } from "@/lib/companion-render";

/**
 * PackageScenario — Part 6 of a Training Library package as a
 * decision-point run (Package Machinery — Form 1 build,
 * Nov 11, 2026). The species carries no option sets: a point's
 * authored form is the moment, the keyed act, and the loci it
 * rides. The run's discipline is therefore commit-then-reveal,
 * in the package's own order: at each point the member states
 * the act at their level BEFORE opening the point — one tap,
 * no drag (the mobile law) — and the point opens as a feedback
 * object, never a bare verdict (the Depth Ruling): the keyed
 * act in full, why it holds, and the bank keys it rides. A
 * point stays shut until the one before it has been opened,
 * so the run is walked, not skimmed.
 */
export default function PackageScenario(props: {
  title: string;
  narrative: string;
  decisionPoints: PackageDecisionPoint[];
}) {
  const { title, narrative, decisionPoints } = props;
  const [opened, setOpened] = useState(0);

  return (
    <div>
      <h3 style={{ fontSize: "1.3rem", margin: "4px 0 6px" }}>{title}</h3>
      <p style={{ maxWidth: 680 }}>{renderInlineText(narrative, "sc-narr")}</p>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        Work it as a run, in order. At each decision point, say the act at your
        level out loud before you open it — the point opens with the keyed act,
        why it holds, and the bank keys it rides.
      </p>
      {decisionPoints.map((dp, i) => {
        const isOpen = i < opened;
        const isNext = i === opened;
        return (
          <article className="card" key={i} style={{ marginTop: 14 }}>
            <span className="status">
              Decision point {i + 1} of {decisionPoints.length}
            </span>
            {isOpen ? (
              <>
                <p style={{ marginTop: 8 }}>
                  <b>{renderInlineText(dp.lead, `sc-lead-${i}`)}</b>{" "}
                  {renderInlineText(dp.text, `sc-text-${i}`)}
                </p>
                <p className="cite" style={{ marginTop: 6 }}>
                  Keyed to {dp.loci.join(" · ")}
                </p>
              </>
            ) : (
              <p style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="btn"
                  disabled={!isNext}
                  onClick={() => setOpened(i + 1)}
                >
                  {isNext ? "Make the call — open the point" : "Opens in order"}
                </button>
              </p>
            )}
          </article>
        );
      })}
      {opened === decisionPoints.length && (
        <p style={{ marginTop: 14, maxWidth: 680 }}>
          The run is walked whole — every point opened in the package&apos;s order.
          The instructor points in Part 7 name what this scenario was built to teach.
        </p>
      )}
    </div>
  );
}
