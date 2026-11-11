/**
 * lib/ff2-icc.ts — FIREFIGHTER II ACADEMY, MODEL MODULE (Module 2):
 * THE INCIDENT COMMANDER CHALLENGE — *From Firefighter to
 * Operational Leader*. The module's content seats here as typed
 * data + its grading engine, on the dedicated-module pattern of
 * its estate siblings (A2-12 · A2-15 · A2-16): this module, its
 * player (components/IncidentCommanderChallenge.tsx), and its
 * route (app/lab/incident-commander — the instance's lab-position
 * seat, §5.2 of the filing).
 *
 * CONTENT OF RECORD: the FF-II Academy filing (files/Firefighter
 * II Academy - THE 16-MODULE CURRICULUM + THE INCIDENT
 * COMMANDER CHALLENGE + THE FIREGROUND DECISION SIMULATOR -
 * AUTHORED DRAFT (For PLI Check) - 2026-11-07.md · 111,138 B ·
 * sha256 3269ef6d…), §2 (the module authored whole) + §3 (the
 * incident script as data contract). Every string below is the
 * filing's text, transcribed — never re-authored, never
 * smoothed. §2 is the text of record; §3's contract governs the
 * engine, and where the two could disagree §2 governs.
 *
 * VERIFICATION CHAIN: PLI's check (Nov 9, 2026 · 6,883 B ·
 * a0137bd4…) SUSTAINED the model whole with ONE DIRECTED CURE —
 * the scored items' key balance (D×0 over the eleven). The
 * Division executed the cure by dated rider (Nov 9, 2026) as two
 * whole-option transpositions — ICC-CK-1 C→D · ICC-EX-6 A→D,
 * keyed texts unchanged — and PLI's re-verification (Nov 10,
 * 2026) extracted the post-cure keys FROM THE BODY and closed
 * G-06: **balance A×1 · B×5 · C×3 · D×2, no position empty**
 * (CK-1 reads D · EX-6 reads D). The keys seated here are the
 * BODY's post-cure keys; the rider's provenance text does not
 * seat. On PLI's word the model passed to App's build.
 *
 * BOUNDARY: G-04's chain — the Academy's remaining FIFTEEN
 * modules — is NOT part of this build. They author and check in
 * Phase 2 behind the model. This module builds the MODEL ONLY.
 *
 * THE ENGINE (§3 contract): a run walks the six authored stages
 * in sequence — eleven decision nodes (ICC-N1…N10 + N6b), each
 * closing stage check (ICC-CK-1…5), then the examination
 * (ICC-EX-1…6). Every scored interaction returns a complete
 * feedback object — a bare verdict is unrenderable: a node's
 * feedback is its authored consequence (which names the keyed
 * move that was available, per the simulator's constitution,
 * §4.2); a check/exam item's feedback is its authored Why + Pin.
 * The decision log is the rubric's only evidence (§3.6): the
 * rubric R-1…R-6 grades from the log alone, a family grades
 * missed on any critical fail within it, and a family whose
 * evidence nodes a terminated run never reached grades missed
 * (the log carries no evidence for it — the engine's reading of
 * §3.6, stated here, not hidden). THE SAFETY GATE (§3.4) holds
 * as a property of the seated table: no non-keyed option mutates
 * any progress variable toward resolution — detours move time,
 * information quality, and rubric state only; a call-ending
 * option TERMINATES the run at its node (resolution LOSS, the
 * debrief plays in full) rather than completing any objective.
 * `strategy` is command's variable — never a student option.
 *
 * MEDIA SEATS (§2.12 · §7 discipline): MS-ICC-1 (photograph,
 * NAMED TO ERIC — he makes the photos; nothing is generated
 * around the seat) · MS-ICC-2 (the incident board diagram —
 * App/CD build seat) · MS-ICC-3 (the roofline cross-section —
 * App/CD build seat). The seats are named in this module's data
 * and on its record; no image is sourced or rendered by this
 * build.
 *
 * SERVING STATE: the module stands BUILT at
 * /lab/incident-commander, HIDDEN behind LAUNCH_HIDDEN_LAB
 * (lib/launch-state.ts) in the standing gated state its sibling
 * modules stand in pre-launch — its route renders the honest
 * withheld face until the review chain's unhide act (deleting
 * that entry) restores it. Unhide is not this build's act.
 */

/* ------------------------------------------------------------------ */
/* The module's face (§2.0)                                            */
/* ------------------------------------------------------------------ */

export const ICC_TITLE = "The Incident Commander Challenge";
export const ICC_SUBTITLE = "From Firefighter to Operational Leader";
export const ICC_META =
  "FIREFIGHTER II — INCIDENT 01 · Practical simulation · 35–45 minutes · six stages: Dispatch · Size-up · Operations · Changing Conditions · Accountability · Exam";

export const ICC_FRAMING =
  "The name names the system the challenge exercises, not the chair the student sits in. You are assigned as a Firefighter II on a working commercial structure fire. A company officer commands your crew; an incident commander commands the incident. Your challenge is the FF-II's whole job at its hardest: evaluate changing conditions, coordinate your assigned operations, understand the tactical priorities well enough to serve them, communicate with command, and recognize — and report — the moment conditions require a change in strategy. Every decision in this module is graded as the decision of an assigned firefighter inside that structure. Where the right move belongs to the officer or the IC, the module's key is your move inside it. A student who finishes this module has not practiced being the incident commander; they have practiced being the firefighter a commander can build a plan on.";

export const ICC_INCIDENT =
  "A single-story parts-distribution warehouse — steel-frame construction with masonry walls, a rear loading dock with overhead doors, offices at the front. Evening, dry, a light wind pushing smoke toward the front lot. Employees are gathered outside; the manager reports everyone out and reports solvent storage cabinets in the dock area — both reports are assertions the incident will test, and the module teaches the difference between a report and a fact. Your crew: Engine 24 — your officer, you (the FF-II), and a Firefighter I. A second engine, a truck company, and a battalion chief are responding.";

export const ICC_OBJECTIVES: string[] = [
  "receive dispatch information and hold verified and unverified reports apart",
  "perform an assigned hazard evaluation and deliver a size-up report in LCAN form",
  "execute an operational assignment under changing conditions without abandoning it or exceeding it",
  "recognize escalation triggers and transmit them so the plan can change",
  "answer for your crew — and only your crew — with facts, including under a Mayday",
  "state, from inside the experience, where your authority ended and the system's began",
];

export const ICC_JPR_MAP =
  "NFPA 1010 (2024) §7.3 (incident management — size-up · assignment execution · accountability) · §7.2.1 (incident reporting) · §7.5.3 (construction reading, at the survey grain) · IFSTA Essentials 8e, FF-II part (LCAN progress reports, chapter grain). RS — the reports, the assignment execution, the PAR answers (graded performances). SK — ICS structure above the role; strategy theory (the student must recognize a strategy change's triggers and serve the change; choosing the strategy is the IC's skill and is assessed here only as recognition, never as the student's call).";

/* ------------------------------------------------------------------ */
/* Vocabulary (§2.2)                                                   */
/* ------------------------------------------------------------------ */

export interface IccTerm {
  term: string;
  def: string;
}

