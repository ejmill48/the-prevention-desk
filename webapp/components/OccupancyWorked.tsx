"use client";

/**
 * The Occupancy, Worked — Level 1 engine (the Walkthrough Hunt
 * round shape): enter the scene, spend the action budget across
 * the five sources, log each find, prioritize the log
 * (severity × exposure), then the EXAMiner debrief — finds in
 * green, misses in red, per-finding explanation with its
 * pinpoint, plus the two diagnostic numbers (finds per source ·
 * actions spent per source) that show the learner which source
 * they never use. Runs are device-local; nothing here ranks
 * anyone against anyone else.
 */
import { useMemo, useState } from "react";
import {
  OCCUPANCY_SOURCES, type OccupancyFinding, type OccupancySet, type OccupancySource,
} from "@/lib/occupancy-data";

const LS_KEY = "pd_lab_occupancy_v1";

interface VisitRecord { sceneId: string; found: number; total: number; at: number }
interface Store { visits: number; best?: VisitRecord; last?: VisitRecord }

function lsGet(): Store {
  try {
    const v = localStorage.getItem(LS_KEY);
    return v ? (JSON.parse(v) as Store) : { visits: 0 };
  } catch { return { visits: 0 }; }
}
function lsSet(s: Store) { try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch { /* private mode */ } }

interface LogEntry { finding: OccupancyFinding; source: OccupancySource }
type Phase = "scene" | "rank" | "debrief";

