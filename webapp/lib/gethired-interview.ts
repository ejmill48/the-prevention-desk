/**
 * Get Hired — the scored interview bank + session helpers (Wave 2b).
 *
 * ⚠ DRAFT — UNPASSED on its face. This entire bank is Eric-pass batch
 * GH-3 material: no question here may score a real player until that
 * pass lands. Thresholds/outcome law live in lib/gethired.ts
 * (scoreInterview, profile gethired-panel-3 v1: Advance ≥75 ·
 * Hold 60–74 · Not Selected <60, material-contradiction cap at Hold,
 * blocks STAR 50 / anchors 25 / consistency 25). This file NEVER
 * scores prose, personality, charisma, or confidence, and the
 * interview band NEVER rewrites the hiring band.
 *
 * SLOT RESOLUTION (coordinator-visible choice, recorded here):
 * The charter §3.6 draw says "slot 1 always Motivation, slot 6 always
 * Closing", but its launch family list in the tasking for this wave
 * names eight different families (below) — there is no "Motivation"
 * or "Closing" family in that list. Resolution adopted:
 *   slot 1 = Commitment & Preparation (closest named family to
 *            Motivation — its variants are preparation/commitment
 *            prompts, which is what a Motivation slot asks);
 *   slots 2–5 = one each from four DISTINCT remaining families;
 *   slot 6 = the closing choice: the player is OFFERED TWO variants
 *            from a sixth distinct family and chooses one — the
 *            choice itself is the closing beat.
 * If Eric's GH-3 pass renames a family to Motivation/Closing, only
 * SLOT1_FAMILY / the slot-6 family selection change; the bank shape
 * does not.
 *
 * PRACTICE-POOL DISJOINTNESS (charter §3.6 rule): the scored 48 share
 * ZERO questions with the open practice pool. Census taken Oct 19,
 * 2026 from:
 *   · files/site/interviews.html — 12 practice prompts
 *   · webapp/app/profile/success/interviews/page.tsx — the same
 *     12 prompts (webapp rendering of the same pool, not 12 more)
 *   · files/app/*.html — 0 interview prompts found (door links only)
 * Distinct open-pool prompts censused: 12 (listed verbatim in
 * OPEN_PRACTICE_POOL_PROMPTS below, for the audit's normalized
 * comparison). Normalization: lowercase, strip punctuation, remove
 * articles (a/an/the), collapse whitespace. Any collision found by
 * scripts/gethired-interview-audit.mjs is fixed by rewriting the
 * SCORED variant, never the pool's.
 *
 * Sourcing: every stem is original, written in the common public
 * pattern language of fire-service panels. No real department's
 * proprietary questions; no frequency claims ("most asked" is
 * banned copy, §3.6).
 */

import type { InterviewAnswer, InterviewScoreResult } from "./gethired";
import { postingById } from "./gethired-bank";

/* ------------------------------------------------------------------ */
/* Families                                                            */
/* ------------------------------------------------------------------ */

export const INTERVIEW_FAMILIES = [
  "Understanding the Job",
  "Teamwork Under Pressure",
  "Judgment & Safety",
  "Integrity & Candor",
  "Service & Community",
  "Learning from Failure",
  "Communication Under Stress",
  "Commitment & Preparation",
] as const;
export type InterviewFamily = (typeof INTERVIEW_FAMILIES)[number];

export const SLOT1_FAMILY: InterviewFamily = "Commitment & Preparation";

/** Run-record facts an answer can be checked against. */
export type ConsistencyAnchorKind = "cert_claims" | "dates" | "department";

export interface InterviewQuestion {
  id: string;
  family: InterviewFamily;
  prompt: string;
  /** One authored follow-up probe line, printed under the prompt. */
  probe: string;
  consistencyAnchors: ConsistencyAnchorKind[];
}

/* Compact authored table: [id, prompt, probe, anchors]. Expanded to
 * full InterviewQuestion objects below so the bank stays readable in
 * the GH-3 pass (Eric reads prompts, not plumbing). */
type Row = [string, string, string, ConsistencyAnchorKind[]];
const A_DEPT: ConsistencyAnchorKind[] = ["department"];
const A_ALL: ConsistencyAnchorKind[] = ["cert_claims", "dates", "department"];
const A_DATE: ConsistencyAnchorKind[] = ["dates"];
const A_NONE_DEPT: ConsistencyAnchorKind[] = ["dates", "department"];

