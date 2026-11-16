import Link from "next/link";
import { connection } from "next/server";
import { LAB_CARDS, labAllowed } from "@/lib/lab-lookup";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import type { LabDoorDressing } from "@/lib/lab-door-dressing";
import LabTileArt from "@/components/LabTileArt";
import { getServerAccess } from "@/lib/entitlements.server";

/**
 * The family room behind a studio family door (the hub door cure,
 * CD Addendum 3, Nov 14, 2026): the scenario doors, one per
 * scenario, each carrying its own tile + hook (lib/lab-door-
 * dressing.ts) in the hub's standing card anatomy — tile · tier
 * chip · title · one line · Open. The Open label answers by the
 * same access rule the hub's own cards use (labAllowed over
 * LAB_CARDS), so a locked scenario reads exactly as it read on
 * the hub; the activities themselves gate at their own faces,
 * untouched by this dressing.
 */
export default async function LabFamilyRoom({
  doors,
}: {
  doors: readonly LabDoorDressing[];
}) {
  await connection();
  const access = await getServerAccess();
  return (
    <div className="cards">
      {doors
        .filter((d) => !LAUNCH_HIDDEN_LAB.has(d.id))
        .map((d) => {
          const card = LAB_CARDS.find((c) => c.id === d.id);
          if (!card) return null;
          const open = labAllowed(card, access);
          return (
            <div className="card" key={d.id}>
              <LabTileArt tile={d.tile} />
              <span className="status">{card.tier === "member" ? "Free members" : "PLUS"}</span>
              <h3>{d.doorName}</h3>
              <p>{d.hook}</p>
              <p>
                <Link className="btn alt" href={`/lab/${d.id}`}>
                  {open ? "Open →" : card.tier === "member" ? "Members — sign in →" : "See how to unlock →"}
                </Link>
              </p>
            </div>
          );
        })}
    </div>
  );
}
