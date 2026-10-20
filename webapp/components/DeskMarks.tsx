"use client";

import { useEffect, useSyncExternalStore } from "react";
import { CERTS } from "@/lib/certs";
import type { AttemptRecord } from "@/lib/types";
import {
  MARK_DEFS,
  domainMarkName,
  localDayStr,
  marksFromAttempts,
  readStreakRaw,
  type EarnedMark,
} from "@/lib/retention";

/**
 * RD-3 — Desk Marks: the milestone strip on the profile. Marks are
 * computed from real evidence only — graded attempts (server history),
 * the on-device QOTD streak, and (on the site/app) flashcard piles.
 * Earned marks are permanent: the first-earned date is kept on this
 * device under pd_marks_v1 and never un-earns. Unearned marks show as
 * outline teasers with the honest requirement — no points, no totals,
 * nothing comparative, nothing shown to anyone else.
 */

const MARKS_KEY = "pd_marks_v1";
const EMPTY: Record<string, string> = {};

let marksCache: { raw: string | null; view: Record<string, string> } | null = null;

function subscribeMarks(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("pd-marks", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("pd-marks", onChange);
  };
}

function readMarksView(): Record<string, string> {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(MARKS_KEY);
  } catch {
    raw = null;
  }
  if (marksCache && marksCache.raw === raw) return marksCache.view;
  let view: Record<string, string> = {};
  if (raw) {
    try {
      view = JSON.parse(raw) as Record<string, string>;
    } catch {
      view = {};
    }
  }
  marksCache = { raw, view };
  return view;
}

interface MarkView {
  id: string;
  name: string;
  caption: string;
  earnedOn: string | null;
  accent: string;
  plus?: boolean;
}

function fmtDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function ShieldMark({ earned, accent }: { earned: boolean; accent: string }) {
  return (
    <svg viewBox="0 0 240 240" width="34" height="34" aria-hidden="true" focusable="false">
      <path
        d="M120 10 C157 10 191 24 204 42 L204 115 C204 171 168 207 120 226 C72 207 36 171 36 115 L36 42 C49 24 83 10 120 10 Z"
        fill={earned ? accent : "none"}
        stroke={earned ? accent : "#b9b0a0"}
        strokeWidth="14"
      />
      {earned && (
        <path
          d="M88 204 V138 C88 110 102 84 120 84 C138 84 152 110 152 138 V204 Z"
          fill="#F7F4EE"
        />
      )}
    </svg>
  );
}

export default function DeskMarks({
  attempts,
  plus,
}: {
  attempts: AttemptRecord[] | null;
  plus: boolean;
}) {
  const persisted = useSyncExternalStore(subscribeMarks, readMarksView, () => EMPTY);

  // Marks the current evidence earns, with their true dates.
  const candidates: EarnedMark[] = attempts ? marksFromAttempts(attempts) : [];

  // Persist first-earned dates (external-system write only; the
  // pd-marks event re-reads the store through the subscription).
  useEffect(() => {
    if (!attempts) return;
    const fresh: EarnedMark[] = marksFromAttempts(attempts);
    try {
      const raw = readStreakRaw(localStorage);
      if (raw) {
        const s = JSON.parse(raw) as { streak?: number };
        if (typeof s.streak === "number" && s.streak >= 7) {
          fresh.push({ id: "streak7", earnedOn: localDayStr(new Date()) });
        }
      }
    } catch {
      // no streak record on this device — the mark simply isn't earned here
    }
    let merged: Record<string, string> = {};
    try {
      const raw = localStorage.getItem(MARKS_KEY);
      if (raw) merged = JSON.parse(raw) as Record<string, string>;
    } catch {
      merged = {};
    }
    let changed = false;
    for (const c of fresh) {
      if (!merged[c.id]) {
        merged[c.id] = c.earnedOn;
        changed = true;
      }
    }
    if (changed) {
      try {
        localStorage.setItem(MARKS_KEY, JSON.stringify(merged));
        window.dispatchEvent(new Event("pd-marks"));
      } catch {
        // private mode — marks still render from this session's evidence
      }
    }
  }, [attempts]);

  if (attempts === null) return null;

  // Earned view: candidates supply true dates; the persisted record
  // wins wherever it already holds one (permanence — a mark never
  // un-earns even if the underlying history later changes).
  const earned: Record<string, string> = {};
  for (const c of candidates) earned[c.id] = c.earnedOn;
  for (const [id, day] of Object.entries(persisted)) earned[id] = day;
  // The streak mark's candidate is computed in the effect (storage
  // read); until it lands in `persisted` it may flash unearned once —
  // after the first persist it is permanent. Attempt marks never wait.

  const views: MarkView[] = MARK_DEFS.map((def) => ({
    id: def.id,
    name: def.name,
    caption:
      def.id === "deck-cleared"
        ? "Sort a full deck into the Know pile — decks live on the flashcards page and in the app."
        : def.caption,
    earnedOn: earned[def.id] ?? null,
    accent: "var(--ember)",
    plus: def.plus,
  }));
  // Domain Leveled marks — one per (cert, domain) the evidence levels.
  const domainViews: MarkView[] = Object.keys(earned)
    .filter((id) => id.startsWith("domain:"))
    .sort()
    .map((id) => {
      const [, cert, ...rest] = id.split(":");
      const domain = rest.join(":");
      const certAccent =
        cert && cert in CERTS ? CERTS[cert as keyof typeof CERTS].accent : "#B3271E";
      return {
        id,
        name: domainMarkName(domain),
        caption: "Domain at the Desk Check mastery line — 75% across 10+ questions.",
        earnedOn: earned[id] ?? null,
        accent: certAccent,
      };
    });
  const all = [...views, ...domainViews];
  const earnedCount = views.filter((v) => v.earnedOn).length;

  return (
    <div className="card" style={{ marginTop: 24 }}>
      <span className="status">Desk Marks</span>
      <h3>🛡️ Your service record at the Desk</h3>
      <p className="cite" style={{ marginTop: 2 }}>
        Marks fill in as the work lands — graded runs, streaks, finished sims, domains leveled.
        They never un-earn and nobody else sees them. {earnedCount} of {views.length} core marks
        earned so far.
      </p>
      <ul className="marks-strip">
        {all.map((v) => {
          const lockedTeaser = !v.earnedOn && v.plus && !plus;
          return (
            <li key={v.id} className={v.earnedOn ? "dmark earned" : "dmark"}>
              <ShieldMark earned={!!v.earnedOn} accent={v.accent} />
              <span className="mark-name">
                {lockedTeaser ? "🔒 " : ""}
                {v.name}
              </span>
              <span className="mark-cap">
                {v.earnedOn ? `Earned ${fmtDay(v.earnedOn)}` : v.caption}
              </span>
            </li>
          );
        })}
      </ul>
      {domainViews.length === 0 && (
        <p className="cite" style={{ marginTop: 10 }}>
          One more fills in on its own: <b>Domain Leveled</b> — a domain at 75% or better across
          10+ answered questions earns its own mark here, in that track&apos;s color.
        </p>
      )}
    </div>
  );
}
