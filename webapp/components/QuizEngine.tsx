"use client";

import Link from "next/link";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type {
  AnswerInput,
  CertSlug,
  ExamRunState,
  GradeMode,
  GradeResult,
  GradeReviewItem,
  PublicQuestion,
  Question,
  QuestionType,
} from "@/lib/types";
import { buildShuffledRun } from "@/lib/quizrun";
import { displayIndexOf, displayPermutation, remapOptionLetters } from "@/lib/option-permutation";
import {
  answeredCountOf,
  chooseNewest,
  deadlineOf,
  hasProgress,
  runMirrorKey,
  sanitizeRunState,
  simRemainingSeconds,
} from "@/lib/runstate";
import { gradeQuestionAnswer, isCorrectAnswer, questionType } from "@/lib/tei";
import type { ExamId } from "@/lib/exam-sets";
import { recordExamScore } from "@/lib/exam-scores";
import { useAuth } from "@/lib/auth";
import TutorCoach from "@/components/TutorCoach";
import TutorExplain from "@/components/TutorExplain";
import FlagQuestion from "@/components/FlagQuestion";
import MissJournalControl, { MissJournalSessionBlock } from "@/components/MissJournalControl";
import { mintMissJournalSessionId } from "@/lib/miss-journal";
import { pdEvent } from "@/lib/analytics";
import { InstructorLine, ReadinessRing, ReadoutBars } from "@/components/Readout";
import { cleanCitation } from "@/lib/citation";
import { CitationLinks, codebookLandings, hasCodebookLinks } from "@/components/CitationLinks";
import DeltaMarkChip from "@/components/DeltaMarkChip";
import { CERTS } from "@/lib/certs";
import { money, productBySlug } from "@/lib/products";
import {
  OPEN_BOOK_CERTS,
  addMisses,
  classify,
  fixesFor,
  localDay,
  saveSnapshot,
  SHOT_LABELS,
  type AutopsySnapshot,
  type MissItem,
  type Shot,
} from "@/lib/missdeck";
import ShotControl from "@/components/ShotControl";
import WhyRoundPanel, { WhyReadout, type WhyResult } from "@/components/WhyRound";
import type { WhyEntry } from "@/lib/whyround-data";
import { isIBCItem } from "@/lib/ibc";
import RunAutopsy from "@/components/RunAutopsy";
import ScoreInterpretation from "@/components/ScoreInterpretation";

type Props =
  | {
      cert: CertSlug;
      mode: GradeMode;
      title: string;
      grading: "client";
      questions: Question[];
      timeLimitSec?: number;
      /** The Why Round (NGR-04, Gold W3): authored why-data keyed by
       *  question id, passed ONLY by pages that serve covered items
       *  (the EMT sample's covered subset; the Why Round set page).
       *  An item with an entry runs the why step after the shot commit,
       *  before the reveal. Absent = the pre-W3 flow, untouched. */
      whyData?: Record<string, WhyEntry>;
    }
  | {
      cert: CertSlug;
      mode: GradeMode;
      title: string;
      grading: "server";
      questions: PublicQuestion[];
      timeLimitSec?: number;
      /** Per-run shuffle seed, minted by the page at request time. When
       *  present, question order + option order are shuffled for this run
       *  (see lib/quizrun.ts). Absent = bank order, the pre-shuffle behavior. */
      runSeed?: number;
      /** The four-way split (Eric's ruling, Nov 7, 2026): the exam
       *  identity of a system run (alpha/bravo/charlie/delta). Present
       *  only on the per-exam faces - it segments the device mirror,
       *  rides the saved state, and keys the per-exam score record.
       *  Absent = the standing run shapes (sim, pre-split readers). */
      exam?: ExamId;
    };

interface LocalReview {
  question: PublicQuestion;
  type: QuestionType;
  chosen: number | null;
  correctIndex: number;
  selected?: number[];
  correctIndices?: number[];
  order?: number[];
  correctOrder?: number[];
  correct: boolean;
  explanation: string;
  citation: string | null;
  /** The mark the student made on this item (sample mode), echoed
   *  as a raw per-item fact in this run's own review — never
   *  summarized across items. */
  shot?: Shot | null;
}

/** "A, C, D" for a set of option indices (sorted into option order). */
function lettersOf(indices: number[]): string {
  return [...indices]
    .sort((a, b) => a - b)
    .map((i) => String.fromCharCode(65 + i))
    .join(", ");
}

/** Full option texts for a set of indices, in option order. */
function setText(indices: number[], options: string[]): string {
  return [...indices]
    .sort((a, b) => a - b)
    .map((i) => options[i])
    .join(" · ");
}

/** Full option texts in sequence order. */
function sequenceText(indices: number[], options: string[]): string {
  return indices.map((i) => options[i]).join(" → ");
}

