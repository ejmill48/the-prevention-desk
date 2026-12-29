"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { renderInlineText } from "@/lib/companion-render";
import { useBaseline } from "@/lib/baseline";
import {
  INTRO1_AUDIO_DIRECTION,
  INTRO1_AUDIO_END,
  INTRO1_AUDIO_SCRIPT,
  INTRO1_AUDIO_TITLE,
  INTRO1_JPRS,
  INTRO1_LESSONS,
  INTRO1_MISCONCEPTION_LEDGER,
  INTRO1_NEXT_STEPS,
  INTRO1_PATTERN_LINE,
  INTRO1_STAGES,
  INTRO1_TIME_LINE,
  INTRO1_TITLE,
  INTRO1_UNIT_SLUG,
  INTRO1_DEEP_DIVE,
  STAGE1_BASELINE_INTRO,
  STAGE1_BASELINE_OUTRO,
  STAGE1_BASELINE_OUTRO_MEMBER,
  STAGE1_BASELINE_QUESTIONS,
  STAGE1_GOAL_HEADING,
  STAGE1_GOAL_NOTE,
  STAGE1_GOAL_PROMPT,
  STAGE1_WELCOME,
  STAGE2_WHY,
  STAGE3_ADDITIONS_HEADING,
  STAGE3_DEEPDIVE_HEADING,
  STAGE3_EXAM_MIRROR,
  STAGE3_FRAME_INTRO,
  STAGE3_FRAME_OUTRO,
  STAGE3_PROVENANCE,
  STAGE3_STANDARD_WORDS,
  STAGE3_TEXTBOOK,
  STAGE3_WA_BODY,
  STAGE3_WA_HEADING,
  STAGE4_STANDARD,
  STAGE7_BASELINE_BODY,
  STAGE7_BASELINE_HEADING,
  STAGE7_INTRO,
  STAGE7_ITEM5,
  STAGE7_MISS_ROUTING,
  INTRO1_CHECK_ITEMS,
  type Intro1NotePrompt,
} from "@/lib/intro1";
import { INTRO_AUDIO } from "@/lib/intro-media";
import IntroAudioPlayer from "./IntroAudioPlayer";
import Intro1Notes, { GOAL_UNAVAILABLE_LINE, NotebookPromptEditor } from "./Intro1Notes";
import { ChangingFireEnvironment, FollowTheFlow, HeatTransferLab } from "./Intro1Labs";
import Intro1Scenario from "./Intro1Scenario";
import Intro1Games from "./Intro1Games";
import Intro1Flashcards from "./Intro1Flashcards";

/**
 * INTRO 1 — Firefighter I Foundations: the unit face. The
 * printed pattern IS the structure — the eight stages walk
 * Understand → Explore → Decide → Practice → Explain → Prove
 * → Remember in the rewrite's own order, and every authored
 * string renders verbatim from lib/intro1.ts (Eric's SME pass,
 * Nov 4, 2026). The face composes the standing machinery: the
 * labs' pure truth models, the Mayday-form scenario walker,
 * the games, the Notebook (Stage 6, behind its fence, via the
 * one seam), and the FSRS-scheduled deck.
 *
 * Posture: a member face behind the gate, like the estate's —
 * the server shell signs the learner in or shows the sign-in
 * face. The baseline answers follow the member (their account
 * record, migration 0074, via lib/baseline.ts; the device copy
 * is the mirror and the signed-out fallback); the scenario run
 * and the deck stay device-local training-aid state, never a
 * server attempt and never reported.
 */

const LS_KEY = "pd_intro1_v1";

const GOAL_PROMPT: Intro1NotePrompt = {
  key: "goal",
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
  children,
}: {
  id: string;
  stage: string;
  tabIndex?: -1;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={-1} className="card i1-section">
      <h2>{stage}</h2>
      {children}
    </section>
  );
}

/* The word-and-plus collapse at sub-section scale (the
   Certification Page Pattern SS6.3, on the SS9 section form):
   a sub-section's explanation, examples, and depth sit
   behind it; its heading rides in the summary, visible
   shut, so the page's map reads from its headings alone. */
function Wp({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <details className="word-plus">
      <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
        <h3
          className="wp-word"
          style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}
        >
          {title}
        </h3>{" "}
        <span className="wp-mark" aria-hidden="true">
          +
        </span>
      </summary>
      {children}
    </details>
  );
}