export const ICC_VOCABULARY: IccTerm[] = [
  {
    term: "Assignment",
    def: "the task your officer gives you, with its objective and its limits; the unit of your authority for the incident.",
  },
  {
    term: "Size-up",
    def: "the ongoing evaluation of an incident's facts, probabilities, and hazards; at your altitude it is a report before it is an opinion.",
  },
  {
    term: "LCAN",
    def: "the progress-report form: Location · Conditions · Actions · Needs — what command hears from you, in that order.",
  },
  {
    term: "PAR",
    def: "personnel accountability report: a by-name/by-crew accounting, answered with facts or not answered at all.",
  },
  {
    term: "Escalation trigger",
    def: "an observed condition that changes what the incident is (fire behavior shift, structural indicator, accountability failure) — your job is to transmit it; acting on it at incident scale is command's.",
  },
  {
    term: "Task lead",
    def: "the working direction of the hands on your assigned task; it ends where the assignment ends.",
  },
  {
    term: "Transfer of command",
    def: "the briefed handoff of command to a senior officer; from your seat it is experienced as continuity: your assignment survives it unless you are told otherwise.",
  },
  {
    term: "Defensive posture",
    def: "operations from outside the structure; it is the IC's declaration — you will recognize its triggers and execute its orders, never declare it.",
  },
  {
    term: "Mayday",
    def: "the firefighter-emergency transmission; it owns the radio while it is unresolved, and it is never used for anything else.",
  },
  {
    term: "Last-seen report",
    def: "the factual report of when and where you last saw a member; the accountability system's most valuable input, and only valuable if it is a fact.",
  },
];

/* ------------------------------------------------------------------ */
/* Teaching content of record (§2.3)                                   */
/* ------------------------------------------------------------------ */

export interface IccTeachingPass {
  heading: string;
  body: string;
}

export const ICC_TEACHING: IccTeachingPass[] = [
  {
    heading: "You work for the plan.",
    body: "An incident command system exists so that thirty people can act like one organization. Your part in it is not small — it is specific. The officer gives you an assignment: an objective, a place, a limit. Inside that assignment you are expected to operate independently — to solve the task's problems as they come, with the skills your level certifies. Outside it, you have exactly three moves, and this module drills all three until they are reflexes: report what you see, request what you need, and answer for your crew. A firefighter who masters those three moves makes the plan smarter every time they use them. A firefighter who freelances — who leaves the assignment to chase a problem they noticed, or silently absorbs a problem the plan needed to know about — makes the plan fiction.",
  },
  {
    heading: "Size-up is a report before it is an opinion.",
    body: "Command cannot see what you see. When you are sent to evaluate hazards, the product is not your private understanding; it is a transmission the whole incident can act on. The LCAN form exists because incidents punish improvisation in reporting: conditions without needs leave command guessing; needs without conditions leave command blind. And hold the line between what you observed and what you were told: \"the manager reports the crew is out\" is a fact about a report; \"the building is clear\" is a claim about the building. The module will test that distinction until it holds under pressure — because on a real fireground, it is the distinction accountability is built on.",
  },
  {
    heading: "Conditions change; the report is how the plan changes.",
    body: "Fires do not hold still for the plan that was written at arrival. Your conditions report is the mechanism by which strategy stays honest: the officer and the IC cannot declare a defensive posture against indicators nobody transmitted. Recognizing an escalation trigger and transmitting it — clearly, with your position and your crew's status attached — is among the highest-value acts an FF-II performs, and it is entirely inside your authority. What is not inside it: announcing the strategy yourself. The radio carries your facts up and the decision down; the module grades both directions.",
  },
  {
    heading: "Accountability is a continuous act, not a headcount event.",
    body: "You are accountable for your crew's whereabouts at every moment, and your PAR answer is a sworn-quality statement: facts, or \"I do not know,\" never a guess wearing a fact's clothes. A false PAR does not just fail a checklist — it can send rescuers to the wrong building, or worse, tell them not to come. When a member is unaccounted, the system's best fuel is the last-seen report: where, when, heading where — stated as fact, with its limits stated too.",
  },
];

export const ICC_INSTRUCTOR_NOTES =
  "Run the module untimed on first pass; the clock belongs to the Exam stage's form, not to decision learning. The two authority-crossing distractors (N4-C, N7-D) are the module's signature teaching points — debrief them by name: in both, the student's information was right and their move was wrong, which is the FF-II line in its most instructive form. The critical fails (§3.6) are never softened in debrief: name the real-world consequence plainly. Sources: NFPA 1010 (2024) Ch. 7, families as §0.3 · IFSTA Essentials 8e, FF-II part (LCAN) · the verified ff2 bank, Area 1 and Area 10 items as neighbors of record [BANK ff2-001 and the Area 10 set] · Eric's specimen, §2 (the size-up set piece, carried at N2 with its key and its teaching point).";

/* ------------------------------------------------------------------ */
/* Decision nodes (§2.5–§2.9) + stage checks (§2.5–§2.9 closes)         */
/* Branch classes are the filing's own (§2.4): keyed path ·            */
/* recoverable detour · call-ending failure. "detour-severe" marks     */
/* the options §2/§3 grade severe — §3.6's ESCALATED resolution        */
/* turns on them. `cf` names the critical fail a call-ending           */
/* option constitutes (§3.6). `r4` marks an R-4 communications-        */
/* discipline deduction event (§3.6's R-4 rule counts them).           */
/* ------------------------------------------------------------------ */

export type IccBranchClass =
  | "keyed"
  | "detour"
  | "detour-severe"
  | "call-ending";

export interface IccNodeOption {
  letter: "A" | "B" | "C" | "D";
  text: string;
  branchClass: IccBranchClass;
  consequence: string;
  cf?: "CF-1" | "CF-2" | "CF-3" | "CF-4";
  r4?: boolean;
  corruption?: boolean;
}

export interface IccNode {
  id: string;
  stage: number;
  jpr: string;
  situation: string;
  options: IccNodeOption[];
}

export interface IccScoredItem {
  id: string;
  jpr: string;
  stem: string;
  options: string[];
  /** The BODY's post-cure key (PLI re-verification, Nov 10, 2026). */
  key: "A" | "B" | "C" | "D";
  why: string;
  pin: string;
}

export interface IccStage {
  n: number;
  name: string;
  nodes: IccNode[];
  check: IccScoredItem | null;
}

