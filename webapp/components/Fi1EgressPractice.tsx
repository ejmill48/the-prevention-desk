"use client";

import { useState } from "react";
import { PLAN_INTRO, PLAN_ITEMS } from "@/lib/fi1-egress-lesson";

/**
 * Fi1EgressPractice — the lesson's measure-the-plan practice
 * (Division's FI-I lesson spec §3, built Nov 14, 2026): a
 * drawn floor plan with dimensions the student reads off and
 * judges, item by item — this corridor against its limit,
 * this door's clear width, this travel distance — pass it or
 * write it up. The practice is the tape work at plan grain;
 * prose alone does not carry it, so the plan is drawn and the
 * judgments are the student's own, committed before any
 * verdict shows (the formative commit-then-reveal posture of
 * the estate's lesson instruments). Device-local; nothing is
 * recorded.
 */
export default function Fi1EgressPractice() {
  const [calls, setCalls] = useState<Record<string, "pass" | "writeup">>({});
  const [revealed, setRevealed] = useState(false);

  const calledCount = PLAN_ITEMS.filter((it) => calls[it.id]).length;
  const score = PLAN_ITEMS.filter((it) => calls[it.id] === it.key).length;

  return (
    <div>
      <p style={{ maxWidth: 680 }}>{PLAN_INTRO}</p>

      {/* The plan — drawn, dimensioned, judged at plan grain.
          Schematic by design: the dimensions printed on it are
          the student's evidence, exactly as a real plan's are. */}
      <div className="card" style={{ marginTop: 14, overflowX: "auto" }}>
        <svg
          viewBox="0 0 920 470"
          role="img"
          aria-label="Floor plan of Suite 200: a Group B office with a central corridor, offices above and below, exits at both ends, an exit stair at the east end, and six dimension callouts, D1 through D6"
          style={{ display: "block", width: "100%", minWidth: 640, height: "auto" }}
        >
          {/* suite outline */}
          <rect x="40" y="30" width="840" height="370" fill="none" stroke="var(--ink, #2b2620)" strokeWidth="3" />
          {/* top offices */}
          <rect x="40" y="30" width="270" height="150" fill="none" stroke="var(--ink, #2b2620)" strokeWidth="1.5" />
          <rect x="310" y="30" width="270" height="150" fill="none" stroke="var(--ink, #2b2620)" strokeWidth="1.5" />
          <rect x="580" y="30" width="300" height="150" fill="none" stroke="var(--ink, #2b2620)" strokeWidth="1.5" />
          <text x="60" y="60" fontSize="15" fill="var(--ink, #2b2620)">Office 201</text>
          <text x="330" y="60" fontSize="15" fill="var(--ink, #2b2620)">Office 202</text>
          <text x="600" y="60" fontSize="15" fill="var(--ink, #2b2620)">Office 203 — farthest desk</text>
          {/* corridor band */}
          <rect x="40" y="180" width="700" height="70" fill="var(--amber-soft, #f3e3c2)" stroke="var(--ink, #2b2620)" strokeWidth="1.5" />
          <text x="330" y="222" fontSize="15" fill="var(--ink, #2b2620)">CORRIDOR</text>
          {/* dead-end stub west of the west exit */}
          <rect x="40" y="180" width="90" height="70" fill="none" stroke="var(--ink, #2b2620)" strokeWidth="1" strokeDasharray="5 4" />
          <text x="48" y="272" fontSize="12.5" fill="var(--ink, #2b2620)">storage stub</text>
          {/* bottom rooms */}
          <rect x="40" y="250" width="330" height="150" fill="none" stroke="var(--ink, #2b2620)" strokeWidth="1.5" />
          <rect x="370" y="250" width="370" height="150" fill="none" stroke="var(--ink, #2b2620)" strokeWidth="1.5" />
          <text x="60" y="280" fontSize="15" fill="var(--ink, #2b2620)">Break room</text>
          <text x="390" y="280" fontSize="15" fill="var(--ink, #2b2620)">Open office</text>
          {/* exit doors + stair */}
          <rect x="118" y="176" width="10" height="78" fill="var(--ink, #2b2620)" />
          <text x="86" y="150" fontSize="13" fill="var(--ink, #2b2620)">WEST EXIT</text>
          <rect x="728" y="176" width="10" height="78" fill="var(--ink, #2b2620)" />
          <text x="664" y="150" fontSize="13" fill="var(--ink, #2b2620)">EAST EXIT →</text>
          <rect x="740" y="180" width="140" height="150" fill="none" stroke="var(--ink, #2b2620)" strokeWidth="1.5" />
          <text x="762" y="240" fontSize="14" fill="var(--ink, #2b2620)">EXIT STAIR</text>
          <line x1="756" y1="262" x2="864" y2="262" stroke="var(--ink, #2b2620)" strokeWidth="1" />
          <line x1="756" y1="278" x2="864" y2="278" stroke="var(--ink, #2b2620)" strokeWidth="1" />
          <line x1="756" y1="294" x2="864" y2="294" stroke="var(--ink, #2b2620)" strokeWidth="1" />
          {/* travel path D3 — dashed, from Office 203 along the corridor to the west exit */}
          <polyline
            points="700,105 700,215 128,215"
            fill="none"
            stroke="var(--rust, #b3402a)"
            strokeWidth="2.5"
            strokeDasharray="9 6"
          />
          {/* common path D4 — dashed, from the break-room door to the two-exit point */}
          <polyline
            points="205,250 205,215 430,215"
            fill="none"
            stroke="var(--teal, #1f6f6b)"
            strokeWidth="2.5"
            strokeDasharray="3 5"
          />
          <circle cx="430" cy="215" r="5" fill="var(--teal, #1f6f6b)" />
          {/* dimension callouts */}
          <text x="470" y="205" fontSize="13.5" fontWeight="700" fill="var(--ink, #2b2620)">D1 · corridor 34″ clear</text>
          <text x="560" y="120" fontSize="13.5" fontWeight="700" fill="var(--rust, #b3402a)">D3 · travel path 212 ft</text>
          <text x="238" y="205" fontSize="13.5" fontWeight="700" fill="var(--teal, #1f6f6b)">D4 · common path 88 ft</text>
          <text x="44" y="300" fontSize="13.5" fontWeight="700" fill="var(--ink, #2b2620)">D5 · dead end 18 ft</text>
          <text x="700" y="360" fontSize="13.5" fontWeight="700" fill="var(--ink, #2b2620)">D2 · east exit door 32″ clear</text>
          <text x="700" y="382" fontSize="13.5" fontWeight="700" fill="var(--ink, #2b2620)">D6 · stair 40″ wide</text>
        </svg>
        <p style={{ fontSize: "0.82rem", color: "var(--slate)", marginTop: 8 }}>
          Suite 200 — Group B, unsprinklered, occupant load 30. The dashed red line is the
          travel path from the farthest desk; the dotted teal line is the common path from
          the break room to the point where two exits become available.
        </p>
      </div>

      {/* The judgments — one card per dimension, called before
          any verdict shows. */}
      {PLAN_ITEMS.map((it) => {
        const call = calls[it.id];
        const right = revealed && call === it.key;
        const wrong = revealed && call && call !== it.key;
        return (
          <div className="card" key={it.id} style={{ marginTop: 14 }}>
            <p style={{ margin: 0 }}>
              <span className="status">
                {it.marker} · {it.subject}
              </span>
            </p>
            <p style={{ marginTop: 8 }}>
              On the plan: <b>{it.dimension}</b>. Pass it, or write it up?
            </p>
            <p className="actions" style={{ marginTop: 8 }}>
              <button
                type="button"
                className={call === "pass" ? "btn" : "btn ghost"}
                disabled={revealed}
                onClick={() => setCalls((c) => ({ ...c, [it.id]: "pass" }))}
              >
                Pass
              </button>{" "}
              <button
                type="button"
                className={call === "writeup" ? "btn" : "btn ghost"}
                disabled={revealed}
                onClick={() => setCalls((c) => ({ ...c, [it.id]: "writeup" }))}
              >
                Write it up
              </button>
            </p>
            {revealed && (
              <p style={{ marginTop: 8, marginBottom: 0 }}>
                <b>{right ? "✓ Called right." : wrong ? "✗ Not this one." : "— No call made."}</b>{" "}
                {it.why}
              </p>
            )}
          </div>
        );
      })}

      <p className="actions" style={{ marginTop: 16 }}>
        {!revealed ? (
          <button
            type="button"
            className="btn"
            disabled={calledCount < PLAN_ITEMS.length}
            onClick={() => setRevealed(true)}
          >
            {calledCount < PLAN_ITEMS.length
              ? `Call all six dimensions (${calledCount} of ${PLAN_ITEMS.length})`
              : "Read the verdicts"}
          </button>
        ) : (
          <>
            <span className="status">
              Your calls: {score} of {PLAN_ITEMS.length} right
            </span>{" "}
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setCalls({});
                setRevealed(false);
              }}
            >
              Walk the plan again
            </button>
          </>
        )}
      </p>
    </div>
  );
}
