/**
 * Training Lab — "The Call" (the `calls` kind).
 * The EMT Medical-Scenario Form: one constructed patient encounter,
 * played whole — scene, primary survey, secondary, treatment
 * decisions, evolution, transport and destination, handoff. Form of
 * record: the EMT Medical-Scenario scoping read (Nov 6, 2026),
 * adopted whole by Eric the same day — destination in consideration
 * form · priority and treatment gates keyed · six full calls · the
 * arrest scenario in the first stock, sequence-only · clock posture
 * untimed with an optional self-set clock · pass grain one stock ·
 * pediatric share 1 of 6 · split medical 4 · trauma 1 · arrest 1.
 * The stock below is PLI-DISCHARGED WHOLE (0 defects across the six,
 * PLI's six discharge records, Nov 6, 2026) and SME-PASSED WHOLE by
 * Eric as one stock (Nov 6, 2026; Secretary Entry 4988). Content is
 * transcribed verbatim from the six authored scenario files
 * (Research, Innovation & Growth Division, Nov 6, 2026).
 *
 * Placement: EMT Lab, beside the interviews slice — a distinct
 * slice, unmerged. The Assessment Interview stays the assessment
 * layer; inside a scenario, the history interview appears as one
 * phase among seven, never as the scenario's engine. Tier posture
 * as scoped: member takes Scenario 1 · PLUS takes Scenarios 2–6
 * and the full record. Pair posture: SUBSTRATE.
 *
 * ★ THE AHA FENCE BINDS THIS FILE WHOLE (the read's §6, at its six
 * enumerated points): vitals are descriptors and trends, never
 * values — no pulse, respiratory, pressure, saturation, or
 * temperature value or threshold prints anywhere · BLS is sequence
 * and decisions only (no compression rate or depth, no ventilation
 * rate or ratio, no AED energy figure, no timed interval) ·
 * reassessment and intervals print no numbers · pharmacology at
 * the bank's strength and no further — dose numerals print ONLY
 * where the bank itself keys them: aspirin 162–325 mg (emt-010)
 * and the epinephrine auto-injector device doses, 0.3 mg adult /
 * 0.15 mg junior, the junior banded at roughly 15–30 kg (emt-118);
 * nitroglycerin tablet strength, oral-glucose grams, naloxone and
 * inhaler doses are fenced whole · severity's 0–10 is the patient's
 * self-report on the bank's frame (emt-063), recorded as a report,
 * never a measurement · pediatrics: no weight-based dose
 * mathematics beyond the bank's device band; no length-based or
 * Broselow figure.
 *
 * ★ OUTCOMES ARE WITHHELD EVERYWHERE: every scenario ends at the
 * handoff, always; no patient is saved, lost, stabilized, or
 * pronounced upon — not in play, not in the debrief, not in the
 * record. Any edit resolving a fate re-opens PLI's sensitivity
 * review, on the standing term. No percentage, no score, no
 * readiness verdict, no pass/fail stands on any surface of this
 * form; the record lives in the member's wall only. Constructed
 * cases only — no real incident, person, address, or photograph.
 */
import type { LabProvenance } from "./lab-data";

export interface CallChoice {
  key: string;
  text: string;
}

export interface CallDP {
  id: string;
  title: string;
  /** The "As it stands" text (label stripped). Empty where the
   *  file carries no stem — the decision follows the phase's
   *  evolution beat or the phase itself. */
  stem: string;
  /** Authored choices in order. Empty on consideration-form DPs,
   *  which carry `consideration` instead. */
  choices: CallChoice[];
  /** Keyed DPs: the full "Deciding yield (keyed):" text. Null on
   *  consideration-form DPs. */
  yieldText: string | null;
  /** Keyed DPs: the keyed choice's letter. Null on
   *  consideration-form DPs. */
  yieldKey: string | null;
  /** Consideration-form DPs only (the destination DP): the learner
   *  names the deciding feature; the debrief teaches the
   *  considerations and keys no single facility. */
  consideration?: {
    features: { key: string; label: string }[];
    teaching: string;
  };
}

export interface CallPhase {
  n: number;
  name: string;
  /** Authored phase preface text (the interview-phase blocks, the
   *  handoff narrative), where the file carries one. */
  intro?: string;
  /** The evolution announcement, where the phase carries one. */
  beat?: string;
  dps: CallDP[];
}

export interface CallScenario {
  id: string;
  title: string;
  center: string;
  tier: "member" | "plus";
  faceStatement: string;
  factSheet: string;
  phases: CallPhase[];
  debrief: string;
  transferLine: string;
}

export interface CallSet {
  id: string;
  pathway: string;
  tier: string;
  title: string;
  pair: string;
  pairline: string;
  brief: string;
  domain: string;
  scopeFence: string;
  protocolLine: string;
  scenarios: CallScenario[];
  provenance: LabProvenance;
}

const FACE_STATEMENT =
  "This is a constructed call, played for practice. No real patient, crew, or address stands behind it. You will run the call in the order a call runs — scene, primary survey, secondary, treatment decisions, transport, handoff — and at each decision point you will commit, and where the form asks, name the feature that decided you. Some decisions are keyed: the evidence supports one act. Some are consideration-form: you name the deciding feature and the debrief teaches the considerations, because on the street that decision turns on local protocol and medical direction, which govern there — this activity does not overrule them. The call ends at the handoff, always. What happens to the patient after your report is not this form's subject, and it is never narrated here. There is no score, no percentage, and no verdict at the end — the record shows the call's decisions and the features that decided them, in your own wall, for your own review.";