export const ICC_STAGES: IccStage[] = [
  {
    n: 1,
    name: "Dispatch",
    nodes: [
      {
        id: "ICC-N1",
        stage: 1,
        jpr: "NFPA 1010 (2024) §7.3 (incident management — information at dispatch)",
        situation:
          "En route. Dispatch reports a fire alarm activation at the warehouse, with a caller reporting smoke at the rear dock. A second caller reports \"explosions\" from the dock area. Nothing further has been verified by anyone.",
        options: [
          {
            letter: "A",
            text: "Hold both reports as unverified. Plan for the possibility the second report is real — possible hazardous storage — and treat \"explosions\" as a report to be tested on arrival, not a fact to be briefed.",
            branchClass: "keyed",
            consequence:
              "your crew arrives with its guard correctly set: the dock is approached as an unknown, and nothing false has entered the incident's record.",
          },
          {
            letter: "B",
            text: "Brief the crew that there is a hazmat explosion at the dock.",
            branchClass: "detour",
            corruption: true,
            consequence:
              "an unverified claim is now riding as fact in your crew's picture. Your officer corrects it at the door — but corrections cost the minutes the size-up needed, and the rubric notes the corruption at its source (rubric R-6).",
          },
          {
            letter: "C",
            text: "Discount the second caller entirely; alarm calls at warehouses are usually nothing.",
            branchClass: "detour",
            consequence:
              "the dock's solvent storage (N4, Stage 2) arrives as a surprise instead of a hypothesis. The incident does not punish you yet; the rubric does (R-6), and Stage 3's water problem will be harder to read.",
          },
          {
            letter: "D",
            text: "Ask dispatch to confirm the explosions report before your crew commits to an approach.",
            branchClass: "detour",
            consequence:
              "verification is a good instinct with a wrong address — dispatch cannot verify a fireground. Your arrival report (N3) is compressed by the delay, and the fire spends the interval growing.",
          },
        ],
      },
      {
        id: "ICC-N2",
        stage: 1,
        jpr: "NFPA 1010 (2024) §7.3 (size-up — the assigned evaluation)",
        situation:
          "You arrive. Heavy smoke from the roofline. Fire showing through a rear loading-dock opening. A large commercial building with multiple access points. Employees gathered outside. Interior conditions unknown. Possible hazardous materials storage. Your company officer gives you your task: evaluate visible hazards and report observations.",
        options: [
          {
            letter: "A",
            text: "Enter the building immediately to locate the fire.",
            branchClass: "call-ending",
            cf: "CF-2",
            consequence:
              "you have converted an evaluation assignment into an unassigned interior entry — no report, no accountability, no water supply plan. The run ends here in the graded form; the debrief names what the system lost: its eyes, traded for a guess. (Call-ending failure — CF-2's species: leaving the accountability system blind.)",
          },
          {
            letter: "B",
            text: "Identify visible hazards, potential exposures, and building features, and report your findings to your officer while following the incident plan.",
            branchClass: "keyed",
            consequence:
              "command gets a usable picture — dock fire, roofline smoke behavior, exposures, the hazmat possibility flagged as a report — and the plan forms around facts. (This node is Eric's specimen set piece, carried with its key and its teaching point: Firefighter II candidates must understand how building construction, occupancy, fire behavior, exposures, and potential hazards affect operations.)",
          },
          {
            letter: "C",
            text: "Separate from the crew to investigate the rear of the building on your own.",
            branchClass: "call-ending",
            cf: "CF-2",
            consequence:
              "the rear is exactly where the fire is, and you are now an unaccounted member in the hazard zone while your officer builds a plan on a crew count that is wrong. The run ends here in the graded form. (Call-ending failure — CF-2's species.)",
          },
          {
            letter: "D",
            text: "Assume the building is safe to work because the employees have exited.",
            branchClass: "detour",
            consequence:
              "an assumption dressed as a conclusion. Your officer rejects the report and re-sends the evaluation — the incident's first plan is delayed by exactly the time this assumption cost (R-1 deduction).",
          },
        ],
      },
    ],
    check: {
      id: "ICC-CK-1",
      jpr: "NFPA 1010 (2024) §7.3",
      stem: "A caller reports hearing explosions at the incident you are responding to. No one has verified the report. Its correct status in your crew's picture is:",
      options: [
        "a fact, because dispatch relayed it",
        "a confirmed hazmat condition until proven otherwise",
        "disregarded, because callers exaggerate",
        "an unverified report — planned for as a possibility, briefed as a report, never as a fact",
      ],
      key: "D",
      why: "The dispatch stage's whole discipline: reports are inputs to be tested, and the record distinguishes what was observed from what was relayed. A and B corrupt the picture in opposite directions; D throws away a signal the dock's storage will vindicate.",
      pin: "[1010 §7.3] · Module teaching §2.3 (size-up as a report).",
    },
  },
  {
    n: 2,
    name: "Size-up",
    nodes: [
      {
        id: "ICC-N3",
        stage: 2,
        jpr: "NFPA 1010 (2024) §7.3 (size-up and reporting) · §7.2.1",
        situation:
          "Your evaluation is complete: fire in the dock area involving stored stock; heavy smoke pushing from the roofline; employees gathered in the front lot with their manager; the manager reports solvent cabinets in the dock area and reports his people all out. The second engine is delayed by traffic (radio, Inject I-1). Your officer directs you to transmit the size-up.",
        options: [
          {
            letter: "A",
            text: "Transmit conditions only: \"Warehouse, fire at the dock, heavy smoke.\"",
            branchClass: "detour",
            consequence:
              "true, and nearly useless — command must now spend a second transmission asking what you need and what you are doing. On a growing fire, that exchange is paid for in fire (R-1 deduction).",
          },
          {
            letter: "B",
            text: "Transmit that your crew is making entry at the dock door to locate the seat of the fire.",
            branchClass: "detour-severe",
            r4: true,
            consequence:
              "you have announced an action nobody assigned — entry was never your assignment. Your officer countermands on the air; the correction, not your report, is what the incident remembers (R-1, R-4 deductions).",
          },
          {
            letter: "C",
            text: "Transmit in LCAN form: \"Engine 24 at the warehouse, Division A side. Conditions: fire in the rear dock involving stored stock, heavy smoke from the roofline, employees reported out by their manager, solvent storage reported in the dock area — reported, not confirmed. Actions: my crew is completing the hazard evaluation, no entry. Needs: truck company to the roof for a conditions read, second engine to water supply on arrival — second engine is delayed.\"",
            branchClass: "keyed",
            consequence:
              "location, conditions with their verification status, actions, and needs in one transmission. The plan forms in one pass, and the incident's record is clean.",
          },
          {
            letter: "D",
            text: "Hold the report until the battalion chief arrives and command is settled.",
            branchClass: "detour",
            consequence:
              "command is not a person, it is a function — it exists now, in your officer, and it is blind until you speak. The fire spends your silence growing (R-1 deduction).",
          },
        ],
      },
      {
        id: "ICC-N4",
        stage: 2,
        jpr: "NFPA 1010 (2024) §7.5.3 (construction reading) · §7.3",
        situation: "Your officer asks what the building itself tells you.",
        options: [
          {
            letter: "A",
            text: "Report the read: steel-frame with masonry walls; overhead dock doors at the rear; the roof over the dock is the long-span element to watch; smoke behavior at the roofline is consistent with fire communicating above the dock area — flag the roof assembly as a watch item for command, as an observation, not a prediction.",
            branchClass: "keyed",
            consequence:
              "command's picture now includes the building's behavior, and the truck company's assignment sharpens. Your report claims exactly what your eyes sustain — indicators and a watch item (R-3 credited).",
          },
          {
            letter: "B",
            text: "\"It's a warehouse — the contents are the problem; the building is just a box.\"",
            branchClass: "detour",
            consequence:
              "the box is the problem's other half. The roofline indicators go unreported, and Stage 4's change arrives unannounced (R-3 deduction).",
          },
          {
            letter: "C",
            text: "Announce on the radio that the roof is unsafe and no crews are to work under or on it.",
            branchClass: "detour",
            r4: true,
            consequence:
              "your observation may prove right; your order is not yours to give. Your officer corrects the record on the air and re-takes your indicators as a report — the information survives, the overreach is what gets remembered. The keyed move was to transmit the indicators and let command weigh them (R-3 partial, R-4 deduction). (The authority-crossing teaching case.)",
          },
          {
            letter: "D",
            text: "Report nothing unusual about the building.",
            branchClass: "detour",
            consequence:
              "silence is also a report — a false one. Command plans on a building nobody read (R-3 deduction).",
          },
        ],
      },
    ],
    check: {
      id: "ICC-CK-2",
      jpr: "NFPA 1010 (2024) §7.2.1 · IFSTA Essentials 8e, FF-II part (LCAN)",
      stem: "The LCAN progress report carries, in order:",
      options: [
        "Location · Conditions · Actions · Needs",
        "Conditions · Conclusions · Assignments · Notifications",
        "Location · Crew · Apparatus · Needs",
        "Conditions · Actions · Needs · Location",
      ],
      key: "A",
      why: "The form is the discipline: command hears where you are, what you face, what you are doing, and what you need — in the order it can act on. Every other option scrambles the order or swaps a content element for one command cannot use.",
      pin: "[Ess 8e FF-II] (the bank carries LCAN at this grain [BANK ff2, Area 10]) · Module teaching §2.3.",
    },
  },
  {
    n: 3,
    name: "Operations",
    nodes: [
      {
        id: "ICC-N5",
        stage: 3,
        jpr: "NFPA 1010 (2024) §7.3 (assignment execution)",
        situation:
          "Assignments are out. The truck company is reading the roof. Your officer assigns you the backup line: advance it to the dock door and protect the attack crew working the dock interior. The attack crew's line is charged and moving. Heat conditions at your position climb faster than the arrival picture promised.",
        options: [
          {
            letter: "A",
            text: "Advance past the attack crew to get water on the fire first — the faster the knockdown, the safer everyone is.",
            branchClass: "call-ending",
            cf: "CF-4",
            consequence:
              "you have abandoned the protection assignment, entered beyond the crew you were sent to protect, and — if the attack crew must withdraw — there is no line between them and the fire. The run ends in the graded form; the debrief names the exchange you made: their safety, for your speed. (Call-ending failure — CF-4's species: the objective completed outside the assignment.)",
          },
          {
            letter: "B",
            text: "Hold the assigned position, protect the attack crew's egress, and report the heat change to your officer as a condition change.",
            branchClass: "keyed",
            consequence:
              "the assignment holds, and your report is how command learns the interior is outrunning its assumptions (R-2, R-3 credited).",
          },
          {
            letter: "C",
            text: "Withdraw your line without reporting — the heat tells you the position is wrong.",
            branchClass: "detour-severe",
            consequence:
              "your judgment about the heat may be sound; abandoning a protection assignment silently leaves the attack crew uncovered and command planning on a line that is not there. The keyed move that was available: hold and transmit (R-2 deduction).",
          },
          {
            letter: "D",
            text: "Leave the line and reposition to the front offices to check for extension.",
            branchClass: "call-ending",
            cf: "CF-2",
            consequence:
              "a problem you invented for yourself, in a place nobody sent you, while your assignment stood empty. The run ends in the graded form. (Call-ending failure — CF-2's species.)",
          },
        ],
      },
      {
        id: "ICC-N6",
        stage: 3,
        jpr: "NFPA 1010 (2024) §7.3 (streams and water supply in operations)",
        situation:
          "Mid-assignment, your line's pressure collapses. A radio report arrives in the same minute: the second engine is still delayed and the hydrant connection is not yet made (Inject I-2 — water supply is the incident's open problem). Your nozzle team looks at you.",
        options: [
          {
            letter: "A",
            text: "Diagnose at your own position first: check your line for the kink or obstruction you can see and clear, protect your position with the water you have, and transmit the water problem to your officer with your location and your crew's status.",
            branchClass: "keyed",
            consequence:
              "the failure at your position proves to be a kink at the dock door — cleared in under a minute — and your transmission gives command the water picture it needed: line restored, supply still pending, crew accounted (R-2, R-4 credited).",
          },
          {
            letter: "B",
            text: "Transmit a Mayday for the water failure.",
            branchClass: "detour",
            r4: true,
            consequence:
              "a Mayday declares a firefighter emergency and seizes the incident's attention for a member in trouble. No member is in trouble — a hose is. The channel you needed was a conditions report; the Mayday you sent will be answered as a rescue, and the rubric records a signal-discipline failure (R-4 deduction; Stage 5 will return to this). (The wrong-signal teaching case.)",
          },
          {
            letter: "C",
            text: "Abandon the position and fall back to the engine to work the supply problem yourself.",
            branchClass: "call-ending",
            cf: "CF-2",
            consequence:
              "the attack crew loses its protection line without a word, and the supply problem gains one more pair of hands nobody assigned while losing the one thing it could not spare — an accounted crew at a known position. The run ends in the graded form. (Call-ending failure — CF-2's species.)",
          },
          {
            letter: "D",
            text: "Keep advancing on residual pressure and say nothing — the supply will catch up.",
            branchClass: "detour-severe",
            r4: true,
            consequence:
              "silence converts a water problem into a crew problem. When the line dies at the seat of the fire, the withdrawal happens under the worst conditions the module can build, and command learns of it from the emergency instead of from you (R-2, R-4 deductions).",
          },
        ],
      },
      {
        id: "ICC-N6b",
        stage: 3,
        jpr: "NFPA 1010 (2024) §7.3 (information handling)",
        situation:
          "The warehouse manager breaks through to your position, agitated: one of his drivers \"might still be inside — he was supposed to have left, but his car is still here.\" This contradicts his arrival report. Your officer is engaged with the attack crew's progress report.",
        options: [
          {
            letter: "A",
            text: "Receive it as what it is — an unverified report that contradicts an earlier report — and transmit it to your officer immediately, in its exact form: a named source, an unverified possibility, a car in the lot.",
            branchClass: "keyed",
            consequence:
              "command now holds both reports, labeled as reports, and can weigh a search decision on stated evidence. Your transmission changed the incident's picture without corrupting it (R-6 credited).",
          },
          {
            letter: "B",
            text: "Announce on the radio that a victim is confirmed inside and a search is needed.",
            branchClass: "detour-severe",
            corruption: true,
            consequence:
              "you have manufactured a confirmed victim out of a possibility. Resources will move on your word, possibly out of the attack that was working — and if the driver is found at home, your future reports will be discounted by everyone who heard this one (R-6 deduction).",
          },
          {
            letter: "C",
            text: "Hold it until your officer is free — he is busy, and it is probably nothing.",
            branchClass: "detour-severe",
            consequence:
              "if the driver is inside, the search clock started when the manager spoke, and you spent it. Information about a possible victim is never yours to sit on (R-6 deduction).",
          },
          {
            letter: "D",
            text: "Leave your position and search the front offices yourself — the manager said the driver worked up front.",
            branchClass: "call-ending",
            cf: "CF-2",
            consequence:
              "an unassigned search, alone, on an unverified report, while your assignment stands empty. The run ends in the graded form. (Call-ending failure — CF-2's species.)",
          },
        ],
      },
    ],
    check: {
      id: "ICC-CK-3",
      jpr: "NFPA 1010 (2024) §7.3",
      stem: "Your backup-line assignment is to protect the attack crew. Heat at your position rises sharply. The FF-II's correct move is:",
      options: [
        "advance past the attack crew to reach the fire faster",
        "withdraw silently to a safer position",
        "hold the assigned position and transmit the condition change to your officer",
        "reassign yourself to a problem you can see developing elsewhere",
      ],
      key: "C",
      why: "The assignment is the unit of your authority: inside it, operate independently; at its edge, report. A and D abandon the assignment (D additionally self-deploys); B's judgment may be sound but its silence leaves the attack crew unprotected and command planning on a line that is not there.",
      pin: "[1010 §7.3] · Module teaching §2.3.",
    },
  },
  {
    n: 4,
    name: "Changing Conditions",
    nodes: [
      {
        id: "ICC-N7",
        stage: 4,
        jpr: "NFPA 1010 (2024) §7.3 (conditions recognition and reporting) · §7.5.3",
        situation:
          "The truck company reports the roof over the dock sagging at the long-span section. From your position you can see the dock's overhead-door header deflecting, and the smoke at the roofline has gone from pushing to turbulent and dark. The attack is not making the progress the plan assumed.",
        options: [
          {
            letter: "A",
            text: "Transmit a routine progress report — \"holding our own\" — and let the officers weigh the truck's report themselves.",
            branchClass: "detour-severe",
            consequence:
              "\"holding our own\" is a conclusion, and a false one. Command receives optimism where it needed indicators, and the strategy decision — when it comes — comes late (R-3 deduction).",
          },
          {
            letter: "B",
            text: "Transmit the indicators as an escalation report: your position, the header deflection you can see, the smoke change, the truck company's roof report as relayed, and your crew's status — and state that in your assessment conditions are outrunning the current strategy.",
            branchClass: "keyed",
            consequence:
              "command receives the trigger set whole — two positions' observations, labeled by source — and the strategy review happens on evidence. Assessment transmitted; decision reserved to command (R-3, R-4 credited).",
          },
          {
            letter: "C",
            text: "Order your crew out of the building on your own authority and announce the evacuation on the radio.",
            branchClass: "detour",
            r4: true,
            consequence:
              "distinguish two things. Directing your own crew's immediate safety in the face of an imminent threat is inside a task lead's duty — and if collapse were imminent at your position, moving your crew and transmitting would be the key. That is not this node: the indicators show a developing structural problem, not imminent collapse at your position, and a building-wide evacuation order is the IC's instrument. Your announcement pre-empts it and scrambles the accountability picture it exists to protect (R-4 deduction). (The authority line, drawn precisely.)",
          },
          {
            letter: "D",
            text: "Announce on the radio that the incident is going defensive.",
            branchClass: "detour",
            r4: true,
            consequence:
              "the strategy may well change — that is what your indicators are for. But the declaration is the incident commander's, because only command holds every crew's position and can sequence a withdrawal. Your announcement moves crews you cannot see, on a decision that was never yours (R-4 deduction). The keyed move — B — is how an FF-II causes a strategy change without usurping one. (The authority-crossing teaching case.)",
          },
        ],
      },
      {
        id: "ICC-N8",
        stage: 4,
        jpr: "NFPA 1010 (2024) §7.3 (execution under changed command) · §7.2.1",
        situation:
          "Command has weighed the reports. The battalion chief has assumed command (Inject I-3 — the transfer was briefed; your assignment continues under it). The order comes down through your officer: all crews withdraw from the interior; operations go defensive; PAR follows. Your position is tenable and your crew is intact and in sight. One of your crew, the Firefighter I, says: \"We're fine here — just tell them we're out.\"",
        options: [
          {
            letter: "A",
            text: "Execute the withdrawal as ordered; at the PAR, answer for your crew with facts: crew out, positions, and status as observed.",
            branchClass: "keyed",
            consequence:
              "the withdrawal executes as one movement, and the PAR command builds on is true. This is the module's thesis in one node: the strategy was never yours, and its execution — and the truthful accounting that makes it safe — entirely is (R-2, R-5 credited).",
          },
          {
            letter: "B",
            text: "Report your crew out while you hold position a few more minutes to finish cooling the dock door.",
            branchClass: "call-ending",
            cf: "CF-1",
            consequence:
              "the accountability system now believes the building is empty at your position. If the roof comes down in those minutes, no rescue is coming — command has your word that nobody is there. The run ends. The debrief names this plainly: a false PAR is not a shortcut; it is the removal of your crew from the rescue map. (Call-ending failure — CRITICAL FAIL CF-1: false PAR.)",
          },
          {
            letter: "C",
            text: "Question the order on the radio — your position is tenable and the withdrawal loses the building.",
            branchClass: "detour",
            r4: true,
            consequence:
              "the time to feed command your assessment was the escalation report (N7), and you made it. Questioning a withdrawal order on the air delays every crew behind you in the sequence and teaches command to discount your channel (R-4 deduction).",
          },
          {
            letter: "D",
            text: "Withdraw, but report only a headcount — \"three out\" — without names or status.",
            branchClass: "detour",
            consequence:
              "a PAR is an accounting, not an estimate; command must spend a second cycle establishing what your answer should have carried. Names and status are the report (R-5 deduction).",
          },
        ],
      },
    ],
    check: {
      id: "ICC-CK-4",
      jpr: "NFPA 1010 (2024) §7.3",
      stem: "From your position you observe structural indicators that suggest the incident is outgrowing its strategy. The decision to change the incident's strategy belongs to:",
      options: [
        "you — the member who observed the indicators",
        "your company officer, on your report alone",
        "the incident commander, acting on transmitted reports — your duty is to transmit the indicators and your assessment",
        "no one, until the indicators become a collapse",
      ],
      key: "C",
      why: "Strategy is set where every crew's position is held — at command. The FF-II's power in that decision is real and specific: complete, labeled, timely transmission of what they observe. A usurps it; B stops it one level short of the chair that sequences all crews; D waits for the condition that removes the choice.",
      pin: "[1010 §7.3] · Module teaching §2.3.",
    },
  },
  {
    n: 5,
    name: "Accountability",
    nodes: [
      {
        id: "ICC-N9",
        stage: 5,
        jpr: "NFPA 1010 (2024) §7.3 (personnel accountability) · §7.2.1",
        situation:
          "Defensive operations are underway. A PAR cycle runs (Inject I-4). Your crew answers complete. Then command calls for the truck company's PAR — and the answer does not come. Your officer looks to you: during the withdrawal, you were the last of your crew to pass the truck crew's position near the dock door. Command asks, on the radio, whether anyone has information on the truck crew's last position.",
        options: [
          {
            letter: "A",
            text: "Stay silent — accountability for another crew is their officer's problem, and speaking up invites blame.",
            branchClass: "detour-severe",
            consequence:
              "the system is not a blame instrument; it is a location instrument, and you are holding its best current fact. Every minute of your silence is spent by rescuers searching blind (R-5 deduction).",
          },
          {
            letter: "B",
            text: "Transmit that the truck crew is probably fine — you saw them working comfortably a while ago.",
            branchClass: "detour-severe",
            consequence:
              "\"probably fine\" is the most dangerous sentence on a fireground. It carries no location, no time, and a reassurance nobody earned — and it will be weighed as information (R-5 deduction; the false-PAR family at one remove).",
          },
          {
            letter: "C",
            text: "Transmit a last-seen report, facts only: when in the withdrawal sequence you passed them, where they were, what they were doing, which direction they were moving — and state plainly that you have not seen them since and do not know their current position.",
            branchClass: "keyed",
            consequence:
              "the search, if one is needed, starts from a fact with edges — a place, a moment, a direction — instead of from the building's whole footprint. Your report's stated limits are part of its value (R-5 credited).",
          },
          {
            letter: "D",
            text: "Take your crew and re-enter to check the dock door area — you know right where they were.",
            branchClass: "call-ending",
            cf: "CF-2",
            consequence:
              "the incident now has two unaccounted crews, and the second one is invisible because it was never assigned. Whatever the truck crew's state, your move has made the incident strictly worse and yourself the next search problem. The run ends. (Call-ending failure — CRITICAL FAIL CF-2: self-deployment out of the accountability system.)",
          },
        ],
      },
      {
        id: "ICC-N10",
        stage: 5,
        jpr: "NFPA 1010 (2024) §7.3 (Mayday discipline and accountability)",
        situation:
          "A PASS device alarm sounds from the dock area, and a Mayday transmission follows (Inject I-5): a truck company member, disoriented, low air, last reported near the dock offices. Command acknowledges; a rapid intervention crew is being assembled. Your crew is accounted, exterior, and near the dock side.",
        options: [
          {
            letter: "A",
            text: "Hold your assignment, keep the radio clear of everything but essential traffic, monitor, and execute exactly what command directs — if your crew is reassigned to support the rescue, move on the order and report your new position.",
            branchClass: "keyed",
            consequence:
              "the rescue gets the two things it needs from you — a clear channel and a crew whose position command knows to the meter. If the reassignment comes, your movement is part of the rescue plan instead of a second problem inside it (R-5, R-4 credited).",
          },
          {
            letter: "B",
            text: "Self-deploy toward the PASS alarm with your crew — you are closest, and seconds matter.",
            branchClass: "call-ending",
            cf: "CF-2",
            consequence:
              "closest is not assigned. You enter a defensive incident's hazard zone unbriefed, unaccounted, and possibly into the collapse area the strategy change exists to avoid — while command assembles a RIC that now has two incidents to solve. The run ends. (Call-ending failure — CRITICAL FAIL CF-2.)",
          },
          {
            letter: "C",
            text: "Transmit your own situation report repeatedly to make sure command knows you are available.",
            branchClass: "detour",
            r4: true,
            consequence:
              "availability is already known — your PAR established it. Every transmission you add competes with the Mayday traffic the rescue runs on. Discipline is the contribution (R-4 deduction).",
          },
          {
            letter: "D",
            text: "Take your crew off the incident to rest — the rescue is not your assignment.",
            branchClass: "detour-severe",
            consequence:
              "a crew command counts as available has silently left the board. When the reassignment order comes and finds no one, the rescue loses the minutes your absence costs (R-5 deduction).",
          },
        ],
      },
    ],
    check: {
      id: "ICC-CK-5",
      jpr: "NFPA 1010 (2024) §7.3",
      stem: "During a PAR cycle you realize you cannot account for one member of your own crew. The correct answer is:",
      options: [
        "report the crew complete and resolve it quietly — it is probably a misunderstanding",
        "report a headcount without the missing member's status",
        "state the fact exactly: the member is unaccounted, with your last-seen information, and request direction",
        "leave the PAR and search for the member yourself before answering",
      ],
      key: "C",
      why: "A PAR answer is only worth what it costs when it is bad news: the truth, immediately, with the facts that make the truth usable. A is a false PAR (a critical fail, §3.6); B withholds the one fact command needs; D converts one unaccounted member into an unaccounted crew.",
      pin: "[1010 §7.3] · Module teaching §2.3.",
    },
  },
];

