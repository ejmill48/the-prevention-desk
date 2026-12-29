"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";

/**
 * The First Seven reviewer desk on a comp profile (tester-surfaces
 * build, Oct 26, 2026 — proposal §3 + §5). Renders ONLY for a comp
 * profile; every other account sees nothing.
 *
 * Order is the law of the program: CONSENT CAPTURE FIRST (the
 * separate written consent — nothing prints before it is on file),
 * then the instruments keyed to the lifecycle (day 0 intake ·
 * day 3–4 midpoint · day 6–7 exit + the public review), and the
 * standing bug-note channel into the program log queue. The review
 * publishes whole, in the tester's own words, the moment it is
 * submitted — the Desk never sees it first.
 *
 * THE ONE REMINDER (F-1): when the server state says the exit
 * reminder is "firing" — the first desk serve inside the day 6–7
 * window with the exit instrument incomplete — this desk renders
 * the program's single nudge above the exit instrument. The
 * server stamps it shown in the same serve, so it renders exactly
 * once per comp, ever; it asks about the instrument only and
 * never mentions the review, access, or expiry.
 */

interface InstrumentState { state: string; submittedAt: string | null }
interface ReviewerData {
  seat: string;
  lifecycle: string;
  dayIndex: number | null;
  expiresAt: string | null;
  consent: {
    firstName: string; lastInitial: string; track: string; examDate: string;
    departmentOptIn: string | null; agreedAt: string; withdrawnAt: string | null;
  } | null;
  instruments: Record<"day0" | "mid" | "exit", InstrumentState>;
  myReview: { body: string; publishedAt: string; withdrawal: { at: string; choice: string } | null } | null;
  notesCount: number;
  exitReminder: { state: string; shownAt: string } | null;
}

const MID_SURFACES = ["The catalog and desks", "Timed runs", "The Lab and PLUS games", "Miss Deck", "The Diagnostic", "Talk to Dispatch", "My library and profile"];
const EXIT_LEGS = ["Find your exam", "Study", "Timed run", "The report"];

