import { deltaMarkFor } from "@/lib/deltaMarks";

/**
 * FORK-6 change-mark chip (presentation only): renders the edition-
 * delta mark for a bank item next to its citation, or nothing when
 * the item carries no mark (the 48 verified-identical FI-I items —
 * absence is the signal). See lib/deltaMarks.ts for the audit basis.
 */
export default function DeltaMarkChip({ questionId }: { questionId: string }) {
  const mark = deltaMarkFor(questionId);
  if (!mark) return null;
  return (
    <p className="dmarks">
      <span className="dmark">
        <b>{mark.glyph}</b> {mark.chip}
      </span>
    </p>
  );
}
