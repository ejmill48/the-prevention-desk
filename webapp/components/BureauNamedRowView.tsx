import type { BureauNamedRow } from "@/lib/bureau";

/**
 * Bureau Console — Stage 4 (Oct 27, 2026): the six-field named row,
 * rendered. ONE component for the officer dashboard and the member
 * mirror — the mirror law (Scope §3.5) is that the member sees the
 * SAME row the officer sees, so both surfaces render this exact
 * component from the same BureauNamedRow value.
 *
 * EXACTLY the signed six fields (fieldlist_v2), each marked with
 * its field number (data-field="1".."6") so a surface census can
 * prove the count mechanically:
 *   1 member name + title · 2 activation status + date ·
 *   3 measured runs in the period · 4 last active date ·
 *   5 Desk Check standing (Desk Check's own wording) ·
 *   6 weakest domain (only once a measured run supports one).
 * Nothing else renders here — no readiness percentage, no score,
 * no plan, no v3 datum (the F-1 flip is a Stage 6 re-consent
 * event; FIELD_LIST_VERSION stands at fieldlist_v2).
 */
export default function BureauNamedRowView({ row }: { row: BureauNamedRow }) {
  return (
    <div
      data-bureau-row
      style={{
        border: "1px solid var(--line, #2a2f3a)",
        borderRadius: 10,
        padding: "12px 14px",
        display: "grid",
        gap: 6,
        background: "rgba(255,255,255,0.02)",
      }}
    >
      <div data-field="1" style={{ fontWeight: 700 }}>
        {row.memberName}
        {row.title ? <span style={{ fontWeight: 400 }}> — {row.title}</span> : null}
      </div>
      <div data-field="2">
        Activation: {row.activationStatus}
        {row.activationDate ? ` · ${row.activationDate}` : ""}
      </div>
      <div data-field="3">Measured runs this period: {row.measuredRuns}</div>
      <div data-field="4">
        Last active: {row.lastActiveDate ?? "No seat-tagged activity yet"}
      </div>
      <div data-field="5">Desk Check: {row.deskCheck}</div>
      <div data-field="6">
        Weakest domain: {row.weakestDomain ?? "Not yet measured"}
      </div>
    </div>
  );
}