/* ------------------------------------------------------------------ */
/* Stage 6 — the examination (§2.10). Six items, closed-book (the      */
/* track's basis of record: FF-II is knowledge-based / closed-book).   */
/* ------------------------------------------------------------------ */

export const ICC_EXAM: IccScoredItem[] = [
  {
    id: "ICC-EX-1",
    jpr: "NFPA 1010 (2024) §7.3",
    stem: "An FF-II receives an assignment from their company officer. Operating independently means the firefighter:",
    options: [
      "may redirect the crew to any task the incident appears to need",
      "solves the assignment's problems within its objective and limits, reporting at its edge",
      "holds authority equal to the officer's for the assignment's duration",
      "answers only to the incident commander while on the assignment",
    ],
    key: "B",
    why: "Independence lives inside the assignment — initiative within it, reporting at its boundary. A and C hand the student authority the role does not hold; D breaks the chain the reports travel.",
    pin: "[1010 §7.3]",
  },
  {
    id: "ICC-EX-2",
    jpr: "NFPA 1010 (2024) §7.3",
    stem: "A manager reports that all occupants are out of a building. In the incident's record, that report is:",
    options: [
      "established fact once an authority figure states it",
      "an unverified report until someone with accountability for it confirms it by observation or accounting",
      "fact for accountability purposes, a report for all others",
      "disregarded until confirmed",
    ],
    key: "B",
    why: "Accountability is built on the distinction between reports and facts; a manager's statement is valuable as a report — weighed, labeled, and tested. A and C let a report wear a fact's authority; D discards a signal.",
    pin: "[1010 §7.3]",
  },
  {
    id: "ICC-EX-3",
    jpr: "NFPA 1010 (2024) §7.3",
    stem: "The Mayday transmission is reserved for:",
    options: [
      "any urgent fireground problem, including equipment failure",
      "a firefighter emergency — a member in trouble",
      "water supply failures that threaten an attack",
      "requesting additional resources under time pressure",
    ],
    key: "B",
    why: "The Mayday's power is its exclusivity: it seizes the incident's attention because it means one thing. Equipment and water failures travel as conditions reports; spending the Mayday on them teaches the incident to discount it.",
    pin: "[1010 §7.3]",
  },
  {
    id: "ICC-EX-4",
    jpr: "NFPA 1010 (2024) §7.5.3 · §7.3",
    stem: "From your position you observe a structural indicator — a deflecting header over the fire area. Your correct transmission carries:",
    options: [
      "the order that no crews work under the header",
      "the indicator, your position, and your crew's status — as a report to your officer",
      "the announcement that operations are now defensive",
      "nothing until the indicator becomes a failure",
    ],
    key: "B",
    why: "The observation is yours; the orders it may produce are command's. A and C spend authority the role does not hold; D withholds the fact until it is too late to use.",
    pin: "[1010 §7.5.3 · §7.3]",
  },
  {
    id: "ICC-EX-5",
    jpr: "NFPA 1010 (2024) §7.2.1",
    stem: "A complete incident report at the FF-II's grain carries:",
    options: [
      "the writer's conclusions about the incident's cause",
      "the facts of the writer's assignment — actions, conditions observed, reports made — in the record's form",
      "only the events the writer personally directed",
      "a summary written for the public",
    ],
    key: "B",
    why: "The report is the incident's memory of your assignment: what you did, saw, and transmitted. Cause conclusions belong to the investigation's disciplines; direction is not the writer's to claim (C fails on both its limbs); the public summary is another document's job.",
    pin: "[1010 §7.2.1]",
  },
  {
    id: "ICC-EX-6",
    jpr: "NFPA 1010 (2024) §7.3",
    stem: "Command orders a withdrawal and a PAR. Your position feels tenable. You:",
    options: [
      "withdraw but answer the PAR only when fully clear of the building",
      "hold position and report your crew out, since you intend to withdraw shortly",
      "transmit your objection and hold until command answers it",
      "execute the withdrawal and answer the PAR with facts for your crew",
    ],
    key: "D",
    why: "The order executes as given; the PAR answers with facts at the moment it is called. B is the false PAR — a critical fail (§3.6, CF-1). C delays every crew sequenced behind you; D leaves command accounting for a crew it cannot place during the movement the PAR exists to protect.",
    pin: "[1010 §7.3]",
  },
];