export default function ReviewerSection() {
  const auth = useAuth();
  const [data, setData] = useState<ReviewerData | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // consent form
  const [firstName, setFirstName] = useState("");
  const [lastInitial, setLastInitial] = useState("");
  const [track, setTrack] = useState("");
  const [examDate, setExamDate] = useState("");
  const [department, setDepartment] = useState("");
  const [agree, setAgree] = useState(false);
  // day 0
  const [studyMethod, setStudyMethod] = useState("");
  const [judge, setJudge] = useState<string[]>(["", "", ""]);
  // midpoint
  const [midRows, setMidRows] = useState(MID_SURFACES.map((surface) => ({ surface, rating: 3, evidence: "" })));
  const [topFriction, setTopFriction] = useState("");
  const [bugOccurred, setBugOccurred] = useState(false);
  const [bugReport, setBugReport] = useState("");
  const [paceNotes, setPaceNotes] = useState("");
  // exit + review
  const [legs, setLegs] = useState(EXIT_LEGS.map((leg) => ({ leg, rating: 3, note: "" })));
  const [wouldPay, setWouldPay] = useState<"yes" | "no" | "">("");
  const [trustAnswer, setTrustAnswer] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  // bug note
  const [noteSurface, setNoteSurface] = useState("");
  const [noteBody, setNoteBody] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/dev/reviewer");
      const j = (await res.json()) as { reviewer?: ReviewerData | null };
      setData(j.reviewer ?? null);
    } catch { setData(null); }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async load: every setState runs after an awaited fetch, no synchronous cascading render (rule traces the call, not the await boundary)
  useEffect(() => { void load(); }, [load]);

  if (!auth.comp || !data) return null;
  const consentLive = data.consent && !data.consent.withdrawnAt;

  async function post(payload: Record<string, unknown>, okMsg: string) {
    setBusy(true); setMsg(null);
    try {
      const res = await fetch("/api/dev/reviewer", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload),
      });
      const j = (await res.json()) as { ok?: boolean; reason?: string };
      if (!j.ok) throw new Error(j.reason ?? "Something did not save.");
      setMsg(okMsg);
      await load();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Something did not save."); }
    finally { setBusy(false); }
  }

  const windowLine = (k: "day0" | "mid" | "exit", label: string) => {
    const s = data.instruments[k];
    if (s.state === "done") return `${label} — submitted ${new Date(s.submittedAt!).toLocaleDateString()}. You can update it while its window is open.`;
    if (s.state === "open") return `${label} — open now.`;
    if (s.state === "early") return `${label} — opens later in your 7 days.`;
    return `${label} — closed.`;
  };

  return (
    <section className="card" id="reviewer-desk" style={{ marginTop: 24 }}>
      <span className="status">First Seven — reviewer desk</span>
      <h3>Your reviewer week — {data.seat}</h3>
      <p>
        {data.lifecycle === "armed" && data.dayIndex !== null
          ? <>Day {Math.min(data.dayIndex + 1, 7)} of 7 · access ends {data.expiresAt ? <time dateTime={data.expiresAt}>{new Date(data.expiresAt).toLocaleString()}</time> : ""}. </>
          : <>State: {data.lifecycle}. </>}
        Your access is <b>reviewer grant — comp ($0, no charge)</b>, and it is not payment for a
        review. At the end of the week we ask — a request, never a condition — that you say what
        you found, in your own words; a negative review is worth exactly as much to us as a
        positive one. The Desk never sees your review before it posts, and a harsh review is
        never grounds for anything.
      </p>
      <p>
        Published reviews live on their own page:{" "}
        <Link href="/reviews">See published reviews</Link>.
      </p>
      {msg ? <p role="status">{msg}</p> : null}

      {!consentLive ? (
        <>
          <h4>First: the written consent (nothing prints before this is on file)</h4>
          <p>
            This is a separate consent, not a term buried in an agreement. It says: the Desk may
            quote your review in whole or in part <b>without changing its substance</b> (trimming
            for length only; the full text stays one tap away). You are attributed as{" "}
            <b>first name + last initial + credential track + exam date</b> — your department is
            named only if you opt in below, in writing. Consent is revocable at any time:
            withdrawal stops all future use at once, and for anything already published you choose
            removal or a dated withdrawal note. Every use of your words carries the line{" "}
            <i>&ldquo;Received 7 days of free access for this review.&rdquo;</i>
          </p>
          <label>First name <input type="text" enterKeyHint="next" value={firstName} onChange={(e) => setFirstName(e.target.value)} /></label>{" "}
          <label>Last initial <input type="text" enterKeyHint="next" value={lastInitial} maxLength={2} onChange={(e) => setLastInitial(e.target.value)} style={{ width: 48 }} /></label>{" "}
          <label>Credential track <input type="text" enterKeyHint="next" value={track} onChange={(e) => setTrack(e.target.value)} placeholder="ICC Fire Inspector I" /></label>{" "}
          <label>Exam date <input type="text" enterKeyHint="next" value={examDate} onChange={(e) => setExamDate(e.target.value)} placeholder="Dec 12, 2026" /></label>{" "}
          <label>Department (optional — named only with this opt-in) <input type="text" enterKeyHint="next" value={department} onChange={(e) => setDepartment(e.target.value)} /></label>
          <label style={{ display: "block", marginTop: 8 }}>
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />{" "}
            I agree to the consent terms above, in my own name.
          </label>
          <button type="button" disabled={busy || !agree} aria-busy={busy} onClick={() => void post(
            { action: "consent", agree, firstName, lastInitial, track, examDate, department },
            "Consent recorded. The instruments below are open to you.",
          )}>Record my consent</button>
        </>
      ) : (
        <>
          <p>
            Consent on file since <time dateTime={data.consent!.agreedAt}>{new Date(data.consent!.agreedAt).toLocaleDateString()}</time> — you are{" "}
            {data.consent!.firstName} {data.consent!.lastInitial}. · {data.consent!.track} · exam {data.consent!.examDate}
            {data.consent!.departmentOptIn ? ` · ${data.consent!.departmentOptIn}` : ""}.
          </p>

          <h4>{windowLine("day0", "Day 0 — intake")}</h4>
          {data.instruments.day0.state === "open" || data.instruments.day0.state === "done" ? (
            <div>
              <label>Your current study method
                <textarea value={studyMethod} onChange={(e) => setStudyMethod(e.target.value)} rows={2} style={{ width: "100%" }} /></label>
              {judge.map((v, i) => (
                <label key={i}>A thing you expect to judge hardest #{i + 1}
                  <input type="text" enterKeyHint="next" value={v} onChange={(e) => setJudge(judge.map((x, j) => (j === i ? e.target.value : x)))} style={{ width: "100%" }} /></label>
              ))}
              <button type="button" disabled={busy} aria-busy={busy} onClick={() => void post(
                { action: "instrument", kind: "day0", payload: { studyMethod, judgeHardest: judge.filter(Boolean), track: data.consent!.track, examDate: data.consent!.examDate } },
                "Intake saved — that is the baseline the rest of your week is read against.",
              )}>Save the intake</button>
            </div>
          ) : null}

          <h4>{windowLine("mid", "Day 3–4 — midpoint")}</h4>
          {data.instruments.mid.state === "open" || data.instruments.mid.state === "done" ? (
            <div>
              {midRows.map((row, i) => (
                <div key={row.surface}>
                  <label>{row.surface} — rating
                    <select value={row.rating} onChange={(e) => setMidRows(midRows.map((r, j) => (j === i ? { ...r, rating: Number(e.target.value) } : r)))}>
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select></label>{" "}
                  <label>Evidence — the screen / the question / the moment
                    <input type="text" enterKeyHint="next" value={row.evidence} onChange={(e) => setMidRows(midRows.map((r, j) => (j === i ? { ...r, evidence: e.target.value } : r)))} style={{ width: "55%" }} /></label>
                </div>
              ))}
              <label>Your top friction so far
                <textarea value={topFriction} onChange={(e) => setTopFriction(e.target.value)} rows={2} style={{ width: "100%" }} /></label>
              <label style={{ display: "block" }}>
                <input type="checkbox" checked={bugOccurred} onChange={(e) => setBugOccurred(e.target.checked)} />{" "}
                A bug or breakage occurred</label>
              {bugOccurred ? (
                <label>Bug / breakage report
                  <textarea value={bugReport} onChange={(e) => setBugReport(e.target.value)} rows={2} style={{ width: "100%" }} /></label>
              ) : null}
              <label>Pace / navigation notes
                <textarea value={paceNotes} onChange={(e) => setPaceNotes(e.target.value)} rows={2} style={{ width: "100%" }} /></label>
              <button type="button" disabled={busy} aria-busy={busy} onClick={() => void post(
                { action: "instrument", kind: "mid", payload: { surfaces: midRows.filter((r) => r.evidence.trim()), topFriction, bugOccurred, bugReport, paceNotes } },
                "Midpoint saved — friction items enter the program log as findings.",
              )}>Save the midpoint</button>
            </div>
          ) : null}

          {data.exitReminder?.state === "firing" ? (
            <div role="note" style={{ border: "1px solid currentColor", padding: "10px 12px", margin: "16px 0 4px" }}>
              <p style={{ margin: 0 }}>
                <b>A gentle nudge from the Desk.</b> Your exit instrument is open just below — if
                you have a few minutes, we would value your answers. It is a request, like
                everything in this program: leaving it for another day, or leaving it blank,
                costs you nothing — and this is the only nudge you will get about it.
              </p>
            </div>
          ) : null}

          <h4>{windowLine("exit", "Day 6–7 — exit + your review")}</h4>
          {data.instruments.exit.state === "open" || data.instruments.exit.state === "done" ? (
            <div>
              {legs.map((row, i) => (
                <div key={row.leg}>
                  <label>{row.leg} — rating
                    <select value={row.rating} onChange={(e) => setLegs(legs.map((r, j) => (j === i ? { ...r, rating: Number(e.target.value) } : r)))}>
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select></label>{" "}
                  <label>Note
                    <input type="text" enterKeyHint="next" value={row.note} onChange={(e) => setLegs(legs.map((r, j) => (j === i ? { ...r, note: e.target.value } : r)))} style={{ width: "55%" }} /></label>
                </div>
              ))}
              <p>The trust question, priced honestly against the catalog:</p>
              <label>Would you pay $59 for the packet you used?
                <select value={wouldPay} onChange={(e) => setWouldPay(e.target.value as "yes" | "no" | "")}>
                  <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
                </select></label>
              <label>Why / why not
                <textarea value={trustAnswer} onChange={(e) => setTrustAnswer(e.target.value)} rows={3} style={{ width: "100%" }} /></label>
              <button type="button" disabled={busy} aria-busy={busy} onClick={() => void post(
                { action: "instrument", kind: "exit", payload: { journey: legs, wouldPay: wouldPay === "" ? null : wouldPay === "yes", trustAnswer } },
                "Exit instrument saved. Your review is its second half, below.",
              )}>Save the exit instrument</button>
            </div>
          ) : null}

          {data.instruments.exit.submittedAt ? (
            <div style={{ marginTop: 12 }}>
              <h4>Your public review — in your own words</h4>
              <p>
                It publishes whole on the Desk&apos;s review surface the moment you submit — unedited,
                with &ldquo;Received 7 days of free access for this review&rdquo; in its furniture. Do NOT post
                it to Google or Facebook: both platforms ban reviews given for free access, honest or not.
              </p>
              {data.myReview ? (
                <p>Published <time dateTime={data.myReview.publishedAt}>{new Date(data.myReview.publishedAt).toLocaleString()}</time>. Submitting again replaces it with your newer words.</p>
              ) : null}
              <textarea aria-label="Your public review — in your own words" value={reviewBody} onChange={(e) => setReviewBody(e.target.value)} rows={5} style={{ width: "100%" }}
                placeholder={data.myReview ? data.myReview.body : "Say what you found — what worked, what broke, what you'd tell the next candidate."} />
              <button type="button" disabled={busy || !reviewBody.trim()} aria-busy={busy} onClick={() => void post(
                { action: "review", body: reviewBody }, "Published — whole, in your words, disclosure attached.",
              )}>Publish my review</button>
            </div>
          ) : null}

          <h4 style={{ marginTop: 16 }}>Bug / friction note — the standing channel</h4>
          <p>Subject: <b>REVIEWER — bug / friction note</b> · lands in the program log queue. Notes so far: {data.notesCount}.</p>
          <label>Surface / screen <input type="text" enterKeyHint="next" value={noteSurface} onChange={(e) => setNoteSurface(e.target.value)} /></label>{" "}
          <label>What happened <input type="text" enterKeyHint="go" value={noteBody} onChange={(e) => setNoteBody(e.target.value)} style={{ width: "55%" }} /></label>{" "}
          <button type="button" disabled={busy || !noteBody.trim()} aria-busy={busy} onClick={() => void post(
            { action: "note", surface: noteSurface, body: noteBody }, "Note queued in the program log.",
          )}>Send the note</button>

          <p style={{ marginTop: 16 }}>
            <button type="button" disabled={busy} aria-busy={busy} onClick={() => void post(
              { action: "withdraw", choice: "remove" }, "Consent withdrawn. Future use stops now; your published review is removed.",
            )}>Withdraw consent (remove my review)</button>{" "}
            <button type="button" disabled={busy} aria-busy={busy} onClick={() => void post(
              { action: "withdraw", choice: "note" }, "Consent withdrawn. Future use stops now; your review stays with a dated withdrawal note, as you chose.",
            )}>Withdraw consent (keep it, with a dated note)</button>
          </p>
        </>
      )}
    </section>
  );
}
