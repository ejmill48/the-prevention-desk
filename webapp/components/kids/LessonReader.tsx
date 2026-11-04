"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { HostPortrait } from "@/components/kids/KidsArt";
import { LESSONS, type KidsLesson } from "@/lib/kids-lessons";
import { KIDS_KEYS } from "@/lib/kids-progress";
import {
  LESSON5_BAND_A_ACTIVITY,
  LESSON5_BAND_A_POINTER,
  LESSON5_BAND_A_PRECURSOR,
} from "@/lib/kids-bands";
import { useKidsBand } from "@/components/kids/useKidsBand";

/**
 * Lesson reader — Fire Safety Academy (prompt Phase 8; Tranche 3).
 *
 * PUBLISHED SURFACE (the Oct 26, 2026 flip; reader conformed
 * Oct 27, 2026, SF-2/G-7): these lessons passed the Academy's
 * expert accuracy review and stand published in the data and on
 * the page; no audio exists or is claimed — the Listen
 * buttons use the device's own speech synthesis to read the same
 * script that is printed on screen as the lesson's transcript and
 * captions (Phase 8: captions + transcript ride with every lesson).
 *
 * Interaction: review questions are tap-to-answer with kind,
 * explanatory feedback — no scores, no fail state; a wrong answer
 * explains and the child tries again. Completing the lesson is a
 * grown-up-and-child tap that leaves only the lesson id in this
 * browser's local storage, which the Passport reads on this
 * device. No answers are stored or sent anywhere.
 */
/* Subscribing is a no-op: the lessons record changes only through
   this reader's own markDone(), and the snapshot is re-read on every
   render — useSyncExternalStore is used for its server/hydration
   snapshot discipline, not for change events. */
function subscribeNever(): () => void {
  return () => {};
}
function readLessonsRaw(): string | null {
  try {
    return window.localStorage.getItem(KIDS_KEYS.lessons);
  } catch {
    return null;
  }
}
function readClientReady(): boolean {
  return true;
}
function readServerNotReady(): boolean {
  return false;
}

