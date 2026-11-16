/**
 * lib/step-faces.ts — THE STEP FACES, instantiated per track
 * (Doors, Not Scrolls — limb 2, the condensed-copy conform,
 * built Nov 12, 2026).
 *
 * Source of record: Division's supply "DOORS, NOT SCROLLS —
 * CONDENSED COPY: THE STEP FACES (Pattern + FF-I Set)"
 * (files/, sha256 7140ab90…). Every step face takes the
 * supply's form — headline · one line · one action — with the
 * full content staged behind the door each action opens
 * (condensation relocates; it never deletes).
 *
 * The pattern copy carries verbatim. Only the track's own
 * facts substitute, per the supply's instantiation rules:
 * the cert's name + one-clause identity on the door · its
 * section structure in the Overview and Quiz lines (from the
 * Quiz Flow standard's Part 4 maps of record, 567aafd3, as
 * conformed) · its bank count in the Flashcards line · its
 * exam-format line on the Timed Exam face from the
 * exam-format basis of record. FF-I's set is the supply's
 * filled exemplar, carried whole.
 *
 * Door targets are the surfaces that hold each step's content
 * today: the desk's own sections (#exam · #pretest · #learn ·
 * #practice · #lab · #next — the #pretest spot is
 * components/PreTestSpot.tsx), the library's glossary, the
 * flashcards hub, and the practice system's worked/system
 * faces. Nothing is removed by this module; the menu is the
 * condensed face, the rooms behind it stand as built.
 *
 * WITHHELD: the HazMat Technician entry is STAGED ONLY. Its
 * desk is dormant/withheld by ruling, so no open face renders
 * it — components/StepFaces.tsx returns null for a withheld
 * track, and the Technician desk does not seat the component.
 * Its copy instantiates here, behind the same gate as its
 * pre-test, exactly as the supply's withheld-door rule prints.
 */

/**
 * The CFI entry's bank count DERIVES from the live bank through
 * the estate's loader — the pre-test's pattern (lib/pretest.ts:
 * pretestTerms reads bankSize as bank.length off bankFor) — and
 * is never a literal: the hardcoded 324 of record went stale the
 * day the bank grew to 340 (the Sixteen, Nov 13, 2026) while the
 * step faces kept printing it (QA cure charge, Run 533
 * adjudication, Nov 14, 2026). The derivation evaluates once at
 * module load; the source and mechanism are the pre-test's own.
 * This module's consumers are server components only
 * (components/StepFaces.tsx and the desk pages — the [slug] desk
 * already imports bankFor itself), the same server posture the
 * pre-test's bank reads stand in.
 */
import { bankFor } from "./questions";

export interface StepFace {
  headline: string;
  line: string;
  action: string;
  href: string;
  /** The Timed Exam face's format line — from the basis of
   *  record where one exists. FO-I has none; its line states
   *  the instrument's own terms only (Division, 0ce7b0f8). */
  formatLine?: string;
}

export interface TrackStepFaces {
  /** Desk key: the [slug] cert slug, or the standalone desk's
   *  path stem (driver-operator · fire-officer-1 · hazmat-*). */
  key: string;
  doorName: string;
  identity: string;
  withheld?: boolean;
  steps: StepFace[];
}

const CLOSED_BOOK = "Closed book — recall, the way the real exam runs.";
const OPEN_BOOK = "Open book — your references, the way the real exam allows.";

interface TrackFacts {
  key: string;
  doorName: string;
  identity: string;
  desk: string;
  /** The Overview line's structure phrase, e.g. "its thirteen areas". */
  structure: string;
  /** The Quiz line's unit word, e.g. "area" · "domain" · "module". */
  unit: string;
  /** Bank count of record, for the Flashcards line. */
  bankCount: number;
  formatLine?: string;
  /** Deep-Dive + Timed Exam doors: the practice-system faces
   *  for the six [slug] certs; the standalone desks carry
   *  theirs in their own practice span. */
  systemFaces: boolean;
  /** FO-I's desk carries no #learn section; its lesson door
   *  opens the desk's standing section instead. */
  lessonAnchor?: string;
  quizAnchor?: string;
  /** The standalone desks' practice-span anchor (FO-I's is
   *  #practice-zone) — the Deep-Dive + Timed Exam fallback
   *  where no practice-system face serves the track. */
  practiceAnchor?: string;
  withheld?: boolean;
}

