import { bandForPct, type InspectionAccessTier, type InspectionBand } from "./inspection";

/**
 * Walk the Inspection — the SCENE READ kind (Kling inspection
 * seatings, Nov 13, 2026). Five photographic scenes seat beside the
 * citation scenarios: each scene's frame is the instrument, and its
 * key is Division's authored read of that frame — observable entries
 * keyed PRESENT, absence entries keyed ABSENT (authored from the
 * seated frames, PLI-checked whole, Nov 13, 2026; custody:
 * files/brand/kling-scenes-2026-11-12/, keys: Division's four-scene
 * + strip-mall filings). The member studies the frame and calls
 * each candidate read — in the frame, or not in the frame — and the
 * run scores read by read. Topic tags ride each read from Division's
 * tags filing (the Doors summaries aggregate by them).
 *
 * KEY SAFETY, the citation engine's discipline carried over: a
 * read's truth (present/absent) and its feedback note live only in
 * the server-side scene document (data/inspections/scene-*.json,
 * loaded by lib/inspection.server.ts). publicScene() projects a
 * view whose types have NO truth field at all, so no projection of
 * a scene can leak its key. Grading is this module's gradeSceneRead
 * — pure and deterministic, run on the server at
 * /api/inspection-grade.
 *
 * Pure module: the only import is the verdict-band table from
 * lib/inspection.ts (the walk's bands are one estate voice).
 *
 * THE DOORS SUMMARY (topic-tag aggregation conform, Nov 13,
 * 2026): gradeSceneRead also aggregates the run BY TOPIC, under
 * Division's tags filing's consumption rule — a tag prints in a
 * summary only when the run actually scored an entry carrying
 * it (untouched topics never report), a read counts under every
 * tag it carries (a compound absence entry keys each of its
 * classes), strengths stand open, and a topic's misses stand
 * behind that topic's door. The aggregation is this module's
 * aggregateSceneTopics — pure, deterministic, vocabulary-ordered
 * — and the runner renders exactly what it returns.
 */

export interface SceneReadKey {
  id: string;
  /** The candidate read, transcribed from the key of record. For an
   *  absence entry, the statement is the absence clause's direct
   *  positive claim, in the clause's own words. */
  statement: string;
  /** SERVER-ONLY key: whether the frame shows the read. */
  present: boolean;
  /** Feedback for the report (the key's own absence phrasing on an
   *  absent read; empty where the statement is its own feedback). */
  note: string;
  /** Topic tags (Division's tags filing): one primary tag per keyed
   *  entry; a compound absence entry carries every class it keys. */
  tags: string[];
}

export interface InspectionScene {
  id: string;
  title: string;
  occupancy: string;
  level: string;
  /** The cert family the face belongs to (the registry's rule). */
  cert: "fi1";
  accessTier: InspectionAccessTier;
  /** Served path of the seated frame (public/inspection-scenes/). */
  image: string;
  imageAlt: string;
  /** Division's one-line description of the frame, as authored. */
  sceneLine: string;
  intro: string;
  reads: SceneReadKey[];
}

/* ---------- public projection (no truth fields exist on these) ---------- */

export interface PublicSceneRead {
  id: string;
  statement: string;
}

export interface PublicInspectionScene {
  id: string;
  title: string;
  occupancy: string;
  level: string;
  image: string;
  imageAlt: string;
  sceneLine: string;
  intro: string;
  reads: PublicSceneRead[];
  readCount: number;
}

export function publicScene(s: InspectionScene): PublicInspectionScene {
  return {
    id: s.id,
    title: s.title,
    occupancy: s.occupancy,
    level: s.level,
    image: s.image,
    imageAlt: s.imageAlt,
    sceneLine: s.sceneLine,
    intro: s.intro,
    reads: s.reads.map((r) => ({ id: r.id, statement: r.statement })),
    readCount: s.reads.length,
  };
}

/* ---------- scoring ---------- */

export interface SceneJudgment {
  readId: string;
  saidPresent: boolean;
}

export interface SceneReadVerdict {
  readId: string;
  statement: string;
  /** The key: whether the frame shows the read. */
  present: boolean;
  /** The member's call, or null when the read went unjudged. */
  saidPresent: boolean | null;
  hit: boolean;
  note: string;
  tags: string[];
}

