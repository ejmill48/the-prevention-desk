"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { Question } from "@/lib/types";
import {
  FREEZE_RULE_LINE,
  QOTD_STREAK_KEY,
  advanceStreak,
  readStreakRaw,
} from "@/lib/retention";
import { useAuth } from "@/lib/auth";

/**
 * Question of the Day — free content, answered client-side. The server picks
 * the day's question deterministically (lib/questions.qotdFor) and passes the
 * full question in; feedback + citation appear after the pick.
 *
 * Daily streak (the habit loop): answering stores {last, streak, picked, qid}
 * in localStorage under pd_qotd_streak_v1 — the ONE streak key on every
 * surface (the static site/app key; L1-06 unification). Reads migrate-read
 * the legacy un-versioned pd_qotd_streak key this webapp used to write.
 * A streak counts consecutive days ANSWERED (right or wrong — the
 * rep is the point). Any desk's card counts: one question a day, anywhere.
 * This is per-device by design; signup/login copy promises a streak, and this
 * is the surface that keeps that promise.
 *
 * RD-4 streak freeze: one missed day per calendar month is covered
 * automatically (lib/retention advanceStreak — identical semantics on
 * every surface). The rule prints on the streak chip itself below.
 */

const STREAK_KEY = QOTD_STREAK_KEY;

function dayStr(d: Date): string {
  // ONE CLOCK LAW (H3-02, Oct 19, 2026): the streak day IS the QOTD day —
  // the UTC epoch day the server used to pick the question (lib/questions
  // qotdFor), never the device-local calendar day. Keyed locally, one
  // question earned two streak days around the 5 PM PDT flip (it was the
  // same question on both). retention's dayNum/addDays already parse
  // these keys as UTC days, so producer and consumer now agree.
  return new Date(Math.floor(d.getTime() / 86400000) * 86400000).toISOString().slice(0, 10);
}

interface StreakState {
  last: string;
  streak: number;
  picked: number;
  qid: string;
  /** RD-4 freeze: month + day of the missed day the freeze covered. */
  fzMonth?: string | null;
  fzDay?: string | null;
}

function readStreak(): StreakState | null {
  try {
    const raw = readStreakRaw(localStorage);
    return raw ? (JSON.parse(raw) as StreakState) : null;
  } catch {
    return null;
  }
}

/**
 * The stored streak is an external store (localStorage), so it is read via
 * useSyncExternalStore — no setState-in-effect, and the server snapshot is
 * empty so hydration matches. The snapshot is cached on (raw value, day)
 * so it stays referentially stable between renders.
 */
interface StreakView {
  state: StreakState | null;
  today: string;
  yesterday: string;
}

const SERVER_VIEW: StreakView = { state: null, today: "", yesterday: "" };
let viewCache: { raw: string | null; day: string; view: StreakView } | null = null;

function readStreakView(): StreakView {
  const now = new Date();
  const today = dayStr(now);
  let raw: string | null = null;
  try {
    raw = readStreakRaw(localStorage);
  } catch {
    raw = null;
  }
  if (viewCache && viewCache.raw === raw && viewCache.day === today) return viewCache.view;
  const view: StreakView = {
    state: readStreak(),
    today,
    yesterday: dayStr(new Date(now.getTime() - 86400000)),
  };
  viewCache = { raw, day: today, view };
  return view;
}

function subscribeStreak(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export default function QotdWidget({ question, label }: { question: Question; label?: string }) {
  const { user, ready } = useAuth();
  const stored = useSyncExternalStore(subscribeStreak, readStreakView, () => SERVER_VIEW);
  const [pickedNow, setPickedNow] = useState<number | null>(null);
  const [streakNow, setStreakNow] = useState<number | null>(null);
  const [freezeNow, setFreezeNow] = useState(false);

  // Restore today's answer (this exact question) + the live streak.
  const s = stored.state;
  const restored =
    s && s.last === stored.today && s.qid === question.id && typeof s.picked === "number"
      ? s.picked
      : null;
  const picked = pickedNow ?? restored;
  const streak =
    streakNow ??
    (s && (s.last === stored.today || s.last === stored.yesterday) ? s.streak : null);
  const correct = picked !== null && picked === question.answerIndex;
  // RD-4: the freeze held this streak if today's answer covered
  // yesterday's miss — either just now, or on an earlier visit today.
  const freezeHeld =
    freezeNow || (s !== null && s.last === stored.today && s.fzDay === stored.yesterday);

  function answer(i: number) {
    setPickedNow(i);
    try {
      const today = dayStr(new Date());
      const prev = readStreak();
      const adv = advanceStreak(
        prev ? { last: prev.last, streak: prev.streak, fzMonth: prev.fzMonth, fzDay: prev.fzDay } : null,
        today,
      );
      localStorage.setItem(
        STREAK_KEY,
        JSON.stringify({
          // Persist the advance result verbatim: adv.state.last is the day
          // the streak stands on. advanceStreak is a no-op when the clock
          // has moved backwards, so storing `today` here would regress
          // `last` and manufacture a phantom gap (a phantom freeze spend
          // or reset) on the next on-time answer. (The lib types `last`
          // as string | null, but every advance returns a state standing
          // on a real day — the ?? today is unreachable, type-only.)
          last: adv.state.last ?? today,
          streak: adv.state.streak,
          picked: i,
          qid: question.id,
          fzMonth: adv.state.fzMonth,
          fzDay: adv.state.fzDay,
        } satisfies StreakState),
      );
      setStreakNow(adv.state.streak);
      setFreezeNow(adv.event === "freeze");
    } catch {
      // storage unavailable (private mode) — the answer still counts on screen
    }
  }

  return (
    <div className="qotd">
      <p className="qotd-label">{label ?? "❓ The Daily Size-Up"}</p>
      <p className="qotd-domain">{question.domain}</p>
      <p className="qotd-stem">{question.stem}</p>
      <div className="opts">
        {question.options.map((opt, i) => {
          const cls =
            picked === null
              ? "optbtn"
              : i === question.answerIndex
                ? "optbtn right"
                : i === picked
                  ? "optbtn wrong"
                  : "optbtn";
          return (
            <button
              key={i}
              type="button"
              className={cls}
              disabled={picked !== null}
              onClick={() => answer(i)}
            >
              <b>{String.fromCharCode(65 + i)}.</b> {opt}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="qotd-feedback" aria-live="polite">
          <p className={correct ? "fb-right" : "fb-wrong"}>
            {correct ? "Correct. " : `Not quite — the answer is ${String.fromCharCode(65 + question.answerIndex)}. `}
            {question.explanation}
          </p>
          {question.citation && <p className="cite">Reference: {question.citation}</p>}
          {streak !== null && streak > 0 && (
            <p className="streakline">
              🔥 {streak}-day streak — one question a day adds up. Come back tomorrow to keep it
              alive.
            </p>
          )}
          {streak !== null && streak > 0 && freezeHeld && (
            <p className="streakline">
              🧊 Freeze used — streak held at {streak}. Yesterday got covered; the chain is
              intact.
            </p>
          )}
          {streak !== null && streak > 0 && <p className="freezeline">{FREEZE_RULE_LINE}</p>}
          {/* Taste-Cutoff Pattern (Oct 18, 2026): the answered question's
              explanation + streak (the artifact) render first; the
              invitation follows, signed-out visitors only, in Eric's
              standard words — the same pattern as every other surface. */}
          {ready && !user && (
            <p className="taste-invite">
              <b>Like it? Sign up to become a member and join the team.</b>{" "}
              <Link className="btn" href="/signup">
                Join free
              </Link>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
