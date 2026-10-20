"use client";

import { useState } from "react";
import type { CertSlug } from "@/lib/types";

/**
 * The re-evaluation coaching card (spec §2.5): after a graded run, PLUS
 * members (any cert) and packet owners (owned certs) can ask the Desk to
 * re-read their Desk Check and name the next drill. The verdict quoted is
 * the server's computed Desk Check — pace, never a prediction. Members
 * outside the eligible tiers get the honest tier line, not a dead button.
 */
type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "shown"; text: string; verdict: string | null }
  | { kind: "note"; text: string };

export default function TutorCoach({ cert }: { cert: CertSlug }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function ask() {
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/tutor/reeval", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cert }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        verdict?: string;
        error?: string;
      };
      if (res.status === 200 && data.reply) {
        setState({ kind: "shown", text: data.reply, verdict: data.verdict ?? null });
      } else if (res.status === 401) {
        setState({
          kind: "note",
          text: "Sign in and the Desk's tutor will re-read your Desk Check after every run.",
        });
      } else if (res.status === 403) {
        setState({
          kind: "note",
          text: "Re-evaluation coaching rides with the packet for this desk — and with PLUS on every desk. Your Desk Check above is computed from this run either way.",
        });
      } else {
        setState({
          kind: "note",
          text: data.error ?? "The tutor is unavailable right now — your Desk Check above is current.",
        });
      }
    } catch {
      setState({
        kind: "note",
        text: "The tutor is unavailable right now — your Desk Check above is current.",
      });
    }
  }

  return (
    <div className="tutor-coach">
      <p className="tutor-tag">🎓 Ask the Desk — re-evaluation</p>
      {state.kind === "shown" ? (
        <>
          {state.verdict && (
            <p>
              Desk Check: <b>{state.verdict}</b>
            </p>
          )}
          {state.text.split("\n\n").map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </>
      ) : state.kind === "note" ? (
        <p>{state.text}</p>
      ) : (
        <>
          <p>
            Want the tutor to re-read your Desk Check with this run in it and name the next drill?
            It counts as one tutor message for the day.
          </p>
          <button
            type="button"
            className="gbtn alt tutor-btn"
            onClick={() => void ask()}
            disabled={state.kind === "loading"}
          >
            {state.kind === "loading" ? "Reading your record…" : "🎓 Re-evaluate my Desk Check"}
          </button>
        </>
      )}
    </div>
  );
}
