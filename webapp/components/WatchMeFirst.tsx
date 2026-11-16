"use client";

/**
 * WATCH ME FIRST (NGR-03, Gold Games W4) — the webapp replay player.
 * Same play as the static/app engine (files/site/watchme.js, generated
 * by gen_watchme.py): Replay 1 full (thinks + actions visible, predicts
 * at the freezes) -> Replay 2 (the think blanked at exactly two steps;
 * the student supplies the missing reasoning from three options) ->
 * Replay 3 (the action blanked at every step; on the planted-error step
 * the student must spot what is wrong before the catch reveals) ->
 * Replay 4 (a handoff launching the family's own Lab activity, unaided;
 * this component records only that the launch happened — launch-only,
 * stated on the face). The autopsy prints per-step facts only: no
 * aggregates, no percentages, no grades. Progress persists locally
 * under pd_wmf_ keys — the same keys the static and app engines use.
 *
 * The server page gates: a signed-out response carries the locknote and
 * ZERO script data; this component only ever receives the full scripts
 * for a signed-in member.
 *
 * DOOR FORM + INK PALETTE CONFORM (Nov 14, 2026 — CD's Replay Face
 * door-form ruling + contrast call): the opener is a DOOR — family
 * headline, the intro's one load-bearing line, one state chip, the
 * Start. The full description rides inside the activity (the About
 * expander in the script's first room), the source basis prints
 * inside the script before Replay 1, the four-replay ladder rides
 * inside as the progression rail with the member's position marked,
 * and the autopsy pages one card per step under the Review Carousel
 * (the fact line on the card, the step as scripted behind the card's
 * own Source check). The card stays WHITE — paper in a dark estate —
 * and its text is ink-side by local token (INK / PAPER_SLATE below),
 * never the inherited dark-theme palette QA measured at 1.62:1.
 */
import Link from "next/link";
import { useState } from "react";
import ReviewCarousel from "@/components/ReviewCarousel";
import type { WatchMeData, WmScript } from "@/lib/watchme-data";

interface Fact { step: number; kind: string; ok: boolean }
interface Prog { replay: number; step: number; facts: Fact[]; done: Record<string, Fact[]>; r4: boolean }

const BLANK: Prog = { replay: 1, step: 0, facts: [], done: {}, r4: false };