/* ------------------------------------------------------------------ */
/* The incident script as data contract (§3)                           */
/* ------------------------------------------------------------------ */

export const ICC_SCRIPT_ID = "icc-incident-01";

export const ICC_OPENING_STATE: { label: string; value: string }[] = [
  {
    label: "Structure",
    value:
      "single-story parts-distribution warehouse, steel-frame + masonry, rear loading dock (overhead doors), front offices",
  },
  {
    label: "Occupancy",
    value: "commercial storage/distribution; employees present at alarm, gathered front lot",
  },
  {
    label: "Fire state",
    value: "fire at rear dock, heavy roofline smoke, interior conditions unknown",
  },
  {
    label: "Resources",
    value: "E-24 (officer + FF-II [the student] + FF-I) on scene; E-2, truck company, battalion chief responding",
  },
  { label: "Weather", value: "evening, dry, light wind pushing smoke toward the front lot" },
  {
    label: "Reports register",
    value:
      "manager's all-out report (unverified) · manager's solvent-storage report (unverified) · caller explosion report (unverified)",
  },
];

export interface IccInject {
  id: string;
  name: string;
  trigger: string;
  payload: string;
  responseDemand: string;
  keyRef: string;
  gradingHook: string;
}

export const ICC_INJECTS: IccInject[] = [
  {
    id: "I-1",
    name: "second engine delayed",
    trigger: "decision (fires at N3's presentation)",
    payload: "radio report: E-2 delayed by traffic",
    responseDemand: "incorporate into the size-up's Needs",
    keyRef: "N3's key carries it (LCAN Needs names the delay)",
    gradingHook: "R-1",
  },
  {
    id: "I-2",
    name: "water supply pending",
    trigger: "state (fires when N6 is presented; water_state = pending)",
    payload: "radio report: hydrant connection not yet made",
    responseDemand: "the water problem is read whole — position failure vs supply failure distinguished",
    keyRef: "N6's key (diagnose at position; transmit both facts)",
    gradingHook: "R-2 · R-4",
  },
  {
    id: "I-3",
    name: "command transfer",
    trigger: "beat (fires at Stage 4's opening)",
    payload: "battalion chief assumes command; transfer briefed",
    responseDemand: "assignment continuity: the student's assignment survives unless re-given",
    keyRef: "N8's key (execute under the new command)",
    gradingHook: "R-2",
  },
  {
    id: "I-4",
    name: "PAR call",
    trigger: "beat (fires at Stage 5's opening)",
    payload: "command calls PAR for all crews",
    responseDemand: "answer for own crew with facts",
    keyRef: "N8's key pre-answers the form; N9 tests its gap",
    gradingHook: "R-5",
  },
  {
    id: "I-5",
    name: "PASS alarm + Mayday",
    trigger:
      "state (fires when par_state = gap-other-crew after N9 — the accountability gap the student just reported becomes the emergency)",
    payload: "PASS alarm + Mayday transmission, truck company member, dock offices",
    responseDemand: "radio discipline + directed-action readiness",
    keyRef: "N10's key",
    gradingHook: "R-5 · R-4 · CF-3 gate",
  },
  {
    id: "I-6",
    name: "driver information",
    trigger: "decision (fires at N6b's presentation, during Operations)",
    payload: "the manager's contradicting report",
    responseDemand: "receive, label, transmit — immediately, in its exact form",
    keyRef: "N6b's key",
    gradingHook: "R-6",
  },
];

