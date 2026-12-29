"use client";

/**
 * The Inspection Game — PORTED WHOLE from Eric's Lovable
 * project (d506ab8e, commit 0e18d011, src/routes/index.tsx)
 * on his word, Nov 7, 2026: "Its already made. Can't you
 * just take the game and move it." The scene logic,
 * hotspots, and flow are the project's own — the plate
 * with its click layer and numbered pins, the zoom, the
 * reveal, the inspection log — moved onto the Desk's
 * routes as the scene library's engine, fed by the
 * estate's verified data (lib/violation-scenes) through
 * the adapter in lib/inspection. Conforms, only where
 * the record requires:
 *  - the verified key: Finding 1 at IFC §1032.2 (PLI's
 *    correction), Finding 4's observation conformed to
 *    the plate (PLI condition ii), Finding 6's hotspot
 *    widened to the cord's run (QA's functional pass);
 *  - the mechanic as the round's law (Eric): a spotted
 *    finding's key stays shut until the learner PRODUCES
 *    its citation — a revealed key never counts as
 *    produced, as the game's own honesty line states;
 *  - Restart carries a TEXT label (PLI's rider);
 *  - a form may seat with HELD findings (the CFI child-
 *    care form, PLI both-gates verified Nov 9, 2026):
 *    the round plays its keyed findings; a held finding's
 *    region stays live and surfaces its hold notice —
 *    never scored, and the notice is the form filing's
 *    own sentence;
 *  - the budget runs commit-priced (Eric's §2.4 ruling,
 *    Nov 10, 2026): looking and zooming are free; a tap
 *    carried through to its citation — a commit — spends
 *    one of the scene's actions, on a finding or on empty
 *    room alike (false positives priced identically);
 *    re-opening a recorded finding is a look and spends
 *    nothing. The round closes when the actions are
 *    spent, when every finding stands recorded, or when
 *    the learner closes it; the saved record and the
 *    log carry the diagnostic pair — commits spent ·
 *    false-positive commits. A paired seat (a drawn
 *    finding + its record layer on one region) hosts two
 *    commits in sequence, the sibling's citation first
 *    (Call 1, sustained at PLI);
 *  - the skin is the estate's (the project's Tailwind /
 *    lucide furniture does not travel; its words, order,
 *    and honesty footer stand verbatim).
 */
import { useEffect, useMemo, useState, type MouseEvent } from "react";
import {
  VIOLATION_FORM_EDITIONS, type ViolationScene as Scene,
} from "@/lib/violation-scenes";
import {
  adaptFindings, adaptHeld, addFinding, budgetExhausted, commitOnFinding,
  commitOnMiss, findAtPoint, resolveHit, type CommitAccount,
} from "@/lib/inspection-game";

const LS_KEY = "pd_lab_occupancy_plate_v1";
type Form = "FI-2021" | "FI-2024" | "CFI-NFPA";
type CitedBy = "produced" | "revealed";

function normalizeCite(raw: string): string {
  return raw.toLowerCase().replace(/[^0-9.]/g, "").replace(/^\.+|\.+$/g, "");
}

