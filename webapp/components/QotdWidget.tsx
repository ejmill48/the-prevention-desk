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
import { useHydrated } from "@/lib/use-hydrated";
import { displayIndexOf, displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

/**
 * The Daily Size-Up — free content, answered client-side. The server picks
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
 *
 * Gate-at-submit conform (Eric's ruling via the seat, Oct 30, 2026:
 * REQUIRE SIGN-IN TO SUBMIT on the Daily Size-Up): a signed-out
 * visitor may view and TRY the question — their pick registers as a
 * try, in the neutral .picked style — but the graded act (the
 * reveal, the streak advance) does not run for them. Their pick is
 * carried to the submission door (POST /api/qotd/submit), which
 * refuses it 401 — the API is the gate; this client state is its
 * courtesy copy — and in place of the reveal they meet the honest
 * state line routing them to sign-in (the OE-4 form: a state line
 * that routes, not just informs). A signed-in member's pick runs
 * exactly the path it always has (local grade + device streak),
 * with the graded submission also recorded at the door. The
 * signed-out answer-no-longer-reveals change retires the old
 * taste-invite block below the reveal: its invitation is carried
 * now by the submit line, in the position the ruling created.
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

/**
 * Carry a pick to the graded-submission door. Fire-and-forget by
 * design: a signed-in member's completion is the local path below
 * and never waits on this call; a signed-out visitor's call is the
 * gate being exercised (it answers 401) while the line renders from
 * the client auth state regardless of the response.
 */
function submitToGate(picked: number): void {
  try {
    void fetch("/api/qotd/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ picked }),
    }).catch(() => {
      // The door being unreachable never changes what the visitor
      // sees: signed-in completion is local; signed-out meets the
      // line from the auth state, not from this response.
    });
  } catch {
    // fetch itself unavailable — same reasoning as above.
  }
}

export default function QotdWidget({ question, label, note }: { question: Question; label?: string; note?: string }) {
  const { user, ready } = useAuth();
  const stored = useSyncExternalStore(subscribeStreak, readStreakView, () => SERVER_VIEW);
  const [pickedNow, setPickedNow] = useState<number | null>(null);
  const [triedNow, setTriedNow] = useState<number | null>(null);
  const [streakNow, setStreakNow] = useState<number | null>(null);
  const [freezeNow, setFreezeNow] = useState(false);

  // Restore today's answer (this exact question) + the live streak.
  const s = stored.state;
  const restored =
    s && s.last === stored.today && s.qid === question.id && typeof s.picked === "number"
      ? s.picked
      : null;
  const picked = pickedNow ?? restored;
  // Gate-at-submit: a signed-out visitor's pick is a TRY. A stored
  // pick from an earlier visit today reads as their try too (never
  // as the reveal — the graded result is a member's state now).
  const hydrated = useHydrated();
  const signedOut = hydrated && ready && !user;
  const tryPick = signedOut ? (triedNow ?? restored) : null;
  const streak =
    streakNow ??
    (s && (s.last === stored.today || s.last === stored.yesterday) ? s.streak : null);
  const correct = picked !== null && picked === question.answerIndex;
  // RD-4: the freeze held this streak if today's answer covered
  // yesterday's miss — either just now, or on an earlier visit today.
  const freezeHeld =
    freezeNow || (s !== null && s.last === stored.today && s.fzDay === stored.yesterday);

  function answer(i: number) {
    // The graded act waits for the auth answer: until `ready`, a
    // pick is neither a try nor a submission (auth resolves on
    // mount; a click inside that beat simply does not take).
    if (!ready) return;
    if (!user) {
      // Signed-out: the pick is a TRY. It is carried to the
      // submission door (which refuses it — the API is the gate),
      // and the visitor meets the sign-in line in place of the
      // reveal. No correctness, no explanation, no streak write.
      setTriedNow(i);
      submitToGate(i);
      return;
    }
    // Signed-in: the graded submission is recorded at the door,
    // and the member's own path runs exactly as it always has —
    // local grade, device streak, nothing waiting on the network.
    submitToGate(i);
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
      {note && <p className="fine" style={{ marginTop: 2 }}>{note}</p>}
      <p className="qotd-domain">{question.domain}</p>
      <p className="qotd-stem">{question.stem}</p>
      <div className="opts">
        {/* Increment 199: deterministic display permutation, seed
         * shared with DailyBoard/home/archive so letters agree;
         * pick stays in original bank index space. */}
        {displayPermutation(`qotd:${question.id}`, question.options.length).map((i, di) => {
          const opt = question.options[i];
          // Signed-out: the try renders in the neutral .picked style
          // — a selection, carrying no right/wrong signal. Signed-in:
          // the graded classes, exactly as before.
          const cls = signedOut
            ? i === tryPick
              ? "optbtn picked"
              : "optbtn"
            : picked === null
              ? "optbtn"
              : i === question.answerIndex
                ? "optbtn right"
                : i === picked
                  ? "optbtn wrong"
                  : "optbtn";
          return (
            <button
              key={di}
              type="button"
              className={cls}
              disabled={signedOut ? tryPick !== null : picked !== null}
              onClick={() => answer(i)}
            >
              <b>{String.fromCharCode(65 + di)}.</b> {opt}
            </button>
          );
        })}
      </div>
      {!signedOut && picked !== null && (
        <div className="qotd-feedback" aria-live="polite">
          <p className={correct ? "fb-right" : "fb-wrong"}>
            {correct ? "Correct. " : `Not quite — the answer is ${String.fromCharCode(65 + displayIndexOf(displayPermutation(`qotd:${question.id}`, question.options.length), question.answerIndex))}. `}
            {remapOptionLetters(question.explanation, displayPermutation(`qotd:${question.id}`, question.options.length))}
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
        </div>
      )}
      {/* The signed-out try state (gate-at-submit conform, Oct 30,
          2026): in place of the reveal, the honest state line in the
          OE-4 form — it routes, not just informs: what a submission
          is, what it takes, and the two doors (sign in · join free).
          It renders only AFTER a try — never as a wall in front of
          the question. (The Oct 18 taste-invite that used to render
          here for signed-out visitors is retired by the same ruling:
          a signed-out visitor no longer reaches an answered state
          for it to follow; its invitation is carried by this line,
          in the submit position.) */}
      {signedOut && tryPick !== null && (
        <div className="qotd-feedback" aria-live="polite">
          <p>
            ✍️ That&apos;s a try, not a submission. The answer, the why, and your
            streak land when you submit — and submitting takes a free account.
          </p>
          <p>
            <Link className="btn" href="/login">
              Sign in
            </Link>{" "}
            <Link href="/signup">Join free</Link>
          </p>
        </div>
      )}
    </div>
  );
}
