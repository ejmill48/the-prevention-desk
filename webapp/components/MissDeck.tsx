"use client";

import { useState, useSyncExternalStore } from "react";

import RunAutopsy from "@/components/RunAutopsy";
import { CitationLinks, CodebookNote, codebookLandings, hasCodebookLinks } from "@/components/CitationLinks";
import ShotControl from "@/components/ShotControl";
import {
  MISS_STORE_KEY,
  SHOT_LABELS,
  dueCount,
  dueEntries,
  groupByDomain,
  loadMissStore,
  loadSnapshot,
  localDay,
  reviewAnswer,
  saveMissStore,
  shotRank,
  snapshotCerts,
  type AutopsySnapshot,
  type MissStore,
  type Shot,
} from "@/lib/missdeck";
import { ANKI_EXPORT_FILENAME, buildAnkiExportText } from "@/lib/anki-export";
import { useAuth } from "@/lib/auth";
import { displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

/**
 * Due at the Desk — missed questions (IBS-5 home on the webapp):
 * the miss pile with its review run, plus the saved Run Autopsy
 * snapshots (COMP2-2), read in-portal only (Oct 20 boundary — no
 * print/save path). Device-local state, the
 * house pattern (the pile lives in pd_missdeck_v1 on this device,
 * shared with the static site on this origin). Storage reads ride
 * useSyncExternalStore with a raw-string cache, the DeskMarks shape.
 */

function subscribeMiss(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("pd-missdeck", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("pd-missdeck", onChange);
  };
}

interface MissView {
  store: MissStore;
  snaps: string[];
}
const EMPTY_VIEW: MissView = { store: {}, snaps: [] };
let viewCache: { raw: string; view: MissView } | null = null;

function readMissView(): MissView {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(MISS_STORE_KEY);
  } catch {
    raw = null;
  }
  const snapKey = snapshotCerts().sort().join(",");
  const cacheKey = `${raw ?? ""}|${snapKey}`;
  if (viewCache && viewCache.raw === cacheKey) return viewCache.view;
  let store: MissStore = {};
  if (raw) {
    try {
      store = JSON.parse(raw) as MissStore;
    } catch {
      store = {};
    }
  }
  const view: MissView = { store, snaps: snapKey ? snapKey.split(",") : [] };
  viewCache = { raw: cacheKey, view };
  return view;
}

function notifyMiss() {
  window.dispatchEvent(new Event("pd-missdeck"));
}

