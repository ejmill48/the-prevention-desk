import { CERTS } from "./certs";
import { mastered, type LabRecord } from "./lab-core";
import type { AttemptRecord, CertSlug } from "./types";

/**
 * THE PASS MOMENT — encouragement & motivation, keyed to banked work.
 *
 * Eric's ruling (Nov 6, 2026): "It should be built and added in.
 * Encouragement and motivation." Scoping of record:
 * files/Pass Moment - Encouragement and Motivation Feature - SCOPING
 * PAPER - Plan and Direction - 2026-11-06.md, PASSED on the claims
 * limb at PLI the same day. This module is the engine: the trigger
 * table, the evidence-slot templates, and the milestone derivations.
 * The component (components/PassMoment.tsx) renders; the fired
 * ledger (lib/pass-moments-store.ts) remembers.
 *
 * THE SEPARATION IS STRUCTURAL: the moment fires on completion and
 * progress facts in the member's own study-activity record — sets,
 * decks, drills, and forms FINISHED; sections covered; banked
 * advantage first showing itself. The graded verdict never triggers,
 * shapes, or times it: nothing here reads a score, a percentage, or
 * a readiness figure, and no template can say or imply one. Where an
 * activity returns a graded call, the moment keys to the completion
 * fact alone and speaks a different vocabulary.
 *
 * EVIDENCE SLOTS ONLY: every template names the specific thing the
 * member did, filled from their record. A milestone whose slots
 * cannot fill does not exist — derive functions return milestones
 * only for facts the record actually holds (never invent).
 *
 * THE NEVER LIST (the build's acceptance fence): never impersonate
 * a result · never gate anything · never report outward (no
 * department, crew, or officer view exists or is fed) · never sell
 * in the moment · never shame by absence (silence is the only
 * response to inactivity — there is no absence milestone) · never
 * invent.
 *
 * NOT THE MERCH LINE'S "PASS MOMENT": PLI's disambiguation (Nov 6,
 * 2026) — the merch line's older working term names the post-pass
 * offer, a different house with its own rules. Neither line's rules
 * import into the other; nothing here touches the merch surfaces,
 * and nothing here sells.
 */

export type PassMomentKind =
  | "form-first"
  | "form-count"
  | "coverage"
  | "deck-complete"
  | "lab-complete"
  | "lab-mastery";

export interface PassMoment {
  /** Stable milestone identity — the ledger keys on this; a
   *  milestone fires once per member, ever. */
  id: string;
  kind: PassMomentKind;
  /** The moment's lines, evidence slots already filled. One or two
   *  sentences in the Career-Companion register: plain, specific,
   *  brief, naming the deed in the record's own terms. */
  lines: readonly string[];
  /** Where the moment points next (§2.5: it ends at the next useful
   *  action wherever the surface allows). A door, never an offer. */
  next?: { label: string; href: string };
  /** When the milestone was banked (ISO), when the record knows —
   *  the dashboard picks the freshest unclaimed milestone. */
  bankedAt?: string;
}

/* ------------------------------------------------------------------ */
/* Trigger table (§1.1 classes, v1 derivations)                        */
/*                                                                     */
/*   set/deck/drill/intro completed  → deck-complete (the class        */
/*     decks' own "Complete" state) · lab-complete / lab-mastery       */
/*     (the Lab record's own fields and mastered() rule)               */
/*   form completed (the finishing,  → form-first · form-count         */
/*     never the score)                                                */
/*   section completed               → coverage (every blueprint       */
/*     domain of a cert carries a banked form)                         */
/*   banked-advantage first-showing  → the dashboard surface renders   */
/*     the freshest of the above the member has not yet seen           */
/*                                                                     */
/* Intro completions hold NO record anywhere in the estate today —     */
/* the unit faces keep no completion fact — so no intro milestone      */
/* exists in v1: where the record is silent, the moment does not       */
/* fire (§4.6). A completion record for the intros is a separate,      */
/* ruled act; this engine takes it the day it exists.                  */
/* ------------------------------------------------------------------ */

const FORM_COUNT_MILESTONES: readonly number[] = [3, 5, 10, 25];

function certShort(cert: CertSlug): string {
  return CERTS[cert].qotdLabel ?? CERTS[cert].name;
}

/**
 * Dashboard derivations from the account's attempt record. Attempts
 * are graded practice/system runs — the moment reads ONLY their
 * existence, cert, domains touched, and dates. Scores are never
 * read: the derivation cannot see them and does not want to.
 */
