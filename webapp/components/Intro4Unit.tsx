"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { renderInlineText } from "@/lib/companion-render";
import { useBaseline } from "@/lib/baseline";
import {
  INTRO4_AUDIO_DIRECTION,
  INTRO4_AUDIO_END,
  INTRO4_AUDIO_SCRIPT,
  INTRO4_AUDIO_TITLE,
  INTRO4_CHECK_ITEMS,
  INTRO4_GOAL_PROMPT_KEY,
  INTRO4_HONEST_CENTER,
  INTRO4_LESSONS,
  INTRO4_MISCONCEPTION_LEDGER,
  INTRO4_NEXT_STEPS,
  INTRO4_PATTERN_LINE,
  INTRO4_REFERENCE_SET,
  INTRO4_STAGES,
  INTRO4_TITLE,
  INTRO4_UNIT_SLUG,
  STAGE1_BASELINE_INTRO,
  STAGE1_BASELINE_QUESTIONS,
  STAGE1_GOAL_HEADING,
  STAGE1_GOAL_NOTE,
  STAGE1_GOAL_PROMPT,
  STAGE1_WELCOME,
  STAGE3_ADDITIONS_HEADING,
  STAGE3_DEEP_DIVE,
  STAGE3_DISCIPLINES,
  STAGE3_EXAM_MIRROR,
  STAGE3_FRAME,
  STAGE3_IDENTITY_LINE,
  STAGE3_MONEY_LINE,
  STAGE3_PROVENANCE,
  STAGE3_SET_HEADING,
  STAGE4_STANDARD,
  STAGE7_BASELINE_BODY,
  STAGE7_BASELINE_HEADING,
  STAGE7_INTRO,
  STAGE7_ITEM5,
  STAGE7_MISS_ROUTING,
  type Intro4NotePrompt,
} from "@/lib/intro4";
import { INTRO_AUDIO } from "@/lib/intro-media";
import IntroAudioPlayer from "./IntroAudioPlayer";
import { GOAL_UNAVAILABLE_LINE, NotebookPromptEditor } from "./Intro1Notes";
import Intro4Notes from "./Intro4Notes";
import Intro4Scenario from "./Intro4Scenario";
import Intro4Games from "./Intro4Games";
import Intro4Flashcards from "./Intro4Flashcards";

/**
 * INTRO 4 — The Certified Fire Inspector: the unit face, the
 * intro family's fourth-unit mount. The printed pattern IS
 * the structure — the eight stages walk Understand → Explore
 * → Decide → Practice → Explain → Prove → Remember in the
 * draft's own order, and every authored string renders
 * verbatim from lib/intro4.ts (Eric's SME pass, Nov 5, 2026;
 * its scenario, games, and cards libs ride beside it). The
 * face is Intros 1 + 2 + 3's face in its fourth instance:
 * the branching scenario walker, the games, the Notebook
 * (Stage 6, behind its fence, on the member's device), and
 * the FSRS-scheduled deck.
 *
 * Where Intro 4's text differs in SHAPE from its twins, the
 * face follows the text, not the twins: Stage 3 is the frame
 * paragraph + the reference set as the draft's own table
 * (reference · edition of record · its job in the set) +
 * the two disciplines, the money line, and the identity
 * line — the set is this unit's map, and the face prints it
 * as the table the draft prints; the misconception ledger
 * carries five entries; Stage 7 carries four authored items
 * with the teach-back standing as the fifth, exactly as the
 * draft numbers them; the Stage 6 fence is this unit's own
 * device-first paragraph, as passed.
 *
 * Posture: a member face behind the gate, like the estate's —
 * the server shell signs the learner in or shows the sign-in
 * face. The baseline answers follow the member (their account
 * record, migration 0074, via lib/baseline.ts; the device copy
 * is the mirror and the signed-out fallback); the scenario run
 * and the deck stay device-local training-aid state, never a
 * server attempt and never reported.
 */

const LS_KEY = "pd_intro4_v1";

const GOAL_PROMPT: Intro4NotePrompt = {
  key: INTRO4_GOAL_PROMPT_KEY,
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
  tabIndex,
  stage,
  children,
}: {
  id: string;
  tabIndex?: -1;
  stage: string;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={tabIndex} className="card i1-section">
      <h2>{stage}</h2>
      {children}
    </section>
  );
}

