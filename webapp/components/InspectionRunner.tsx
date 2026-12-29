"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { PublicInspectionScenario } from "@/lib/inspection";
import type { GradeResult } from "@/lib/types";

/**
 * Walk the Inspection — the runner (Inspection Simulator v1, Oct 27,
 * 2026). The client holds flags only: which hotspots the member
 * marked, and which citation they picked for each. It never holds a
 * key — the scenario arrives as the keyless public projection, the
 * report is graded by the server at /api/grade (mode "inspection"),
 * and the verdicts render from the server's response. One submission
 * identity per walk: a retry of the same filing is answered from the
 * server's recorded grade (TDOC-2), and "walk it again" starts a new
 * identity, hence a new report.
 */

type Phase = "walk" | "filing" | "report";

const OUTCOME_WORDS: Record<string, string> = {
  cited: "Found + cited",
  "found-uncited": "Found — wrong citation",
  missed: "Missed",
  "false-alarm": "False alarm",
  "left-alone": "Left alone — compliant",
};

export default function InspectionRunner({ scenario }: { scenario: PublicInspectionScenario }) {
  const [flags, setFlags] = useState<Map<string, number>>(new Map());
  const [openId, setOpenId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("walk");
  const [report, setReport] = useState<GradeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const submissionId = useRef<string>(newSubmissionId());
  const flagCount = flags.size;

  const hotspotById = useMemo(() => {
    const m = new Map<string, { label: string; options: string[] }>();
    for (const z of scenario.zones) for (const h of z.hotspots) m.set(h.id, h);
    return m;
  }, [scenario]);

  function newSubmissionId(): string {
    return `insp-${scenario.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function toggleHotspot(id: string) {
    setOpenId((cur) => (cur === id ? null : id));
  }

  function pick(hotspotId: string, optionIndex: number) {
    setFlags((prev) => {
      const next = new Map(prev);
      next.set(hotspotId, optionIndex);
      return next;
    });
  }

  function unflag(hotspotId: string) {
    setFlags((prev) => {
      const next = new Map(prev);
      next.delete(hotspotId);
      return next;
    });
    setOpenId(null);
  }

  async function fileReport() {
    setPhase("filing");
    setError(null);
    try {
      const answers = [...flags.entries()].map(([questionId, chosen]) => ({ questionId, chosen }));
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cert: "fi1",
          mode: "inspection",
          scenarioId: scenario.id,
          submissionId: submissionId.current,
          answers,
        }),
      });
      const data = (await res.json()) as GradeResult | { error?: string };
      if (!res.ok) {
        setError(("error" in data && data.error) || "The report could not be graded. Try again.");
        setPhase("walk");
        return;
      }
      setReport(data as GradeResult);
      setPhase("report");
    } catch {
      setError("The report could not be graded — a connection problem. Your flags are still here; try again.");
      setPhase("walk");
    }
  }

  function walkAgain() {
    setFlags(new Map());
    setOpenId(null);
    setReport(null);
    setError(null);
    submissionId.current = newSubmissionId();
    setPhase("walk");
  }

  if (phase === "report" && report?.inspection) {
    const r = report.inspection;
    return (
      <>
        <p className="qotd-domain">Walk the Inspection · {scenario.title} · Report</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 6px" }}>{r.bandLabel}</h1>
        <p className="lede">{r.bandNote}</p>
        <p style={{ fontSize: "1.05rem", margin: "10px 0 4px" }}>
          <strong>
            Found {r.findingsFound}/{r.findingsTotal} · Citations {r.citationsCorrect}/{r.findingsTotal} · False
            alarms {r.falseAlarms} · {r.points}/{r.maxPoints} points ({report.pct}%)
          </strong>
        </p>
        <ul role="list" style={{ listStyle: "none", padding: 0, margin: "18px 0" }}>
          {r.verdicts.map((v) => (
            <li
              key={v.hotspotId}
              style={{
                border: "1px solid var(--line, #d8d2c4)",
                borderRadius: 12,
                padding: "12px 16px",
                marginBottom: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <strong>
                  {v.label} <span style={{ fontWeight: 400 }}>· {v.zoneName}</span>
                </strong>
                <span>
                  {OUTCOME_WORDS[v.outcome] ?? v.outcome} ({v.points > 0 ? `+${v.points}` : v.points})
                </span>
              </div>
              {v.statement && <p style={{ margin: "6px 0 0" }}>{v.statement}</p>}
              {v.correctLabel && (
                <p style={{ margin: "6px 0 0" }}>
                  Cite: <strong>{v.correctLabel}</strong>
                  {v.pickedLabel && v.outcome === "found-uncited" && <> · you picked: {v.pickedLabel}</>}
                </p>
              )}
              {v.outcome === "false-alarm" && v.pickedLabel && (
                <p style={{ margin: "6px 0 0" }}>You picked: {v.pickedLabel}</p>
              )}
              <p style={{ margin: "6px 0 0" }}>{v.note}</p>
            </li>
          ))}
        </ul>
        <button type="button" className="btn" onClick={walkAgain}>
          Walk it again
        </button>{" "}
        <Link className="btn alt" href="/inspection">
          Back to the door
        </Link>
      </>
    );
  }

  return (
    <>
      <p className="qotd-domain">Walk the Inspection · Scenario 1</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{scenario.title}</h1>
      <p className="lede">{scenario.intro}</p>
      <p>
        {scenario.occupancy} · {scenario.level} · {scenario.findingCount} findings are planted. Flag a spot to
        write it up and pick its citation; leave compliant spots alone.
      </p>
      <div className={error ? "locknote" : undefined} role="alert" style={error ? undefined : { margin: 0 }}>
        {error ?? ""}
      </div>
      {scenario.zones.map((zone) => (
        <div key={zone.id} style={{ margin: "22px 0" }}>
          <h2 style={{ margin: "0 0 4px" }}>{zone.name}</h2>
          <p style={{ margin: "0 0 10px" }}>{zone.sceneNote}</p>
          <ul role="list" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {zone.hotspots.map((h) => {
              const flagged = flags.has(h.id);
              const open = openId === h.id;
              return (
                <li
                  key={h.id}
                  style={{
                    border: "1px solid var(--line, #d8d2c4)",
                    borderRadius: 12,
                    padding: "12px 16px",
                    marginBottom: 10,
                  }}
                >
                  <button type="button"
                    onClick={() => toggleHotspot(h.id)}
                    aria-expanded={open}
                    aria-controls={open ? `hotspot-${h.id}-panel` : undefined}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      textAlign: "left",
                      font: "inherit",
                      width: "100%",
                    }}
                  >
                    <strong>{h.label}</strong>
                    {flagged && (
                      <span> — ⚑ flagged ({hotspotById.get(h.id)?.options[flags.get(h.id) as number]})</span>
                    )}
                  </button>
                  <p style={{ margin: "6px 0 0" }}>{h.observe}</p>
                  {open && (
                    <div id={`hotspot-${h.id}-panel`} style={{ marginTop: 10 }}>
                      <p style={{ margin: "0 0 8px" }}>
                        {flagged ? "Change the citation, or clear the flag:" : "Write it up under:"}
                      </p>
                      {h.options.map((opt, i) => (
                        <label key={i} style={{ display: "block", margin: "4px 0" }}>
                          <input
                            type="radio"
                            name={`pick-${h.id}`}
                            checked={flags.get(h.id) === i}
                            onChange={() => pick(h.id, i)}
                          />{" "}
                          {opt}
                        </label>
                      ))}
                      {flagged && (
                        <button type="button" className="btn alt" onClick={() => unflag(h.id)} style={{ marginTop: 8 }}>
                          Clear the flag
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div style={{ margin: "24px 0" }}>
        <button type="button" className="btn" onClick={fileReport} disabled={phase === "filing"} aria-busy={phase === "filing"}>
          {phase === "filing" ? "Filing…" : `File the report (${flagCount} flagged)`}
        </button><span role="status" className="sr-only">{phase === "filing" ? "Filing…" : ""}</span>
        <p style={{ marginTop: 8 }}>
          Filing grades the walk as it stands — unflagged findings count as missed, and every flag on a compliant
          spot counts as a false alarm.
        </p>
      </div>
    </>
  );
}
