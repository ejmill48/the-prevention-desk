/**
 * The Mayday Received Set (R-6) — Training Division, Officer
 * Development, Radio Communications (Plug-In Radio Rank-1B,
 * Oct 28, 2026).
 *
 * The tab form of the built MAYDAY family: MAYDAY Batch 1 built the
 * transmitter's side on the LAB-E chassis in the Training Lab; this
 * set is the receiving chair's side — new content on that proven
 * chassis (branching beats with banners · the structured composer ·
 * deterministic rubric scoring · the model transmission · the
 * structured debrief), authored into the tab as its home. The Lab's
 * MAYDAY runners stay counted at Crew Training and in the Lab; they
 * are not re-presented here, and nothing in this file enters the
 * Lab's data — hub-and-link: the received form's one source of
 * truth is the tab's.
 *
 * Authoring fences (OD map §8, binding): Desk-original incident
 * only · the functions as the standards name them (NFPA 1020's duty
 * areas · NFPA 1550's IMS/accountability/rapid-intervention
 * requirements · NIMS/ICS doctrine), cited as such · no program's
 * named set, template, or algorithm is reproduced · the member's
 * own department SOGs govern (printed on the face) · generic terms
 * under generic descriptions with their citations.
 *
 * Citations stand at standard + chapter level, per the R&I
 * Expansion Census §2.1 sourcing the map adopts for this set
 * (NFPA 1020 Ch. 9 ESD + NFPA 1550). No section-level pinpoint is
 * asserted for any step. Provenance tags follow the map's
 * discipline: [NIMS/ICS] standard national usage · [Craft]
 * professional practice from the command literature · [LOCAL] the
 * member's own department form, which governs.
 */
import type { LabBeat, LabRadioField } from "@/lib/lab-data";

export interface MaydayReceivedBeat extends LabBeat {
  /** The standard-of-record citation this step teaches against. */
  cite: string;
}

export interface MaydayReceivedScenario {
  id: string;
  title: string;
  brief: string;
  /** Index of the gateway beat ("Open the transmission builder"). */
  builderAt: number;
  beats: MaydayReceivedBeat[];
  fields: LabRadioField[];
  /** Per-field standard-of-record citations, keyed by field id. */
  fieldCites: Record<string, string>;
  model: string;
  debrief: string[];
  authority: string;
  source: string;
}

