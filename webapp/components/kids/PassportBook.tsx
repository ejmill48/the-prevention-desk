"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { KIDS_BADGES, KIDS_KEYS, type KidsBadge } from "@/lib/kids-progress";
import { SPOT_HAZARD_ROOMS } from "@/lib/kids";
import { TOUR_AREA_IDS } from "@/components/kids/StationTour";

/**
 * Junior Firefighter Passport — prompt Phase 9 (Dev Tranche 3).
 *
 * A visual stamp book that lives entirely on this device. It READS
 * the completion notes the room's own activities leave in this
 * browser (finishing a game, a lesson, the tour, the escape-plan
 * builder) and shows which of the ten Phase 9 stamps are earned.
 * It asks for nothing: no name, no account, no personal information
 * of any kind — and it makes no network calls. There are no
 * leaderboards and nothing to buy; stamps celebrate learning and
 * participation only. A printable badge sheet is offered through
 * the browser's print (the grown-up prints it; nothing is uploaded).
 */

interface Progress {
  loaded: boolean;
  spot: Record<string, string[]>;
  lessonsDone: string[];
  tourVisited: string[];
  escapePlanBuilt: boolean;
  simpleDone: Record<string, boolean>;
}

const EMPTY: Progress = {
  loaded: false,
  spot: {},
  lessonsDone: [],
  tourVisited: [],
  escapePlanBuilt: false,
  simpleDone: {},
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function loadProgress(): Progress {
  const spot = readJson<Record<string, string[]>>(KIDS_KEYS.spotHazard, {});
  const lessonsDone = readJson<string[]>(KIDS_KEYS.lessons, []);
  const tourVisited = readJson<string[]>(KIDS_KEYS.tour, []);
  const plan = readJson<{ cells?: Record<string, string> }>(KIDS_KEYS.escapePlan, {});
  const cells = Object.values(plan.cells ?? {});
  const escapePlanBuilt =
    cells.filter((c) => c === "exit").length >= 2 && cells.includes("meeting");
  const simpleDone: Record<string, boolean> = {};
  for (const key of [KIDS_KEYS.escapeChallenge, KIDS_KEYS.gearMatch, KIDS_KEYS.driveTruck, KIDS_KEYS.juniorInspector]) {
    try {
      simpleDone[key] = window.localStorage.getItem(key) === "done";
    } catch {
      simpleDone[key] = false;
    }
  }
  return { loaded: true, spot, lessonsDone, tourVisited, escapePlanBuilt, simpleDone };
}

function isEarned(badge: KidsBadge, p: Progress, earnedCount: number): boolean {
  switch (badge.signal) {
    case "tour-all":
      return TOUR_AREA_IDS.every((id) => p.tourVisited.includes(id));
    case "lesson-2":
      return p.lessonsDone.includes("lesson-2");
    case "escape-plan-built":
      return p.escapePlanBuilt;
    case "drive-done":
      return !!p.simpleDone[KIDS_KEYS.driveTruck];
    case "gear-done":
      return !!p.simpleDone[KIDS_KEYS.gearMatch];
    case "inspector-done":
      return !!p.simpleDone[KIDS_KEYS.juniorInspector];
    case "lesson-8":
      return p.lessonsDone.includes("lesson-8");
    case "kitchen-checked": {
      const kitchen = SPOT_HAZARD_ROOMS.find((r) => r.id === "kitchen");
      return !!kitchen && (p.spot.kitchen ?? []).length >= kitchen.hazards.length;
    }
    case "any-lesson":
      return p.lessonsDone.length >= 1;
    case "all-others":
      return earnedCount >= KIDS_BADGES.length - 1;
    default:
      return false;
  }
}

/* Progress is an outside system the render mirrors: loadProgress
   reads eight storage keys, so the snapshot is their raw values
   joined, read through useSyncExternalStore (empty on the server and
   through hydration), and the aggregate applies during the
   post-hydration re-render — the same first paint the mount effect
   produced. The subscription never fires; the snapshot is re-read on
   every render. */
const PROGRESS_KEYS = [
  KIDS_KEYS.spotHazard,
  KIDS_KEYS.lessons,
  KIDS_KEYS.tour,
  KIDS_KEYS.escapePlan,
  KIDS_KEYS.escapeChallenge,
  KIDS_KEYS.gearMatch,
  KIDS_KEYS.driveTruck,
  KIDS_KEYS.juniorInspector,
];
function subscribeNever(): () => void {
  return () => {};
}
function readProgressRaw(): string {
  return PROGRESS_KEYS.map((key) => {
    try {
      return window.localStorage.getItem(key) ?? "";
    } catch {
      return "";
    }
  }).join("\u0001");
}

export default function PassportBook() {
  const [progress, setProgress] = useState<Progress>(EMPTY);

  const progressRaw = useSyncExternalStore(subscribeNever, readProgressRaw, () => "");
  const [appliedRaw, setAppliedRaw] = useState<string | null>(null);
  if (appliedRaw !== progressRaw) {
    setAppliedRaw(progressRaw);
    // The empty string is the server snapshot alone; the client's
    // composite is never empty (eight values, joined), so this apply
    // runs exactly when a client snapshot is in hand.
    if (progressRaw) setProgress(loadProgress());
  }

  const others = KIDS_BADGES.filter((b) => b.signal !== "all-others");
  const earnedOthers = others.filter((b) => isEarned(b, progress, 0)).length;
  const earned = new Map(
    KIDS_BADGES.map((b) => [b.id, isEarned(b, progress, earnedOthers)]),
  );
  const earnedTotal = [...earned.values()].filter(Boolean).length;
  const allDone = earnedTotal >= KIDS_BADGES.length;

  return (
    <div className="kids-passport">
      <div className="kids-game-card">
        <p className="kids-game-emoji" aria-hidden="true">📕</p>
        <h2>My Junior Firefighter Passport</h2>
        <p className="kids-game-text" role="status">
          {progress.loaded
            ? `You have earned ${earnedTotal} of ${KIDS_BADGES.length} stamps on this device.`
            : "Opening your passport…"}
        </p>
        <p className="kids-game-text">
          Every stamp celebrates something you learned or practiced. There is
          no race and no score — earn them in any order, at your own pace.
          Your passport lives on this device only; nobody else can see it.
        </p>
        {allDone && (
          <div className="kids-feedback" role="status">
            <h3>🎓 You earned every stamp!</h3>
            <p>
              That makes you a Junior Fire Academy Graduate. Print your
              certificate to celebrate — and keep practicing your safety
              skills with your family.
            </p>
            <Link className="kids-btn" href="/start-here/kids-corner/certificate">
              🎓 Make your certificate
            </Link>
          </div>
        )}
      </div>

      <div className="kids-badge-grid kids-passport-print">
        {KIDS_BADGES.map((badge) => {
          const got = !!earned.get(badge.id);
          return (
            <article
              key={badge.id}
              className={`kids-badge-card${got ? " is-earned" : ""}`}
              aria-label={`${badge.name} — ${got ? "earned" : "not earned yet"}`}
            >
              <p className="kids-badge-emoji" aria-hidden="true">{badge.emoji}</p>
              <h3>{badge.name}</h3>
              <p>{badge.criteria}</p>
              {got ? (
                <p className="kids-badge-stamp">✔ STAMPED</p>
              ) : (
                <Link className="kids-btn kids-btn-plain" href={badge.href}>
                  Go earn it →
                </Link>
              )}
            </article>
          );
        })}
      </div>

      <div className="kids-game-controls kids-noprint">
        <button type="button" className="kids-btn" onClick={() => window.print()}>
          🖨️ Print my badge sheet
        </button>
        <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner">
          Back to Kids Corner
        </Link>
      </div>
      <p className="kids-game-fineprint">
        Printing uses your browser&apos;s print — the badge sheet is made on
        this device and is never uploaded. If this device&apos;s browser data
        is cleared, the stamps start over; the learning stays with you.
      </p>
    </div>
  );
}
