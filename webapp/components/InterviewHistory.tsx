"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { COACHING_CRITERIA_PROPOSED, formatBytes, formatPosition } from "@/lib/recordings";
import type { RecordingEntry } from "@/lib/types";

/**
 * Interview History — the recordings shelf inside My Career's
 * professional record (design §1, §4). Every recording lives here
 * and nowhere else; this component is the only player for them.
 *
 * The player (§4): in-portal playback streamed from the mediated
 * route — no download control, no share control, no copy-link, no
 * embed (§4.4) — with seek, playback speed (a self-review tool,
 * recorded nowhere), the transcript synced beside it as text, and
 * the listen-for checklist printed with it. Attempt comparison
 * (§4.3) pairs two of the member's own recordings of the SAME
 * question, side by side, in the member's own numbers only.
 *
 * Coaching renders as its own labeled AI block, below and
 * separate from the recording's facts (charter C4 pattern): it
 * never re-averages, rewrites, or impersonates a verdict, and it
 * exists only when criteria Eric has passed have operated
 * (D-OB-2) — until then the shelf prints the honest waiting state.
 */

function dateLabel(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function Player({ id, title }: { id: string; title: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [rate, setRate] = useState(1);
  const setSpeed = (r: number) => {
    setRate(r);
    if (audioRef.current) audioRef.current.playbackRate = r;
  };
  return (
    <div>
      <audio
        ref={audioRef}
        controls
        preload="metadata"
        src={`/api/member/recordings/${id}`}
        aria-label={title}
        style={{ width: "100%" }}
      />
      <p className="cite">
        Speed:{" "}
        {[0.75, 1, 1.25, 1.5].map((r) => (
          <button
            key={r}
            type="button"
            className="gbtn alt"
            aria-pressed={rate === r}
            onClick={() => setSpeed(r)}
            style={{ marginRight: 6 }}
          >
            {r}×
          </button>
        ))}{" "}
        Hearing yourself at a different speed is a listening technique — the setting is recorded nowhere.
      </p>
    </div>
  );
}

function CoachingBlock({ entry }: { entry: RecordingEntry }) {
  const coaching = entry.coaching;
  if (!coaching) return null;
  return (
    <div style={{ borderTop: "1px solid var(--line, #ccc)", marginTop: 12, paddingTop: 10 }}>
      <p>
        <span className="status">🤖 {coaching.label}</span>{" "}
        <span className="cite">
          Generated {dateLabel(coaching.generatedAt)} · {coaching.provider} · criteria{" "}
          {coaching.criteriaVersion}. Coaching on your words — it is commentary, never a verdict.
        </span>
      </p>
      {coaching.blocks.map((block) => (
        <div key={block.blockId}>
          <h4 style={{ marginBottom: 4 }}>{block.title}</h4>
          <ul>
            {block.notes.map((note, i) => (
              <li key={i} style={{ marginBottom: 6 }}>
                <b>{note.kind === "strength" ? "Strength:" : "Fix:"}</b> {note.text}
                {note.quote && (
                  <blockquote style={{ margin: "4px 0 4px 12px" }}>
                    “{note.quote}”
                  </blockquote>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function RecordingCard({
  entry,
  onDeleted,
  compareChecked,
  onCompareToggle,
}: {
  entry: RecordingEntry;
  onDeleted: (id: string) => void;
  compareChecked: boolean;
  onCompareToggle: (entry: RecordingEntry, checked: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const panelId = `recording-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [confirming, setConfirming] = useState(false);
  const [coachingState, setCoachingState] = useState<string | null>(null);
  const [liveEntry, setLiveEntry] = useState(entry);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const requestCoaching = async () => {
    setCoachingState("working");
    try {
      const res = await fetch(`/api/member/recordings/${entry.id}/coaching`, { method: "POST" });
      const data = (await res.json()) as { state?: string; coaching?: RecordingEntry["coaching"] };
      if (data.state === "generated" && data.coaching) {
        setLiveEntry({ ...liveEntry, coaching: data.coaching });
        setCoachingState("generated");
      } else if (data.state === "awaiting_criteria") {
        setCoachingState("awaiting");
      } else if (data.state === "no_transcript") {
        setCoachingState("no_transcript");
      } else {
        setCoachingState("unavailable");
      }
    } catch {
      setCoachingState("unavailable");
    }
  };

  const doDelete = async () => {
    // CX3b B5: thrown delete notices; double-submit guarded.
    setDeleting(true); setNotice(null);
    try {
      const res = await fetch(`/api/member/recordings?id=${encodeURIComponent(entry.id)}`, {
        method: "DELETE",
      });
      if (res.ok) onDeleted(entry.id);
      else { setNotice("That delete didn't land — try again."); setDeleting(false); }
    } catch {
      setNotice("That delete didn't land — try again.");
      setDeleting(false);
    }
  };

  return (
    <article className="card" style={{ marginBottom: 14 }}>
      <p style={{ marginBottom: 4 }}>
        <span className="status">{dateLabel(entry.createdAt)}</span>{" "}
        <span className="cite">
          {entry.durationSec != null ? `${formatPosition(entry.durationSec)} (as reported)` : "length unreported"} ·{" "}
          {formatBytes(entry.sizeBytes)} ·{" "}
          {entry.transcriptState === "corrected"
            ? "transcript corrected"
            : entry.transcriptState === "declined"
              ? "playback-only — no transcript"
              : "transcript pending"}
        </span>
      </p>
      <h3 style={{ marginTop: 0 }}>{entry.questionPrompt}</h3>
      <p>
        <button type="button" className="gbtn alt" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={open ? panelId : undefined}>
          {open ? "Close" : "Open this recording"}
        </button>{" "}
        <label className="cite">
          <input
            type="checkbox"
            checked={compareChecked}
            onChange={(e) => onCompareToggle(entry, e.target.checked)}
          />{" "}
          Compare
        </label>
      </p>
      {open && (
        <div id={panelId}>
          <Player id={entry.id} title={`Your answer — ${entry.questionPrompt ?? "practice question"}`} />
          <div style={{ marginTop: 10 }}>
            <h4 style={{ marginBottom: 4 }}>Listen for</h4>
            <ul>
              {COACHING_CRITERIA_PROPOSED.listenFor.map((item) => (
                <li key={item.slice(0, 24)}>{item}</li>
              ))}
            </ul>
          </div>
          {liveEntry.transcriptText && (
            <div style={{ marginTop: 10 }}>
              <h4 style={{ marginBottom: 4 }}>Your transcript (as you corrected it)</h4>
              <p style={{ whiteSpace: "pre-wrap" }}>{liveEntry.transcriptText}</p>
            </div>
          )}
          <CoachingBlock entry={liveEntry} />
          {!liveEntry.coaching && liveEntry.transcriptState === "corrected" && (
            <p style={{ marginTop: 10 }}>
              <button
                type="button"
                className="gbtn"
                onClick={requestCoaching}
                disabled={coachingState === "working"}
               aria-busy={coachingState === "working"}>
                {coachingState === "working" ? "Reading your words…" : "Request coaching on this answer"}
              </button><span role="status" className="sr-only">{coachingState === "working" ? "Reading your words…" : ""}</span>
            </p>
          )}
          <p className="cite" role="status" style={coachingState && coachingState !== "working" ? undefined : { margin: 0 }}>
            {coachingState === "generated"
              ? "Coaching generated — it stands below, on your words."
              : coachingState === "awaiting"
                ? "Coaching arrives when the Desk's coaching criteria are passed — your recording and transcript are saved and waiting. Nothing is scored in the meantime."
                : coachingState === "no_transcript"
                  ? "This recording has no corrected transcript, so there is nothing for coaching to read — coaching works on your words, never your voice."
                  : coachingState === "unavailable"
                    ? "Coaching isn't available right now — your recording and transcript are saved."
                    : ""}
          </p>
          <p role="alert" style={notice ? undefined : { margin: 0 }}>{notice ?? ""}</p>
          <p style={{ marginTop: 12 }}>
            {confirming ? (
              <>
                <span>
                  Delete this recording? The audio, its transcript, and its coaching are removed
                  together.{" "}
                </span>
                <button type="button" className="gbtn" onClick={doDelete} disabled={deleting} aria-busy={deleting}>
                  {deleting ? "Deleting…" : "Delete it"}
                </button><span role="status" className="sr-only">{deleting ? "Deleting…" : ""}</span>{" "}
                <button type="button" className="gbtn alt" onClick={() => setConfirming(false)} disabled={deleting} aria-busy={deleting}>
                  Keep it
                </button>
              </>
            ) : (
              <button type="button" className="gbtn alt" onClick={() => setConfirming(true)}>
                Delete this recording
              </button>
            )}
          </p>
        </div>
      )}
    </article>
  );
}

export default function InterviewHistory() {
  // CX3b B1+B4: loading / signed-out-hidden / load-error / ready
  // are four named faces — none blank, none wearing another.
  const [state, setState] = useState<"loading" | "hidden" | "ready" | "error">("loading");
  const [deleteNotice, setDeleteNotice] = useState<string | null>(null);
  const [recordings, setRecordings] = useState<RecordingEntry[]>([]);
  const [compare, setCompare] = useState<RecordingEntry[]>([]);
  const [compareNote, setCompareNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/member/recordings");
      if (res.status === 401) {
        setState("hidden");
        return;
      }
      if (!res.ok) { setState("error"); return; }
      const data = (await res.json()) as { recordings?: RecordingEntry[] };
      setRecordings(data.recordings ?? []);
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async load: every setState runs after an awaited fetch, no synchronous cascading render (rule traces the call, not the await boundary)
    void load();
  }, [load]);

  if (state !== "ready") {
    return (
      <div style={{ marginTop: 22 }}>
        <h3>🎙️ Interview History — your recorded practice answers</h3>
        <p role="status" style={state === "loading" ? undefined : { margin: 0 }}>{state === "loading" ? "Loading your recordings…" : ""}</p>
        <p role="alert" style={state === "error" ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{state === "error" ? "Your recordings couldn't be loaded just now — that doesn't mean you have none." : ""}</p>
        {state === "hidden" && <p>Sign in to see your recorded practice answers — they live in your portal only.</p>}
        {state === "error" && (<p style={{ marginTop: 8 }}><button type="button" className="gbtn alt" onClick={() => { setState("loading"); void load(); }}>Try loading your recordings again</button></p>)}
      </div>
    );
  }

  const toggleCompare = (entry: RecordingEntry, checked: boolean) => {
    setCompareNote(null);
    if (!checked) {
      setCompare(compare.filter((c) => c.id !== entry.id));
      return;
    }
    if (compare.length >= 2) {
      setCompareNote("Comparison holds two attempts — uncheck one first.");
      return;
    }
    if (compare.length === 1 && compare[0].questionId !== entry.questionId) {
      setCompareNote("Comparison pairs two attempts of the same question — these two differ.");
      return;
    }
    setCompare([...compare, entry]);
  };

  return (
    <div style={{ marginTop: 22 }}>
      <h3>🎙️ Interview History — your recorded practice answers</h3>
      <p>
        Every recorded answer lives here, in your portal only: no downloads, no share links, no
        public profile. Nobody at the Desk listens to your recordings; coaching, when it runs,
        reads the transcript you corrected — the words, never the voice.
      </p>
      {/* CX3b successor rows2/11: single persistent success/empty
          region filled once on delete-last; empty face below is plain,
          never a populated status mount. */}
      <p role="status" style={deleteNotice ? undefined : { margin: 0 }}>{deleteNotice ? (recordings.length === 0 ? `${deleteNotice} No recordings yet.` : deleteNotice) : ""}</p>
      {recordings.length === 0 ? (
        <p>
          No recordings yet.{" "}
          <Link href="/profile/success/interviews">Record your first answer</Link> in the
          Interviews room — you will hear yourself before anything is saved.
        </p>
      ) : (
        <>
          <p role="alert" style={compareNote ? undefined : { margin: 0 }}>{compareNote ?? ""}</p>
          {compare.length === 2 && (
            <article className="card" style={{ marginBottom: 14 }}>
              <span className="status">Attempt comparison</span>
              <h3>{compare[0].questionPrompt}</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                {[...compare]
                  .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
                  .map((entry, i) => (
                    <div key={entry.id}>
                      <h4>
                        Attempt {i + 1} — {dateLabel(entry.createdAt)}
                      </h4>
                      <Player id={entry.id} title={`Attempt ${i + 1}`} />
                      {entry.transcriptText ? (
                        <p style={{ whiteSpace: "pre-wrap" }}>{entry.transcriptText}</p>
                      ) : (
                        <p className="cite">Playback-only — no transcript.</p>
                      )}
                      <CoachingBlock entry={entry} />
                    </div>
                  ))}
              </div>
              <p className="cite">
                The trend is in your own numbers only — the rubric reasons each attempt earned.
                No voice measures, no comparison to anyone else; your history is private.
              </p>
              <p>
                <button type="button" className="gbtn alt" onClick={() => setCompare([])}>
                  Clear comparison
                </button>
              </p>
            </article>
          )}
          {[...recordings]
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map((entry) => (
              <RecordingCard
                key={entry.id}
                entry={entry}
                onDeleted={(id) => {
                  setRecordings(recordings.filter((r) => r.id !== id));
                  setCompare(compare.filter((c) => c.id !== id));
                  setDeleteNotice("Recording deleted.");
                }}
                compareChecked={compare.some((c) => c.id === entry.id)}
                onCompareToggle={toggleCompare}
              />
            ))}
        </>
      )}
    </div>
  );
}