export const MAYDAY_RECEIVED: MaydayReceivedScenario = {
  id: "mayday-received-1",
  title: "The Mayday Received — Garden Apartments, Second Floor",
  brief:
    "You are Command at a working fire: second-floor apartment of a three-story garden-style building. Engine 21 is on the attack, Truck 7 has the primary search, Engine 34 is establishing the water supply. The next transmission on the channel is broken — and it is the one your whole incident now turns on. Work the receiving chair: get the report, hold it accurately, and run the rescue on it.",
  builderAt: 2,
  beats: [
    {
      prompt:
        "A broken transmission cuts through Engine 34's progress report: \"—MAYDAY— …21… can't find—\" and the rest is stepped on. Somebody inside is calling for help, and the channel is busy.",
      banner: "📻 CHANNEL: working-fire traffic — Engine 34 mid-report on water supply",
      cite: "NFPA 1550 (2024), incident management system requirements · NIMS/ICS communications discipline — priority traffic [NIMS/ICS]",
      choices: [
        {
          t: "Hold the traffic: \"All units hold traffic — unit calling, go again. This is Command.\"",
          out: "The channel goes quiet in one breath. Whatever comes next, it comes through clean — you bought the whole transmission for the price of one sentence.",
          good: true,
        },
        {
          t: "Let Engine 34 finish their report, then ask the broken station to repeat",
          out: "The progress report completes. The repeat, when it comes, is weaker — the caller's air and the fire both spent the interval, and part of the message is gone for good.",
          good: false,
        },
        {
          t: "Answer \"go ahead\" over the top of the progress report",
          out: "Two transmissions garble each other. Nobody — including you — holds anything usable, and the caller has spent air saying it.",
          good: false,
        },
      ],
    },
    {
      prompt:
        "On the clear channel the repeat comes through in pieces: \"MAYDAY… Engine 21 officer… my firefighter is separated… second floor… low-air alarm sounding…\" — then it fades under a PASS chirp. You hold most of the report: who is calling, the floor, the problem. You do not hold the exact location on the floor, or what they need.",
      banner: "📻 CHANNEL: clear — the repeat is partial; a PASS device is chirping under it",
      cite: "NFPA 1020 (2025) Ch. 9, Emergency Service Delivery — the receiving discipline: acknowledge, read back what you hold, ask for what is missing by name [NIMS/ICS]",
      choices: [
        {
          t: "Acknowledge, read back the elements you hold, and ask for the two missing by name — location on the floor, and needs",
          out: "The officer answers with exactly the two pieces you named — nothing re-sent, nothing wasted. You now hold the complete report, confirmed against the sender.",
          good: true,
        },
        {
          t: "Transmit \"Received\" and start moving companies on what you have",
          out: "Companies commit fast — toward a floor, not a location. The rescue's first minutes are spent re-asking inside the building what the radio could have settled.",
          good: false,
        },
        {
          t: "Ask for the entire transmission again, from the top",
          out: "The member spends scarce air re-sending what you already hold. The two pieces you actually needed arrive late — and thinner.",
          good: false,
        },
      ],
    },
    {
      prompt:
        "The completed transmission stands: \"MAYDAY, MAYDAY, MAYDAY — Engine 21 officer, for my nozzle firefighter: second floor, Apartment 214, off the B stair — separated, zero visibility, low-air alarm sounding, PASS activated. We need the RIT and a spare bottle.\" You hold the whole report. Now it goes out as one command transmission: the acknowledgment, the readback, the rescue, and the clock.",
      banner: "📻 CHANNEL: the complete report is in hand — companies are holding for Command",
      cite: "The element set as transmitted — LUNAR, as taught in the MAYDAY literature; the member's department format governs [LOCAL]",
      choices: [
        {
          t: "Open the transmission builder",
          out: "Builder opened — the command transmission is the next beat.",
          good: true,
        },
      ],
    },
    {
      prompt:
        "The rescue is moving under Division 2. Engine 34's officer keys up: their backup firefighter is geared and ready — \"want me to send him up solo to give the RIT a hand? No assignment, he'll just find them.\"",
      banner: "📻 CHANNEL: the offer is genuine, the intent is good — the form is the problem",
      cite: "NFPA 1550 (2024), personnel accountability — members operate under assignment · NIMS/ICS unity of command [NIMS/ICS]",
      choices: [
        {
          t: "\"Negative. Nobody enters unassigned. Hold your assignment — if I need a second rescue team, I will build one and name it.\"",
          out: "The firefighter stays accounted for, Engine 34 stays whole on its assignment, and the PAR you will run at the close still means something.",
          good: true,
        },
        {
          t: "\"Good initiative — send him up, tell him to find the RIT.\"",
          out: "An unassigned member is now inside, on no crew's count. If the incident turns again, the next mayday has no floor to stand on.",
          good: false,
        },
        {
          t: "Pull Engine 34 off the water supply and send the whole crew up",
          out: "The attack loses its water to gain unassigned hands. Two problems traded places; neither was solved.",
          good: false,
        },
      ],
    },
    {
      prompt:
        "Ten minutes from the mayday. Division 2 reports: \"We have voice contact — we're moving him to the B stair.\" The fire on the floor above is still growing, and companies are looking to Command for the incident's rhythm.",
      banner: "🕐 CLOCK: ten minutes elapsed since the mayday — RIT has voice contact",
      cite: "Elapsed-time discipline within NFPA 1550 (2024) incident management — time calls exist so command re-decides on a rhythm [Craft]",
      choices: [
        {
          t: "Call the benchmark to the whole fireground: elapsed time, the mayday's status, and the PAR results — then keep the floor-above fight under its division supervisor with a named objective",
          out: "Every company re-decides on the same picture at the same moment. The incident stays one incident — a rescue inside a fire, both under command.",
          good: true,
        },
        {
          t: "Stay off the air until the RIT reports again — don't clutter the channel",
          out: "Silence reads as drift. Companies fill it with their own pictures of the incident, and the pictures diverge.",
          good: false,
        },
        {
          t: "Terminate the mayday now — contact is made, the worst is over",
          out: "The mayday clears on hope instead of proof. The member is not out, the PAR is unrun, and the fireground relaxes one beat too early.",
          good: false,
        },
      ],
    },
    {
      prompt:
        "Division 2: \"Member is out — at the B stair, passing him to EMS. The RIT is clear of the floor.\" The rescue is complete. Close the mayday the way it opened: out loud, on the record, with the fireground proven whole.",
      banner: "📻 CHANNEL: the member is out — the mayday is ready to close",
      cite: "NFPA 1550 (2024), personnel accountability — the mayday clears on a completed PAR · incident closeout under ICS [NIMS/ICS]",
      choices: [
        {
          t: "Announce the mayday terminated, run a full-incident PAR, then release emergency traffic and restate the incident's organization before normal operations resume",
          out: "The close is a proof, not a feeling: every crew counted, the restriction lifted on the record, the incident's shape restated for the work still ahead.",
          good: true,
        },
        {
          t: "\"Copy — all units resume normal traffic.\"",
          out: "Traffic resumes over an unproven fireground. If a second member were unaccounted for, this is the moment it would surface — at the next mayday.",
          good: false,
        },
        {
          t: "Leave emergency traffic in place for the rest of the incident, just in case",
          out: "A restriction that outlives its purpose trains the fireground to ignore it — and the next real priority call competes with the habit.",
          good: false,
        },
      ],
    },
  ],
  fields: [
    {
      id: "format",
      element: "Readback order (mirror the sender — never scored)",
      label: "Readback format",
      options: ["LUNAR — the order it arrived in", "UCAN — the order it arrived in"],
      truth: 0,
    },
    {
      id: "ack",
      element: "Acknowledge the mayday and take the channel",
      label: "Acknowledge + hold the air",
      options: [
        "\"MAYDAY acknowledged, Engine 21. All units: emergency traffic only — hold routine traffic until Command clears it.\"",
        "\"Received, Engine 21 — we'll get somebody moving to you.\"",
        "\"Engine 21, say again your last, slower.\"",
      ],
      truth: 0,
    },
    {
      id: "capture",
      element: "Read back who, where, and what — as received",
      label: "The readback",
      options: [
        "\"Engine 21 firefighter: second floor, Apartment 214 off the B stair — separated, zero visibility, low-air alarm sounding, PASS activated.\"",
        "\"A firefighter is in trouble somewhere on the second floor.\"",
        "\"Engine 21's crew: third floor, requesting another line.\"",
      ],
      truth: 0,
    },
    {
      id: "commit",
      element: "Commit the rescue under a named owner",
      label: "Commit the rescue",
      options: [
        "\"Rescue Group: Truck 7's RIT to Apartment 214 by the B stair — Division 2 has the rescue. Engine 21 officer: account for the rest of your crew and report.\"",
        "\"All companies not assigned — get up to the second floor and help.\"",
        "\"Engine 34, drop the supply line and go find them.\"",
      ],
      truth: 0,
    },
    {
      id: "clock",
      element: "Start accountability and the clock",
      label: "Accountability + benchmarks",
      options: [
        "\"All companies: PAR now, by crew. Command is marking the mayday time — benchmarks every ten minutes until the mayday clears.\"",
        "\"We'll run a PAR once things settle down.\"",
        "\"Dispatch, note the time.\"",
      ],
      truth: 0,
    },
  ],
  fieldCites: {
    format:
      "The formats as taught in the MAYDAY literature — the sender's format governs the readback [LOCAL]",
    ack: "NFPA 1550 (2024), incident communications — emergency traffic · NIMS/ICS communications discipline [NIMS/ICS]",
    capture:
      "NFPA 1020 (2025) Ch. 9, Emergency Service Delivery — the readback is command's record of the report, element for element as received",
    commit:
      "NFPA 1550 (2024), rapid intervention provisions · NFPA 1020 (2025) Ch. 9 — organizing the incident under a named supervisor",
    clock:
      "NFPA 1550 (2024), personnel accountability system · elapsed-time benchmarks [Craft]",
  },
  model:
    "MAYDAY acknowledged, Engine 21. All units: emergency traffic only — hold routine traffic until Command clears it. Engine 21 firefighter: second floor, Apartment 214 off the B stair — separated, zero visibility, low-air alarm sounding, PASS activated. Rescue Group: Truck 7's RIT to Apartment 214 by the B stair — Division 2 has the rescue. Engine 21 officer: account for the rest of your crew and report. All companies: PAR now, by crew. Command is marking the mayday time — benchmarks every ten minutes until the mayday clears.",
  debrief: [
    "The first act was the channel: a mayday under routine traffic is a mayday half-heard. Clearing the air cost one sentence and bought the whole transmission.",
    "The readback is the rescue's map. Who, where, what happened, what they need — read back as received, so the sender corrects what command holds wrong. Companies committed on an unconfirmed location are a second rescue being scheduled.",
    "The rescue ran under a name: a group, a supervisor, a route — and the sender's officer accounting for the rest of the crew. Nobody entered unassigned, because accountability is what makes the closing PAR a proof instead of a hope.",
    "The clock ran out loud: a PAR at the mayday, benchmarks on the rhythm, and the mayday closed the way it opened — announced, with the fireground counted whole before normal traffic resumed.",
    "Transfer limit, printed plainly: a screen cannot sit in the command chair at 2 AM. It can only make the receiving structure automatic enough that your attention is spent on the incident, not on remembering the shape.",
  ],
  authority:
    "NFPA 1020 (2025) Ch. 9, Emergency Service Delivery · NFPA 1550 (2024), incident management / personnel accountability / rapid intervention · FEMA NIMS/ICS communications doctrine · the LUNAR/UCAN formats as taught in the MAYDAY literature.",
  source:
    "Desk-original incident, transmissions, and rubric, authored for this set (Oct 28, 2026). Citations stand at standard + chapter level per the R&I Expansion Census §2.1 sourcing; no section-level pinpoint is asserted for any step.",
};
