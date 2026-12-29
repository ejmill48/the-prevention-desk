"use client";

import { useState } from "react";
import { SourceChips } from "@/components/AskTheDesk";
import type { AnswerSource } from "@/lib/tutor/scope-line";
import type { CertSlug } from "@/lib/types";

/**
 * The re-evaluation coaching card (spec §2.5): after a graded run, PLUS
 * members (any cert) and packet owners (owned certs) can ask the Desk to
 * re-read their Tool Roll and name the next drill. The verdict quoted is
 * the server's computed Tool Roll — pace, never a prediction. Members
 * outside the eligible tiers get the honest tier line, not a dead button.
 */
type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | {
      kind: "shown";
      text: string;
      verdict: string | null;
      scopeLine?: string;
      sources?: AnswerSource[];
    }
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
        scopeLine?: string;
        sources?: AnswerSource[];
      };
      if (res.status === 200 && data.reply) {
        setState({
          kind: "shown",
          text: data.reply,
          verdict: data.verdict ?? null,
          scopeLine: data.scopeLine,
          sources: data.sources,
        });
      } else if (res.status === 401) {
        // FI Wave A extension (Oct 30, 2026): conformed to the settled state —
        // the tutor is dark until the Launch Sitting and sign-in does not
        // switch it on, so the re-read promise stands in future tense.
        setState({
          kind: "note",
          text: "Talk to Dispatch is not open yet. When it opens, sign in and the Desk's tutor will re-read your Tool Roll after every run.",
        });
      } else if (res.status === 403) {
        setState({
          kind: "note",
          text: "Re-evaluation coaching rides with the packet for this desk — and with PLUS on every desk. Your Tool Roll above is computed from this run either way.",
        });
      } else {
        setState({
          kind: "note",
          text: data.error ?? "The tutor is unavailable right now — your Tool Roll above is current.",
        });
      }
    } catch {
      setState({
        kind: "note",
        text: "The tutor is unavailable right now — your Tool Roll above is current.",
      });
    }
  }

  return (
    <div className="tutor-coach">
      <p className="tutor-tag">🎓 Talk to Dispatch — re-evaluation</p>
      {state.kind === "shown" ? (
        <>
          {state.verdict && (
            <p>
              Tool Roll: <b>{state.verdict}</b>
            </p>
          )}
          {state.text.split("\n\n").map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          {state.sources && <SourceChips sources={state.sources} />}
          {state.scopeLine && <p className="tutor-scope">{state.scopeLine}</p>}
        </>
      ) : state.kind === "note" ? (
        <p>{state.text}</p>
      ) : (
        <>
          <p>
            Want the tutor to re-read your Tool Roll with this run in it and name the next drill?
            It counts as one tutor message for the day.
          </p>
          <button
            type="button"
            className="gbtn alt tutor-btn"
            onClick={() => void ask()}
            disabled={state.kind === "loading"}
           aria-busy={state.kind === "loading"}>
            {state.kind === "loading" ? "Reading your record…" : "🎓 Re-evaluate my Tool Roll"}
          </button><span role="status" className="sr-only">{state.kind === "loading" ? "Reading your record…" : ""}</span>
        </>
      )}
    </div>
  );
}
