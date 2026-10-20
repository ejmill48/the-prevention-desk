import ProfileDoorLink from "@/components/ProfileDoorLink";
import { buildInterpretation, type InterpDomain, type InterpDoor } from "@/lib/interpretation";

/**
 * COMP2-4 half 1 — the score-interpretation block, rendered on every
 * graded run's end screen immediately before the Run Autopsy. The
 * autopsy classifies the misses; this block reads the score: standing
 * vs. the published Desk Check standard (75% line, 60% domain floor),
 * what to do next, ending at the weakest-domain door. All copy comes
 * from lib/interpretation.ts — the claim-censused pure builder — so
 * the block can never drift into prediction language. On sample
 * screens the door is the report's own Fix CTA (the end screen's one
 * paid pointer, named in the block's last line); on run screens the
 * door is the member door passed in (the Due pile / the practice
 * desk), never a second paid pointer.
 */
export default function ScoreInterpretation({
  score,
  total,
  domains,
  kind,
  full,
  door,
  guideName,
}: {
  score: number;
  total: number;
  domains: InterpDomain[];
  kind: "sample" | "run";
  full: boolean;
  door?: InterpDoor | null;
  guideName?: string;
}) {
  const r = buildInterpretation({ score, total, domains, kind, full, door, guideName });
  return (
    <div className="interp-block">
      <h4>📖 What this score means</h4>
      {r.lines.map((line, i) => (
        <p key={i}>{line}</p>
      ))}
      {door && !r.perfect && (
        <p>
          <ProfileDoorLink className="gbtn alt" href={door.href}>
            {door.label} →
          </ProfileDoorLink>
        </p>
      )}
    </div>
  );
}