export const CALL_SETS: CallSet[] = [
  {
    id: "the-call",
    pathway: "emt",
    tier: "member",
    title: "The Call — the full encounter, played whole",
    pair: "SUBSTRATE",
    pairline:
      "The scenario layer of the EMT Lab: one constructed patient encounter, played whole, seated beside the Assessment Interview — which stays the assessment layer, its patients, loop, and ledger untouched.",
    brief:
      "You will run the call in the order a call runs — scene, primary survey, secondary, treatment decisions, transport, handoff — and at each decision point you will commit, and where the form asks, name the feature that decided you. Some decisions are keyed: the evidence supports one act. Some are consideration-form: you name the deciding feature and the debrief teaches the considerations.",
    domain:
      "EMT · the full encounter — Scene Size-Up & Safety · Primary Assessment · Secondary Assessment · Patient Treatment & Transport · Operations, keyed to the NREMT EMT Test Plan of record (Apr 7, 2025)",
    scopeFence:
      "Constructed cases only. Outcomes are withheld everywhere: the call ends at the handoff, always, and what happens to the patient after the report is never narrated here. There is no score, no percentage, and no verdict — the record shows the call's decisions and the features that decided them, in your own wall, for your own review.",
    protocolLine:
      "Local protocol and medical direction govern on the street — where a decision turns on them, this activity names them as governing and does not overrule them.",
    scenarios: [
      {
        id: "call-1",
        title: "Chest Pressure at Noon",
        center: "Primary Assessment + Treatment",
        tier: "member",
        faceStatement: FACE_STATEMENT,
        factSheet:
          "Midday call to a small diner: a 64-year-old man seated at the counter, a plate pushed aside, one fist pressed to the center of his chest. His coworker, who drove him to lunch, is beside him and stays as the second historian. He is alert, speaking in full sentences, skin pale and damp. He had been carrying supply boxes up the diner's back steps when the pressure started; sitting down eased it somewhat, and it has not left. The diner is calm, the floor dry, the doorway clear — the scene carries no hazard; what it carries is a presentation. Protocol givens (stated as this constructed protocol's facts, per the read's §3): aspirin and assisted nitroglycerin stand in the EMT scope under protocol · the protocol sets a systolic floor below which nitroglycerin is not assisted · the receiving choices are a nearer community hospital and a farther cardiac-capable center.",
        phases: [
          {
            n: 1,
            name: "SCENE",
            dps: [
              {
                id: "DP-1",
                title: "The doorway read",
                stem: "you enter to a calm room, a clear path, and a man at the counter sitting very still with his fist at his sternum, his coworker turned toward you.",
                choices: [
                  { key: "a", text: "move straight to the patient and begin hands-on assessment at the counter" },
                  { key: "b", text: "take the doorway's three seconds — scene read, general impression, then approach and sit him fully down away from the counter edge" },
                  { key: "c", text: "send the coworker out to move the rig closer before you commit to the room" },
                ],
                yieldText:
                  "the doorway read itself — no hazard stands in the room, and the general impression (still, pale, damp, fist at sternum) is already the call's first assessment fact; the three seconds cost nothing and the impression prices everything after.",
                yieldKey: "b",
              },
              {
                id: "DP-2",
                title: "Stop the exertion",
                stem: "he tells you he wants to finish carrying the last boxes \"so we're not shorthanded,\" and half-rises from the stool.",
                choices: [
                  { key: "a", text: "let him walk it off — movement will say whether it is real" },
                  { key: "b", text: "keep him seated and at rest; the boxes are the diner's problem now" },
                  { key: "c", text: "walk him to the rig so the assessment happens where the equipment is" },
                ],
                yieldText:
                  "the pressure began under exertion and eased with rest — exertion is this presentation's provocation, and no further exertion is a diagnostic tool.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 2,
            name: "PRIMARY SURVEY",
            dps: [
              {
                id: "DP-3",
                title: "Airway and breathing, as found",
                stem: "he speaks in full sentences, airway his own; breathing reads unlabored at rest, skin pale and damp.",
                choices: [
                  { key: "a", text: "high-flow oxygen now — chest pressure gets oxygen, full stop" },
                  { key: "b", text: "oxygen as needed: no respiratory distress stands in front of you; position him comfortably, monitor the breathing read, and let need — not habit — make that call" },
                  { key: "c", text: "no oxygen decision until the hospital asks" },
                ],
                yieldText:
                  "the bank's own ACS line — oxygen as needed (emt-010); the primary survey treats threats as found, and the threat found here is not in the airway.",
                yieldKey: "b",
              },
              {
                id: "DP-4",
                title: "Priority is set at primary, not after the history",
                stem: "the survey stands complete — airway his, breathing unlabored, circulation reading fast and full at the wrist, skin pale and damp — and the presentation is central pressure, exertional, radiating nowhere yet, with nausea arriving.",
                choices: [
                  { key: "a", text: "settle in for a complete history before deciding this call's weight" },
                  { key: "b", text: "set the call's priority now: this is a time-critical cardiac pattern until the receiving facility's work says otherwise, and every later phase is played inside that priority" },
                  { key: "c", text: "hold the priority call until the pain either resolves or declares itself" },
                ],
                yieldText:
                  "the pattern the primary survey exists to catch — exertional central pressure with autonomic signs is priced at primary-survey strength, not at the end of a leisurely secondary. (Priority is keyed, per the adopted calls; destination, at Phase 6, is not.)",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 3,
            name: "SECONDARY — the interview as a phase (compressed)",
            intro:
              "The Interview's moves, at call speed: OPQRST and SAMPLE gathered as the call's secondary phase, in two decision points. The ledger discipline is the familiar one — an element stands gathered, provisional, or not yet asked — because the next phase prices its drugs off this ledger and nothing else.",
            dps: [
              {
                id: "DP-5",
                title: "The history's shape",
                stem: "seated, monitored, he can talk.",
                choices: [
                  { key: "a", text: "run the interview wide — full OPQRST, full SAMPLE, every element before any treatment decision is priced" },
                  { key: "b", text: "run OPQRST for the pain (onset under exertion · provoked by the boxes, eased by rest · a pressing quality · central, traveling toward the jaw as he describes it · severity in his own number, \"about a seven,\" recorded as his report · time: from the steps to now) and take SAMPLE at the depth the treatment gates need first — allergies and medications before the drug box opens, the rest gathered as the call allows" },
                  { key: "c", text: "skip to vitals and transport; the hospital will ask its own questions" },
                ],
                yieldText:
                  "the interview is a phase, not the engine — but two of its elements are gates, and the gates are gathered at gate depth before they are needed.",
                yieldKey: "b",
              },
              {
                id: "DP-6",
                title: "What the SAMPLE ledger shows",
                stem: "allergies — none he knows. Medications — a daily blood-pressure tablet, taken this morning; his prescribed nitroglycerin, in his jacket, unexpired; and, offered almost as an afterthought, a sildenafil tablet taken last night. Events — the boxes, the steps, the onset.",
                choices: [
                  { key: "a", text: "the ledger is complete enough — open the drug box and price both drugs" },
                  { key: "b", text: "read the ledger as the gate it is: the allergy line clears aspirin's first check, and the medication line has just closed one of the two drug decisions before it was priced — carry both facts into Phase 4 as the phase's deciding yield" },
                  { key: "c", text: "ask the coworker to confirm the medication list before trusting any of it" },
                ],
                yieldText:
                  "SAMPLE is not paperwork after the call — on this call its M line is a treatment fact of the first order, and it is gathered before the decisions it governs.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 4,
            name: "TREATMENT DECISIONS",
            dps: [
              {
                id: "DP-7",
                title: "Aspirin (keyed gate)",
                stem: "the ACS pattern stands · allergies none · he has taken no aspirin today · the rights chain checks — right patient, right medication, right dose, right route, expiration in date (emt-133).",
                choices: [
                  { key: "a", text: "chewable aspirin, 162–325 mg — the dose the bank itself keys (emt-010) — given now, early, inside the priority set at DP-4" },
                  { key: "b", text: "hold the aspirin until the facility confirms the diagnosis" },
                  { key: "c", text: "hold it because his pressure medication was taken this morning" },
                ],
                yieldText:
                  "every gate on the chain stands open and the presentation is the textbook one — chewed aspirin, given early, is the EMT intervention this call turns on.",
                yieldKey: "a",
              },
              {
                id: "DP-8",
                title: "Nitroglycerin — the window gate (keyed)",
                stem: "his own prescribed nitro sits in his jacket; the pain stands unrelieved at rest.",
                choices: [
                  { key: "a", text: "assist with the nitroglycerin — it is his, it is prescribed, the pain is real" },
                  { key: "b", text: "do not assist: the SAMPLE ledger carries a sildenafil use inside the window the bank keys — within 24 hours for the sildenafil class, 48 hours for tadalafil (emt-013) — and the combination prices as a dangerous pressure drop; there is no half-dose workaround at this level" },
                  { key: "c", text: "assist with a half dose as the compromise" },
                ],
                yieldText:
                  "the gate DP-6 carried forward — the medication history, gathered in time, is what stands between this patient and a foreseeable harm — and the debrief notes the shape: the correct drug decision on this call was made in Phase 3.",
                yieldKey: "b",
              },
              {
                id: "DP-9",
                title: "The pressure read closes the second door",
                stem: "the reassessment's pressure read comes back lower than it first read, and below the protocol floor for nitroglycerin (a descriptor and a comparison — this patient's later against his earlier — never a printed value).",
                choices: [
                  { key: "a", text: "revisit DP-8 — perhaps one dose, carefully" },
                  { key: "b", text: "the read confirms the withhold on independent ground (emt-066's gate at descriptor strength): nitroglycerin stays unassisted on two separate gates, and the call's remaining drug decisions are closed — what remains is transport, monitoring, and reassessment en route" },
                  { key: "c", text: "treat the falling trend as a reason to slow the call down" },
                ],
                yieldText:
                  "two gates, independently closed, are not a problem to solve but a decision made twice — the trend itself is the transport argument.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 5,
            name: "EVOLUTION (one beat, announced as it lands, bearing only on decisions not yet made)",
            beat: "As the crew prepares to move him, the pressure — eased since the aspirin — returns at rest. He is nauseated again; his skin reads clammier than at the first survey. Nothing already decided is reopened by this; everything not yet decided is priced against it.",
            dps: [
              {
                id: "DP-10",
                title: "Reading the beat",
                stem: "",
                choices: [
                  { key: "a", text: "the easing after aspirin was the story — this is a fluctuation; hold the call's posture" },
                  { key: "b", text: "the beat is the developed state answering honestly: pain returning at rest, with the autonomic signs deepening, confirms the pattern the primary survey priced — priority stands at its highest, the transport decision is now the call's live decision, and no downgrade is available on this evidence" },
                  { key: "c", text: "the beat means the aspirin failed and a second drug decision should be hunted for" },
                ],
                yieldText:
                  "easing is not resolving — the trend across the call (exertional onset · rest-eased · returned at rest) is one pattern read three times, and it prices the same way each time.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 6,
            name: "TRANSPORT & DESTINATION",
            dps: [
              {
                id: "DP-11",
                title: "Priority and mode (keyed)",
                stem: "",
                choices: [
                  { key: "a", text: "routine transport when the crew is ready" },
                  { key: "b", text: "prompt transport now, monitored, with reassessment en route and the receiving facility notified of the pattern and the gates as they stand" },
                  { key: "c", text: "wait on scene for an ALS intercept regardless of its distance" },
                ],
                yieldText:
                  "the call's priority was set at DP-4 and confirmed at DP-10; the transport phase executes it, it does not re-argue it.",
                yieldKey: "b",
              },
              {
                id: "DP-12",
                title: "Destination (CONSIDERATION FORM — no facility keyed, per the adopted calls)",
                stem: "two receiving choices stand on the map — the nearer community hospital, and the farther cardiac-capable center — and the protocol's own word on destination governs on the street. The learner names the deciding feature before the state closes:",
                choices: [],
                yieldText: null,
                yieldKey: null,
                consideration: {
                  features: [
                    { key: "capability", label: "capability (what the farther center can do that the nearer cannot)" },
                    { key: "time", label: "time (what the extra distance costs a pattern that has already declared its trend)" },
                    { key: "protocol", label: "protocol (what the local word actually directs for this presentation)" },
                  ],
                  teaching:
                    "The debrief teaches the considerations whole — a cardiac pattern with a declared trend prices capability heavily and time honestly, and the protocol's direction outranks both where it speaks — and keys no single facility, because the street's answer turns on local protocol and medical direction, which this activity names as governing and does not replace.",
                },
              },
            ],
          },
          {
            n: 7,
            name: "HANDOFF (the scenario ends here, always)",
            intro:
              "The report is given in the record's vocabulary: the presentation and its onset under exertion · the primary survey as found · the history's deciding elements (the gates as they stood) · the treatment given and the two gates that closed the other drug decision · the evolution beat and the trend it completed · the destination and the feature the learner named for it. The scenario ends at the handoff. The patient's outcome is not stated, in either direction, here or anywhere in this form.",
            dps: [],
          },
        ],
        debrief:
          "The debrief replays the ledger against the call's structure. On this call, the primary survey set the price and the history made the drug decisions. The aspirin was priced in Phase 2 and paid in Phase 4 — every gate on its chain open, the bank's own dose, early. The nitroglycerin was decided twice before it was ever reached for: once in Phase 3, where a medication offered as an afterthought closed the window, and once at DP-9, where the patient's own trend closed the protocol floor — the debrief names the shape plainly, because it is the scenario's center: the most consequential assessment act on this call was a question, asked in time. The evolution beat is debriefed as a trend completed, not a surprise. The destination is debriefed as considerations, in the learner's own named feature. It closes on the transfer line:",
        transferLine:
          "Ask the gate questions before you need their answers — on a real call, the drug box opens onto whatever the history left standing.",
      },
      {
        id: "call-2",
        title: "The Quiet Chest",
        center: "Primary Assessment (breathing)",
        tier: "plus",
        faceStatement: FACE_STATEMENT,
        factSheet:
          "Evening call to a second-floor apartment: a 34-year-old woman with asthma since her teens, seated on the couch leaning forward, hands braced on her knees. Her partner, who called, meets you at the door and stays as the second historian. She spent the afternoon cleaning out a long-closed storage room; tightness began among the dust and has tightened since. Her own prescribed rescue inhaler stands on the side table — used twice since the tightness started, each use easing her for a shorter while than the one before. She is alert, answering in short phrases, her wheeze audible across the room, the muscles of her neck and shoulders working with every breath. The apartment is calm, the stairs clear — the scene carries no hazard; what it carries is a breathing pattern on a trend. Protocol givens (stated as this constructed protocol's facts, per the read's §3): assisting a patient with her own prescribed inhaler stands in the EMT scope under protocol and medical direction · assisted ventilation stands ready in scope when breathing is inadequate · the receiving choices are a nearer community hospital and a farther center with intensive-care capability.",
        phases: [
          {
            n: 1,
            name: "SCENE",
            dps: [
              {
                id: "DP-1",
                title: "The doorway read",
                stem: "the partner opens the door on a quiet room and a woman leaning forward on the couch, working visibly to breathe, wheeze carrying across the apartment, a duster and cleaning bottles on the storage-room threshold behind her.",
                choices: [
                  { key: "a", text: "have her walk out to the rig while she can still move under her own power" },
                  { key: "b", text: "take the doorway's three seconds — scene read, general impression — then bring the assessment to her where she sits: the work of breathing is the doorway's finding, and nothing about the room competes with it" },
                  { key: "c", text: "send the partner to gather her medications and paperwork before you commit to the room" },
                ],
                yieldText:
                  "no hazard stands in the apartment, and the general impression — forward-leaning, accessory muscles working, wheeze audible at distance — is already the call's first assessment fact; a patient spending this much effort to breathe is not walked anywhere.",
                yieldKey: "b",
              },
              {
                id: "DP-2",
                title: "Position is hers",
                stem: "she is braced forward on her knees in the position she found for herself, and resists the partner's attempt to settle her back against the cushions.",
                choices: [
                  { key: "a", text: "lay her back so the examination can be complete" },
                  { key: "b", text: "keep her in her position of comfort, upright and leaning forward — the posture is her compensation, part of how she is moving air, and the assessment works around it" },
                  { key: "c", text: "sit her fully upright in a hard chair, feet down, for the vitals" },
                ],
                yieldText:
                  "a breathing patient is never forced flat against her compensation — sitting upright helps her breathe (emt-001), and the position she has chosen is assessment data, not noncompliance.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 2,
            name: "PRIMARY SURVEY",
            dps: [
              {
                id: "DP-3",
                title: "Reading the breathing as found",
                stem: "airway her own — she speaks, in phrases of a few words, and stops to breathe between them. The wheeze is loud on the way out. Her effort is strong: shoulders rising, neck muscles standing out, chest moving well.",
                choices: [
                  { key: "a", text: "a loud wheeze with this much effort is the failure read — treat the breathing as failed now" },
                  { key: "b", text: "read what stands: this is distress, not failure — the wheeze is the sound of air moving through narrowed airways, her effort is strong and her chest moves well; the ominous change on this call will not be a louder chest but a quieter one with less movement behind it" },
                  { key: "c", text: "a loud wheeze after two inhaler uses means the episode is breaking — the drug is winning" },
                ],
                yieldText:
                  "the primary survey sorts distress from failure on air movement and effort (emt-138's findings read in the positive): phrases, strong effort, good movement, air audibly moving — inadequate breathing is not what stands here, and the discrimination is the one the whole call will turn on.",
                yieldKey: "b",
              },
              {
                id: "DP-4",
                title: "Oxygen, at distress strength",
                stem: "she is working hard and moving air; the breathing reads labored, her skin pale with the effort.",
                choices: [
                  { key: "a", text: "no oxygen — she is talking, and talking patients are oxygenating" },
                  { key: "b", text: "oxygen by mask now, at the strength her work of breathing asks for: distress with this much increased work is the oxygen patient (emt-081 · emt-001), titrated to need as the call develops" },
                  { key: "c", text: "assist her ventilations with the bag-valve mask before any oxygen — take the breathing over early, while she is strong" },
                ],
                yieldText:
                  "oxygen is dosed to need (emt-121) — need stands here in her effort; and assisted ventilation is the answer to inadequate breathing, which DP-3 has just read as not yet standing — you do not take over a breathing pattern that is still working.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 3,
            name: "SECONDARY — the interview as a phase (compressed)",
            intro:
              "The Interview's moves, at call speed: OPQRST and SAMPLE gathered as the call's secondary phase, in two decision points. The ledger discipline is the familiar one — an element stands gathered, provisional, or not yet asked — because the next phase prices its drug decision off this ledger and nothing else. Her phrases are short; the partner fills what her breath cannot carry, and the record names its source per element.",
            dps: [
              {
                id: "DP-5",
                title: "The history's shape",
                stem: "monitored, oxygen on, she can answer in phrases; the partner stands ready.",
                choices: [
                  { key: "a", text: "run the interview wide — every element of both frameworks before any treatment decision is priced" },
                  { key: "b", text: "run OPQRST for the tightness (onset among the dust, tightening through the afternoon · provoked by the dust and the exertion of cleaning, eased briefly by each inhaler use · a tight, squeezing quality in her own word · centered in the chest, traveling nowhere · severity in her own number, \"about an eight,\" recorded as her report · time: afternoon to now, on a worsening course) and take SAMPLE at the depth the treatment gate needs first — allergies and medications before the inhaler decision is priced, the rest gathered as the call allows" },
                  { key: "c", text: "skip the history — asthma is asthma; treat and transport on the presentation alone" },
                ],
                yieldText:
                  "the interview is a phase, not the engine — but two of its elements are gates, and the gates are gathered at gate depth before they are needed.",
                yieldKey: "b",
              },
              {
                id: "DP-6",
                title: "What the ledger carries",
                stem: "allergies — none she knows, to medications or anything else. Medications — her own rescue inhaler, prescribed to her, in date, the one on the table; a daily controller inhaler she let lapse some weeks ago and never refilled. Pertinent history — asthma since her teens; one emergency visit years ago, treated and released; never intubated, in her partner's confirming word as much as hers. Events — the storage room, the dust, the tightening.",
                choices: [
                  { key: "a", text: "the ledger is background — the treatment decision prices off the presentation alone" },
                  { key: "b", text: "read the ledger as the phase's deciding yield, two facts carried into Phase 4 at full weight: the gate fact — every check the inhaler decision needs stands answered here (hers, prescribed to her, in date, no allergy) — and the trend fact: partial relief, shortening with each use, on a lapsed controller — the airways' course, not the drug's failure; she did not misuse anything" },
                  { key: "c", text: "the lapsed controller is the call's lesson — name it to her now, so she understands how she got here" },
                ],
                yieldText:
                  "SAMPLE is not paperwork after the call — gathered in time, its M and P lines price the only drug decision this call carries and frame the trend it is priced against. Teaching about the controller belongs to no phase of a call she is still breathing through.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 4,
            name: "TREATMENT DECISIONS",
            dps: [
              {
                id: "DP-7",
                title: "The inhaler decision (keyed gate, at decision strength)",
                stem: "the tightness stands unrelieved, her effort unabated; her own inhaler is in reach.",
                choices: [
                  { key: "a", text: "assist her with her own prescribed inhaler, per protocol and medical direction — the rights chain checks whole: right patient, right medication, right dose as the device and protocol carry it, right route, expiration in date, prescribed to this patient, no allergy or contraindication standing (emt-133)" },
                  { key: "b", text: "withhold the assist — she has already used it twice, and twice is a limit" },
                  { key: "c", text: "assist with the partner's inhaler instead — hers has had its chance and a different device might do better" },
                ],
                yieldText:
                  "the gates are the chain, and every link stands open — a count of prior uses is not a gate, and no other patient's medication ever enters this patient's chain. The dose itself is not this form's to print: the bank keys none for an inhaler, so the decision is carried at decision strength, exactly as the fence prices it.",
                yieldKey: "a",
              },
              {
                id: "DP-8",
                title: "Reassessment is a comparison, not a verdict",
                stem: "after the assist and the move toward the door, the read is taken again against the primary survey's baseline: her phrases run a word or two longer, the effort eased a notch, the wheeze still present and still loud — air still moving.",
                choices: [
                  { key: "a", text: "eased is resolving — the corner is turned; downgrade the call's posture and let the transport phase run routine" },
                  { key: "b", text: "read the comparison whole: a partial response, briefly, inside a trend that has run one direction since the afternoon — the priority set at primary stands unreduced, and the transport decision is now the call's live decision; the wheeze still sounding is read for what it is, air moving, neither celebrated nor dismissed" },
                  { key: "c", text: "repeat the assist until the wheeze is gone, then transport" },
                ],
                yieldText:
                  "reassessment prices a trend, not a moment — one eased read against hours of tightening is a data point inside the pattern, and the pattern has not changed direction on this evidence.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 5,
            name: "EVOLUTION (one beat, announced as it lands, bearing only on decisions not yet made)",
            beat: "On the landing, as the crew turns her toward the stairs, she stops mid-phrase and does not finish it. Her answers drop to single words, then to nods. The shoulders that were heaving barely rise now; the chest movement shallows — and the wheeze, loud since the doorway, goes quiet. Nothing already decided is reopened by this; everything not yet decided is priced against it.",
            dps: [
              {
                id: "DP-9",
                title: "Reading the beat (keyed)",
                stem: "",
                choices: [
                  { key: "a", text: "the quiet chest is the assist finally landing — the airways have opened and the wheeze has done its work; proceed as planned" },
                  { key: "b", text: "read the quiet against its company: effort weakening, movement shallowing, speech collapsing from phrases to nods — this is air no longer moving, the failure read the primary survey named in advance at DP-3; a silent chest in asthma is not improvement, it is the airways closing past the point where air can make a sound (emt-101)" },
                  { key: "c", text: "the beat is exhaustion from the stairs party — sit her down, let her rest a moment, and read her again when she has caught her breath" },
                ],
                yieldText:
                  "the beat is the developed state answering honestly — inadequate breathing now stands where distress stood (emt-138's most ominous finding: accessory effort weakening — a tiring patient is about to stop), and the call's center moves, here, from medication to ventilation. There is no rest break priced into a failing airway.",
                yieldKey: "b",
              },
              {
                id: "DP-10",
                title: "The ventilation decision (keyed)",
                stem: "she nods to questions; her own effort no longer moves air enough to sound.",
                choices: [
                  { key: "a", text: "one more inhaler assist, then reassess — the drug has eased her before" },
                  { key: "b", text: "assist her ventilations with the bag-valve mask and oxygen, now, and move: the inhaler cannot reach airways that are not moving air, and oxygen by mask alone only helps a patient who can pull it in — hers, at this moment, cannot (emt-101); ventilation is taken over at the strength her breathing no longer supplies, and transport runs with it, not after it" },
                  { key: "c", text: "raise the mask oxygen to its highest flow and wait to see whether the wheeze returns before deciding" },
                ],
                yieldText:
                  "the decision the whole call was priced toward — when the patient's own ventilation fails, the crew's replaces it; waiting for the wheeze to return is waiting for the finding that announces failure to announce it louder.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 6,
            name: "TRANSPORT & DESTINATION",
            dps: [
              {
                id: "DP-11",
                title: "Priority and mode (keyed)",
                stem: "",
                choices: [
                  { key: "a", text: "routine transport when the crew is ready — she is packaged, and the hospital is not far" },
                  { key: "b", text: "immediate transport now, ventilations assisted en route, the receiving facility notified of the pattern — asthma, a partial and shortening response, then exhaustion to a quiet chest — and of the ventilation decision as it stands" },
                  { key: "c", text: "hold on scene and work through repeated inhaler assists until her own breathing strengthens, then transport" },
                ],
                yieldText:
                  "the call's priority was set at primary, confirmed at DP-8, and repriced at DP-9; the transport phase executes it — a failing airway is not held on a landing for a medication that cannot reach it.",
                yieldKey: "b",
              },
              {
                id: "DP-12",
                title: "Destination (CONSIDERATION FORM — no facility keyed, per the adopted calls)",
                stem: "two receiving choices stand on the map — the nearer community hospital, and the farther center with intensive-care capability — and the protocol's own word on destination governs on the street. The learner names the deciding feature before the state closes:",
                choices: [],
                yieldText: null,
                yieldKey: null,
                consideration: {
                  features: [
                    { key: "capability", label: "capability (what the farther center can do for a ventilated asthma patient that the nearer cannot)" },
                    { key: "time", label: "time (what the extra distance costs a patient whose ventilation the crew is now supplying by hand)" },
                    { key: "protocol", label: "protocol (what the local word actually directs for this presentation)" },
                  ],
                  teaching:
                    "The debrief teaches the considerations whole — a respiratory-failure pattern prices capability heavily and time with unusual honesty, because every minute of the longer road is a minute of hand-supplied ventilation, and the protocol's direction outranks both where it speaks — and keys no single facility, because the street's answer turns on local protocol and medical direction, which this activity names as governing and does not replace.",
                },
              },
            ],
          },
          {
            n: 7,
            name: "HANDOFF (the scenario ends here, always)",
            intro:
              "The report is given in the record's vocabulary: the presentation and its onset among the dust · the primary survey as found — air moving, effort strong · the history's deciding elements (the gates as they stood · the shortening relief · the lapsed controller, reported as fact, not fault) · the treatment given and the response as a comparison · the evolution beat and the trend it completed · the ventilation decision and when it was taken · the destination and the feature the learner named for it. The scenario ends at the handoff. The patient's outcome is not stated, in either direction, here or anywhere in this form.",
            dps: [],
          },
        ],
        debrief:
          "The debrief replays the ledger against the call's structure. On this call, the breathing was the whole call, and it was read four times. At the doorway it was read as effort; at the primary survey it was read as distress — air moving, strongly, through narrowed airways — and that read carried a prediction the debrief names plainly, because it is the scenario's center: on an asthma call, the sound you are listening for is not the wheeze getting louder; it is the wheeze going quiet in bad company. The history then priced the call's one drug decision twice over — the gates that opened it (her own inhaler, the chain whole) and the trend it was priced against (relief shortening, use by use, on a controller that had lapsed) — and the assist was given at decision strength and read, honestly, as partial. The evolution beat is debriefed as the trend completing itself: effort spent, movement shallow, the chest silent — the failure read, arriving in the order the primary survey said it would. And the last decisions are debriefed at their strength: the ventilation decision taken when her own breathing failed and not a phase later, the destination argued in considerations, in the learner's own named feature. It closes on the transfer line:",
        transferLine:
          "A quiet chest is a finding, not a relief — read the company it keeps.",
      },
      {
        id: "call-3",
        title: "Sweaty and Wrong",
        center: "Primary Assessment + Secondary Assessment (the interview as a phase, historian-sourced)",
        tier: "plus",
        faceStatement: FACE_STATEMENT,
        factSheet:
          "Late-morning call to a house: a 49-year-old man at the workbench in his own garage, where he has been building shelves since early. His wife, who called, meets you at the garage door and stays as the historian. He is sweating through his shirt on a cool morning, pale, his hands shaky on the bench edge. He looks at the crew without settling on anyone, answers a question about the shelves correctly and the next question — his own name's spelling, the day — slowly and wrong, and calls his wife by his sister's name. He has diabetes; his insulin pen stands by the coffee maker inside, used this morning by her account. His lunchbox sits on the bench, unopened. The garage is tidy, the tools down, the doorway clear — the scene carries no hazard; what it carries is a historian problem: the man who would give the history is the presentation. Protocol givens (stated as this constructed protocol's facts, per the read's §3): oral glucose stands in the EMT scope under protocol · a blood-glucose check stands in scope on an altered patient · ALS stands available on request · the receiving choices are a nearer community hospital and a farther full-service center.",
        phases: [
          {
            n: 1,
            name: "SCENE",
            dps: [
              {
                id: "DP-1",
                title: "The doorway read",
                stem: "the wife opens the garage door on a tidy bench, tools down, and her husband standing at it in a soaked shirt, pale, gripping the edge, looking through the crew as much as at them.",
                choices: [
                  { key: "a", text: "this reads as a behavioral call — a confused, uncooperative man who will not answer straight; stage for police before anyone commits to the garage" },
                  { key: "b", text: "take the doorway's three seconds — scene read, general impression — then approach calmly, one voice, and sit him down on the bench stool before the assessment goes further: the scene carries no hazard, and the impression (sweating on a cool morning, pale, shaky, wrong answers) is already a medical presentation announcing itself" },
                  { key: "c", text: "have the wife bring out his paperwork and medication list before you commit to the room" },
                ],
                yieldText:
                  "confusion and non-cooperation are findings, not a label — the doorway read sorts a safe scene and a medical-looking altered patient, and the paperwork can be gathered by a historian while the assessment runs, not instead of it.",
                yieldKey: "b",
              },
              {
                id: "DP-2",
                title: "The push-away is data",
                stem: "seated, he waves the crew's hands off, says he is fine, says it twice, and tries to rise to get back to the shelves, unsteady on the first step.",
                choices: [
                  { key: "a", text: "take the statement at its word — he says he is fine and wants to work; document the refusal of assessment and clear" },
                  { key: "b", text: "read the agitation as the presentation continuing: keep him seated for his own safety, one calm voice, no crowding, and let the primary survey begin around him — a man who cannot spell his name and cannot stand steady has not yet made any decision this call can accept, and his fight is one of the findings the survey is about to price" },
                  { key: "c", text: "hold him down with the wife's help so the assessment can be completed" },
                ],
                yieldText:
                  "agitation in an altered patient is a symptom to be assessed, not a character to be managed — hypoglycemia is the great mimic, and it mimics behavioral crisis as readily as stroke (emt-147's line, read with emt-115's): the medical rule-outs run first, and hands are laid on a patient to keep him safe, never to win the room.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 2,
            name: "PRIMARY SURVEY",
            dps: [
              {
                id: "DP-3",
                title: "The survey as found",
                stem: "airway his own — he talks, thickly and slowly, and swallows his saliva without trouble you can see. Breathing unlabored. Circulation reads fast at the wrist; skin pale, cool, and damp with sweat, hands trembling. Nothing bleeds; nothing obstructs.",
                choices: [
                  { key: "a", text: "the primary survey finds no life threat standing — airway, breathing, circulation all present — so this call prices as routine until the history sorts it out" },
                  { key: "b", text: "the primary survey's finding is the alteration itself: an awake man whose brain is answering wrong, on a worsening morning, is a time-sensitive medical patient at primary-survey strength — priority is set here, the survey's remaining acts (oxygen as needed, the sugar check) are priced inside that priority, and the history phase runs as a phase of a call already weighted" },
                  { key: "c", text: "the tremor and sweat read as withdrawal or intoxication at the survey — price the call on that read and let the hospital sort the rest" },
                ],
                yieldText:
                  "the primary survey exists to catch the threat the presentation carries, and on this call the threat is the altered brain itself — read whole (sweating, pale, shaky, wrong) it is a pattern with reversible causes at the head of its list, not a read to be settled by a guess at the door. (Priority is keyed, per the adopted calls; destination, at Phase 6, is not.)",
                yieldKey: "b",
              },
              {
                id: "DP-4",
                title: "The sugar check, at primary strength",
                stem: "the wife has said the word diabetes from the doorway, and his insulin pen stands inside by the coffee maker. He sits altered in front of you.",
                choices: [
                  { key: "a", text: "defer any sugar check until the full history is gathered — checks belong to the secondary, in order" },
                  { key: "b", text: "check the blood glucose now, at the tail of the primary survey: on an altered patient the check is one of the primary's own acts (the bank prices it so in altered and stroke-mimicking presentations — emt-147 · emt-115), and its result reprices every phase after this one; the meter is read at the strength this form carries it — its word for the read is \"low,\" a direction, not a value" },
                  { key: "c", text: "skip the meter — the picture is convincing enough to treat on suspicion alone, and a check only delays the treatment phase" },
                ],
                yieldText:
                  "a reversible cause that can be checked in the time a history takes is checked, not inferred — the reading's existence and direction are primary facts, and the treatment gate in Phase 4 prices off a checked direction, not a hunch.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 3,
            name: "SECONDARY — the interview as a phase (compressed, historian-sourced)",
            intro:
              "The Interview's moves, at call speed — and worked through the altered presentation: the patient is asked, and his answers are recorded as observation; the SAMPLE ledger is carried by the wife and by the room, and the record names its source per element, with the familiar states — gathered, provisional, not obtainable. OPQRST runs honestly against a patient with no pain to describe: onset and time stand (from the wife and the morning's shape); quality, region, and a severity number are his to give and are not obtainable from him now — the ledger records them as not obtainable rather than inventing them, because the next phase prices its one drug decision off this ledger and nothing else.",
            dps: [
              {
                id: "DP-5",
                title: "The history's shape",
                stem: "he answers the shelves question right and the day question wrong; his wife stands with the morning in her head and nowhere to put it.",
                choices: [
                  { key: "a", text: "keep the interview on the patient — repeat the questions slower and louder until he answers straight, since a history is the patient's to give" },
                  { key: "b", text: "run the interview through its honest sources: the patient for what he can give, his answers themselves recorded as the observation they are; the wife for SAMPLE at the depth the treatment gate needs — medications and last intake before any drug decision is priced; and the room read as a historian too (the pen by the coffee maker, the unopened lunchbox on the bench)" },
                  { key: "c", text: "abandon the history — the meter has read, the presentation is plain, treat and transport on those two facts" },
                ],
                yieldText:
                  "an altered patient does not end the interview; he changes its sources — and two of its elements are gates for the only treatment decision this call carries, so they are gathered at gate depth, from whoever can honestly carry them.",
                yieldKey: "b",
              },
              {
                id: "DP-6",
                title: "What the ledger shows",
                stem: "Allergies — none she knows. Medications — insulin, taken this morning, the pen used by the coffee maker (wife's account, the room confirming). Pertinent history — diabetes, years of it; nothing else she names. Last intake — coffee at dawn; nothing eaten since; the lunchbox on the bench unopened at mid-morning. Events — up early, working since, no fall she knows of, no convulsion seen, no illness in the days before.",
                choices: [
                  { key: "a", text: "the ledger is complete and the diagnosis is made — chart hypoglycemia and let the treatment phase execute it" },
                  { key: "b", text: "read the ledger as considerations pricing a decision, never as a diagnosis announced: every line the meter's direction needs stands corroborated — insulin on board, no food behind it, and the adrenergic warning picture standing in front of you (sweaty, pale, shaky — emt-024's presentation) — while the competing considerations are argued by the ledger, not ignored: no fall and no convulsion witnessed argues the head-injury and seizure lines down; nothing on the scene argues an overdose line up; the stroke line stays open at consideration strength, because an altered patient is an altered patient — and none of that changes the next decision, because the reversible cause at the head of the list carries a treatment gate that can be priced now" },
                  { key: "c", text: "the ledger is secondhand and therefore too thin — hold all treatment pricing until ALS arrives to gather a firsthand history" },
                ],
                yieldText:
                  "SAMPLE is not paperwork after the call — gathered in time, its M and L lines are the difference between insulin working against food and insulin working against nothing, and a historian-sourced ledger at gate depth prices a gated decision at full strength; the picture is worked as considerations precisely so that the one decision it supports is made without a diagnosis being announced over a man who may yet argue with it.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 4,
            name: "TREATMENT DECISIONS",
            dps: [
              {
                id: "DP-7",
                title: "The glucose gate (keyed — the bank's own gate)",
                stem: "the meter's direction stands checked · the ledger corroborates it · he sits awake on the stool, thick-voiced, following a simple instruction with effort — and he swallows, his own saliva, without coughing or pooling, as he has since the doorway.",
                choices: [
                  { key: "a", text: "oral glucose by mouth, now, and reassess: the gate the bank itself builds stands open — a patient who is awake and can swallow and protect his airway gets oral glucose (emt-024); the decision is carried at decision strength, the dose as the protocol and the tube carry it, no gram figure being this form's to print" },
                  { key: "b", text: "nothing by mouth — he is confused, and a confused patient is never given anything by mouth, full stop" },
                  { key: "c", text: "give him his insulin from the pen inside to balance the dose he took" },
                ],
                yieldText:
                  "the gate is swallow-ability, not alertness — confusion alone closes nothing; the patient who cannot swallow or protect the airway is the one who gets nothing by mouth, gel included (emt-025's side of the same gate), and that patient is not the man on this stool. EMTs never administer insulin (emt-024 · emt-083) — the drug that caused this call is not its treatment.",
                yieldKey: "a",
              },
              {
                id: "DP-8",
                title: "The first reassessment is a comparison, not a verdict",
                stem: "the glucose given, the crew is packaging to move; the read is taken again against the primary survey's baseline: answers still wrong, a beat slower; the sweat undiminished; the tremor as it was.",
                choices: [
                  { key: "a", text: "unchanged means the picture was wrong — it was never the sugar; reopen the differential at full width and hold the transport phase while it is re-argued" },
                  { key: "b", text: "read the comparison whole: one unchanged read, taken soon after the dose, is a data point inside a corroborated picture, not a verdict against it — the ledger that priced the decision (insulin on board · nothing eaten · the meter's direction · the warning signs) has not been falsified by a single early read; no further oral intake is priced off an unchanged swallow read either — the gate is re-read at each read, not assumed — and the transport decision is now the call's live decision" },
                  { key: "c", text: "stack a second glucose at once — if one dose has not moved him, more is the answer" },
                ],
                yieldText:
                  "reassessment prices a trend, and a trend is not read off its first point — the decision made at DP-7 was priced on the whole ledger, and it stands until evidence of the ledger's own weight argues otherwise.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 5,
            name: "EVOLUTION (one beat, announced as it lands, bearing only on decisions not yet made)",
            beat: "On the way to the rig, supported at the elbow, he stops and asks — clearly, and in the right order — what happened to the morning. His voice has lost its thickness. He knows the garage, the shelves, his wife's name. The sweat is drying on his shirt; the tremor has thinned to his fingertips. Nothing already decided is reopened by this; everything not yet decided is priced against it.",
            dps: [
              {
                id: "DP-9",
                title: "Reading the beat (keyed)",
                stem: "",
                choices: [
                  { key: "a", text: "he is clear, and clear is cured — the call has done its work on scene; downgrade the posture and let the remaining phases run as a formality" },
                  { key: "b", text: "the beat is the developed state answering honestly: the trend has turned in the direction the treatment was priced for — and the cause that built the morning is still on board: the insulin he took at dawn outlasts the glucose that answered it, and a clearing read is a comparison in his favor, not a discharge of the picture; the priority set at primary stands unreduced, and the transport decision is priced against a man whose brain came back, not a man whose problem left" },
                  { key: "c", text: "the clearing proves the call was minor all along — a low read and a bad quarter-hour, nothing the hospital needs to see" },
                ],
                yieldText:
                  "easing is not resolving, in this direction either — the beat completes a trend (altered and worsening through the morning · unchanged at the first reassessment · clearing now), and the last leg of a trend argues for the decision that watches it, not the one that waves it off.",
                yieldKey: "b",
              },
              {
                id: "DP-10",
                title: "The refusal conversation",
                stem: "at the rig's door, lucid and embarrassed, he says he is fine now, says the shelves are waiting, and does not want the hospital. His wife looks at the crew.",
                choices: [
                  { key: "a", text: "he is clear, competent, and decided — accept the refusal at the door, document it, and clear the scene" },
                  { key: "b", text: "the refusal is priced like every other finding on this call: a man who was altered within the hour, whose cause is still working in him, is encouraged to be transported — the conversation is worked, honestly and without theater: the morning replayed to him in plain words (he cannot remember the part where he called his wife by the wrong name), his wife's account heard where he can hear it, medical direction engaged per protocol where the street's word asks it — and the call's transport decision is not surrendered to the beat's good news at the rig's door" },
                  { key: "c", text: "he is transported regardless of his word — the crew's read outranks a patient's refusal as a matter of course" },
                ],
                yieldText:
                  "a clearing trend buys a conversation, not a conclusion — the decision this call has carried since the primary survey is executed by persuasion and protocol, and its mechanics (who may refuse, in what form, with whose concurrence) live where this form has always put them: in local protocol and medical direction, named as governing, never improvised here.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 6,
            name: "TRANSPORT & DESTINATION",
            dps: [
              {
                id: "DP-11",
                title: "Priority and mode (keyed)",
                stem: "",
                choices: [
                  { key: "a", text: "routine transport when the crew is ready — he is clear, walking, and talking" },
                  { key: "b", text: "prompt transport now, monitored, with reassessment en route and the receiving facility notified of the picture as it stands: altered on arrival, the meter's direction checked, glucose given on the swallow gate, a clearing trend, and insulin on board behind all of it" },
                  { key: "c", text: "wait on scene for an ALS intercept regardless of its distance, because the picture was a diabetic one" },
                ],
                yieldText:
                  "the call's priority was set at DP-3 and confirmed at DP-9; the transport phase executes it, it does not re-argue it — and a patient whose cause outlasts his treatment travels watched, on a clock set by the cause, not by his current good answers.",
                yieldKey: "b",
              },
              {
                id: "DP-12",
                title: "Destination (CONSIDERATION FORM — no facility keyed, per the adopted calls)",
                stem: "two receiving choices stand on the map — the nearer community hospital, and the farther full-service center — and the protocol's own word on destination governs on the street. The learner names the deciding feature before the state closes:",
                choices: [],
                yieldText: null,
                yieldKey: null,
                consideration: {
                  features: [
                    { key: "capability", label: "capability (what a facility can do next for a clearing diabetic picture — and what it can do if the trend turns back)" },
                    { key: "time", label: "time (what the extra distance costs a patient whose insulin is still working)" },
                    { key: "protocol", label: "protocol (what the local word actually directs for this presentation)" },
                  ],
                  teaching:
                    "The debrief teaches the considerations whole — a clearing, reversible picture prices time and protocol differently than a declared cardiac trend does, and capability is argued honestly at both facilities' strength — and keys no single facility, because the street's answer turns on local protocol and medical direction, which this activity names as governing and does not replace.",
                },
              },
            ],
          },
          {
            n: 7,
            name: "HANDOFF (the scenario ends here, always)",
            intro:
              "The report is given in the record's vocabulary: the presentation as found (altered, sweaty, pale, shaky, mid-morning) · the primary survey as found and the priority it set · the sugar check and its direction · the history's deciding elements and their sources (the insulin and the empty morning from the wife and the room; the patient's own account, confirming both, once he could give it) · the treatment given on the swallow gate and both reassessments as comparisons · the evolution beat and the trend it completed · the destination and the feature the learner named for it. The scenario ends at the handoff. The patient's outcome is not stated, in either direction, here or anywhere in this form.",
            dps: [],
          },
        ],
        debrief:
          "The debrief replays the ledger against the call's structure. On this call, the patient could not give the history — so the call gathered it anyway, and the gathering was the treatment's foundation. The primary survey priced the alteration itself as the threat and put a checked direction under it; the secondary phase then did the scenario's center work: a SAMPLE ledger carried by a wife and a room — insulin by the coffee maker, an unopened lunchbox, a dawn of coffee and nothing else — that corroborated the meter line by line and argued the competing considerations down or held them open, at their honest strengths, without a diagnosis ever being announced. The glucose decision is debriefed at its gate: swallow-ability, read at the stool, with the gate's other side named in the same breath — had this man been unable to swallow, the identical ledger would have closed the gate whole, gel included, and the call would have been airway, oxygen, and speed. The two reassessments are debriefed as the pair they are: an unchanged read that falsified nothing, and a clearing read that discharged nothing — because the insulin that built the morning outlasts the glucose that answered it, and the refusal at the rig door was worked as a finding, not obeyed as a farewell. The destination is debriefed as considerations, in the learner's own named feature. It closes on the transfer line:",
        transferLine:
          "The history doesn't vanish when the patient can't give it — it changes hands.",
      },
      {
        id: "call-4",
        title: "The Peanut",
        center: "Primary Assessment + Patient Treatment & Transport",
        tier: "plus",
        faceStatement: FACE_STATEMENT,
        factSheet:
          "A weekend birthday party in a rented hall: a 5-year-old boy who ate a cookie from a shared platter — the platter's ingredient card, read after the fact, lists peanut. His mother, who knows his allergy and carries his medication, called from the hall and meets the crew at the door with him in her arms. He is blotchy red across the face and trunk, his lips fuller than they should be, working to breathe with his shoulders up, a harsh catching sound at his throat as he breathes in and a wheeze under it; he clings to his mother, answers in short phrases between breaths, and cries weakly rather than with force. Other children are at the far end of the hall with the party's adults; the food table stands where it stood. Protocol givens (stated as this constructed protocol's facts, per the read's §3): assisting with a patient's own prescribed epinephrine auto-injector stands in the EMT scope under protocol · a second device dose stands available per protocol and medical direction for a reaction that recurs · ALS stands available on request · the receiving choices are a nearer community hospital and a farther center with pediatric capability.",
        phases: [
          {
            n: 1,
            name: "SCENE",
            dps: [
              {
                id: "DP-1",
                title: "The doorway read — the Triangle, at call scale",
                stem: "from the hall door, before anyone touches him: appearance — clinging, fretful, answering in short phrases, crying without force; work of breathing — shoulders up, a harsh catching sound at his throat as he breathes in, wheeze beneath it; circulation to the skin — blotchy red across face and trunk, lips swollen.",
                choices: [
                  { key: "a", text: "a frightened, upset child at a party — children cry and flush; set the Triangle aside and let the hands-on exam sort him out in its own time" },
                  { key: "b", text: "take the Triangle for what it is: three doorway observations that have already sorted this child as sick and pointed at the failing system — breathing, at both its levels — so the call is weighted from the door, the primary survey runs at that weight, and the phases after it inherit a call that is already urgent" },
                  { key: "c", text: "run the full vital-signs set first — cuff, numbers, a baseline — before any read is committed to" },
                ],
                yieldText:
                  "the Triangle is a sort that points, never a diagnosis (emt-116) — appearance, work of breathing, and circulation to the skin, read together from the doorway, are the primary survey's first fact, and on this call all three legs point the same way. Numbers come later, at their own phase's strength; the door has already spoken.",
                yieldKey: "b",
              },
              {
                id: "DP-2",
                title: "The room and its sources",
                stem: "a hall full of party — other children at the far end, adults moving, the food table standing with its platters, and a mother with the whole history in her head and her arms full of her son.",
                choices: [
                  { key: "a", text: "work the call around the noise — the party is backdrop, and backdrop can be ignored" },
                  { key: "b", text: "sort the scene as a scene: one voice with the mother, the party's adults holding the other children at their end, the platter and its ingredient card identified and set aside as the exposure's record — and the mother kept where she belongs, at the crew's elbow, because she is at once the historian, the medication's carrier, and the child's calm" },
                  { key: "c", text: "clear the hall entirely before the assessment proceeds — a full room is a hazard until it is empty" },
                ],
                yieldText:
                  "scene size-up reads hazards at their honest strength — this room carries no hazard that prices a cleared hall; what it carries is an exposure to identify, a historian to seat, and a frightened child whose mother's arms are part of his breathing room.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 2,
            name: "PRIMARY SURVEY",
            dps: [
              {
                id: "DP-3",
                title: "The survey as found — two systems, one pattern",
                stem: "airway — the harsh inspiratory sound at his throat and a voice thickening around short phrases: the upper airway is narrowing. Breathing — work up at the shoulders, wheeze under the throat sound: the lower airways are tightening too. Circulation — blotchy, swollen lips, skin flushed and mottled by turns: the vessels are in it. Nothing bleeds; nothing obstructs from outside.",
                choices: [
                  { key: "a", text: "price each finding as its own problem — a throat sound for the airway list, a wheeze for the breathing list, a rash for the skin list — and let the phases sort the lists" },
                  { key: "b", text: "read the survey whole: swelling above, tightening below, and the circulation's skin showing involvement, minutes after a known allergen — this is anaphylaxis standing at primary-survey strength, the airway step carrying a life threat that is still closing, and priority is set here, at the survey, not after the history confirms it" },
                  { key: "c", text: "hold the pattern at allergy, not anaphylaxis — a bad reaction, watched closely, priced routine until it declares itself further" },
                ],
                yieldText:
                  "sound localizes the problem, and pattern names it — stridor is generated at the upper airway and in an exposure patient it means the airway itself is swelling (emt-077); hives and swelling with airway involvement and the circulation's signs are anaphylaxis, not three lists (emt-027's presentation) — and a pattern whose threat is a closing airway does not wait for a later phase to be priced. (Priority is keyed, per the adopted calls; destination, at Phase 6, is not.)",
                yieldKey: "b",
              },
              {
                id: "DP-4",
                title: "Air, position, and calm — while the gates are run",
                stem: "he breathes, with work; his mother holds him upright against her shoulder, which is where he wants to be and how he breathes easiest. The treatment phase's one drug is two gates away — the ledger and the chain — and both are being run at speed.",
                choices: [
                  { key: "a", text: "lay him flat on the hall floor for a proper exam — a working assessment needs a still patient on a flat surface" },
                  { key: "b", text: "work where he breathes: keep him upright in his mother's arms, oxygen as needed at the strength his presentation asks, a quiet crew and one voice — the survey's support acts priced inside the priority DP-3 set, while the gates that stand in front of the drug are run without a wasted motion" },
                  { key: "c", text: "no oxygen, no positioning decision — the drug is the treatment, and everything else is decoration that slows the phases" },
                ],
                yieldText:
                  "support is not the rival of speed — a child kept in the position he breathes in, held by the person he breathes calmest against, with oxygen as needed, is a patient whose airway the crew is defending while the drug's gates are honored; flattening a working breather to suit the exam trades his compensation for the crew's convenience.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 3,
            name: "SECONDARY — the interview as a phase (compressed, historian-sourced)",
            intro:
              "The Interview's moves, at call speed — and worked through a child: he is asked what he can be asked, and his answers are recorded as observation; the SAMPLE ledger is carried by his mother, and the record names its source per element, with the familiar states — gathered, provisional, not obtainable. OPQRST runs honestly against a frightened five-year-old: onset and time stand (from his mother and the party's shape); he can say it hurts and point; quality in his own words is gathered as a child gives it; a severity number is his to give and is not obtainable from him — the ledger records it as not obtainable rather than dressing a guess in the bank's frame, because Phase 4 prices its drug decision off this ledger and nothing else.",
            dps: [
              {
                id: "DP-5",
                title: "The ledger the drug will read",
                stem: "Allergies — peanut, known since he was small; the allergy is not a line in the history on this call, it is the call. Medications — his own epinephrine auto-injector, prescribed to him, carried in his mother's bag; nothing else daily. Pertinent history — one earlier reaction, hives only, that settled; nothing like this morning. Last intake — the cookie, minutes before the blotch and the breathing changed. Events — the party, the shared platter, the ingredient card listing peanut.",
                choices: [
                  { key: "a", text: "the ledger is gathered and the diagnosis is made — chart anaphylaxis and let the treatment phase execute it" },
                  { key: "b", text: "read the ledger as the gate it is: on most calls SAMPLE prices decisions from the side; on this call its A, M, and L/E lines are the decision's ground — a known allergen, an exposure minutes old, and the one prescribed device in the room — so the ledger stands at gate depth and the treatment phase prices off exactly what stands in it, no more and no less" },
                  { key: "c", text: "hold the treatment pricing until a fuller history can be gathered — past reactions, family history, the morning's whole account — since a drug decision deserves a complete record" },
                ],
                yieldText:
                  "a ledger is complete for a decision when the elements that gate that decision stand gathered at their honest sources (emt-145's elements, each pricing a field decision) — the remaining history is gathered around the transport, not in front of the one treatment whose window is the call.",
                yieldKey: "b",
              },
              {
                id: "DP-6",
                title: "The child's own elements",
                stem: "between breaths he says his throat feels \"tight and scratchy,\" points at his chest when asked where it is worst, shakes his head at a tummy question, and cannot say how bad on any scale — he holds up fingers at random and cries into his mother's shoulder.",
                choices: [
                  { key: "a", text: "keep asking until a number comes — the severity frame is part of the record and the record should be filled" },
                  { key: "b", text: "record what a child honestly gives: his quality in his words (\"tight and scratchy\"), his region by his pointing hand, his severity recorded as not obtainable — a ledger state, not a gap — because a five-year-old's random fingers are not a self-report, and the 0–10 frame (emt-063) prices a report, never a performance extracted under pressure" },
                  { key: "c", text: "have the mother answer the severity for him — she knows his bad days and can rank this one" },
                ],
                yieldText:
                  "the elements are sourced or they are states — a historian may carry SAMPLE, but a self-report element belongs to the patient, and where the patient cannot carry it, the honest entry is the one the stock has used since Scenario 3: not obtainable, recorded, and priced as exactly that.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 4,
            name: "TREATMENT DECISIONS",
            dps: [
              {
                id: "DP-7",
                title: "The chain, link by link (keyed — the rights)",
                stem: "the mother's bag is open. In it stands the boy's own auto-injector in its carrier. An aunt, meaning nothing but help, holds out a second device — an adult auto-injector, her own, from her own bag: \"he can have mine, it's the same medicine.\"",
                choices: [
                  { key: "a", text: "take the offered device — it is the same drug, it is here, and minutes are the call" },
                  { key: "b", text: "run the chain on the boy's own device, link by link, at the speed the call allows and no slower: right patient — the device prescribed to this child · right medication — epinephrine, the anaphylaxis drug · right dose — the junior device, 0.15 mg, the dose the bank keys for a child of roughly 15–30 kg, against the adult device's 0.3 mg · right route — the mid-outer thigh, through clothing if the moment asks it · expiration checked — the date read on the carrier before the cap comes off · and the offered adult device declined: it fails the chain twice, once as another patient's prescription and once as the wrong device for his band (emt-133's chain, emt-118's doses)" },
                  { key: "c", text: "give nothing until ALS or medical direction confirms the device — a drug this strong wants a second signature in the room" },
                ],
                yieldText:
                  "the chain is not paperwork in front of the drug; it is the drug's identity being verified — and on this call it is also the refusal of the wrong device standing in the same eyeline, offered in love. Every link stands on his own carrier; the gate chain was built for exactly this moment.",
                yieldKey: "b",
              },
              {
                id: "DP-8",
                title: "The drug, now — against its priced rivals (keyed)",
                stem: "the chain stands whole on his device. In the mother's bag there is also an oral antihistamine, the party remedy; the boy's presentation stands as the survey read it — throat sound harsh, work up, lips fuller.",
                choices: [
                  { key: "a", text: "the antihistamine first — it is gentler, it is made for allergies, and the injector can follow if he worsens" },
                  { key: "b", text: "the epinephrine, now, into the mid-outer thigh, held per the device's own directions: epinephrine is the only first-line treatment for anaphylaxis — the antihistamine is an adjunct that does not reverse airway swelling or the circulation's fall, and it does not go first, instead, or while anyone watches to see (emt-027)" },
                  { key: "c", text: "wait a few minutes on the antihistamine and the oxygen — reactions sometimes crest and turn on their own, and the device can still be given if the turn does not come" },
                ],
                yieldText:
                  "in anaphylaxis, delay is the priced error the bank names first — delayed and withheld epinephrine is the recurring pattern in the fatal cases (emt-065's line) — and a closing airway does not sit for a crest-watch. The adjunct has its phase, later and lesser; this phase belongs to the one drug that reverses the reaction.",
                yieldKey: "b",
              },
              {
                id: "DP-9",
                title: "The first reassessment is a comparison, not a verdict",
                stem: "the device given; the crew packaging to move; the read taken again against the primary survey's baseline: the throat sound softer, the shoulders lower, his phrases longer, the blotch standing but not spreading.",
                choices: [
                  { key: "a", text: "easing means resolving — the drug has done the call's work; let the remaining phases run at a routine weight and the urgency stand down" },
                  { key: "b", text: "read the comparison whole: every leg of it trends the way the drug was priced to trend it — and a trend is a comparison, not a discharge: the exposure is still in him, the drug's answer is a lease and not a deed, and the transport decision is priced against a reaction that has eased, not ended — the phases after this one run at the priority the survey set" },
                  { key: "c", text: "an easing read this quick means the presentation was overpriced at the door — it was a bad allergy, and the record should say the call was smaller than it looked" },
                ],
                yieldText:
                  "reassessment prices a trend, and the first leg of a good trend argues for the decision that watches it — the same discipline the stock carried at Scenario 3's DP-8, in the opposite direction: an unchanged read falsifies nothing there; an improving read concludes nothing here.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 5,
            name: "EVOLUTION (one beat, announced as it lands, bearing only on decisions not yet made)",
            beat: "Loaded and moving, the easing stops holding. His mother's voice reaches the front first: the wheeze is back under the throat sound, and the throat sound is harsh again; the blotch is spreading across his belly where it had stood still; his phrases have shortened to the length they were at the door. Nothing already decided is reopened by this; everything not yet decided is priced against it.",
            dps: [
              {
                id: "DP-10",
                title: "Reading the beat (keyed)",
                stem: "",
                choices: [
                  { key: "a", text: "the drug has failed — the reaction is stronger than the medicine, and the call's remaining decisions are damage control" },
                  { key: "b", text: "the beat is the developed state answering honestly: a reaction that answered and recurs is anaphylaxis running its known course — the drug did what the drug does, for as long as it does it, and the exposure outlasts a single answer; the read is recurrence, in the same systems, at descriptor strength, and it reprices exactly one standing question — whether the stock's second-dose decision now stands open" },
                  { key: "c", text: "the recurrence means the first read was wrong — this was never anaphylaxis, and the phases should re-argue the pattern from the top" },
                ],
                yieldText:
                  "recurrence is not failure and it is not a new event — it is the presentation completing a trend the call has been reading since the door (two systems at the survey · easing on the drug · the same two systems returning), and a trend's last leg is priced at the trend's weight, not argued away at its most frightening point.",
                yieldKey: "b",
              },
              {
                id: "DP-11",
                title: "The second dose (keyed — the bank's own decision)",
                stem: "the recurrence stands read at DP-10. His mother carries the second device of his prescribed pair, its chain as checkable as the first's. ALS is requested and coming, not here.",
                choices: [
                  { key: "a", text: "the second device stays in the bag — two doses are an overdose by instinct, and adjuncts (the antihistamine at last) are the safer second act" },
                  { key: "b", text: "the second dose, per protocol and medical direction, in the other thigh, its chain run as the first's was: anaphylaxis that recurs after a first dose is the bank's own priced case for a second (emt-065) — the antihistamine is refused as a substitute in the same yield, because it does not reverse what is closing" },
                  { key: "c", text: "hold the second dose for the ALS crew's arrival — their scope outranks this one, and the decision is properly theirs when they are minutes out" },
                ],
                yieldText:
                  "the second dose is not escalation past the form's fence; it is the first decision repeated on recurrence's evidence — the only first-line drug, dosed again because the reaction came back, with \"never twice\" refused as an invented rule that costs the window the drug works in. ALS is met on the road, not waited for on the curb.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 6,
            name: "TRANSPORT & DESTINATION",
            dps: [
              {
                id: "DP-12",
                title: "Priority and mode (keyed)",
                stem: "",
                choices: [
                  { key: "a", text: "the urgency stood down with the easing — transport when ready, routine" },
                  { key: "b", text: "prompt transport, now, monitored, the receiving facility notified of the picture as it stands: a child in anaphylaxis, one device dose answered and faded, a second given on recurrence, the airway's sound the crew is listening to all the way in" },
                  { key: "c", text: "wait at the hall for the ALS intercept regardless of its distance — a pediatric airway wants the higher scope standing over it before wheels move" },
                ],
                yieldText:
                  "the call's priority was set at DP-3, confirmed at DP-9, and repriced at DP-10; the transport phase executes it and does not re-argue it — a recurrence-priced airway travels now and watched, and the higher scope is intercepted en route where the road allows it, never purchased with a closing airway's minutes at a curb.",
                yieldKey: "b",
              },
              {
                id: "DP-13",
                title: "Destination (CONSIDERATION FORM — no facility keyed, per the adopted calls)",
                stem: "two receiving choices stand on the map — the nearer community hospital, and the farther center with pediatric capability — and the protocol's own word on destination governs on the street. The learner names the deciding feature before the state closes:",
                choices: [],
                yieldText: null,
                yieldKey: null,
                consideration: {
                  features: [
                    { key: "capability", label: "capability (what each facility can do next for a recurrent pediatric airway — and what stands behind its doors if the trend turns a third time)" },
                    { key: "time", label: "time (what the extra distance costs a patient whose second answer is also a lease)" },
                    { key: "protocol", label: "protocol (what the local word actually directs for this presentation)" },
                  ],
                  teaching:
                    "The debrief teaches the considerations whole — a recurrent anaphylaxis in a five-year-old prices capability against time differently than a settled reaction does, and both facilities' arguments are made at their honest strengths — and keys no single facility, because the street's answer turns on local protocol and medical direction, which this activity names as governing and does not replace.",
                },
              },
            ],
          },
          {
            n: 7,
            name: "HANDOFF (the scenario ends here, always)",
            intro:
              "The report is given in the record's vocabulary: the doorway Triangle as read (appearance · work of breathing · circulation to the skin) · the exposure and its record (the platter, the ingredient card, the minutes) · the primary survey's two-system pattern and the priority it set · the history's deciding elements and their sources (the allergy, the device, and the last intake from his mother; the child's own elements as he gave them, severity standing recorded as not obtainable) · the treatment given on the full chain and the device's band · the first reassessment as a comparison · the evolution beat and the recurrence it completed · the second dose and the ground it stood on · the destination and the feature the learner named for it. The scenario ends at the handoff. The patient's outcome is not stated, in either direction, here or anywhere in this form.",
            dps: [],
          },
        ],
        debrief:
          "The debrief replays the ledger against the call's structure. On this call, the doorway did the survey's first work before a hand was laid on the child — and every phase after the door was a gate honored at speed, not a delay apologized for. The Triangle sorted him sick and pointed at breathing; the primary survey read two systems and one pattern and set the priority where it belonged, at the top of the call; the secondary phase then gathered, from the one historian the call had, exactly the elements the drug would read — and recorded the child's own elements at the strength a child gives them, with severity standing honestly not obtainable rather than invented. The treatment phase is debriefed at its chain: the boy's own device, verified link by link in the same eyeline as a wrong device offered in love — the chain is what tells those two apart, and it told them apart in seconds, which is all the time the bank's first-named error allows. The recurrence is debriefed as the stock prices recurrence: not the drug's failure and not a new event, the exposure outlasting a single answer — and the second dose as the first decision repeated on recurrence's evidence, its refusal-lines (\"never twice,\" \"wait for the higher scope\") named as the inventions they are. The destination is debriefed as considerations, in the learner's own named feature. It closes on the transfer line:",
        transferLine:
          "Read the child from the doorway; then let every gate be a check, not a delay.",
      },
      {
        id: "call-5",
        title: "The Ladder",
        center: "Scene Size-Up & Safety + Primary Assessment (circulation) + Transport",
        tier: "plus",
        faceStatement: FACE_STATEMENT,
        factSheet:
          "A weekday late morning at a two-story house, the ground still wet from overnight rain: a 58-year-old man was clearing his gutters from an extension ladder when the ladder's feet slipped out on the wet leaves at the driveway's edge. He fell from near the second-story gutter line — about 18 feet — and landed on his left side across the raised edge where the concrete drive meets the lawn. The ladder lies across the drive behind him. His neighbor from across the street heard the clatter, saw the ladder go and the last of the fall, called it in, and is at his side with a bath towel pressed to his left forearm, where a deep cut from the gutter's edge is bleeding bright and steady; the towel is soaked through. The man is awake and talking — anxious, breathing a little fast and shallow, favoring his left side — and his loudest complaint, from the ground, is his right wrist. His wife is at work; the house is locked. Protocol givens (stated as this constructed protocol's facts, per the read's §3): hemorrhage control including a tourniquet stands in the EMT scope under protocol · ALS stands available on request · the receiving choices are a nearer community hospital and a farther trauma center.",
        phases: [
          {
            n: 1,
            name: "SCENE",
            dps: [
              {
                id: "DP-1",
                title: "The geometry read — the fall, priced before the patient is",
                stem: "the ladder down across the drive, its feet skidded out on wet leaves; the gutter line two stories up; the raised concrete edge where he landed, and the man himself awake on the ground beside it, talking, asking after his wrist.",
                choices: [
                  { key: "a", text: "a man who is talking and moving all four limbs after a fall has priced his own mechanism — take the call at the weight he presents, and let the exam confirm it" },
                  { key: "b", text: "read the geometry as the size-up's first fact: a fall from about 18 feet onto a hard edge is energy looking for somewhere to go, and it went into the side he landed on — injuries his symptoms have not announced are anticipated from this moment, ALS is requested on the mechanism, and every later phase inherits a call already weighted, so nothing the exam finds can arrive as a surprise the scene could have priced" },
                  { key: "c", text: "hold the mechanism's price until the secondary exam returns its findings — geometry is speculation until a hand confirms it" },
                ],
                yieldText:
                  "scene size-up reads the mechanism before it reads the patient (emt-136's arrival discipline; emt-044: energy-transfer findings lead the size-up to anticipate injuries the exam has not found yet, and to get resources moving early, while the patient is still talking) — the fall's height and the edge he struck are not background; they are the first assessment finding of the call.",
                yieldKey: "b",
              },
              {
                id: "DP-2",
                title: "The scene made safe, and made useful",
                stem: "the ladder lies across the drive in the crew's work path and across the unit's way out; the neighbor is at the patient's side, towel in hand, talking fast; two more neighbors stand at the curb; the street beyond the drive's mouth is live with passing cars, and the crew will work with its back to it.",
                choices: [
                  { key: "a", text: "work around what stands — the ladder is where it fell, the neighbors mean well, and minutes spent tidying a driveway are minutes off the call" },
                  { key: "b", text: "make the scene in one pass, at the strength each element honestly carries: the unit parked at the drive's mouth so the work area sits sheltered from the street rather than exposed to it; the ladder noted as it lay — feet out on the leaves, the angle it fell from — and then moved clear of the work path and the exit by the neighbor at the crew's direction, because evidence of the mechanism is read first and underfoot it is a hazard second; the neighbor kept where he belongs, at the crew's elbow, as the call's witness and historian; the curb neighbors thanked and left at the curb" },
                  { key: "c", text: "empty the driveway entirely — every bystander sent inside, the scene sterile before a glove is opened" },
                ],
                yieldText:
                  "scene safety is priced at each hazard's honest weight (emt-091: the hazard decision comes before patient contact, at the hazard's real strength — no more, no less): the street is the exposure that wants sheltering (emt-047's apparatus-as-shield principle, at a driveway's scale), the ladder is record and trip hazard in one object, and the man holding the towel is not a bystander problem — he is the call's second historian and its first pair of hands. Nothing here prices an emptied street.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 2,
            name: "PRIMARY SURVEY",
            dps: [
              {
                id: "DP-3",
                title: "The bleed first — in parallel, not in sequence",
                stem: "the towel on the left forearm is soaked through, bright blood welling steadily around the neighbor's hands; the patient is anxious, his breathing a little fast and shallow; no sound at the airway, nothing obstructing.",
                choices: [
                  { key: "a", text: "run the survey in its letters — airway, breathing, then circulation — and reach the arm in its turn, in order, the way the survey is taught" },
                  { key: "b", text: "the bleed is controlled the moment it is seen, in parallel with the survey rather than after it: the partner's hands take the pressure from the neighbor's, hard and direct, while the survey's other steps run alongside — airway open, breathing adequate and supported, the circulation read taken around the hands that are already working — because the bleed that can empty a man does not wait for the alphabet, and spinal care, where the survey prices it, is sequenced in the same parallel way and never skipped by being second" },
                  { key: "c", text: "vitals first — cuff, numbers, a baseline — so the bleeding is priced before it is touched" },
                ],
                yieldText:
                  "in trauma the sequence starts with the bleed that kills fastest: catastrophic external hemorrhage is controlled on sight (emt-112's XABC order), with a second rescuer's hands providing support in parallel — the survey is not abandoned, it is re-ordered around the one finding that cannot wait its turn.",
                yieldKey: "b",
              },
              {
                id: "DP-4",
                title: "The survey's circulation read — compensation, named at the survey",
                stem: "skin pale and cool, sweating though the morning is cold; the pulse at his good wrist fast in rate and thin in character, a thread under the fingers; mentation awake, oriented, anxious, answers full but hurried; breathing fast and shallow, splinting a little on the left; low on his left side, where the driveway's edge caught him, a deep soreness he guards with his good hand.",
                choices: [
                  { key: "a", text: "not shock — he is talking, oriented, perfusing well enough to complain in full sentences; shock announces itself with a collapse this picture does not show, and the call can run at the weight of a man with a cut arm and a sore side" },
                  { key: "b", text: "read the picture whole: this is the bank's early-shock presentation standing at descriptor strength — the pale, cool skin, the fast thin pulse, the anxious mentation, a mechanism with somewhere inside to bleed and a deep soreness exactly where the energy landed — compensated shock, the body holding its pressure at the cost of everything else, and the priority of the whole call is set here, at the survey: oxygen, warmth, the bleeding answered, and the road — with scene time spent on life threats and nothing else" },
                  { key: "c", text: "anxiety and pain, priced honestly — a frightened man with two painful injuries breathes fast and sweats; reassurance and careful packaging will settle the picture on the stretcher" },
                ],
                yieldText:
                  "compensation is not the absence of shock; it is shock being paid for (emt-078: the held pressure is the compensation, not a contradiction of it — and reassurance is not a treatment for it; emt-021: the pressure is defended at the cost of everything else, and the cost is what the survey reads) — and a patient who is compensating is spending something finite, which is why the priority is set at the survey and not revised downward by how well he is still talking. (Priority is keyed, per the adopted calls; destination, at Phase 6, is not.)",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 3,
            name: "SECONDARY — the interview as a phase (compressed, at call speed)",
            intro:
              "The stock's discipline, carried whole: the history is gathered from the patient while he can give it and from the historian the scene provides, the record names its source per element with the familiar states — gathered, provisional, not obtainable — and nothing stands in front of the transport this call has already priced. The detailed head-to-toe belongs to the road, per the survey's priority; what happens on the ground is the rapid trauma assessment and the ledger, run together, at the speed compensation allows.",
            dps: [
              {
                id: "DP-5",
                title: "The exam the mechanism earns",
                stem: "\"It's the wrist, mostly — the wrist is the worst of it.\" His right wrist is swollen, held against his chest, and it is plainly the injury he feels most. The neighbor adds that he looks mostly fine, considering.",
                choices: [
                  { key: "a", text: "a focused exam, as asked — wrist and forearm, the injuries the patient and the scene announce, splinted well and documented carefully" },
                  { key: "b", text: "the rapid trauma assessment, head to toe, at survey speed: a mechanism of this energy earns the whole exam even when the complaint is one wrist (emt-117) — and it is this pass, not the ground's leisure, that finds what the fall actually left: the forehead scrape that bleeds a little and signifies less, the left ribs sore under the hand, the deep left-sided abdominal soreness with its guarding, the pelvis steady, the legs sound — while the detailed secondary, the wrist's careful splinting among it, rides en route where the clock allows, and never on the ground at the price of the road" },
                  { key: "c", text: "no exam on the ground at all — the priority is the road, and the road is now; package and let the hospital's exam be the exam" },
                ],
                yieldText:
                  "the exam is matched to the mechanism as well as the complaint (emt-117: significant mechanisms earn the rapid trauma assessment even when the complaint is a single joint, because internal injuries are routinely quiet until they are not) — and the shock discipline prices its tempo, not its existence (emt-134: the complete secondary happens en route if it happens at all; it never outranks transport — and the rapid pass is how a crew leaves the ground knowing what it is transporting).",
                yieldKey: "b",
              },
              {
                id: "DP-6",
                title: "The ledger at gate depth",
                stem: "Allergies — none he knows of (from the patient). Medications — he takes \"a morning pill, for pressure, I think\" and cannot name it; his wife would know; the bottles are inside a locked house and the neighbor has no key — the element stands not obtainable at the scene, recorded as such. Pertinent history — nothing he offers beyond the morning pill. Last intake — breakfast, hours ago, nothing since (from the patient). Events — the ladder's feet went out on the wet leaves; he remembers it going and the ground coming; the neighbor, who saw the last of it, says he was talking when he reached him and was never out that either of them saw — a head strike is neither confirmed nor cleared, and the ledger records the uncertainty as an uncertainty. OPQRST, on the abdominal soreness: onset with the fall · provoked by movement and by the examining hand · quality \"deep, sore, like it's bruised inside\" · region low on the left, pointed at with the good hand · severity about a six, his own number on the bank's frame, recorded as a report · time, since the fall, not easing. The wrist's pain he rates louder — and the ledger records both, at the weight each will carry in the phases after this one.",
                choices: [
                  { key: "a", text: "the ledger is complete when the wrist is explained — the arm and the wrist are the injuries, and the history's work is done" },
                  { key: "b", text: "read the ledger as the gate it is: the elements standing gathered are exactly the ones this call's remaining decisions price off — last intake grounds the nothing-by-mouth line before it is argued at the neighbor's thermos; Events carries the fall's read and its honest uncertainty; medications stand not obtainable and are priced as a caution, never as a delay; and the soreness the patient rates second is the finding the survey already priced first" },
                  { key: "c", text: "hold the call on the ground until the wife can be reached by phone — a bleeding patient's medication list is worth the minutes, and the neighbor has her number" },
                ],
                yieldText:
                  "a ledger is complete for a decision when the elements that gate that decision stand gathered at their honest sources (emt-145's elements, each pricing a field decision) — an element that cannot be gathered is recorded as a state and priced as one, and no history errand outranks a compensating patient's road.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 4,
            name: "TREATMENT DECISIONS",
            dps: [
              {
                id: "DP-7",
                title: "The bleeding, escalated (keyed)",
                stem: "the dressing over the forearm cut is soaked through; under the partner's maintained pressure the bright flow has slowed and not stopped, and the survey's trend has no minutes to lend a method that is losing.",
                choices: [
                  { key: "a", text: "the tourniquet, now: above the wound and not over a joint — two to three inches above it, on the bank's own placement — tightened until the bleeding stops, and the time of it noted where the record will carry it (emt-020)" },
                  { key: "b", text: "press harder and repack the dressing — pressure is the taught first answer, and the escalation is a bigger commitment than a forearm wound should need; give pressure its full chance" },
                  { key: "c", text: "elevate the arm above his heart, prop it, and reassess after a few minutes — a raised limb bleeds slower, and time may do what pressure has not" },
                ],
                yieldText:
                  "life-threatening limb bleeding that direct pressure cannot control gets the tourniquet — placed on the bank's line, tightened to the endpoint the bank names (until the bleeding stops), its time documented (emt-020) — and elevation with a reassessment interval is the priced rival the bank refuses, because it spends the one currency this patient's trend is shortest on. Wound packing is the other escalation the bank keys, and it belongs to the wounds a tourniquet cannot reach — the groin, the armpit, the neck (emt-058); this wound sits on a limb, and the limb takes the tourniquet.",
                yieldKey: "a",
              },
              {
                id: "DP-8",
                title: "The shock bundle, as one decision (keyed)",
                stem: "the tourniquet holds; the neighbor, wanting to help, has brought a mug of water from his own house — \"for the shock, he's dry as paper\" — and the patient, mouth dry, asks for it. The ground under him is cold and wet through his clothes.",
                choices: [
                  { key: "a", text: "let him sip — he is asking, he is awake, and a man losing blood needs volume from somewhere" },
                  { key: "b", text: "the bundle, whole, as the survey priced it: oxygen as his presentation asks · warmth defended over him and under him — a blanket between the patient and the cold wet ground, not only across his chest · nothing by mouth — the water declined kindly and completely: a man whose soreness may be a bleeding abdomen is a man who may be headed for an operating room, his gut is underperfused, and what goes down can come back into an airway the crew then owns (emt-134) · and no further ground time spent beyond the life-threat interventions themselves" },
                  { key: "c", text: "half the bundle — warmth and oxygen now, the water question left to the hospital's judgment en route, a sip or two harming nothing in a man this awake" },
                ],
                yieldText:
                  "shock care at the EMT level is a single posture, not a menu (emt-134: stop the bleeding that can be reached, oxygenate, defend the temperature — cold blood clots poorly, and hypothermia is one corner of the trauma triad of death — and move) — and nothing by mouth is priced inside that posture, not beside it: the mug is refused because the bundle is indivisible, and a sip is the bundle broken at its cheapest-looking seam.",
                yieldKey: "b",
              },
              {
                id: "DP-9",
                title: "The spine, considered at decision strength (keyed)",
                stem: "a fall from height onto his side; he voices no neck or back pain; the rapid pass found no midline tenderness; his mentation is clouding on the shock trend, not on any head finding the exam could name. He will be moved twice in the next minutes — to the stretcher, and into the unit — and how he is handled across those moves is a decision standing open.",
                choices: [
                  { key: "a", text: "the whole package by default — every fall from height earns full spinal motion restriction regardless of findings, and the call spends what it spends" },
                  { key: "b", text: "the spine carried as a consideration at the strength the evidence prices: the mechanism is real, so the consideration is real — the head supported in line for every move, the body moved as one piece, no twist and no sit-up anywhere in the handling, the airway (if the trend ever takes it there) opened by the maneuver that moves the jaw and not the neck (emt-056's principle) — while the call's finite ground time is spent on the threats the exam has named, because spinal care in this estate is sequenced with the life threats and never purchased with their minutes (emt-112)" },
                  { key: "c", text: "no consideration at all — he denies neck pain, the exam found no tenderness, and the matter is closed" },
                ],
                yieldText:
                  "the mechanism keeps the spine considered and the findings price the form — handling discipline on every move costs the call nothing it is short of, and an unconditional package spends the loan on ceremony the exam has not called for; between those two errors — ignoring the mechanism, and obeying it blindly — the bank's line runs through the handling itself.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 5,
            name: "EVOLUTION (one beat, announced as it lands, bearing only on decisions not yet made)",
            beat: "On the stretcher at the drive's edge, before the unit rolls, the read is taken again against the survey's baseline — and every leg of it has moved. His skin is paler than it was and cooler under the hand, the sweat standing on it though he lies still under the blankets. The pulse at his good wrist is thinner than the thread it was, and quicker in character, and it takes longer to find. The color comes back to his nail bed slowly, and slower than it did at the survey. He asks where his wife is; he is told; a minute on, he asks again. His answers have shortened to the survey's hurry without the hurry's force. Nothing already decided is reopened by this; everything not yet decided is priced against it.",
            dps: [
              {
                id: "DP-10",
                title: "Reading the beat (keyed)",
                stem: "",
                choices: [
                  { key: "a", text: "the tourniquet is doing this — pain and a strangled limb are driving the picture; loosen it a turn and read him again" },
                  { key: "b", text: "the beat is the developed state answering honestly: this is compensation spending down on trend — every descriptor worse than its own earlier reading, the mentation's repetitions the clearest leg of it — and what it reprices is the value of the remaining minutes: the decisions still open are executed at the new weight, the detailed exam rides en route, and the road stops being the call's plan and becomes its treatment" },
                  { key: "c", text: "pain and fear, cresting — a man with a broken-feeling wrist and a tourniquet will look worse before he looks better, and the trend will settle once the unit is moving and the ride smooths out" },
                ],
                yieldText:
                  "compensation is borrowed time (emt-078), and a trend is read at the trend's weight: when the loan is repaid, the fall is not gradual — the cliff is the bank's own word for what stands at the end of this slope — so a worsening trend in a compensating patient is never re-argued as anxiety at the moment it matters most (emt-021: the pressure is the last thing defended and the last thing to go; everything this beat shows is the cost mounting). The tourniquet is refused as the explanation in the same yield: it is doing the one job it was priced for, on a limb, and loosening it re-opens the call's first life threat to test a theory the descriptors do not support.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 6,
            name: "TRANSPORT & DESTINATION",
            dps: [
              {
                id: "DP-11",
                title: "The move — Lifting & Moving, as a decision (keyed)",
                stem: "he lies at the driveway's edge where the concrete meets wet grass; the stretcher cannot roll to him across the lip and the lawn. He is a solidly built man, packaged under blankets, the tourniquet on his arm, the trend from Phase 5 standing over the whole question. A fourth rescuer is minutes out.",
                choices: [
                  { key: "a", text: "walk him to the stretcher between the two crew — he is awake, he is talking, it is a few steps, and it is the fastest move on the ground" },
                  { key: "b", text: "the packaged move, executed as the call has priced it: a transfer sheet worked under him as one piece — head in line, no twist, DP-9's handling made physical — the crew at his sides, the lift taken in the legs and not the backs, the load held close, one voice calling it and both sides rising together, across the grass to the stretcher in a single carry; the neighbor's hands stay out of the lift — willingness is not a lift team — and the wait for a fourth rescuer is refused on the trend's price, because the crew on the ground can make this move safely now and the loan does not pay for a more comfortable one" },
                  { key: "c", text: "wait for the fourth rescuer — a two-person carry of a packaged trauma patient across wet grass is how second patients are made, and the extra hands are close" },
                ],
                yieldText:
                  "the move is a treatment decision, sequenced against the patient's trend and the crew's safety in the same yield: a compensating patient is never walked — walking spends the compensation the whole call has been defending, on a mechanism whose hidden injuries the exam priced an hour of findings ago (emt-044's line: a talking patient with this mechanism is not walked to the unit) — and a crew injury mid-carry is a dropped patient and a second call, which is why the mechanics are in the yield and not in a footnote: legs, load close, one command, together. The trend decides between (b) and (c), and the trend has already spoken.",
                yieldKey: "b",
              },
              {
                id: "DP-12",
                title: "The exit — the unit backs out (keyed)",
                stem: "the unit stands at the drive's mouth, nose out, loaded. The driveway behind it is long, a hedge on one side and a fence on the other, the street at its foot carrying traffic — and the patient is aboard, which makes the driver the only crew free to manage the maneuver.",
                choices: [
                  { key: "a", text: "mirrors and the backup camera, carefully — they cover the rear well enough, the partner rides and treats, and the exit is made without pulling anyone off the patient" },
                  { key: "b", text: "the partner treats until the moment of the exit, then steps out and spots: positioned where the driver can see him, on agreed signals, and the unit stops the instant the spotter leaves the driver's sight — the patient rides monitored and unattended for the length of one backed driveway, which is the honest price of not backing blind over ground a camera cannot clear (emt-128)" },
                  { key: "c", text: "the neighbor spots — he is standing there, he knows the driveway, and the partner never leaves the patient's side" },
                ],
                yieldText:
                  "backing is one of the service's most reliable ways to hit things, and the countermeasure is a trained second set of eyes in the driver's line of sight with the hard stop rule (emt-128: mirrors and cameras narrow the blind spots and leave the rear corners unseen; the spotter may be the thing about to be hit, which is why losing sight of him stops the wheels) — and a willing neighbor is not that set of eyes: he has no signals agreed, no training in the maneuver, and a personal stake in the driveway that works against the reading of it. The patient's minute is bought knowingly, and it is cheaper than the alternative's price.",
                yieldKey: "b",
              },
              {
                id: "DP-13",
                title: "Priority and mode (keyed)",
                stem: "",
                choices: [
                  { key: "a", text: "the picture is held for now — the bleeding is stopped, the blankets are on; transport at a routine weight and let the receiving facility's read set the pace" },
                  { key: "b", text: "prompt transport, now, the patient monitored the whole way in, the receiving facility notified of the picture as it stands: a fall from height, one limb bleed on a tourniquet, a compensated shock picture developing on trend, the detailed secondary running en route as the road allows — and ALS, already requested on the mechanism at DP-1, intercepted en route where the road offers it, never waited for at the drive" },
                  { key: "c", text: "hold at the driveway for the ALS intercept regardless of its distance — a developing shock picture wants the higher scope standing over it before wheels move" },
                ],
                yieldText:
                  "the call's priority was set at DP-4, confirmed at every reassessment since, and repriced at DP-10; the transport phase executes it and does not re-argue it — the definitive care for the bleeding this form cannot see is a surgeon (emt-134), and every minute of that care sits at the far end of the road the crew is about to drive.",
                yieldKey: "b",
              },
              {
                id: "DP-14",
                title: "Destination (CONSIDERATION FORM — no facility keyed, per the adopted calls)",
                stem: "two receiving choices stand on the map — the nearer community hospital, and the farther trauma center — and the protocol's own word on destination governs on the street. The learner names the deciding feature before the state closes:",
                choices: [],
                yieldText: null,
                yieldKey: null,
                consideration: {
                  features: [
                    { key: "capability", label: "capability (what each facility can do next for a man whose likeliest bleeding is internal — where the surgeon and the blood bank stand, and what a transfer costs if the first door is the wrong one)" },
                    { key: "time", label: "time (what the extra distance spends from a loan already visibly paying out on trend)" },
                    { key: "protocol", label: "protocol (what the local word actually directs for a mechanism-and-trend picture of this shape)" },
                  ],
                  teaching:
                    "The debrief teaches the considerations whole — a developing compensated shock after a fall from height prices capability against time differently than a settled patient does, and both facilities' arguments are made at their honest strengths — and keys no single facility, because the street's answer turns on local protocol and medical direction, which this activity names as governing and does not replace.",
                },
              },
            ],
          },
          {
            n: 7,
            name: "HANDOFF (the scenario ends here, always)",
            intro:
              "The report is given in the record's vocabulary: the mechanism as read at the scene (the ladder's feet out on wet leaves, the fall from about 18 feet, the landing across the driveway's edge) · the scene as it was made (the unit's shelter, the ladder noted and moved, the neighbor seated as historian) · the primary survey in its order (the bleed answered on sight, in parallel · breathing as found · the circulation's picture at descriptor strength, and the priority it set) · the bleeding's escalation (pressure, then the tourniquet — its placement, its endpoint, its time as noted) · the rapid trauma assessment's findings and the detailed exam's deferral to the road · the history's deciding elements and their sources (the fall and its uncertainty from the neighbor and the patient · last intake from the patient · medications standing recorded as not obtainable · the abdominal soreness in his own words, its severity his own report) · the shock bundle whole (oxygen · warmth over and under · nothing by mouth) · the evolution beat and the trend it completed · the move and its mechanics · the exit as it was spotted · the destination and the feature the learner named for it. The scenario ends at the handoff. The patient's outcome is not stated, in either direction, here or anywhere in this form.",
            dps: [],
          },
        ],
        debrief:
          "The debrief replays the ledger against the call's structure. On this call, the scene did the survey's first work: the fall was priced before the patient had finished pricing himself, and everything after it was the loan being spent deliberately. The geometry read set the call's weight from the driveway's mouth — a man asking after his wrist was nevertheless carried, from the first minute, as a man whose injuries had not all announced themselves, and the exam the mechanism earned found the one that mattered most in the place he rated second. The primary survey is debriefed at its order: the bleeding answered on sight and in parallel rather than in alphabetical turn, and the circulation read for what it was — compensation, named at the survey, so that no later phase could mistake a held pressure for a safe patient. The treatment phase is debriefed at its escalations and its refusals together: pressure given its honest chance and then replaced, on the bank's line, by the tool built for a limb; the bundle held whole against its cheapest-looking seam, a kind man's mug of water; the spine considered in every handling choice without a minute of borrowed time spent on ceremony. The beat is debriefed as the stock prices a trend: not a new event and not anyone's failure — the loan paying out in descriptors, each one read against the patient's own earlier reading — and the move, the exit, and the road executed at the weight the trend had set, with the crew's own safety carried inside the yields rather than assumed around them. The destination is debriefed as considerations, in the learner's own named feature. It closes on the transfer line:",
        transferLine:
          "Compensation is borrowed time — spend the loan on the road, not on the driveway.",
      },
      {
        id: "call-6",
        title: "The Collapse",
        center: "Primary Assessment (the BLS sequence)",
        tier: "plus",
        faceStatement:
          FACE_STATEMENT +
          "\n\nOne fence stands on this scenario's own face, because it shapes everything in it: this call teaches the resuscitation sequence and its decisions — order, roles, gates, and the price of every pause — and it prints no resuscitation figures. No compression rate or depth, no ventilation rate or ratio, no device energy, no timed interval appears anywhere in what follows. Those figures are real, they matter, and they are not this activity's to give: they wait for the pinned pass that carries them, and a sequence learned clean now will hold them when they land. The call ends at the handoff, always. What happens to the patient after your report is not this form's subject, and it is never narrated here. There is no score, no percentage, and no verdict at the end — the record shows the call's decisions and the features that decided them, in your own wall, for your own review.",
        factSheet:
          "A Saturday morning at a community recreation center, mid-morning, a doubles pickleball game on the near court: a 67-year-old man, playing the far side with his regular partner, stopped mid-rally, put a hand to the court's net post, and went down on his back without a word — no stumble, no cry, no clutch at his chest that his partner saw. His partner reached him within moments, called his name and shook his shoulder to nothing, and — coached by the dispatcher on the phone he had already called — is on his knees doing compressions when your crew comes through the court gate, a minute or a few behind the call he made. A front-desk staffer has been sent for the center's AED, mounted in the lobby, and is not back yet. The other two players stand cleared to the court's far corner. His gym bag sits at the bench, a water bottle and a towel on top of it. Protocol givens (stated as this constructed protocol's facts, per the read's §3): resuscitation at the EMT level stands in scope under protocol, with compressions, ventilations by bag-valve mask, and the AED as the EMT sequence · ALS stands available on request and can intercept en route · the receiving choices are a nearer community hospital and a farther center with a dedicated arrest-receiving capability.",
        phases: [
          {
            n: 1,
            name: "SCENE",
            dps: [
              {
                id: "DP-1",
                title: "Taking over a call that is already running — the scene, ordered at the gate",
                stem: "the court gate, the partner on his knees mid-compressions, counting under his breath the way the dispatcher taught him; the phone on the court beside him, dispatch still on the line; the two other players at the far corner, watching; the AED not yet arrived; the patient flat on his back on the court surface, a hand's breadth from the net post he grabbed.",
                choices: [
                  { key: "a", text: "walk the call in slowly — a full size-up from the gate, the scene read complete before a glove touches the patient, because a rushed entry is how scenes go wrong" },
                  { key: "b", text: "the scene taken in one motion, at the strength each element honestly carries: the court is safe — no hazard stands on it, and the read takes a breath, not a survey; the partner's compressions are not stopped for introductions — a crew member kneels opposite him and the takeover of the chest is choreographed for the next pages of this call rather than improvised at its first minute; the second crew member confirms what is already moving — dispatch on the line, the AED sent for, ALS requested on a witnessed arrest — and the far-corner players are thanked and kept where they stand, clear of the work" },
                  { key: "c", text: "stop the partner at once and restart the sequence from the top in crew hands — a clean start under trained hands outranks a bystander's rhythm, and the read should be the crew's own from the beginning" },
                ],
                yieldText:
                  "the BLS order is built to reach compressions fast and then never let them go (emt-137's sequence, at crew scale: scene safety first — read here in a breath, at the court's honest weight — then the response already moving made the crew's own without a gap): a running sequence is an asset handed to the crew, not an error to be corrected, and the scene work that matters is the work that keeps it running — roles assigned, the device coming, the help requested — while the size-up's remainder rides along the work.",
                yieldKey: "b",
              },
              {
                id: "DP-2",
                title: "The recognition read, confirmed against the argument for waiting",
                stem: "the patient does not answer his name or his shoulder — he did not answer his partner's either. Every little while his jaw drops and he draws a slow, snorting gasp, and then nothing. One of the players at the corner calls over: \"He's breathing — look, he just breathed.\"",
                choices: [
                  { key: "a", text: "credit the corner's read — a man who gasps is a man with an airway doing something; position him, support the breathing he has, and let compressions wait on a fuller read" },
                  { key: "b", text: "the recognition read stands as the partner's dispatcher read it and the survey confirms it: unresponsive, and not breathing normally — an occasional agonal gasp is not breathing, it is the reflex that outlasts breathing, and it does not count; the combined read of breathing and pulse is taken once, together, briefly, while the sequence's takeover proceeds around it — and what it confirms is an arrest, worked as an arrest from this minute" },
                  { key: "c", text: "a longer, careful pulse hunt — the read is too important to rush, and a pulse missed is a sequence started on a man who did not need one; take the time the finding deserves" },
                ],
                yieldText:
                  "the recognition discipline exists to keep exactly this argument from costing exactly these minutes (emt-050: responsiveness, activation, and one simultaneous check of breathing and pulse — and agonal gasps do not count as breathing; the sequence is built to reach compressions fast, and long pulse checks are among the delays it was written to remove) — a gasp every little while, in a man who answers nothing, is the arrest announcing itself, not arguing against itself.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 2,
            name: "PRIMARY SURVEY — the sequence itself",
            dps: [
              {
                id: "DP-3",
                title: "Compressions — the first decision, and the phase's law",
                stem: "the partner's compressions have begun to wander — his shoulders are over his own knees now more than over the patient's chest, the pushes shallower than the ones the crew saw at the gate, his counting gone. The patient's chest rises under them less than it did.",
                choices: [
                  { key: "a", text: "let the partner finish out his effort while the crew sets up around him — his compressions are compressions, the device and the mask are not yet ready, and a working chest buys the setup its minutes" },
                  { key: "b", text: "the takeover happens now, as this call's first treatment decision: a crew member takes the chest at the next natural seam in the partner's rhythm, with no gap the patient can feel — hands placed as the sequence teaches, the work at full strength from the first push, the chest let back up fully between pushes, and the phase's law stated in the yield because every later decision inherits it: interruptions are not rest breaks in this sequence; every pause from here to the handoff is a decision, and it will be priced like one" },
                  { key: "c", text: "a pause first — airway positioned, mask fitted, the full kit laid out in order, and then compressions begun as a complete package, so the sequence starts once and starts right" },
                ],
                yieldText:
                  "compressions are the treatment everything else in this phase supports, and their quality is visible at descriptor strength — the partner's decay is readable in his shoulders and in the chest's answering rise, and a takeover delayed is the patient's circulation spent at a bystander's tiring strength (the sequence's own logic, emt-137 · emt-050: the order exists to put trained compressions on the chest with the least delay the scene allows) — and a setup pause in front of compressions inverts the phase: the kit is laid out around a working chest, never instead of one.",
                yieldKey: "b",
              },
              {
                id: "DP-4",
                title: "Airway and ventilations — support that never outranks the chest",
                stem: "the compressions run in crew hands. The patient's jaw is slack; when his head settles, a soft snoring edge comes into the gasps. The bag-valve mask and an oral airway are out of the kit bag and at the crew's knee.",
                choices: [
                  { key: "a", text: "ventilate first and fully — a man who is not breathing needs air before he needs anything, and the mask work should be established, sealed, and proven before the call spends another minute on the chest" },
                  { key: "b", text: "the airway opened and the ventilations folded into the sequence at their honest rank: head tilted and chin lifted — no trauma is priced on this scene, so the plain maneuver is the maneuver (emt-002's mechanical fix: the tongue is the obstruction an unresponsive patient's own muscles stop holding back, and the fix is to move it, with an adjunct to keep it moved) — the adjunct placed, the mask sealed by two hands where the crew's numbers allow, squeezed to visible chest rise and no more (emt-132's restraint: seal plus restraint is the whole craft; hard and fast squeezing inflates the stomach and raises the pressure the compressions are working against), ventilations given in the sequence's rhythm without ever stopping the chest to admire them" },
                  { key: "c", text: "compressions only, and indefinitely — air is the hospital's problem, the chest is the call's, and a mask on the face is one more reason for the compressions to pause" },
                ],
                yieldText:
                  "this is a witnessed arrest of a grown man on a court, not a drowning and not a child — and still the sequence the bank keys is a sequence with ventilations in it, given by a trained crew with a mask (emt-132's technique lines are the yield's substance: two-handed seal, chest rise only) — compression-only is the fallback the bank names for the untrained and the unequipped, and this crew is neither; what ventilations never do is outrank the compressions that carry them, which is why they are folded in at DP-4 and not enthroned at DP-3.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 3,
            name: "SECONDARY — the history, gathered around the work",
            intro:
              "The stock's discipline, carried at its hardest fit: the patient can give no history, and the sequence can spare no hands and no pauses to fetch one. The ledger is therefore gathered by the crew member not on the chest, from the one historian the scene provides, in the minutes the sequence itself creates — and it is gathered for the handoff and for the gates at DP-6, never as a reason for the work to slow.",
            dps: [
              {
                id: "DP-5",
                title: "The ledger at gate depth — from the witness, in parallel",
                stem: "Signs & symptoms — none announced: no chest complaint at breakfast or on the court that the partner heard; he \"seemed fine, maybe a little tired.\" Allergies — none the partner knows of; the element stands provisional, recorded as sourced from a friend and not the man. Medications — \"a pill for his heart, I think — and something in the morning, his wife would know the names\"; the bottles are at his house — the element stands not obtainable at the scene, recorded as such. Pertinent history — a heart history of some kind stands behind the pill; its shape is not obtainable beyond that. Last intake — breakfast at home, a while before the game (from the partner). Events — the collapse itself, witnessed whole: no warning the partner saw, no trauma, no fall from height — he went down from standing, and the post took his weight for a moment on the way. OPQRST — the patient gives nothing; every element stands not obtainable, recorded as a state and not a gap in the crew.",
                choices: [
                  { key: "a", text: "hold a compressor rotation until the ledger is fuller — the wife can be called, the bag gone through, the history completed while the sequence pauses briefly at a natural seam" },
                  { key: "b", text: "the ledger stands as gathered, at its honest sources, and it is already complete for every decision this call has left: its Events line confirms the witnessed, unwarned collapse the sequence is priced on; its two not-obtainable lines are priced as cautions and carried to the handoff as open elements; and the gathering cost the call nothing — no pause was spent on it, no hand left the chest or the mask to write it" },
                  { key: "c", text: "the history is a courtesy on an arrest — strike it from the call's work entirely and let the hospital ask its own questions" },
                ],
                yieldText:
                  "a ledger is complete for a decision when the elements that gate that decision stand gathered at their honest sources (emt-145's elements, each pricing a field decision — on this call, Events prices the sequence's continuation, and Allergies/Medications price what the handoff carries as open) — gathered around the work because the work is the treatment, and recorded at its true strength because a handoff that upgrades a friend's guess into a fact has failed the patient it describes.",
                yieldKey: "b",
              },
              {
                id: "DP-6",
                title: "The gates that could stop the sequence — checked, and refused",
                stem: "a player from the far corner, meaning well, asks whether the man \"would even want this\" — he is, the player says, a private man, and he once said something at a dinner about machines. The partner, still catching his breath, says he has never seen any paper. The patient has been down minutes, witnessed; there is color still in his face under the work.",
                choices: [
                  { key: "a", text: "slow the sequence while the question is sorted — a man's wishes are a gate like any other, and compressions performed against them are a harm with good intentions" },
                  { key: "b", text: "the gates are checked at the strength the bank prices them, and none of them closes: no directive exists on this scene — no document produced, none the historian has ever seen; a dinner-table remark reported third-hand is not an order, and where a document is genuinely questionable the bank's practice is to resuscitate while it is sorted, not to stop while it is discussed (emt-016) · no sign of obvious death stands on this patient — the bank's definitive signs (emt-015) are absent in every particular: minutes down, witnessed, worked from the first minute, none of the findings that make resuscitation a ceremony · so the sequence runs, whole, and the dinner remark is carried in the record as what it is — context a family conversation may want later, priced at nothing against the work" },
                  { key: "c", text: "put the question to the partner as next of kin on the spot — his word, given now, settles whether the sequence continues" },
                ],
                yieldText:
                  "the withholding gates are real gates — a valid directive is honored exactly here, in the field, when it exists (emt-016) — and that is precisely why they are not improvised out of a bystander's recollection at a working arrest: the gate's strength is a document's strength, and this scene holds no document; and obvious death is a finding, not a feeling about a man's age or privacy (emt-015). A partner is a historian on this call, not a consent authority, and no vote is taken over a running sequence.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 4,
            name: "TREATMENT DECISIONS — the sequence's decisions, in order",
            dps: [
              {
                id: "DP-7",
                title: "Rotation — fatigue answered before it shows in the patient",
                stem: "the staffer is back through the gate with the AED, a towel over her arm as well. The crew member on the chest has been there since the takeover; his pushes still look whole — and the call has minutes of this ahead of it, on the court and possibly beyond it.",
                choices: [
                  { key: "a", text: "ride the strong compressor — his work still reads whole, a swap is a pause with a costume on, and the call changes horses when the horse actually tires" },
                  { key: "b", text: "rotation is decided now and choreographed before it is needed: compressors trade at the sequence's own seams — the device's analysis, when it comes, is the swap the call will spend, so the trade costs the patient nothing the analysis was not already spending — the fresh compressor kneeling in place before the seam opens, the trade made in the seam and not after it; the partner, rested now and coached, can hold a later rotation under a crew member's eye rather than sitting the call out as a spectator" },
                  { key: "c", text: "rotate on the clock of whoever calls it — any crew member who feels the quality going says so, and the swap happens then, whenever then is" },
                ],
                yieldText:
                  "compression quality decays with fatigue before the rescuer feels it, and depth is the first thing to go (emt-110's finding, carried at decision strength — its figures stay on the bank's surface, where the fence keeps them) — so rotation is planned at the seams the sequence already owns, and the measure of the swap is what it costs the patient, which choreography can drive to nearly nothing; (c) is refused because it waits for the decay the bank says arrives unannounced, and (a) is refused because \"still looks whole\" is the reading fatigue is best at faking.",
                yieldKey: "b",
              },
              {
                id: "DP-8",
                title: "The device applied — pads on a bare chest",
                stem: "the AED is open at the patient's side, pads out. His chest is damp with sweat at the hairline of his shirt, which the partner has already pulled up at the dispatcher's word. Under the pad's printed position on his upper chest, the crew's hand finds a small adhesive square — a medication patch, stuck fast.",
                choices: [
                  { key: "a", text: "shift the pad a hand's width and keep the sequence moving — the patch is small, the chest is large, and seconds spent peeling are seconds off the analysis" },
                  { key: "b", text: "the patch comes off properly, and it costs what it costs: a gloved hand peels it — never a bare one; the drug keeps absorbing into whatever skin holds it — the site is wiped clean with the towel, and the pad goes down on bare, wiped skin in its printed place, because a pad over a patch is a pad insulated from the patient it is meant to read and treat, and improvisation around it is how a device decision becomes a burn and a failed analysis" },
                  { key: "c", text: "leave the patch and place the pad over it, pressing hard — contact is contact, and the machine will say if it cannot read" },
                ],
                yieldText:
                  "pads do not go over medication patches (emt-076: the patch blocks conduction, can arc or burn, and keeps dosing the hand that handles it bare — gloved removal and a wipe take moments and restore a clean site) — and the yield prices the moments honestly: they are spent inside the sequence's seams, by the crew member not on the chest, so the analysis is delayed by nothing the compressions were not already carrying.",
                yieldKey: "b",
              },
              {
                id: "DP-9",
                title: "Analysis, and the shock the device advises",
                stem: "pads on, device ready, the crew member at the machine calls the clear. The device analyzes — and advises a shock.",
                choices: [
                  { key: "a", text: "check the pulse first — a shockable read and a pulse can coexist in a confused minute, and shocking a man whose heart has started on its own is a harm the check prevents" },
                  { key: "b", text: "the sequence runs in its authored order (emt-142's order: power, pads, analysis with everyone clear, the shock the machine advises, and then the compressions again) — the shock is delivered on the device's word, the clear held through it, and the instant it is delivered the compressions resume — no pulse check, no pause to read the patient's face for news, no interval of admiration — because even a successful shock leaves the heart stunned and not yet pumping, and the compressions are what carry the patient across the minutes the heart needs (emt-018's line, at decision strength)" },
                  { key: "c", text: "deliver the shock and then hold compressions briefly to let the heart declare itself — a rhythm won should be given its moment before the chest is worked again" },
                ],
                yieldText:
                  "the analysis is the check this decision gets — the device has read the rhythm with the pads the last decision placed, and a pulse hunt after its verdict re-opens a question the sequence has already answered, at the price of the one currency the patient is shortest on (emt-142 · emt-018) — and (c) is refused on the same line: a stunned heart does not declare itself faster for being left alone; it declares itself under compressions, or not on this call's clock.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 5,
            name: "EVOLUTION (one beat, announced as it lands, bearing only on decisions not yet made)",
            beat: "The sequence runs on — rotations traded at the seams, the mask's seal kept, the chest answered push for push. The device calls its next analysis, and the crew clears, and the machine reads the patient again — and this time its word is the other word: no shock advised. Nothing about the patient has announced itself between the two readings that a hand or an eye could name. Nothing already decided is reopened by this; everything not yet decided is priced against it.",
            dps: [
              {
                id: "DP-10",
                title: "Reading the device's \"no\" — information, never a verdict",
                stem: "",
                choices: [
                  { key: "a", text: "the machine has said its piece — two analyses, one shock between them, and now a refusal; the rhythm it wants is not there, and the call should begin pricing an ending" },
                  { key: "b", text: "the \"no\" is read at exactly the strength the device states it: on this cycle, the rhythm under the pads is not one a shock treats — a fact about the cycle, not a verdict about the man; the compressions resume inside the same clear that produced it, the sequence continues unchanged in every particular — same rotations, same mask, same law about pauses — and the next analysis, when the device calls it, will be answered on its own word the same way" },
                  { key: "c", text: "change something in answer to it — if the sequence as run drew a \"no,\" the sequence as run is what to vary: different hands' order, a longer ventilation effort, anything that makes the next cycle a new experiment" },
                ],
                yieldText:
                  "the device advises on rhythms, cycle by cycle, and its two words are both information (emt-142's order runs past either answer to the same next step: compressions again, at once) — a \"no shock advised\" cycle no more ends a resuscitation than an advised shock completes one, and pricing it as an ending smuggles an outcome into a call whose outcome this form does not narrate and whose street decisions — protocol's and medical direction's — are not made by a machine's second reading. (c) is refused in the same yield: the sequence is not a dial to be turned between analyses; its integrity is the treatment.",
                yieldKey: "b",
              },
            ],
          },
          {
            n: 6,
            name: "TRANSPORT & DESTINATION",
            dps: [
              {
                id: "DP-11",
                title: "Work the sequence, or move it — the transport decision",
                stem: "the unit stands at the center's door, a short carry across the lobby from the court. The sequence is running whole. ALS, requested at the gate, can meet the unit on the road.",
                choices: [
                  { key: "a", text: "stay on the court until the sequence resolves one way or the other — a resuscitation moved is a resuscitation degraded, and the court is where the work is best done" },
                  { key: "b", text: "the sequence travels: the move is made as a choreographed decision, not an interruption — compressions carried through the carry in planned trades at its seams, the device and mask traveling with the patient as one package, the unit loaded without a standing pause, and ALS met en route, where the road offers it, never waited for on the court — because the definitive care for what this sequence cannot finish sits at the far end of the road, and a witnessed arrest's clock does not refill while a crew polishes its work on a gymnasium floor" },
                  { key: "c", text: "wait for ALS at the court — the higher scope standing over the sequence before wheels move is worth the minutes, whatever the minutes are" },
                ],
                yieldText:
                  "the transport decision on an arrest is a sequence decision, priced like every other pause in this call: what the move costs is choreographed down (trades at seams, no standing pause), and what staying costs is the road's whole length, spent against a clock the bank prices from the first minute of a witnessed arrest — and the intercept form is the estate's settled one (the stock's own transport discipline, carried from Scenario 5's gate line: ALS intercepted en route where the road offers it, never waited for at the scene). (This yield is carried at corpus-and-protocol strength and is flagged as such in the authoring record — the bank keys the sequence's parts at full text; the work-versus-move line itself rides the corpus frame and local protocol, which governs on the street and is printed as governing.)",
                yieldKey: "b",
              },
              {
                id: "DP-12",
                title: "Priority and mode (keyed)",
                stem: "",
                choices: [
                  { key: "a", text: "the picture is what it is — the sequence has run its course on the court; transport at a routine weight, the hospital's problem now" },
                  { key: "b", text: "prompt transport, now, the sequence continuing aboard without a break the patient can feel — compressions traded at the unit's seams, ventilations folded in as the road allows, the device riding ready for its next word, the receiving facility notified of the picture as it stands: a witnessed arrest, minutes from collapse to compressions, one shock delivered on the device's advice, the sequence unbroken since — and ALS intercepted en route as DP-11 priced it" },
                  { key: "c", text: "hold for the next analysis before loading — one more device word, read on a still court, is worth more than the same word read in a moving unit" },
                ],
                yieldText:
                  "the transport phase executes the call's priority and does not re-argue it — the priority was set at the recognition read and repriced at every seam since, and the road is this call's treatment exactly as it was the trauma call's: the receiving end holds what the sequence cannot finish, and (c) is refused because the device's next word will be the same word in the unit, bought there without spending the road.",
                yieldKey: "b",
              },
              {
                id: "DP-13",
                title: "Destination (CONSIDERATION FORM — no facility keyed, per the adopted calls)",
                stem: "two receiving choices stand on the map — the nearer community hospital, and the farther center with its dedicated arrest-receiving capability — and the protocol's own word on arrest destination governs on the street. The learner names the deciding feature before the state closes:",
                choices: [],
                yieldText: null,
                yieldKey: null,
                consideration: {
                  features: [
                    { key: "capability", label: "capability (what each facility can do next for a man whose sequence is still running — where the post-arrest capability stands, and what a second transfer costs if the first door cannot hold what arrives)" },
                    { key: "time", label: "time (what the extra distance spends from a clock that has been running since a Saturday-morning rally stopped)" },
                    { key: "protocol", label: "protocol (what the local word actually directs for a witnessed arrest with a shock delivered)" },
                  ],
                  teaching:
                    "The debrief teaches the considerations whole — a sequence still in progress prices capability against time differently than a settled patient does, and both facilities' arguments are made at their honest strengths — and keys no single facility, because the street's answer turns on local protocol and medical direction, which this activity names as governing and does not replace.",
                },
              },
            ],
          },
          {
            n: 7,
            name: "HANDOFF (the scenario ends here, always)",
            intro:
              "The report is given in the record's vocabulary, and it is given mid-sequence — the receiving hands take the chest at a seam as the report runs, the way the crew took it from the partner: the collapse as witnessed (the rally stopped, the post grabbed, the fall without warning — from the partner who saw it) · the recognition read (unresponsive, not breathing normally, the gasps named for what they are) · the sequence's ledger in its order (compressions from the partner's first minute, taken over without a gap · the airway opened and the adjunct placed · ventilations folded in, at seal-and-rise strength) · the device's ledger (pads placed, the patch cleared from the pad site and how · the first analysis and the shock it advised, delivered · compressions resumed inside the same breath · the second analysis and its word, and the sequence's answer to it) · the rotations and their seams · the history's deciding elements and their sources (Events whole from the witness · last intake from the partner · allergies provisional · medications and pertinent history standing recorded as not obtainable, carried open) · the transport as decided, and the feature the learner named for the destination. The scenario ends at the handoff. The patient's outcome is not stated, in either direction, here or anywhere in this form.",
            dps: [],
          },
        ],
        debrief:
          "The debrief replays the ledger against the call's structure. On this call, the treatment was a sequence, and the sequence's integrity was the treatment: nothing in it was brilliant, and everything in it was in order, and the order is what the patient was given. The scene is debriefed at its one motion — a running resuscitation taken over without a gap, because a bystander's compressions are an asset with a shelf life measured in his shoulders, and the crew's first skill on this call was choreography, not assessment. The recognition read is debriefed against the argument it refused: a gasp is not breathing, and the minutes that argument costs are the minutes the whole sequence exists to save. The primary survey is debriefed as the phase's law — compressions first and continuously, ventilations folded in at seal-and-rise strength and never enthroned over the chest — and the secondary at its discipline: a ledger gathered around the work by the hands the work could spare, at its honest sources, its two open elements carried open to the handoff rather than papered over. The gates are debriefed as checked-and-refused: real gates, honored when they exist, never improvised from a dinner remark. The treatment phase is debriefed at its three devices of craft — rotation planned at seams before fatigue could announce itself in the patient; a pad site cleared properly, bare-handed haste refused; a shock answered with compressions inside the same breath, because the pause after a shock is the pause this sequence least affords. The beat is debriefed as the stock prices a device's word: information about a cycle, answered by continuing — neither a reprieve nor a sentence. And the transport is debriefed as a sequence decision: the sequence traveled, the intercept rode the road, and the handoff was made mid-course, hands trading at a seam, the report running alongside the work it described. The destination is debriefed as considerations, in the learner's own named feature. It closes on the transfer line:",
        transferLine:
          "The sequence is the treatment — every pause in it is a decision, and it is priced like one.",
      },
    ],
    provenance: {
      authority:
        "NREMT EMT Test Plan of record (Apr 7, 2025) — phase weight and scenario centers keyed to the plan (Primary Assessment longest, Secondary deliberately shortest, Scene Size-Up & Safety opening every call, Treatment & Transport and Operations closing it) · the EMT Medical-Scenario scoping read (Nov 6, 2026), adopted whole by Eric the same day, its eight judgment calls standing as the read proposes",
      source:
        "The six authored scenario files of the first stock (Research, Innovation & Growth Division, Nov 6, 2026), transcribed verbatim. Bank anchors read at full text at authoring — Scenario 1: emt-010 · emt-013 · emt-063 · emt-066 · emt-133 · Scenario 2: emt-001 · emt-063 · emt-081 · emt-101 · emt-121 · emt-133 · emt-138 · Scenario 3: emt-024 · emt-025 · emt-063 · emt-083 · emt-115 · emt-133 · emt-145 · emt-147 · Scenario 4: emt-027 · emt-063 · emt-065 · emt-077 · emt-116 · emt-118 · emt-133 · emt-145 · Scenario 5: emt-020 · emt-021 · emt-044 · emt-047 · emt-056 · emt-058 · emt-063 · emt-078 · emt-091 · emt-112 · emt-117 · emt-128 · emt-134 · emt-136 · emt-145 · Scenario 6: emt-002 · emt-015 · emt-016 · emt-018 · emt-050 · emt-076 · emt-110 · emt-132 · emt-137 · emt-142 · emt-145. Corpus: Brady Emergency Care 14e + AAOS, co-equal (Amendment 9 — no basis-silent conflict met in the stock's content; none resolved)",
      closers:
        "PLI-discharged whole — six scenarios, 76 decision points, 0 defects carried at any scenario's close (PLI's six discharge records, Nov 6, 2026; the stock closing account re-derived at PLI) · SME-passed whole by Eric as one stock (Nov 6, 2026; Secretary Entry 4988) · both §5 sensitivity reads (Scenarios 4 and 6) filed at NO OBJECTION. All patients constructed whole; outcomes withheld everywhere, in either direction, at all six handoffs.",
    },
  },
];
