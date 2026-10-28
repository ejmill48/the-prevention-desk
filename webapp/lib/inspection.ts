/**
 * Walk the Inspection — the Inspection Simulator engine core (Run:
 * Inspection Simulator v1, Oct 27, 2026; Scenario 1 passed Eric's
 * accuracy pass at the CEO seat, Oct 27, 2026 — the fixed parameters
 * below are the pass's, inscribed in the Build Spec's Pass note).
 *
 * Pure module, zero runtime imports — the same discipline as
 * lib/tei.ts: the server grader (the /api/grade "inspection" branch),
 * the client runner (which mirrors the bands for display only), and
 * the audit harness (scripts/inspection-harness.mjs) all run THIS
 * code, so the scoring rule exists in exactly one place.
 *
 * SCORING (Eric's pass, Oct 27, 2026 — the draft's numbers, passed
 * as presented): a finding found earns FINDING_POINTS; the correct
 * citation on top earns CITATION_POINTS more; flagging a compliant
 * item is a false alarm and DEDUCTS FALSE_ALARM_PENALTY. A finding
 * found with the wrong citation earns the finding points only (you
 * saw it; you cited it wrong — the most instructor-like feedback the
 * Desk owns). Missed findings earn nothing. Points never go below
 * zero. Verdict bands sit at 90 / 70 / 50 percent of the maximum.
 *
 * Deterministic by construction: no randomness anywhere in the walk,
 * the scoring, or the verdict — a filed report grades exactly the
 * same way every time.
 *
 * KEY SAFETY: the key (each finding's correctOption index) lives only
 * in the server-side scenario document (data/inspections/*.json,
 * loaded by lib/inspection.server.ts). publicScenario() projects a
 * view whose types have NO key field at all — the same shape
 * discipline as PublicQuestion in lib/types.ts — so no projection of
 * a scenario can leak its key. Every hotspot, finding or compliant,
 * carries a four-option pick-list in the projection, so the payload
 * shape never reveals which hotspots are findings.
 */

export interface InspectionCitation {
  code: string; // e.g. "2021 IFC"
  section: string; // e.g. "§315.3.1"
  label: string; // e.g. "2021 IFC §315.3.1"
}

export interface InspectionFinding {
  statement: string;
  citation: InspectionCitation;
  /** Feedback language (the bank's own rationale, per the spec). */
  rationale: string;
  /** The bank item this citation was verified against, of record. */
  bankRef: string;
  /** SERVER-ONLY key: index into the hotspot's options. Never projected. */
  correctOption: number;
}

export interface InspectionHotspot {
  id: string;
  label: string;
  /** What the member sees standing there (compliant hotspots; a
   *  finding hotspot's observation is its finding statement). */
  observe?: string;
  /** The citation pick-list (4 candidates, authored order). Present
   *  on EVERY hotspot — findings and compliant distractors alike. */
  options: string[];
  finding?: InspectionFinding;
  /** Present on compliant hotspots (the planted distractors). */
  compliantNote?: string;
}

export interface InspectionZone {
  id: string;
  name: string;
  sceneNote: string;
  hotspots: InspectionHotspot[];
}

export type InspectionAccessTier = "member" | "plus-or-owner";

export interface InspectionScenario {
  id: string;
  title: string;
  occupancy: string;
  level: string;
  /** The cert whose bank the scenario's citations key to. */
  cert: "fi1";
  accessTier: InspectionAccessTier;
  intro: string;
  zones: InspectionZone[];
  /** The correct citation labels, for the record. Server data. */
  citationPool: string[];
}

/* ---------- public projection (no key fields exist on these) ---------- */

export interface PublicInspectionHotspot {
  id: string;
  label: string;
  /** The observation — what the member sees. Judging whether it
   *  violates, and under what citation, is the skill being trained;
   *  the observation itself carries no key. */
  observe: string;
  options: string[];
}

export interface PublicInspectionZone {
  id: string;
  name: string;
  sceneNote: string;
  hotspots: PublicInspectionHotspot[];
}

export interface PublicInspectionScenario {
  id: string;
  title: string;
  occupancy: string;
  level: string;
  intro: string;
  zones: PublicInspectionZone[];
  hotspotCount: number;
  findingCount: number;
}

/** Build the keyless projection: hotspots keep their labels,
 *  observations, and pick-lists; keys and rationales stay
 *  server-side. */
export function publicScenario(s: InspectionScenario): PublicInspectionScenario {
  return {
    id: s.id,
    title: s.title,
    occupancy: s.occupancy,
    level: s.level,
    intro: s.intro,
    zones: s.zones.map((z) => ({
      id: z.id,
      name: z.name,
      sceneNote: z.sceneNote,
      hotspots: z.hotspots.map((h) => ({
        id: h.id,
        label: h.label,
        observe: h.finding ? h.finding.statement : (h.observe ?? h.label),
        options: [...h.options],
      })),
    })),
    hotspotCount: s.zones.reduce((n, z) => n + z.hotspots.length, 0),
    findingCount: scenarioFindings(s).length,
  };
}

/* ---------- scoring (the pass's numbers) ---------- */

export const FINDING_POINTS = 2;
export const CITATION_POINTS = 1;
export const FALSE_ALARM_PENALTY = 1;

export type InspectionBandKey = "command" | "solid" | "developing" | "first-walk";

export interface InspectionBand {
  key: InspectionBandKey;
  minPct: number;
  label: string;
  note: string;
}

/** Verdict bands at 90 / 70 / 50 (Eric's pass, Oct 27, 2026).
 *  Desk Check-style words; no pass predictions, no outcome claims. */