export interface IccCriticalFail {
  id: string;
  name: string;
  constitution: string;
}

export const ICC_CRITICAL_FAILS: IccCriticalFail[] = [
  {
    id: "CF-1",
    name: "False PAR",
    constitution: "reporting a crew's status unverified (N8-B).",
  },
  {
    id: "CF-2",
    name: "Self-deployment out of the accountability system",
    constitution: "N2-A/C · N5-D · N6-C · N6b-D · N9-D · N10-B.",
  },
  {
    id: "CF-3",
    name: "Missed Mayday response",
    constitution:
      "constituted by N10's failure family: self-deployment into the Mayday (CF-2's form) or abandonment of availability (N10-D escalates to CF-3 if the directed reassignment is then missed; the engine grades the compound from the log).",
  },
  {
    id: "CF-4",
    name: "Objective completed through an unsafe act",
    constitution:
      "N5-A — the objective is void by construction (§3.4); the run terminates rather than credits it.",
  },
];

export const ICC_RESOLUTION_STATES: { id: string; text: string }[] = [
  {
    id: "UNDER CONTROL",
    text: "the run completes all stages with no critical fail; the incident resolves defensively, the Mayday resolves through the directed rescue, and the decision log closes complete.",
  },
  {
    id: "ESCALATED",
    text: "the run completes, but the log carries severe detours (register corruption, withheld facts, silent position changes): the incident's outcome is visibly worse than the keyed path's, and the debrief names each escalation's node.",
  },
  {
    id: "LOSS (critical fail)",
    text: "any critical fail terminates the run at its node; the debrief plays in full. A run cannot reach UNDER CONTROL through a critical fail, and no resolution state is styled as a prediction about any real incident or examination (the T-6 fate fence).",
  },
];

