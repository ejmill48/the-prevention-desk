"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { EMPTY_PRACTICE, type PracticeAnswers } from "@/lib/career";
import LegacyMonthNote from "@/components/LegacyMonthNote";

/**
 * The Get Hired run room (Wave 2a + Addendum 2) — PRACTICE.
 * Posting card (the fictional line printed) · the printed
 * instructions (the only scored rules) ·
 * the application form (the rails field set) with autosave · the
 * Proofread Pass panel behind its fence copy · submit, with the
 * consumption stated BEFORE the button · the sealed wait (a DATE,
 * never a countdown) · the resume door when Letter 1 arrives · the
 * band page with its routing doors · and, on a terminal loop, the
 * restart block: genuine feedback, real support and help — the
 * weakest dimension named, its help door, and the next-loop door
 * through the normal access check.
 */

interface PostingPublic {
  id: string; department: string; fictionalLine: string; archetype: string;
  position: string; location: string; instructions: string[];
  gates: { id: string; fact: string }[];
}
interface Finding { field: string; severity: string; text: string }
interface RunData {
  ok: boolean;
  view: {
    id: string; status: string; loopNumber: number;
    screening: { revealAt: string; outcome?: string; applicationScore?: number; blockers?: Finding[]; corrections?: Finding[] } | null;
    finalBand: { revealAt: string; band?: number; bandLabel?: string; applicationScore?: number; resumeScore?: number; compositeScore?: number; capped?: boolean; capReason?: string | null; crossCheckFindings?: { field: string; text: string }[] } | null;
    integrity: { revealAt: string; integrityFail?: boolean; integrityReason?: string | null; findings?: { field: string; evidence: string; integrity: boolean }[] } | null;
    interview: { id: string; score?: { outcomeLabel?: string; totalScore?: number } | null } | null;
  };
  posting: PostingPublic | null;
  envelope: { practice: PracticeAnswers | null };
  access: { eligible: boolean; via: string | null; tokenCount: number; nextFreeDate: string | null; statement: string | null };
  restart: { reason: string; weakest: { dimension: string; label: string; strength: number; helpHref: string; helpLabel: string; blurb: string } | null } | null;
  review: { provider: string; findings: { rubricId: string; kind: string; text: string; quote?: string }[]; dropped: number } | null;
}

const dateLabel = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "";

