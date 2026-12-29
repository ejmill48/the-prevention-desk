"use client";

import { useState } from "react";
import { CORRECTION_CATEGORIES, type CorrectionCategoryId } from "@/lib/corrections";

/**
 * "Flag this question" — the member item-report route (Hour 87
 * D1–D3, ruled Nov 3, 2026), rendered on each POST-SET REVIEW
 * item in QuizEngine — the review screen only: no flag control
 * exists inside any timed set, because this component renders
 * only in the review list (D3).
 *
 * THE FLAG FILES THE CORRECTIONS INTAKE (the same queue the
 * public "Report a Content Error" face feeds — QA's ONE
 * verification queue): POST /api/corrections/report, channel
 * "member-flag". The item is pre-pinned from context (the
 * review item's question id — the member never types it); the
 * member picks one of D4's six categories and may name the
 * source they believe contradicts the item. Identity is the
 * member key, inside triage only (seat build decision 1).
 *
 * HISTORY: this control began as the Learning Loop's flag into
 * the SME queue (migration 0007; POST /api/questions/flag).
 * Hour 87 superseded the routing — one queue, with the intake's
 * fail-safe (folding · throttle · recorded dispositions · the
 * D6 close-the-loop note) — so the control posts to the intake
 * now. The 0007 endpoint and its rows stand untouched for the
 * record they already hold; nothing new lands there.
 *
 * Signed-in members only (the standing flag contract): a
 * visitor who opens the control is told to sign in, and nothing
 * is sent. The confirmation promises a CHECK, never a fix.
 */
export default function FlagQuestion({ questionId }: { questionId: string }) {
  const [state, setState] = useState<
    "idle" | "open" | "sending" | "sent" | "signin" | "unavailable" | "error"
  >("idle");
  const [category, setCategory] = useState<CorrectionCategoryId | "">("");
  const [sourceRef, setSourceRef] = useState("");
  const [note, setNote] = useState("");

  if (state === "sent") {
    return (
      <p className="flag-q">
        <span role="status">
          🚩 Flagged — it joins the corrections queue. A reviewer checks it against the
          source, the outcome publishes in the Corrections Register, and a short note
          comes back to you.
        </span>
      </p>
    );
  }

  async function send() {
    setState("sending");
    try {
      const res = await fetch("/api/corrections/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "member-flag",
          questionId,
          category,
          sourceRef: sourceRef.trim(),
          note: note.trim(),
        }),
      });
      if (res.status === 401) {
        setState("signin");
        return;
      }
      if (res.status === 503) {
        setState("unavailable");
        return;
      }
      if (!res.ok) throw new Error(`flag failed (${res.status})`);
      setState("sent");
    } catch {
      setState("error");
    }
  }

  return (
    <p className="flag-q">
      {state === "idle" || state === "signin" || state === "unavailable" || state === "error" ? (
        <>
          <button type="button" className="flag-btn" onClick={() => setState("open")}>
            🚩 Flag this question
          </button>
          {state === "signin" && (
            <span role="status"> Sign in to send a flag — flags come from members so we can follow up.</span>
          )}
          {state === "unavailable" && (
            <span role="status"> The flag desk isn&rsquo;t open yet — nothing was recorded.</span>
          )}
          <span role="alert">{state === "error" ? " The flag didn’t land — please try again." : ""}</span>
        </>
      ) : (
        <>
          <span role="group" aria-label="What kind of error?">
            {CORRECTION_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className="flag-btn"
                aria-pressed={category === c.id}
                onClick={() => setCategory(c.id)}
              >
                {category === c.id ? "✓ " : ""}
                {c.label}
              </button>
            ))}
          </span>{" "}
          <label>
            A source you believe contradicts it? (optional){" "}
            <input
              type="text"
              enterKeyHint="next" value={sourceRef}
              maxLength={600}
              onChange={(e) => setSourceRef(e.target.value)}
              placeholder="e.g. NFPA 1010 (2024) §6.3"
            />
          </label>{" "}
          <label>
            Note (optional){" "}
            <input
              type="text"
              enterKeyHint="go" value={note}
              maxLength={1000}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>{" "}
          <button
            type="button"
            className="flag-btn"
            disabled={state === "sending" || category === ""}
            onClick={send}
           aria-busy={state === "sending"}>
            {state === "sending" ? "Sending…" : "Send flag"}
          </button><span role="status" className="sr-only">{state === "sending" ? "Sending…" : ""}</span>{" "}
          <button type="button" className="flag-btn" onClick={() => setState("idle")}>
            Cancel
          </button>
        </>
      )}
    </p>
  );
}