function fmtTime(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

/**
 * The practice engine.
 *  - grading "client" (free samples): answers live in the free set, feedback
 *    is immediate, scoring happens here.
 *  - grading "server" (paid sets): questions arrive WITHOUT answers
 *    (PublicQuestion). Choices are collected and POSTed to /api/grade;
 *    the server scores against the bank and returns the review. Paid-bank
 *    answers never exist in this browser.
 */
export default function QuizEngine(props: Props) {
  const { cert, mode, title, questions, timeLimitSec } = props;
  const exam: ExamId | undefined = props.grading === "server" ? props.exam : undefined;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  // TEI answer state, both in ORIGINAL bank index space like `answers`:
  // multi = the selected set; order = the student's current sequence.
  const [multiAnswers, setMultiAnswers] = useState<Record<string, number[]>>({});

  const [orderAnswers, setOrderAnswers] = useState<Record<string, number[]>>({});
  // Order-item engagement (F-GAME S3-7): an order item counts as
  // answered only once the student has actually re-placed a row. The
  // arrangement an item OPENS with is presentation, not an answer —
  // before this tracking, every order item pre-counted as answered in
  // the progress meter, and an untouched item submitted the presented
  // arrangement, which could even grade correct when it coincided
  // with the key. Aligned with lib/tei.ts isAnswered: no engagement,
  // no answer.
  const [orderTouched, setOrderTouched] = useState<Record<string, boolean>>({});
  const [moveNote, setMoveNote] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  // Call Your Shot (Gold W2): the per-item mark, keyed by question id.
  // Sample mode only — isClient is this engine's sample shape, and
  // pick()/checkCurrent() below gate the reveal on the mark there.
  // Server-graded modes (system + sim) never read or render it.
  const [shots, setShots] = useState<Record<string, Shot>>({});
  const shotsRef = useRef<Record<string, Shot>>({});
  // The Why Round (Gold W3): per-item why results + the item whose why
  // step is currently open (sample mode only — server modes never read
  // these; the why step sits between the shot commit and the reveal).
  const [whyResults, setWhyResults] = useState<Record<string, WhyResult>>({});
  const [whyActive, setWhyActive] = useState<string | null>(null);
  // TEI items (multi/order) arm via their Check button before the
  // mark is asked for — the check no longer reveals by itself.
  const [teiArmed, setTeiArmed] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<GradeResult | null>(null);
  // Miss journal (Hour 111): the practice-session id for this
  // run's journal entries — minted at set completion on BOTH
  // grading paths (the grade wire carries no attempt id, so the
  // session is client-minted; every entry write carries this
  // run's cert + mode with it). Null until a set completes.
  const [journalSessionId, setJournalSessionId] = useState<string | null>(null);
  const { user, profile, ready } = useAuth();
  // Sample diagnostic save gate — the same contract as the static site's
  // end screen (pd_diag_<cert> / pd_lib_<cert> in localStorage): the weakest
  // domain is named openly, per-domain SCORES stay masked until the report
  // is saved to the library. null = not saved yet; a string = saved (date).
  const [diagSavedAt, setDiagSavedAt] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(`pd_diag_${props.cert}`);
      return raw ? ((JSON.parse(raw) as { date?: string }).date ?? "") : null;
    } catch {
      return null;
    }
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(timeLimitSec ?? null);
  // GF-2 dwell capture: accumulated seconds per question id, summed
  // across visits (Back/Next included) — the pacing signal the Run
  // Autopsy classifies from. Presentation-only; grading never sees it.
  const dwellRef = useRef<Record<string, number>>({});
  // Render-facing snapshot of dwellRef, taken when a result lands
  // (both finish paths close dwell first) — render never reads
  // the ref.
  const [dwellSnap, setDwellSnap] = useState<Record<string, number>>({});
  const dwellCurRef = useRef<{ id: string; since: number } | null>(null);
  const [autopsySnap, setAutopsySnap] = useState<AutopsySnapshot | null>(null);
  const autopsyFedRef = useRef(false);
  const closeDwell = useCallback(() => {
    const cur = dwellCurRef.current;
    if (cur) {
      dwellRef.current[cur.id] =
        (dwellRef.current[cur.id] ?? 0) + (Date.now() - cur.since) / 1000;
      dwellCurRef.current = null;
    }
  }, []);

  // Per-run shuffle (paid sets only, when the page minted a seed). The run
  // is a pure function of (questions, seed), so SSR and hydration agree.
  // ANSWERS ARE RECORDED IN ORIGINAL BANK INDEX SPACE: displayIndexFor /
  // originalIndexFor translate at the render/pick boundary, which keeps
  // the /api/grade payload identical to the pre-shuffle contract and the
  // post-run review (rendered off the canonical props, below) correct.
  const runSeed = props.grading === "server" ? props.runSeed : undefined;

  // --- RR-L15-02: mid-run save/resume for the paid run shapes ---------
  // The paid webapp run was a single-sitting marathon (F-GAME S2-3): a
  // closed tab forfeited it. Now the run autosaves as the student works
  // — to their account via /api/runs (survives devices) with a mirror in
  // this browser (survives a dropped connection) — and a returning
  // student is offered the run back, seed first: the saved seed rebuilds
  // the exact shuffled run they left. The page's fresh seed governs only
  // a genuinely new run. Client-graded samples are out of scope by
  // design (15 questions, instant feedback, and the static/app tiers'
  // local device saves are their persistence).
  // Run-state shapes are system + sim ONLY. The Code-Lookup Timed Run
  // (mode "cite", Run #33, Oct 26, 2026) grades on the server through
  // this same engine but deliberately carries NO saved run: a 10-item
  // drill is one sitting, like the free sample's scoping — so it must
  // never enter the runMode machinery (autosave, resume, deadline
  // anchoring all key on this value).
  const runMode: "system" | "sim" | null =
    props.grading === "server" && (mode === "system" || mode === "sim") ? mode : null;
  const [activeSeed, setActiveSeed] = useState<number | undefined>(runSeed);
  const [gate, setGate] = useState<"loading" | "prompt" | "live" | "held">(
    runMode ? "loading" : "live",
  );
  const [savedCandidate, setSavedCandidate] = useState<ExamRunState | null>(null);
  const [syncState, setSyncState] = useState<"idle" | "saving" | "saved" | "local">("idle");
  const [mapOpen, setMapOpen] = useState(false);
  const mapPanelId = `question-map-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  // Lazily minted on first save (Cache Components forbids new Date()
  // in a render-path initializer); a resume overwrites it with the
  // saved run's own start.
  const startedAtRef = useRef<string>("");
  // Exam Sim HARD DEADLINE (Eric's ruling, Oct 18, 2026): the Sim's
  // clock is a wall-clock deadline, not a budget of seconds — it runs
  // while the candidate is away, exactly like the real exam, and at
  // expiry the run auto-submits (the F-GAME S2-3 machinery below).
  // Epoch ms; minted when a fresh Sim run goes live, restored from
  // the saved state on resume. Sim only — the Exam System is untimed
  // and every other surface keeps its existing clock behavior.
  const deadlineRef = useRef<number | null>(null);
  function startedAt(): string {
    if (!startedAtRef.current) startedAtRef.current = new Date().toISOString();
    return startedAtRef.current;
  }
  // Refs mirror the latest run state so the save paths (debounce, clock
  // ticks, pagehide) always serialize the newest answers, not the ones
  // from the render that scheduled them.
  const stateRef = useRef({ answers, multiAnswers, orderAnswers, orderTouched, index, secondsLeft, activeSeed });
  const userRef = useRef(user);
  const gateRef = useRef(gate);
  const saveTimerRef = useRef<number | null>(null);
  const loadRef = useRef(false);
  const autoSubmittedRef = useRef(false);
  useEffect(() => {
    stateRef.current = { answers, multiAnswers, orderAnswers, orderTouched, index, secondsLeft, activeSeed };
    userRef.current = user;
    gateRef.current = gate;
  });
  // TDOC-2 (Oct 18, 2026): three anchors keep a run honest when the
  // world interrupts it.
  //  · tabId — this engine instance's writer identity, stamped into
  //    every save; a save from a DIFFERENT writer means the run was
  //    picked up in another tab or on another device.
  //  · mirrorStamp / serverStamp — the updatedAt of the copy this tab
  //    based its work on (and of each save it has since landed). A
  //    stored copy whose stamp differs AND whose writer isn't this
  //    tab is a divergence: this tab HOLDS (stops saving, locks the
  //    run, says why) rather than overwriting the newer run wholesale.
  //  · clockOffset — server time minus device time, learned from
  //    /api/runs responses; every Sim clock computation runs on the
  //    anchored now, so a skewed or manipulated device clock cannot
  //    move the deadline the server clamped at save.
  const tabIdRef = useRef<string>("");
  const tabId = useCallback((): string => {
    if (!tabIdRef.current) {
      tabIdRef.current = `tab-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
    }
    return tabIdRef.current;
  }, []);
  const mirrorStampRef = useRef<string | null>(null);
  const serverStampRef = useRef<string | null>(null);
  // Inc394 immutable exam-run identity: the raw server-issued token
  // this tab holds for its system run (mirror-persisted via
  // buildRunState), and the explicit identity intent for the next
  // save — "new" on a fresh start/discard/exam switch, "reissue" on
  // an owner resume of an issued run whose token this device no
  // longer holds. Ordinary saves carry neither: the token alone
  // authorizes them, and a mismatched save rejects server-side.
  const runTokenRef = useRef<string | null>(null);
  const identityIntentRef = useRef<"new" | "reissue" | null>(null);
  const clockOffsetRef = useRef(0);
  const anchoredNow = useCallback((): number => Date.now() + clockOffsetRef.current, []);
  const enterHold = useCallback(() => {
    // The protective half is synchronous — the pending debounced save
    // is cancelled before it can fire. The gate flip itself lands a
    // tick later: persist() is called from effects, and a synchronous
    // setState there would cascade renders for no benefit.
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    window.setTimeout(() => {
      setGate((g) => (g === "live" ? "held" : g));
    }, 0);
  }, []);
  const run = useMemo(
    () =>
      props.grading === "server" && activeSeed !== undefined
        ? buildShuffledRun(props.questions, activeSeed)
        : null,
    [props, activeSeed],
  );
  // Increment 199: client-graded faces (free sample, Why Round) had
  // no shuffle at all — bank order, key-position exposure. They now
  // render the deterministic per-item display permutation (question
  // order untouched, picks still recorded in original bank index
  // space through originalIndexFor, exactly the paid-run contract).
  const clientPerms = useMemo<Record<string, number[]>>(() => {
    if (props.grading !== "client") return {};
    const out: Record<string, number[]> = {};
    for (const q of props.questions) {
      out[q.id] = displayPermutation(`quiz:${props.cert}:${props.mode}:${q.id}`, q.options.length);
    }
    return out;
  }, [props]);
  const displayQuestions: PublicQuestion[] = run
    ? run.questions
    : props.grading === "client"
      ? (questions as PublicQuestion[]).map((q) => ({
          ...q,
          options: (clientPerms[q.id] ?? q.options.map((_, i) => i)).map((oi) => q.options[oi]),
        }))
      : (questions as PublicQuestion[]);
  function originalIndexFor(qid: string, displayIdx: number): number {
    return run?.optionPerms[qid]?.[displayIdx] ?? clientPerms[qid]?.[displayIdx] ?? displayIdx;
  }
  function displayIndexFor(qid: string, originalIdx: number): number {
    const perm = run?.optionPerms[qid] ?? clientPerms[qid];
    return perm ? displayIndexOf(perm, originalIdx) : originalIdx;
  }
  // Increment 212: bank explanations cite options by authored letter;
  // remap to the letters this run actually displayed.
  function explanationFor(qid: string, text: string): string {
    const perm = run?.optionPerms[qid] ?? clientPerms[qid];
    return perm ? remapOptionLetters(text, perm) : text;
  }

  // TEI helpers. The initial arrangement of an order item is the order its
  // options are DISPLAYED in (the shuffled order on paid sets, bank order
  // on samples) — as a sequence of original indices that is exactly the
  // option permutation, or the identity when nothing was shuffled. It is
  // a pure function of the run, so SSR and hydration agree. It is only a
  // STARTING arrangement: an order item the student never re-places
  // submits as unanswered (see inputFor), never as the arrangement
  // they happened to be shown.
  const initialOrders = useMemo(() => {
    const out: Record<string, number[]> = {};
    for (const q of questions) {
      if (questionType(q) === "order") {
        out[q.id] = run?.optionPerms[q.id] ?? clientPerms[q.id] ?? q.options.map((_, i) => i);
      }
    }
    return out;
  }, [questions, run, clientPerms]);
  /** The student's current sequence for an order item: their edits if
   *  any, else the arrangement they were first shown. */
  const arrangementFor = useCallback(
    (qid: string): number[] => orderAnswers[qid] ?? initialOrders[qid] ?? [],
    [initialOrders, orderAnswers],
  );

  function typeOf(q: { type?: QuestionType }): QuestionType {
    return q.type ?? "single";
  }

  /** The wire answer for one question, in original bank index space. */
  const inputFor = useCallback(
    (qid: string, type: QuestionType): AnswerInput => {
      if (type === "multi") return { questionId: qid, selected: multiAnswers[qid] ?? [] };
      if (type === "order")
        // Untouched order items submit an EMPTY sequence: lib/tei.ts
        // isAnswered counts that unanswered, so it grades wrong and the
        // review shows "(no answer)" — the presented arrangement is
        // never silently converted into the student's answer.
        return { questionId: qid, order: orderTouched[qid] ? arrangementFor(qid) : [] };
      return { questionId: qid, chosen: answers[qid] ?? null };
    },
    [answers, arrangementFor, multiAnswers, orderTouched],
  );

  // Learning Loop funnel events (dormant until GoatCounter is configured —
  // lib/analytics.ts). Start fires once per engine mount; complete fires
  // when a graded result lands, from either finish path.
  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    pdEvent("quiz-start", `${cert}/${mode}`);
  }, [cert, mode]);
  useEffect(() => {
    if (result) pdEvent("quiz-complete", `${cert}/${mode}`);
  }, [result, cert, mode]);

  // --- RR-L15-02 machinery ---------------------------------------------
  const buildRunState = useCallback((): ExamRunState | null => {
    if (!runMode) return null;
    const s = stateRef.current;
    const started = startedAt();
    // Sim saves carry the deadline itself, plus the seconds remaining
    // AT THIS SAVE (derived from the deadline, so the stored pair can
    // never disagree). On read, the deadline rules — see the resume
    // gate below.
    let deadlineAt: string | null = null;
    let secondsLeft = s.secondsLeft;
    if (runMode === "sim" && timeLimitSec) {
      const deadline =
        deadlineRef.current ?? Date.parse(started) + timeLimitSec * 1000;
      deadlineRef.current = deadline;
      deadlineAt = new Date(deadline).toISOString();
      secondsLeft = Math.max(0, Math.floor((deadline - anchoredNow()) / 1000));
    }
    return {
      cert,
      mode: runMode,
      exam,
      seed: s.activeSeed ?? 0,
      answers: s.answers,
      multiAnswers: s.multiAnswers,
      orderAnswers: s.orderAnswers,
      orderTouched: s.orderTouched,
      index: s.index,
      dwell: { ...dwellRef.current },
      secondsLeft,
      deadlineAt,
      writer: tabId(),
      startedAt: started,
      updatedAt: new Date().toISOString(),
      runToken: runMode === "system" && exam ? runTokenRef.current : null,
    };
  }, [anchoredNow, cert, runMode, exam, tabId, timeLimitSec]);

  const readMirror = useCallback((): ExamRunState | null => {
    if (!runMode) return null;
    try {
      const raw = localStorage.getItem(runMirrorKey(cert, runMode, exam));
      return raw ? sanitizeRunState(JSON.parse(raw), cert, runMode) : null;
    } catch {
      return null; // storage unavailable or corrupt — never blocks the run
    }
  }, [cert, runMode, exam]);

  const clearMirror = useCallback(() => {
    if (!runMode) return;
    try {
      localStorage.removeItem(runMirrorKey(cert, runMode, exam));
    } catch {
      // nothing to clear where nothing could be written
    }
  }, [cert, runMode, exam]);

  /** Serialize the newest state and save it: mirror first (synchronous,
   *  survives anything), then the account copy (debounced; immediate =
   *  flushed with keepalive for pagehide). A failed account save is an
   *  honest sync state ("local"), never a silent one. All sync-state
   *  updates happen inside async callbacks — the save's outcome is
   *  external news, reported when it lands (and the render derives the
   *  mirror-only line from a missing account; see syncText). */
  const persist = useCallback(
    (immediate = false) => {
      const state = buildRunState();
      if (!state || !runMode) return;
      // TDOC-2 divergence hold (this browser): if the mirror now
      // holds a state written by a different writer than the copy
      // this tab based its work on, another tab has the run — hold
      // BEFORE overwriting it. (The server copy gets the same check
      // inside the debounced send below; the pagehide flush skips it
      // because chained fetches don't survive unload — the one named
      // residual in the TDOC-2 record.)
      try {
        const raw = localStorage.getItem(runMirrorKey(cert, runMode, exam));
        if (raw) {
          const cur = sanitizeRunState(JSON.parse(raw), cert, runMode);
          if (
            cur &&
            cur.updatedAt !== mirrorStampRef.current &&
            cur.writer !== tabId()
          ) {
            enterHold();
            return;
          }
        }
      } catch {
        // unreadable mirror — the write below replaces it
      }
      try {
        localStorage.setItem(runMirrorKey(cert, runMode, exam), JSON.stringify(state));
        mirrorStampRef.current = state.updatedAt;
      } catch {
        // private mode etc. — the account copy below still carries it
      }
      if (!userRef.current) return; // mirror-only (see syncText)
      const send = () => {
        void (async () => {
          // TDOC-2 divergence hold (account copy): read before
          // writing. A stored run whose stamp moved AND whose writer
          // isn't this tab was saved by another tab/device — hold
          // rather than overwrite it wholesale. Our own earlier save
          // (writer matches; its response was lost) just re-bases the
          // stamp. The read also refreshes the clock offset.
          if (!immediate) {
            try {
              const g = await fetch(`/api/runs?cert=${cert}&mode=${runMode}${exam ? `&exam=${exam}` : ""}`);
              if (g.ok) {
                const data = (await g.json()) as {
                  state: unknown;
                  serverNow?: number;
                };
                if (typeof data.serverNow === "number") {
                  clockOffsetRef.current = data.serverNow - Date.now();
                }
                const srv = sanitizeRunState(data.state, cert, runMode);
                if (srv) {
                  if (
                    srv.updatedAt !== serverStampRef.current &&
                    srv.writer !== tabId()
                  ) {
                    enterHold();
                    return;
                  }
                  serverStampRef.current = srv.updatedAt;
                }
              }
            } catch {
              // unreachable — fall through; the mirror still guards
              // this browser, and the PUT's own failure path reports
            }
          }
          fetch("/api/runs", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              cert,
              mode: runMode,
              state,
              ...(runMode === "system" && exam && identityIntentRef.current
                ? { identityIntent: identityIntentRef.current }
                : {}),
            }),
            keepalive: immediate,
          })
            .then(async (res) => {
              if (!res.ok) {
                // Inc396: a superseded save lost the CAS race to a
                // newer identity. Clear the intent so the next
                // autosave cannot retry it over the winner, and hold
                // for the student's explicit resume/fresh choice. No
                // token is adopted from a 409 (none is returned).
                if (res.status === 409) {
                  const body = (await res.json().catch(() => null)) as {
                    code?: string;
                  } | null;
                  if (body?.code === "RUN_SUPERSEDED") {
                    identityIntentRef.current = null;
                    enterHold();
                  }
                }
                setSyncState("local");
                return;
              }
              // Adopt the server's word: its stamp (this tab's new
              // base), its clock (the offset), and for the Sim its
              // clamped deadline (the anchor the tick now reads).
              const data = (await res.json().catch(() => null)) as {
                updatedAt?: string;
                serverNow?: number;
                deadlineAt?: string | null;
                runToken?: string;
              } | null;
              // Inc394: adopt the issued/rotated token exactly once;
              // the intent that earned it is spent.
              if (data?.runToken) runTokenRef.current = data.runToken;
              identityIntentRef.current = null;
              if (data?.updatedAt) serverStampRef.current = data.updatedAt;
              if (typeof data?.serverNow === "number") {
                clockOffsetRef.current = data.serverNow - Date.now();
              }
              if (runMode === "sim" && data?.deadlineAt) {
                const dl = Date.parse(data.deadlineAt);
                if (!Number.isNaN(dl)) deadlineRef.current = dl;
              }
              setSyncState("saved");
            })
            .catch(() => setSyncState("local"));
        })();
      };
      if (immediate) {
        send();
        return;
      }
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => {
        setSyncState("saving");
        send();
      }, 900);
    },
    [buildRunState, cert, enterHold, exam, runMode, tabId],
  );

  const clearSavedRun = useCallback(() => {
    clearMirror();
    if (userRef.current && runMode) {
      void fetch(`/api/runs?cert=${cert}&mode=${runMode}${exam ? `&exam=${exam}` : ""}`, { method: "DELETE" }).catch(
        () => {},
      );
    }
  }, [cert, clearMirror, exam, runMode]);

  // The resume gate: on mount (auth settled), find the newest saved
  // state — account copy vs. this browser's mirror — and offer it back
  // when the student actually did something in it. No progress, no
  // ceremony: the fresh run starts.
  useEffect(() => {
    if (!runMode || loadRef.current || !ready) return;
    loadRef.current = true;
    let cancelled = false;
    void (async () => {
      const local = readMirror();
      // TDOC-2: this tab's base stamps — the copies its work builds
      // on. Every later save compares against them (see persist).
      mirrorStampRef.current = local?.updatedAt ?? null;
      let server: ExamRunState | null = null;
      if (userRef.current) {
        try {
          const res = await fetch(`/api/runs?cert=${cert}&mode=${runMode}${exam ? `&exam=${exam}` : ""}`);
          if (res.ok) {
            const data = (await res.json()) as { state: unknown; serverNow?: number };
            if (typeof data.serverNow === "number") {
              clockOffsetRef.current = data.serverNow - Date.now();
            }
            server = sanitizeRunState(data.state, cert, runMode);
          }
        } catch {
          // Offline or signed out mid-flight — the mirror is the fallback.
        }
      }
      if (cancelled) return;
      serverStampRef.current = server?.updatedAt ?? null;
      const best = chooseNewest(local, server);
      // HARD DEADLINE: a saved Sim's stored secondsLeft froze when it
      // was saved — under the deadline model the honest figure is the
      // deadline minus NOW, so the time the candidate spent away is
      // already spent. Recompute before the prompt (and applyResume)
      // ever see it; an expired Sim resumes at 0 and the auto-submit
      // machinery takes it from there. System runs are untouched.
      // The "now" is the server-anchored one (TDOC-2): the device's
      // clock can be skewed or moved; the deadline can't.
      if (best && runMode === "sim") {
        best.secondsLeft = simRemainingSeconds(best, timeLimitSec ?? null, anchoredNow());
      }
      // Inc394: a pre-identity legacy system save (no token, no
      // issued identity) is not gradeable — it is not offered for
      // resume; the fresh run below replaces it by explicit new-run
      // issuance. An issued run whose token this device lacks stays
      // resumable through the explicit owner reissue on applyResume.
      const legacySystemSave =
        runMode === "system" &&
        !!exam &&
        !!best &&
        !best.runToken &&
        !best.runIdentityIssued;
      if (best && hasProgress(best) && !legacySystemSave) {
        startedAtRef.current = best.startedAt;
        setSavedCandidate(best);
        setGate("prompt");
      } else {
        if (runMode === "system" && exam) identityIntentRef.current = "new";
        setGate("live");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [anchoredNow, cert, exam, readMirror, ready, runMode, timeLimitSec]);

  // Autosave on every change to the student's work while the run is live.
  useEffect(() => {
    if (!runMode || gate !== "live" || result) return;
    persist();
  }, [answers, gate, index, multiAnswers, orderAnswers, orderTouched, persist, result, runMode]);

  // The clock is part of the saved state: persist it on a slow cadence
  // so the saved copy's clock figures stay fresh. (For the Sim the
  // saved deadlineAt is what a resume actually reads — secondsLeft in
  // the save is its at-save snapshot.)
  useEffect(() => {
    if (!runMode || gate !== "live" || result || secondsLeft === null) return;
    if (secondsLeft % 15 === 0) persist();
  }, [gate, persist, result, runMode, secondsLeft]);

  // Leaving mid-run (tab close, navigation) flushes one last save.
  useEffect(() => {
    if (!runMode) return;
    const flush = () => {
      if (gateRef.current === "live") persist(true);
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [persist, runMode]);

  function applyResume() {
    const s = savedCandidate;
    if (!s) {
      setGate("live");
      return;
    }
    startedAtRef.current = s.startedAt;
    // Inc394: resume under the issued identity — adopt the mirror's
    // token when held; an issued run without it takes the explicit
    // owner reissue (rotation) on the next save.
    if (runMode === "system" && exam) {
      runTokenRef.current = s.runToken ?? null;
      identityIntentRef.current = s.runToken ? null : "reissue";
    }
    // The resumed Sim keeps ITS deadline (stored, or derived from its
    // start + the limit for pre-ruling saves) — resuming never buys
    // time. s.secondsLeft was already recomputed against this deadline
    // at load; at 0 the auto-submit effect grades the run as it stands.
    if (runMode === "sim") {
      deadlineRef.current = deadlineOf(s, timeLimitSec ?? null);
    }
    setActiveSeed(s.seed);
    setAnswers(s.answers);
    setMultiAnswers(s.multiAnswers);
    setOrderAnswers(s.orderAnswers);
    setOrderTouched(s.orderTouched);
    setIndex(Math.min(s.index, questions.length - 1));
    dwellRef.current = { ...s.dwell };
    if (timeLimitSec && s.secondsLeft !== null) setSecondsLeft(s.secondsLeft);
    setSavedCandidate(null);
    setSyncState(userRef.current ? "saved" : "local");
    setGate("live");
  }

  function discardSaved() {
    clearSavedRun();
    setSavedCandidate(null);
    // A thrown-away Sim is gone entirely: the fresh run that follows
    // gets a fresh deadline from its own start (buildRunState derives
    // it from the new startedAt), never the discarded run's.
    deadlineRef.current = null;
    startedAtRef.current = "";
    // And fresh base stamps: the discarded run's copies no longer
    // anchor this tab's saves (TDOC-2).
    mirrorStampRef.current = null;
    serverStampRef.current = null;
    // Inc394: the discarded run's token dies with it; the fresh run
    // is an explicit new-run issuance.
    runTokenRef.current = null;
    if (runMode === "system" && exam) identityIntentRef.current = "new";
    setGate("live");
  }

  // IBS-5 + GF-2 + COMP2-2 (Oct 18, 2026): when a graded result lands,
  // its misses feed the Due at the Desk miss pile automatically and the
  // Run Autopsy snapshot is built — classified ONLY from signals this
  // run carries: per-question dwell vs. the pace budget (timed runs),
  // the desk's open-book status, and each review item's citation.
  // Runs inside the finish handlers (not an effect) so the feed fires
  // exactly once per graded run.
  const buildAutopsy = useCallback(
    (res: GradeResult) => {
      if (autopsyFedRef.current) return;
      autopsyFedRef.current = true;
      // The four-way split (Nov 7, 2026): the score saves to My
      // Career FOR THAT EXAM - latest + best + attempts, device-
      // first (lib/exam-scores.ts). Fires here, inside the graded
      // path's own exactly-once guard, beside the autopsy feed.
      if (runMode === "system" && exam) {
        recordExamScore(cert, exam, {
          pct: Math.round(res.pct),
          correct: res.correct,
          total: res.total,
          date: new Date().toISOString().slice(0, 10),
        });
      }
      const byId = new Map(questions.map((q) => [q.id, q]));
      const timed = timeLimitSec != null;
      const paceBudgetSec = timed ? timeLimitSec / questions.length : null;
      const openBook = OPEN_BOOK_CERTS.has(cert);
      const items: (MissItem & { type: string })[] = [];
      for (const r of res.review) {
        if (r.correct) continue;
        const q = byId.get(r.questionId);
        if (!q) continue;
        const type = r.type ?? "single";
        const answered =
          type === "multi"
            ? (r.selected?.length ?? 0) > 0
            : type === "order"
              ? (r.order?.length ?? 0) > 0
              : r.chosen !== null;
        const cls = classify(
          { answered, dwellSec: dwellRef.current[r.questionId] ?? null },
          { timed, paceBudgetSec, openBook, hasCitation: !!r.citation },
        );
        items.push({
          type,
          cert,
          qid: r.questionId,
          stem: q.stem,
          options: q.options,
          answerIndex: r.correctIndex,
          why: r.explanation,
          citation: r.citation,
          domain: q.domain,
          cls,
          shot: shotsRef.current[r.questionId] ?? null,
          yourAnswer: !answered
            ? null
            : type === "multi"
              ? setText(r.selected ?? [], q.options)
              : type === "order"
                ? sequenceText(r.order ?? [], q.options)
                : q.options[r.chosen!],
          correctAnswer:
            type === "multi"
              ? setText(r.correctIndices ?? [], q.options)
              : type === "order"
                ? sequenceText(r.correctOrder ?? [], q.options)
                : q.options[r.correctIndex],
        });
      }
      if (!items.length) return;
      // The pile's review run is a single-pick surface: TEI misses are
      // autopsied and snapshotted with their full key set/sequence, but
      // they cannot be re-answered honestly as one pick, so they do not
      // enter the pile. Single-answer misses — the overwhelming share —
      // all flow in.
      addMisses(
        items.filter((it) => it.type === "single"),
        localDay(),
        // R-7: the member's declared exam date sets the retention
        // target these misses are scheduled under (standing 0.90,
        // 0.93 inside the final 21 days — lib/retention-target.ts).
        { examDate: profile?.examDate ?? null },
      );
      const weakestD = res.domains.reduce<(typeof res.domains)[number] | null>(
        (acc, d) => (acc === null || d.correct / d.total < acc.correct / acc.total ? d : acc),
        null,
      );
      const minRate = res.domains.length
        ? Math.min(...res.domains.map((d) => d.correct / d.total))
        : 1;
      const honestWeak = minRate >= 1 ? null : (weakestD?.domain ?? null);
      const runLabel =
        mode === "sample"
          ? "Sample diagnostic"
          : mode === "sim"
            ? "Timed Run"
            : mode === "cite"
              ? "Code-Lookup Timed Run"
              : "Exam System run";
      const fixes = fixesFor(
        items,
        {
          // A cite run's pacing fix is the drill itself — and for FI-1
          // /practice/fi1/sim doesn't exist, so the generic door would
          // 404 (Run #33, Oct 26, 2026).
          pacing:
            mode === "cite"
              ? { href: `/practice/${cert}/cite`, label: "Run the Code-Lookup Timed Run again" }
              : { href: `/practice/${cert}/sim`, label: "Run the Timed Run" },
          lookup: OPEN_BOOK_CERTS.has(cert)
            ? { href: `/practice/${cert}/system`, label: "Drill the find in a system run" }
            : null,
          deck: { href: "/profile#miss-deck", label: "Review the due misses" },
        },
        honestWeak,
      );
      // By-book split (IBC Module remains, Oct 25, 2026): on the two
      // module tracks, divide the run's scored items by source book
      // with lib/ibc.ts's own labeling (pool id or an IBC citation).
      // Membership is this run's question set (the same byId fence the
      // miss loop above uses — a server-graded review can carry the
      // wider mode bank). The split rides the snapshot only when the
      // run actually carried IBC items — a run with none has no split
      // to report.
      const bookSplit = (() => {
        if (cert !== "fi1" && cert !== "fi2") return null;
        const split = {
          ibc: { total: 0, correct: 0 },
          other: { total: 0, correct: 0 },
        };
        for (const r of res.review) {
          if (!byId.has(r.questionId)) continue;
          const bucket = isIBCItem({ id: r.questionId, citation: r.citation })
            ? split.ibc
            : split.other;
          bucket.total += 1;
          if (r.correct) bucket.correct += 1;
        }
        return split.ibc.total > 0 ? split : null;
      })();
      const snap: AutopsySnapshot = {
        certName: CERTS[cert].name,
        runLabel,
        dateStr: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        score: res.correct,
        total: res.total,
        weakestDomain: honestWeak,
        misses: items.map((it) => ({
          stem: it.stem,
          domain: it.domain,
          cls: it.cls,
          yourAnswer: it.yourAnswer,
          correctAnswer: it.correctAnswer,
          why: it.why,
          citation: it.citation,
          shot: it.shot ?? null,
        })),
        fixes,
        bookSplit,
      };
      saveSnapshot(cert, snap);
      setAutopsySnap(snap);
    },
    // profile?.examDate is read inside (the R-7 retention target): it
    // belongs in the deps — the profile can land after the run starts,
    // and the snapshot must carry the date in force at the finish.
    [cert, mode, runMode, exam, questions, timeLimitSec, profile?.examDate],
  );

  useEffect(() => {
    // Clock stops once results are in — and it does not run behind the
    // resume gate. For the Sim (hard deadline, Eric's ruling Oct 18,
    // 2026) each tick re-derives the remaining time from the run's
    // wall-clock deadline — the same figure a resume computes — so
    // the displayed clock can never drift from the deadline that
    // governs the run, and time away counts exactly like time here.
    // Any other timed shape keeps the plain countdown it always had.
    if (!timeLimitSec || result || gate !== "live") return;
    const t = setInterval(() => {
      if (runMode === "sim" && deadlineRef.current !== null) {
        const dl = deadlineRef.current;
        setSecondsLeft(Math.max(0, Math.floor((dl - anchoredNow()) / 1000)));
      } else {
        setSecondsLeft((s) => (s !== null && s > 0 ? s - 1 : s));
      }
    }, 1000);
    return () => clearInterval(t);
  }, [anchoredNow, timeLimitSec, result, gate, runMode]);

  // F-GAME S2-3: timer expiry AUTO-SUBMITS — the effect itself lives
  // below finishServer's definition (it fires that exact path, once,
  // guarded by autoSubmittedRef).

  const current = displayQuestions[index];
  const currentType = typeOf(current);
  // Dwell bookkeeping: when the displayed question changes, close the
  // previous question's interval and open a new one.
  useEffect(() => {
    if (result) return;
    const prev = dwellCurRef.current;
    if (prev && prev.id !== current.id) closeDwell();
    if (!dwellCurRef.current) dwellCurRef.current = { id: current.id, since: Date.now() };
  }, [closeDwell, current.id, result]);
  // Answered = the student actually answered: a multi item counts once
  // at least one box is checked; an order item counts only once the
  // student has re-placed a row (orderTouched) — presenting an initial
  // arrangement is not an answer (F-GAME S3-7; lib/tei.ts isAnswered).
  const answeredCount = displayQuestions.reduce((n, q) => {
    const t = typeOf(q);
    if (t === "multi") return n + ((multiAnswers[q.id]?.length ?? 0) > 0 ? 1 : 0);
    if (t === "order") return n + (orderTouched[q.id] ? 1 : 0);
    return n + (answers[q.id] !== undefined ? 1 : 0);
  }, 0);
  const isClient = props.grading === "client";
  const currentRevealed = isClient && revealed[current.id];

  // WP-2 (Oct 31, 2026): the reveal must be PRESENTED, not merely
  // rendered. The feedback block mounts below the options — measured
  // below the fold at desktop height (top 1,371px in a 700px
  // viewport) — and the shot row the student was watching unmounts
  // in the same act, so a DOM-only reveal left the explanation
  // outside the student's field of view; it first entered view on
  // the Back trip, exactly as the Panel's fresh look reported. On
  // the reveal transition for the current item, bring the block to
  // the student: scroll it into view (auto under reduced motion)
  // and focus it (it carries aria-live + tabIndex -1), so the
  // explanation and the citation stand on the spot — the sample
  // intro's own promise. Advancing stays the student's explicit
  // Next act, gated on the reveal as before. Once per item per
  // run: returning via Back re-reads at the student's own pace,
  // never a second yank. Client-graded faces only (sample +
  // why-rounds share this block); server-graded sets never render
  // it mid-run and are untouched.
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const presentedRef = useRef<Record<string, boolean>>({});
  useEffect(() => {
    if (!isClient || result || !currentRevealed) return;
    if (presentedRef.current[current.id]) return;
    presentedRef.current[current.id] = true;
    const el = feedbackRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    el.focus({ preventScroll: true });
  }, [current.id, currentRevealed, isClient, result]);

  /** RR-L15-02: while the saved-run check is in flight (or the resume
   *  prompt is up), the paid run is locked — no answer lands on a fresh
   *  run the student may be about to trade for their saved one. */
  function runLocked(): boolean {
    return !!runMode && gate !== "live";
  }

  function jumpTo(i: number) {
    if (runLocked()) return;
    setIndex(i);
  }

  function pick(i: number) {
    if (result || runLocked()) return;
    if (isClient && revealed[current.id]) return; // sample feedback locks the pick
    // Call Your Shot: in sample mode the pick no longer reveals on
    // its own — the item waits for its one-tap mark (commitShot),
    // and the reveal lands with the mark. Until then the pick stays
    // changeable, exactly like a server-mode pick before submit.
    if (isClient && shots[current.id]) return; // mark landed — the pick is committed
    // `i` is the DISPLAYED option position; answers are stored as the
    // original bank index so grading + review never see the shuffle.
    setAnswers((a) => ({ ...a, [current.id]: originalIndexFor(current.id, i) }));
    if (!isClient) return;
    // (sample reveal happens in commitShot, not here)
  }

  /** Call Your Shot (sample mode only): has the current item a pick
   *  still waiting for its mark? The ShotControl renders exactly
   *  then — after the pick, before the reveal. */
  const shotPending =
    isClient &&
    !currentRevealed &&
    !shots[current.id] &&
    (currentType === "single" ? answers[current.id] !== undefined : !!teiArmed[current.id]);

  /** The one-tap mark lands: record it and reveal the item — unless the
   *  item carries Why Round data, in which case the why step runs first
   *  (after this commit, before any reveal) and the reveal lands when
   *  the why commits (commitWhy). */
  function commitShot(shot: Shot) {
    if (!isClient || result || runLocked()) return;
    if (revealed[current.id] || shots[current.id]) return;
    shotsRef.current = { ...shotsRef.current, [current.id]: shot };
    setShots(shotsRef.current);
    const whyEntry =
      props.grading === "client" ? props.whyData?.[current.id] : undefined;
    if (whyEntry && !whyResults[current.id]) {
      setWhyActive(current.id);
      return;
    }
    setRevealed((r) => ({ ...r, [current.id]: true }));
  }

  /** The Why Round commits: record the per-item result and reveal. */
  function commitWhy(res: WhyResult) {
    if (!isClient || result || runLocked()) return;
    if (revealed[current.id]) return;
    setWhyResults((w) => ({ ...w, [current.id]: res }));
    setWhyActive(null);
    setRevealed((r) => ({ ...r, [current.id]: true }));
  }

  function toggleMulti(displayIdx: number) {
    if (result || runLocked()) return;
    if (isClient && revealed[current.id]) return; // sample feedback locks the set
    const orig = originalIndexFor(current.id, displayIdx);
    setMultiAnswers((prev) => {
      const cur = prev[current.id] ?? [];
      const next = cur.includes(orig) ? cur.filter((v) => v !== orig) : [...cur, orig];
      return { ...prev, [current.id]: next };
    });
  }

  function moveOrder(pos: number, dir: -1 | 1) {
    if (result || runLocked()) return;
    if (isClient && revealed[current.id]) return; // sample feedback locks the sequence
    const j0 = pos + dir;
    if (j0 < 0 || j0 >= arrangementFor(current.id).length) return; // no move, no engagement
    setOrderTouched((t) => (t[current.id] ? t : { ...t, [current.id]: true }));
    setMoveNote(`Moved "${(questions.find((q) => q.id === current.id) ?? current).options[arrangementFor(current.id)[pos]]}" to position ${j0 + 1} of ${arrangementFor(current.id).length}.`);
    setOrderAnswers((prev) => {
      const cur = prev[current.id] ?? arrangementFor(current.id);
      const j = pos + dir;
      if (j < 0 || j >= cur.length) return prev;
      const next = [...cur];
      const tmp = next[pos];
      next[pos] = next[j];
      next[j] = tmp;
      return { ...prev, [current.id]: next };
    });
  }

  // Mouse drag for order rows (the up/down buttons are the keyboard and
  // touch path — HTML drag events don't fire reliably on touchscreens).
  const dragPos = useRef<number | null>(null);
  function dropOrder(toPos: number) {
    const from = dragPos.current;
    dragPos.current = null;
    if (from === null || from === toPos) return;
    if (result || runLocked()) return;
    if (isClient && revealed[current.id]) return;
    setOrderTouched((t) => (t[current.id] ? t : { ...t, [current.id]: true }));
    setMoveNote(`Moved "${(questions.find((q) => q.id === current.id) ?? current).options[arrangementFor(current.id)[from]]}" to position ${toPos + 1} of ${arrangementFor(current.id).length}.`);
    setOrderAnswers((prev) => {
      const cur = [...(prev[current.id] ?? arrangementFor(current.id))];
      const [moved] = cur.splice(from, 1);
      cur.splice(toPos, 0, moved);
      return { ...prev, [current.id]: cur };
    });
  }

  /** Client-graded TEI items reveal on an explicit check (a pick can't
   *  auto-reveal a set or a sequence the student is still arranging).
   *  Call Your Shot: the check now only arms the item — the reveal
   *  itself waits for the one-tap mark (commitShot), same as a
   *  single-answer pick. An untouched order item has no pick to mark,
   *  so it checks straight through, exactly as before. */
  function checkCurrent() {
    if (!isClient || result || runLocked()) return;
    const engaged =
      currentType === "multi"
        ? (multiAnswers[current.id]?.length ?? 0) > 0
        : !!orderTouched[current.id];
    if (!engaged) {
      setRevealed((r) => ({ ...r, [current.id]: true }));
      return;
    }
    setTeiArmed((t) => ({ ...t, [current.id]: true }));
  }

  function finishClient() {
    if (runLocked()) return;
    closeDwell();
    const qs = (props as Extract<Props, { grading: "client" }>).questions;
    const byDomain = new Map<string, { total: number; correct: number }>();
    let correct = 0;
    // Same per-item grader the server runs (lib/tei.ts) — one scoring
    // rule for single, multi, and order, on every surface.
    const book = { ibc: { total: 0, correct: 0 }, other: { total: 0, correct: 0 } };
    const review: GradeResult["review"] = qs.map((q) => {
      const item = gradeQuestionAnswer(q, inputFor(q.id, questionType(q)));
      if (item.correct) correct += 1;
      const d = byDomain.get(q.domain) ?? { total: 0, correct: 0 };
      d.total += 1;
      if (item.correct) d.correct += 1;
      byDomain.set(q.domain, d);
      // Fork 2 Q1: same grade-time split as the server grader — one
      // vocabulary on every grading surface (client samples included;
      // their snapshots already carry the field).
      const bucket = isIBCItem(q) ? book.ibc : book.other;
      bucket.total += 1;
      if (item.correct) bucket.correct += 1;
      return { ...item, citation: cleanCitation(item.citation) };
    });
    const finalResult: GradeResult = {
      cert,
      mode,
      total: qs.length,
      correct,
      pct: Math.round((correct / qs.length) * 100),
      scaledScore: null,
      passed: null,
      domains: [...byDomain.entries()].map(([domain, d]) => ({
        domain,
        total: d.total,
        correct: d.correct,
        pct: Math.round((d.correct / d.total) * 100),
      })),
      bookSplit: book.ibc.total > 0 ? book : null,
      review,
    };
    buildAutopsy(finalResult);
    setJournalSessionId(mintMissJournalSessionId());
    setDwellSnap({ ...dwellRef.current });
    setResult(finalResult);
  }

  const finishServer = useCallback(async () => {
    if (gateRef.current !== "live") return;
    closeDwell();
    setSubmitting(true);
    setSubmitError(null);
    try {
      // Exam-identity cure (Inc385 residual): a new system grade
      // requires its verified persisted run standing server-side —
      // a claimed exam label alone never authorizes a review.
      // Flush the run save (cancelling the debounce, so no late
      // autosave resurrects the run after the graded clear) and
      // await it before grading. A failed flush still proceeds:
      // an earlier autosave may already stand, and if none does
      // the server rejects fail-closed with the answers retained.
      if (runMode === "system" && exam && userRef.current) {
        if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
        const state = buildRunState();
        if (state) {
          const flush = await fetch("/api/runs", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              cert,
              mode: runMode,
              state,
              ...(identityIntentRef.current
                ? { identityIntent: identityIntentRef.current }
                : {}),
            }),
          }).catch(() => null);
          // Inc394: if the flush was the issuance/reissue save, adopt
          // the returned token before grading presents it.
          if (flush?.ok) {
            const data = (await flush.json().catch(() => null)) as {
              runToken?: string;
            } | null;
            if (data?.runToken) runTokenRef.current = data.runToken;
            identityIntentRef.current = null;
          } else if (flush?.status === 409) {
            // Inc396: superseded at flush — clear intent and hold;
            // grading still proceeds and the server rejects
            // fail-closed against the standing identity.
            const body = (await flush.json().catch(() => null)) as {
              code?: string;
            } | null;
            if (body?.code === "RUN_SUPERSEDED") {
              identityIntentRef.current = null;
              enterHold();
            }
          }
        }
      }
      const res = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cert,
          mode,
          // Inc225-QA01: the exam identity rides the submission as
          // a cross-check against the saved run flushed above; the
          // label alone never authorizes a denominator or review.
          ...(exam ? { exam } : {}),
          // Inc394: the issued run token authorizes the grade against
          // the bound identity; the exam label stays a cross-check.
          ...(runMode === "system" && exam && runTokenRef.current
            ? { runToken: runTokenRef.current }
            : {}),
          answers: questions.map((q) => inputFor(q.id, typeOf(q))),
          // VDOC-1: the engine's dwell map rides along so the graded
          // attempt can carry the run's measured practice time (the
          // server sums it against the graded ids only — see
          // lib/memberdata.durationFromDwell). Same dwell the Run
          // Autopsy reads; no new tracking.
          dwell: { ...dwellRef.current },
          // TDOC-2: one submission identity per run, reused by every
          // retry of this finish — the server records the attempt
          // once, however many times the POST lands. The cite drill
          // (Run #33) carries no saved run but keeps the same
          // one-attempt-per-submission guarantee.
          ...(runMode || mode === "cite"
            ? { submissionId: `${stateRef.current.activeSeed ?? 0}|${startedAt()}` }
            : {}),
        }),
      });
      if (!res.ok) throw new Error(`Grading failed (${res.status})`);
      const data = (await res.json()) as GradeResult;
      buildAutopsy(data);
      setJournalSessionId(mintMissJournalSessionId());
      setDwellSnap({ ...dwellRef.current });
      setResult(data);
      // A graded run is finished — its in-progress save is spent.
      // (On a grading FAILURE nothing is cleared: the answers, and
      // their autosave, are still the student's safety net.)
      clearSavedRun();
    } catch {
      setSubmitError("Grading didn't go through. Your answers are still here — try submitting again.");
    } finally {
      setSubmitting(false);
    }
  }, [buildAutopsy, buildRunState, cert, clearSavedRun, closeDwell, enterHold, exam, inputFor, mode, questions, runMode]);

  // F-GAME S2-3: timer expiry AUTO-SUBMITS (it used to sit at 0:00
  // "submit when ready" — a timed run that never ends itself isn't a
  // sim). Grading is exactly the manual path's: server-side, and the
  // Sim's mid-run silence is untouched — nothing is revealed before
  // this moment, and the review that follows is the standard
  // post-submit one. Fires once (autoSubmittedRef); if it fails, the
  // error line shows and the manual submit stays available.
  useEffect(() => {
    if (!runMode || !timeLimitSec || gate !== "live" || result || submitting) return;
    if (secondsLeft === 0 && !autoSubmittedRef.current) {
      autoSubmittedRef.current = true;
      void finishServer();
    }
  }, [finishServer, gate, result, runMode, secondsLeft, submitting, timeLimitSec]);

  if (result) {
    // Sample results close the loop: the weakest domain (lowest hit rate)
    // names the one packet that fixes it. Price and product come from the
    // catalog data — never a figure typed into this component.
    const guide = productBySlug(`${cert}-guide`);
    const weakestDomain = result.domains.reduce<(typeof result.domains)[number] | null>(
      (acc, d) => (acc === null || d.correct / d.total < acc.correct / acc.total ? d : acc),
      null,
    );
    const strongestDomain = result.domains.reduce<(typeof result.domains)[number] | null>(
      (acc, d) => (acc === null || d.correct / d.total > acc.correct / acc.total ? d : acc),
      null,
    );
    // Honest weakest (F-GAME S2-1): a perfect run has NO weakest domain, and
    // domains tied for lowest are named as a tie — never one fabricated
    // name, and no Fix CTA hangs on a domain at full marks. weakestDomain
    // (first minimum) stays as the drill/CTA target when a real low exists.
    const minRate = result.domains.length
      ? Math.min(...result.domains.map((d) => d.correct / d.total))
      : 1;
    const lowDomains = result.domains.filter((d) => d.correct / d.total === minRate);
    const perfectRun = minRate >= 1;
    const honestWeakest = perfectRun ? null : weakestDomain;
    // Sample verdicts — the static diagnostic's thresholds, as percentages
    // (13/10/6 of 15) so they hold for any sample size.
    const verdict =
      result.pct >= 87
        ? "Exam pace — this is what ready feels like."
        : result.pct >= 67
          ? "Close. The breakdown below is your study map."
          : result.pct >= 40
            ? "Solid reps. The full guide builds from exactly here."
            : "Everyone starts somewhere — now you have seen the terrain, and the breakdown shows where to dig in.";
    const guideCta = honestWeakest && guide && (
      <p style={{ marginTop: 12 }}>
        <Link className="btn" href={`/cert/${cert}`}>
          Fix {honestWeakest.domain}: get the {CERTS[cert].name} Study Guide —{" "}
          {money(guide.price)}
        </Link>
      </p>
    );
    function persistDiagnostic() {
      try {
        const doms: Record<string, { r: number; t: number }> = {};
        for (const d of result!.domains) doms[d.domain] = { r: d.correct, t: d.total };
        const date = new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        localStorage.setItem(`pd_lib_${cert}`, "1");
        localStorage.setItem(
          `pd_diag_${cert}`,
          JSON.stringify({
            score: result!.correct,
            total: result!.total,
            doms,
            weak: honestWeakest?.domain ?? null,
            date,
          }),
        );
        setDiagSavedAt(date);
      } catch {
        // storage unavailable (private mode) — the on-screen report still counts
      }
    }
    const reviewById = new Map(result.review.map((r) => [r.questionId, r]));
    // The scored review covers the scored set. An EMT Exam System run
    // also presented pilot items (seat ruling, Oct 27, 2026): they are
    // in `questions` but deliberately NOT in result.review — their
    // grades ride result.pilot and render under their own heading
    // below. For every pre-pilot run shape the filter is a no-op:
    // the review already covers every question in the run.
    const localReview: LocalReview[] = questions
      .filter((q) => reviewById.has(q.id))
      .map((q) => {
        const r = reviewById.get(q.id)!;
        return {
          question: q as PublicQuestion,
          type: r.type ?? typeOf(q),
          chosen: r.chosen,
          correctIndex: r.correctIndex,
          selected: r.selected,
          correctIndices: r.correctIndices,
          order: r.order,
          correctOrder: r.correctOrder,
          correct: r.correct,
          explanation: r.explanation,
          citation: r.citation,
          shot: shots[q.id] ?? null,
        };
      });
    // The pilot limb's debrief rows: the pilot grades joined back to
    // the run's own question set (presentation ids — the join key the
    // run itself carried). Rendered separately below, post-run, the
    // one place a pilot item is ever identified as one.
    const pilotLocal: { review: GradeReviewItem; question: PublicQuestion }[] = (
      result.pilot?.review ?? []
    )
      .map((r) => ({
        review: r,
        question: questions.find((q) => q.id === r.questionId) as PublicQuestion | undefined,
      }))
      .filter(
        (x): x is { review: GradeReviewItem; question: PublicQuestion } => !!x.question,
      );
    // The review family's chip landings (F2 settlement) — the standing
    // note names where this family's doors actually land.
    const reviewLandings = codebookLandings(localReview.map((x) => x.citation));
    return (
      <div className="game">
        <h2>{title} — results</h2>
        {result.mode === "sample" ? (
          <div className="diag-report">
            <p>
              <b>📊 Your Tool Roll — diagnostic report</b>
            </p>
            <div className="readout-head">
              <ReadinessRing pct={result.pct} accent={CERTS[cert].accent} caption="this sample" />
              <div>
                <p>
                  <b>
                    Sample complete: {result.correct} of {result.total}.
                  </b>{" "}
                  {verdict}
                </p>
                <p style={{ color: "var(--slate)" }}>
                  A {result.total}-question sample diagnostic — a snapshot, not a prediction.
                </p>
                <InstructorLine
                  seed={result.correct * 31 + result.total * 7}
                />
              </div>
            </div>
            {diagSavedAt !== null ? (
              <>
                <ReadoutBars domains={result.domains} />
                {perfectRun ? (
                  <p>No weak domain in this sample — every domain came back at 100%.</p>
                ) : lowDomains.length > 1 ? (
                  <p>
                    Lowest domains, level:{" "}
                    <b>{lowDomains.map((d) => d.domain).join(" and ")}</b> — that is where the
                    next study hour goes.
                  </p>
                ) : (
                  weakestDomain && (
                    <p>
                      Weakest domain: <b>{weakestDomain.domain}</b> — that is where the next study
                      hour goes.
                    </p>
                  )
                )}
                {guideCta}
                <p>
                  ✓ <b>Report saved to your library</b>
                  {diagSavedAt ? ` — ${diagSavedAt}` : ""}.{" "}
                  <button type="button" className="gbtn" onClick={persistDiagnostic}>
                    Update it with this run
                  </button>
                </p>
              </>
            ) : (
              <>
                {/* TASTE F-4 (Phase 2 Lane E2, Oct 21, 2026): every domain bar
                    renders UNBLURRED on the end screen — the diagnostic payoff
                    is the taste, not the meter. The account ask is what saving
                    honestly buys: the saved report, streaks, and the MissDeck.
                    (This replaces the designed closer's blurred middle; the
                    change is recorded in the Lane E2 record, not silent.) */}
                <ReadoutBars domains={result.domains} />
                {strongestDomain && (
                  <p>
                    Strongest domain: <b>{strongestDomain.domain}</b> ({strongestDomain.correct} /{" "}
                    {strongestDomain.total})
                  </p>
                )}
                {perfectRun ? (
                  <p>No weak domain in this sample — every domain came back at 100%.</p>
                ) : lowDomains.length > 1 ? (
                  <p>
                    Lowest domains, level:{" "}
                    <b>{lowDomains.map((d) => d.domain).join(" and ")}</b> — that is where the
                    next study hour goes.
                  </p>
                ) : (
                  weakestDomain && (
                    <p>
                      Weakest domain: <b>{weakestDomain.domain}</b> — that is where the next study
                      hour goes.
                    </p>
                  )
                )}
                <p style={{ color: "var(--slate)" }}>
                  Every score above is yours, saved or not. A free account saves this report to
                  your library, starts your streak, and builds your MissDeck from the questions you
                  missed.
                </p>
                <p>
                  <button type="button" className="gbtn" onClick={persistDiagnostic}>
                    💾 Save my full diagnostic report to my library — free
                  </button>{" "}
                  <span style={{ color: "var(--slate)" }}>
                    Free account, no card. Saves the report and the pack.
                  </span>
                </p>
                {guideCta}
              </>
            )}
          </div>
        ) : (
          <>
            <div className="readout-head">
              <ReadinessRing pct={result.pct} accent={CERTS[cert].accent} caption="this run" />
              <div>
                <p className="score-big">
                  {result.correct} / {result.total} correct · {result.pct}%
                </p>
                <InstructorLine
                  seed={result.correct * 31 + result.total * 7}
                />
              </div>
            </div>
            {exam && result.mode === "system" && (
              <p className="resume-actions">
                <Link className="gbtn alt" href={`/practice/${cert}/system/${exam}`}>
                  {"\u21bb"} Reset this exam — start a fresh attempt
                </Link>{" "}
                <span style={{ color: "var(--slate)" }}>
                  This score is saved to your Career record for this exam; a fresh
                  attempt adds to it, never erases it.
                </span>
              </p>
            )}
            {result.mode === "sim" && result.scaledScore !== null && (
              <p className={result.passed ? "pass-line pass" : "pass-line fail"}>
                Tool Roll — scaled score: <b>{result.scaledScore}</b> —{" "}
                {result.passed
                  ? "that's pass pace (75 is the line). Keep the reps coming."
                  : "below the scaled-75 pass line. The domain bars below show where the points are."}
              </p>
            )}
            {result.mode === "cite" &&
              (() => {
                // Run #33 (Oct 26, 2026): the drill's score is the
                // TIME-TO-CITE. Each item's pin is the bank's citation
                // of record — the same verified record the review below
                // prints — and the time is the engine's own dwell for
                // that item, the same dwell the grade POST carried.
                const rows = result.review.map((r, i) => ({
                  n: i + 1,
                  correct: r.correct,
                  citation: r.citation,
                  sec: dwellSnap[r.questionId] ?? null,
                }));
                const cited = rows
                  .filter((t) => t.correct && t.sec !== null)
                  .map((t) => Math.round(t.sec as number))
                  .sort((a, b) => a - b);
                const median =
                  cited.length === 0
                    ? null
                    : cited.length % 2 === 1
                      ? cited[(cited.length - 1) / 2]
                      : Math.round((cited[cited.length / 2 - 1] + cited[cited.length / 2]) / 2);
                return (
                  <div style={{ marginTop: 16 }}>
                    <h3 style={{ margin: "0 0 6px" }}>Time to cite</h3>
                    <p style={{ margin: "0 0 8px" }}>
                      You found and cited <b>{result.correct} of {result.total}</b>.
                      {median !== null && (
                        <>
                          {" "}
                          Median time-to-cite on the ones you nailed: <b>{median}s</b> — the
                          budget is 60s a question.
                        </>
                      )}
                    </p>
                    <ol style={{ margin: 0, paddingLeft: 20 }}>
                      {rows.map((t) => (
                        <li key={t.n} style={{ marginBottom: 4 }}>
                          {t.correct ? "✓ Cited" : "✗ Missed"}
                          {t.sec !== null && <> in {Math.round(t.sec)}s</>}
                          {t.citation && (
                            <>
                              {" "}— <span className="cite">{t.citation}</span>
                            </>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })()}
            <ReadoutBars domains={result.domains} />
          </>
        )}
        {result.mode === "sample" && (
          <p style={{ marginTop: 12 }}>
            Come back tomorrow — the Desk posts one Daily Size-Up for the whole Desk, and
            the <Link href="/qotd">Daily Size-Up page</Link> keeps your daily
            streak.
          </p>
        )}
        {mode !== "sample" && <TutorCoach cert={cert} />}
        {/* COMP2-4 half 1: the interpretation block — the score read
            against the published standard, immediately before the
            autopsy's miss classification. Sample screens keep their
            one paid pointer (the Fix CTA above is the door the block
            names); run screens close on a member door: the Due pile
            when this run put single-answer misses from the weakest
            domain into it, else the cert's practice desk. */}
        {(() => {
          const weakPileMiss =
            honestWeakest !== null &&
            result.review.some((r) => {
              if (r.correct) return false;
              const q = questions.find((qq) => qq.id === r.questionId);
              if (!q || q.domain !== honestWeakest.domain) return false;
              return (r.type ?? typeOf(q)) === "single";
            });
          return (
            <ScoreInterpretation
              score={result.correct}
              total={result.total}
              domains={result.domains}
              kind={result.mode === "sample" ? "sample" : "run"}
              full={result.mode !== "sample" || diagSavedAt !== null}
              guideName={
                result.mode === "sample" ? `${CERTS[cert].name} Study Guide` : undefined
              }
              door={
                result.mode === "sample" || !honestWeakest
                  ? null
                  : weakPileMiss
                    ? {
                        href: "/profile#miss-deck",
                        label: `Review your ${honestWeakest.domain} misses in the Due pile`,
                      }
                    : {
                        href: `/practice/${cert}`,
                        label: `Back to the ${CERTS[cert].short} practice desk`,
                      }
              }
            />
          );
        })()}
        {autopsySnap && (
          <RunAutopsy
            snap={autopsySnap}
            full={mode !== "sample" || diagSavedAt !== null}
            cert={cert}
          />
        )}
        <h4 className="review-h">Review</h4>
        {result.mode === "sample" && ready && !user && (
          <p className="tutor-note">
            🎓 Talk to Dispatch is still completing — the tutor stays dark until the Launch
            Sitting, and opens on its proving record. When it opens, <a href="/login">sign in</a>
            to get the tutor&apos;s walk-through of any question below — free members
            included. One prompt, at the head of the review, on purpose (TASTE F-8).
          </p>
        )}
        <ol role="list" className="review-list">
          {localReview.map((r, i) => (
            <li key={r.question.id} className={r.correct ? "rev right" : "rev wrong"}>
              <p className="rev-stem">
                {i + 1}. {r.question.stem}
              </p>
              <p className="rev-answer">
                {r.type === "multi"
                  ? r.correct
                    ? `✓ Correct — you selected ${lettersOf((r.selected ?? []).map((oi) => displayIndexFor(r.question.id, oi)))}: ${setText(r.selected ?? [], r.question.options)}`
                    : `✗ You selected ${(r.selected?.length ?? 0) > 0 ? `${lettersOf((r.selected ?? []).map((oi) => displayIndexFor(r.question.id, oi)))}: ${setText(r.selected ?? [], r.question.options)}` : "(no selections)"} · Correct set: ${lettersOf((r.correctIndices ?? []).map((oi) => displayIndexFor(r.question.id, oi)))}: ${setText(r.correctIndices ?? [], r.question.options)}`
                  : r.type === "order"
                    ? r.correct
                      ? `✓ Correct order — ${sequenceText(r.order ?? [], r.question.options)}`
                      : `✗ Your order: ${(r.order?.length ?? 0) > 0 ? sequenceText(r.order ?? [], r.question.options) : "(no answer)"} · Correct order: ${sequenceText(r.correctOrder ?? [], r.question.options)}`
                    : r.correct
                      ? `✓ Correct — ${r.question.options[r.correctIndex]}`
                      : `✗ You picked ${r.chosen !== null ? r.question.options[r.chosen] : "(no answer)"} · Correct: ${r.question.options[r.correctIndex]}`}
              </p>
              <p className="rev-why">{explanationFor(r.question.id, r.explanation)}</p>
              {r.shot && (
                <p>
                  You said: <b>{SHOT_LABELS[r.shot]}</b>.
                </p>
              )}
              {r.citation && <p className="cite">Reference: {r.citation}</p>}
              {props.grading === "server" && result.mode !== "sample" && (
                <CitationLinks
                  citation={r.citation}
                  accentCert={cert}
                  familyHasLinks={reviewLandings.section + reviewLandings.chapter > 0}
                  noteLandings={localReview.find((x) => hasCodebookLinks(x.citation)) === r ? reviewLandings : null}
                />
              )}
              <DeltaMarkChip questionId={r.question.id} />
              {!(result.mode === "sample" && !user) && (
                <TutorExplain questionId={r.question.id} />
              )}
              <FlagQuestion questionId={r.question.id} />
              {/* Miss journal (Hour 111): the entry control lives
                  on the review screen only, on MISSED rows only,
                  beside the flag — and only for a signed-in
                  account (a signed-out run has no account to hold
                  a journal; the TutorExplain suppression above is
                  the precedent). */}
              {!r.correct && user && journalSessionId && (
                <MissJournalControl
                  questionId={r.question.id}
                  sessionId={journalSessionId}
                  cert={cert}
                  mode={mode}
                />
              )}
            </li>
          ))}
        </ol>
        {user && journalSessionId && (
          <MissJournalSessionBlock sessionId={journalSessionId} />
        )}
        {result.pilot && pilotLocal.length > 0 && (
          <>
            <h4 className="review-h">Field-test questions — unscored</h4>
            <p className="tutor-note">
              🧪 Like the real exam, this run mixed {result.pilot.presented} field-test
              questions in with the scored set. They did <b>not</b> count toward your
              score above — this is bonus intel from the field test: you answered{" "}
              {result.pilot.correct} of {result.pilot.presented} correctly.
            </p>
            <ol role="list" className="review-list">
              {pilotLocal.map(({ review: r, question: q }) => (
                <li key={r.questionId} className={r.correct ? "rev right" : "rev wrong"}>
                  <p className="rev-stem">{q.stem}</p>
                  <p className="rev-answer">
                    {r.correct
                      ? `✓ Correct — ${q.options[r.correctIndex]}`
                      : `✗ You picked ${r.chosen !== null ? q.options[r.chosen] : "(no answer)"} · Correct: ${q.options[r.correctIndex]}`}
                  </p>
                  <p className="rev-why">{explanationFor(r.questionId, r.explanation)}</p>
                  {r.citation && <p className="cite">Reference: {r.citation}</p>}
                </li>
              ))}
            </ol>
          </>
        )}
        <button type="button" className="gbtn" onClick={() => window.location.reload()}>
          Run it again
        </button>
        {/* Taste-Cutoff Pattern (Oct 18, 2026): on the free sample, the
            visitor's artifact — report, interpretation, autopsy, review —
            renders in full first; the invitation is the result's final
            element, in Eric's words. Signed-out visitors only: a member's
            sample result carries no invitation. (The old mid-report
            Join-free block came out — the signup ask no longer sits
            inside the artifact.) */}
        {result.mode === "sample" && ready && !user && (
          <p className="taste-invite">
            <b>Like it? Sign up to become a member and join the team.</b>{" "}
            <Link className="btn" href="/signup">
              Join free
            </Link>
          </p>
        )}
      </div>
    );
  }

  // RR-L15-02 resume gate (paid shapes only): while the saved-run
  // check is in flight the quiz renders INERT (handlers locked, the
  // sync line says what is happening) — the student can't answer a
  // fresh run they may be about to trade for their saved one, and the
  // SSR HTML keeps carrying the real practice UI. A found run swaps
  // the whole card for the resume prompt.
  const gated = !!runMode && gate !== "live";
  if (runMode && gate === "prompt" && savedCandidate) {
    const left = answeredCountOf(savedCandidate);
    // CURE-06 (J2 standing P3): the place this card kept is the
    // BROWSING place — applyResume lands on savedCandidate.index, the
    // question the member was reading when the run last saved, never
    // on the last answered question. The card names that place below,
    // computed exactly as applyResume computes it, so the words and
    // the landing can never disagree.
    const landing = Math.min(savedCandidate.index, questions.length - 1) + 1;
    // A Sim whose deadline passed while the candidate was away: the
    // prompt tells that truth plainly, and "pick up" becomes "submit
    // it as it stands" — applyResume lands at 0:00 and the auto-submit
    // grades exactly the answers already given.
    const simExpired =
      runMode === "sim" && savedCandidate.secondsLeft !== null && savedCandidate.secondsLeft <= 0;
    return (
      <div className="game">
        <h2>{title}</h2>
        {simExpired ? (
          <p>
            <b>⏱ Time ran out on this Timed Run while you were away</b> — {left} of{" "}
            {questions.length} answered. The Sim runs on a hard deadline, like the real
            exam: the clock kept running. Submit it as it stands and the answers you gave
            are graded — nothing more can be added.
          </p>
        ) : (
          <p>
            <b>⏸ You left a run in progress</b> — {left} of {questions.length} answered
            {savedCandidate.secondsLeft !== null &&
              savedCandidate.secondsLeft > 0 &&
              `, with ${fmtTime(savedCandidate.secondsLeft)} left on the clock`}
            . Your place is saved to your account — it follows you to any device, and nothing
            from it has been graded. Picking up takes you back to Question {landing} — where
            you stopped reading, not the last question you answered.
          </p>
        )}
        <p className="resume-actions">
          <button type="button" className="gbtn" onClick={applyResume}>
            {simExpired ? "Submit the run as it stands" : "▶ Pick up where I left off"}
          </button>{" "}
          <button type="button" className="gbtn alt" onClick={discardSaved}>
            ↻ Start over — throw this run away
          </button>
        </p>
      </div>
    );
  }

  // TDOC-2 divergence hold: while this tab was open, the run was
  // picked up in another tab or on another device and newer work was
  // saved there. This tab stopped saving the moment it saw that — its
  // answers were never written over the newer run, and they are not
  // part of it. The panel says exactly that; reloading offers the
  // saved run through the normal resume gate.
  if (runMode && gate === "held") {
    return (
      <div className="game">
        <h2>{title}</h2>
        <p>
          <b>⏸ This run was picked up somewhere else</b> — another tab or device saved
          newer work on it while this tab was open. This tab has stopped saving, so
          nothing here can overwrite that newer run — and the answers in this tab are
          not part of it. The saved run is the one that counts, and it&apos;s waiting
          for you.
        </p>
        <p className="resume-actions">
          <button
            type="button"
            className="gbtn"
            onClick={() => window.location.reload()}
          >
            Reload — continue the saved run
          </button>
        </p>
      </div>
    );
  }

  const clientQuestion = isClient
    ? (props as Extract<Props, { grading: "client" }>).questions[index]
    : null;
  // The current question in CANONICAL (bank) option order — order rows are
  // rendered from the student's sequence of original indices, so their
  // texts come from here, not from the possibly-shuffled display copy.
  const canonicalCurrent = questions.find((q) => q.id === current.id) ?? current;

  return (
    <div className="game" inert={gated} aria-busy={gated}>
      <div className="quiz-head">
        <h2>{title}</h2>
        {secondsLeft !== null && (
          <span className={secondsLeft === 0 ? "timer done" : "timer"} aria-live="off">
            ⏱ {fmtTime(secondsLeft)}
            {secondsLeft === 0 ? (submitting ? " — time's up, submitting your run…" : " — time's up") : ""}
          </span>
        )}
      </div>
      <div className="timerbar" aria-hidden="true">
        <div style={{ width: `${(answeredCount / displayQuestions.length) * 100}%` }} />
      </div>
      <p className="quiz-meta">
        Question {index + 1} of {displayQuestions.length} · {current.domain}
        {answeredCount > 0 && ` · ${answeredCount} answered`}
      </p>
      {runMode && (
        <p className="sync-line" aria-live="polite">
          {gate === "loading"
            ? "Checking for a saved run…"
            : !user && ready
              ? "⚠ You're not signed in on this device — your progress is kept in this browser only, where anyone using this browser can see and change it."
              : syncState === "saved"
                ? runMode === "sim"
                  ? "✓ Progress saved to your account — the run will be waiting here, on any device. The clock won't: this Sim is on a hard deadline, and it keeps running while you're away."
                  : "✓ Progress saved to your account — leave whenever you need to; this run will be waiting here, on any device."
                : syncState === "saving"
                  ? "Saving your progress…"
                  : syncState === "local"
                    ? "⚠ Couldn't reach the server just now — your progress is kept in this browser and keeps trying to sync. Nothing is lost."
                    : "Your run saves as you go — leave whenever you need to and pick it up here, on any device. Nothing is graded until you submit."}
        </p>
      )}
      <div className="runmap-wrap">
        <button
          type="button"
          className="gbtn alt"
          aria-expanded={mapOpen}
          aria-controls={mapOpen ? mapPanelId : undefined}
          onClick={() => setMapOpen((o) => !o)}
        >
          🗺 Question map — {answeredCount} of {displayQuestions.length} answered
        </button>
        {mapOpen && (
          <nav className="runmap" id={mapPanelId} aria-label="Question map">
            {displayQuestions.map((q, i) => {
              const t = typeOf(q);
              const done =
                t === "multi"
                  ? (multiAnswers[q.id]?.length ?? 0) > 0
                  : t === "order"
                    ? !!orderTouched[q.id]
                    : answers[q.id] !== undefined;
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`runmap-cell${done ? " done" : ""}${i === index ? " current" : ""}`}
                  aria-current={i === index ? "true" : undefined}
                  aria-label={`Question ${i + 1}${done ? ", answered" : ""}`}
                  onClick={() => jumpTo(i)}
                >
                  {i + 1}
                </button>
              );
            })}
          </nav>
        )}
      </div>
      <p className="qotd-stem">{current.stem}</p>
      {currentType === "multi" ? (
        <>
          <div className="opts" role="group" aria-label="Select all that apply">
            {current.options.map((opt, i) => {
              const orig = originalIndexFor(current.id, i);
              const checked = (multiAnswers[current.id] ?? []).includes(orig);
              let cls = "optbtn tei-check";
              if (isClient && currentRevealed && clientQuestion) {
                if ((clientQuestion.answerIndices ?? []).includes(orig)) cls = "optbtn tei-check right";
                else if (checked) cls = "optbtn tei-check wrong";
              } else if (checked) {
                cls = "optbtn tei-check picked";
              }
              return (
                <label key={i} className={cls}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!!result || currentRevealed}
                    onChange={() => toggleMulti(i)}
                  />{" "}
                  <b>{String.fromCharCode(65 + i)}.</b> {opt}
                </label>
              );
            })}
          </div>
          <p className="quiz-meta" aria-live="polite">
            {(multiAnswers[current.id]?.length ?? 0)} of {current.options.length} selected ·
            Select all that apply. Scored all-or-nothing — the full correct set earns the point.
          </p>
          {isClient && !currentRevealed && (
            <p>
              <button
                type="button"
                className="gbtn"
                disabled={(multiAnswers[current.id]?.length ?? 0) === 0}
                onClick={checkCurrent}
              >
                Check answer
              </button>
            </p>
          )}
        </>
      ) : currentType === "order" ? (
        <>
          <ol role="list" className="tei-order-list">
            {arrangementFor(current.id).map((orig, pos) => {
              const locked = !!result || currentRevealed;
              let cls = "tei-order-row";
              if (isClient && currentRevealed && clientQuestion) {
                cls += (clientQuestion.correctOrder ?? [])[pos] === orig ? " right" : " wrong";
              }
              return (
                <li
                  key={orig}
                  className={cls}
                  draggable={!locked}
                  onDragStart={() => {
                    dragPos.current = pos;
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => dropOrder(pos)}
                >
                  <span className="tei-order-num" aria-hidden="true">
                    {pos + 1}.
                  </span>
                  <span className="tei-order-text">{canonicalCurrent.options[orig]}</span>
                  <span className="tei-order-btns">
                    <button
                      type="button"
                      className="gbtn alt tei-move"
                      disabled={locked || pos === 0}
                      aria-label={`Move "${canonicalCurrent.options[orig]}" up`}
                      onClick={() => moveOrder(pos, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="gbtn alt tei-move"
                      disabled={locked || pos === arrangementFor(current.id).length - 1}
                      aria-label={`Move "${canonicalCurrent.options[orig]}" down`}
                      onClick={() => moveOrder(pos, 1)}
                    >
                      ↓
                    </button>
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="quiz-meta" aria-live="polite">
            Put the steps in the correct order — drag a row, or use its ↑ ↓ buttons. Scored
            all-or-nothing — the exact sequence earns the point.{moveNote ? ` ${moveNote}` : ""}
          </p>
          {isClient && !currentRevealed && (
            <p>
              <button type="button" className="gbtn" onClick={checkCurrent}>
                Check answer
              </button>
            </p>
          )}
        </>
      ) : (
        <div className="opts">
          {current.options.map((opt, i) => {
            let cls = "optbtn";
            if (isClient && currentRevealed) {
              if (originalIndexFor(current.id, i) === clientQuestion!.answerIndex) cls = "optbtn right";
              else if (answers[current.id] === originalIndexFor(current.id, i)) cls = "optbtn wrong";
            } else if (answers[current.id] === originalIndexFor(current.id, i)) {
              cls = "optbtn picked";
            }
            return (
              <button key={i} type="button" className={cls} onClick={() => pick(i)}>
                <b>{String.fromCharCode(65 + i)}.</b> {opt}
              </button>
            );
          })}
        </div>
      )}
      {shotPending && <ShotControl onShot={commitShot} />}
      {isClient &&
        whyActive === current.id &&
        !currentRevealed &&
        props.grading === "client" &&
        props.whyData?.[current.id] &&
        clientQuestion && (
          <WhyRoundPanel
            itemId={current.id}
            entry={props.whyData[current.id]}
            runnerUpText={clientQuestion.options[props.whyData[current.id].runnerUp]}
            onDone={commitWhy}
          />
        )}
      {isClient && currentRevealed && clientQuestion && (
        <div className="qotd-feedback" aria-live="polite" ref={feedbackRef} tabIndex={-1}>
          {currentType === "single" ? (
            <p className={answers[current.id] === clientQuestion.answerIndex ? "fb-right" : "fb-wrong"}>
              {answers[current.id] === clientQuestion.answerIndex
                ? "Correct. "
                : `Not quite — the answer is ${String.fromCharCode(65 + displayIndexFor(current.id, clientQuestion.answerIndex))}. `}
              {explanationFor(current.id, clientQuestion.explanation)}
            </p>
          ) : currentType === "multi" ? (
            <p className={isCorrectAnswer(clientQuestion, inputFor(current.id, "multi")) ? "fb-right" : "fb-wrong"}>
              {isCorrectAnswer(clientQuestion, inputFor(current.id, "multi"))
                ? "Correct. "
                : `Not quite — the correct set is ${lettersOf((clientQuestion.answerIndices ?? []).map((oi) => displayIndexFor(current.id, oi)))}: ${setText(clientQuestion.answerIndices ?? [], clientQuestion.options)}. `}
              {explanationFor(current.id, clientQuestion.explanation)}
            </p>
          ) : (
            <p className={isCorrectAnswer(clientQuestion, inputFor(current.id, "order")) ? "fb-right" : "fb-wrong"}>
              {isCorrectAnswer(clientQuestion, inputFor(current.id, "order"))
                ? "Correct. "
                : orderTouched[current.id]
                  ? `Not quite — the correct order is: ${sequenceText(clientQuestion.correctOrder ?? [], clientQuestion.options)}. `
                  : `No placement — you didn't arrange the steps. The correct order is: ${sequenceText(clientQuestion.correctOrder ?? [], clientQuestion.options)}. `}
              {explanationFor(current.id, clientQuestion.explanation)}
            </p>
          )}
          {shots[current.id] && (
            <p>
              You said: <b>{SHOT_LABELS[shots[current.id]]}</b>.
            </p>
          )}
          {whyResults[current.id] &&
            props.grading === "client" &&
            props.whyData?.[current.id] && (
              <WhyReadout
                entry={props.whyData[current.id]}
                result={whyResults[current.id]}
                runnerUpText={clientQuestion.options[props.whyData[current.id].runnerUp]}
              />
            )}
          {cleanCitation(clientQuestion.citation) && (<p className="cite">Reference: {cleanCitation(clientQuestion.citation)}</p>)}
          <DeltaMarkChip questionId={current.id} />
        </div>
      )}
      <div className="quiz-nav">
        <button
          type="button"
          className="gbtn alt"
          disabled={index === 0}
          onClick={() => jumpTo(Math.max(0, index - 1))}
        >
          ← Back
        </button>
        {index < displayQuestions.length - 1 ? (
          <button
            type="button"
            className="gbtn"
            disabled={isClient && !currentRevealed}
            onClick={() => jumpTo(Math.min(displayQuestions.length - 1, index + 1))}
          >
            Next →
          </button>
        ) : isClient ? (
          <button type="button" className="gbtn" disabled={!currentRevealed} onClick={finishClient}>
            See my score
          </button>
        ) : (
          <><button type="button" className="gbtn" disabled={submitting} onClick={() => void finishServer()} aria-busy={submitting}>
            {submitting ? "Grading…" : "Submit for grading"}
          </button><span role="status" className="sr-only">{submitting ? "Grading…" : ""}</span></>
        )}
      </div>
      {!isClient && index === displayQuestions.length - 1 && answeredCount < displayQuestions.length && (
        <p className="cite">Heads up: {displayQuestions.length - answeredCount} unanswered — they grade as wrong.</p>
      )}
      {runMode && secondsLeft === 0 && (
        <p>
          <button type="button" className="gbtn" disabled={submitting} onClick={() => void finishServer()} aria-busy={submitting}>
            {submitting ? "Grading…" : "Submit for grading"}
          </button><span role="status" className="sr-only">{submitting ? "Grading…" : ""}</span>{" "}
          <span style={{ color: "var(--slate)" }}>
            Time is up — the run submits itself; this button is here if that send needs a retry.
          </span>
        </p>
      )}
      <p className={submitError ? "form-error" : undefined} role="alert" style={submitError ? undefined : { margin: 0 }}>{submitError ?? ""}</p>
    </div>
  );
}