function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
function shuffled<T>(arr: T[], seed: number): T[] {
  const a = arr.slice();
  let s = (seed % 2147483646) + 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function loadProg(fid: string): Prog {
  try {
    const raw = localStorage.getItem("pd_wmf_" + fid);
    if (raw) return { ...BLANK, ...(JSON.parse(raw) as Prog) };
  } catch { /* private mode */ }
  return { ...BLANK };
}
function saveProg(fid: string, p: Prog) {
  try { localStorage.setItem("pd_wmf_" + fid, JSON.stringify(p)); } catch { /* private mode */ }
}
function gatesFor(script: WmScript, replay: number, idx: number): string[] {
  const st = script.steps[idx];
  const g: string[] = [];
  if (st.freeze) { g.push("predict"); g.push("watch"); }
  if (replay === 2 && st.r2) g.push("think");
  if (replay === 3) g.push(st.error ? "spot" : "action");
  return g;
}
function factLine(script: WmScript, f: Fact): string {
  const st = script.steps[f.step];
  const n = `Step ${f.step + 1}: `;
  if (f.kind === "predict") return n + (f.ok ? "your prediction matched the expert’s next move." : `your prediction differed — the expert’s next move was: ${st.action}`);
  if (f.kind === "watch") return n + (f.ok ? "you were watching for the right thing." : `you were watching elsewhere — the expert was watching for: ${st.freeze ? st.freeze.watch.options[st.freeze.watch.key] : ""}`);
  if (f.kind === "think") return n + (f.ok ? "you supplied the expert’s reasoning." : "the reasoning you picked was not the expert’s — the expert’s reasoning is printed with the step above.");
  if (f.kind === "action") return n + (f.ok ? "you supplied the expert’s action." : "the action you picked was not the expert’s — the expert’s action is printed with the step above.");
  if (f.kind === "spot") return n + (f.ok ? "you spotted the planted error before the catch." : "the planted error was shown to you — the catch is printed with the step above.");
  return n + "watched in full.";
}

/* The ink palette (CD's contrast call, Nov 14, 2026): the card's
   ground is white paper and STAYS white; the text moves ink-side.
   INK is the estate ink (#0d0e11 — 19.3:1 on the card). PAPER_SLATE
   is the compliant secondary on paper grounds (7.6:1 on white,
   6.9:1 on the warm #F7F4EE boxes) — the dark-theme --slate token
   (#9ba1ac, 2.60:1 on white) never prints inside this card again. */
const INK = "#0d0e11";
const PAPER_SLATE = "#475569";

const boxStyle: React.CSSProperties = {
  border: "2px solid var(--ink, #0d0e11)", borderRadius: 10, padding: 14, marginTop: 12, background: "#fff", color: INK,
};
const chipStyle: React.CSSProperties = {
  display: "inline-block", border: `1.5px solid ${INK}`, borderRadius: 999, padding: "3px 12px",
  fontWeight: 700, fontSize: "0.85rem", background: "#fff", color: INK,
};

/* The four-replay ladder, carried INSIDE the activity as the
   progression rail (CD's door-form ruling): the ladder paragraph's
   own clauses, verbatim, one per replay — the member's position
   marked on the replay they stand in. */
const LADDER: { n: number; desc: string }[] = [
  { n: 1, desc: "full, reasoning and actions visible, you predict at the freezes." },
  { n: 2, desc: "the reasoning is blanked at two steps; you supply it." },
  { n: 3, desc: "the actions are blanked at every step; you supply them, and you spot the planted error." },
  { n: 4, desc: "the family’s own run, unaided." },
];
function ReplayRail({ prog, focus }: { prog: Prog; focus: number }) {
  return (
    <div aria-label="The replay ladder" style={{ margin: "4px 0 12px" }}>
      {LADDER.map(({ n, desc }) => {
        const here = n === focus;
        const done = !here && (n < focus || (n === 4 ? prog.r4 : !!prog.done[n]));
        return (
          <div
            key={n}
            style={{
              display: "flex", gap: 10, alignItems: "baseline", padding: "7px 10px", margin: "4px 0",
              borderLeft: here ? "4px solid #B3271E" : "4px solid transparent",
              background: here ? "#F7F4EE" : "transparent", borderRadius: 6,
            }}
          >
            <span aria-hidden="true" style={{ fontWeight: 800, minWidth: 22 }}>
              {done ? "✓" : here ? "▶" : "○"}
            </span>
            <span style={{ flex: 1 }}>
              <b>Replay {n}</b> — {desc}
            </span>
            {here && <span style={chipStyle}>You are here</span>}
          </div>
        );
      })}
    </div>
  );
}
const optStyle: React.CSSProperties = {
  display: "block", width: "100%", minHeight: 48, textAlign: "left", margin: "8px 0",
};
const thinkStyle: React.CSSProperties = {
  borderLeft: "4px solid #B3271E", padding: "6px 10px", margin: "10px 0", background: "#F7F4EE",
};

export default function WatchMeFirst({ data }: { data: WatchMeData }) {
  const [fid, setFid] = useState<string | null>(null);
  const [phase, setPhase] = useState<"picker" | "opener" | "step" | "feedback" | "autopsy" | "r4">("picker");
  const [prog, setProg] = useState<Prog>(BLANK);
  const [gatePos, setGatePos] = useState(0);
  const [pending, setPending] = useState<Fact | null>(null);

  const script: WmScript | null = fid ? data.scripts[fid] : null;

  function commit(next: Prog) {
    if (fid) saveProg(fid, next);
    setProg(next);
  }
  function openFamily(id: string) {
    setFid(id);
    setProg(loadProg(id));
    setPhase("opener");
  }

  if (phase === "picker" || !script || !fid) {
    return (
      <div style={boxStyle}>
        <p style={{ fontWeight: 800, margin: "0 0 4px" }}>👀 Watch Me First</p>
        <p style={{ color: PAPER_SLATE }}>
          Watch an expert work the call, thinking out loud. Predict at the freezes. Then the help
          fades — replay by replay — until the last run is yours alone.
        </p>
        {data.order.map((id) => {
          const s = data.scripts[id];
          return (
            <button key={id} type="button" className="btn alt" style={optStyle} onClick={() => openFamily(id)}>
              <b>{s.title}</b> — {s.family}
            </button>
          );
        })}
      </div>
    );
  }

  if (phase === "opener") {
    const started = prog.step > 0 || prog.facts.length > 0 || Object.keys(prog.done || {}).length > 0 || prog.replay > 1;
    /* The door's furniture, whole (CD's ruling): family headline ·
       ONE line — the intro's load-bearing line, its first sentence,
       verbatim · ONE state chip · the Start, most visible. The full
       description, the source basis, and the ladder live inside. */
    const chip = prog.r4 ? "Complete" : started ? `In progress — Replay ${prog.replay}` : "Not started";
    const cut = script.blurb.indexOf(". ");
    const oneLine = cut > 0 ? script.blurb.slice(0, cut + 1) : script.blurb;
    return (
      <div style={boxStyle}>
        <p style={{ color: PAPER_SLATE }}>{script.family} · Watch Me First</p>
        <p style={{ fontWeight: 800, fontSize: "1.25rem" }}>{script.title}</p>
        <p>{oneLine}</p>
        <p>
          <span style={chipStyle}>{chip}</span>
        </p>
        <p>
          <button type="button" className="btn" style={{ minHeight: 52, display: "block", width: "100%" }} onClick={() => { setGatePos(0); setPhase(prog.replay >= 4 ? "r4" : (prog.done[prog.replay] && prog.step === 0 && !prog.facts.length ? "autopsy" : "step")); }}>
            {started ? `Resume — Replay ${prog.replay}` : "Start Replay 1"}
          </button>
        </p>
        <p style={{ margin: "2px 0 0" }}>
          <button type="button" onClick={() => setPhase("picker")} style={{ background: "none", border: 0, padding: "10px 4px", minHeight: 48, font: "inherit", fontWeight: 700, color: INK, textDecoration: "underline", cursor: "pointer" }}>
            All families
          </button>
        </p>
      </div>
    );
  }

  if (phase === "r4") {
    return (
      <div style={boxStyle}>
        <ReplayRail prog={prog} focus={4} />
        <p style={{ color: PAPER_SLATE }}>{script.title} · Replay 4 of 4</p>
        <p style={{ fontWeight: 800 }}>The handoff — this run is yours alone</p>
        <p>{script.r4.note}</p>
        {prog.r4 && (
          <p>Replay 4: launched. Watch Me First records the launch only — the run itself is read in its own room, by its own rules.</p>
        )}
        <p>
          <Link className="btn" href={script.r4.hrefWeb} style={{ minHeight: 52, display: "inline-block" }}
            onClick={() => commit({ ...prog, r4: true })}>
            {script.r4.label} →
          </Link>
        </p>
        <p style={{ color: PAPER_SLATE }}>
          Honest note: this family’s activity carries no completion signal this page can read, so
          Watch Me First records only that Replay 4 was launched — never that it was completed.
        </p>
        <p>
          <button type="button" className="btn alt" style={{ minHeight: 52 }} onClick={() => setPhase("picker")}>
            All families
          </button>
        </p>
      </div>
    );
  }

  if (phase === "autopsy") {
    const replay = prog.replay;
    const facts = prog.done[replay] || [];
    const byStep = new Map<number, Fact[]>();
    facts.forEach((f) => { const a = byStep.get(f.step) || []; a.push(f); byStep.set(f.step, a); });
    return (
      <div style={boxStyle}>
        <p style={{ fontWeight: 800 }}>Replay {replay} autopsy — {script.title}</p>
        <p style={{ color: PAPER_SLATE }}>Per-step facts from this replay only. Nothing here is a grade.</p>
        <ReplayRail prog={prog} focus={replay} />
        <ReviewCarousel
          items={script.steps}
          railNoun="Step"
          barLabel="Autopsy steps"
          renderCard={(st, i) => {
            const fs = byStep.get(i) || [];
            return (
              <div style={{ marginTop: 12 }}>
                {st.error && (
                  <p>Step {i + 1} was the planted error — the expert makes the wrong move and catches it on the
                    face of the script: “{st.catch}” (Trust Law 4: the trap is labeled, never hidden.)</p>
                )}
                {!fs.length && !st.error && <p>Step {i + 1}: watched in full.</p>}
                {fs.map((f, j) => <p key={j}>{factLine(script, f)}</p>)}
                {st.error && replay !== 3 && !fs.some((f) => f.kind === "spot") && (
                  <p>Step {i + 1}: the catch was part of the script text in this replay.</p>
                )}
              </div>
            );
          }}
          renderSource={(st) => (
            <div>
              <p><b>The scene:</b> {st.scene}</p>
              <div style={thinkStyle}><b>Thinking:</b> {st.think}</div>
              <p><b>Action:</b> {st.action}</p>
              {st.error && <p><b>The catch:</b> “{st.catch}”</p>}
            </div>
          )}
          sourceLabel="Source check — the step as scripted"
        />
        <p>
          <button type="button" className="btn" style={{ minHeight: 52 }}
            onClick={() => {
              const next = { ...prog, replay: replay + 1, step: 0, facts: [] };
              commit(next); setGatePos(0); setPhase(replay + 1 >= 4 ? "r4" : "step");
            }}>
            {replay < 3 ? `Start Replay ${replay + 1}` : "Replay 4 — the handoff"}
          </button>{" "}
          <button type="button" className="btn alt" style={{ minHeight: 52 }} onClick={() => setPhase("picker")}>
            All families
          </button>
        </p>
      </div>
    );
  }

  // step / feedback phases
  const idx = prog.step;
  const st = script.steps[idx];
  const replay = prog.replay;
  const gates = gatesFor(script, replay, idx);
  const inGate = phase === "step" && gatePos < gates.length;
  const kind = inGate ? gates[gatePos] : null;

  let gateOpts: { t: string; ok: boolean }[] = [];
  let gateHead = "", gateSub = "";
  if (kind === "predict" && st.freeze) {
    gateHead = "❄ Freeze — predict the next move"; gateSub = "What does the expert do next?";
    gateOpts = shuffled(st.freeze.predict.options.map((t, i) => ({ t, ok: i === st.freeze!.predict.key })), hashSeed("wp:" + fid + ":" + idx));
  } else if (kind === "watch" && st.freeze) {
    gateHead = "❄ Freeze — what are you watching for?"; gateSub = "As this step plays, what is the expert watching for?";
    gateOpts = shuffled(st.freeze.watch.options.map((t, i) => ({ t, ok: i === st.freeze!.watch.key })), hashSeed("ww:" + fid + ":" + idx));
  } else if (kind === "think") {
    gateHead = "Replay 2 — the reasoning is blanked"; gateSub = "Which line is the expert’s missing reasoning at this step?";
    gateOpts = shuffled([{ t: st.think, ok: true }, ...(st.thinkWrong || []).map((t) => ({ t, ok: false }))], hashSeed("wt:" + fid + ":" + idx));
  } else if (kind === "action") {
    gateHead = "Replay 3 — the action is blanked"; gateSub = "What does the expert do at this step?";
    gateOpts = shuffled([{ t: st.action, ok: true }, ...(st.actionWrong || []).map((t) => ({ t, ok: false }))], hashSeed("wa:" + fid + ":" + idx));
  } else if (kind === "spot") {
    gateHead = "Replay 3 — this move is wrong. Spot it."; gateSub = "The expert is about to make the planted error at this step. What is wrong with this move?";
    gateOpts = shuffled(
      [{ t: st.catch || "", ok: true }, ...(st.errorWrong || []).filter((t) => t !== st.catch).map((t) => ({ t, ok: false }))],
      hashSeed("ws:" + fid + ":" + idx));
  }

  const showThink = replay === 3 && (!inGate || (kind !== "predict" && kind !== "watch"));
  return (
    <div style={boxStyle}>
      <ReplayRail prog={prog} focus={replay} />
      <p style={{ color: PAPER_SLATE }}>
        {script.title} · Replay {replay} of 4 · Step {idx + 1} of {script.steps.length}
      </p>
      {replay === 1 && idx === 0 && (
        <>
          <p style={{ fontWeight: 800 }}>Source basis</p>
          <p style={{ border: `2px dashed ${PAPER_SLATE}`, borderRadius: 10, padding: "10px 12px", background: "#F7F4EE" }}>
            {script.sourceBasis}
          </p>
          <details style={{ margin: "10px 0" }}>
            <summary style={{ cursor: "pointer", fontWeight: 700, minHeight: 48, display: "flex", alignItems: "center" }}>
              About this activity
            </summary>
            <p>{script.blurb}</p>
          </details>
        </>
      )}
      <p style={{ fontWeight: 700 }}>{st.scene}</p>
      {showThink && (
        <div style={thinkStyle}><b>Thinking:</b> {st.think}</div>
      )}
      {inGate && kind && (
        <>
          <p style={{ fontWeight: 800 }}>{gateHead}</p>
          <p style={{ color: PAPER_SLATE }}>{gateSub}</p>
          {gateOpts.map((o, j) => (
            <button key={j} type="button" className="btn alt" style={optStyle}
              onClick={() => {
                const f: Fact = { step: idx, kind, ok: o.ok };
                setPending(f);
                commit({ ...prog, facts: [...prog.facts.filter((x) => !(x.step === idx && x.kind === kind)), f] });
                setPhase("feedback");
              }}>
              {o.t}
            </button>
          ))}
        </>
      )}
      {phase === "feedback" && pending && (
        <>
          <p>{factLine(script, pending)}</p>
          <p>
            <button type="button" className="btn" style={{ minHeight: 52 }}
              onClick={() => { setGatePos(gatePos + 1); setPhase("step"); }}>
              Continue
            </button>
          </p>
        </>
      )}
      {phase === "step" && !inGate && (
        <>
          {replay !== 3 && (
            <div style={thinkStyle}><b>Thinking:</b> {st.think}</div>
          )}
          <p><b>Action:</b> {st.action}</p>
          {st.error && <p><b>The catch:</b> “{st.catch}”</p>}
          <p>
            <button type="button" className="btn" style={{ minHeight: 52 }}
              onClick={() => {
                if (idx + 1 >= script.steps.length) {
                  commit({ ...prog, done: { ...prog.done, [replay]: prog.facts.slice() }, step: 0, facts: [] });
                  setPhase("autopsy");
                } else {
                  commit({ ...prog, step: idx + 1 });
                  setGatePos(0);
                }
              }}>
              {idx === script.steps.length - 1 ? "Finish this replay — see the autopsy" : "Next step"}
            </button>
          </p>
        </>
      )}
    </div>
  );
}
