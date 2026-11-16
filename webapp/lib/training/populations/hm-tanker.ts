/**
 * Training Library — P-5 POPULATION: Leaking Tanker on the Interstate
 * (Spec Game 07 · Template C · scenario sc-hm-tanker).
 *
 * The scenario stands VERIFIED WHOLE in the Emergent Verification
 * Register (3 of 3 steps): S1 keyed at hazaw-027 (upwind/uphill
 * approach positioning) · S2 VERIFIED whole (decision keyed at
 * hazaware-016 + hazaw-024 — the ERG green Table for TIH distances;
 * premise keyed at hazaw-012 — chlorine = UN 1017, Guide 124,
 * highlighted, Table 1) · S3 keyed at hazaware-015 + hazaw-043
 * (isolate, deny entry, notify + request HazMat; the feedback matches
 * Awareness limits). Setting, prompts, options, and per-option
 * feedbacks below are the authored scenario text verbatim (Emergent
 * academy extract, backend-content.py). The whyItMatters lines are
 * faithful compressions of the register's keyed propositions, named
 * as compressions in the build record for PLI's limb (3) grade.
 *
 * Game 1 disposition (Eric's Nov 9, 2026 two-game ruling): this
 * population is HazMat Awareness content — Game 1's first half at
 * Awareness grain and its second half at Operations grain reference
 * the SAME population object (keyed once, two seats); the face act
 * carries the dual seat. The HazMat competency level (Awareness)
 * prints on the face, per the ruling.
 *
 * Form notes (named in the build record): the authored scenario
 * carries NO changing-condition trigger and NO scene art — conditions
 * stand empty rather than invented, and the known/unknown split
 * carries the observation teaching until scene art exists. Three of
 * Game 07's five scoring limbs are authored steps (hazard
 * identification · decision · communication); reassessment and the
 * final review are form limbs — the after-action report is the final
 * review. NO FIGURED DISTANCES appear anywhere (the academies' ERG
 * fence): S2 keys WHERE distances live, never a distance.
 */
import type { DecisionPopulation, FeedbackObject } from "../types";

const ERG = { label: "DOT Emergency Response Guidebook" };
const NFPA470 = { label: "NFPA 470 (2022)" };
const RETRY = "Fireground Decision Room — run the scenario again";

function fb(correctAnswer: string, explanation: string, whyItMatters: string, source: typeof ERG): FeedbackObject {
  return { correctAnswer, explanation, whyItMatters, source, retryPath: RETRY };
}

