"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { renderInlineText } from "@/lib/companion-render";
import { useBaseline } from "@/lib/baseline";
import {
  INTRO2_AUDIO_DIRECTION,
  INTRO2_AUDIO_END,
  INTRO2_AUDIO_SCRIPT,
  INTRO2_AUDIO_TITLE,
  INTRO2_CHECK_ITEMS,
  INTRO2_GOAL_PROMPT_KEY,
  INTRO2_HONEST_CENTER,
  INTRO2_JPRS,
  INTRO2_LESSONS,
  INTRO2_MISCONCEPTION_LEDGER,
  INTRO2_NEXT_STEPS,
  INTRO2_PATTERN_LINE,
  INTRO2_STAGES,
  INTRO2_TITLE,
  INTRO2_UNIT_SLUG,
  STAGE1_BASELINE_INTRO,
  STAGE1_BASELINE_QUESTIONS,
  STAGE1_GOAL_HEADING,
  STAGE1_GOAL_NOTE,
  STAGE1_GOAL_PROMPT,
  STAGE1_WELCOME,
  STAGE3_ADDITIONS_HEADING,
  STAGE3_BENCH_MAP,
  STAGE3_DEEP_DIVE,
  STAGE3_EXAM_MIRROR,
  STAGE3_FRAME,
  STAGE3_PROVENANCE,
  STAGE3_STANDARD_CENTER,
  STAGE3_TEXTBOOK,
  STAGE3_WA,
  STAGE4_STANDARD,
  STAGE7_BASELINE_BODY,
  STAGE7_BASELINE_HEADING,
  STAGE7_INTRO,
  STAGE7_ITEM5,
  STAGE7_MISS_ROUTING,
  type Intro2NotePrompt,
} from "@/lib/intro2";
import { INTRO_AUDIO } from "@/lib/intro-media";
import IntroAudioPlayer from "./IntroAudioPlayer";
import { GOAL_UNAVAILABLE_LINE, NotebookPromptEditor } from "./Intro1Notes";
import Intro2Notes from "./Intro2Notes";
import Intro2Scenario from "./Intro2Scenario";
import Intro2Games from "./Intro2Games";
import Intro2Flashcards from "./Intro2Flashcards";

/**
 * INTRO 2 — Firefighter II Foundations: the unit face, the
 * intro family's second-unit mount. The printed pattern IS
 * the structure — the eight stages walk Understand → Explore
 * → Decide → Practice → Explain → Prove → Remember in the
 * draft's own order, and every authored string renders
 * verbatim from lib/intro2.ts (Eric's SME pass, Nov 4, 2026;
 * its scenario, games, and cards libs ride beside it). The
 * face is Intro 1's face (components/Intro1Unit.tsx) in its
 * second instance: the Mayday-form scenario walker, the
 * games, the Notebook (Stage 6, behind its fence, on the
 * member's device), and the FSRS-scheduled deck.
 *
 * Where Intro 2's text differs in SHAPE from Intro 1's, the
 * face follows the text, not the twin: the pattern line
 * carries the session's length (no separate time line); the
 * honest center prints on the face below it, as the draft
 * directs; the lessons carry no experience mount and no labs
 * (the draft defines none); Stage 3's frame is one paragraph
 * and its deep dive one paragraph; Stage 1's baseline carries
 * no outro line (the draft prints none — Intro 1's outro is
 * its own rider text, not shared copy).
 *
 * Posture: a member face behind the gate, like the estate's —
 * the server shell signs the learner in or shows the sign-in
 * face. The baseline answers follow the member (their account
 * record, migration 0074, via lib/baseline.ts; the device copy
 * is the mirror and the signed-out fallback); the scenario run
 * and the deck stay device-local training-aid state, never a
 * server attempt and never reported.
 */

const LS_KEY = "pd_intro2_v1";

const GOAL_PROMPT: Intro2NotePrompt = {
  key: INTRO2_GOAL_PROMPT_KEY,
  kind: "text",
  label: STAGE1_GOAL_PROMPT,
};

