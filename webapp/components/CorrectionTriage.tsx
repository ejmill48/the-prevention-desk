"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CorrectionDisposition } from "@/lib/corrections";

/** The four recorded dispositions (Hour 87's closure set) with
 *  their triage labels. */
const DISPOSITION_OPTIONS: { id: CorrectionDisposition; label: string }[] = [
  { id: "verified-error", label: "Verified error — the item was corrected" },
  { id: "verified-correct", label: "Verified correct — the item stands as written" },
  { id: "duplicate", label: "Duplicate — folded into the earlier check" },
  { id: "no-pinpoint", label: "No pinpoint — nothing checkable was named" },
];

/**
 * The corrections triage desk (/corrections/triage) — the
 * minimal gate-side queue view the estate's owner patterns
 * support (Hour 87; seat build decisions, Nov 3, 2026).
 *
 * WHAT STANDS HERE: QA's ONE verification queue (D1/D2) — open
 * heads in D4's working order (integrity jumps · key/explanation
 * first · distinct members, never raw counts, D5) with every
 * filing folded under its head, the report each carries, and the
 * REPORTER KEYS (member-keyed · internal to triage only — seat
 * decision 1: identity never leaves this desk and never reaches
 * the public Register or any department/employer surface).
 *
 * THE BLOCKER MARKER (D4's accessibility limb, modeled at
 * intake — seat ruling, Nov 3, 2026, 19:03 PST): an
 * accessibility filing whose reporter answered that the barrier
 * stops them using the material carries a BLOCKER marker here —
 * display only, on the desk where a human acts on it. The
 * signal never reaches the public Register.
 *
 * THE VERDICT: one disposition (verified-error · verified-
 * correct · duplicate · no-pinpoint) + ONE short close-the-loop
 * note (D6 — required; the note is the reporter's whole answer,
 * no debate thread opens) + for a verified error, the D8
 * corrected note that publishes dated in the Register. Closing
 * a head answers every filing folded under it.
 */
export interface TriageFilingView {
  id: string;
  reporterKey: string;
  reporterEmail: string | null;
  channel: string;
  sourceRef: string | null;
  note: string | null;
  /** The D4 blocker answer, when the reporter gave one. */
  blocksUse: boolean | null;
  createdLabel: string;
}

export interface TriageHeadView {
  id: string;
  itemRef: string;
  categoryLabel: string;
  sourceRef: string | null;
  note: string | null;
  /** The D4 blocker answer on the head's own filing — the
   *  within-class jump's signal, when it carries one. */
  blocksUse: boolean | null;
  createdLabel: string;
  reporterKey: string;
  reporterEmail: string | null;
  channel: string;
  distinctMembers: number;
  filings: TriageFilingView[];
}

export interface ClosedView {
  id: string;
  itemRef: string;
  categoryLabel: string;
  disposition: string;
  decidedLabel: string | null;
}