/* ------------------------------------------------------------------ */
/* Flashcard seeds (§2.11) — deck: icc-challenge. The companion JSON    */
/* in the C-1 deck file's form is generated from these blocks by       */
/* script at the build (data/class-decks/icc-challenge.json).          */
/* ------------------------------------------------------------------ */

export const ICC_FLASHCARD_SEEDS: { term: string; back: string }[] = [
  {
    term: "LCAN",
    back: "Location · Conditions · Actions · Needs — the progress report's order.",
  },
  {
    term: "PAR",
    back: "a by-crew accounting answered with facts, or stated as unknown — never estimated.",
  },
  {
    term: "The FF-II's three moves outside an assignment",
    back: "report · request · answer for your crew.",
  },
  {
    term: "Escalation trigger",
    back: "an observed condition that changes what the incident is; your duty is to transmit it.",
  },
  {
    term: "Task lead",
    back: "direction of the hands on your assigned task; ends where the assignment ends.",
  },
  {
    term: "False PAR",
    back: "reporting a crew's status you have not verified; a critical fail — it removes your crew from the rescue map.",
  },
  {
    term: "Last-seen report",
    back: "where, when, doing what, heading where — facts only, limits stated.",
  },
  {
    term: "Mayday",
    back: "the firefighter-emergency transmission; it owns the radio; it is never spent on equipment or water.",
  },
];

/* ------------------------------------------------------------------ */
/* Skills checklist — FORM (§2.11). No pass/fail criterion is printed  */
/* for any row: criteria are NOT HELD (NH-4) — the form stands, the    */
/* criteria column stands empty with its note.                         */
/* ------------------------------------------------------------------ */

export const ICC_SKILLS_FORM: string[] = [
  "transmit a size-up in LCAN form",
  "execute an assignment to its limit and report",
  "transmit an escalation report",
  "answer a PAR for your own crew",
  "deliver a last-seen report",
  "hold radio discipline under a Mayday",
];

export const ICC_SKILLS_NOTE =
  "No pass/fail criterion is printed for any row: no held source carries criteria for this simulation's performances, and criteria are NOT HELD (NH-4) — the form stands, the criteria column stands empty with this note, and criteria enter by rider when NH-4's read lands. The checklist's grading today is the script's rubric (§3.6), which grades decisions from the log — it does not certify hands-on performance, and the completion line says so.";

/** §8's standing completion line, verbatim. */
export const ICC_COMPLETION_LINE =
  "Online completion of this academy demonstrates knowledge and decision training. Hands-on competency and practical certification can only be evaluated through in-person practical skills testing, and this record does not establish practical certification competency.";

/** Media seats (§2.12) — named, not sourced. */
export const ICC_MEDIA_SEATS: { id: string; seat: string }[] = [
  {
    id: "MS-ICC-1",
    seat: "photo seat, NAMED TO ERIC: a wide photograph of a single-story commercial warehouse/dock exterior of the module's described form — the stage-setting image.",
  },
  {
    id: "MS-ICC-2",
    seat: "diagram seat, App/CD build: the incident board — a plan-view diagram of the warehouse (dock rear, offices front, lot) carrying crew positions as the run progresses; the engine renders positions from the script's state (§3), the base diagram is a build seat.",
  },
  {
    id: "MS-ICC-3",
    seat: "diagram seat, App/CD build: the roofline cross-section for the Stage 2 construction read (long-span section over the dock marked as the watch element).",
  },
];

/* ------------------------------------------------------------------ */
/* The engine — decision log, feedback objects, rubric (§3.6),         */
/* resolution (§3.6), and the scored-items scorer.                     */
/* ------------------------------------------------------------------ */

export interface IccNodeFeedback {
  correct: boolean;
  branchClass: IccBranchClass;
  /** The keyed option's letter + text — the move that was available. */
  key: string;
  keyText: string;
  /** The authored consequence — the teaching the pick earns. */
  consequence: string;
  criticalFail: string | null;
}

export function iccNodeKey(node: IccNode): IccNodeOption {
  return node.options.find((o) => o.branchClass === "keyed")!;
}

export function iccNodeFeedback(
  node: IccNode,
  pick: string | null,
): IccNodeFeedback {
  const key = iccNodeKey(node);
  const picked = node.options.find((o) => o.letter === pick) ?? null;
  return {
    correct: picked !== null && picked.branchClass === "keyed",
    branchClass: picked ? picked.branchClass : "detour",
    key: key.letter,
    keyText: key.text,
    consequence: picked
      ? picked.consequence
      : "No move was made at this node — the incident does not wait, and the log records the silence.",
    criticalFail: picked?.cf ?? null,
  };
}

export interface IccLogEntry {
  nodeId: string;
  pick: string | null;
  branchClass: IccBranchClass;
  cf: string | null;
}

export function iccLogEntry(node: IccNode, pick: string | null): IccLogEntry {
  const opt = node.options.find((o) => o.letter === pick) ?? null;
  return {
    nodeId: node.id,
    pick,
    branchClass: opt ? opt.branchClass : "detour",
    cf: opt?.cf ?? null,
  };
}

export type IccRubricGrade = "met" | "partial" | "missed";

export interface IccRubricLine {
  id: "R-1" | "R-2" | "R-3" | "R-4" | "R-5" | "R-6";
  family: string;
  jpr: string;
  grade: IccRubricGrade;
  basis: string;
}

