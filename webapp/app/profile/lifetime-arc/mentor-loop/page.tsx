import LifetimeArcFace from "@/components/LifetimeArcFace";
import { getLifetimeArcPiece } from "@/lib/lifetime-arc";

/**
 * Mentor Loop (ARC-8) — the face behind its /profile Lifetime Arc
 * door (Lifetime Arc Doors Cure, Oct 30, 2026; Entry 1438 defect,
 * Entry 1429(22) whole-card adoption). The piece is held on its
 * named condition; this door lands on the honest held face, never
 * a faked open one. Member surface: the /profile layout carries
 * the subtree's noindex posture.
 */
export default function MentorLoopPage() {
  return (
    <div className="mbr">
      <LifetimeArcFace piece={getLifetimeArcPiece("mentor-loop")} />
    </div>
  );
}
