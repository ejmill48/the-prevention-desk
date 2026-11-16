import LifetimeArcFace from "@/components/LifetimeArcFace";
import { getLifetimeArcPiece } from "@/lib/lifetime-arc";

/**
 * Stage-Transition Kits (ARC-5) — the face behind its /profile
 * Lifetime Arc door (Lifetime Arc Doors Cure, Oct 30, 2026;
 * Entry 1438 defect, Entry 1429(22) whole-card adoption). Member
 * surface: the /profile layout carries the subtree's noindex
 * posture.
 */
export default function StageTransitionKitsPage() {
  return (
    <div className="mbr">
      <LifetimeArcFace piece={getLifetimeArcPiece("stage-transition-kits")} />
    </div>
  );
}