export function dashboardMilestones(
  attempts: readonly AttemptRecord[] | null | undefined,
): PassMoment[] {
  if (!attempts || attempts.length === 0) return [];
  const sorted = [...attempts].sort((a, b) =>
    a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0,
  );
  const out: PassMoment[] = [];
  const byCert = new Map<CertSlug, AttemptRecord[]>();
  for (const a of sorted) {
    const list = byCert.get(a.cert) ?? [];
    list.push(a);
    byCert.set(a.cert, list);
  }
  for (const [cert, list] of byCert) {
    const name = certShort(cert);
    const desk = { label: `Open the ${name} desk`, href: `/cert/${cert}` };
    out.push({
      id: `form-first:${cert}`,
      kind: "form-first",
      lines: [
        `First form banked in ${name}.`,
        "The rotation has a start on the record now.",
      ],
      next: desk,
      bankedAt: list[0].createdAt,
    });
    for (const n of FORM_COUNT_MILESTONES) {
      if (list.length >= n) {
        out.push({
          id: `form-count:${cert}:${n}`,
          kind: "form-count",
          lines: [
            `${n} forms banked in ${name}.`,
            "Each one is a full run through the material, on the record.",
          ],
          next: desk,
          bankedAt: list[n - 1].createdAt,
        });
      }
    }
    const domains = CERTS[cert].domains;
    if (domains.length > 0) {
      const seen = new Set<string>();
      let coveredAt: string | null = null;
      for (const a of list) {
        for (const d of a.domainScores ?? []) seen.add(d.domain);
        if (domains.every((d) => seen.has(d))) {
          coveredAt = a.createdAt;
          break;
        }
      }
      if (coveredAt) {
        out.push({
          id: `coverage:${cert}`,
          kind: "coverage",
          lines: [
            `Every section of ${name} has a form banked against it.`,
            "The whole map has been worked at least once.",
          ],
          next: { label: "See your progress", href: "/profile/progress" },
          bankedAt: coveredAt,
        });
      }
    }
  }
  return out;
}

/** The freshest milestone the ledger has not fired, or null. */
export function freshestUnfired(
  milestones: readonly PassMoment[],
  fired: ReadonlySet<string>,
): PassMoment | null {
  const open = milestones.filter((m) => !fired.has(m.id));
  if (open.length === 0) return null;
  open.sort((a, b) =>
    (a.bankedAt ?? "") < (b.bankedAt ?? "")
      ? 1
      : (a.bankedAt ?? "") > (b.bankedAt ?? "")
        ? -1
        : 0,
  );
  return open[0];
}

/**
 * A class deck's completion, in the deck's own state terms: the
 * Deck's state line reads "Complete" when every card is sorted
 * Know it. Anything less is in progress, and in progress fires
 * nothing (§2.3 — where the honest fact is small, say nothing
 * inflated; the deck face already shows its own state line).
 */
export function deckMilestone(
  classId: string,
  complete: boolean,
): PassMoment | null {
  if (!complete || !classId) return null;
  const label = `Class ${classId.toUpperCase()}`;
  return {
    id: `deck:${classId}`,
    kind: "deck-complete",
    lines: [
      `The ${label} deck is worked through — every card sorted to Know it.`,
    ],
    next: { label: "Back to the Training Division board", href: "/bureau/training-officer" },
  };
}

/** A Lab record holding a finished run, in the family's own fields. */
export function labCompleted(rec: LabRecord | null | undefined): boolean {
  if (!rec) return false;
  return (
    (typeof rec.runs === "number" && rec.runs > 0) ||
    typeof rec.recallBest === "number" ||
    (Array.isArray(rec.cleanRuns) && rec.cleanRuns.length > 0)
  );
}

/**
 * A Lab activity's milestones from its own record: mastery (the
 * Lab's own mastered() rule — a clean Recall in two sessions) is
 * the stronger fact and fires in its place; a first finished run
 * fires the completion. Records on other stores (the interview,
 * the calls) are silent here, and silence fires nothing.
 */
export function labMilestone(
  activityId: string,
  activityTitle: string,
  rec: LabRecord | null | undefined,
): PassMoment | null {
  if (!activityId || !activityTitle) return null;
  if (mastered(rec)) {
    return {
      id: `lab-mastery:${activityId}`,
      kind: "lab-mastery",
      lines: [
        `${activityTitle} — mastered, in the Lab's own terms: a clean Recall in two sessions.`,
      ],
      next: { label: "Back to the Lab", href: "/lab" },
    };
  }
  if (labCompleted(rec)) {
    return {
      id: `lab:${activityId}`,
      kind: "lab-complete",
      lines: [`${activityTitle} — finished, and on your Lab record.`],
      next: { label: "Back to the Lab", href: "/lab" },
    };
  }
  return null;
}