export const HM_TANKER_POPULATION: DecisionPopulation = {
  id: "sc-hm-tanker",
  title: "Leaking Tanker on the Interstate",
  template: "C",
  theme: "fireground-simulation",
  modes: ["decision"],
  difficulties: ["rookie"],
  scoring: { perCorrect: 20 },
  objectives: [
    "Recognize the hazard from placard and conditions.",
    "Position upwind and uphill.",
    "Use the ERG to find protective-action information.",
    "Act inside Awareness-level limits: isolate, deny entry, notify.",
  ],
  dispatch: "A tanker truck has overturned. A placard reads 1017 and a greenish-yellow cloud is drifting east. Wind is from the west.",
  objective: "Awareness level — recognize, isolate, notify; leave mitigation to trained technicians.",
  initialStateId: "arrival",
  states: [
    {
      id: "arrival",
      name: "Arrival",
      narrative: "A tanker truck has overturned on the interstate. A placard reads 1017. A greenish-yellow cloud is drifting east; the wind is from the west.",
      known: [
        "The tanker has overturned.",
        "The placard reads 1017.",
        "A greenish-yellow cloud is drifting east.",
        "The wind is from the west.",
      ],
      unknown: [
        "What the placard number identifies — the number alone asserts no identity yet.",
        "The leak's source and rate.",
        "Whether anyone has been exposed.",
      ],
    },
    {
      id: "identification",
      name: "Identification",
      narrative: "You are positioned upwind and uphill, reading the scene from a safe distance. The placard number identifies the load through the ERG: UN 1017 is chlorine, a toxic inhalation hazard.",
      known: [
        "You hold an upwind, uphill position.",
        "UN 1017 is chlorine — a toxic inhalation hazard (ERG Guide 124, highlighted: Table 1 applies).",
      ],
      unknown: [
        "How far the protective actions must extend — the ERG's green pages carry the distances.",
        "Whether the cloud has reached populated areas.",
      ],
    },
    {
      id: "isolation",
      name: "Isolation",
      narrative: "The material is identified and the protective-action distances are in hand. The incident is beyond Awareness-level mitigation.",
      known: [
        "The material is chlorine, a toxic inhalation hazard.",
        "Offensive actions — plugging the leak, spraying the leak — require Technician-level training and proper PPE.",
      ],
      unknown: [
        "When the HazMat team will arrive.",
        "How long the leak will continue.",
      ],
    },
  ],
  decisions: [
    {
      id: "s1-approach",
      stateId: "arrival",
      prompt: "How should you approach?",
      scoredAs: "hazard identification",
      options: [
        {
          id: "s1-west",
          label: "From the west — upwind and uphill",
          keyed: true,
          nextStateId: "identification",
          feedback: fb("From the west — upwind and uphill", "Correct. Wind from the west means approach from the west to stay upwind.", "Upwind, uphill approach positioning keeps the responder out of the vapor cloud — the cloud is drifting east, away from a western approach.", NFPA470),
        },
        {
          id: "s1-east",
          label: "From the east to get closer quickly",
          feedback: fb("From the west — upwind and uphill", "That puts you directly in the vapor cloud.", "The wind carries the cloud east; an eastern approach walks into the hazard the positioning exists to avoid.", NFPA470),
        },
        {
          id: "s1-close",
          label: "Drive right up to read the shipping papers",
          feedback: fb("From the west — upwind and uphill", "Use binoculars and the ERG at a safe distance.", "Identification happens at distance — the placard and the ERG give the material's identity without entering the cloud.", NFPA470),
        },
      ],
    },
    {
      id: "s2-distances",
      stateId: "identification",
      prompt: "UN 1017 is chlorine, a toxic inhalation hazard. Where do you look for evacuation distances?",
      scoredAs: "decision",
      options: [
        {
          id: "s2-green",
          label: "ERG green pages",
          keyed: true,
          nextStateId: "isolation",
          feedback: fb("ERG green pages", "Correct. Green pages list initial isolation and protective action distances for TIH materials.", "For a toxic inhalation hazard, the green pages are where initial isolation and protective action distances live — the scenario keys where the distances are found, and the ERG itself carries them.", ERG),
        },
        {
          id: "s2-blue",
          label: "ERG blue pages",
          feedback: fb("ERG green pages", "Blue pages index materials alphabetically.", "The blue pages find a material by name; distances for TIH materials live in the green pages.", ERG),
        },
        {
          id: "s2-diamond",
          label: "NFPA 704 diamond",
          feedback: fb("ERG green pages", "Fixed-facility markings don't give distances.", "The 704 diamond rates a fixed facility's hazards; it carries no isolation or protective action distances.", ERG),
        },
      ],
    },
    {
      id: "s3-action",
      stateId: "isolation",
      prompt: "As an Awareness-level responder, your next action is:",
      scoredAs: "communication",
      options: [
        {
          id: "s3-isolate",
          label: "Isolate, deny entry and request a HazMat team",
          keyed: true,
          feedback: fb("Isolate, deny entry and request a HazMat team", "Correct. Recognize, isolate, notify — leave mitigation to trained technicians.", "Awareness-level action protects life and the scene: isolate the area, deny entry, and notify — the request for a HazMat team is the communication that brings the right level to the problem.", NFPA470),
        },
        {
          id: "s3-plug",
          label: "Try to plug the leak",
          feedback: fb("Isolate, deny entry and request a HazMat team", "Offensive actions require Technician-level training and proper PPE.", "Plugging a leak is an offensive, Technician-level action — outside Awareness limits, however urgent it feels.", NFPA470),
        },
        {
          id: "s3-spray",
          label: "Spray water directly onto the leak",
          feedback: fb("Isolate, deny entry and request a HazMat team", "Water on chlorine can create corrosive acids and worsen the leak.", "Water on chlorine creates corrosive acids and can worsen the leak — the intuitive move makes the incident bigger.", NFPA470),
        },
      ],
    },
  ],
  conditions: [],
  recommendedLessons: {
    "NFPA 470 (2022)": "HazMat Awareness — approach, isolation, and Awareness limits",
    "DOT Emergency Response Guidebook": "HazMat Awareness — using the ERG: guides and the green Table",
  },
};