export default function MissDeck() {
  // R-7: the member's declared exam date drives the retention
  // target for every scheduling event this surface serves
  // (lib/retention-target.ts). Absent a profile/date, the deck
  // schedules at the standing target — the pre-fusion behavior.
  const { profile } = useAuth();
  const { store, snaps } = useSyncExternalStore(
    subscribeMiss,
    readMissView,
    () => EMPTY_VIEW,
  );
  const [today] = useState(() => localDay());
  const [run, setRun] = useState<{ queue: string[]; i: number } | null>(null);
  const [fb, setFb] = useState<{ correct: boolean; outcome: string; shot: Shot } | null>(null);
  // Call Your Shot drill state: the pick lands first; the reveal
  // waits for the one-tap mark, exactly one tap.
  const [pendingPick, setPendingPick] = useState<number | null>(null);
  const [openSnap, setOpenSnap] = useState<{ cert: string; snap: AutopsySnapshot } | null>(
    null,
  );

  const all = Object.keys(store).map((k) => ({ ...store[k], _key: k }));
  const due = dueEntries(store, today);
  const upcoming = all
    .filter((e) => e.due > today)
    .sort((a, b) => (a.due < b.due ? -1 : 1));

  const currentKey = run && run.i < run.queue.length ? run.queue[run.i] : null;
  const current = currentKey ? (all.find((e) => e._key === currentKey) ?? null) : null;

  function pick(j: number) {
    if (!current || fb || pendingPick !== null) return;
    // The pick is recorded — and nothing reveals yet. The mark
    // comes next (one tap), then the reveal in commitDrillShot.
    setPendingPick(j);
  }

  function commitDrillShot(shot: Shot) {
    if (!current || fb || pendingPick === null) return;
    const correct = pendingPick === current.answerIndex;
    const outcome = reviewAnswer(loadMissStore(), current._key, correct, today, {
      examDate: profile?.examDate ?? null,
    });
    if (!correct) {
      // A wrong drill re-answer re-arms the entry; the mark made on
      // this attempt rides the entry from here.
      const s2 = loadMissStore();
      if (s2[current._key]) {
        s2[current._key].shot = shot;
        saveMissStore(s2);
      }
    }
    setFb({ correct, outcome, shot });
    notifyMiss();
  }

  return (
    <section id="miss-deck" tabIndex={-1}>
      <div className="card">
        <span className="status">Due at the Desk</span>
        <h3>↻ Missed questions — your miss pile</h3>
        <p style={{ color: "var(--slate)" }}>
          Every miss from every graded run lands here automatically, with its SOURCE CHECK
          rationale. The pile is scheduled by FSRS-6, the spaced-repetition model that spaces
          each question from your own answer history: a correct re-answer pushes it further
          out, a miss brings it back sooner, and a question leaves the pile when your answers
          have spaced it a month or more out.
        </p>
        {/* D-3 (discoverability, passed at the seat Oct 25, 2026): the
            standing note anchors the family's head — the explanation
            precedes the encounters, as on the other wired surfaces. It
            replaces the answer-time note this deck carried before. */}
        {all.some((e) => hasCodebookLinks(e.citation)) ? (
          <CodebookNote landings={codebookLandings(all.map((e) => e.citation))} />
        ) : null}
        {all.length === 0 ? (
          <p style={{ color: "var(--slate)" }}>
            No missed questions yet. Finish any graded run — a sample, a system run, a sim — and
            its misses file themselves here. No manual step.
          </p>
        ) : current ? (
          <div>
            <p>
              <b>
                Review {run!.i + 1} of {run!.queue.length} · {current.domain}
              </b>{" "}
              <span style={{ color: "var(--slate)" }}>
                (missed {current.misses} {current.misses === 1 ? "time" : "times"})
              </span>
            </p>
            <p>{current.stem}</p>
            <div className="opts">
              {displayPermutation(`miss-deck:${current._key}`, current.options.length).map((j, di) => (
                <button
                  key={di}
                  type="button"
                  className={
                    "optbtn" +
                    (fb && j === current.answerIndex
                      ? " right"
                      : fb && j === pendingPick
                        ? " wrong"
                        : pendingPick === j
                          ? " picked"
                          : "")
                  } aria-pressed={pendingPick === j}
                  disabled={!!fb || pendingPick !== null}
                  onClick={() => pick(j)}
                >
                  <b>{String.fromCharCode(65 + di)}.</b> {current.options[j]}
                </button>
              ))}
            </div>
            {pendingPick !== null && !fb && <ShotControl onShot={commitDrillShot} />}
            {fb && (
              <div aria-live="polite">
                <p style={{ marginTop: 10 }}>
                  {current.citation && <span className="citechip">SOURCE CHECK</span>}{" "}
                  <b>{fb.correct ? "Correct. " : "Not quite. "}</b>
                  {remapOptionLetters(current.why, displayPermutation(`miss-deck:${current._key}`, current.options.length))}
                  {current.citation && !current.why.includes(current.citation) ? (
                    <i> ({current.citation})</i>
                  ) : null}
                </p>
                {current.citation ? (
                  <CitationLinks citation={current.citation} accentCert={current.cert} familyHasLinks={all.some((e) => hasCodebookLinks(e.citation))} />
                ) : null}
                <p>
                  You said: <b>{SHOT_LABELS[fb.shot]}</b>
                </p>
                <p style={{ color: "var(--slate)" }}>
                  {fb.outcome === "graduated"
                    ? "That one leaves the pile — your answers have spaced it a month or more out."
                    : fb.outcome === "advanced"
                      ? "Spaced further out — the scheduler sets its next due day from that answer; the pile below shows it."
                      : fb.outcome === "rearmed"
                        ? "Back soon — a miss brings the question back, and the scheduler re-spaces it from here."
                        : "Noted."}
                </p>
                <p>
                  <button
                    type="button"
                    className="gbtn"
                    onClick={() => {
                      setFb(null);
                      setPendingPick(null);
                      setRun((r) => (r ? { queue: r.queue, i: r.i + 1 } : r));
                    }}
                  >
                    {run!.i + 1 >= run!.queue.length ? "Finish the review" : "Next miss"} →
                  </button>
                </p>
              </div>
            )}
          </div>
        ) : (
          <div>
            {run && run.i >= run.queue.length && (
              <p role="status">
                <b>Review run complete.</b>{" "}
                {dueCount(store, today)
                  ? `${dueCount(store, today)} missed ${dueCount(store, today) === 1 ? "question is" : "questions are"} still due — run them again, or let the scheduler space them.`
                  : "The miss pile is clear for today — correct answers are what space a question out of the pile."}
              </p>
            )}
            <p>
              <b>{due.length} due now</b> · {all.length} in the pile
              {upcoming.length ? ` · next back ${upcoming[0].due} (${upcoming.length} waiting)` : ""}
            </p>
            {due.length > 0 && (
              <p>
                <button
                  type="button"
                  className="gbtn"
                  onClick={() => {
                    setFb(null);
                    setPendingPick(null);
                    setRun({ queue: due.map((e) => e._key), i: 0 });
                  }}
                >
                  ↻ Review the due misses ({due.length})
                </button>
              </p>
            )}
            {groupByDomain(
              [...all].sort(
                (a, b) => shotRank(a) - shotRank(b) || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0),
              ),
            ).map((g) => (
              <div key={g.domain}>
                <h4>{g.domain}</h4>
                {g.misses.map((e) => (
                  <p key={e._key}>
                    · {e.stem.length > 110 ? e.stem.slice(0, 110) + "…" : e.stem}{" "}
                    <span style={{ color: "var(--slate)" }}>
                      — {e.due <= today ? <b>due now</b> : `back ${e.due}`}
                    </span>
                  </p>
                ))}
              </div>
            ))}
            {/* Rail #45 (Oct 27, 2026): the one-way Anki export of the
                member's own pile. Built from the pile on this device
                at click time — nothing leaves through a server, and
                the scheduling stays at the Desk. */}
            <p style={{ marginTop: 14 }}>
              <button
                type="button"
                className="gbtn"
                onClick={() => {
                  const text = buildAnkiExportText(loadMissStore());
                  const url = URL.createObjectURL(
                    new Blob([text], { type: "text/plain;charset=utf-8" }),
                  );
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = ANKI_EXPORT_FILENAME;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                ⬇ Export the pile for Anki (.txt)
              </button>{" "}
              <span style={{ color: "var(--slate)" }}>
                One-way: your missed questions with their SOURCE CHECK citations, for Anki&apos;s
                text import. The scheduling stays here.
              </span>
            </p>
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <span className="status">Run Autopsy · weak-spot reports</span>
        <h3>🩺 My run autopsies</h3>
        {snaps.length === 0 ? (
          <p style={{ color: "var(--slate)" }}>
            No autopsies yet — finish any graded run and its Run Autopsy saves here, to read
            in your account.
          </p>
        ) : (
          snaps.map((sl) => {
            const s = loadSnapshot(sl);
            if (!s) return null;
            return (
              <p key={sl}>
                🩺 <b>{s.certName}</b> — {s.runLabel} · {s.score} / {s.total} · {s.misses.length}{" "}
                {s.misses.length === 1 ? "miss" : "misses"} · {s.dateStr} ·{" "}
                <a
                  href="#miss-deck"
                  onClick={(ev) => {
                    ev.preventDefault();
                    setOpenSnap({ cert: sl, snap: s });
                  }}
                >
                  Open the autopsy →
                </a>
              </p>
            );
          })
        )}
        {due.length > 0 && (
          <p>
            ↻{" "}
            <b>
              {due.length} missed {due.length === 1 ? "question is" : "questions are"} due at the
              Desk
            </b>{" "}
            — work the pile above.
          </p>
        )}
        {/* J-8 (Master List Entry 3088): the autopsy's tutor door is the
            canonical member door — ProfileDoorLink's knock opens the
            Dispatch box in place on every MissDeck surface (/profile ·
            /profile/progress · /flashcards). The bare "#ask-the-desk"
            fragment it replaces named the profile embed, whose mount the
            My Career doors build removed. */}
        {openSnap && (
          <RunAutopsy snap={openSnap.snap} full cert={openSnap.cert} tutorHref="/profile#ask-the-desk" />
        )}
      </div>
    </section>
  );
}
