"use client";

import { useState } from "react";
import type { TgShell } from "@/lib/tg-clearpath-data";
import { cpAvailableShells, cpCheckBoard, cpCheckFit, cpApplyPlacements, type CpResult } from "@/lib/tg-clearpath";

/**
 * Clear Path (NGR-06) — webapp engine. Same play as the static and app
 * engines (files/site/tg-clearpath.js): snap-grid TAP-TO-PLACE only
 * (no drag, no precision input), tiles ≥42px, a deterministic checker
 * runs the rules over the student's OWN board and prints a verdict +
 * section citation per rule, and a passing board ends with Fit the
 * Building — the student states their board's longest travel distance
 * unaided. NO time display anywhere.
 *
 * Pending shells are excluded by the server page before this component
 * is ever rendered with them; with zero available shells it renders
 * the honest accuracy-review state.
 */

const GLYPH: Record<string, string> = { "#": "", ".": "·", R: "Room", H: "HAZ", D: "Door", S: "Stair", E: "EXIT", x: "+" };
const LABEL: Record<string, string> = { "#": "Wall", ".": "Corridor", R: "Room", H: "Hazard room", D: "Door", S: "Stair", E: "EXIT", x: "Empty — tap to place" };

const chip = (on: boolean): React.CSSProperties => ({
  minHeight: 48, padding: "10px 14px", borderRadius: 10, fontWeight: 600, cursor: "pointer",
  border: "2px solid var(--ink)", background: on ? "#B3271E" : "#fff", color: on ? "#fff" : "inherit", borderColor: on ? "#B3271E" : "var(--ink)",
});
const runBtn: React.CSSProperties = {
  minHeight: 52, padding: "12px 22px", borderRadius: 10, border: "2px solid #B3271E",
  background: "#B3271E", color: "#fff", fontWeight: 700, cursor: "pointer",
};

export default function TgClearPath({ shells }: { shells: TgShell[] }) {
  const available = cpAvailableShells(shells);
  if (!available.length) {
    return (
      <div className="locknote">
        <h3 style={{ marginTop: 0 }}>Clear Path is in accuracy review</h3>
        <p>
          The first Clear Path shells are in accuracy review — the Desk prints nothing it has not passed.
          When a shell passes, it opens here: you build the floor plan on a snap grid, and a rule-checker
          grades <b>your</b> layout against the limits given in its stem, with the code section printed
          beside every verdict. Every valid layout passes — there is no single keyed floor plan.
        </p>
      </div>
    );
  }
  return <Play shells={available} />;
}