export default function LessonReader({ lesson }: { lesson: KidsLesson }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  /* Age framework (Academy Stage 1, design §2.2): on a device
     where a grown-up has selected Band A (Little Explorers,
     3–5), lessons are listen/read-along — no review questions
     are served — and Lesson 5's speaking script (the rehearsal)
     is not served; its precursor stands in its place. With no
     band selected, or Band B/C, the lesson renders exactly as
     built. The band is the grown-up's device-local choice
     (lib/kids-bands.ts); nothing about a child is read or sent.
     SF-1 cure (Stage 1 Audit §1.1; Secretary work-through G-6,
     Oct 27, 2026): under Band A, Lesson 5's narration ¶4 — the
     pointer at the withheld script — serves as the
     LESSON5_BAND_A_POINTER variant, and its completion activity
     as the LESSON5_BAND_A_ACTIVITY variant. The narration is
     shaped once into servedScript below, which feeds both the
     printed script and the Listen transcript, so print and audio
     carry the same text. The passed data file is never edited. */
  const { band } = useKidsBand();
  const bandA = band === "A";

  // The completed-lessons list mirrors an outside system: its raw
  // record is read through useSyncExternalStore (empty on the server
  // and through hydration) and this lesson's done flag is applied
  // during the post-hydration re-render — the same first paint the
  // mount effect produced. Switching lessons re-reads in the same
  // commit. Client-readiness rides the same mechanism: false through
  // hydration, true from that re-render on, where setLoaded(true) used
  // to land; markDone's own write parses to the same flag.
  const loaded = useSyncExternalStore(subscribeNever, readClientReady, readServerNotReady);
  const storedRaw = useSyncExternalStore(subscribeNever, readLessonsRaw, () => null);
  const [appliedFor, setAppliedFor] = useState<{ id: string; raw: string | null } | null>(null);
  if (!appliedFor || appliedFor.id !== lesson.id || appliedFor.raw !== storedRaw) {
    setAppliedFor({ id: lesson.id, raw: storedRaw });
    try {
      const parsed = storedRaw ? (JSON.parse(storedRaw) as string[]) : [];
      setDone(Array.isArray(parsed) && parsed.includes(lesson.id));
    } catch {
      setDone(false);
    }
  }

  const speak = useCallback((text: string) => {
    try {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch {
      /* the script is printed in full on the page */
    }
  }, []);

  const markDone = () => {
    try {
      const raw = window.localStorage.getItem(KIDS_KEYS.lessons);
      const parsed = raw ? (JSON.parse(raw) as string[]) : [];
      const list = Array.isArray(parsed) ? parsed : [];
      if (!list.includes(lesson.id)) {
        window.localStorage.setItem(KIDS_KEYS.lessons, JSON.stringify([...list, lesson.id]));
      }
    } catch {
      /* marking is a device nicety, not a dependency */
    }
    setDone(true);
  };

  const idx = LESSONS.findIndex((l) => l.id === lesson.id);
  const prev = idx > 0 ? LESSONS[idx - 1] : null;
  const next = idx >= 0 && idx < LESSONS.length - 1 ? LESSONS[idx + 1] : null;
  /* SF-1 (audit §1.1): under Band A, Lesson 5's pointer paragraph
     is served in its Band A variant. Shaping happens once, here,
     so the printed script and the Listen transcript — both built
     from servedScript — can never diverge. For every other lesson
     and every other band state, servedScript IS lesson.script. */
  const servedScript =
    bandA && lesson.rehearsal
      ? lesson.script.map((para) =>
          para.includes("Below is the script to practice")
            ? LESSON5_BAND_A_POINTER
            : para,
        )
      : lesson.script;
  const fullScript = `${lesson.title}. ${servedScript.join(" ")}`;

  return (
    <div className="kids-lesson">
      <p className="kids-draft-banner" role="note">
        🎧 Read along on screen, or tap Listen — this lesson has not
        been recorded yet; the Listen buttons read it aloud with your
        device&apos;s voice, the same words you see on the page.
      </p>

      <div className="kids-game-card">
        <p className="kids-game-emoji" aria-hidden="true">{lesson.hostEmoji}</p>
        <h2>Lesson {lesson.number}: {lesson.title}</h2>
        <div className="kids-host">
          <HostPortrait host={lesson.host} />
          <p className="kids-game-text">
            With {lesson.host} · {lesson.ageGroup}
          </p>
        </div>
        <div className="kids-game-controls">
          <button type="button" className="kids-btn kids-btn-listen" onClick={() => speak(fullScript)}>
            🔊 Listen to the whole lesson
          </button>
        </div>

        <div className="kids-lesson-script">
          {servedScript.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {lesson.rehearsal && !bandA && (
          <div className="kids-lesson-rehearsal">
            <h3>📞 Practice the words (with a toy phone — never a real call)</h3>
            {lesson.rehearsal.map((line, i) => (
              <p key={i}>
                <b>{line.speaker}:</b> “{line.line}”
              </p>
            ))}
          </div>
        )}

        {lesson.rehearsal && bandA && (
          <div className="kids-lesson-rehearsal kids-band-note">
            <h3>🐣 For Little Explorers (ages 3–5)</h3>
            <p>{LESSON5_BAND_A_PRECURSOR}</p>
          </div>
        )}
      </div>

      <div className="kids-game-card">
        {!bandA && (
          <>
            <h2>🤔 Review questions</h2>
            {lesson.questions.map((q, qi) => {
          const picked = answers[qi];
          return (
            <div key={qi} className="kids-lesson-question">
              <h3>{q.prompt}</h3>
              <div className="kids-choice-list">
                {q.choices.map((choice, ci) => {
                  const isPicked = picked === ci;
                  return (
                    <button
                      key={ci}
                      type="button"
                      className={`kids-choice-btn${isPicked && choice.correct ? " is-correct" : ""}`}
                      aria-pressed={isPicked}
                      onClick={() => setAnswers({ ...answers, [qi]: ci })}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
              {picked !== undefined && (
                <p className="kids-lesson-feedback" role="status">
                  {q.choices[picked].feedback}
                </p>
              )}
            </div>
          );
            })}
          </>
        )}

        <div className="kids-lesson-activity">
          <h3>🎒 Completion activity — do it together</h3>
          <p>{bandA && lesson.rehearsal ? LESSON5_BAND_A_ACTIVITY : lesson.activity}</p>
        </div>

        {loaded && done ? (
          <p className="kids-game-progress" role="status">
            ✔ This lesson is marked finished on this device — nice work,
            safety hero!
          </p>
        ) : (
          <div className="kids-game-controls">
            <button type="button" className="kids-btn" onClick={markDone}>
              ⭐ We finished this lesson together
            </button>
          </div>
        )}

        <div className="kids-game-controls">
          {prev && (
            <Link className="kids-btn kids-btn-plain" href={`/start-here/kids-corner/lessons/${prev.id}`}>
              ← Lesson {prev.number}: {prev.title}
            </Link>
          )}
          {next && (
            <Link className="kids-btn kids-btn-plain" href={`/start-here/kids-corner/lessons/${next.id}`}>
              Lesson {next.number}: {next.title} →
            </Link>
          )}
          <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner/passport">
            📕 My Passport
          </Link>
        </div>
      </div>

      <section className="kids-grownups" aria-label="For grown-ups: about this draft lesson">
        <h2>For grown-ups</h2>
        <p>
          <b>Objectives:</b> {lesson.objectives}
        </p>
        <p>
          <b>Sources:</b> {lesson.sources}
        </p>
        <p className="kids-fineprint">
          Status: PUBLISHED ({lesson.version}). Narration scripts have
          passed the Academy&apos;s expert accuracy pass; no audio has been produced or
          is claimed. Marking a lesson finished stores only the lesson&apos;s
          name in this browser, on this device.
        </p>
      </section>
    </div>
  );
}