function buildTrack(f: TrackFacts): TrackStepFaces {
  const desk = f.desk;
  return {
    key: f.key,
    doorName: f.doorName,
    identity: f.identity,
    withheld: f.withheld,
    steps: [
      {
        headline: "Start here.",
        line: `What ${f.doorName} tests across ${f.structure}, how this path is built, and what passing takes.`,
        action: "Read the overview",
        href: `${desk}#exam`,
      },
      {
        headline: "The Pre-Test — your starting point, ten questions.",
        line: "Drawn across the whole bank, taken cold. A mirror, not a gate.",
        action: "Begin",
        href: `${desk}#pretest`,
      },
      {
        headline: "The words of the trade.",
        line: "The terms this certification actually uses — learn them the way the exam will use them.",
        action: "Open the glossary",
        href: "/library#glossary",
      },
      {
        headline: "The lesson.",
        line: "The teaching itself, section by section — each one short enough to finish, deep enough to hold.",
        action: "Start the lesson",
        href: `${desk}${f.lessonAnchor ?? "#learn"}`,
      },
      {
        headline: "Check your ground.",
        line: `One question at a time after each ${f.unit} — then your read by ${f.unit}: what held, what didn't.`,
        action: "Start the quiz",
        href: `${desk}${f.quizAnchor ?? "#practice"}`,
      },
      {
        headline: "Put your hands on it.",
        line: "The skill, worked — not watched. Scenarios and drills that make the lesson stick.",
        action: "Enter",
        href: `${desk}#lab`,
      },
      {
        headline: "Go deeper.",
        line: "The why behind the what — the code, the science, and the cases, for when the basics are already yours.",
        action: "Dive in",
        href: f.systemFaces ? `/practice/${f.key}/worked` : `${desk}${f.practiceAnchor ?? "#practice"}`,
      },
      {
        headline: "Drill it until it's yours.",
        line: `${f.bankCount} questions' worth of hard points, one card at a time.`,
        action: "Start drilling",
        href: "/flashcards",
      },
      {
        headline: "The timed run.",
        line: "Exam conditions, exam clock — the full rehearsal before the real room.",
        action: "Start the run",
        href: f.systemFaces ? `/practice/${f.key}/system` : `${desk}${f.practiceAnchor ?? "#practice"}`,
        formatLine: f.formatLine,
      },
      {
        headline: "Where this leads.",
        line: "The next certification, the next door, the next step in the career — mapped from where you just finished.",
        action: "See the path",
        href: `${desk}#next`,
      },
    ],
  };
}

/** FF-I — the supply's filled exemplar set, carried whole. */
const FF1: TrackStepFaces = {
  key: "ff1",
  doorName: "Firefighter I",
  identity: "The foundation certification — the fire service's front door.",
  steps: [
    {
      headline: "Start here.",
      line: "What Firefighter I tests across its thirteen areas, how this path is built, and what passing takes.",
      action: "Read the overview",
      href: "/cert/ff1#exam",
    },
    {
      headline: "The Pre-Test — your starting point, ten questions.",
      line: "Drawn across the whole bank, taken cold. A mirror, not a gate.",
      action: "Begin",
      href: "/cert/ff1#pretest",
    },
    {
      headline: "The words of the trade.",
      line: "Fire behavior, construction, hose and ladders — the terms FF-I uses, the way the exam uses them.",
      action: "Open the glossary",
      href: "/library#glossary",
    },
    {
      headline: "The lesson.",
      line: "Thirteen areas, taught one at a time — from orientation to prevention, each with its own worked examples.",
      action: "Start the lesson",
      href: "/cert/ff1#learn",
    },
    {
      headline: "Check your ground.",
      line: "One question at a time after each area — then your read by area: what held, what didn't.",
      action: "Start the quiz",
      href: "/cert/ff1#practice",
    },
    {
      headline: "Put your hands on it.",
      line: "Knots, ladders, search, hose work — the skills, worked in scenarios, not just described.",
      action: "Enter",
      href: "/cert/ff1#lab",
    },
    {
      headline: "Go deeper.",
      line: "Fire science, building construction, and the case studies behind the rules.",
      action: "Dive in",
      href: "/practice/ff1/worked",
    },
    {
      headline: "Drill it until it's yours.",
      line: "161 questions' worth of hard points, one card at a time.",
      action: "Start drilling",
      href: "/flashcards",
    },
    {
      headline: "The timed run.",
      line: "Exam conditions, exam clock — the full rehearsal before the real room.",
      action: "Start the run",
      href: "/practice/ff1/system",
      formatLine: CLOSED_BOOK,
    },
    {
      headline: "Where this leads.",
      line: "Firefighter II stands next on this path — and the map shows the whole road from here.",
      action: "See the path",
      href: "/cert/ff1#next",
    },
  ],
};

