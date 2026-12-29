/**
 * The inspection helpers — PORTED WHOLE from Eric's Lovable
 * project (d506ab8e, commit 0e18d011) on his word, Nov 7,
 * 2026 ("Its already made. Can't you just take the game and
 * move it."). findAtPoint tests CENTER-origin boxes (the
 * estate's settled region form); addFinding records a find
 * once. The port keeps the game's own first-match order —
 * with Finding 6's widened box, the key order credits the
 * wedge before the cord at their shared threshold, as the
 * functional pass requires.
 * The CFI child-care seating (Nov 9, 2026) adds the held
 * form state: a scene may seat a form with some findings
 * HELD in it (no key; a named refusal + closing read) —
 * adaptFindings plays the form's keyed findings and
 * adaptHeld carries the held ones as plate notices, their
 * regions live but never scored.
 * The plate round's budget conform (Nov 10, 2026) adds
 * the commit account: resolveHit seats a paired region's
 * drawn sibling before its record layer (Call 1), and
 * the CommitAccount helpers carry §2.4 commit-pricing —
 * a commit spends one action on a finding or on empty
 * room alike; looks and zooms spend nothing.
 */
import type { ViolationFinding } from "@/lib/violation-scenes";

export interface PortedFinding {
  id: number;
  title: string;
  category: string;
  x: number;
  y: number;
  w: number;
  h: number;
  observation: string;
  section: string;
  requirement: string;
  correction: string;
  caveat?: string;
  source: string;
  accept: string[];
}

/** A finding HELD in the played form: its region stays
 *  live on the plate; a commit on it surfaces the hold
 *  notice (the form's refusal + its named closing read)
 *  and is never scored. */
export interface HeldNotice {
  id: number;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  notice: string;
}

export function findAtPoint<T extends { x: number; y: number; w: number; h: number }>(
  findings: T[],
  x: number,
  y: number,
): T | undefined {
  return findings.find((f) => Math.abs(x - f.x) <= f.w / 2 && Math.abs(y - f.y) <= f.h / 2);
}

export function addFinding(found: number[], id: number) {
  return found.includes(id) ? found : [...found, id];
}

/** A RECORD-layer finding in the played form: its key
 *  carries the family's record caveat (the condition was
 *  in the object's record, not on the plate). Record
 *  layers pair onto an object's region (Call 1, the
 *  plate round's form calls): the drawn sibling's
 *  citation produces first, the record opens as the
 *  region's second layer. */
export function isRecordLayer(f: PortedFinding): boolean {
  return Boolean(f.caveat?.startsWith("Record finding"));
}

/** Resolve a plate tap in Call 1's order: an unfound
 *  DRAWN finding at the point first (a paired seat's
 *  sibling produces before its record layer, even where
 *  the record finding stands earlier in pool order),
 *  then an unfound record layer at the point, then any
 *  found finding (its re-open is a look at the log and
 *  spends nothing). */
export function resolveHit(
  findings: PortedFinding[],
  found: number[],
  x: number,
  y: number,
): PortedFinding | undefined {
  const unfound = findings.filter((f) => !found.includes(f.id));
  return (
    findAtPoint(unfound.filter((f) => !isRecordLayer(f)), x, y) ??
    findAtPoint(unfound.filter((f) => isRecordLayer(f)), x, y) ??
    findAtPoint(findings, x, y)
  );
}

/** The commit account under §2.4 commit-pricing (Eric's
 *  ruling, Nov 10, 2026): looking and zooming spend
 *  nothing; a commit — a tap carried through to its
 *  citation production — spends one action, whether it
 *  lands on a finding (a find-commit) or on empty room
 *  (a false-positive commit, priced identically); the
 *  citation production rides its commit at no second
 *  charge. The pair (spent · falsePositives) is the
 *  debrief's diagnostic pair on plate rounds. */
export interface CommitAccount {
  spent: number;
  falsePositives: number;
}

export function commitOnFinding(a: CommitAccount): CommitAccount {
  return { spent: a.spent + 1, falsePositives: a.falsePositives };
}

export function commitOnMiss(a: CommitAccount): CommitAccount {
  return { spent: a.spent + 1, falsePositives: a.falsePositives + 1 };
}

export function budgetExhausted(budget: number, a: CommitAccount): boolean {
  return a.spent >= budget;
}

/** Adapt a scene's verified findings (the estate's data of
 *  record) to the ported game's shape, under one key form.
 *  The round plays the form's KEYED findings: a finding held
 *  in the form carries no key there and never enters the
 *  round (its region rides as a notice — adaptHeld). Ids
 *  number the adapted list, so a form seating with holds
 *  renumbers its round over its keyed findings alone. The
 *  section derivation strips the book prefix either way it
 *  prints ("IFC §1032.2" · "NFPA 101 §7.1.10" · "NFPA 101
 *  Ch. 7" → "1032.2" · "7.1.10" · "Ch. 7"). */
export function adaptFindings(
  findings: ViolationFinding[],
  form: "FI-2021" | "FI-2024" | "CFI-NFPA",
): PortedFinding[] {
  return findings
    .filter((f) => f.keys[form])
    .map((f, i) => {
      const k = f.keys[form]!;
      return {
        id: i + 1,
        title: f.name,
        category: f.category,
        x: f.region!.cx,
        y: f.region!.cy,
        w: f.region!.w,
        h: f.region!.h,
        observation: f.observation,
        section: k.citation.replace(/^NFPA \d+ /, "").replace(/^[A-Z ]*§/, ""),
        requirement: k.requirement,
        correction: k.correction,
        caveat: k.caveat,
        source: k.source,
        accept: k.accept,
      };
    });
}

/** The form's held findings as plate notices: the region
 *  stays live (a commit on it surfaces the hold, per the
 *  form filing's budget honesty) but is never scored. */
export function adaptHeld(
  findings: ViolationFinding[],
  form: "FI-2021" | "FI-2024" | "CFI-NFPA",
): HeldNotice[] {
  return findings
    .filter((f) => f.held?.[form])
    .map((f) => ({
      id: 100 + Number(f.id.replace(/\D/g, "")),
      title: f.name,
      x: f.region!.cx,
      y: f.region!.cy,
      w: f.region!.w,
      h: f.region!.h,
      notice: f.held![form]!,
    }));
}
