import Link from "next/link";

/**
 * The ten-minutes door (audit-wave cure, finding #16 — CD draft §4,
 * PLI-verified): the "⏱ Ten minutes or less" card set stood
 * template-identical on every cert desk, so the set is ONE SHARED
 * DOOR at the template level — the promise is identical because
 * the session is identical. The set's whole content (the four
 * short sessions and their doors) stands behind this door on the
 * Start Here face, which carries the set once for the estate.
 */
export default function TenMinutesDoor() {
  return (
    <p style={{ marginTop: 16, maxWidth: 680 }}>
      <Link className="doorlink" href="/start-here#ten-minutes">
        ⏱ Ten minutes or less — the short sessions, behind one door →
      </Link>
    </p>
  );
}