function HeadCard({ head }: { head: TriageHeadView }) {
  const router = useRouter();
  const [disposition, setDisposition] = useState<CorrectionDisposition | "">("");
  const [verdictNote, setVerdictNote] = useState("");
  const [correctedNote, setCorrectedNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");

  async function close() {
    setState("sending");
    try {
      const res = await fetch("/api/corrections/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportId: head.id,
          disposition,
          verdictNote: verdictNote.trim(),
          correctedNote: correctedNote.trim(),
        }),
      });
      if (!res.ok) throw new Error(`verdict failed (${res.status})`);
      router.refresh();
    } catch {
      setState("error");
    }
  }

  return (
    <article style={{ borderTop: "1px solid var(--line, #ddd)", padding: "16px 0" }}>
      <p className="qotd-domain" style={{ margin: 0 }}>
        {head.categoryLabel} · filed {head.createdLabel} · {head.distinctMembers} distinct
        member{head.distinctMembers === 1 ? "" : "s"} · {head.filings.length + 1} filing
        {head.filings.length === 0 ? "" : "s"}
        {head.blocksUse === true && (
          <>
            {" "}
            · <strong>BLOCKER — stops the reporter using the material</strong>
          </>
        )}
      </p>
      <h3 style={{ margin: "6px 0 8px", fontSize: "1.05rem" }}>{head.itemRef}</h3>
      {head.sourceRef && (
        <p style={{ margin: "0 0 6px", maxWidth: 760 }}>
          <strong>Source named:</strong> {head.sourceRef}
        </p>
      )}
      {head.note && (
        <p style={{ margin: "0 0 6px", maxWidth: 760 }}>
          <strong>Reporter note:</strong> {head.note}
        </p>
      )}
      <ul style={{ maxWidth: 760, margin: "0 0 10px", paddingLeft: 18 }}>
        {head.filings.map((f) => (
          <li key={f.id} style={{ marginBottom: 4 }}>
            Folded filing · {f.channel} · {f.createdLabel} · reporter{" "}
            <code>{f.reporterKey}</code>
            {f.reporterEmail ? <> · {f.reporterEmail}</> : null}
            {f.sourceRef ? <> · source: {f.sourceRef}</> : null}
            {f.note ? <> · “{f.note}”</> : null}
            {f.blocksUse === true && <> · blocks them too</>}
          </li>
        ))}
      </ul>
      <p style={{ margin: "0 0 8px", maxWidth: 760 }}>
        Head reporter: <code>{head.reporterKey}</code> · {head.channel}
        {head.reporterEmail ? <> · {head.reporterEmail}</> : null} — identity stays
        inside this desk, always.
      </p>
      <div style={{ maxWidth: 680 }}>
        <div className="field">
          <label htmlFor={`disp-${head.id}`}>Verdict (disposition)</label>
          <select
            id={`disp-${head.id}`}
            value={disposition}
            onChange={(e) => setDisposition(e.target.value as CorrectionDisposition)}
          >
            <option value="">Choose the disposition…</option>
            {DISPOSITION_OPTIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`note-${head.id}`}>
            Close-the-loop note — the reporter&rsquo;s one answer (required)
          </label>
          <input
            id={`note-${head.id}`}
            type="text"
            value={verdictNote}
            maxLength={600}
            onChange={(e) => setVerdictNote(e.target.value)}
            placeholder="Short and readable — incl. the reason when nothing changes"
          />
        </div>
        {disposition === "verified-error" && (
          <div className="field">
            <label htmlFor={`corr-${head.id}`}>
              The correction made — publishes dated in the Register (D8)
            </label>
            <input
              id={`corr-${head.id}`}
              type="text"
              value={correctedNote}
              maxLength={600}
              onChange={(e) => setCorrectedNote(e.target.value)}
              placeholder="e.g. Corrected: the keyed answer now reads …"
            />
          </div>
        )}
        {state === "error" && (
          <p className="form-error" role="alert">
            The verdict didn&rsquo;t record — the head is untouched. Try again.
          </p>
        )}
        <button
          type="button"
          className="btn"
          disabled={state === "sending" || disposition === "" || verdictNote.trim() === ""}
          onClick={close}
        >
          {state === "sending" ? "Recording…" : "Record the verdict"}
        </button>
      </div>
    </article>
  );
}

export default function CorrectionTriage({
  heads,
  recentlyClosed,
}: {
  heads: TriageHeadView[];
  recentlyClosed: ClosedView[];
}) {
  return (
    <>
      {heads.length === 0 ? (
        <p style={{ maxWidth: 760 }}>
          <strong>The queue is empty.</strong> No open correction checks stand. New
          filings — from the public report page and the post-set review flag — appear
          here in working order.
        </p>
      ) : (
        heads.map((h) => <HeadCard key={h.id} head={h} />)
      )}
      {recentlyClosed.length > 0 && (
        <>
          <h2 style={{ marginTop: 28 }}>Recently decided</h2>
          <ul style={{ maxWidth: 760, paddingLeft: 18 }}>
            {recentlyClosed.map((c) => (
              <li key={c.id} style={{ marginBottom: 4 }}>
                {c.itemRef} — {c.categoryLabel} · {c.disposition}
                {c.decidedLabel ? <> · decided {c.decidedLabel}</> : null}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