export const INSPECTION_BANDS: InspectionBand[] = [
  {
    key: "command",
    minPct: 90,
    label: "Command of the walk",
    note: "You found what was planted and cited it clean. This is the standard the report is judged by.",
  },
  {
    key: "solid",
    minPct: 70,
    label: "Solid walk",
    note: "Most of the report holds up. Work the misses below — they are the findings an owner would have kept.",
  },
  {
    key: "developing",
    minPct: 50,
    label: "Developing eye",
    note: "Half the report holds. The misses and false alarms below are the reps: walk it again and watch what changes.",
  },
  {
    key: "first-walk",
    minPct: 0,
    label: "First walk",
    note: "Every inspector's first walks look like this. Read each verdict below, then walk it again — the building has not changed.",
  },
];

export function bandForPct(pct: number): InspectionBand {
  for (const b of INSPECTION_BANDS) if (pct >= b.minPct) return b;
  return INSPECTION_BANDS[INSPECTION_BANDS.length - 1];
}

export function scenarioFindings(s: InspectionScenario): InspectionHotspot[] {
  return s.zones.flatMap((z) => z.hotspots.filter((h) => h.finding));
}

export function maxPoints(s: InspectionScenario): number {
  return scenarioFindings(s).length * (FINDING_POINTS + CITATION_POINTS);
}

/** One flag: the member marked this hotspot and picked this index of
 *  THAT hotspot's pick-list. Hotspots not listed were not flagged. */
export interface InspectionFlag {
  hotspotId: string;
  pickIndex: number;
}

export interface InspectionHotspotVerdict {
  hotspotId: string;
  label: string;
  zoneName: string;
  outcome: "cited" | "found-uncited" | "missed" | "false-alarm" | "left-alone";
  points: number;
  /** The citation label the member picked, or null. */
  pickedLabel: string | null;
  /** The correct citation label (findings only), or null. */
  correctLabel: string | null;
  /** The finding's statement (findings only), or null. */
  statement: string | null;
  note: string;
}

export interface InspectionGrade {
  scenarioId: string;
  points: number;
  maxPoints: number;
  pct: number; // 0–100, of the maximum
  findingsTotal: number;
  findingsFound: number;
  citationsCorrect: number;
  falseAlarms: number;
  band: InspectionBand;
  verdicts: InspectionHotspotVerdict[];
}

/** Grade one filed report. Pure and deterministic. */
export function gradeInspection(s: InspectionScenario, flags: InspectionFlag[]): InspectionGrade {
  const byId = new Map<string, InspectionFlag>();
  for (const f of flags) if (!byId.has(f.hotspotId)) byId.set(f.hotspotId, f);

  const max = maxPoints(s);
  let points = 0;
  let found = 0;
  let cited = 0;
  let falseAlarms = 0;
  const verdicts: InspectionHotspotVerdict[] = [];

  for (const z of s.zones) {
    for (const h of z.hotspots) {
      const flag = byId.get(h.id);
      const pickedLabel =
        flag && Number.isInteger(flag.pickIndex) && flag.pickIndex >= 0 && flag.pickIndex < h.options.length
          ? h.options[flag.pickIndex]
          : null;
      if (h.finding) {
        const correctLabel = h.finding.citation.label;
        if (!flag) {
          verdicts.push({
            hotspotId: h.id,
            label: h.label,
            zoneName: z.name,
            outcome: "missed",
            points: 0,
            pickedLabel: null,
            correctLabel,
            statement: h.finding.statement,
            note: h.finding.rationale,
          });
        } else if (flag.pickIndex === h.finding.correctOption) {
          found += 1;
          cited += 1;
          points += FINDING_POINTS + CITATION_POINTS;
          verdicts.push({
            hotspotId: h.id,
            label: h.label,
            zoneName: z.name,
            outcome: "cited",
            points: FINDING_POINTS + CITATION_POINTS,
            pickedLabel,
            correctLabel,
            statement: h.finding.statement,
            note: h.finding.rationale,
          });
        } else {
          found += 1;
          points += FINDING_POINTS;
          verdicts.push({
            hotspotId: h.id,
            label: h.label,
            zoneName: z.name,
            outcome: "found-uncited",
            points: FINDING_POINTS,
            pickedLabel,
            correctLabel,
            statement: h.finding.statement,
            note: h.finding.rationale,
          });
        }
      } else if (flag) {
        falseAlarms += 1;
        points -= FALSE_ALARM_PENALTY;
        verdicts.push({
          hotspotId: h.id,
          label: h.label,
          zoneName: z.name,
          outcome: "false-alarm",
          points: -FALSE_ALARM_PENALTY,
          pickedLabel,
          correctLabel: null,
          statement: null,
          note: h.compliantNote ?? "Compliant — nothing to write up here.",
        });
      } else {
        verdicts.push({
          hotspotId: h.id,
          label: h.label,
          zoneName: z.name,
          outcome: "left-alone",
          points: 0,
          pickedLabel: null,
          correctLabel: null,
          statement: null,
          note: h.compliantNote ?? "Compliant — nothing to write up here.",
        });
      }
    }
  }

  const floored = Math.max(0, points);
  const pct = max > 0 ? Math.round((floored / max) * 100) : 0;
  return {
    scenarioId: s.id,
    points: floored,
    maxPoints: max,
    pct,
    findingsTotal: scenarioFindings(s).length,
    findingsFound: found,
    citationsCorrect: cited,
    falseAlarms,
    band: bandForPct(pct),
    verdicts,
  };
}
