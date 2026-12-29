"use client";

import { useState } from "react";
import { SourceChips } from "@/components/AskTheDesk";
import type { AnswerSource } from "@/lib/tutor/scope-line";

/**
 * Explain-this (spec §3 Step 6): the tutor's deeper teaching pass on one
 * question, served from the shared explanation cache — generated once per
 * question, then read by everyone entitled to it. States are honest:
 * signed-out → a sign-in prompt; not entitled → the packet path; tutor
 * dark → the unavailable line. Nothing here ever invents an answer.
 */
type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | {
      kind: "shown";
      text: string;
      citation: string | null;
      scopeLine?: string;
      sources?: AnswerSource[];
    }
  | { kind: "signin" }
  | { kind: "locked"; text: string }
  | { kind: "unavailable"; text: string };

export default function TutorExplain({ questionId }: { questionId: string }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function ask() {
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/tutor/explain", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ questionId }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        explanation?: string;
        citation?: string | null;
        error?: string;
        scopeLine?: string;
        sources?: AnswerSource[];
      };
      if (res.status === 200 && data.explanation) {
        setState({
          kind: "shown",
          text: data.explanation,
          citation: data.citation ?? null,
          scopeLine: data.scopeLine,
          sources: data.sources,
        });
      } else if (res.status === 401) {
        setState({ kind: "signin" });
      } else if (res.status === 403) {
        setState({
          kind: "locked",
          text: data.error ?? "This question\u2019s tutor explanation lives in its packet.",
        });
      } else {
        setState({
          kind: "unavailable",
          text: data.error ?? "The tutor is unavailable right now — the rationale above is the Desk's own.",
        });
      }
    } catch {
      setState({
        kind: "unavailable",
        text: "The tutor is unavailable right now — the rationale above is the Desk's own.",
      });
    }
  }

  if (state.kind === "shown") {
    return (
      <div className="tutor-explain" aria-live="polite">
        <p className="tutor-tag">🎓 Talk to Dispatch — tutor explanation</p>
        {state.text.split("\n\n").map((para, i) => (
          <p key={i}>{para}</p>
        ))}
        {state.citation && <p className="cite">Reference: {state.citation}</p>}
        {state.sources && <SourceChips sources={state.sources} />}
        {state.scopeLine && <p className="tutor-scope">{state.scopeLine}</p>}
      </div>
    );
  }
  if (state.kind === "signin") {
    return (
      <p className="tutor-note">
        {/* FI Wave A extension (Oct 30, 2026): conformed to the settled state —
            the tutor is dark until the Launch Sitting and sign-in does not
            switch it on, so the walk-through promise stands in future tense. */}
        🎓 Talk to Dispatch is still completing — the tutor stays dark until the Launch
        Sitting, and opens on its proving record. When it opens, <a href="/login">sign in</a>
        to get the tutor&apos;s walk-through of this one — free members included.
      </p>
    );
  }
  if (state.kind === "locked" || state.kind === "unavailable") {
    return <p className="tutor-note">🎓 {state.text}</p>;
  }
  return (
    <><button
      type="button"
      className="gbtn alt tutor-btn"
      onClick={() => void ask()}
      disabled={state.kind === "loading"}
     aria-busy={state.kind === "loading"}>
      {state.kind === "loading" ? "Asking Dispatch…" : "🎓 Explain this — Talk to Dispatch"}
    </button><span role="status" className="sr-only">{state.kind === "loading" ? "Asking Dispatch…" : ""}</span></>
  );
}