function P({ text, k, className }: { text: string; k: string; className?: string }) {
  return <p className={className}>{renderInlineText(text, k)}</p>;
}

/** Commit-then-reveal: the learner commits in their own words,
 *  then the authored why opens — the Desk's check discipline. */
function CommitReveal({ why, k }: { why: string; k: string }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <div>
      <textarea
        className="i1-notearea"
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Your answer, in your own words"
        placeholder="Your answer, in your own words — then open the why."
      />
      <div className="fc-actions">
        <button
          type="button"
          className="gbtn"
          disabled={text.trim() === "" || open}
          onClick={() => setOpen(true)}
        >
          Open the why
        </button>
      </div>
      {open ? (
        <p className="labnote" role="status">
          <strong>The why:</strong> {renderInlineText(why, k)}
        </p>
      ) : null}
    </div>
  );
}

function Section({
  id,
  stage,
  tabIndex,
  children,
}: {
  id: string;
  stage: string;
  tabIndex?: -1;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={tabIndex} className="card i1-section">
      <h2>{stage}</h2>
      {children}
    </section>
  );
}

export default function Intro2Unit({
  signedIn,
  memberKey,
}: {
  signedIn: boolean;
  /** The member's id — namespaces their Notebook record on
   *  this device (the Notebook is device-first; the key never
   *  leaves the device because the store never does). */
  memberKey: string | null;
}) {
  /* The baseline record (lib/baseline.ts): the account record is
   * its home; the device copy under LS_KEY is the mirror and the
   * signed-out fallback. */
  const [baseline, setBaselineAt] = useBaseline({
    unit: INTRO2_UNIT_SLUG,
    lsKey: LS_KEY,
    count: STAGE1_BASELINE_QUESTIONS.length,
    signedIn,
  });

  const goalEditor = (idSuffix: string) => (
    <NotebookPromptEditor
      key={`goal-${idSuffix}`}
      prompt={GOAL_PROMPT}
      unit={INTRO2_UNIT_SLUG}
      memberKey={memberKey}
      signedIn={signedIn}
      unavailableLine={GOAL_UNAVAILABLE_LINE}
    />
  );

  return (
    <div className="stack">
      <section className="card">
        <h1>{INTRO2_TITLE}</h1>
        <P text={INTRO2_PATTERN_LINE} k="i2-pattern" />
        <P text={INTRO2_HONEST_CENTER} k="i2-center" />
        <nav className="labchips" aria-label="The unit's stages">
          {INTRO2_STAGES.map((s) => (
            <a key={s.n} className="optbtn" href={`#stage-${s.n}`}>
              Stage {s.n} — {s.name}
              {s.beat ? ` (${s.beat})` : ""}
            </a>
          ))}
          <a className="optbtn" href="#flashcards">
            The flashcard set
          </a>
          <a className="optbtn" href="#audio">
            Audio walk-through
          </a>
        </nav>
      </section>

      {/* Stage 1 — Welcome — and your baseline */}
      <Section id="stage-1" tabIndex={-1} stage="Stage 1 — Welcome — and your baseline">
        <P text={STAGE1_WELCOME} k="s1-welcome" />
        <h3>{STAGE1_GOAL_HEADING}</h3>
        <P text={STAGE1_GOAL_NOTE} k="s1-goal-note" className="labnote" />
        {goalEditor("s1")}
        <h3>Baseline</h3>
        <P text={STAGE1_BASELINE_INTRO} k="s1-base-intro" />
        <div className="i1-stack">
          {STAGE1_BASELINE_QUESTIONS.map((q, i) => (
            <div key={i} className="labcard">
              <p>
                <strong>
                  {i + 1}. {q}
                </strong>
              </p>
              <textarea
                className="i1-notearea"
                rows={2}
                value={baseline[i]}
                onChange={(e) => setBaselineAt(i, e.target.value)}
                aria-label={`Baseline question ${i + 1}`}
                placeholder="From what you know today."
              />
            </div>
          ))}
        </div>
      </Section>

      {/* Stage 2 — Discover — the Coordinated Level (Understand) */}
      <Section id="stage-2" stage="Stage 2 — Discover — the Coordinated Level">
        {INTRO2_LESSONS.map((lesson) => (
          <div key={lesson.id} className="i1-lesson">
            <h3>{lesson.heading}</h3>
            {lesson.body.map((para, i) => (
              <P key={i} text={para} k={`s2-${lesson.id}-${i}`} />
            ))}
            <div className="labcard">
              <p>
                <strong>Check:</strong> {renderInlineText(lesson.check.question, `s2-check-${lesson.id}`)}
              </p>
              <CommitReveal why={lesson.check.why} k={`s2-why-${lesson.id}`} />
            </div>
          </div>
        ))}
      </Section>

      {/* Stage 3 — Explore the Fireground (Explore) */}
      <Section id="stage-3" stage="Stage 3 — Explore the Fireground">
        <P text={STAGE3_FRAME} k="s3-frame" />
        <ol className="i1-list">
          {INTRO2_JPRS.map((j) => (
            <li key={j}>{renderInlineText(j, `jpr-${j}`)}</li>
          ))}
        </ol>
        <P text={STAGE3_TEXTBOOK} k="s3-textbook" />
        <P text={STAGE3_BENCH_MAP} k="s3-bench" />
        <P text={STAGE3_WA} k="s3-wa" />
        <P text={STAGE3_ADDITIONS_HEADING} k="s3-add-h" />
        <ul className="i1-list">
          {INTRO2_MISCONCEPTION_LEDGER.map((l) => (
            <li key={l.claim}>
              <strong>&ldquo;{l.claim}&rdquo;</strong> — {l.correction}.
            </li>
          ))}
        </ul>
        <P text={STAGE3_EXAM_MIRROR} k="s3-mirror" />
        <P text={STAGE3_STANDARD_CENTER} k="s3-center" />
        <P text={STAGE3_DEEP_DIVE} k="s3-deep" />
        <P text={STAGE3_PROVENANCE} k="s3-prov" className="labnote" />
      </Section>

      {/* Stage 4 — Scenario Lab (Decide) */}
      <Section id="stage-4" stage="Stage 4 — Scenario Lab">
        <P text={STAGE4_STANDARD} k="s4-standard" className="labnote" />
        <Intro2Scenario />
      </Section>

      {/* Stage 5 — Knowledge Games (Practice) */}
      <Section id="stage-5" stage="Stage 5 — Knowledge Games">
        <Intro2Games />
      </Section>

      {/* Stage 6 — Study Notes (Explain) */}
      <Section id="stage-6" tabIndex={-1} stage="Stage 6 — Study Notes">
        <Intro2Notes unit={INTRO2_UNIT_SLUG} memberKey={memberKey} signedIn={signedIn} />
      </Section>

      {/* Stage 7 — Knowledge Check (Prove) */}
      <Section id="stage-7" stage="Stage 7 — Knowledge Check">
        <P text={STAGE7_INTRO} k="s7-intro" className="labnote" />
        <div className="i1-stack">
          {INTRO2_CHECK_ITEMS.map((item, i) => (
            <div key={item.id} className="labcard">
              <p>
                <strong>
                  {i + 1} · {item.kind}.
                </strong>{" "}
                {renderInlineText(item.prompt, `s7-p-${item.id}`)}
              </p>
              <CommitReveal why={item.why} k={`s7-w-${item.id}`} />
              <p className="labnote">
                A miss routes back to the lesson, in place:{" "}
                <a href={`#stage-${item.routeStage}`}>re-walk Stage {item.routeStage}</a>.
              </p>
            </div>
          ))}
          <div className="labcard">
            <p>
              <strong>5 · Teach it back.</strong>
            </p>
            <P text={STAGE7_ITEM5} k="s7-item5" />
            <p className="labnote">
              <a href="#stage-6">Go to your Study Notes (Stage 6)</a>
            </p>
          </div>
        </div>
        {/* The Revisit Index (CD's shape ruling, Nov 14, 2026):
            the head — headline · the promise line · the
            instruction, printed once and nowhere else · the set
            as doors in authored order, each carrying its
            headline, its state as a chip and nothing more, and
            the chevron · the rooms behind the doors, each answer
            whole inside · the closing at door weight, the door
            back to Stage 1. */}
        <h3>{renderInlineText(STAGE7_BASELINE_HEADING, "s7-base-h")}</h3>
        <P text={STAGE7_BASELINE_BODY} k="s7-base" />
        <p className="labnote">
          Grade your own movement against the unit — the lessons and the frame carry the
          whys.
        </p>
        <div className="i1-doors">
          {STAGE1_BASELINE_QUESTIONS.map((q, i) => (
            <details key={i} className="i1-door">
              <summary>
                <span className="i1-door-q">
                  <strong>
                    {i + 1}. {q}
                  </strong>
                </span>
                <span className="i1-door-row">
                  <span className={baseline[i] ? "i1-chip yes" : "i1-chip"}>
                    {baseline[i] ? "Answer stands" : "No answer yet"}
                  </span>
                  <span className="i1-chev" aria-hidden="true">›</span>
                </span>
              </summary>
              <div className="i1-room">
                {baseline[i] ? (
                  <p className="labnote">Your Stage 1 answer: &ldquo;{baseline[i]}&rdquo;</p>
                ) : (
                  <>
                    <p className="labnote">
                      {signedIn
                        ? "No Stage 1 answer stands in your account for this one."
                        : "No Stage 1 answer stands on this device for this one."}
                    </p>
                    <p className="labnote">
                      <a href="#stage-1">Go to your baseline (Stage 1)</a>
                    </p>
                  </>
                )}
              </div>
            </details>
          ))}
        </div>
        <a className="i1-closing" href="#stage-1">
          <span className="i1-closing-text">
            <span className="i1-closing-h">Stage 1 — your baseline answers</span>
            <span className="i1-closing-line">
              Re-read what you wrote there, or write the ones still missing.
            </span>
          </span>
          <span className="i1-chev" aria-hidden="true">
            →
          </span>
        </a>
        <P text={STAGE7_MISS_ROUTING} k="s7-miss" />
      </Section>

      {/* Stage 8 — Your Next Step (Remember) */}
      <Section id="stage-8" stage="Stage 8 — Your Next Step">
        <ul className="i1-list">
          {INTRO2_NEXT_STEPS.map((step, i) => (
            <li key={i}>{renderInlineText(step, `s8-${i}`)}</li>
          ))}
        </ul>
        <p>
          <Link className="btn alt" href="/cert/systems-literacy/intro-5">
            Open Intro 5 — Sprinkler Vocabulary →
          </Link>
        </p>
        {goalEditor("s8")}
      </Section>

      {/* The flashcard set */}
      <Section id="flashcards" tabIndex={-1} stage="The flashcard set">
        <Intro2Flashcards />
      </Section>

      {/* Audio walk-through — the recording stands seated
          (seating cure, Nov 14, 2026): the face carries the
          title, one line, the player, and the measured
          duration; the script stands behind the Transcript
          door as the recording's full text form (CD's
          printed-form ruling). */}
      <Section id="audio" tabIndex={-1} stage={INTRO2_AUDIO_TITLE}>
        <IntroAudioPlayer
          src={INTRO_AUDIO[2].src}
          duration={INTRO_AUDIO[2].duration}
          line={INTRO_AUDIO[2].line}
          direction={INTRO2_AUDIO_DIRECTION}
          script={INTRO2_AUDIO_SCRIPT}
          end={INTRO2_AUDIO_END}
          k="au"
        />
      </Section>
    </div>
  );
}
