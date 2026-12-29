"use client";

import { useState } from "react";
import {
  MISS_CAUSES,
  MISS_JOURNAL_CAPS,
  MISS_JOURNAL_CAP_LINE,
  MISS_JOURNAL_WARNING_FULL,
  MISS_PAIR_CAUSE_ID,
  type MissCauseId,
  type MissJournalEntry,
} from "@/lib/miss-journal";
import type { CertSlug, GradeMode } from "@/lib/types";

/**
 * The miss journal's five-field entry form (Hour 111) — used by
 * the review-row control (item pre-attached from the row's
 * question) and by the journal face's add-under-cap (item typed
 * as a topic line). The five fields are the card's five fields:
 * what I missed · what I thought · where it went sideways (one
 * cause from the ruled list) · the mixed-up pair (shown only
 * for the pair cause) · one thing I'll do differently.
 *
 * THE PRACTICE-ONLY FENCE RIDES THE SHAPE: there is no field
 * that can carry a question's stem — an attached item travels by
 * its id only, an unattached one by a short topic line. The
 * fuller real-exam-content warning stands at the head of the
 * member's FIRST-EVER entry form (firstEver).
 *
 * The cap is honest here too: a 409 from the create route
 * renders the cap line in place of the form — never a silent
 * failure, and nothing was written.
 */
export default function MissJournalEntryForm({
  sessionId,
  cert,
  mode,
  questionId,
  firstEver = false,
  onCreated,
  onCancel,
}: {
  sessionId: string;
  cert: CertSlug;
  mode: GradeMode;
  /** Attached from a review row: the item is this question (id
   *  only). Absent → the member names the miss as a topic line. */
  questionId?: string;
  firstEver?: boolean;
  onCreated: (entry: MissJournalEntry) => void;
  onCancel?: () => void;
}) {
  const [topic, setTopic] = useState("");
  const [thought, setThought] = useState("");
  const [causeId, setCauseId] = useState<MissCauseId | "">("");
  const [pairA, setPairA] = useState("");
  const [pairB, setPairB] = useState("");
  const [fix, setFix] = useState("");
  const [state, setState] = useState<
    "idle" | "sending" | "signin" | "unavailable" | "capped" | "error"
  >("idle");

  const isPairCause = causeId !== "" && causeId === MISS_PAIR_CAUSE_ID;
  const canSubmit =
    state !== "sending" &&
    thought.trim() !== "" &&
    fix.trim() !== "" &&
    causeId !== "" &&
    (questionId !== undefined || topic.trim() !== "") &&
    (!isPairCause || (pairA.trim() !== "" && pairB.trim() !== ""));

  async function send() {
    if (causeId === "") return;
    setState("sending");
    try {
      const res = await fetch("/api/miss-journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          cert,
          mode,
          itemRef: questionId
            ? { kind: "question", questionId }
            : { kind: "topic", text: topic.trim() },
          thought: thought.trim(),
          causeId,
          ...(isPairCause ? { pairA: pairA.trim(), pairB: pairB.trim() } : {}),
          fix: fix.trim(),
        }),
      });
      if (res.status === 401) {
        setState("signin");
        return;
      }
      if (res.status === 409) {
        setState("capped");
        return;
      }
      if (res.status === 503) {
        setState("unavailable");
        return;
      }
      if (!res.ok) throw new Error(`journal create failed (${res.status})`);
      const data = (await res.json()) as { entry: MissJournalEntry };
      onCreated(data.entry);
    } catch {
      setState("error");
    }
  }

  if (state === "capped") {
    return (
      <p className="flag-q" role="status">
        {MISS_JOURNAL_CAP_LINE}
      </p>
    );
  }
  if (state === "unavailable") {
    return (
      <p className="flag-q" role="status">
        The journal isn&rsquo;t open yet — this entry wasn&rsquo;t recorded.
      </p>
    );
  }

  return (
    <div className="mj-form">
      {firstEver && (
        <p className="tutor-note" role="note">
          {MISS_JOURNAL_WARNING_FULL}
        </p>
      )}
      {questionId === undefined && (
        <div className="field">
          <label>
            What I missed — a topic, in a few words{" "}
            <input
              type="text"
              enterKeyHint="next" value={topic}
              maxLength={MISS_JOURNAL_CAPS.topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Sprinkler spacing rules"
            />
          </label>
        </div>
      )}
      <div className="field">
        <label>
          What I thought — my answer and why, in my own words{" "}
          <textarea
            value={thought}
            maxLength={MISS_JOURNAL_CAPS.thought}
            rows={2}
            placeholder="e.g. I picked the Awareness answer because the placard caught my eye first, and I never slowed down to read the whole question"
            onChange={(e) => setThought(e.target.value)}
          />
        </label>
      </div>
      <div className="field">
        <span id="mj-cause-label">Where it went sideways</span>
        <span role="group" aria-labelledby="mj-cause-label" style={{ display: "block", marginTop: 6 }}>
          {MISS_CAUSES.map((c) => (
            <button
              key={c.id}
              type="button"
              className="flag-btn"
              aria-pressed={causeId === c.id}
              onClick={() => setCauseId(c.id)}
            >
              {causeId === c.id ? "✓ " : ""}
              {c.label}
            </button>
          ))}
        </span>
      </div>
      {isPairCause && (
        <div className="field">
          <label>
            The two things I mixed up{" "}
            <input
              type="text"
              aria-label="First thing"
              enterKeyHint="next" value={pairA}
              maxLength={MISS_JOURNAL_CAPS.pair}
              onChange={(e) => setPairA(e.target.value)}
              placeholder="First thing"
            />{" "}
            <input
              type="text"
              aria-label="Second thing"
              enterKeyHint="next" value={pairB}
              maxLength={MISS_JOURNAL_CAPS.pair}
              onChange={(e) => setPairB(e.target.value)}
              placeholder="Second thing"
            />
          </label>
        </div>
      )}
      <div className="field">
        <label>
          One thing I&rsquo;ll do differently{" "}
          <input
            type="text"
            enterKeyHint="go" value={fix}
            maxLength={MISS_JOURNAL_CAPS.fix}
            onChange={(e) => setFix(e.target.value)}
          />
        </label>
      </div>
      <p>
        <button type="button" className="flag-btn" disabled={!canSubmit} onClick={send} aria-busy={state === "sending"}>
          {state === "sending" ? "Saving…" : "Save the entry"}
        </button><span role="status" className="sr-only">{state === "sending" ? "Saving…" : ""}</span>{" "}
        {onCancel && (
          <button type="button" className="flag-btn" onClick={onCancel}>
            Cancel
          </button>
        )}
        {state === "signin" && (
          <span role="status"> Sign in to journal a miss — the journal lives in your account.</span>
        )}
        <span role="alert">{state === "error" ? " That entry didn’t save — please try again." : ""}</span>
      </p>
    </div>
  );
}