const ROWS: Record<InterviewFamily, Row[]> = {
  "Commitment & Preparation": [
    ["ghq-cp-1", "A recruit academy week runs long and the reading list is longer. Walk the panel through one ordinary week you have already lived that shows you can keep a schedule like that without dropping the rest of your life.", "What part of that week would be hardest to repeat for fourteen straight weeks, and what have you already changed about it?", A_DATE],
    ["ghq-cp-2", "Every department runs on early mornings, inspections, and unglamorous maintenance. Describe the least exciting part of this job as you understand it, and why you are still choosing it.", "If that unglamorous part turned out to be half of most weeks, what in your answer would change — and what would not?", A_DEPT],
    ["ghq-cp-3", "Qualifications can be earned in a classroom, but habits show up in records. Point to one dated entry in your own record — a class, a shift pattern, or a volunteer stretch — and explain what you did before anyone required it.", "May we check that entry against the dates in your application packet? Walk us through where it appears.", A_ALL],
    ["ghq-cp-4", "Probation means being the newest person on every task for a year. Tell us about a season when you were deliberately the learner in a group that already knew the work, and how you made yourself useful anyway.", "What did that group ask you to do by the end of that season that they would not have asked at the start?", A_DATE],
    ["ghq-cp-5", "People drift out of a hiring process when the timeline stretches. If this list moved slowly for eight months, what specific, dated things would you be doing in month five so you arrived sharper, not just older?", "Which of those month-five steps is already on your calendar, and which is still only an intention?", A_DATE],
    ["ghq-cp-6", "Preparation is easy to claim and hard to show. Name the last three concrete steps you took toward this job, in the order you took them, and what each one cost you in time.", "Do any of those three steps appear in the record you submitted to us? Point to where.", A_ALL],
  ],
  "Understanding the Job": [
    ["ghq-uj-1", "On a quiet afternoon your crew is assigned station duties, a public education visit, and a hydrant check in the same block of time. How do you think a working crew sequences that kind of afternoon, and where does a probationer fit in it?", "When a call interrupts that afternoon, which of those three tasks waits, and who decides?", A_DEPT],
    ["ghq-uj-2", "A single shift can hold a structure fire, a lift assist, and a child locked in a car. What does that range mean for how a firefighter has to train during the hours between calls?", "Name one skill from that range that decays fastest without practice, and how a crew keeps it current.", A_NONE_DEPT],
    ["ghq-uj-3", "Describe what you believe happens in the first ten minutes after a crew returns from a working fire — apparatus, equipment, reports, and people — and why each piece matters.", "Which of those ten-minute tasks is most often skipped when the next call comes in, and what does that cost later?", A_NONE_DEPT],
    ["ghq-uj-4", "Prevention, response, and recovery are all one department. Give an example of how a routine inspection or a school visit connects to what happens on a fireground months later.", "How would a resident who only sees the response side learn that connection exists?", A_DEPT],
    ["ghq-uj-5", "Residents often see only the emergency half of this work. Name one non-emergency responsibility of a fire department that people misunderstand, and explain how you would describe it at a kitchen table.", "If that resident then asked what their taxes buy on a day with no fires, what else would you name?", A_DEPT],
    ["ghq-uj-6", "A department serves everyone in its district, including people who will never call for help. How does that change how stations, staffing, and daily work are planned, compared with a business that only serves customers who walk in?", "Where does that planning show up in the posting you applied to? Name the detail you noticed.", A_DEPT],
  ],
  "Teamwork Under Pressure": [
    ["ghq-tp-1", "Mid-incident, you notice your partner's assigned task is falling behind while yours is nearly done. Walk through what you do in the next sixty seconds, and what you deliberately do not do.", "After the incident, do you raise the gap with your partner, your officer, or no one? Defend the choice.", A_NONE_DEPT],
    ["ghq-tp-2", "Two experienced firefighters disagree audibly about how to handle a task you are helping with, and you are the junior person present. What is your role in that minute, and what is your role after the call?", "If the disagreement were about safety rather than method, how would your answer change?", A_NONE_DEPT],
    ["ghq-tp-3", "Your crew draws the same difficult resident call for the third time in a shift, and patience in the rig is wearing thin. How do you keep your own conduct steady, and what do you owe that resident regardless of the hour?", "What do you do with the frustration once you are back at the station so it does not ride along on the next call?", A_NONE_DEPT],
    ["ghq-tp-4", "During a multi-company drill, a member of another crew takes equipment your crew staged for the next evolution. Describe how you handle it in the moment, and how you prevent a repeat without starting a feud.", "If the same thing happened on a real incident instead of a drill, which parts of your answer stay the same?", A_NONE_DEPT],
    ["ghq-tp-5", "You are paired with a partner whose pace is noticeably slower on a time-sensitive assignment. Tell us how you protect both the assignment and the working relationship.", "At what point does a pace difference stop being a style difference and become something an officer needs to hear about?", A_NONE_DEPT],
    ["ghq-tp-6", "A senior firefighter gives you an instruction you are sure differs from the officer's original direction. Walk through how you sort that out on a working scene without slowing the operation.", "What exact words do you use to raise it, so it lands as a check and not a challenge?", A_NONE_DEPT],
  ],
  "Judgment & Safety": [
    ["ghq-js-1", "En route, dispatch updates an address by one digit, and the new location does not match the landmark the caller described. What do you check, in what order, before a crew commits to an entry point?", "Who owns that check if you are riding in the back, and how do you make sure it happens?", A_NONE_DEPT],
    ["ghq-js-2", "At a vehicle incident, fuel is pooling near a running engine and a bystander is filming from inside the hazard area. Sequence your first actions, and name what you will not attempt alone.", "The bystander refuses to move. What changes, and what does not?", A_NONE_DEPT],
    ["ghq-js-3", "You respond to a smoke alarm and find light haze, no visible fire, and an occupant insisting it is only cooking. Describe the line between reassurance and complacency, and the steps that keep you on the right side of it.", "What single finding in that apartment would change your whole posture, and why?", A_NONE_DEPT],
    ["ghq-js-4", "Your assigned search area is taking longer than the plan allowed and conditions are changing. What information do you communicate, to whom, and at what point does persistence become the wrong call?", "Give the panel the actual words of that transmission, as you would make it.", A_NONE_DEPT],
    ["ghq-js-5", "A ladder is set, the ground beneath it has softened since it was placed, and a crew is about to climb. You are not the officer. What exactly do you say and do?", "The climb is urgent and your warning is waved off. What is your next move?", A_NONE_DEPT],
    ["ghq-js-6", "After overhaul, a homeowner asks to re-enter alone to retrieve medication from a room your crew has not cleared. Walk through your answer and the alternatives you can offer.", "What do you document about that conversation, and where does the documentation go?", A_NONE_DEPT],
  ],
  "Integrity & Candor": [
    ["ghq-ic-1", "On a training record, you realize a drill you signed as complete was only half finished because the session was cut short, and nobody else has noticed. Lay out what you do, in order.", "The record has already been reviewed by your officer. Does that change your first step, or only its difficulty?", A_DATE],
    ["ghq-ic-2", "A resident offers your crew cash for moving furniture after a minor water leak, calling it just a thank-you. Describe your response in the room, and your follow-through back at the station.", "The resident is offended by the refusal. How do you leave the relationship intact without bending the rule?", A_NONE_DEPT],
    ["ghq-ic-3", "During a station tour, a visitor asks about a neighbor's medical call from the night before — an address everyone in the room recognizes. What do you say, and what principle are you protecting?", "Later, a crewmate jokes about that call in the day room. Is that the same issue, a different one, or both?", A_NONE_DEPT],
    ["ghq-ic-4", "You break a small piece of department equipment through carelessness, and it would be easy to log it as ordinary wear. Walk through what you report, to whom, and how soon.", "What does reporting a small thing promptly buy you when something larger eventually goes wrong?", A_NONE_DEPT],
    ["ghq-ic-5", "A close friend on another crew asks what questions this panel asked, hoping to prepare for tomorrow, and the process rules say panel questions stay in the room. How do you handle the friendship and the rule at the same time?", "What help can you honestly offer that friend instead — help that does not cross the rule?", A_NONE_DEPT],
    ["ghq-ic-6", "Your application lists a certification with an expiry date, and the panel's copy shows a different date than the card you carry, though both documents came from you. How do you address the discrepancy in this room, without guessing?", "Which document should the panel trust until it is resolved, and what will you do this week to resolve it?", A_ALL],
  ],
  "Service & Community": [
    ["ghq-sc-1", "A business owner is frustrated that a fire inspection will require changes before a busy weekend, and you are assisting the inspector. How do you keep the conversation accurate, respectful, and moving toward compliance?", "The owner asks you, privately, whether the inspector is being stricter than usual. What do you answer?", A_DEPT],
    ["ghq-sc-2", "At a school visit, a child asks why firefighters took so long to reach a fire the child saw on the news. Answer honestly, in language a ten-year-old can hold, without inventing facts about that incident.", "A teacher then asks the same question in adult terms. What can you add, and what must you still not claim?", A_NONE_DEPT],
    ["ghq-sc-3", "A resident whose first language is not English is explaining a problem in their apartment while a smoke alarm sounds in the hallway. Describe how you get the information you need without steamrolling the person in front of you.", "What resources can a crew actually call on in that moment, and what do you do while you wait for them?", A_NONE_DEPT],
    ["ghq-sc-4", "Your crew is asked to attend a neighborhood event on a day when repeated calls have left everyone tired. What does showing up well look like, beyond simply being present?", "A resident at that event criticizes the department's response times. How do you respond as the crew's newest member?", A_DEPT],
    ["ghq-sc-5", "A caller is embarrassed about a minor problem and keeps apologizing for wasting your time. How do you close that call so the person will not hesitate to call earlier next time?", "What do you say to a crewmate who sighs about that call on the ride back?", A_NONE_DEPT],
    ["ghq-sc-6", "Two neighbors disagree about whether a backyard burn is allowed, and both turn to your crew as referee. Walk through how you handle the rule, the relationship, and the drive back to the station.", "Neither neighbor accepts your reading of the rule. What is your last step before you leave?", A_DEPT],
  ],
  "Learning from Failure": [
    ["ghq-lf-1", "Pick a skill you once believed you had mastered, then discovered in front of others that you had not. What changed in how you practice after that day?", "How do you test that skill now, so the next discovery happens in practice and not on a call?", A_DATE],
    ["ghq-lf-2", "A supervisor once returned your completed work and asked you to redo it from the start. What was the work, what was actually wrong with it, and what check do you run now before handing anything in?", "Did you argue for the original work at the time? What does that tell the panel about how you take correction?", A_DATE],
    ["ghq-lf-3", "Tell the panel about a plan you made that failed for a reason you could have foreseen. What was the warning sign you discounted, and how do you treat that kind of sign now?", "Name a recent moment when you caught that same sign early. What did catching it cost you?", A_DATE],
    ["ghq-lf-4", "Early in a job or a class, you misunderstood an instruction and acted on the misunderstanding longer than you should have. When did you realize it, and what do you now do in the first minutes of a new assignment?", "Why did you not ask a clarifying question at the start? Answer for yourself, not for people in general.", A_DATE],
    ["ghq-lf-5", "A team you belonged to missed its goal — a season, a project, a deadline. Identify your specific contribution to the miss, not the group's, and one practice you kept afterward.", "If that team reconvened tomorrow, what would you volunteer to do differently, out loud, on day one?", A_DATE],
    ["ghq-lf-6", "Describe feedback about your work that stung because it was accurate. How long did it take you to act on it, and what would the person who gave it see if they watched you work today?", "Who have you given that kind of honest feedback to since, and how did giving it go?", A_DATE],
  ],
  "Communication Under Stress": [
    ["ghq-cs-1", "Radio traffic is heavy and your message to command is not acknowledged, while a crew member's low-air alarm is sounding. Restate, in the words you would actually use, how you get that information through without adding chaos.", "Your first transmission is stepped on. What is different about your second attempt?", A_NONE_DEPT],
    ["ghq-cs-2", "You must tell an occupant, in a hallway full of neighbors, that they cannot return to their apartment tonight. Give the first two sentences you would say, and explain the choices inside them.", "The occupant asks when they can return, and you do not know. Finish the conversation honestly.", A_NONE_DEPT],
    ["ghq-cs-3", "A patient is refusing transport while a family member answers every question for them, loudly. Describe how you redirect the conversation to the patient while keeping the family member as an ally.", "The patient finally speaks and contradicts the family member's account. Whose account drives your report, and why?", A_NONE_DEPT],
    ["ghq-cs-4", "Your officer asks for a progress report from a floor you have only partly checked. Give the report as you would transmit it — complete about what you know, explicit about what you do not.", "Why is naming what you have not checked a strength in that report rather than a weakness?", A_NONE_DEPT],
    ["ghq-cs-5", "Two agencies on one scene are using different words for the same location, and crews are starting to move toward different doors. What do you say on the radio to fix the shared picture in one transmission?", "Nobody answers your correction. What do you do before crews reach those doors?", A_NONE_DEPT],
    ["ghq-cs-6", "A caller is panicking and giving you an address in fragments while a child cries in the background. Walk through how you slow the exchange down enough to get a usable location without sounding impatient.", "You get a street name but no number, and the call drops. What do you pass to responding crews, word for word?", A_NONE_DEPT],
  ],
};