export const STEP_FACES: Record<string, TrackStepFaces> = {
  ff1: FF1,
  ff2: buildTrack({
    key: "ff2",
    doorName: "Firefighter II",
    identity: "The step up to senior firefighter.",
    desk: "/cert/ff2",
    structure: "its ten areas",
    unit: "area",
    bankCount: 150,
    formatLine: CLOSED_BOOK,
    systemFaces: true,
  }),
  emt: buildTrack({
    key: "emt",
    doorName: "EMT",
    identity: "The gateway credential for most fire service careers.",
    desk: "/cert/emt",
    structure: "its five domains",
    unit: "domain",
    bankCount: 150,
    formatLine: CLOSED_BOOK,
    systemFaces: true,
  }),
  fi1: buildTrack({
    key: "fi1",
    doorName: "Fire Inspector I",
    identity: "The first rung — and the required prerequisite for Inspector II.",
    desk: "/cert/fi1",
    structure: "its four domains",
    unit: "domain",
    bankCount: 180,
    formatLine: OPEN_BOOK,
    systemFaces: true,
  }),
  fi2: buildTrack({
    key: "fi2",
    doorName: "Fire Inspector II",
    identity: "The senior ICC inspector exam.",
    desk: "/cert/fi2",
    structure: "its four domains",
    unit: "domain",
    bankCount: 56,
    formatLine: OPEN_BOOK,
    systemFaces: true,
  }),
  cfi: buildTrack({
    key: "cfi",
    doorName: "Certified Fire Inspector",
    identity: "The NFPA credential, keyed to NFPA 1030 (2024).",
    desk: "/cert/cfi",
    structure: "its four domains",
    unit: "domain",
    // Derived, not literal — see the bankFor note at the
    // module's head (the 324 literal went stale at the bank's
    // growth to 340, Nov 13, 2026).
    bankCount: bankFor("cfi").length,
    formatLine: OPEN_BOOK,
    systemFaces: true,
  }),
  "driver-operator": buildTrack({
    key: "driver-operator",
    doorName: "Driver/Operator",
    identity: "The promotion-track rung of the firefighter ladder.",
    desk: "/cert/driver-operator",
    structure: "its five modules",
    unit: "module",
    bankCount: 120,
    formatLine: CLOSED_BOOK,
    systemFaces: false,
  }),
  "fire-officer-1": buildTrack({
    key: "fire-officer-1",
    doorName: "Fire Officer I",
    identity: "The first officer credential.",
    desk: "/cert/fire-officer-1",
    structure: "its eleven modules",
    unit: "module",
    bankCount: 165,
    // FO-I carries NO exam-format basis of record, so no
    // exam-format claim prints for it — this line states the
    // instrument's own terms only (Division's ridered copy,
    // filing at 0ce7b0f8, Nov 12, 2026; PLI sustained the
    // absence of a basis as discipline).
    formatLine: "From memory, against the clock — this desk's rehearsal rules.",
    systemFaces: false,
    lessonAnchor: "#standing",
    quizAnchor: "#practice-zone",
    practiceAnchor: "#practice-zone",
  }),
  "hazmat-awareness": buildTrack({
    key: "hazmat-awareness",
    doorName: "HazMat Awareness",
    identity: "The first HazMat rung.",
    desk: "/cert/hazmat-awareness",
    structure: "its three NFPA 470 section families",
    unit: "section",
    bankCount: 67,
    formatLine: CLOSED_BOOK,
    systemFaces: false,
  }),
  "hazmat-operations": buildTrack({
    key: "hazmat-operations",
    doorName: "HazMat Operations",
    identity: "The next HazMat rung after Awareness.",
    desk: "/cert/hazmat-operations",
    structure: "its seven NFPA 470 section groups",
    unit: "section",
    bankCount: 150,
    formatLine: CLOSED_BOOK,
    systemFaces: false,
  }),
  /** STAGED ONLY — withheld by ruling; never rendered on an
   *  open face (see the header note). */
  "hazmat-technician": buildTrack({
    key: "hazmat-technician",
    doorName: "HazMat Technician",
    identity: "The third HazMat rung — the technician level.",
    desk: "/cert/hazmat-technician",
    structure: "its Chapter 11 sections",
    unit: "section",
    bankCount: 52,
    formatLine: CLOSED_BOOK,
    systemFaces: false,
    withheld: true,
  }),
};

export function stepFacesFor(key: string): TrackStepFaces | null {
  return STEP_FACES[key] ?? null;
}
