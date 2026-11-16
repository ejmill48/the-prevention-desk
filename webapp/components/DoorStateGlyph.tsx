import { DOOR_STATE_LABEL, type DoorState } from "@/lib/door-state";

/**
 * The LC-β state glyph (Pathway Simplification, Item 9, Nov 4,
 * 2026): a member's standing on a My Career cert door as a state
 * mark — an open circle (not started), a half-filled circle (in
 * progress), a filled circle (complete) — with the state named in
 * words beside it. No number of any kind: no percentage, no score,
 * no count. The derivation is lib/door-state.ts (evidence rules of
 * record); this component only draws the mark it is handed.
 */
const MARK: Record<DoorState, string> = {
  "not-started": "○",
  "in-progress": "◐",
  complete: "●",
};

export default function DoorStateGlyph({ state }: { state: DoorState }) {
  const label = DOOR_STATE_LABEL[state];
  return (
    <span
      role="img"
      aria-label={`Your standing: ${label}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: "0.85rem",
        fontWeight: 600,
        color: state === "complete" ? "var(--ember)" : "var(--slate)",
      }}
    >
      <span aria-hidden="true" style={{ fontSize: "0.95rem", lineHeight: 1 }}>
        {MARK[state]}
      </span>
      {label}
    </span>
  );
}
