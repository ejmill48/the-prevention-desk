"use client";

import { useState } from "react";
import Link from "next/link";
import type { PublicInspectionScene, SceneGrade } from "@/lib/inspection-scenes";

/**
 * Walk the Inspection — the SCENE READ runner (Kling inspection
 * seatings, Nov 13, 2026). The client holds calls only: for each
 * candidate read, whether the member says the frame shows it. It
 * never holds a key — the scene arrives as the keyless public
 * projection, and the run grades on the server at
 * /api/inspection-grade. The frame is labeled in-course as a
 * generated training scene (Eric's admission conditions, Nov 12,
 * 2026: keys from the seated frames · crops exclude gibberish and
 * watermark · faces labeled as generated training scenes).
 *
 * The report is the Doors summary (topic-tag aggregation
 * conform, Nov 13, 2026): the grade arrives with its topics
 * aggregated server-side (lib/inspection-scenes.ts), and the
 * report renders them — strengths open under their topic, each
 * topic's misses behind that topic's door, opened here.
 */

type Phase = "walk" | "filing" | "report";

/** A topic tag's printed name: the tag's own words with the
 *  first letter raised ("sprinkler-protection" prints as
 *  "Sprinkler protection"). */
function topicName(tag: string): string {
  const words = tag.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const GENERATED_LABEL =
  "Generated training scene — a generated room, seated for training. Read what the frame shows; the key is built from the frame itself.";

export default function InspectionSceneRunner({ scene }: { scene: PublicInspectionScene }) {
  const [calls, setCalls] = useState<Map<string, boolean>>(new Map());
  const [phase, setPhase] = useState<Phase>("walk");
  const [report, setReport] = useState<SceneGrade | null>(null);
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const judged = calls.size;
  const allJudged = judged === scene.readCount;

  function call(readId: string, present: boolean) {
    setCalls((prev) => {
      const next = new Map(prev);
      next.set(readId, present);
      return next;
    });
  }

  async function fileReport() {
    setPhase("filing");
    setError(null);
    try {
      const judgments = [...calls.entries()].map(([readId, saidPresent]) => ({
        readId,
        saidPresent,
      }));
      const res = await fetch("/api/inspection-grade", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sceneId: scene.id, judgments }),
      });
      const data = (await res.json()) as SceneGrade | { error?: string };
      if (!res.ok) {
        setError(("error" in data && data.error) || "The read could not be graded. Try again.");
        setPhase("walk");
        return;
      }
      setReport(data as SceneGrade);
      setPhase("report");
    } catch {
      setError("The read could not be graded — a connection problem. Your calls are still here; try again.");
      setPhase("walk");
    }
  }

  function walkAgain() {
    setCalls(new Map());
    setReport(null);
    setOpenTopic(null);
    setError(null);
    setPhase("walk");
  }

  if (phase === "report" && report) {
    return (
      <>
        <p className="qotd-domain">Walk the Inspection · {scene.title} · Report</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 6px" }}>{report.band.label}</h1>
        <p className="lede">{report.band.note}</p>
        <p style={{ fontSize: "1.05rem", margin: "10px 0 4px" }}>
          <strong>
            Reads right {report.hits}/{report.total} ({report.pct}%)
          </strong>
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={scene.image}
          alt={scene.imageAlt}
          style={{ width: "100%", borderRadius: 12, border: "1px solid var(--line, #d8d2c4)", margin: "10px 0 4px" }}
        />
        <p style={{ margin: "0 0 6px" }}>{scene.sceneLine}</p>
        <p style={{ margin: "0 0 14px" }}>{GENERATED_LABEL}</p>
        {/* The Doors summary (topic-tag aggregation conform,
            Nov 13, 2026): the run reported by topic, from the
            grade's own aggregation — strengths stand open under
            their topic; a topic's misses stand behind that
            topic's door. Only topics the run scored print. */}
        <h2 style={{ fontSize: "1.3rem", margin: "18px 0 10px" }}>By topic</h2>
        <div style={{ margin: "0 0 18px" }}>
          {report.topics.map((t) => (
            <div
              key={t.tag}
              style={{
                border: "1px solid var(--line, #d8d2c4)",
                borderRadius: 12,
                padding: "12px 16px",
                marginBottom: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <strong>{topicName(t.tag)}</strong>
                <span>
                  {t.hits} of {t.scored} reads right
                  {t.misses.length > 0 &&
                    ` · ${t.misses.length} ${t.misses.length === 1 ? "miss" : "misses"}`}
                </span>
              </div>
              {t.strengths.map((v) => (
                <div key={v.readId} style={{ margin: "8px 0 0" }}>
                  <p style={{ margin: 0 }}>
                    <strong>Read right.</strong> {v.statement}
                  </p>
                  {v.note && <p style={{ margin: "4px 0 0" }}>{v.note}</p>}
                </div>
              ))}
              {t.misses.length > 0 &&
                (openTopic === t.tag ? (
                  <div style={{ margin: "10px 0 0" }}>
                    {t.misses.map((v) => (
                      <div
                        key={v.readId}
                        style={{
                          borderTop: "1px solid var(--line, #d8d2c4)",
                          padding: "8px 0 2px",
                          marginTop: 8,
                        }}
                      >
                        <p style={{ margin: 0 }}>
                          <strong>Missed.</strong> {v.statement}
                        </p>
                        <p style={{ margin: "4px 0 0" }}>
                          The frame: {v.present ? "shows it" : "does not show it"}
                          {v.saidPresent !== null && (
                            <> · you called: {v.saidPresent ? "shows it" : "does not show it"}</>
                          )}
                        </p>
                        {v.note && <p style={{ margin: "4px 0 0" }}>{v.note}</p>}
                      </div>
                    ))}
                    <p style={{ margin: "10px 0 0" }}>
                      <button className="btn alt" onClick={() => setOpenTopic(null)}>
                        Close the door
                      </button>
                    </p>
                  </div>
                ) : (
                  <p style={{ margin: "10px 0 0" }}>
                    <button className="btn" onClick={() => setOpenTopic(t.tag)}>
                      Open the {topicName(t.tag).toLowerCase()} door
                    </button>
                  </p>
                ))}
            </div>
          ))}
        </div>
        <button className="btn" onClick={walkAgain}>
          Read it again
        </button>{" "}
        <Link className="btn alt" href="/inspection">
          Back to the door
        </Link>
      </>
    );
  }

  return (
    <>
      <p className="qotd-domain">Walk the Inspection · Scene Read</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{scene.title}</h1>
      <p className="lede">{scene.intro}</p>
      <p>
        {scene.occupancy} · {scene.level} · {scene.readCount} reads. Study the frame, then call each
        read: in the frame, or not in the frame.
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={scene.image}
        alt={scene.imageAlt}
        style={{ width: "100%", borderRadius: 12, border: "1px solid var(--line, #d8d2c4)", margin: "10px 0 4px" }}
      />
      <p style={{ margin: "0 0 6px" }}>{scene.sceneLine}</p>
      <p style={{ margin: "0 0 14px" }}>{GENERATED_LABEL}</p>
      {error && (
        <div className="locknote" role="alert">
          {error}
        </div>
      )}
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {scene.reads.map((r, i) => {
          const called = calls.get(r.id);
          return (
            <li
              key={r.id}
              style={{
                border: "1px solid var(--line, #d8d2c4)",
                borderRadius: 12,
                padding: "12px 16px",
                marginBottom: 10,
              }}
            >
              <p style={{ margin: "0 0 8px" }}>
                <strong>Read {i + 1}.</strong> {r.statement}
              </p>
              <label style={{ display: "inline-block", margin: "4px 16px 4px 0" }}>
                <input
                  type="radio"
                  name={`call-${r.id}`}
                  checked={called === true}
                  onChange={() => call(r.id, true)}
                />{" "}
                In the frame
              </label>
              <label style={{ display: "inline-block", margin: "4px 0" }}>
                <input
                  type="radio"
                  name={`call-${r.id}`}
                  checked={called === false}
                  onChange={() => call(r.id, false)}
                />{" "}
                Not in the frame
              </label>
            </li>
          );
        })}
      </ul>
      <div style={{ margin: "24px 0" }}>
        <button className="btn" onClick={fileReport} disabled={phase === "filing" || !allJudged}>
          {phase === "filing"
            ? "Filing…"
            : allJudged
              ? `File the read (${judged}/${scene.readCount} called)`
              : `Call every read to file (${judged}/${scene.readCount})`}
        </button>
        <p style={{ marginTop: 8 }}>
          Filing grades the read as it stands — every read is scored against the key written from
          this frame.
        </p>
      </div>
    </>
  );
}
