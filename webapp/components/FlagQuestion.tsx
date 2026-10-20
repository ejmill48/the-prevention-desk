"use client";

import { useState } from "react";

/**
 * "Flag this question" — the Learning Loop's user-raised accuracy channel
 * (files/Learning Loop - 2026-10-17.md, item 4), rendered on each post-run
 * review item. The flag + optional note go to POST /api/questions/flag and
 * land in the SME review queue (migration 0007). Signed-in members only —
 * a visitor who opens the control is told to sign in, and nothing is sent.
 */
export default function FlagQuestion({ questionId }: { questionId: string }) {
  const [state, setState] = useState<"idle" | "open" | "sending" | "sent" | "signin" | "error">(
    "idle",
  );
  const [note, setNote] = useState("");

  if (state === "sent") {
    return (
      <p className="flag-q">
        <span role="status">🚩 Flagged for review — thank you. A human reads every flag.</span>
      </p>
    );
  }

  async function send() {
    setState("sending");
    try {
      const res = await fetch("/api/questions/flag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, note: note.trim() }),
      });
      if (res.status === 401) {
        setState("signin");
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
      {state === "idle" || state === "signin" || state === "error" ? (
        <>
          <button type="button" className="flag-btn" onClick={() => setState("open")}>
            🚩 Flag this question
          </button>
          {state === "signin" && (
            <span role="status"> Sign in to send a flag — flags come from members so we can follow up.</span>
          )}
          {state === "error" && <span role="alert"> The flag didn&apos;t land — please try again.</span>}
        </>
      ) : (
        <>
          <label>
            What looks off? (optional){" "}
            <input
              type="text"
              value={note}
              maxLength={500}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. the citation edition looks wrong"
            />
          </label>{" "}
          <button type="button" className="flag-btn" disabled={state === "sending"} onClick={send}>
            {state === "sending" ? "Sending…" : "Send flag"}
          </button>{" "}
          <button type="button" className="flag-btn" onClick={() => setState("idle")}>
            Cancel
          </button>
        </>
      )}
    </p>
  );
}