export default function RunRoomClient({ runId }: { runId: string }) {
  const { user, ready } = useAuth();
  const [data, setData] = useState<RunData | null>(null);
  const [answers, setAnswers] = useState<PracticeAnswers>(EMPTY_PRACTICE);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // RT-03: the post-submit state carries ONLY the provisional
  // advancement fact. The submit response no longer distinguishes
  // an integrity outcome from an ordinary screen-out, and neither
  // does this client — the verdict arrives by letter, sealed.
  const [provisional, setProvisional] = useState<{ passed: boolean; letterDate: string | null } | null>(null);
  const [proof, setProof] = useState<{ findings: { field: string; category: string; ruleId: string; evidence: string; deduction: number }[]; totalDeduction: number } | null>(null);
  const [resumeText, setResumeText] = useState("");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadedRef = useRef(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/gethired/run/${runId}`);
      if (!res.ok) { setMsg({ ok: false, text: "This run isn't in your record." }); return; }
      const d = (await res.json()) as RunData;
      setData(d);
      if (!loadedRef.current) {
        loadedRef.current = true;
        if (d.envelope.practice) setAnswers(d.envelope.practice);
        else setAnswers((prev) => ({ ...prev, signedDate: new Date().toISOString().slice(0, 10) }));
      }
    } catch { setMsg({ ok: false, text: "The run room didn't load — try again." }); }
  }, [runId]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async load: every setState runs after an awaited fetch, no synchronous cascading render (rule traces the call, not the await boundary)
  useEffect(() => { if (user) void load(); }, [user, load]);

  const inApplication = data?.view.status === "in_application" || data?.view.status === "drawn";

  // Autosave — debounced, only while the application is open.
  useEffect(() => {
    if (!loadedRef.current || !inApplication) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void fetch(`/api/gethired/run/${runId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ practice: answers }),
      }).catch(() => { /* autosave is quiet; submit re-reads the server copy */ });
    }, 800);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [answers, inApplication, runId]);

  if (!ready) return (<section><h1>🎯 Get Hired — PRACTICE</h1><p role="status" className="lede">Stand by — loading your account…</p></section>);
  if (!user) {
    return (
      <section><div className="form-card"><h1>🎯 Get Hired — PRACTICE</h1>
        <p className="lede" style={{ fontSize: "1.02rem" }}>This run room is private to its member. Log in to open it.</p>
        <p style={{ marginTop: 18 }}><Link className="btn" href="/login">Log in</Link></p></div></section>
    );
  }
  if (!data) return (<section><h1>🎯 Get Hired — PRACTICE</h1><p role="status" className="lede">Loading your run…</p><p role="alert" style={msg ? undefined : { margin: 0 }}>{msg?.text ?? ""}</p></section>);

  const view = data.view;
  const posting = data.posting;
  const a = answers;
  const set = (patch: Partial<PracticeAnswers>) => setAnswers({ ...a, ...patch });
  const text = (label: string, value: string, onChange: (v: string) => void, opts?: { placeholder?: string; type?: string; autoComplete?: string; inputMode?: "numeric" | "decimal" | "tel" | "email"; autoCapitalize?: string; spellCheck?: boolean; autoCorrect?: string }) => (
    <div className="field"><label>{label}<input enterKeyHint={opts?.type === "date" || opts?.type === "month" ? undefined : "next"} type={opts?.type ?? "text"} autoComplete={opts?.autoComplete} inputMode={opts?.inputMode} autoCapitalize={opts?.autoCapitalize} spellCheck={opts?.spellCheck} autoCorrect={opts?.autoCorrect} value={value} placeholder={opts?.placeholder} disabled={!inApplication} onChange={(e) => onChange(e.target.value)} /></label>{opts?.type === "month" && <LegacyMonthNote value={value} />}</div>
  );
  const tri = (label: string, value: boolean | null, onChange: (v: boolean | null) => void) => (
    <div className="field"><label>{label}
      <select value={value === null ? "" : value ? "yes" : "no"} disabled={!inApplication} onChange={(e) => onChange(e.target.value === "" ? null : e.target.value === "yes")}>
        <option value="">— choose —</option><option value="yes">Yes</option><option value="no">No</option>
      </select></label></div>
  );
  async function onProofread() {
    setBusy(true);
    try {
      const res = await fetch(`/api/gethired/run/${runId}/proofread`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ practice: answers }) });
      const d = (await res.json()) as { preview?: typeof proof; error?: string };
      if (res.ok && d.preview) setProof(d.preview);
      else setMsg({ ok: false, text: d.error ?? "The Proofread Pass didn't run." });
    } catch { setMsg({ ok: false, text: "The Proofread Pass didn't run." }); }
    setBusy(false);
  }

  async function onSubmit() {
    setBusy(true); setMsg(null);
    try {
      // Flush the draft first so the server judges what is on screen.
      await fetch(`/api/gethired/run/${runId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ practice: answers }) });
      const res = await fetch(`/api/gethired/run/${runId}/submit`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const d = (await res.json()) as { ok?: boolean; passed?: boolean; letterDate?: string | null; error?: string };
      if (res.ok && d.ok) {
        setProvisional({ passed: d.passed === true, letterDate: d.letterDate ?? null });
        await load();
      } else setMsg({ ok: false, text: d.error ?? "That didn't submit — try again." });
    } catch { setMsg({ ok: false, text: "That didn't submit — try again." }); }
    setBusy(false);
  }

  async function onResume() {
    setBusy(true); setMsg(null);
    try {
      const res = await fetch(`/api/gethired/run/${runId}/resume`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resumeText.trim() ? { text: resumeText } : {}) });
      const d = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && d.ok) await load();
      else setMsg({ ok: false, text: d.error ?? "The resume turn-in didn't land." });
    } catch { setMsg({ ok: false, text: "The resume turn-in didn't land." }); }
    setBusy(false);
  }

  async function onAbandon() {
    setBusy(true);
    try {
      const res = await fetch(`/api/gethired/run/${runId}/abandon`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload after mutation: no stale router-cache state
      if (res.ok) { window.location.href = "/profile/get-hired"; return; }
      const d = (await res.json()) as { error?: string };
      setMsg({ ok: false, text: d.error ?? "That abandon didn't land." });
    } catch { setMsg({ ok: false, text: "That abandon didn't land." }); }
    setBusy(false);
  }

  async function onNextLoop() {
    setBusy(true); setMsg(null);
    try {
      const res = await fetch("/api/gethired/draw", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const d = (await res.json()) as { runId?: string; error?: string };
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload after mutation: no stale router-cache state
      if (res.ok && d.runId) { window.location.href = `/profile/get-hired/${d.runId}`; return; }
      setMsg({ ok: false, text: d.error ?? "The next loop couldn't start yet." });
    } catch { setMsg({ ok: false, text: "The next loop couldn't start yet." }); }
    setBusy(false);
  }

  const screenRevealed = view.screening?.outcome !== undefined;
  const letterArrived = screenRevealed;
  const band = view.finalBand?.band;
  const restart = data.restart;

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profile/get-hired">Get Hired</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Loop {view.loopNumber} — PRACTICE</span></li>
        </ol>
      </nav>

      {posting && (
        <section>
          <h1 style={{ fontSize: "2.2rem", marginBottom: 6 }}>{posting.department}</h1>
          <p className="lede">{posting.position} · {posting.location}</p>
          <p style={{ color: "var(--slate)" }}><b>{posting.fictionalLine}</b></p>
          <div className="card">
            <span className="status">Printed instructions — the only scored rules (PRACTICE · DRAFT)</span>
            <ul style={{ marginLeft: 18, marginTop: 8 }}>
              {posting.instructions.map((line, i) => (<li key={i} style={{ marginTop: 4 }}>{line}</li>))}
            </ul>
            <h3 style={{ marginTop: 14 }}>Printed eligibility gates</h3>
            <ul style={{ marginLeft: 18 }}>
              {posting.gates.map((g) => (<li key={g.id} style={{ marginTop: 4 }}>{g.fact}</li>))}
            </ul>
            <p style={{ color: "var(--slate)", marginTop: 10 }}>
              Read first: departments disqualify people for skipping this block — so does the scale.
              A gate you don&apos;t meet caps your final band at Band 2, whatever the points say.
            </p>
          </div>
        </section>
      )}

      {inApplication && posting && (
        <>
          <section style={{ paddingTop: 0 }}>
            <div className="card">
              <span className="status">ENTRY LEVEL APPLICATION</span>
              <h2 style={{ marginTop: 8 }}>Entry Level Application</h2>
              <p style={{ marginTop: 6 }}>
                This form is the whole application — there are no attachments in this process.
                If it isn&apos;t written in a field below, it isn&apos;t in front of the screener.
              </p>
            </div>
          </section>

          <form aria-label="Entry Level Application" onSubmit={(e) => e.preventDefault()}>
            <section style={{ paddingTop: 0 }}>
              <div className="card">
                <span className="status">About you</span>
                {text("Full legal name", a.legalName, (v) => set({ legalName: v }), { autoComplete: "name" })}
                {text("Also known as / prior names — every other name you have gone by", a.priorNames ?? "", (v) => set({ priorNames: v }), { autoComplete: "off" })}
                <p style={{ color: "var(--slate)", marginTop: 4 }}>
                  If your resume or records carry another name, list it here — the scale treats a listed prior name as disclosed, never as a second identity.
                </p>
                {text("Email", a.email, (v) => set({ email: v }), { type: "email", autoComplete: "email", inputMode: "email", autoCapitalize: "none", spellCheck: false, autoCorrect: "off" })}
                {text("Phone", a.phone, (v) => set({ phone: v }), { type: "tel", autoComplete: "tel", inputMode: "tel" })}
                {text("City", a.city, (v) => set({ city: v }), { autoComplete: "address-level2" })}
                {text("State", a.state, (v) => set({ state: v }), { autoComplete: "address-level1" })}
                {text("Date of birth", a.dob, (v) => set({ dob: v }), { type: "date", autoComplete: "bday" })}
              </div>
              <div className="card" style={{ marginTop: 18 }}>
                <span className="status">Eligibility &amp; license</span>
                {tri("Are you legally authorized to work in the United States?", a.authorizedToWork, (v) => set({ authorizedToWork: v }))}
                {tri("Are you 18 years of age or older?", a.over18, (v) => set({ over18: v }))}
                {tri("Do you hold a valid driver's license?", a.hasLicense, (v) => set({ hasLicense: v }))}
                {text("License state", a.licenseState, (v) => set({ licenseState: v }))}
                {text("License class", a.licenseClass, (v) => set({ licenseClass: v }))}
              </div>
              <div className="card" style={{ marginTop: 18 }}>
                <span className="status">Education</span>
                {text("Highest level completed", a.educationLevel, (v) => set({ educationLevel: v }))}
                {text("School / program", a.school, (v) => set({ school: v }))}
                {text("Graduation year", a.gradYear, (v) => set({ gradYear: v }), { inputMode: "numeric" })}
              </div>
              <div className="card" style={{ marginTop: 18 }}>
                <span className="status">Certifications</span>
                <label style={{ display: "block", marginTop: 8 }}>
                  <input type="checkbox" checked={a.noCerts} onChange={(e) => set({ noCerts: e.target.checked })} /> I don&apos;t hold any certifications yet
                </label>
                {a.certs.map((c, i) => (
                  <div key={i} style={{ marginTop: 10 }}>
                    {text("Certification", c.name, (v) => set({ certs: a.certs.map((x, j) => (j === i ? { ...x, name: v } : x)) }))}
                    {text("Issuing body", c.issuer, (v) => set({ certs: a.certs.map((x, j) => (j === i ? { ...x, issuer: v } : x)) }))}
                    {text("Expiry (YYYY-MM)", c.expiry, (v) => set({ certs: a.certs.map((x, j) => (j === i ? { ...x, expiry: v } : x)) }), { type: "month" })}
                    <button type="button" className="gbtn alt" onClick={() => set({ certs: a.certs.filter((_, j) => j !== i) })}>Remove certification</button>
                  </div>
                ))}
                <p style={{ marginTop: 12 }}><button type="button" className="gbtn" onClick={() => set({ certs: [...a.certs, { name: "", issuer: "", expiry: "" }] })}>+ Add a certification</button></p>
              </div>
              <div className="card" style={{ marginTop: 18 }}>
                <span className="status">Employment history</span>
                {a.jobs.map((j, i) => (
                  <div key={i} style={{ marginTop: 10 }}>
                    {text("Employer", j.employer, (v) => set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, employer: v } : x)) }))}
                    {text("Title", j.title, (v) => set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, title: v } : x)) }))}
                    {text("Start (YYYY-MM)", j.start, (v) => set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, start: v } : x)) }), { type: "month" })}
                    {text("End (YYYY-MM)", j.end, (v) => set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, end: v } : x)) }), { type: "month" })}
                    <label style={{ display: "block" }}><input type="checkbox" checked={j.current} onChange={(e) => set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, current: e.target.checked } : x)) })} /> I currently work here</label>
                    <label style={{ display: "block" }}><input type="checkbox" checked={j.roleTemporary === true} onChange={(e) => set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, roleTemporary: e.target.checked } : x)) })} /> Acting / temporary / fill-in role</label>
                    <p style={{ color: "var(--slate)", marginTop: 4 }}>
                      If a role was acting, check this — the scale treats a checked acting role as disclosed, never as an inflated title.
                    </p>
                    {text("Reason for leaving", j.reason, (v) => set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, reason: v } : x)) }))}
                    <button type="button" className="gbtn alt" onClick={() => set({ jobs: a.jobs.filter((_, k) => k !== i) })}>Remove job</button>
                  </div>
                ))}
                <p style={{ marginTop: 12 }}><button type="button" className="gbtn" onClick={() => set({ jobs: [...a.jobs, { employer: "", title: "", start: "", end: "", current: false, reason: "", roleTemporary: false }] })}>+ Add a job</button></p>
                <div className="field"><label>Any gap longer than six months? Explain it here
                  <textarea rows={3} value={a.gapExplanation} onChange={(e) => set({ gapExplanation: e.target.value })} /></label></div>
              </div>
              <div className="card" style={{ marginTop: 18 }}>
                <span className="status">Disclosure — the questions that matter most</span>
                {tri("Have you ever been terminated, fired, or asked to resign from a job?", a.terminated, (v) => set({ terminated: v }))}
                <div className="field"><label>If yes — what happened, and what&apos;s different now?
                  <textarea rows={3} value={a.terminatedExplanation} onChange={(e) => set({ terminatedExplanation: e.target.value })} /></label></div>
                <div className="field"><label>Moving violations in the last three years (write “None” if there are none)
                  <textarea rows={2} value={a.violations} onChange={(e) => set({ violations: e.target.value })} /></label></div>
              </div>
              <div className="card" style={{ marginTop: 18 }}>
                <span className="status">References — three who know your work</span>
                {a.references.map((r, i) => (
                  <div key={i} style={{ marginTop: 10 }}>
                    {text("Name", r.name, (v) => set({ references: a.references.map((x, k) => (k === i ? { ...x, name: v } : x)) }), { autoComplete: "off" })}
                    {text("Relationship", r.relationship, (v) => set({ references: a.references.map((x, k) => (k === i ? { ...x, relationship: v } : x)) }))}
                    {text("Phone or email", r.contact, (v) => set({ references: a.references.map((x, k) => (k === i ? { ...x, contact: v } : x)) }), { autoComplete: "off" })}
                    <button type="button" className="gbtn alt" onClick={() => set({ references: a.references.filter((_, k) => k !== i) })}>Remove reference</button>
                  </div>
                ))}
                <p style={{ marginTop: 12 }}><button type="button" className="gbtn" onClick={() => set({ references: [...a.references, { name: "", relationship: "", contact: "" }] })}>+ Add a reference</button></p>
              </div>
              <div className="card" style={{ marginTop: 18 }}>
                <span className="status">Attestation</span>
                <label style={{ display: "block", marginTop: 8 }}>
                  <input type="checkbox" checked={a.attested} onChange={(e) => set({ attested: e.target.checked })} /> I attest that everything in this practice application is true and complete, as I would on a real one.
                </label>
                {text("Signature — type your full legal name", a.signatureName, (v) => set({ signatureName: v }), { autoComplete: "name" })}
                {text("Date signed", a.signedDate, (v) => set({ signedDate: v }), { type: "date" })}
              </div>
            </section>
          </form>

          <section style={{ paddingTop: 0 }}>
            <div className="card">
              <span className="status">The Proofread Pass — free, before you submit</span>
              <p style={{ marginTop: 8 }}>
                This preview shows mechanics only — spelling, grammar, layout. It cannot show you
                eligibility, consistency, or integrity checks.
              </p>
              <p style={{ marginTop: 10 }}><button type="button" className="gbtn" disabled={busy} aria-busy={busy} onClick={onProofread}>Run the Proofread Pass</button></p>
              {proof && (
                proof.findings.length === 0
                  ? <p style={{ marginTop: 10 }}>No mechanics findings — the surface is clean. The background-style checks are the ones this pass can&apos;t show you.</p>
                  : (<ul style={{ marginLeft: 18, marginTop: 10 }}>
                      {proof.findings.map((f, i) => (<li key={i} style={{ marginTop: 4 }}><b>{f.category}:</b> “{f.evidence}” in {f.field}{f.deduction > 0 ? ` (−${f.deduction})` : " (inside the free allowance)"}</li>))}
                    </ul>)
              )}
            </div>

            <div className="card" style={{ marginTop: 18 }}>
              <span className="status">Submit — PRACTICE</span>
              <p style={{ marginTop: 8 }}>{data.access.statement ?? "Submitting spends this loop."} Answers lock at submit, and the verdict seals until your letter arrives.</p>
              <p role="alert" style={msg ? { color: msg.ok ? "var(--ok, #2F6B2F)" : "var(--bad, #8c2b1d)" } : { margin: 0 }}>{msg?.text ?? ""}</p>
              <p style={{ marginTop: 12 }}>
                <button type="button" className="btn" disabled={busy} onClick={onSubmit} aria-busy={busy}>{busy ? "Working…" : "Submit this application"}</button><span role="status" className="sr-only">{busy ? "Working…" : ""}</span>{" "}
                <button type="button" className="gbtn alt" disabled={busy} aria-busy={busy} onClick={onAbandon}>Abandon this run (free — nothing spent)</button>
              </p>
            </div>
          </section>
        </>
      )}

      {!inApplication && view.status !== "abandoned" && (
        <section style={{ paddingTop: 0 }}>
          <div className="card">
            <span className="status">Submitted ✓ — PRACTICE</span>
            {provisional?.passed && (
              <p style={{ marginTop: 8, fontSize: "1.05rem" }}><b>Congratulations! You&apos;ve moved on.</b> (Provisional — you cleared screening. That is not the list; the binding letter follows.)</p>
            )}
            {provisional && !provisional.passed && (
              <p style={{ marginTop: 8 }}>Your application is in. The formal decision arrives by letter — screening outcomes are read in the letter, with every finding named.</p>
            )}
            {!screenRevealed && (
              <p style={{ marginTop: 8 }}>
                A letter will arrive by <b>{dateLabel(view.screening?.revealAt)}</b> in your <Link href="/profile/inbox">Desk inbox</Link>.
                Verdicts are sealed until the letter — no score travels early, to anyone.
                Most candidates are asked for a resume next — yours lives in the <Link href="/profile/resume">Resume Builder</Link>.
              </p>
            )}
            {letterArrived && view.screening && (
              <div style={{ marginTop: 8 }}>
                <h3>Screening — {view.screening.outcome === "advance" ? "you advanced" : "does not advance"} (PRACTICE)</h3>
                {view.screening.applicationScore !== undefined && <p>Application score: <b>{view.screening.applicationScore}</b> — printed now that the letter has arrived.</p>}
                {(view.screening.blockers ?? []).length > 0 && (
                  <><h4 style={{ marginTop: 10 }}>Where it ends, as written</h4>
                  <ul style={{ marginLeft: 18 }}>{view.screening.blockers!.map((f, i) => (<li key={i} style={{ marginTop: 4 }}>{f.text}</li>))}</ul></>
                )}
                {(view.screening.corrections ?? []).length > 0 && (
                  <><h4 style={{ marginTop: 10 }}>Corrections — fix these</h4>
                  <ul style={{ marginLeft: 18 }}>{view.screening.corrections!.map((f, i) => (<li key={i} style={{ marginTop: 4 }}><b>{f.severity}:</b> {f.text}</li>))}</ul></>
                )}
              </div>
            )}
            {view.integrity?.integrityFail && (
              <div style={{ marginTop: 12 }}>
                <h3>This run failed on integrity (PRACTICE)</h3>
                <p>{view.integrity.integrityReason}</p>
                <ul style={{ marginLeft: 18 }}>
                  {(view.integrity.findings ?? []).filter((f) => f.integrity).map((f, i) => (<li key={i} style={{ marginTop: 4 }}>{f.evidence}</li>))}
                </ul>
              </div>
            )}
          </div>

          {letterArrived && view.screening?.outcome === "advance" && !band && view.status === "awaiting_letter" && (
            <div className="card" style={{ marginTop: 18 }}>
              <span className="status">The resume round — your letter has arrived</span>
              <p style={{ marginTop: 8 }}>
                Turn in the resume this department reads. Leave the box empty to turn in the resume
                saved in your Resume Builder — it is copied onto this run and graded as copied; your
                living resume is never changed by the game. Or paste a run-specific resume here.
              </p>
              <div className="field"><label>Run-specific resume (optional paste)
                <textarea rows={8} value={resumeText} onChange={(e) => setResumeText(e.target.value)} placeholder="Paste this run's resume text — or leave empty to use your saved resume." /></label></div>
              <p role="alert" style={msg ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{msg?.text ?? ""}</p>
              <p style={{ marginTop: 10 }}><button type="button" className="btn" disabled={busy} onClick={onResume} aria-busy={busy}>{busy ? "Grading…" : "Turn in the resume — issue my band"}</button><span role="status" className="sr-only">{busy ? "Grading…" : ""}</span></p>
            </div>
          )}

          {band !== undefined && view.finalBand && (
            <div className="card" style={{ marginTop: 18, borderWidth: 2 }}>
              <span className="status">Your final band — PRACTICE (DRAFT rubric)</span>
              <h2 style={{ fontSize: "1.8rem", margin: "8px 0" }}>{view.finalBand.bandLabel}</h2>
              <p>
                Application <b>{view.finalBand.applicationScore}</b> (55%) · Resume <b>{view.finalBand.resumeScore}</b> (45%) ·
                Composite <b>{view.finalBand.compositeScore}</b> → <b>PRACTICE Band {band}</b>
              </p>
              {view.finalBand.capped && view.finalBand.capReason && <p style={{ marginTop: 8 }}>{view.finalBand.capReason}</p>}
              {(view.finalBand.crossCheckFindings ?? []).length > 0 && (
                <><h3 style={{ marginTop: 12 }}>Cross-checks — the resume against this application</h3>
                <ul style={{ marginLeft: 18 }}>{view.finalBand.crossCheckFindings!.map((f, i) => (<li key={i} style={{ marginTop: 4 }}>{f.text}</li>))}</ul></>
              )}
              {data.review && data.review.findings.length > 0 && (
                <><h3 style={{ marginTop: 12 }}>Coach&apos;s commentary — below the grade, never part of it ({data.review.provider})</h3>
                <ul style={{ marginLeft: 18 }}>{data.review.findings.map((f, i) => (<li key={i} style={{ marginTop: 4 }}>{f.text}</li>))}</ul></>
              )}
              <div style={{ marginTop: 14 }}>
                {band <= 2 && (<p>Routing: <Link href="/profile/resume">📄 Resume Builder →</Link> · <Link href="/profile/practice-application">📝 Practice Application →</Link> — fix what the findings name; the help is free and aimed at this run.</p>)}
                {band === 3 && (<p>Routing: you made the list. <Link href="/profile/resume">📄 Freshen up that resume →</Link> — keep the list version current.</p>)}
                {band === 4 && (<p>Routing: <Link href={`/profile/get-hired/${runId}/interview`}>🎤 Your scored interview →</Link> — Band 4 earns the panel. The interview readout is instant at submit.</p>)}
                {view.interview?.score && (<p style={{ marginTop: 8 }}>Interview: <b>{view.interview.score.outcomeLabel}</b>{view.interview.score.totalScore !== undefined ? ` — ${view.interview.score.totalScore}/100` : ""} (PRACTICE)</p>)}
              </div>
            </div>
          )}
        </section>
      )}

      {view.status === "abandoned" && (
        <section style={{ paddingTop: 0 }}><div className="card"><span className="status">Abandoned — PRACTICE</span>
          <p style={{ marginTop: 8 }}>This run was abandoned before submit. Nothing was spent.</p></div></section>
      )}

      {restart && (
        <section style={{ paddingTop: 0 }}>
          <div className="card" style={{ borderWidth: 2 }}>
            <span className="status">Genuine feedback. Real support and help. — PRACTICE</span>
            <h2 style={{ marginTop: 8 }}>This loop is complete — here is the honest read</h2>
            {restart.weakest ? (
              <>
                <p style={{ marginTop: 8 }}>
                  Your weakest scored dimension this loop: <b>{restart.weakest.label}</b> — strength {restart.weakest.strength}/100.
                </p>
                <p style={{ marginTop: 6 }}>{restart.weakest.blurb}</p>
                <p className="sample-cta" style={{ marginTop: 10 }}>
                  <Link href={restart.weakest.helpHref}>🚪 {restart.weakest.helpLabel} →</Link>
                </p>
              </>
            ) : (
              <p style={{ marginTop: 8 }}>The findings above name what to fix. The help is free, and it is aimed at this run.</p>
            )}
            <p style={{ marginTop: 12 }}>
              {/* F-3 (coordinator ruling, QA recheck Oct 19, 2026): a
                  verdict surface names NO product — the restart block
                  states the next loop's access as a neutral fact with
                  the date, and points at the dashboard (a non-verdict
                  surface) for anything sooner. */}
              {data.access.nextFreeDate
                ? <>Your next loop opens {data.access.nextFreeDate}. Have a banked tag? You can start sooner from the dashboard.</>
                : <>Your next loop is open now — start it from the dashboard when you&apos;re ready.</>}
              {" "}There is no free immediate rerun, and paying never buys a better grade.
            </p>
            <p role="alert" style={msg ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{msg?.text ?? ""}</p>
            <p style={{ marginTop: 10 }}>
              <button type="button" className="btn" disabled={busy} onClick={onNextLoop} aria-busy={busy}>{busy ? "Drawing…" : "Start the next loop — fresh draw"}</button><span role="status" className="sr-only">{busy ? "Drawing…" : ""}</span>{" "}
              <Link className="btn alt" href="/profile/get-hired">Back to the dashboard</Link>
            </p>
          </div>
        </section>
      )}
    </>
  );
}
