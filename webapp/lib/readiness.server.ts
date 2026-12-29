import type { AttemptRecord, CertSlug } from "./types";

/**
 * Tool Roll readiness — the SERVER port of the static app's PDReadiness
 * (files/app/app.js). AI Tutor Build Spec §2.2/§2.5: ONE implementation of
 * the readiness math, shared by the tutor and the profile, so the tutor can
 * never invent a sixth verdict. The verdict states are exactly the app's:
 *
 *   "No runs yet · Early days · On pass pace · Close — one domain is
 *    dragging · Not yet"
 *
 * Rules (mirrored from PDReadiness.compute):
 *  - Per-domain mastery aggregates every measured run's domain scores.
 *  - The verdict reads the LAST 3 measured runs' average percentage.
 *  - avg ≥ 75 with every domain ≥ 60% → "On pass pace"; avg ≥ 75 with one
 *    domain under 60 → "Close — one domain is dragging"; fewer than 3
 *    measured runs → "Early days"; below the line → "Not yet".
 *  - "Pace, not a promise" — the verdict reports standing, never odds.
 *
 * Parity adaptation: the app excludes PAUSED Timed Runs from "measured"
 * runs. Server attempts are written at grade time — a paused, unfinished
 * sim is never submitted and never becomes a row — so every stored attempt
 * is a measured run. scripts/readiness-parity.mjs proves verdict / avg /
 * weakest / per-domain parity against PDReadiness on recorded run sets.
 *
 * One server-side fence the app never needed (Scenario 1 audit F-1,
 * cured Oct 27, 2026): mode "inspection" attempts — Walk the Inspection
 * walks over one fixed building whose key the first grade's review
 * discloses — are NOT measured runs. They stay recorded and listed in
 * the Tool Roll as "Field Inspection"; they never enter this math.
 * lib/retention.ts paceHoldsFromAttempts carries the identical fence —
 * the two must never drift.
 *
 * Pure functions over AttemptRecord[] — the caller loads the rows (the
 * tutor reads them through lib/attempts.server.ts, own-rows only).
 */

export const VERDICT_STATES = [
  "No runs yet",
  "Early days",
  "On pass pace",
  "Close — one domain is dragging",
  "Not yet",
] as const;

export type VerdictState = (typeof VERDICT_STATES)[number];

export interface ReadinessDomain {
  domain: string;
  correct: number;
  total: number;
  pct: number; // 0–100
}

export interface ReadinessSummary {
  cert: CertSlug | null;
  /** Attempts considered (the input set, after any cert filter and
   *  the inspection mode fence). */
  runs: number;
  /** Runs counting toward the verdict — on the server, every graded
   *  non-inspection run. */
  measuredRuns: number;
  /** Per-domain mastery across measured runs, weakest first. */
  domains: ReadinessDomain[];
  weakest: ReadinessDomain | null;
  /** Mean pct of the last 3 measured runs (0 when there are none). */
  last3Avg: number;
  bestPct: number;
  verdict: VerdictState;
  /** The app's plain-language detail line, surface names adapted. */
  detail: string;
}

function summarize(attempts: AttemptRecord[], cert: CertSlug | null): ReadinessSummary {
  // The mode fence (Scenario 1 audit F-1, cured Oct 27, 2026): a Walk
  // the Inspection walk replays one fixed, disclosed key, so it is a
  // practice walk, not a measurement — excluded from the last-3
  // average, the run counts, the best, and the per-domain mastery pool
  // alike. The attempts themselves are untouched: they remain in the
  // member's history and the profile Tool Roll as "Field Inspection".
  //
  // Chronological, oldest first — the app's store appends in run order.
  const runs = attempts
    .filter((a) => a.mode !== "inspection")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const measured = runs;

  const agg = new Map<string, { correct: number; total: number }>();
  for (const r of measured) {
    for (const d of r.domainScores) {
      const v = agg.get(d.domain) ?? { correct: 0, total: 0 };
      v.correct += d.correct;
      v.total += d.total;
      agg.set(d.domain, v);
    }
  }
  const domains: ReadinessDomain[] = [...agg.entries()]
    .map(([domain, v]) => ({
      domain,
      correct: v.correct,
      total: v.total,
      pct: v.total ? Math.round((100 * v.correct) / v.total) : 0,
    }))
    .sort((a, b) => a.pct - b.pct);
  const weakest = domains.length ? domains[0] : null;

  const last3 = measured.slice(-3);
  const last3Avg = last3.length
    ? Math.round(last3.reduce((a, r) => a + r.pct, 0) / last3.length)
    : 0;
  const bestPct = runs.reduce((m, r) => Math.max(m, r.pct), 0);

  let verdict: VerdictState;
  let detail: string;
  if (!runs.length) {
    verdict = "No runs yet";
    detail =
      "Take an Exam System run or the Timed Run and this turns into your Tool Roll readout — per-domain results and a plain-language verdict.";
  } else if (measured.length < 3) {
    verdict = "Early days";
    detail = `Only ${measured.length} measured run${measured.length > 1 ? "s" : ""} in — the verdict firms up at 3 runs. Best so far: ${bestPct}%.`;
  } else if (last3Avg >= 75 && (!weakest || weakest.pct >= 60)) {
    verdict = "On pass pace";
    detail =
      `Your last 3 runs average ${last3Avg}% — at or above the scaled-75 line. That is pace, not a promise: keep the reps going` +
      (weakest ? ` and keep an eye on ${weakest.domain} (${weakest.pct}%).` : ".");
  } else if (last3Avg >= 75 && weakest && weakest.pct < 60) {
    verdict = "Close — one domain is dragging";
    detail = `Your recent average is at pass pace (${last3Avg}%), but ${weakest.domain} sits at ${weakest.pct}% across your runs. Shore that up and the average takes care of itself.`;
  } else {
    verdict = "Not yet";
    detail =
      (weakest
        ? `Your weakest domain is ${weakest.domain} (${weakest.pct}% across your runs). `
        : `Your last ${last3.length} runs average ${last3Avg}%. `) +
      "Run it again and watch the number — that is the whole system.";
  }

  return {
    cert,
    runs: runs.length,
    measuredRuns: measured.length,
    domains,
    weakest,
    last3Avg,
    bestPct,
    verdict,
    detail,
  };
}

/** Readiness for one cert from the user's attempts (any input order). */
export function readinessForCert(attempts: AttemptRecord[], cert: CertSlug): ReadinessSummary {
  return summarize(
    attempts.filter((a) => a.cert === cert),
    cert,
  );
}

/** Readiness across every cert the user has attempted. */
export function readinessOverall(attempts: AttemptRecord[]): ReadinessSummary {
  return summarize(attempts, null);
}

/**
 * The compact readiness block the tutor quotes. Deterministic text built
 * from the summary — the model receives THESE numbers and words, and the
 * verdict line is the Tool Roll's own, never a fresh judgment.
 */
export function readinessContext(summary: ReadinessSummary): string {
  const lines: string[] = [];
  lines.push(
    `Tool Roll readiness${summary.cert ? ` (${summary.cert})` : ""}: verdict "${summary.verdict}". ` +
      `${summary.measuredRuns} measured run(s); last-3 average ${summary.last3Avg}%; best ${summary.bestPct}%.`,
  );
  if (summary.domains.length) {
    lines.push(
      "Per-domain results (weakest first): " +
        summary.domains.map((d) => `${d.domain} ${d.pct}% (${d.correct}/${d.total})`).join("; ") +
        ".",
    );
  }
  lines.push(`Tool Roll detail: ${summary.detail}`);
  return lines.join("\n");
}