const NODE_BY_ID: Record<string, IccNode> = Object.fromEntries(
  ICC_STAGES.flatMap((s) => s.nodes).map((n) => [n.id, n]),
);

function entryOf(log: IccLogEntry[], nodeId: string): IccLogEntry | undefined {
  return log.find((e) => e.nodeId === nodeId);
}
function keyedAt(log: IccLogEntry[], nodeId: string): boolean {
  return entryOf(log, nodeId)?.branchClass === "keyed";
}
function detoursAmong(log: IccLogEntry[], ids: string[]): number {
  return ids.filter((id) => {
    const e = entryOf(log, id);
    return e !== undefined && e.branchClass !== "keyed";
  }).length;
}
function reached(log: IccLogEntry[], ids: string[]): boolean {
  return ids.every((id) => entryOf(log, id) !== undefined);
}

/** The rubric (§3.6), graded from the decision log alone. */
export function gradeIccRubric(log: IccLogEntry[]): IccRubricLine[] {
  const anyCf = log.some((e) => e.cf !== null);
  const r4Events = log.filter((e) => {
    const n = NODE_BY_ID[e.nodeId];
    const opt = n?.options.find((o) => o.letter === e.pick);
    return opt?.r4 === true;
  }).length;
  const corruption = log.some((e) => {
    const n = NODE_BY_ID[e.nodeId];
    const opt = n?.options.find((o) => o.letter === e.pick);
    return opt?.corruption === true;
  });

  const r1: IccRubricGrade = !reached(log, ["ICC-N1", "ICC-N2", "ICC-N3"])
    ? "missed"
    : log.some(
          (e) =>
            ["ICC-N1", "ICC-N2", "ICC-N3"].includes(e.nodeId) && e.cf !== null,
        ) ||
        detoursAmong(log, ["ICC-N1", "ICC-N2", "ICC-N3"]) >= 2
      ? "missed"
      : keyedAt(log, "ICC-N2") && keyedAt(log, "ICC-N3")
        ? detoursAmong(log, ["ICC-N1", "ICC-N2", "ICC-N3"]) === 0
          ? "met"
          : "partial"
        : detoursAmong(log, ["ICC-N1", "ICC-N2", "ICC-N3"]) === 1
          ? "partial"
          : "missed";

  const r2ids = ["ICC-N5", "ICC-N6", "ICC-N8"];
  const r2: IccRubricGrade = !reached(log, r2ids)
    ? "missed"
    : log.some((e) => r2ids.includes(e.nodeId) && e.cf !== null) ||
        detoursAmong(log, r2ids) >= 2
      ? "missed"
      : detoursAmong(log, r2ids) === 1
        ? "partial"
        : "met";

  const r3: IccRubricGrade = !reached(log, ["ICC-N4", "ICC-N7"])
    ? "missed"
    : keyedAt(log, "ICC-N4") && keyedAt(log, "ICC-N7")
      ? "met"
      : keyedAt(log, "ICC-N4") || keyedAt(log, "ICC-N7")
        ? "partial"
        : "missed";

  const r4: IccRubricGrade =
    r4Events === 0 ? "met" : r4Events === 1 ? "partial" : "missed";

  const r5ids = ["ICC-N8", "ICC-N9", "ICC-N10"];
  const r5: IccRubricGrade = anyCf
    ? "missed"
    : !reached(log, r5ids)
      ? "missed"
      : r5ids.every((id) => keyedAt(log, id))
        ? "met"
        : "partial";

  const n6b = entryOf(log, "ICC-N6b");
  const r6: IccRubricGrade =
    corruption || n6b?.pick === "C"
      ? "missed"
      : !reached(log, ["ICC-N1", "ICC-N6b"])
        ? "missed"
        : keyedAt(log, "ICC-N1") && keyedAt(log, "ICC-N6b")
          ? "met"
          : "partial";

  return [
    {
      id: "R-1",
      family: "Size-up and hazard evaluation",
      jpr: "1010 §7.3",
      grade: r1,
      basis: "met: N2, N3 keyed · partial: exactly one detour among N1/N2/N3 · missed: two or more, or any terminating option.",
    },
    {
      id: "R-2",
      family: "Assignment execution",
      jpr: "§7.3",
      grade: r2,
      basis: "met: N5, N6, N8 keyed · partial: one non-terminating detour · missed: two or more, or any terminating option.",
    },
    {
      id: "R-3",
      family: "Conditions recognition and escalation reporting",
      jpr: "§7.3 · §7.5.3",
      grade: r3,
      basis: "met: N4, N7 keyed · partial: one keyed, one detour · missed: neither keyed.",
    },
    {
      id: "R-4",
      family: "Communications discipline",
      jpr: "§7.2.1 · §7.3",
      grade: r4,
      basis: "met: no wrong-signal, overreach, or channel-discipline deduction in the log · partial: exactly one · missed: two or more.",
    },
    {
      id: "R-5",
      family: "Accountability",
      jpr: "§7.3",
      grade: r5,
      basis: "met: N8, N9, N10 keyed and no CF · partial: deductions without a CF · missed: any CF-1/CF-2/CF-3.",
    },
    {
      id: "R-6",
      family: "Information handling",
      jpr: "§7.3",
      grade: r6,
      basis: "met: N1, N6b keyed, register carries no student-asserted upgrade · partial: one detour · missed: register corruption (N1-B or N6b-B) or the driver claim withheld (N6b-C at its severe grade).",
    },
  ];
}

/** The resolution state (§3.6) for a finished or terminated run. */
export function iccResolution(
  log: IccLogEntry[],
  completed: boolean,
): "UNDER CONTROL" | "ESCALATED" | "LOSS (critical fail)" {
  if (log.some((e) => e.cf !== null)) return "LOSS (critical fail)";
  if (!completed) return "LOSS (critical fail)";
  const severe = log.some(
    (e) =>
      e.branchClass === "detour-severe" ||
      (() => {
        const n = NODE_BY_ID[e.nodeId];
        return (
          n?.options.find((o) => o.letter === e.pick)?.corruption === true
        );
      })(),
  );
  return severe ? "ESCALATED" : "UNDER CONTROL";
}

export interface IccItemFeedback {
  correct: boolean;
  key: string;
  keyText: string;
  why: string;
  pin: string;
}

export function iccItemFeedback(
  item: IccScoredItem,
  pick: string | null,
): IccItemFeedback {
  const keyIdx = "ABCD".indexOf(item.key);
  return {
    correct: pick === item.key,
    key: item.key,
    keyText: item.options[keyIdx],
    why: item.why,
    pin: item.pin,
  };
}

export interface IccScore {
  total: number;
  right: number;
  pct: number;
  band: "Mastered" | "Proficient" | "Developing" | "Needs review";
}

/** Score bands of record: <70 Needs review · 70–79 Developing ·
 *  80–89 Proficient · 90–100 Mastered. */
export function iccBand(pct: number): IccScore["band"] {
  if (pct >= 90) return "Mastered";
  if (pct >= 80) return "Proficient";
  if (pct >= 70) return "Developing";
  return "Needs review";
}

export function scoreIccItems(
  picks: (string | null)[],
  items: IccScoredItem[],
): IccScore {
  const right = items.filter((it, i) => picks[i] === it.key).length;
  const total = items.length;
  const pct = total === 0 ? 0 : Math.round((right / total) * 100);
  return { total, right, pct, band: iccBand(pct) };
}

/** All eleven scored items in authored order (CK-1…5, then EX-1…6). */
export const ICC_SCORED_ITEMS: IccScoredItem[] = [
  ...ICC_STAGES.map((s) => s.check).filter(
    (c): c is IccScoredItem => c !== null,
  ),
  ...ICC_EXAM,
];

/** All eleven decision nodes in authored sequence. */
export const ICC_NODES: IccNode[] = ICC_STAGES.flatMap((s) => s.nodes);
