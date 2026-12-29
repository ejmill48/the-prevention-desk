"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CERTS } from "@/lib/certs";
import type { AttemptRecord } from "@/lib/types";
import {
  MISSION_DONE_LINE,
  MISSION_SIM_WINDOW_DAYS,
  composeMission,
  localDayStr,
  paceHoldsFromAttempts,
  readStreakRaw,
  utcDayStr,
  weakestFromAttempts,
  type MissionSegment,
} from "@/lib/retention";

/**
 * RD-1 — Today's Mission: one card that composes the day's session
 * (~10 minutes) from state that already exists — today's QOTD, the
 * weakest Tool Roll domain, the exam-date distance, and (PLUS, exam
 * near) a timed Sim block. One primary button starts the sequence;
 * each segment checks off as it's completed.
 *
 * Flashcards-due is deliberately NOT a segment here: the piles live on
 * the static site and in the app, which carry their own Mission cards.
 * Visitor state never reaches this component — the landing shows the
 * taste version (the free rep + the sample) instead; nothing here is
 * faked for a signed-out reader.
 */

function subscribeStreak(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

interface MissionView {
  today: string;
  utcToday: string;
  nowMs: number;
  qotdDone: boolean;
}

let missionCache: { key: string; view: MissionView } | null = null;

/**
 * The device view the Mission composes from: today's local day (for the
 * attempt-recency checks and the exam countdown, same formula as the
 * profile card), today's UTC day, and whether today's QOTD rep is
 * already in. Computed inside the snapshot getter — the one place a
 * client component may read the clock under the prerender rules (same
 * pattern as QotdWidget).
 *
 * ONE CLOCK LAW (H3-02 / L1-03): the streak's `last` is a UTC day key
 * (QotdWidget writes utcDayStr), so qotdDone compares it against the
 * UTC day — never the local day. Keyed locally, the Mission misreported
 * the QOTD rep for the whole 17:00–24:00 Pacific window every day. The
 * local day stays only for the attempt-recency checks it was meant for
 * (ranToday / simToday in the component body).
 */
function readMissionView(): MissionView {
  let raw: string | null = null;
  try {
    raw = readStreakRaw(localStorage);
  } catch {
    raw = null;
  }
  const today = localDayStr(new Date());
  const utcToday = utcDayStr(new Date());
  const key = `${raw ?? ""}|${today}|${utcToday}`;
  if (missionCache && missionCache.key === key) return missionCache.view;
  let qotdDone = false;
  if (raw) {
    try {
      qotdDone = (JSON.parse(raw) as { last?: string }).last === utcToday;
    } catch {
      qotdDone = false;
    }
  }
  const view: MissionView = { today, utcToday, nowMs: Date.now(), qotdDone };
  missionCache = { key, view };
  return view;
}

function hrefFor(seg: MissionSegment, weakestCert: string | null): string {
  switch (seg.kind) {
    case "qotd":
      return "/qotd";
    case "drill":
      return weakestCert ? `/practice/${weakestCert}` : "/products";
    case "sim":
      return "/practice/fi2/sim";
    default:
      return "/profile";
  }
}

export default function TodaysMission({
  attempts,
  examDate,
  plus,
}: {
  attempts: AttemptRecord[] | null;
  examDate: string | null;
  plus: boolean;
}) {
  const view = useSyncExternalStore(subscribeStreak, readMissionView, () => null);

  if (attempts === null || view === null) return null;

  const { today, nowMs, qotdDone } = view;
  const ranToday = attempts.some((a) => localDayStr(new Date(a.createdAt)) === today);
  const simToday = attempts.some(
    (a) => a.mode === "sim" && localDayStr(new Date(a.createdAt)) === today,
  );
  const weakest = weakestFromAttempts(attempts);
  const examDays = examDate
    ? Math.ceil((new Date(`${examDate}T12:00:00`).getTime() - nowMs) / 86_400_000)
    : null;
  const mission = composeMission({
    qotdDone,
    // A domain at 100% across the evidence is not a drag (F-GAME S2-1) —
    // the Mission only drills a real low.
    weakestDomain: weakest && weakest.pct < 100 ? weakest.domain : null,
    drillDone: ranToday,
    dueCount: null, // piles live on the site + app surfaces
    examDays,
    plusSim: plus && examDays !== null && examDays >= 0 && examDays <= MISSION_SIM_WINDOW_DAYS,
    simDone: simToday,
    paceHolds: paceHoldsFromAttempts(attempts),
  });
  const firstOpen = mission.segments.find((s) => !s.done);

  return (
    <div className="card mission-card" style={{ marginTop: 24 }}>
      <span className="status">Today&apos;s Mission</span>
      <h3>🎯 Today&apos;s Mission — about 10 minutes</h3>
      {mission.countdownLine && <p className="mission-count">{mission.countdownLine}</p>}
      <ul role="list" className="mission-segs">
        {mission.segments.map((seg) => (
          <li key={seg.kind} className={seg.done ? "seg done" : "seg"}>
            <span className="seg-box" aria-hidden="true">
              {seg.done ? "✓" : "○"}
            </span>
            {seg.done ? (
              <span>{seg.label}</span>
            ) : (
              <Link href={hrefFor(seg, weakest?.cert ?? null)}>{seg.label}</Link>
            )}
            {seg.kind === "drill" && weakest && (
              <span className="cite">
                {" "}
                · {CERTS[weakest.cert].short} — {weakest.pct}% across your runs
              </span>
            )}
          </li>
        ))}
      </ul>
      {mission.allDone ? (
        <p className="mission-done" role="status">
          {MISSION_DONE_LINE}
        </p>
      ) : (
        firstOpen && (
          <p style={{ marginTop: 12 }}>
            <Link className="btn" href={hrefFor(firstOpen, weakest?.cert ?? null)}>
              Start today&apos;s mission →
            </Link>
          </p>
        )
      )}
      {!weakest && (
        <p className="cite" style={{ marginTop: 10 }}>
          No runs yet — finish any free sample and the Mission starts composing itself around
          your weakest domain.
        </p>
      )}
    </div>
  );
}