export default function Intro1Unit({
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
    unit: INTRO1_UNIT_SLUG,
    lsKey: LS_KEY,
    count: STAGE1_BASELINE_QUESTIONS.length,
    signedIn,
  });

  const goalEditor = (idSuffix: string) => (
    <NotebookPromptEditor
      key={`goal-${idSuffix}`}
      prompt={GOAL_PROMPT}
      unit={INTRO1_UNIT_SLUG}
      memberKey={memberKey}
      signedIn={signedIn}
      unavailableLine={GOAL_UNAVAILABLE_LINE}
    />
  );

  return (
    <div className="stack">
      <section className="card">
        <h1>{INTRO1_TITLE}</h1>
        <P text={INTRO1_PATTERN_LINE} k="i1-pattern" />
        <P text={INTRO1_TIME_LINE} k="i1-time" className="labnote" />
        <nav className="labchips" aria-label="The unit's stages">
          {INTRO1_STAGES.map((s) => (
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
        <Wp title="Welcome">
          <P text={STAGE1_WELCOME} k="s1-welcome" />
        </Wp>
        <Wp title={STAGE1_GOAL_HEADING}>
          <P text={STAGE1_GOAL_NOTE} k="s1-goal-note" className="labnote" />
        </Wp>
        {goalEditor("s1")}
        <Wp title="Baseline">
          <P text={STAGE1_BASELINE_INTRO} k="s1-base-intro" />
        </Wp>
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
        <P
          text={signedIn ? STAGE1_BASELINE_OUTRO_MEMBER : STAGE1_BASELINE_OUTRO}
          k="s1-base-outro"
          className="labnote"
        />
      </Section>

      {/* Stage 2 — Discover Fire Dynamics (Understand) */}
      <Section id="stage-2" stage="Stage 2 — Discover Fire Dynamics">
        <P text={STAGE2_WHY} k="s2-why" className="labnote" />
        {INTRO1_LESSONS.map((lesson) => (
          <div key={lesson.id} className="i1-lesson">
            <Wp title={lesson.heading}>
              {lesson.body.map((para, i) => (
                <P key={i} text={para} k={`s2-${lesson.id}-${i}`} />
              ))}
              {lesson.experience ? <P text={lesson.experience} k={`s2-exp-${lesson.id}`} /> : null}
            </Wp>
            <div className="labcard">
              <p>
                <strong>Check:</strong> {renderInlineText(lesson.check.question, `s2-check-${lesson.id}`)}
              </p>
              <CommitReveal why={lesson.check.why} k={`s2-why-${lesson.id}`} />
            </div>
            {lesson.id === "b1" ? <HeatTransferLab /> : null}
            {lesson.id === "b4" ? <ChangingFireEnvironment /> : null}
          </div>
        ))}
      </Section>

      {/* Stage 3 — Explore the Fireground (Explore) */}
      <Section id="stage-3" stage="Stage 3 — Explore the Fireground">
        <Wp title="The frame">
          <P text={STAGE3_FRAME_INTRO} k="s3-frame" />
          <ol className="i1-list">
            {INTRO1_JPRS.map((j) => (
              <li key={j}>{renderInlineText(j, `jpr-${j}`)}</li>
            ))}
          </ol>
          <P text={STAGE3_FRAME_OUTRO} k="s3-frame-out" />
          <P text={STAGE3_TEXTBOOK} k="s3-textbook" />
        </Wp>
        <Wp title={STAGE3_WA_HEADING}>
          <P text={STAGE3_WA_BODY} k="s3-wa" />
        </Wp>
        <Wp title={STAGE3_ADDITIONS_HEADING}>
          <ul className="i1-list">
            {INTRO1_MISCONCEPTION_LEDGER.map((l) => (
              <li key={l.claim}>
                <strong>&ldquo;{l.claim}&rdquo;</strong> — {l.correction}.
              </li>
            ))}
          </ul>
          <P text={STAGE3_EXAM_MIRROR} k="s3-mirror" />
          <P text={STAGE3_STANDARD_WORDS} k="s3-words" />
        </Wp>
        <Wp title={STAGE3_DEEPDIVE_HEADING}>
          <ul className="i1-list">
            {INTRO1_DEEP_DIVE.map((d, i) => (
              <li key={i}>{renderInlineText(d, `s3-dd-${i}`)}</li>
            ))}
          </ul>
        </Wp>
        <P text={STAGE3_PROVENANCE} k="s3-prov" className="labnote" />
      </Section>

      {/* Stage 4 — Scenario Lab (Decide) */}
      <Section id="stage-4" stage="Stage 4 — Scenario Lab">
        <P text={STAGE4_STANDARD} k="s4-standard" className="labnote" />
        <Intro1Scenario />
        <FollowTheFlow />
      </Section>

      {/* Stage 5 — Knowledge Games (Practice) */}
      <Section id="stage-5" stage="Stage 5 — Knowledge Games">
        <Intro1Games />
      </Section>

      {/* Stage 6 — Study Notes (Explain) */}
      <Section id="stage-6" tabIndex={-1} stage="Stage 6 — Study Notes">
        <Intro1Notes unit={INTRO1_UNIT_SLUG} memberKey={memberKey} signedIn={signedIn} />
      </Section>

      {/* Stage 7 — Knowledge Check (Prove) */}
      <Section id="stage-7" stage="Stage 7 — Knowledge Check">
        <P text={STAGE7_INTRO} k="s7-intro" className="labnote" />
        <div className="i1-stack">
          {INTRO1_CHECK_ITEMS.map((item, i) => (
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
          Grade your own movement against the lessons — the whys live in Stage 2.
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

      {/* Stage 8 — Your Next Step */}
      <Section id="stage-8" stage="Stage 8 — Your Next Step">
        <ul className="i1-list">
          {INTRO1_NEXT_STEPS.map((step, i) => (
            <li key={i}>{renderInlineText(step, `s8-${i}`)}</li>
          ))}
        </ul>
        <p>
          <Link className="btn alt" href="/cert/systems-literacy/intro-5">
            Open Intro 5 — Sprinkler Vocabulary →
          </Link>
        </p>
        <h3>Your goal, re-read</h3>
        {goalEditor("s8")}
      </Section>

      {/* The flashcard set */}
      <Section id="flashcards" tabIndex={-1} stage="The flashcard set">
        <Intro1Flashcards />
      </Section>

      {/* Audio walk-through — the recording stands seated
          (seating cure, Nov 14, 2026): the face carries the
          title, one line, the player, and the measured
          duration; the script stands behind the Transcript
          door as the recording's full text form (CD's
          printed-form ruling). */}
      <Section id="audio" tabIndex={-1} stage={INTRO1_AUDIO_TITLE}>
        <IntroAudioPlayer
          src={INTRO_AUDIO[1].src}
          duration={INTRO_AUDIO[1].duration}
          line={INTRO_AUDIO[1].line}
          direction={INTRO1_AUDIO_DIRECTION}
          script={INTRO1_AUDIO_SCRIPT}
          end={INTRO1_AUDIO_END}
          k="au"
        />
      </Section>
    </div>
  );
}
