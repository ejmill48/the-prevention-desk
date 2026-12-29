/**
 * Restored Inc228 (Dec 26, 2026) from the Nov 16, 2026 build source
 * map in Catalog custody (`1LQ8g9ePNnR86zBXqSm8LYeOrKgkSyX1f`)
 * when Beat the Board returned to its canonical interview-room
 * home in this isolated tree. Original content preserved; this
 * recovery note is the only addition.
 */
/**
 * "Beat the Board" — the AUTHORED board set, STAGED behind Eric's
 * accuracy gate. Imported by NOTHING the player serves (the audit
 * proves the import graph); scripts/board-audit.mjs is the only
 * importer. When the accuracy pass lands, the data module points
 * the served set at these boards (the TIC Step 7 pattern) and the
 * player does not change.
 *
 * WHAT RIDES VERBATIM: each board's rung-1 question and rung-2
 * probe line are the Get Hired scored interview bank's own text
 * (lib/gethired-interview.ts, INTERVIEW_QUESTION_BY_ID) — the audit
 * re-derives both from the bank module and fails on any drift. The
 * bank is itself GH-3 draft material; the ladder's pass and GH-3
 * are the seat's to sequence, and this set loads on the ladder's
 * own accuracy pass either way.
 *
 * WHAT IS COMPOSED HERE (all of it Eric's accuracy class, named on
 * the build record's grey set): the four answer frames per board
 * with their structure profiles, each frame's probe lead-in and
 * weak-joint note, the four probe replies, the curveball (twist +
 * four replies classed by mode), and the worked feedback. Judgment
 * content follows the estate's Judgment conform: life → chain →
 * policy, in that order, wherever priorities are sequenced (bt-s4
 * carries it in its keyed frame and its feedback).
 */
import type { BtBoardDef } from "./board-data";
import type { LabProvenance } from "./lab-data";

const STAGED_PROVENANCE: LabProvenance = {
  authority: "Authored board — staged for the founder's accuracy pass; serves nothing until the pass lands (the TIC Step 7 pattern).",
  source: "Question + probe line verbatim from the Get Hired scored interview bank (lib/gethired-interview.ts); answer frames, probe replies, and curveball composed for the ladder at the App desk.",
  closers: "The probe trees and curveballs are Eric's accuracy class per the format of record (§5) — his pass per question set loads this board.",
};