export default function Intro4Unit({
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
    unit: INTRO4_UNIT_SLUG,
    lsKey: LS_KEY,
    count: STAGE1_BASELINE_QUESTIONS.length,
    signedIn,
  });

  const goalEditor = (idSuffix: string) => (
    <NotebookPromptEditor
      key={`goal-${idSuffix}`}
      prompt={GOAL_PROMPT}
      unit={INTRO4_UNIT_SLUG}
      memberKey={memberKey}
      signedIn={signedIn}
      unavailableLine={GOAL_UNAVAILABLE_LINE}
    />
  );

  return (
    <div className="stack">
      <section className="card">
        <h1>{INTRO4_TITLE}</h1>
        <P text={INTRO4_PATTERN_LINE} k="i4-pattern" />
        <P text={INTRO4_HONEST_CENTER} k="i4-center" />
        <nav className="labchips" aria-label="The unit's stages">
          {INTRO4_STAGES.map((s) => (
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

      {/* Stage 2 — Discover — The Credential, the Open Book, and the Clock (Understand) */}
      <Section
        id="stage-2"
        stage="Stage 2 — Discover — The Credential, the Open Book, and the Clock"
      >
        {INTRO4_LESSONS.map((lesson) => (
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

      {/* Stage 3 — Explore the Path (Explore) */}
      <Section id="stage-3" stage="Stage 3 — Explore the Path">
        <P text={STAGE3_FRAME} k="s3-frame" />
        <P text={STAGE3_SET_HEADING} k="s3-set-h" />
        <div style={{ overflowX: "auto" }} role="region" aria-label="The reference set, as it stands at the exam" tabIndex={0}>
        <table className="mig-table">
          <caption className="sr-only">The reference set, as it stands at the exam</caption>
          <thead>
            <tr>
              <th scope="col">Reference</th>
              <th scope="col">Edition of record</th>
              <th scope="col">Its job in the set</th>
            </tr>
          </thead>
          <tbody>
            {INTRO4_REFERENCE_SET.map((row) => (
              <tr key={row.reference}>
                <td>{renderInlineText(row.reference, `set-r-${row.reference}`)}</td>
                <td>{renderInlineText(row.edition, `set-e-${row.reference}`)}</td>
                <td>{renderInlineText(row.job, `set-j-${row.reference}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <P text={STAGE3_DISCIPLINES} k="s3-disc" />
        <P text={STAGE3_MONEY_LINE} k="s3-money" />
        <P text={STAGE3_ADDITIONS_HEADING} k="s3-add-h" />
        <ul className="i1-list">
          {INTRO4_MISCONCEPTION_LEDGER.map((l) => (
            <li key={l.claim}>
              <strong>&ldquo;{l.claim}&rdquo;</strong> — {l.correction}.
            </li>
          ))}
        </ul>
        <P text={STAGE3_EXAM_MIRROR} k="s3-mirror" />
        <P text={STAGE3_IDENTITY_LINE} k="s3-identity" />
        <P text={STAGE3_DEEP_DIVE} k="s3-deep" />
        <P text={STAGE3_PROVENANCE} k="s3-prov" className="labnote" />
      </Section>

      {/* Stage 4 — Scenario Lab (Decide) */}
      <Section id="stage-4" stage="Stage 4 — Scenario Lab">
        <P text={STAGE4_STANDARD} k="s4-standard" className="labnote" />
        <Intro4Scenario />
      </Section>

      {/* Stage 5 — Knowledge Games (Practice) */}
      <Section id="stage-5" stage="Stage 5 — Knowledge Games">
        <Intro4Games />
      </Section>

      {/* Stage 6 — Study Notes (Explain) */}
      <Section id="stage-6" tabIndex={-1} stage="Stage 6 — Study Notes">
        <Intro4Notes unit={INTRO4_UNIT_SLUG} memberKey={memberKey} signedIn={signedIn} />
      </Section>

      {/* Stage 7 — Knowledge Check (Prove) */}
      <Section id="stage-7" stage="Stage 7 — Knowledge Check">
        <P text={STAGE7_INTRO} k="s7-intro" className="labnote" />
        <div className="i1-stack">
          {INTRO4_CHECK_ITEMS.map((item, i) => (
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
          <span className="i1-chev" aria-hidden="true">→</span>
        </a>
        <P text={STAGE7_MISS_ROUTING} k="s7-miss" />
      </Section>

      {/* Stage 8 — Your Next Step (Remember) */}
      <Section id="stage-8" stage="Stage 8 — Your Next Step">
        <ul className="i1-list">
          {INTRO4_NEXT_STEPS.map((step, i) => (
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
        <Intro4Flashcards />
      </Section>

      {/* Audio walk-through — the recording stands seated
          (seating cure, Nov 14, 2026): the face carries the
          title, one line, the player, and the measured
          duration; the script stands behind the Transcript
          door as the recording's full text form (CD's
          printed-form ruling). */}
      <Section id="audio" tabIndex={-1} stage={INTRO4_AUDIO_TITLE}>
        <IntroAudioPlayer
          src={INTRO_AUDIO[4].src}
          duration={INTRO_AUDIO[4].duration}
          line={INTRO_AUDIO[4].line}
          direction={INTRO4_AUDIO_DIRECTION}
          script={INTRO4_AUDIO_SCRIPT}
          end={INTRO4_AUDIO_END}
          k="au"
        />
      </Section>
    </div>
  );
}