export default function InspectionGame({ scene, form }: { scene: Scene; form: Form }) {
  const [found, setFound] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [cited, setCited] = useState<Record<number, CitedBy>>({});
  const [citeText, setCiteText] = useState("");
  const [citeMsg, setCiteMsg] = useState("");
  const [heldNotice, setHeldNotice] = useState("");
  const [commits, setCommits] = useState<CommitAccount>({ spent: 0, falsePositives: 0 });
  const [closedByLearner, setClosedByLearner] = useState(false);

  const findings = useMemo(() => adaptFindings(scene.findings, form), [scene, form]);
  const held = useMemo(() => adaptHeld(scene.findings, form), [scene, form]);
  const secLabel = (s: string) => (/^\d/.test(s) ? `§${s}` : s);
  const edition = VIOLATION_FORM_EDITIONS[form];
  const current = findings.find((f) => f.id === selected);
  const visible = revealed ? findings : findings.filter((f) => found.includes(f.id));
  const budget = scene.budget ?? findings.length;
  const allFound = found.length === findings.length && findings.length > 0;
  const exhausted = budgetExhausted(budget, commits);
  const roundOver = allFound || exhausted || closedByLearner;
  const closeReason = allFound ? "all findings recorded" : exhausted ? "actions spent" : "closed by the inspector";
  const producedCount = Object.values(cited).filter((c) => c === "produced").length;

  useEffect(() => {
    if (!roundOver) return;
    try {
      const rec = {
        sceneId: scene.id, spotted: found.length, cited: producedCount, total: findings.length,
        commitsSpent: commits.spent, falsePositives: commits.falsePositives,
        closedBy: closeReason, at: Date.now(),
      };
      const raw = localStorage.getItem(LS_KEY);
      const s = raw ? (JSON.parse(raw) as { best?: typeof rec }) : {};
      const best = !s.best || rec.cited > s.best.cited ? rec : s.best;
      localStorage.setItem(LS_KEY, JSON.stringify({ best, last: rec }));
    } catch { /* private mode */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundOver]);

  const ready = Boolean(scene.plate) && scene.findings.every((f) => f.region);
  if (!ready) {
    return (
      <section aria-label={`Violation scene — ${scene.room}`} style={{ marginTop: 24 }}>
        <div className="card" style={{ maxWidth: 760 }}>
          <span className="status">Violation scene — plate round</span>
          <h3 style={{ marginTop: 8 }}>{scene.room}</h3>
          <p style={{ marginTop: 6 }}>{scene.brief}</p>
          <p style={{ marginTop: 8 }}>
            Its plate is in staging: the round opens when the production photograph and its
            finding map land — the Desk ships finished rooms, not placeholders. The pool
            stands verified ({scene.findings.filter((f) => f.keys[form]).length} findings, keyed {form}).
          </p>
        </div>
      </section>
    );
  }

  function inspect(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 100;
    const py = ((event.clientY - rect.top) / rect.height) * 100;
    if (roundOver) {
      setFeedback("The inspection is closed — restart to run it again.");
      return;
    }
    // Resolution runs in Call 1's order (resolveHit): an
    // unfound drawn finding first — so a paired seat's
    // sibling produces before its record layer — then the
    // unfound record layer sharing the region, then a found
    // finding, whose re-open is a look and spends nothing.
    const hit = resolveHit(findings, found, px, py);
    if (!hit) {
      // A held finding's region is live but never scored: the
      // commit surfaces the form's hold notice (its refusal
      // and closing read), per the form filing's budget rule.
      const heldHit = findAtPoint(held, px, py);
      if (heldHit) {
        setHeldNotice(heldHit.notice);
        setFeedback("Held in this form — not scored.");
        return;
      }
      if (revealed) {
        setFeedback("No listed finding at that spot.");
        return;
      }
      // A commit on empty room: priced like any commit, and
      // counted in the diagnostic pair as a false positive.
      setCommits((a) => commitOnMiss(a));
      setFeedback("No listed finding at that spot — a commit spent on empty room.");
      return;
    }
    setHeldNotice("");
    setSelected(hit.id);
    setCiteText("");
    setCiteMsg("");
    if (revealed) return;
    if (found.includes(hit.id)) {
      setFeedback("Already recorded.");
      return;
    }
    // The commit: one action spent; the citation production
    // rides it at no second charge.
    setCommits((a) => commitOnFinding(a));
    setFeedback("Finding recorded — one action spent.");
    setFound((previous) => addFinding(previous, hit.id));
  }

  function reset() {
    setFound([]);
    setSelected(null);
    setRevealed(false);
    setFeedback("");
    setCited({});
    setCiteText("");
    setCiteMsg("");
    setHeldNotice("");
    setCommits({ spent: 0, falsePositives: 0 });
    setClosedByLearner(false);
  }

  function cite() {
    if (!current) return;
    const guess = normalizeCite(citeText);
    if (current.accept.some((a) => normalizeCite(a) === guess)) {
      setCited((c) => ({ ...c, [current.id]: "produced" }));
      setCiteMsg(`Cited — ${edition.label} ${secLabel(current.section)}.`);
    } else {
      setCiteMsg("That section doesn't carry this condition — check the book and try again, or reveal the key.");
    }
  }

  function revealKey() {
    if (!current) return;
    setCited((c) => ({ ...c, [current.id]: "revealed" }));
    setCiteMsg("");
  }

  const keyOpen = (id: number) => revealed || Boolean(cited[id]);

  return (
    <section aria-label={`Inspection game — ${scene.room}`} style={{ marginTop: 24 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
        <div>
          <p className="cite" style={{ marginBottom: 6 }}>Inspection · {scene.room}</p>
          <h2 style={{ fontSize: "2rem", margin: 0 }}>Spot the violations.</h2>
          <p style={{ marginTop: 6, color: "var(--slate)" }}>
            One room. {findings.length} findings. {budget} actions — looking and zooming are free; every commit spends one.{held.length > 0 ? ` ${held.length} more ${held.length === 1 ? "condition is" : "conditions are"} held in this form — printed on its face, not hidden.` : ""} An inspector&apos;s eye.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <a href={edition.source} target="_blank" rel="noopener noreferrer" className="btn alt" style={{ fontSize: ".8rem" }}>
            {edition.label} ↗
            <span className="sr-only">(opens in new tab)</span>
          </a>
          <span style={{ fontSize: ".8rem", color: "var(--slate)" }}>Practice scenario</span>
        </div>
      </div>

      <div className="card" style={{ marginTop: 18, padding: 0, overflow: "hidden" }}>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          <section id="inspection-scene" aria-label="Inspection scene" style={{ flex: "1 1 520px", minWidth: 0 }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "10px 14px", borderBottom: "1px solid var(--line)" }}>
              <span style={{ fontWeight: 700, fontSize: ".92rem" }}>◎ Room overview</span>
              <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button type="button" className="btn alt" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
                  {zoom ? "Zoom out" : "Zoom in"}
                </button>
                <button
                  type="button" className="btn alt" aria-expanded={revealed} aria-controls="inspection-scene"
                  onClick={() => { setRevealed(!revealed); setFeedback(""); }}
                >
                  {revealed ? "Hide answers" : "Reveal answers"}
                </button>
                {!roundOver && (
                  <button type="button" className="btn alt" onClick={() => setClosedByLearner(true)}>
                    Close inspection
                  </button>
                )}
                <button type="button" className="btn alt" onClick={reset}>
                  Restart inspection
                </button>
              </span>
            </div>

            <div style={{ overflow: "auto", background: "var(--ink)" }} role="region" aria-label={`Inspection scene — ${scene.room}`} tabIndex={0}>
              <div
                style={{ position: "relative", width: zoom ? "150%" : "100%", cursor: "crosshair" }}
                onClick={inspect}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- the scene plate */}
                <img
                  src={scene.plate!.src}
                  width={1536}
                  height={1024}
                  alt={scene.plate!.alt}
                  draggable={false}
                  style={{ display: "block", width: "100%", height: "auto", userSelect: "none" }}
                  decoding="async"
                />
                {visible.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-label={`Review finding ${f.id}: ${f.title}`}
                    aria-pressed={selected === f.id}
                    title={f.title}
                    onClick={(e) => { e.stopPropagation(); setSelected(f.id); setCiteText(""); setCiteMsg(""); }}
                    style={{
                      position: "absolute", left: `${f.x}%`, top: `${f.y}%`,
                      transform: "translate(-50%, -50%)", zIndex: 10,
                      width: 28, height: 28, borderRadius: "50%", fontWeight: 800,
                      border: "2px solid #fff", cursor: "pointer",
                      background: selected === f.id ? "var(--gold, #ffbe55)" : "var(--ember, #c8501e)",
                      color: selected === f.id ? "var(--ink)" : "#fff",
                    }}
                  >
                    {f.id}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8, padding: "10px 14px", borderTop: "1px solid var(--line)", fontSize: ".8rem", color: "var(--slate)" }}>
              <span>⌕ Stockroom / Interior inspection</span>
              <span aria-live="polite" style={{ color: "var(--ember, #c8501e)", fontWeight: 600 }}>
                {feedback || (revealed ? "Answer key visible" : "Inspection in progress")}
              </span>
            </div>

            {heldNotice && (
              <div role="note" style={{ borderTop: "1px solid var(--line)", padding: "12px 14px", fontSize: ".88rem", lineHeight: 1.55, background: "var(--surface)" }}>
                <b>Held in this form.</b> {heldNotice}
              </div>
            )}

            {current && (
              <article aria-label="Finding details" style={{ borderTop: "1px solid var(--line)", padding: "18px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                  <div>
                    <p className="cite">Finding {String(current.id).padStart(2, "0")} · {current.category}</p>
                    <h3 style={{ marginTop: 6, fontSize: "1.35rem" }}>{current.title}</h3>
                  </div>
                  <button type="button" className="btn alt" aria-label="Close finding details" onClick={() => setSelected(null)}>
                    Close
                  </button>
                </div>
                <p style={{ marginTop: 10, lineHeight: 1.55 }}>{current.observation}</p>

                {keyOpen(current.id) ? (
                  <>
                    <div style={{ marginTop: 16, borderLeft: "3px solid var(--ember, #c8501e)", background: "var(--surface)", padding: "12px 14px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                        <h4 style={{ color: "var(--ember, #c8501e)", margin: 0 }}>
                          {edition.label} {secLabel(current.section)}
                          {cited[current.id] === "produced" ? " — produced" : ""}
                        </h4>
                        <a href={current.source} target="_blank" rel="noopener noreferrer" style={{ fontSize: ".8rem" }}>
                          Code source ↗
                          <span className="sr-only">(opens in new tab)</span>
                        </a>
                      </div>
                      <p style={{ marginTop: 8, lineHeight: 1.55 }}>{current.requirement}</p>
                    </div>
                    <p style={{ marginTop: 14, lineHeight: 1.55 }}>
                      <b>Correction: </b>{current.correction}
                    </p>
                    {current.caveat && (
                      <p style={{ marginTop: 10, fontSize: ".82rem", color: "var(--slate)", lineHeight: 1.5 }}>{current.caveat}</p>
                    )}
                  </>
                ) : (
                  <div style={{ marginTop: 16 }}>
                    <label style={{ display: "block", fontWeight: 600 }}>
                      Produce the citation — the {edition.label} section for this condition:
                      <input
                        type="text" enterKeyHint="go" value={citeText} inputMode="decimal" placeholder="e.g. 1032.2" autoComplete="off" autoCapitalize="none" spellCheck={false} autoCorrect="off"
                        onChange={(e) => setCiteText(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") cite(); }}
                        style={{ display: "block", marginTop: 8, padding: "8px 10px", fontSize: "1rem", width: "min(280px, 100%)" }}
                      />
                    </label>
                    <p style={{ marginTop: 10 }}>
                      <button type="button" className="btn" onClick={cite}>Cite it</button>{" "}
                      <button type="button" className="btn alt" onClick={revealKey}>Reveal the key</button>
                    </p>
                    {citeMsg && <p style={{ marginTop: 8 }}>{citeMsg}</p>}
                  </div>
                )}
              </article>
            )}
          </section>

          <aside aria-label="Inspection log" style={{ flex: "1 1 320px", maxWidth: 380, borderLeft: "1px solid var(--line)", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "18px 20px", borderBottom: "1px solid var(--line)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ margin: 0, fontSize: "1.15rem" }}>Inspection log</h3>
                <span aria-hidden="true">▤</span>
              </div>
              <div style={{ marginTop: 16, display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: "2.6rem", fontWeight: 800, color: "var(--ember, #c8501e)", lineHeight: 1 }}>
                  {String(found.length).padStart(2, "0")}
                </span>
                <span style={{ color: "var(--slate)", fontSize: ".9rem" }}>/ {findings.length} found</span>
              </div>
              <div
                role="progressbar" aria-label="Violations found"
                aria-valuenow={found.length} aria-valuemin={0} aria-valuemax={findings.length}
                aria-valuetext={`${found.length} of ${findings.length} violations found`}
                style={{ marginTop: 12, display: "flex", gap: 4 }}
              >
                {findings.map((f, i) => (
                  <span key={f.id} style={{ height: 6, flex: 1, borderRadius: 3, background: i < found.length ? "var(--ember, #c8501e)" : "var(--line)" }} />
                ))}
              </div>
              <div style={{ marginTop: 14, fontSize: ".85rem", color: "var(--slate)", lineHeight: 1.6 }}>
                <div>
                  <b style={{ color: "var(--ink)" }}>Actions:</b>{" "}
                  {commits.spent} of {budget} commits spent · {Math.max(0, budget - commits.spent)} left
                </div>
                <div>False-positive commits: {commits.falsePositives}</div>
              </div>
              {revealed && (
                <p style={{ marginTop: 10, fontSize: ".8rem", color: "var(--slate)" }}>
                  Revealed answers don&apos;t count toward your score.
                </p>
              )}
              {roundOver && (
                <p style={{ marginTop: 10, fontWeight: 700, color: allFound ? "var(--ok, #2e7d32)" : "var(--ink)" }}>
                  {allFound
                    ? `✓ All ${findings.length} findings recorded. `
                    : `Round closed (${closeReason}) — ${found.length} of ${findings.length} findings recorded. `}
                  Commits spent: {commits.spent} · False-positive commits: {commits.falsePositives} · Citations produced: {producedCount}.
                </p>
              )}
            </div>

            <div style={{ flex: 1 }}>
              {findings.map((f) => {
                const isFound = found.includes(f.id);
                const show = isFound || revealed;
                return (
                  <button
                    key={f.id}
                    type="button"
                    disabled={!show}
                    aria-pressed={selected === f.id}
                    onClick={() => { setSelected(f.id); setCiteText(""); setCiteMsg(""); }}
                    style={{
                      display: "flex", gap: 12, alignItems: "center", width: "100%", textAlign: "left",
                      minHeight: 65, padding: "12px 20px", background: selected === f.id ? "var(--surface)" : "transparent",
                      border: 0, borderBottom: "1px solid var(--line)", cursor: show ? "pointer" : "default",
                    }}
                  >
                    <span
                      style={{
                        flex: "0 0 auto", width: 28, height: 28, borderRadius: "50%",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: ".78rem", fontWeight: 700,
                        border: "1.5px solid var(--line)",
                        ...(isFound
                          ? { borderColor: "var(--ok, #2e7d32)", color: "var(--ok, #2e7d32)" }
                          : { color: "var(--slate)" }),
                      }}
                    >
                      {isFound ? "✓" : String(f.id).padStart(2, "0")}
                    </span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: ".92rem", color: show ? "var(--ink)" : "var(--slate)" }}>
                        {show ? f.title : "Unidentified finding"}
                      </span>
                      {show && keyOpen(f.id) && (
                        <span style={{ display: "block", marginTop: 2, fontSize: ".78rem", color: "var(--ember, #c8501e)" }}>
                          {edition.label} {secLabel(f.section)}
                        </span>
                      )}
                    </span>
                    {show && <span aria-hidden="true" style={{ color: "var(--slate)" }}>›</span>}
                  </button>
                );
              })}
            </div>

            <div style={{ padding: "12px 20px", fontSize: ".8rem", color: "var(--slate)", background: "var(--surface)" }}>
              {revealed ? "Answer review" : "Visual inspection"} · {findings.length} intended findings
            </div>
          </aside>
        </div>
      </div>

      <footer style={{ marginTop: 20, borderTop: "1px solid var(--line)", paddingTop: 14, display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 14, fontSize: ".8rem", color: "var(--slate)", lineHeight: 1.55 }}>
        <p style={{ maxWidth: 760, margin: 0 }}>
          <b style={{ color: "var(--ink)" }}>Training, not an official inspection.</b>{" "}
          Scene image; distances are illustrative. References use the 2021 International
          Fire Code. Public source links include 2021 Seattle adopted text, which may contain
          amendments. Verify the locally adopted edition, exceptions and actual site conditions.
          Not affiliated with ICC.
        </p>
        <span style={{ fontWeight: 700, color: "var(--ember, #c8501e)" }}>The Prevention Desk</span>
      </footer>
    </section>
  );
}