export default function OccupancyWorked({ set }: { set: OccupancySet }) {
  const scene = set.scenes[0];
  const [phase, setPhase] = useState<Phase>("scene");
  const [spent, setSpent] = useState<Partial<Record<OccupancySource, number>>>({});
  const [log, setLog] = useState<LogEntry[]>([]);
  const [feed, setFeed] = useState<string>("");
  const [ranking, setRanking] = useState<string[]>([]);
  const [moveNote, setMoveNote] = useState("");
  const [record, setRecord] = useState<VisitRecord | null>(null);

  const spentTotal = useMemo(
    () => Object.values(spent).reduce((a, b) => a + (b ?? 0), 0),
    [spent],
  );
  const budgetLeft = set.budget - spentTotal;

  if (!scene) {
    return (
      <section aria-label="The Occupancy, Worked" style={{ marginTop: 24 }}>
        <div className="card" style={{ maxWidth: 760 }}>
          <span className="status">Level 1 — Single room, single visit</span>
          <p style={{ marginTop: 8 }}>
            The engine stands built: a scene, a {set.budget}-action budget across the five
            sources, a find log, the prioritization step, and the debrief. The first
            scene&apos;s finding pool is in authoring — every find in it is keyed and cited
            before it is served, and a find that cannot be pinned does not enter. The
            scene opens here when its pool passes.
          </p>
        </div>
      </section>
    );
  }

  function act(source: OccupancySource) {
    if (phase !== "scene" || budgetLeft <= 0) return;
    setSpent((s) => ({ ...s, [source]: (s[source] ?? 0) + 1 }));
    const foundAlready = new Set(log.map((e) => e.finding.id));
    const hit = scene.findings.find(
      (f) => !foundAlready.has(f.id) && f.sources.includes(source),
    );
    if (hit) {
      setLog((l) => [...l, { finding: hit, source }]);
      setFeed(`Found — ${hit.name}. ${hit.reveal}`);
    } else {
      const noise = scene.noise.find((n) => n.source === source);
      setFeed(noise ? noise.text : "Nothing turns up on that look.");
    }
  }

  function closeVisit() {
    setRanking(log.map((e) => e.finding.id));
    setPhase("rank");
  }

  function move(id: string, dir: -1 | 1) {
    const i = ranking.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= ranking.length) return;
    const next = [...ranking];
    [next[i], next[j]] = [next[j], next[i]];
    setRanking(next);
    const f = scene.findings.find((x) => x.id === id);
    setMoveNote(`Moved "${f?.name ?? id}" to position ${j + 1} of ${ranking.length}.`);
  }

  function submitRanking() {
    const rec: VisitRecord = {
      sceneId: scene.id, found: log.length, total: scene.findings.length, at: Date.now(),
    };
    const s = lsGet();
    const best = !s.best || rec.found > s.best.found ? rec : s.best;
    lsSet({ visits: s.visits + 1, best, last: rec });
    setRecord(rec);
    setPhase("debrief");
  }

  const byId = new Map(scene.findings.map((f) => [f.id, f]));
  const keyOrder = [...scene.findings].sort((a, b) => a.rank - b.rank).map((f) => f.id);
  const rankRight = ranking.filter((id, i) => keyOrder.indexOf(id) === i).length;
  const missed = scene.findings.filter((f) => !log.some((e) => e.finding.id === f.id));

  return (
    <section aria-label="The Occupancy, Worked — Level 1" style={{ marginTop: 24 }}>
      <p className="cite" style={{ maxWidth: 720 }}>
        One room, one visit. Spend the budget like an inspector: finds come from
        sources, and some finds only one source reaches. The budget — {set.budget} actions —
        is a design parameter borrowed from the HazFinder pattern, not a rule of the trade.
      </p>
      <p style={{ maxWidth: 720, marginTop: 8 }}>{scene.brief}</p>
      {scene.plate && (
        // eslint-disable-next-line @next/next/no-img-element -- authored scene plate
        <img src={scene.plate.src} alt={scene.plate.alt} style={{ width: "100%", maxWidth: 760, height: "auto", borderRadius: 10, marginTop: 10 }} loading="lazy" decoding="async" />
      )}

      {phase === "scene" && (
        <>
          <div className="labmodes" role="group" aria-label="Inspection sources" style={{ marginTop: 14 }}>
            {OCCUPANCY_SOURCES.map((s) => (
              <button key={s.id} type="button" className="labmode" disabled={budgetLeft <= 0}
                onClick={() => act(s.id)} title={s.verb}>
                {s.label} · {spent[s.id] ?? 0}
              </button>
            ))}
            <span className="labrec">Budget left: {budgetLeft} of {set.budget}</span>
          </div>
          {feed && <p style={{ marginTop: 10, maxWidth: 720 }}>{feed}</p>}
          <div className="card" style={{ maxWidth: 760, marginTop: 12 }}>
            <span className="status">The log — {log.length} found</span>
            {log.length === 0
              ? <p style={{ marginTop: 6 }}>Nothing logged yet. Work the sources.</p>
              : <ul style={{ marginTop: 6 }}>{log.map((e) => <li key={e.finding.id}><b>{e.finding.name}</b> — via {OCCUPANCY_SOURCES.find((s) => s.id === e.source)?.label}</li>)}</ul>}
          </div>
          <p style={{ marginTop: 12 }}>
            <button type="button" className="btn" disabled={log.length === 0} onClick={closeVisit}>
              Close the visit — prioritize the log
            </button>
          </p>
        </>
      )}

      {phase === "rank" && (
        <div className="card" style={{ maxWidth: 760, marginTop: 12 }}>
          <span className="status">Prioritize — severity × exposure, imminent hazard first</span>
          <p style={{ marginTop: 6 }}>Order the log the way an evaluator reads it: the worst, most-exposed condition first.</p>
          <ol style={{ marginTop: 8, paddingLeft: 20 }}>
            {ranking.map((id, idx) => {
              const f = byId.get(id)!;
              return (
                <li key={id} style={{ marginBottom: 6 }}>
                  <b>{f.name}</b>{" "}
                  <button type="button" className="btn alt" disabled={idx === 0} aria-label={`Move "${f.name}" up — currently ${idx + 1} of ${ranking.length}`} onClick={() => move(id, -1)}>↑</button>{" "}
                  <button type="button" className="btn alt" disabled={idx === ranking.length - 1} aria-label={`Move "${f.name}" down — currently ${idx + 1} of ${ranking.length}`} onClick={() => move(id, 1)}>↓</button>
                </li>
              );
            })}
          </ol>
          <p role="status" aria-live="polite" style={moveNote ? undefined : { margin: 0 }}>{moveNote ?? ""}</p>
          <button type="button" className="btn" onClick={submitRanking}>Submit the ranking — debrief</button>
        </div>
      )}

      {phase === "debrief" && record && (
        <div className="card" style={{ maxWidth: 760, marginTop: 12 }}>
          <span className="status">Debrief — the visit, read back</span>
          <p style={{ marginTop: 8 }}>
            Found <b>{record.found} of {record.total}</b> · ranking: <b>{rankRight} of {ranking.length}</b> in
            their keyed positions.
          </p>
          <p style={{ marginTop: 6 }}>
            <b>Finds per source:</b>{" "}
            {OCCUPANCY_SOURCES.map((s) => `${s.label} ${log.filter((e) => e.source === s.id).length}`).join(" · ")}
            <br />
            <b>Actions spent per source:</b>{" "}
            {OCCUPANCY_SOURCES.map((s) => `${s.label} ${spent[s.id] ?? 0}`).join(" · ")}
          </p>
          {log.length > 0 && (
            <>
              <h4 style={{ margin: "10px 0 4px", color: "var(--ok, #2e7d32)" }}>Found</h4>
              <ul style={{ marginTop: 0 }}>
                {[...log].sort((a, b) => a.finding.rank - b.finding.rank).map((e) => (
                  <li key={e.finding.id}><b>{e.finding.name}</b> — {e.finding.explain} <i>{e.finding.citation}</i></li>
                ))}
              </ul>
            </>
          )}
          {missed.length > 0 && (
            <>
              <h4 style={{ margin: "10px 0 4px", color: "var(--bad, #b3261e)" }}>Missed</h4>
              <ul style={{ marginTop: 0 }}>
                {missed.map((f) => (
                  <li key={f.id}><b>{f.name}</b> — reachable via {f.sources.map((s) => OCCUPANCY_SOURCES.find((x) => x.id === s)?.label).join(" / ")}. {f.explain} <i>{f.citation}</i></li>
                ))}
              </ul>
            </>
          )}
          <button type="button" className="btn" onClick={() => { setPhase("scene"); setSpent({}); setLog([]); setFeed(""); setRanking([]); setRecord(null); }}>
            Work it again
          </button>
        </div>
      )}
    </section>
  );
}
