"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import LoadingDoor from "@/components/LoadingDoor";
import LegacyMonthNote from "@/components/LegacyMonthNote";
import {
  EMPTY_PRACTICE,
  type PracticeAnswers,
  type PracticeSubmissionRecord,
} from "@/lib/career";

/**
 * The practice application (Career Path Deep Build, 2026-10-19) — My
 * Career's 🎤 Application Support door. A full practice application,
 * judged and corrected by the SAME deterministic rubric every time:
 * per-field corrections plus a verdict on Eric's ladder — "Missed the
 * list" · "On the waitlist" · "You got an interview."
 *
 * It is a PRACTICE verdict on a practice artifact, labeled as such on
 * its face, and never a promise about any real process. The judging is
 * rules, not AI: same answers → same band, every time.
 */
export default function PracticeApplicationPage() {
  const { user, ready } = useAuth();
  const [answers, setAnswers] = useState<PracticeAnswers>(EMPTY_PRACTICE);
  const [history, setHistory] = useState<PracticeSubmissionRecord[]>([]);
  // CX3b B4+B1: history region present while loading; failure named.
  const [historyState, setHistoryState] = useState<"loading" | "ready" | "error">("loading");
  const [historyRound, setHistoryRound] = useState(0);
  const [latest, setLatest] = useState<PracticeSubmissionRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Default the signed date to today, captured on mount (render stays
  // pure — reading the clock during render is a prerender error in
  // this Next version; the shape mirrors app/profile/page.tsx).
  useEffect(() => {
    let live = true;
    void Promise.resolve().then(() => {
      if (live) {
        setAnswers((prev) =>
          prev.signedDate
            ? prev
            : { ...prev, signedDate: new Date().toISOString().slice(0, 10) },
        );
      }
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/career/practice-application");
        if (res.ok) {
          const data = (await res.json()) as { submissions: PracticeSubmissionRecord[] };
          if (!cancelled) { setHistory(data.submissions); setHistoryState("ready"); }
        } else if (!cancelled) setHistoryState("error");
      } catch {
        if (!cancelled) setHistoryState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, historyRound]);

  if (!ready) {
    // O1-20: the loading state is a holding skeleton of this door —
    // ruled label, title, what the run is, and the form's shape —
    // not a bare loading line. The signed-out door below is unchanged.
    return (
      <LoadingDoor
        eyebrow="ENTRY LEVEL APPLICATION"
        title="📝 Practice Application"
        lede="A full practice fire-service application, judged and corrected field by field — with a practice verdict on the ladder that matters: missed the list, on the waitlist, or you got an interview. Free for members, private to your account."
        note="Stand by — loading your account…"
        shape="form"
      />
    );
  }

  if (!user) {
    return (
      <section>
        <div className="form-card">
          <span className="status">ENTRY LEVEL APPLICATION</span>
          <h1 style={{ marginTop: 8 }}>📝 Practice Application</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            A full practice fire-service application, judged and corrected field by field —
            with a practice verdict on the ladder that matters: missed the list, on the
            waitlist, or you got an interview. Free for members, private to your account.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/signup">Create your free account</Link>{" "}
            <Link className="btn alt" href="/login">Log in</Link>
          </p>
        </div>
        <div className="card" style={{ marginTop: 24 }}>
          <h2 className="card-heading">The process guidance is public today</h2>
          <p className="sample-cta">
            <Link href="/profile/success/hiring-road/application">🚪 The Application room →</Link>
          </p>
          <p className="sample-cta">
            <Link href="/profile/success/hiring-road">🛣️ The Road In →</Link>
          </p>
        </div>
      </section>
    );
  }

  const a = answers;
  const set = (patch: Partial<PracticeAnswers>) => setAnswers({ ...a, ...patch });

  const text = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    opts?: { placeholder?: string; type?: string; autoComplete?: string; inputMode?: "numeric" | "decimal" | "tel" | "email"; autoCapitalize?: string; spellCheck?: boolean; autoCorrect?: string },
  ) => (
    <div className="field">
      <label>
        {label}
        <input type={opts?.type ?? "text"} enterKeyHint={opts?.type === "date" || opts?.type === "month" ? undefined : "next"} autoComplete={opts?.autoComplete} inputMode={opts?.inputMode} autoCapitalize={opts?.autoCapitalize} spellCheck={opts?.spellCheck} autoCorrect={opts?.autoCorrect} value={value} placeholder={opts?.placeholder}
          onChange={(e) => onChange(e.target.value)} />
      </label>
      {opts?.type === "month" && <LegacyMonthNote value={value} />}
    </div>
  );

  const tri = (
    label: string,
    value: boolean | null,
    onChange: (v: boolean | null) => void,
  ) => (
    <div className="field">
      <label>
        {label}
        <select
          value={value === null ? "" : value ? "yes" : "no"}
          onChange={(e) => onChange(e.target.value === "" ? null : e.target.value === "yes")}
        >
          <option value="">— choose —</option>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </select>
      </label>
    </div>
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/career/practice-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = (await res.json()) as { submission?: PracticeSubmissionRecord; error?: string };
      if (res.ok && data.submission) {
        setLatest(data.submission);
        setHistory((prev) => [data.submission!, ...prev]);
        setMsg({ ok: true, text: "Judged. Your verdict is below — and saved to your record." });
      } else {
        setMsg({ ok: false, text: data.error ?? "That didn't submit — try again." });
      }
    } catch {
      setMsg({ ok: false, text: "That didn't submit — try again." });
    }
    setBusy(false);
  }

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Practice Application</span></li>
        </ol>
      </nav>
      <section>
        <span className="status">ENTRY LEVEL APPLICATION</span>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>📝 Practice Application</h1>
        <p className="lede">
          Fill it in like the real one. It gets judged and corrected — field by field — with a
          practice verdict: <b>Missed the list · On the waitlist · You got an interview.</b>
        </p>
        <p style={{ color: "var(--slate)", maxWidth: 720 }}>
          <b>Practice, on its face:</b> this verdict judges this practice form against the
          Desk&apos;s published judging rubric — the same rules, the same way, every time. It
          is not a prediction about any real department or process. Your answers stay in your
          private account; use invented details if you&apos;d rather practice that way.
        </p>
      </section>

      <form aria-label="Practice Application" onSubmit={onSubmit}>
        <section style={{ paddingTop: 0 }}>
          <div className="card">
            <span className="status">About you</span>
            {text("Full legal name", a.legalName, (v) => set({ legalName: v }), { autoComplete: "name" })}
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
            {text("License class", a.licenseClass, (v) => set({ licenseClass: v }), { placeholder: "e.g. D, C, B with endorsements" })}
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">Education</span>
            {text("Highest level completed", a.educationLevel, (v) => set({ educationLevel: v }),
              { placeholder: "e.g. Associate degree, High school diploma" })}
            {text("School / program", a.school, (v) => set({ school: v }))}
            {text("Graduation year", a.gradYear, (v) => set({ gradYear: v }), { placeholder: "2020", inputMode: "numeric" })}
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">Certifications</span>
            <p className="cite">Name, issuing body, expiry — presented like evidence, exactly as on your resume.</p>
            <label style={{ display: "block", marginTop: 8 }}>
              <input type="checkbox" checked={a.noCerts}
                onChange={(e) => set({ noCerts: e.target.checked })} />{" "}
              I don&apos;t hold any certifications yet
            </label>
            {a.certs.map((c, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {text("Certification", c.name, (v) =>
                  set({ certs: a.certs.map((x, j) => (j === i ? { ...x, name: v } : x)) }))}
                {text("Issuing body", c.issuer, (v) =>
                  set({ certs: a.certs.map((x, j) => (j === i ? { ...x, issuer: v } : x)) }))}
                {text("Expiry (YYYY-MM)", c.expiry, (v) =>
                  set({ certs: a.certs.map((x, j) => (j === i ? { ...x, expiry: v } : x)) }), { type: "month" })}
                <button type="button" className="gbtn alt" onClick={() =>
                  set({ certs: a.certs.filter((_, j) => j !== i) })}>Remove certification</button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                set({ certs: [...a.certs, { name: "", issuer: "", expiry: "" }] })}>
                + Add a certification
              </button>
            </p>
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">Employment history</span>
            <p className="cite">
              Account for the period — work, school, or an explanation. Dates get cross-checked
              against everything else you submit.
            </p>
            {a.jobs.map((j, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {text("Employer", j.employer, (v) =>
                  set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, employer: v } : x)) }))}
                {text("Title", j.title, (v) =>
                  set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, title: v } : x)) }))}
                {text("Start (YYYY-MM)", j.start, (v) =>
                  set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, start: v } : x)) }), { type: "month" })}
                {text("End (YYYY-MM)", j.end, (v) =>
                  set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, end: v } : x)) }), { type: "month" })}
                <label style={{ display: "block" }}>
                  <input type="checkbox" checked={j.current}
                    onChange={(e) => set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, current: e.target.checked } : x)) })} />{" "}
                  I currently work here
                </label>
                {text("Reason for leaving", j.reason, (v) =>
                  set({ jobs: a.jobs.map((x, k) => (k === i ? { ...x, reason: v } : x)) }))}
                <button type="button" className="gbtn alt" onClick={() =>
                  set({ jobs: a.jobs.filter((_, k) => k !== i) })}>Remove job</button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                set({ jobs: [...a.jobs, { employer: "", title: "", start: "", end: "", current: false, reason: "" }] })}>
                + Add a job
              </button>
            </p>
            <div className="field">
              <label>
                Any gap longer than six months? Explain it here
                <textarea rows={3} value={a.gapExplanation}
                  onChange={(e) => set({ gapExplanation: e.target.value })}
                  placeholder="School, caregiving, job search — honest and brief beats blank." />
              </label>
            </div>
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">Disclosure — the questions that matter most</span>
            {tri("Have you ever been terminated, fired, or asked to resign from a job?", a.terminated, (v) => set({ terminated: v }))}
            <div className="field">
              <label>
                If yes — what happened, and what&apos;s different now?
                <textarea rows={3} value={a.terminatedExplanation}
                  onChange={(e) => set({ terminatedExplanation: e.target.value })} />
              </label>
            </div>
            <div className="field">
              <label>
                Moving violations in the last three years (write “None” if there are none)
                <textarea rows={2} value={a.violations}
                  onChange={(e) => set({ violations: e.target.value })} />
              </label>
            </div>
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">References — three who know your work</span>
            {a.references.map((r, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {text("Name", r.name, (v) =>
                  set({ references: a.references.map((x, k) => (k === i ? { ...x, name: v } : x)) }), { autoComplete: "off" })}
                {text("Relationship", r.relationship, (v) =>
                  set({ references: a.references.map((x, k) => (k === i ? { ...x, relationship: v } : x)) }),
                  { placeholder: "e.g. Shift captain, FTO, instructor" })}
                {text("Phone or email", r.contact, (v) =>
                  set({ references: a.references.map((x, k) => (k === i ? { ...x, contact: v } : x)) }), { autoComplete: "off" })}
                <button type="button" className="gbtn alt" onClick={() =>
                  set({ references: a.references.filter((_, k) => k !== i) })}>Remove reference</button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                set({ references: [...a.references, { name: "", relationship: "", contact: "" }] })}>
                + Add a reference
              </button>
            </p>
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">Attestation</span>
            <label style={{ display: "block", marginTop: 8 }}>
              <input type="checkbox" checked={a.attested}
                onChange={(e) => set({ attested: e.target.checked })} />{" "}
              I attest that everything in this practice application is true and complete, as I
              would on a real one.
            </label>
            {text("Signature — type your full legal name", a.signatureName, (v) => set({ signatureName: v }), { autoComplete: "name" })}
            {text("Date signed", a.signedDate, (v) => set({ signedDate: v }), { type: "date" })}
          </div>

          <p style={{ marginTop: 18 }}>
            <button type="submit" className="btn" disabled={busy} aria-busy={busy}>
              {busy ? "Judging…" : "Submit — judge it and correct it"}
            </button><span role="status" className="sr-only">{busy ? "Judging…" : ""}</span>
          </p>
          <p role="status" style={msg?.ok ? { color: "var(--ok, #2F6B2F)" } : { margin: 0 }}>{msg?.ok ? msg.text : ""}</p>
          <p role="alert" style={msg && !msg.ok ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{msg && !msg.ok ? msg.text : ""}</p>
        </section>
      </form>

      {/* CX3b successor row10: verdict section is plain content — the pre-existing status channel above is the single announcement, never a second live region. */}
      {latest && (
        <section style={{ paddingTop: 0 }}>
          <div className="card" style={{ borderWidth: 2 }}>
            <span className="status">Practice verdict — on this practice application only</span>
            <h2 style={{ fontSize: "2rem", margin: "8px 0" }}>{latest.verdict.bandLabel}</h2>
            <p style={{ color: "var(--slate)", maxWidth: 720 }}>
              Judged <time dateTime={latest.createdAt}>{new Date(latest.createdAt).toLocaleString()}</time> by the published judging
              rubric — the same rules grade every practice application, so the same answers
              always earn the same verdict. This is coaching on a practice form, not a
              prediction about any real process.
            </p>
            {latest.verdict.blockers.length > 0 && (
              <>
                <h3 style={{ marginTop: 16 }}>Where it ends, as written</h3>
                <ul style={{ marginLeft: 18 }}>
                  {latest.verdict.blockers.map((b, i) => (
                    <li key={i} style={{ marginTop: 6 }}>{b.text}</li>
                  ))}
                </ul>
              </>
            )}
            {latest.verdict.corrections.length > 0 && (
              <>
                <h3 style={{ marginTop: 16 }}>Corrections — fix these</h3>
                <ul style={{ marginLeft: 18 }}>
                  {latest.verdict.corrections.map((c, i) => (
                    <li key={i} style={{ marginTop: 6 }}>
                      <b>{c.severity === "major" ? "Major" : "Minor"}:</b> {c.text}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {latest.verdict.blockers.length === 0 && latest.verdict.corrections.length === 0 && (
              <p style={{ marginTop: 12 }}>
                Nothing to correct against the rubric — this practice application is complete,
                consistent, and documented. That&apos;s the shape real applications are screened
                for. It still isn&apos;t a promise about any real process: every department
                screens its own way.
              </p>
            )}
            <p style={{ marginTop: 14 }}>
              Fix what&apos;s flagged above, then submit again — the verdict moves when the
              application does.
            </p>
          </div>
        </section>
      )}

      <section style={{ paddingTop: 0 }}>
          <h2>Your practice history</h2>
          <p role="status" style={historyState !== "ready" || history.length === 0 ? undefined : { margin: 0 }}>{historyState === "loading" ? "Loading your practice history…" : historyState === "ready" && history.length === 0 ? "No practice submissions yet — your judged attempts will stand here." : ""}</p>
          <p role="alert" style={historyState === "error" ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{historyState === "error" ? "Your practice history couldn't be loaded just now — that doesn't mean you have none; the form above still works." : ""}</p>
          {historyState === "error" && (<p style={{ marginTop: 8 }}><button type="button" className="gbtn alt" onClick={() => { setHistoryState("loading"); setHistoryRound((r) => r + 1); }}>Try loading your practice history again</button></p>)}
          {history.length > 0 && (
          <ul style={{ marginLeft: 18 }}>
            {history.map((s) => (
              <li key={s.id} style={{ marginTop: 6 }}>
                <time dateTime={s.createdAt}>{new Date(s.createdAt).toLocaleString()}</time> — <b>{s.verdict.bandLabel}</b>
                {s.verdict.blockers.length > 0
                  ? ` (${s.verdict.blockers.length} blocker${s.verdict.blockers.length === 1 ? "" : "s"})`
                  : s.verdict.corrections.length > 0
                    ? ` (${s.verdict.corrections.length} correction${s.verdict.corrections.length === 1 ? "" : "s"})`
                    : " (clean)"}
              </li>
            ))}
          </ul>
          )}
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Keep going</h2>
        <p className="sample-cta">
          <Link href="/profile/resume">📄 Resume Builder →</Link>
        </p>
        <p className="sample-cta">
          <Link href="/profile/success/hiring-road/application">🚪 The Application room →</Link>
        </p>
        <p className="sample-cta">
          <Link href="/profile/success/hiring-road/background-investigation">🕵️ The Background room →</Link>
        </p>
        <p className="sample-cta">
          <Link href="/profile">👤 Back to My Career →</Link>
        </p>
      </section>
    </>
  );
}