export const INTERVIEW_BANK: InterviewQuestion[] = INTERVIEW_FAMILIES.flatMap((family) =>
  ROWS[family].map(([id, prompt, probe, consistencyAnchors]) => ({ id, family, prompt, probe, consistencyAnchors })),
);
export const INTERVIEW_QUESTION_BY_ID: ReadonlyMap<string, InterviewQuestion> = new Map(
  INTERVIEW_BANK.map((q) => [q.id, q]),
);

/** The open practice pool, censused verbatim (see header). Exported
 *  ONLY so the audit can run the normalized disjointness comparison;
 *  these are not scored questions and are never drawn. */
export const OPEN_PRACTICE_POOL_PROMPTS: readonly string[] = [
  "Tell us why you want to be a firefighter with this department.",
  "What have you done to prepare yourself for this job — not the test, the job?",
  "Tell us about a time you had to work with someone difficult. What did you do?",
  "A coworker is cutting corners on a task you share. Walk us through your response.",
  "You see a crew member take something small from a scene. What do you do?",
  "Tell us about a time you made a mistake at work. How did you handle it?",
  "A resident is angry about a noise complaint your crew handled. You're the one at the door. Go.",
  "Tell us about the highest-pressure situation you've been in. What carried you through it?",
  "What's the hardest feedback you've ever received, and what did you do with it?",
  "Why this department, specifically — not any department?",
  "What does public service mean to you, in practice, on an ordinary Tuesday?",
  "Is there anything you'd like to add that we haven't asked about?",
];