function Play({ shells }: { shells: TgShell[] }) {
  const [si, setSi] = useState(0);
  const [fixture, setFixture] = useState("floor");
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [signs, setSigns] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<CpResult | null>(null);
  const [phase, setPhase] = useState<"build" | "checked" | "fit" | "done">("build");
  const [fitVal, setFitVal] = useState("");
  const [fitOutcome, setFitOutcome] = useState<{ correct: boolean; measured: number; stated: number } | null>(null);
  const [msg, setMsg] = useState("");
  const shell = shells[si];
  const rows = cpApplyPlacements(shell, placements);

  function reset(nextSi: number) {
    setSi(nextSi); setPlacements({}); setSigns({}); setResult(null); setPhase("build"); setFitOutcome(null); setFitVal(""); setMsg("");
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0" }} role="group" aria-label="Shell">
        {shells.map((s, i) => (
          <button type="button" key={s.id} style={chip(i === si)} aria-pressed={i === si} onClick={() => reset(i)}>{s.certName} — {s.title}</button>
        ))}
      </div>
      <h3 style={{ marginTop: 18 }}>{shell.title}</h3>
      <p className="lede">{shell.brief}</p>
      <p style={{ color: "var(--slate)", maxWidth: 680 }}>
        Occupant load given: <b>{shell.occupantLoad}</b> · Each tile = {shell.tileFt || 10} ft ·
        Stem-given limits — travel ≤ {shell.limits.travelFt} ft · common path ≤ {shell.limits.commonFt} ft ·
        dead end ≤ {shell.limits.deadEndFt} ft. Limits are givens in this stem; the checker cites the
        section, it does not reproduce code tables.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0" }} role="group" aria-label="Fixture to place">
        {shell.fixtures.map((f) => (
          <button type="button" key={f.kind} style={chip(fixture === f.kind)} aria-pressed={fixture === f.kind} onClick={() => setFixture(f.kind)}>{f.label}</button>
        ))}
        <button type="button" style={chip(fixture === "clear")} aria-pressed={fixture === "clear"} onClick={() => setFixture("clear")}>Clear tile</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${shell.rows[0].length}, 1fr)`, gap: 4, maxWidth: 680 }}>
        {rows.map((row, y) => row.split("").map((ch, x) => {
          const base = shell.rows[y].charAt(x);
          const k = `${x},${y}`;
          const isWall = ch === "#";
          return (
            <button type="button" key={k} disabled={base !== "x" && ch !== "E"}
              aria-label={`${LABEL[ch] || ch} at column ${x + 1} row ${y + 1}${signs[k] ? " with exit sign" : ""}`}
              onClick={() => {
                if (fixture === "sign") {
                  if (ch === "E") { setSigns((s) => ({ ...s, [k]: !s[k] })); setMsg(signs[k] ? "Exit sign removed." : "Exit sign placed on that exit."); }
                  else setMsg("Exit signs go on an exit tile.");
                  return;
                }
                if (base !== "x") return;
                setPlacements((p) => { const n = { ...p }; if (fixture === "clear") delete n[k]; else n[k] = fixture; return n; });
                setResult(null); if (phase === "checked") setPhase("build");
              }}
              style={{
                minHeight: 44, minWidth: 42, padding: 2, borderRadius: 6, fontSize: 11, fontWeight: 700,
                border: "2px solid var(--ink)", cursor: base === "x" || ch === "E" ? "pointer" : "default",
                background: isWall ? "var(--ink)" : ch === "x" ? "#fff" : ch === "E" ? "#B3271E" : "#F7F4EE",
                color: isWall ? "var(--ink)" : ch === "E" ? "#fff" : "inherit",
              }}>
              {GLYPH[ch] || ""}{signs[k] ? " ⚑" : ""}
            </button>
          );
        }))}
      </div>
      {(phase === "build" || phase === "checked") && (
        <p>
          <button type="button" style={runBtn} onClick={() => {
            const r = cpCheckBoard(shell, placements);
            setResult(r);
            if (r.pass) { setPhase("fit"); setMsg("Every rule passes on YOUR layout. One step left: Fit the Building."); }
            else { setPhase("checked"); setMsg("Not yet — the verdicts name the rule and the section. Change tiles and run the rules again."); }
          }}>Run the rules</button>{" "}
          <button type="button" style={chip(false)} onClick={() => reset(si)}>Clear my tiles</button>
        </p>
      )}
      {result && phase !== "build" && result.verdicts.map((v) => (
        <div key={v.rule} style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "12px 14px", margin: "10px 0", background: "#F7F4EE" }}>
          <b>{v.pass ? "✓" : "✖"} {v.name}</b>
          <p style={{ margin: "6px 0 0" }}>{v.detail}</p>
          <p style={{ margin: "4px 0 0", color: "var(--slate)", fontSize: ".88em" }}>{v.citation}</p>
        </div>
      ))}
      {phase === "fit" && (
        <div>
          <h4>Fit the Building</h4>
          <p>Your board passes. Now state it unaided: what is your board&apos;s longest travel distance, in feet?</p>
          <p>
            <button type="button" style={chip(false)} aria-label="Minus 10 feet" onClick={() => setFitVal(String(Math.max(0, (parseInt(fitVal, 10) || 0) - 10)))}>−10</button>{" "}
            <input type="text" enterKeyHint="done" value={fitVal} onChange={(e) => setFitVal(e.target.value)} inputMode="numeric" pattern="[0-9]*"
              aria-label="Your stated longest travel distance in feet"
              style={{ minHeight: 48, font: "inherit", padding: 8, width: 110 }} />{" "}
            <button type="button" style={chip(false)} aria-label="Plus 10 feet" onClick={() => setFitVal(String((parseInt(fitVal, 10) || 0) + 10))}>+10</button>{" "}
            <button type="button" style={runBtn} onClick={() => { if (result) { setFitOutcome(cpCheckFit(result, Number(fitVal))); setPhase("done"); } }}>State it</button>
          </p>
        </div>
      )}
      {/* CX3c C3: done verdict fills this pre-existing status; the
          msg status below is untouched. */}
      <p role="status" className="sr-only">
        {phase === "done" && fitOutcome
          ? fitOutcome.correct
            ? `Fit the Building: exact — you stated ${fitOutcome.stated} ft and the checker measured ${fitOutcome.measured} ft off your own paths. Board complete.`
            : `Fit the Building: you stated ${fitOutcome.stated} ft; the checker measured ${fitOutcome.measured} ft off your own paths. The board passes; the number is the study note.`
          : ""}
      </p>
      {phase === "done" && fitOutcome && (
        <>
          <p>
            {fitOutcome.correct
              ? `Fit the Building: exact — you stated ${fitOutcome.stated} ft and the checker measured ${fitOutcome.measured} ft off your own paths. Board complete.`
              : `Fit the Building: you stated ${fitOutcome.stated} ft; the checker measured ${fitOutcome.measured} ft off your own paths. The board passes; the number is the study note.`}
          </p>
          <p><button type="button" style={chip(false)} onClick={() => reset(si)}>Build it again</button></p>
        </>
      )}
      <p role="status" aria-live="polite" style={msg ? undefined : { margin: 0 }}>{msg ?? ""}</p>
    </div>
  );
}
