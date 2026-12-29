"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import type { InterviewAnswer, InterviewScoreResult } from "@/lib/gethired";
import type { GhInterviewSession, InterviewQuestion, InterviewReadout, PanelMember } from "@/lib/gethired-interview";

/**
 * The scored panel interview (Wave 2b, §3.6) — PRACTICE.
 * One question per screen, the STAR builder, structured anchors from
 * this run's own record, save & resume inside the 14-day window, and
 * the instant readout at submit. Printed on the surface, because it
 * is the law of the room: answers are scored on completeness and the
 * anchors you choose — never on style, prose, personality, or
 * confidence. No timer is displayed or enforced.
 */
type Draft = InterviewAnswer;
const emptyDraft = (questionId: string): Draft => ({ questionId, situation: "", task: "", action: "", result: "", role: "", setting: "", timeframe: "", certClaim: undefined });
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

interface SessionPayload { session: (GhInterviewSession & { id: string; savedAnswers: Draft[]; position: number; closingChoiceId: string | null; commentary: unknown }) | null; runFacts?: { certNames: string[]; dates: string[]; department: string | null; position: string | null }; result?: InterviewScoreResult | null; readout?: InterviewReadout | null; notTaken?: boolean; outcomeText?: string }

export default function InterviewClient({ runId }: { runId: string }) {
  const { user, ready } = useAuth();
  const [data, setData] = useState<SessionPayload | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [pos, setPos] = useState(0);
  const [closingChoiceId, setClosingChoiceId] = useState<string | null>(null);
  const [assembled, setAssembled] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [readout, setReadout] = useState<InterviewReadout | null>(null);
  const [result, setResult] = useState<InterviewScoreResult | null>(null);
  const [commentary, setCommentary] = useState<{ label: string; text: string; provider: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const session = data?.session ?? null;
  const six: InterviewQuestion[] = useMemo(() => {
    if (!session) return [];
    const closing = session.closingOptions.find((q) => q.id === closingChoiceId) ?? session.closingOptions[0];
    return closing ? [...session.questions, closing] : session.questions;
  }, [session, closingChoiceId]);

  useEffect(() => {
    if (!user || !runId) return;
    let cancelled = false;
    void (async () => {
      let res = await fetch(`/api/gethired/interview?runId=${encodeURIComponent(runId)}`);
      let payload = (await res.json()) as SessionPayload;
      if (!payload.session && res.ok) {
        res = await fetch(`/api/gethired/interview`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ runId }) });
        payload = (await res.json()) as SessionPayload;
        if (!res.ok) setMsg((payload as unknown as { error?: string }).error ?? "The interview could not be opened.");
      }
      if (cancelled) return;
      setData(payload);
      if (payload.session) {
        const map: Record<string, Draft> = {};
        for (const a of payload.session.savedAnswers ?? []) map[a.questionId] = { ...emptyDraft(a.questionId), ...a };
        setDrafts(map);
        setPos(payload.session.position ?? 0);
        setClosingChoiceId(payload.session.closingChoiceId ?? null);
      }
      if (payload.readout) { setReadout(payload.readout); setResult(payload.result ?? null); const c = (payload.session as unknown as { commentary?: unknown })?.commentary; if (c && typeof c === "object") setCommentary(c as { label: string; text: string; provider: string }); }
    })();
    return () => { cancelled = true; };
  }, [user, runId]);

  if (!ready) return <section><h1>🎤 Panel Interview — Practice</h1><p role="status" className="lede">Stand by — loading your account…</p></section>;
  if (!user) return (<section><div className="form-card"><h1>🎤 Panel Interview — Practice</h1><p className="lede">The scored interview opens inside a Band 4 Get Hired run. Sign in to continue your run.</p><p style={{ marginTop: 18 }}><Link className="btn" href="/login">Log in</Link></p></div></section>);

  if (data?.notTaken) {
    return (<section><div className="form-card"><h1>Band 4 — interview not taken</h1><p>{data.outcomeText}</p><p><b>Your hiring band is unchanged.</b> A future run (a new loop) can earn the interview door again.</p><p style={{ marginTop: 18 }}><Link className="btn alt" href="/profile/get-hired">Back to Get Hired</Link></p></div></section>);
  }
  if (!data || !session) return <section><h1>🎤 Panel Interview — Practice</h1><p role="status" className="lede">{msg ?? "Loading your panel…"}</p></section>;

  /* ---------------- readout (the reveal — instant, §3.5) ---------------- */
  if (readout && result) {
    return (
      <section>
        <h1>🎤 Interview readout — Practice</h1>
        <p className="lede">Outcome: <b>{readout.outcomeLabel}</b> — never “failed.” {readout.hiringBandNote}</p>
        {readout.capped && readout.capReason && <div className="card"><p>{readout.capReason}</p></div>}
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Per-question reasons</h3>
          {readout.perQuestion.map((pq, i) => (
            <div key={pq.questionId} style={{ marginTop: 10 }}><b>Question {i + 1}</b>
              <ul>{pq.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
              <p><i>{pq.drill}</i></p>
            </div>
          ))}
          <p style={{ marginTop: 14 }}><b>Growth item:</b> {readout.growthItem}</p>
          <p><i>{readout.callback}</i></p>
        </div>
        {commentary && (
          <div className="card" style={{ marginTop: 16 }}>
            <h3>Panel notes</h3>
            <p style={{ fontSize: ".9rem" }}>{commentary.label}</p>
            <p>{commentary.text}</p>
          </div>
        )}
        {readout.outcome === "advance" && <p style={{ marginTop: 18 }}><Link className="btn" href={`/profile/get-hired/${runId}/offer`}>Read your practice offer →</Link></p>}
      </section>
    );
  }

  const isClosingSlot = pos === 5;
  const needsClosingChoice = isClosingSlot && !closingChoiceId;
  const current = six[pos];
  const draft = current ? drafts[current.id] ?? emptyDraft(current.id) : emptyDraft("");
  const setDraft = (patch: Partial<Draft>) => { if (current) setDrafts({ ...drafts, [current.id]: { ...draft, ...patch } }); };
  const allAnswers = six.map((q) => drafts[q.id] ?? emptyDraft(q.id));

  const save = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/gethired/interview`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ runId, answers: allAnswers, position: pos, closingChoiceId }) });
      setMsg(res.ok ? "Saved. Leaving is safe — resume any time inside the window." : "That save did not land — try again.");
    } finally { setBusy(false); }
  };
  const submit = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/gethired/interview/submit`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ runId, answers: allAnswers, closingChoiceId }) });
      const payload = (await res.json()) as { readout?: InterviewReadout; result?: InterviewScoreResult; commentary?: { label: string; text: string; provider: string } | null; notTaken?: boolean; outcomeText?: string; error?: string };
      if (payload.notTaken) { setData({ session: null, notTaken: true, outcomeText: payload.outcomeText }); return; }
      if (!res.ok || !payload.readout || !payload.result) { setMsg(payload.error ?? "The submit did not land — try again."); return; }
      setReadout(payload.readout); setResult(payload.result); setCommentary(payload.commentary ?? null);
    } finally { setBusy(false); }
  };

  return (
    <section>
      <h1>🎤 Panel Interview — Practice</h1>
      <p className="lede">A fictional panel, a published rubric, and your own record. Scored on completeness and the anchors you choose — <b>never on style</b>, prose, personality, or confidence. No timer. Window closes <time dateTime={session.expiresAt}>{new Date(session.expiresAt).toLocaleDateString()}</time>.</p>

      <div className="cards" style={{ marginTop: 16 }}>
        {session.panel.map((m: PanelMember) => (
          <article className="card" key={m.id}><span className="status">{m.role}</span><h3>{m.name}</h3><p>{m.background}</p><p><i>{m.probeStyle}</i></p></article>
        ))}
      </div>

      <p style={{ marginTop: 20 }}><b>Question {pos + 1} of 6</b>{current ? <> · {current.family}</> : null}</p>

      {needsClosingChoice ? (
        <div className="form-card">
          <h3>The closing question — your choice</h3>
          <p>The panel offers two closing variants. Choose the one you want to answer; the choice itself is not scored.</p>
          {session.closingOptions.map((q) => (
            <p key={q.id} style={{ marginTop: 12 }}><button type="button" className="btn alt" onClick={() => setClosingChoiceId(q.id)}>{q.prompt}</button></p>
          ))}
        </div>
      ) : current ? (
        <div className="form-card">
          <h3>{current.prompt}</h3>
          <p><i>Panel follow-up: {current.probe}</i></p>
          {!assembled ? (
            <>
              {(["situation", "task", "action", "result"] as const).map((box) => (
                <label key={box} style={{ display: "block", marginTop: 14 }}>
                  <b style={{ textTransform: "capitalize" }}>{box}</b> <span style={{ fontSize: ".85rem" }}>(guide: 40–120 words · {words(draft[box])} now)</span>
                  <textarea value={draft[box]} onChange={(e) => setDraft({ [box]: e.target.value })} rows={4} style={{ width: "100%", marginTop: 6 }} />
                </label>
              ))}
              <div style={{ marginTop: 16 }}>
                <b>Anchors — the run record the panel checks against</b>
                <label style={{ display: "block", marginTop: 8 }}>Role <input type="text" enterKeyHint="next" value={draft.role} onChange={(e) => setDraft({ role: e.target.value })} placeholder="e.g. Crew member" /></label>
                <label style={{ display: "block", marginTop: 8 }}>Setting <input type="text" enterKeyHint="next" value={draft.setting} onChange={(e) => setDraft({ setting: e.target.value })} placeholder="e.g. Structure fire" /></label>
                <label style={{ display: "block", marginTop: 8 }}>Timeframe <input type="text" enterKeyHint="next" value={draft.timeframe} onChange={(e) => setDraft({ timeframe: e.target.value })} placeholder="e.g. 2025" /></label>
                {(data.runFacts?.certNames ?? []).map((cert) => (
                  <label key={cert} style={{ display: "block", marginTop: 8 }}>
                    <input type="checkbox" checked={draft.certClaim === cert} onChange={(e) => setDraft({ certClaim: e.target.checked ? cert : undefined })} /> This answer claims the certification “{cert}” (held in this run&apos;s record)
                  </label>
                ))}
                {data.runFacts?.department && <p style={{ fontSize: ".9rem", marginTop: 8 }}>Department applied to in this run: {data.runFacts.department} — answers that name it are checked against it.</p>}
                {(data.runFacts?.dates ?? []).length > 0 && <p style={{ fontSize: ".9rem" }}>Dates in this run&apos;s record: {data.runFacts?.dates.join(", ")}.</p>}
              </div>
              <p style={{ marginTop: 16 }}><button type="button" className="btn" onClick={() => setAssembled(true)}>Assemble my answer →</button></p>
            </>
          ) : (
            <>
              <h4>The answer the panel hears</h4>
              <p><b>Situation:</b> {draft.situation}</p><p><b>Task:</b> {draft.task}</p><p><b>Action:</b> {draft.action}</p><p><b>Result:</b> {draft.result}</p>
              <p style={{ fontSize: ".9rem" }}>Anchors: role “{draft.role || "—"}” · setting “{draft.setting || "—"}” · timeframe “{draft.timeframe || "—"}”{draft.certClaim ? <> · cert claim “{draft.certClaim}”</> : null}</p>
              <p><button type="button" className="btn alt" onClick={() => setAssembled(false)}>← Return and edit</button></p>
            </>
          )}
        </div>
      ) : null}

      {msg && <p style={{ marginTop: 12 }}>{msg}</p>}
      <p style={{ marginTop: 18, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" className="btn alt" disabled={pos === 0 || busy} aria-busy={busy} onClick={() => { setAssembled(false); setPos(pos - 1); }}>← Back</button>
        <button type="button" className="btn alt" disabled={busy} aria-busy={busy} onClick={save}>Save & resume later</button>
        {pos < 5 ? <button type="button" className="btn" disabled={busy} aria-busy={busy} onClick={() => { setAssembled(false); setPos(pos + 1); }}>Next question →</button>
          : <button type="button" className="btn" disabled={busy || needsClosingChoice} aria-busy={busy} onClick={submit}>Submit the interview</button>}
      </p>
      <p style={{ fontSize: ".9rem" }}>Leaving is safe: your saved answers wait here inside the 14-day window.</p>
    </section>
  );
}