export function normalizePrompt(s: string): string {
  return (s ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((w) => w && w !== "a" && w !== "an" && w !== "the")
    .join(" ")
    .trim();
}

/* ------------------------------------------------------------------ */
/* Panel characters (fictional cast, authored — no free chat in v1)    */
/* ------------------------------------------------------------------ */

export interface PanelMember {
  id: "captain" | "hr_community";
  role: string;
  name: string;
  background: string;
  probeStyle: string;
}
/* PANEL COMPOSITION (A2 conform, Oct 31, 2026): the panel seats two
 * raters — an operations captain and an HR/community member, the
 * shape real boards take. There is deliberately NO chief seat: the
 * chief's interview is a separate, later, UNSCORED selection over a
 * small certified group (R&I's hiring-process brief, Oct 31, 2026),
 * and it stands as its own stage on the candidate route (the
 * Chief's interview room, lib/road-stages.ts) — not as a rater
 * inside a scored board. The two callback lines the removed persona
 * once voiced were reassigned by role: endings to the Captain,
 * claim-checking to the HR / Community member, whose probe style
 * that already is. Sessions stored before this conform keep the
 * panel snapshot they were created with (parseSession reads the
 * stored panel as data); new sessions draw this panel. */
export const PANEL_MEMBERS: PanelMember[] = [
  { id: "captain", role: "The Captain", name: "Captain Luis Ortega", background: "A fictional operations captain who works the floor the candidate hopes to join.", probeStyle: "Asks for the next sixty seconds, in order — sequence is the answer he listens for." },
  { id: "hr_community", role: "The HR / Community Member", name: "Priya Nair", background: "A fictional human-resources and community representative from outside the fire service.", probeStyle: "Checks claims against the packet and asks how a resident, not a firefighter, would hear the answer." },
];

/** Callback line templates keyed to rubric gaps. Deterministic
 *  template selection only: the template is chosen from the player's
 *  OWN scored gaps, in a fixed priority order. {family} fills from
 *  the gapped question's family. */
export const PANEL_CALLBACK_TEMPLATES: Record<string, string> = {
  star_situation: "The Captain, before the next question: “In your {family} answer the Situation box was brief — set the scene first this time, then tell us your part.”",
  star_task: "The HR / Community member notes: “Your {family} answer left your Task unclear — name what was yours to do.”",
  star_action: "The Captain: “In {family}, the Action is where a panel learns what YOU did. Give us your steps, in order.”",
  star_result: "The Captain: “Your {family} answer stopped before the Result. Panels score endings too — close the story.”",
  anchors: "Priya Nair: “An anchor was left unselected on {family}. Role, setting, and timeframe are part of the instruction — set all three.”",
  consistency: "Priya Nair: “One answer claimed something this run's record doesn't contain. The panel checks claims against the packet — claim only what the record holds.”",
  complete: "The Captain: “That answer carried all four STAR parts with its anchors set. Keep that shape.”",
};
export function panelCallbackForResult(result: InterviewScoreResult, questions: InterviewQuestion[]): string {
  if (result.materialContradiction) return PANEL_CALLBACK_TEMPLATES.consistency;
  const byId = new Map(questions.map((q) => [q.id, q]));
  for (const pq of result.perQuestion) {
    const fam = byId.get(pq.questionId)?.family ?? "an earlier";
    for (const r of pq.reasons) {
      if (/Situation box is empty|Situation box is brief/.test(r)) return PANEL_CALLBACK_TEMPLATES.star_situation.replace("{family}", fam);
      if (/Task box is empty|Task box is brief/.test(r)) return PANEL_CALLBACK_TEMPLATES.star_task.replace("{family}", fam);
      if (/Action box is empty|Action box is brief/.test(r)) return PANEL_CALLBACK_TEMPLATES.star_action.replace("{family}", fam);
      if (/Result box is empty|Result box is brief/.test(r)) return PANEL_CALLBACK_TEMPLATES.star_result.replace("{family}", fam);
      if (/anchor wasn't selected/.test(r)) return PANEL_CALLBACK_TEMPLATES.anchors.replace("{family}", fam);
    }
  }
  return PANEL_CALLBACK_TEMPLATES.complete;
}

/* ------------------------------------------------------------------ */
/* Draw                                                                */
/* ------------------------------------------------------------------ */

function hashSeed(seed: string | number): number {
  const s = String(seed);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed: string | number): () => number {
  let a = hashSeed(seed) || 1;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffled<T>(arr: readonly T[], rand: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
function pickFromFamily(family: InterviewFamily, rand: () => number, exclude: Set<string>, count: number): InterviewQuestion[] {
  const pool = INTERVIEW_BANK.filter((q) => q.family === family);
  const fresh = shuffled(pool.filter((q) => !exclude.has(q.id)), rand);
  const picks = fresh.slice(0, count);
  if (picks.length < count) {
    // Pool permitting rule (charter): exhaustion relaxes, oldest pool first.
    for (const q of shuffled(pool.filter((q) => exclude.has(q.id)), rand)) { if (picks.length >= count) break; if (!picks.some((p) => p.id === q.id)) picks.push(q); }
  }
  return picks;
}

export interface InterviewDraw {
  seed: string;
  /** Slots 1–5, fixed. Slot 1 is always SLOT1_FAMILY. */
  questions: InterviewQuestion[];
  /** Slot 6 — the closing choice: two offered variants from a sixth
   *  distinct family; the player chooses one. */
  closingOptions: InterviewQuestion[];
  closingFamily: InterviewFamily;
}
export function drawInterviewSet(
  seed: string | number,
  history?: string[] | { previousQuestionIds?: string[] },
): InterviewDraw {
  const historyIds = Array.isArray(history) ? history : history?.previousQuestionIds ?? [];
  const exclude = new Set(historyIds);
  const rand = rng(seed);
  const slot1 = pickFromFamily(SLOT1_FAMILY, rand, exclude, 1);
  const remaining = shuffled(INTERVIEW_FAMILIES.filter((f) => f !== SLOT1_FAMILY), rand);
  const middleFamilies = remaining.slice(0, 4);
  const closingFamily = remaining[4];
  const middle = middleFamilies.map((f) => pickFromFamily(f, rand, exclude, 1)[0]);
  const closingOptions = pickFromFamily(closingFamily, rand, exclude, 2);
  return { seed: String(seed), questions: [...slot1, ...middle], closingOptions, closingFamily };
}
/** The full six once the closing choice is made (or the first offered
 *  variant, provisionally, before a choice exists). */
export function drawnSix(draw: InterviewDraw, closingChoiceId?: string): InterviewQuestion[] {
  const closing = draw.closingOptions.find((q) => q.id === closingChoiceId) ?? draw.closingOptions[0];
  return [...draw.questions, closing];
}

/* ------------------------------------------------------------------ */
/* Session shape (stored inside the server seam's JSON columns)        */
/* ------------------------------------------------------------------ */

export interface GhInterviewSession {
  version: 1;
  status: "open" | "submitted" | "not_taken";
  createdAt: string;
  expiresAt: string;
  seed: string;
  questions: InterviewQuestion[];
  closingOptions: InterviewQuestion[];
  closingFamily: InterviewFamily;
  panel: PanelMember[];
  /** Storage-dialect extras (Wave 2a adapter compatibility): the
   *  server seam's interview row expects answersJson to be the
   *  answer ARRAY and resultJson to be the score object itself, so
   *  draft position, commentary, and the path event live here, in
   *  the session object, instead of in those columns. */
  draft?: { position: number; closingChoiceId: string | null; updatedAt?: string };
  commentary?: unknown;
  pathEvent?: unknown;
  submittedAt?: string;
}
export function makeSession(draw: InterviewDraw, now: Date): GhInterviewSession {
  return {
    version: 1, status: "open", createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + 14 * 24 * 3600 * 1000).toISOString(),
    seed: draw.seed, questions: draw.questions, closingOptions: draw.closingOptions,
    closingFamily: draw.closingFamily, panel: PANEL_MEMBERS,
  };
}
export function parseSession(questionsJson: unknown): GhInterviewSession | null {
  if (!questionsJson || typeof questionsJson !== "object") return null;
  const s = questionsJson as Partial<GhInterviewSession>;
  if (!Array.isArray(s.questions) || !Array.isArray(s.closingOptions) || typeof s.expiresAt !== "string") return null;
  return {
    version: 1, status: s.status === "submitted" ? "submitted" : s.status === "not_taken" ? "not_taken" : "open",
    createdAt: typeof s.createdAt === "string" ? s.createdAt : "", expiresAt: s.expiresAt,
    seed: typeof s.seed === "string" ? s.seed : "", questions: s.questions as InterviewQuestion[],
    closingOptions: s.closingOptions as InterviewQuestion[], closingFamily: (s.closingFamily as InterviewFamily) ?? SLOT1_FAMILY,
    panel: Array.isArray(s.panel) ? (s.panel as PanelMember[]) : PANEL_MEMBERS,
    draft: (s as GhInterviewSession).draft, commentary: (s as GhInterviewSession).commentary,
    pathEvent: (s as GhInterviewSession).pathEvent, submittedAt: (s as GhInterviewSession).submittedAt,
  };
}
export const NOT_TAKEN_TEXT =
  "Band 4 — interview not taken. The 14-day window closed without a submitted interview, so no interview was scored. Your hiring band is unchanged. A future run (a new loop) can earn the interview door again — nothing about this close is a penalty.";

/* ------------------------------------------------------------------ */
/* Run facts + posting facts                                           */
/* ------------------------------------------------------------------ */

export interface RunLike {
  postingId: string;
  answersJson?: unknown;
  resumeText?: string;
}
function asObj(v: unknown): Record<string, unknown> | null { return v && typeof v === "object" ? (v as Record<string, unknown>) : null; }
/** Certification names + dates + department the run record contains. */
export function runFactsFor(run: RunLike): { certNames: string[]; dates: string[]; department: string | null; position: string | null } {
  const root = asObj(run.answersJson);
  // Wave 2a's stored envelope is { practice, meta };
  // older / seeded shapes may nest under .answers or sit at root.
  const nested = asObj(root?.practice) ?? asObj(root?.answers);
  const src = nested ?? root ?? {};
  const certsRaw = Array.isArray(src.certs) ? src.certs : [];
  const certNames: string[] = [];
  const dates: string[] = [];
  for (const c of certsRaw) { const o = asObj(c); if (o && typeof o.name === "string" && o.name.trim()) certNames.push(o.name.trim()); if (o && typeof o.expiry === "string" && o.expiry) dates.push(o.expiry); }
  if (typeof src.signedDate === "string" && src.signedDate) dates.push(src.signedDate);
  const posting = postingFactsFor(run);
  return { certNames, dates, department: posting?.department ?? null, position: posting?.position ?? null };
}
export interface PostingFacts {
  department: string; position: string; conditions: string[];
  location?: string;
  tentativeAcademyDate?: string; salary?: string; startDate?: string;
}
/** Posting facts ONLY from a snapshot stored on the run record
 *  (answersJson.posting / screenJson-like posting keys written by the
 *  draw lane). When no snapshot exists the offer builder invents
 *  NOTHING: it returns null and the letter uses only the generic
 *  printed-step conditions from the tasking. Wave 2a's posting bank
 *  was not present in this worktree at build time — see report. */
export function postingFactsFor(run: RunLike & { screenJson?: unknown }): PostingFacts | null {
  // Wave 2a's posting bank is the primary source (its GhPosting
  // prints department / position / location — and NO salary, start
  // date, academy date, or condition list, so none is printed).
  const bankPosting = postingById(run.postingId);
  if (bankPosting) {
    return { department: bankPosting.department, position: bankPosting.position, location: bankPosting.location, conditions: [] };
  }
  for (const holder of [asObj(run.answersJson), asObj(run.screenJson)]) {
    const p = asObj(holder?.posting);
    if (p && typeof p.department === "string" && typeof p.position === "string") {
      return {
        department: p.department, position: p.position,
        conditions: Array.isArray(p.conditions) ? p.conditions.filter((x): x is string => typeof x === "string") : [],
        tentativeAcademyDate: typeof p.tentativeAcademyDate === "string" ? p.tentativeAcademyDate : typeof p.academyDate === "string" ? (p.academyDate as string) : undefined,
        salary: typeof p.salary === "string" ? p.salary : undefined,
        startDate: typeof p.startDate === "string" ? p.startDate : undefined,
      };
    }
  }
  return null;
}
export const DEFAULT_OFFER_CONDITIONS: readonly string[] = [
  "Background check — a printed step of the practice process",
  "Medical / fit-for-duty evaluation — a printed step of the practice process (described as a step only; the Desk does not advise on it)",
  "CPAT orientation — a printed step of the practice process",
];
export const PRACTICE_DISCLOSURE =
  "This is a practice result in The Prevention Desk's Get Hired game. It is not a job offer, not an academy seat, and no department has seen your answers.";
export function buildOfferLetter(run: RunLike & { screenJson?: unknown }): { subject: string; letterhead: string; body: string; conditions: string[]; posting: PostingFacts | null } {
  const posting = postingFactsFor(run);
  const conditions = posting && posting.conditions.length ? posting.conditions : [...DEFAULT_OFFER_CONDITIONS];
  const department = posting?.department ?? "A fictional department created for practice";
  const position = posting?.position ?? "the position named in your practice posting";
  const lines = [
    `PRACTICE — ${department}`,
    `Subject: [Practice] Conditional practice offer — ${position}`,
    "",
    `Dear candidate,`,
    "",
    `This practice offer is conditional on the steps below. The panel has advanced you, in this practice run, for the position of ${position} with ${department}.`,
    ...(posting?.location ? ["", `Location (as printed in the posting): ${posting.location}`] : []),
    "",
    "This practice offer is conditional on:",
    ...conditions.map((c) => ` · ${c}`),
    ...(posting?.tentativeAcademyDate ? ["", `Tentative academy date (as printed in the posting): ${posting.tentativeAcademyDate}`] : []),
    ...(posting?.salary ? ["", `Salary (as printed in the posting): ${posting.salary}`] : []),
    ...(posting?.startDate ? ["", `Start date (as printed in the posting): ${posting.startDate}`] : []),
    "",
    "Timing note: this practice process compresses time. In a real process this wait is usually measured in weeks, and it varies.",
    "",
    PRACTICE_DISCLOSURE,
    "",
    "— a fictional department created for practice",
  ];
  return { subject: `[Practice] Conditional practice offer — ${position}`, letterhead: `PRACTICE — ${department}`, body: lines.join("\n"), conditions, posting };
}

/* ------------------------------------------------------------------ */
/* Readout: one drill per gap + a growth item (deterministic)          */
/* ------------------------------------------------------------------ */

export function drillForReason(reason: string): string {
  if (/Situation/.test(reason)) return "Drill: take one past call and write only its Situation in 60 words — place, people, what was at stake — before you write anything else.";
  if (/Task/.test(reason)) return "Drill: for the same story, write one sentence that begins “My job was to…” and names no one else's part.";
  if (/Action/.test(reason)) return "Drill: list your own steps from that story as a numbered sequence of verbs. If a step has no verb, it is not yet an action.";
  if (/Result/.test(reason)) return "Drill: finish the story out loud — what changed, who knew, and what you would repeat — in three sentences.";
  if (/anchor/.test(reason)) return "Drill: before writing, set role, setting, and timeframe first, then build the four boxes around them.";
  if (/certification/.test(reason)) return "Drill: open your run record and read its certification list aloud. In the room, claim only what is on that list, spelled the same way.";
  return "Drill: rebuild this answer on the STAR builder with all four boxes and all three anchors set before you assemble it.";
}
export function growthItemForResult(result: InterviewScoreResult): string {
  const b = result.blocks;
  if (result.materialContradiction) return "Growth item: make your claims and your record one document — before your next panel, reconcile every certification name and date across your application and resume.";
  const lowest = Math.min(b.starCompleteness / 50, b.instructionAnchors / 25, b.consistency / 25);
  if (lowest === b.starCompleteness / 50) return "Growth item: deepen the STAR boxes — presence earns part of the block, and a fuller account (the printed 40–120 word guide) earns the rest.";
  if (lowest === b.instructionAnchors / 25) return "Growth item: treat the anchors as part of the question — role, setting, and timeframe set on every answer, every time.";
  return "Growth item: keep consistency perfect by claiming only what this run's record contains — it is the cheapest 25 points in the room.";
}
export interface InterviewReadout {
  outcome: InterviewScoreResult["outcome"]; outcomeLabel: string; totalScore: number;
  blocks: InterviewScoreResult["blocks"]; capped: boolean; capReason: string | null;
  materialContradiction: boolean;
  perQuestion: { questionId: string; reasons: string[]; drill: string }[];
  drills: string[]; growthItem: string; callback: string;
  /** Printed law: the interview band never rewrites the hiring band. */
  hiringBandNote: string;
}
export function buildReadout(result: InterviewScoreResult, questions: InterviewQuestion[]): InterviewReadout {
  const perQuestion = result.perQuestion.map((pq) => ({ questionId: pq.questionId, reasons: pq.reasons, drill: drillForReason(pq.reasons[0] ?? "") }));
  const drills = [...new Set(perQuestion.map((p) => p.drill))];
  if (result.materialContradiction) drills.unshift(drillForReason("certification claimed"));
  return {
    outcome: result.outcome, outcomeLabel: result.outcomeLabel, totalScore: result.totalScore,
    blocks: result.blocks, capped: result.capped, capReason: result.capReason,
    materialContradiction: result.materialContradiction, perQuestion, drills,
    growthItem: growthItemForResult(result), callback: panelCallbackForResult(result, questions),
    hiringBandNote: "This interview outcome stands on its own. It does not change, re-average, or rewrite your hiring band.",
  };
}

/** Validate/sanitize submitted answers against the drawn set: unknown
 *  question ids are dropped, text is length-capped, structured fields
 *  only — prose is never graded beyond the engine's word bands. */
export function sanitizeInterviewAnswers(input: unknown, allowedIds: Set<string>): InterviewAnswer[] | null {
  if (!Array.isArray(input)) return null;
  const out: InterviewAnswer[] = [];
  const cap = (v: unknown, n = 4000) => (typeof v === "string" ? v.slice(0, n) : "");
  for (const raw of input) {
    const o = asObj(raw); if (!o) continue;
    const questionId = typeof o.questionId === "string" ? o.questionId : "";
    if (!allowedIds.has(questionId) || out.some((a) => a.questionId === questionId)) continue;
    out.push({
      questionId,
      situation: cap(o.situation), task: cap(o.task), action: cap(o.action), result: cap(o.result),
      role: cap(o.role, 200), setting: cap(o.setting, 200), timeframe: cap(o.timeframe, 200),
      certClaim: typeof o.certClaim === "string" && o.certClaim.trim() ? o.certClaim.slice(0, 200) : undefined,
    });
  }
  return out;
}