export interface SceneGrade {
  sceneId: string;
  hits: number;
  total: number;
  pct: number; // 0–100, of the scene's reads
  band: InspectionBand;
  verdicts: SceneReadVerdict[];
  /** The Doors summary: the run aggregated by topic tag. Only
   *  topics the run actually scored appear (the filing's
   *  coverage honesty — untouched topics never report). */
  topics: SceneTopicSummary[];
}

/* ---------- the Doors summary: aggregation by topic tag ---------- */

/** The inspection set's topic vocabulary, in the tags filing's
 *  own order. Summaries print topics in this order (the filing:
 *  no tag exists outside the vocabulary — this is the order of
 *  the ones that do). */
export const INSPECTION_TOPIC_ORDER = [
  "egress",
  "extinguishers",
  "sprinkler-protection",
  "storage",
  "alarm-and-detection",
  "housekeeping",
  "occupancy",
] as const;

export interface SceneTopicSummary {
  tag: string;
  /** Reads scored under this tag (a read counts under every tag
   *  it carries). */
  scored: number;
  /** Of those, the reads called right. */
  hits: number;
  /** The hit verdicts under this tag — the topic's strengths,
   *  which the summary stands open. */
  strengths: SceneReadVerdict[];
  /** The missed verdicts under this tag — the summary stands
   *  them behind the topic's door. */
  misses: SceneReadVerdict[];
}

/** Aggregate a graded run by topic tag (the tags filing's
 *  consumption rule, mechanized): group the verdicts under
 *  every tag they carry, keep the filing's vocabulary order,
 *  and print no topic the run never scored. Pure and
 *  deterministic — the same verdicts always aggregate the
 *  same way. */
export function aggregateSceneTopics(
  verdicts: SceneReadVerdict[],
): SceneTopicSummary[] {
  const byTag = new Map<string, SceneTopicSummary>();
  for (const v of verdicts) {
    for (const tag of v.tags) {
      let t = byTag.get(tag);
      if (!t) {
        t = { tag, scored: 0, hits: 0, strengths: [], misses: [] };
        byTag.set(tag, t);
      }
      t.scored += 1;
      if (v.hit) {
        t.hits += 1;
        t.strengths.push(v);
      } else t.misses.push(v);
    }
  }
  const order = new Map<string, number>(
    INSPECTION_TOPIC_ORDER.map((t, i) => [t, i]),
  );
  // Vocabulary topics print in the filing's order. A scored tag
  // outside the vocabulary — none exists in the seated keys —
  // still prints, after them in encounter order: the coverage
  // honesty never drops a topic the run actually scored.
  return [...byTag.values()].sort(
    (a, b) =>
      (order.get(a.tag) ?? Number.MAX_SAFE_INTEGER) -
      (order.get(b.tag) ?? Number.MAX_SAFE_INTEGER),
  );
}

/** Grade one filed scene read. Pure and deterministic: a read is a
 *  hit when the member's call matches the key; an unjudged read is
 *  a miss (the runner requires every read judged before filing, so
 *  unjudged arrives only from a hand-built payload). */
export function gradeSceneRead(
  s: InspectionScene,
  judgments: SceneJudgment[],
): SceneGrade {
  const byId = new Map<string, boolean>();
  for (const j of judgments) if (!byId.has(j.readId)) byId.set(j.readId, j.saidPresent);

  const verdicts: SceneReadVerdict[] = s.reads.map((r) => {
    const said = byId.has(r.id) ? (byId.get(r.id) as boolean) : null;
    return {
      readId: r.id,
      statement: r.statement,
      present: r.present,
      saidPresent: said,
      hit: said !== null && said === r.present,
      note: r.note,
      tags: [...r.tags],
    };
  });
  const hits = verdicts.filter((v) => v.hit).length;
  const total = s.reads.length;
  const pct = total > 0 ? Math.round((hits / total) * 100) : 0;
  return {
    sceneId: s.id,
    hits,
    total,
    pct,
    band: bandForPct(pct),
    verdicts,
    topics: aggregateSceneTopics(verdicts),
  };
}