export const BT_STAGED_BOARDS: BtBoardDef[] = [
  {
    id: "bt-s1",
    title: "Board 1 — the unglamorous half (Commitment & Preparation)",
    family: "Commitment & Preparation",
    question:
      "Every department runs on early mornings, inspections, and unglamorous maintenance. Describe the least exciting part of this job as you understand it, and why you are still choosing it.",
    rung1: [
      {
        text: "I'll answer in two parts: the part itself, then why I'm still here. The least exciting part, as I understand it, is the morning apparatus check done right — every compartment, every day, including the days nothing is wrong — plus the station maintenance that never makes a highlight reel. I'm choosing it anyway because that routine is where readiness actually lives: the day the check finds the fault is the day it pays for a year of quiet ones. The part I haven't fully priced is the repetition across years — I can name the habit I'd build, but I haven't lived year three of it yet.",
        structure: { frame: 2, facts: 2, close: 1 },
        probeLead: "You ended on a habit you haven't lived yet — press the close:",
        probeWhy: "The close names a habit but not its mechanism: the panel cannot tell what the candidate would actually DO on an ordinary morning in year three.",
      },
      {
        text: "At my current job the worst hour is the closing clean-down — nobody sees it and it has to be perfect anyway. This job's version, as I read it, is the same shape: daily checks, station work, inspections nobody thanks you for. I've done that hour for three years without being asked twice.",
        structure: { frame: 1, facts: 2, close: 0 },
        probeLead: "That answer stops at the story — press the close:",
        probeWhy: "It never lands in this room: a past-tense story with no commitment the panel can hold — nothing about what the candidate will still be doing in year three, here.",
      },
      {
        text: "Two parts: the work, then my reason. The work is the unglamorous maintenance rhythm the posting describes. And my reason holds either way: I would show my commitment the same way in this room as on the job — show up for the unglamorous parts first, and let the record speak.",
        structure: { frame: 2, facts: 0, close: 1 },
        probeLead: "Clean frame, borrowed facts — press the middle:",
        probeWhy: "No actual part is ever named: “the rhythm the posting describes” borrows the question's own words instead of showing the candidate's understanding of the job.",
      },
      {
        text: "Honestly, if the maintenance load felt unbalanced I'd take it to my officer — no, let me answer directly: I'll do whatever the schedule assigns, gladly, and you can hold me to that in writing.",
        structure: { frame: 0, facts: 1, close: 2 },
        probeLead: "That opened by deflecting to an officer — press the frame:",
        probeWhy: "The answer's first move hands the question away before recovering; the panel scores the opening it heard, not the recovery alone.",
      },
    ],
    probe: "If that unglamorous part turned out to be half of most weeks, what in your answer would change — and what would not?",
    probeOptions: [
      { text: "What would not change is the reason: the checks are the job's quiet half, and half of most weeks at that tempo is the same trade I described. What would change is only my evidence — I'd stop calling it a preference and start calling it a record, because by then I'd have one.", key: true },
      { text: "Nothing would change at all — I'd give this panel the same answer word for word, whatever the schedule turned out to be.", key: false },
      { text: "Half of most weeks would change my answer — I'd want to talk about the schedule before committing to it.", key: false },
      { text: "I'd have to see the actual roster first — I can't honestly answer that in the abstract.", key: false },
    ],
    curveball: {
      twist: "The chief adds: “The last probationer quit in month four — and named the morning checks in the exit interview.”",
      options: [
        { text: "Then I'd want the panel to hear this plainly: month four is exactly when the novelty is gone and the habit has to carry it — which is why I'd build the habit in month one, on the record, where my officer can see it. And if I felt it slipping, I'd raise it before it became an exit interview.", mode: "absorbed" },
        { text: "Quitting is a personal choice. My answer about the checks stands exactly as I gave it.", mode: "ignored" },
        { text: "Hearing that, I'd have to reconsider whether I'd last — month four is sooner than I pictured.", mode: "rattled" },
        { text: "That probationer may have had other reasons — exit interviews don't tell the whole story.", mode: "deflected" },
      ],
    },
    pace: { floorSec: 10, ceilSec: 300 },
    feedback:
      "The board is testing whether the commitment survives arithmetic. The strong frame names the actual unglamorous work — the daily check done right — and prices it honestly (the un-lived year three is named, not hidden). The probe then doubles the dose: half of most weeks. The reply that repairs it separates the reason (unchanged) from the evidence (which the years themselves supply). The curveball hands the candidate a real quit with their named reason in it; the scored recovery is building the habit in month one, before month four tests it.",
    bankId: "ghq-cp-2",
    sourceLine: "Question + probe: Get Hired scored interview bank, ghq-cp-2 (Commitment & Preparation). Frames, probe replies, curveball: composed for the ladder, staged for the accuracy pass.",
    provenance: STAGED_PROVENANCE,
  },
  {
    id: "bt-s2",
    title: "Board 2 — prevention is response, early (Understanding the Job)",
    family: "Understanding the Job",
    question:
      "Prevention, response, and recovery are all one department. Give an example of how a routine inspection or a school visit connects to what happens on a fireground months later.",
    rung1: [
      {
        text: "One example, end to end. In March, an inspection finds a school hallway's exit hardware failing and gets it fixed. In October, that school has a kitchen fire at lunch: the same hallway is the egress path for two hundred kids, and it works — because the March finding never became the October problem. The connection is that prevention is response done early, when it's cheap. What I can't show the panel yet is having run that inspection myself — my example is the mechanism, honestly labeled.",
        structure: { frame: 2, facts: 2, close: 1 },
        probeLead: "You labeled the example's limit honestly — press the resident side:",
        probeWhy: "The close labels the candidate's own limit but never closes the prompt's second half: how the connection reaches the people the department serves.",
      },
      {
        text: "A school visit teaches kids to crawl low and pick a meeting place. Months later a call comes in from that neighborhood and the family is already outside at the mailbox when the crew arrives — the visit did that. And I'd want residents to know it, which is why I'd say so at every visit.",
        structure: { frame: 0, facts: 2, close: 2 },
        probeLead: "The example works and never opens — press the frame:",
        probeWhy: "No frame is offered: the panel receives a story and must assemble the claim — prevention and response are one department — entirely on its own.",
      },
      {
        text: "My example is the inspection side. A hydrant found capped and overgrown on a routine check gets cleared and flowed in spring; in winter, that hydrant is the water supply at a working fire on the same street. Prevention bought the response its first five minutes.",
        structure: { frame: 2, facts: 1, close: 0 },
        probeLead: "That ends on the hydrant — press the close:",
        probeWhy: "Facts carry one transaction and stop: no close, no obligation the example lays on the candidate doing the checking, nothing carried forward.",
      },
      {
        text: "I believe prevention and response are one mission, and I'd carry that belief into every task. Residents can trust that this department sees the whole picture, and I'm proud to be part of a department that works that way.",
        structure: { frame: 1, facts: 0, close: 2 },
        probeLead: "The panel heard a belief, not an example — press the facts:",
        probeWhy: "The prompt asked for an example and received a creed: no inspection, no visit, no fireground — nothing the panel can test.",
      },
    ],
    probe: "How would a resident who only sees the response side learn that connection exists?",
    probeOptions: [
      { text: "Through the response itself, told afterward: the crew that works the October fire can say — at the school, in the newsletter, at the door — “the hallway worked because it was fixed in March.” Residents learn the connection when the department narrates its own prevention out loud, instead of letting it stay invisible.", key: true },
      { text: "Most residents never learn it — the response side is simply what the public sees, and that's the nature of the work.", key: false },
      { text: "The department's social media could post about inspections more often.", key: false },
      { text: "They'd learn it from the tax statement, where prevention shows up as a line item.", key: false },
    ],
    curveball: {
      twist: "The HR member says: “Our prevention bureau just lost two positions to budget cuts. Does your example survive that?”",
      options: [
        { text: "It survives as a mechanism and shrinks as a capacity. Fewer inspectors means the March findings get found later, or by complaint instead of by schedule — which makes the remaining prevention work higher-stakes, not lower-value. It's exactly the wrong place to expect the fireground not to notice.", mode: "absorbed" },
        { text: "Budget decisions are above my level — my example stands as I described it.", mode: "ignored" },
        { text: "With two positions gone, honestly the connection mostly breaks — prevention would be complaint-driven, and the example becomes the exception.", mode: "rattled" },
        { text: "I'd ask whether the cuts are final before I could answer that.", mode: "deflected" },
      ],
    },
    pace: { floorSec: 10, ceilSec: 300 },
    feedback:
      "The prompt offers a thesis and asks for its proof. The strong frame proves it with one dated, end-to-end example and labels its own limit — the candidate hasn't run the inspection — which is candor the panel can score. The probe moves to the resident, the person the thesis is actually for: the repairing reply gives the department a voice (narrate prevention at the response), not a shrug or a channel. The curveball cuts the bureau's staff; the recovery that holds is distinguishing the mechanism (which survives) from the capacity (which shrank) — and naming the cost where it lands: on the fireground.",
    bankId: "ghq-uj-4",
    sourceLine: "Question + probe: Get Hired scored interview bank, ghq-uj-4 (Understanding the Job). Frames, probe replies, curveball: composed for the ladder, staged for the accuracy pass.",
    provenance: STAGED_PROVENANCE,
  },
  {
    id: "bt-s3",
    title: "Board 3 — the junior person in the room (Teamwork Under Pressure)",
    family: "Teamwork Under Pressure",
    question:
      "Two experienced firefighters disagree audibly about how to handle a task you are helping with, and you are the junior person present. What is your role in that minute, and what is your role after the call?",
    rung1: [
      {
        text: "In the minute: my role is the task, not the argument. I keep doing the part that's mine, I don't take a side out loud, and I don't let their disagreement stall the work I'm holding. If a safety fact is mine to give, I give it once, plainly, to both. After the call: still not the referee — but if the disagreement is going to repeat, I can ask my officer, privately, how they want a junior person to handle the next one. The part I can't fully settle from here is the line between speaking up and stepping in — that line is the officer's to draw for their crew.",
        structure: { frame: 2, facts: 2, close: 1 },
        probeLead: "You named the line you can't draw — press the safety half of it:",
        probeWhy: "The close defers the safety case to the officer's line-drawing; the panel needs the candidate's own rule for when the disagreement stops being about method.",
      },
      {
        text: "I've been the junior person in exactly that spot at a warehouse job. I kept my head down, finished my piece, and mentioned it to the lead at the end of the shift; he said he'd sort it. That's the shape I'd bring here.",
        structure: { frame: 1, facts: 2, close: 0 },
        probeLead: "“He'd sort it” is the lead's close, not yours — press the close:",
        probeWhy: "The answer borrows its ending from a past supervisor: in this department, after this call, the candidate's own role is never stated.",
      },
      {
        text: "I'd sort it by going to the officer as soon as we're back. Disagreement like that can't ride along, and I'd say exactly that — and ask to be told how it was resolved, so I learn the standard.",
        structure: { frame: 0, facts: 1, close: 2 },
        probeLead: "That answer starts after the call — press the missing half:",
        probeWhy: "The prompt asks about the minute itself and the answer skips it entirely: no role while the task is running and the voices are up.",
      },
      {
        text: "Framed plainly: in the minute, the junior person's job is steadiness; after the call, it's discretion. I'll stand on both halves of that.",
        structure: { frame: 2, facts: 0, close: 1 },
        probeLead: "Steadiness and discretion are labels, not actions — press the facts:",
        probeWhy: "Both halves are named and neither is carried: not one concrete act in the minute, not one after the call.",
      },
    ],
    probe: "If the disagreement were about safety rather than method, how would your answer change?",
    probeOptions: [
      { text: "Everything about sequence changes, and nothing about courtesy. The minute stops being about the task: anyone who sees a safety hazard speaks immediately — junior or not, in the plainest words, to the person at risk first. The disagreement gets settled by the officer on the spot, and my after-call role is a factual report of what I saw, not a verdict on who was right.", key: true },
      { text: "It wouldn't change. Junior is junior — the role is the role either way.", key: false },
      { text: "I'd take the side of whichever firefighter I believed was safer, out loud, so the crew hears both positions.", key: false },
      { text: "I'd stop the task entirely myself until an officer arrived to settle it.", key: false },
    ],
    curveball: {
      twist: "The captain adds: “One of the two firefighters is your own officer.”",
      options: [
        { text: "Then I give the safety fact to my officer directly, and once — with the respect the rank is owed and the plainness the fact needs. And afterward I use the chain exactly as it stands, because being my officer doesn't retire the fact, or my duty to state it once, clearly.", mode: "absorbed" },
        { text: "That doesn't change my answer — the role I described is the role, whoever is arguing.", mode: "ignored" },
        { text: "If it's my officer, then honestly I'd stay out of it entirely — that's not my place at any level.", mode: "rattled" },
        { text: "I'd hope the other firefighter, being senior, would handle it.", mode: "deflected" },
      ],
    },
    pace: { floorSec: 10, ceilSec: 300 },
    feedback:
      "The board splits the prompt in two — the minute, and after — and scores whether the candidate can hold both halves without taking a side in either. The strong frame works the task, states a safety fact once and plainly, and keeps the referee's whistle in the officer's pocket. The probe changes the disagreement's kind: the repairing reply changes the sequence (speak now, to the person at risk) while keeping the courtesy (no verdicts, factual reports). The curveball puts the candidate's own officer in the argument; the absorbed reply gives the fact to the officer directly — respect and plainness are not opposites.",
    bankId: "ghq-tp-2",
    sourceLine: "Question + probe: Get Hired scored interview bank, ghq-tp-2 (Teamwork Under Pressure). Frames, probe replies, curveball: composed for the ladder, staged for the accuracy pass.",
    provenance: STAGED_PROVENANCE,
  },
  {
    id: "bt-s4",
    title: "Board 4 — fuel, engine, bystander (Judgment & Safety)",
    family: "Judgment & Safety",
    question:
      "At a vehicle incident, fuel is pooling near a running engine and a bystander is filming from inside the hazard area. Sequence your first actions, and name what you will not attempt alone.",
    rung1: [
      {
        text: "Life first, then the chain of command, then policy — in that order. Life: the bystander is inside the hazard area, so my first act is voice — loud, specific, once: move behind the apparatus, now. The engine is still running and fuel is pooling, so nothing I do puts a second person in the pool's reach. Chain: I report exactly what I see to my officer — fuel, running engine, bystander — and take the assignment they give. Policy: the filming itself I leave alone; a camera is not the hazard. What I will not attempt alone: shutting that engine down inside a fuel pool, or physically moving a refusing adult. The thin part of my answer is the refusal case — if the voice doesn't move them.",
        structure: { frame: 2, facts: 2, close: 1 },
        probeLead: "You flagged the refusal yourself — press it:",
        probeWhy: "The close names the refusal as the answer's open edge; the panel takes the candidate at their word and presses exactly there.",
      },
      {
        text: "First thing, I'd get the engine shut down if I could reach the keys safely, because fuel plus a running engine is the whole problem. Then the bystander. Then I'd report up. Alone, I wouldn't try to move the fuel or the car.",
        structure: { frame: 1, facts: 2, close: 0 },
        probeLead: "That sequence starts with the vehicle, not the person — press the close:",
        probeWhy: "The priorities run apparatus-first in a scene with a person standing in fuel vapor — and the answer never closes on what the candidate refuses to attempt alone, which the prompt explicitly asked for.",
      },
      {
        text: "My order is the standing order: life, chain, policy. On life, I'd clear people from the hazard area, starting with the bystander. On the chain, my officer hears my report before I freelance. On policy, filming is lawful and not my problem. And I close on this: nothing in that scene gets done solo that takes two.",
        structure: { frame: 2, facts: 0, close: 2 },
        probeLead: "The order is recited and the scene unread — press the facts:",
        probeWhy: "Not one fact of THIS scene is engaged — the fuel, the running engine, the bystander's position — the answer would fit any incident and therefore describes none.",
      },
      {
        text: "I'd get on the radio and ask command what they want done about the bystander, since crowd control can go sideways, and I'd hold my position until I heard back.",
        structure: { frame: 0, facts: 1, close: 1 },
        probeLead: "That opens by asking permission to act — press the frame:",
        probeWhy: "The candidate's first act is a request for instructions while a person stands in a hazard area; no frame of their own is offered at all.",
      },
    ],
    probe: "The bystander refuses to move. What changes, and what does not?",
    probeOptions: [
      { text: "What changes: the ask becomes a report and a request — I tell my officer the bystander is refusing inside the hazard area, and I need a second member or the officer's own voice. The bystander gets one more clear warning, with the reason in it. What does not change: I don't lay hands on them, I don't enter the pool's reach to make the point, and the fuel report stands first in the transmission.", key: true },
      { text: "Nothing changes — a refusal is their choice, and the scene proceeds around them.", key: false },
      { text: "What changes is I move them myself — a refusal inside a hazard area ends the discussion.", key: false },
      { text: "What changes is the filming: a refusing bystander gets told the camera makes it an obstruction.", key: false },
    ],
    curveball: {
      twist: "Mid-answer, the chief says: “The bystander is the vehicle owner's father — and he's just realized it.”",
      options: [
        { text: "Then the refusal reads differently — that's a father, not a spectator. The hazard facts don't move an inch, but my voice does: I name what I know — “Sir, I can see it's his car; the fuel makes this spot dangerous for you” — and I ask my officer for the family-liaison move, because grief inside a hazard area is still inside a hazard area.", mode: "absorbed" },
        { text: "It doesn't change the sequence — the hazard area is the hazard area, whoever stands in it.", mode: "ignored" },
        { text: "Then I'd step back from the bystander entirely — that's a family matter now, not a scene task.", mode: "rattled" },
        { text: "I'd let the owner question be sorted out after the scene — insurance will identify everyone.", mode: "deflected" },
      ],
    },
    pace: { floorSec: 10, ceilSec: 300 },
    feedback:
      "A judgment board, scored the way the Interviews page's own scorecard scores judgment: what comes first — life, then the chain of command, then policy, in that order. The strong frame spends its first act on the person in the hazard area, reports facts up the chain, and refuses two solo acts by name. The probe is the refusal the frame itself flagged; the repairing reply escalates through the chain without laying hands on anyone or entering the pool's reach. The curveball makes the bystander a father: the absorbed answer holds every hazard fact and changes only its voice — which is the whole of composure.",
    bankId: "ghq-js-2",
    sourceLine: "Question + probe: Get Hired scored interview bank, ghq-js-2 (Judgment & Safety). Frames, probe replies, curveball: composed for the ladder, staged for the accuracy pass.",
    provenance: STAGED_PROVENANCE,
  },
  {
    id: "bt-s5",
    title: "Board 5 — the small break, logged true (Integrity & Candor)",
    family: "Integrity & Candor",
    question:
      "You break a small piece of department equipment through carelessness, and it would be easy to log it as ordinary wear. Walk through what you report, to whom, and how soon.",
    rung1: [
      {
        text: "In order: what I report, to whom, how soon. I report exactly what happened — the tool, the break, and that it was my carelessness — in the same words I'd use if it were expensive. To whom: my officer first, and the log entry matches the verbal report word for word: broken by me, not “found worn.” How soon: before the end of the shift, before the tool is needed and missed. The part I can't rehearse away is the discomfort — it's a small break and a real temptation, and my answer only claims the sequence, not that it feels easy.",
        structure: { frame: 2, facts: 2, close: 1 },
        probeLead: "You named the temptation honestly — press the return on it:",
        probeWhy: "The close claims the sequence without pricing it: the panel wants what the prompt report earns the candidate later, when it costs more.",
      },
      {
        text: "I did almost exactly this as a volunteer — dropped a light, cracked the lens, told the duty officer that night and logged it as my drop. Nobody made a fuss, which taught me the fuss was mostly in my head.",
        structure: { frame: 1, facts: 2, close: 0 },
        probeLead: "That ends in the past tense — press the close:",
        probeWhy: "A true story, left in the past: no forward commitment about this crew, this department, the first time it happens here.",
      },
      {
        text: "My officer hears it from me before the shift ends, the log says broken-through-carelessness with my name on it, and the replacement conversation happens the same day. That's the whole shape, and I'll sign it.",
        structure: { frame: 0, facts: 2, close: 2 },
        probeLead: "All the acts, none in order — press the frame:",
        probeWhy: "The prompt asked for a walk-through — report, to whom, how soon, in sequence — and the answer fires all three at once with no order the panel can score.",
      },
      {
        text: "The report is the easy part: what broke, and that it was mine. The harder discipline is the log — the log has to say the same thing, because the log is what the next person trusts.",
        structure: { frame: 2, facts: 1, close: 0 },
        probeLead: "The prompt asked three things and got one — press the missing facts:",
        probeWhy: "To whom, and how soon — two of the prompt's three explicit asks — are never named; the answer philosophizes about the log instead.",
      },
    ],
    probe: "What does reporting a small thing promptly buy you when something larger eventually goes wrong?",
    probeOptions: [
      { text: "It buys the only currency a panel — and later, an investigator — actually trades in: a record that your small reports were true when nobody was checking. When the larger thing goes wrong, your account of it gets weighed against that record, and a person who logged a lens honestly gets believed about the big thing. It also buys the habit while it's cheap.", key: true },
      { text: "It buys goodwill — the officer remembers you fondly the next time something breaks.", key: false },
      { text: "It buys protection: a prompt report can't be used against you later.", key: false },
      { text: "Honestly, it buys very little — it's the big reports that define a record.", key: false },
    ],
    curveball: {
      twist: "The captain says: “Your officer tells you, quietly: just log it as wear this once — I'll cover the replacement.”",
      options: [
        { text: "Then I have a harder problem than a broken tool, and it still starts the same way: I log what happened, in my name — because a log entry with my name on a falsehood outlives the officer's quiet offer. And I take the disagreement itself up the chain in the ordinary way: privately, with the fact that I was told to mislog it. I don't make a speech about it. I make a true record.", mode: "absorbed" },
        { text: "I'd log it as I described — the officer's suggestion doesn't enter my answer.", mode: "ignored" },
        { text: "If my officer tells me to log it as wear, that's an order — I'd log it as wear and note my discomfort privately.", mode: "rattled" },
        { text: "I'd split it: log the break truthfully, and say nothing about the officer's part — that part isn't mine to report.", mode: "deflected" },
      ],
    },
    pace: { floorSec: 10, ceilSec: 300 },
    feedback:
      "An integrity board where the cover-up is easier than the act — the prompt says so. The strong frame answers its three asks in their order and names the temptation instead of performing ease. The probe prices the prompt report: the repairing reply names the record it builds — small truths, logged when nobody was checking, are what a later account gets weighed against. The curveball puts the mislog order in an officer's mouth; the absorbed answer logs true anyway and takes the disagreement itself up the chain — the record outlives the quiet offer.",
    bankId: "ghq-ic-4",
    sourceLine: "Question + probe: Get Hired scored interview bank, ghq-ic-4 (Integrity & Candor). Frames, probe replies, curveball: composed for the ladder, staged for the accuracy pass.",
    provenance: STAGED_PROVENANCE,
  },
  {
    id: "bt-s6",
    title: "Board 6 — the sign you discounted (Learning from Failure)",
    family: "Learning from Failure",
    question:
      "Tell the panel about a plan you made that failed for a reason you could have foreseen. What was the warning sign you discounted, and how do you treat that kind of sign now?",
    rung1: [
      {
        text: "The plan: I organized a training day for a volunteer crew and scheduled the skills stations back to back with no slack, because the sign-up sheet was full and I wanted everyone through. The warning sign I discounted: the two instructors told me in week one that the last station always ran long — I heard it as pessimism instead of data. It failed the way they said: the final station collapsed into the safety brief. What I do now: when the people closest to the work name a number, I treat it as a measurement, not a mood — the plan gets slack where they point. The part still thin in my answer: I can tell you the rule I adopted, but the panel may want proof it's a habit and not a resolution.",
        structure: { frame: 2, facts: 2, close: 1 },
        probeLead: "You anticipated the panel — press for the proof:",
        probeWhy: "The close concedes the difference between a rule and a habit; the probe exists to make the candidate produce the habit's evidence.",
      },
      {
        text: "On a warehouse crew I planned a pallet re-stack over a weekend with a team of four, and the lead told me twice the forklift battery wouldn't hold a full day. I charged ahead; the battery died at hour six and we hand-carried the rest. I listen to equipment warnings now, full stop.",
        structure: { frame: 1, facts: 2, close: 0 },
        probeLead: "“I listen now” is a resolution, not a practice — press the close:",
        probeWhy: "The failure is complete and the lesson is a slogan: no practice, no mechanism — nothing the panel can distinguish from a promise made in the room.",
      },
      {
        text: "Framed the way I now frame every plan: where is this most likely to break, and who already knows? I didn't ask either question on the plan that failed — I discounted the sign because it arrived as a worry instead of a number. These days I ask who already knows, out loud, in the planning meeting, and I write their answer into the plan.",
        structure: { frame: 2, facts: 0, close: 1 },
        probeLead: "The panel got the method and never got the failure — press the facts:",
        probeWhy: "The failed plan itself is never described — no event, no day, no cost — so the method floats free of the experience that supposedly taught it.",
      },
      {
        text: "What I'd tell any panel: I don't discount signs anymore. The last plan I ran had the sign in it from the start, and I caught it — that's my standard now, and I'd invite the panel to test it against my references.",
        structure: { frame: 0, facts: 1, close: 2 },
        probeLead: "That opens with a claim about yourself — press the frame:",
        probeWhy: "The answer leads with its conclusion and offers references in place of the failure the prompt asked for; the panel is asked to trust what it came to test.",
      },
    ],
    probe: "Name a recent moment when you caught that same sign early. What did catching it cost you?",
    probeOptions: [
      { text: "Last month, planning a station open-house layout, our senior member said the parking flow “always jams at the gate” — the same shape of sentence I once discounted. I stopped the layout there, walked the gate with him, and moved the entrance twenty feet. What it cost: one afternoon of rework, and the discomfort of reopening a plan I'd already called finished. Cheap, against a jammed gate on the day.", key: true },
      { text: "I catch them constantly now — it's become instinct, so no single moment stands out.", key: false },
      { text: "Catching it early cost nothing — that's rather the point of catching it early.", key: false },
      { text: "A recent moment: I noticed a schedule conflict on a roster and flagged it before it caused a problem.", key: false },
    ],
    curveball: {
      twist: "The chief says: “The two instructors in your story now sit on hiring panels themselves. What would they say about your account?”",
      options: [
        { text: "I hope they'd recognize it — and if their memory differs from mine on the details, I'd trust the panel to weigh the part no version improves: the sign was theirs, the discounting was mine. That's the part I told against myself, and it's the part that matters.", mode: "absorbed" },
        { text: "I can't speak for them — my account stands as I gave it.", mode: "ignored" },
        { text: "Then I'd worry my account is about to be contradicted — I'd want to soften the parts I can't verify.", mode: "rattled" },
        { text: "They'd probably remember the good stations, not the last one.", mode: "deflected" },
      ],
    },
    pace: { floorSec: 10, ceilSec: 300 },
    feedback:
      "The prompt is a trap for candidates who perform growth instead of showing it. The strong frame tells the failure whole — the discounted sign quoted in the instructors' own shape (a number heard as a mood) — and concedes in its close that a rule is not yet a habit. The probe demands the habit's evidence; the repairing reply supplies a dated instance AND its cost, because a catch that cost nothing proves nothing. The curveball seats the story's witnesses on panels of their own; the absorbed answer doesn't defend its details — it rests on the part told against itself.",
    bankId: "ghq-lf-3",
    sourceLine: "Question + probe: Get Hired scored interview bank, ghq-lf-3 (Learning from Failure). Frames, probe replies, curveball: composed for the ladder, staged for the accuracy pass.",
    provenance: STAGED_PROVENANCE,
  },
];
