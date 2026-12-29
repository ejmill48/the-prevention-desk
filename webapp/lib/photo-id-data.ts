/**
 * HazMat Photo ID Deck (Idea Run #34, Oct 26, 2026) — placard ID,
 * container/marking ID, and ERG guide-number races, in two tier decks
 * (Awareness · Operations) inside the NFPA 470 (2022) structure.
 *
 * ACCURACY SURFACE — every datum in this file carries its source in the
 * card's `source` field. Sources are exactly two wells, both held in the
 * goal tree:
 *  (1) the DOT Emergency Response Guidebook 2024, the Desk's held copy
 *      (hidden_files/hazmat-intertwine-2026-10-21/sources/erg2024-eng-web.pdf)
 *      — placard→guide pairings read off the Table of Markings, Labels
 *      and Placards (pp. 8–9) and the p. 7 prose; UN/name→guide pairs
 *      read from the yellow (ID-number) and blue (name) indexes.
 *  (2) the HazMat accuracy packets (files/Accuracy Packet - HazMat
 *      Awareness/Operations, Oct 25, 2026), plus the passed ERG Lookup
 *      Drill dataset (lib/practicals-data.ts, PR-3, the founder's pass).
 *      Packet items are used at "verified-on-hand" pinpoint status, with
 *      two named exceptions — hazaw-006 and hazaw-020, whose draft
 *      pinpoint status was unrecorded; their content stands verified
 *      against the ERG 2024 primary itself in the Run #34 audit pass
 *      (Oct 26, 2026), and their cards' source fields say so.
 * Anything that could not be verified from those wells is excluded and
 * named in the build record — nothing here is filled from memory.
 *
 * RENDERS: placards and marks are deterministic SVG drawings generated
 * from the spec fields on each card (colors, text, class numeral,
 * symbol from a fixed set) — never photographs, never the ERG's own
 * artwork, never AI-drawn. Where a symbol cannot be drawn exactly (the
 * corrosion pictogram, the biohazard emblem), the card ships as a
 * text/spec card and says so in its note.
 */

export type PlacardSymbol =
  | "flame" | "cylinder" | "bomb" | "flame-circle" | "trefoil" | "skull" | "none";

export interface PlacardSpec {
  /** solid = one field color · split = two horizontal fields · stripes-red =
   *  red vertical stripes on white · stripes-black = black vertical stripes
   *  on the upper half of a white field */
  bg: "solid" | "split" | "stripes-red" | "stripes-black";
  top: string;
  bottom?: string;
  symbol: PlacardSymbol;
  symbolColor: string;
  lines: string[];
  numeral: string;
  /** Which horizontal field the text lines occupy on a split placard.
   *  Default ("lower") matches RADIOACTIVE / ORGANIC PEROXIDE; the
   *  DANGEROUS placard carries its word across the UPPER (red) half. */
  textHalf?: "upper" | "lower";
  /** Ink for the text lines when the field-derived ink is wrong —
   *  DANGEROUS prints white on its red half; FLAMMABLE SOLID's letters
   *  are red, like its stripes and its flame. */
  textInk?: string;
  /** Render-only: shrink the glyph (the numbered-placard form, where the
   *  ID number shares the field with the symbol). */
  glyphScale?: number;
}

export interface DiamondSpec { health: string; flamm: string; instab: string; special?: string }

export type MarkKind =
  | "orange-panel" | "hot" | "inhalation" | "un3373" | "marine" | "lithium" | "numbered-1005";

export type PhotoCard = {
  prompt: string;
  path: string;
  options: string[];
  key: number;
  note: string;
  source: string;
} & (
  | { type: "placard"; placard: PlacardSpec }
  | { type: "diamond"; diamond: DiamondSpec }
  | { type: "mark"; mark: MarkKind; markText?: string }
  | { type: "spec"; spec: string }
  | { type: "race" }
);

export interface PhotoRound { id: string; name: string; targetSec: number; intro: string; cards: PhotoCard[] }
export interface PhotoDeck {
  id: string; desk: string; tier: string; title: string; pairline: string;
  rule: string; basis: string;
  modes: { id: string; name: string; blurb: string }[];
  scoring: string; rounds: PhotoRound[];
  provenance: { authority: string; source: string };
  status: string; batch: string;
}

const MODES = [
  {
    id: "learn",
    name: "Learn",
    blurb: "Untimed. Each card is checked as you answer it; missed cards re-deal at the end of the round.",
  },
  {
    id: "drill",
    name: "Drill",
    blurb: "Timed per card — the round's target seconds. A card that runs out of time scores as a break. Missed cards re-deal at the end of the round.",
  },
  {
    id: "timed",
    name: "Timed",
    blurb: "The full round against the clock, first answers only. Unlocks after one clean Drill round.",
  },
];

const SCORING =
  "A card is clean when its answer is right on the first try. A round clears — as a practice standard, never as an evaluation — on two consecutive clean rounds. The deck reports pace and accuracy against your own last round; it never predicts an exam outcome.";

const PROVENANCE = {
  authority: "DOT Emergency Response Guidebook (ERG 2024); NFPA 470 (2022)",
  source:
    "Placard specs and placard→guide pairings read from the Desk's held ERG 2024 — Table of Markings, Labels and Placards (pp. 8–9) and its p. 7 prose; UN/name→guide pairs read from the same copy's yellow and blue indexes. Marking and container facts keyed to NFPA 470 §4.2.1 via IFSTA HMFR 6e Ch. 2, as verified-on-hand in the HazMat accuracy packets (Oct 25, 2026). Renders are deterministic drawings from those specs.",
};

export const PHOTO_ID_AWARENESS: PhotoDeck = {
  id: "photo-id-awareness",
  desk: "hazmat-awareness",
  tier: "member",
  title: "HazMat Photo ID Deck — Awareness",
  pairline:
    "Pairs with HMA 1 (recognition and identification) and the ERG Lookup Drill: the drill trains the book; this deck trains the read that comes before the book — the placard, the panel, the diamond.",
  rule: "Read the mark, name the hazard. On the real day the placard is the first fact you get — this deck makes the reading fast and first-try.",
  basis:
    "Built on the ERG's own Table of Markings, Labels and Placards and the NFPA 470 Awareness identification set: nine hazard classes, the 704 diamond, the orange panel, and the special marks. Every render is drawn from the verified spec on its card; no ERG artwork is reproduced.",
  modes: MODES,
  scoring: SCORING,
  provenance: PROVENANCE,
  status: "built",
  batch: "Run 34",
  rounds: [
    {
      id: "A",
      name: "Round A — Placards: name the class",
      targetSec: 30,
      intro:
        "The render is the placard — colors, symbol, text, and the class numeral in the corner, drawn from the ERG's table. Name the class (and division) it belongs to.",
      cards: [
        {
          type: "placard",
          placard: { bg: "solid", top: "#EE2A24", symbol: "flame", symbolColor: "#FFFFFF", lines: ["FLAMMABLE"], numeral: "3" },
          prompt: "Name this placard's class.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 3 — Flammable liquids",
            "Class 2, Division 2.1 — Flammable gases",
            "Class 4, Division 4.1 — Flammable solids",
            "Class 5, Division 5.1 — Oxidizers",
          ],
          key: 0,
          note: "Red field, flame, FLAMMABLE, and a 3 in the corner: Class 3. With no number or name available, the ERG's placard table sends this placard to Guide 127.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 8 (Guide 127 cluster) and p. 7 prose — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "solid", top: "#EE2A24", symbol: "flame", symbolColor: "#FFFFFF", lines: ["FLAMMABLE", "GAS"], numeral: "2" },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 3 — Flammable liquids",
            "Class 2, Division 2.1 — Flammable gases",
            "Class 2, Division 2.2 — Non-flammable gases",
            "Class 4, Division 4.1 — Flammable solids",
          ],
          key: 1,
          note: "Same red, same flame — but the text says GAS and the corner says 2: Division 2.1, flammable gases. The ERG table pairs this placard with Guide 116.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 8 (Guide 116 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "solid", top: "#009444", symbol: "cylinder", symbolColor: "#FFFFFF", lines: ["NON-FLAMMABLE", "GAS"], numeral: "2" },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 2, Division 2.1 — Flammable gases",
            "Class 2, Division 2.3 — Toxic gases",
            "Class 2, Division 2.2 — Non-flammable gases",
            "Class 9 — Miscellaneous",
          ],
          key: 2,
          note: "Green field and a gas-cylinder symbol: Division 2.2. The ERG table pairs this placard with Guide 120.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 8 (Guide 120 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "solid", top: "#F58220", symbol: "bomb", symbolColor: "#111111", lines: ["EXPLOSIVES", "1.4"], numeral: "1", glyphScale: 0.68 },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 1, Division 1.1 — Explosives",
            "Class 1, Division 1.3 — Explosives",
            "Class 1, Division 1.4 — Explosives",
            "Class 1, Division 1.6 — Explosives",
          ],
          key: 2,
          note: "Orange field, bursting-bomb symbol, and the division printed on the placard: 1.4. Divisions 1.4 and 1.6 ride Guide 114 in the ERG table; 1.1, 1.2, 1.3, and 1.5 ride Guide 112.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 8 (Guide 114 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "solid", top: "#FFD200", symbol: "flame-circle", symbolColor: "#111111", lines: ["OXIDIZER"], numeral: "5.1" },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 5, Division 5.1 — Oxidizers",
            "Class 5, Division 5.2 — Organic peroxides",
            "Class 2, Division 2.2 — Non-flammable gases",
            "Class 9 — Miscellaneous",
          ],
          key: 0,
          note: "Yellow field, a flame over a circle, OXIDIZER, and 5.1 in the corner: Division 5.1. The ERG table pairs this placard with Guide 143. (The same yellow and symbol on an OXYGEN placard are a Class 2 read — that trap deals in the Operations deck.)",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 9 (Guide 143 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "solid", top: "#FFFFFF", symbol: "skull", symbolColor: "#111111", lines: ["POISON GAS"], numeral: "2" },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 2, Division 2.2 — Non-flammable gases",
            "Class 2, Division 2.3 — Toxic gases",
            "Class 6, Division 6.1 — Toxic substances",
            "Class 6, Division 6.2 — Infectious substances",
          ],
          key: 1,
          note: "White field, skull and crossbones, POISON GAS, and a 2 in the corner: Division 2.3 — a gas, not a Class 6 liquid or solid. The ERG table pairs this placard (and the INHALATION HAZARD placard) with Guide 123.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 8 (Guide 123 cluster); class list, p. 6 — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "split", top: "#FFD200", bottom: "#FFFFFF", symbol: "trefoil", symbolColor: "#111111", lines: ["RADIOACTIVE"], numeral: "7" },
          prompt: "Name this placard's class.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 6, Division 6.1 — Toxic substances",
            "Class 7 — Radioactive materials",
            "Class 5, Division 5.1 — Oxidizers",
            "Class 9 — Miscellaneous",
          ],
          key: 1,
          note: "Yellow over white, the trefoil, RADIOACTIVE, and a 7: Class 7. The ERG table pairs this placard with Guide 163.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 9 (Guide 163 cluster) — held copy.",
        },
        {
          type: "spec",
          spec: "Placard (spec form — the corrosion pictogram is not drawn): diamond, upper half white, lower half black. Symbol: liquid dripping from two test tubes, eating into a metal surface and a bare hand. Class numeral 8 in the corner.",
          prompt: "Name this placard's class.",
          path: "Read the spec: colors, symbol, numeral",
          options: [
            "Class 6, Division 6.1 — Toxic substances",
            "Class 3 — Flammable liquids",
            "Class 8 — Corrosive substances",
            "Class 9 — Miscellaneous",
          ],
          key: 2,
          note: "White over black and the corrosion symbol: Class 8. Placard-only, the ERG table sends a CORROSIVE placard to Guide 153 — but a readable number beats the class (the Operations deck deals that card).",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 9 (Guide 153 cluster) and p. 7 prose — held copy.",
        },
      ],
    },
    {
      id: "B",
      name: "Round B — Markings, panels, and the 704 diamond",
      targetSec: 30,
      intro:
        "The fixed-facility diamond, the orange panel, and the special marks — each one is a fact the Awareness responder reports. Read what the mark actually says.",
      cards: [
        {
          type: "diamond",
          diamond: { health: "3", flamm: "2", instab: "0" },
          prompt: "On this NFPA 704 diamond, the blue quadrant reads 3. What is it rating?",
          path: "Read by position and color",
          options: ["Health hazard", "Flammability", "Instability (reactivity)", "Special hazards"],
          key: 0,
          note: "The 704 diamond is read by position and color: blue on the left is health, red on top is flammability, yellow on the right is instability, white on the bottom carries special hazards. Ratings run 0 to 4, with 4 the most severe — a blue 3 is a serious health hazard.",
          source: "Accuracy Packet — HazMat Awareness, hazaware-007 (verified-on-hand): NFPA 470 §4.2.1(7)(b), (8); IFSTA HMFR 6e Ch. 2, pp. 74–83.",
        },
        {
          type: "diamond",
          diamond: { health: "1", flamm: "1", instab: "0", special: "OX" },
          prompt: "The white quadrant of this diamond shows OX. What does it identify the material as?",
          path: "Read the special-hazard quadrant",
          options: ["An oxygen cylinder under pressure", "An oxidizer", "A simple asphyxiant gas", "A cryogenic liquid"],
          key: 1,
          note: "The white quadrant carries special-hazard symbols, not numbers: OX marks an oxidizer — a material that can intensify fire. Its neighbors in the same quadrant: SA (simple asphyxiant gas) and CRYO (cryogenic material).",
          source: "Accuracy Packet — HazMat Awareness, hazaware-008 (verified-on-hand): NFPA 470 §4.2.1(7)(b), (8); IFSTA HMFR 6e Ch. 2, pp. 74–83.",
        },
        {
          type: "diamond",
          diamond: { health: "0", flamm: "4", instab: "0" },
          prompt: "The red quadrant of this diamond reads 4. What does the 4 say?",
          path: "Read the scale, not just the position",
          options: [
            "The most severe flammability on the 0–4 scale",
            "A moderate flammability — the middle of the scale",
            "A minimal flammability — the material barely burns",
            "The material does not burn at all",
          ],
          key: 0,
          note: "Ratings run 0 to 4 and 4 is the most severe — in every quadrant. A red 4 is read before any approach decision is made.",
          source: "Accuracy Packet — HazMat Awareness, hazaware-007 (verified-on-hand): NFPA 470 §4.2.1(7)(b), (8); IFSTA HMFR 6e Ch. 2, pp. 74–83.",
        },
        {
          type: "mark",
          mark: "orange-panel",
          markText: "1203",
          prompt: "An orange panel beside the placard reads 1203. What does the number do?",
          path: "The panel is the key, not the answer",
          options: [
            "It is the material's identification number — the key to the ERG's yellow index",
            "It is the ERG guide number for the material",
            "It is the material's hazard class",
            "It is the material's packing group",
          ],
          key: 0,
          note: "The four-digit number on a placard or orange panel is an identification number (UN, worldwide; NA, North America only). A number goes to the yellow ID-number index first — the guide comes out of the index, never off the panel.",
          source: "Accuracy Packet — HazMat Awareness, hazaware-005 and hazaware-013 (verified-on-hand): NFPA 470 §4.2.1(7), §4.2.2, §4.2.3; IFSTA HMFR 6e Ch. 2, p. 67; Ch. 3, pp. 104–105.",
        },
        {
          type: "mark",
          mark: "hot",
          prompt: "A tank vehicle displays the marking HOT. What does it tell you?",
          path: "Special markings, read at sight",
          options: [
            "The material is being transported at an elevated temperature",
            "The material is a flammable liquid with a low flash point",
            "The material is contaminating the area around the vehicle",
            "The material is radioactive and thermally hot",
          ],
          key: 0,
          note: "HOT is the elevated-temperature mark. It is one of the special marks Awareness personnel recognize at sight — alongside the marine pollutant, inhalation hazard, fumigation, and lithium battery marks — because each one changes what gets reported.",
          source: "Accuracy Packet — HazMat Awareness, hazaware-006 (verified-on-hand): NFPA 470 §4.2.1(7); IFSTA HMFR 6e Ch. 2, pp. 66–73. Mark also pictured in ERG 2024, p. 8 (Guide 128 cluster).",
        },
        {
          type: "mark",
          mark: "inhalation",
          prompt: "A vehicle carries this marking. What does it tell you?",
          path: "Special markings, read at sight",
          options: [
            "The material is a toxic inhalation hazard — its ERG entry is highlighted, and Table 1 distances apply",
            "The driver is required to wear respiratory protection whenever the vehicle is in motion",
            "The load is a compressed gas of some kind, placarded by its hazard class number",
            "The material becomes dangerous only when it is inhaled by the crew in the vehicle cab",
          ],
          key: 0,
          note: "INHALATION HAZARD marks a toxic inhalation hazard. In the ERG's indexes those entries are highlighted, and a highlighted entry sends you to the green Table 1 pages for initial isolation and protective-action distances.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 8 (Guide 123 cluster) — held copy; highlighting rule per Accuracy Packet — HazMat Awareness, hazaw-006 (ERG 2024, blue index and Table 1) — packet pinpoint unrecorded on the draft; verified against the ERG 2024 primary in the Run #34 audit pass (Oct 26, 2026).",
        },
        {
          type: "spec",
          spec: "Container read, from distance: at a fixed facility you observe a large spherical vessel, and horizontal cylindrical tanks with rounded ends.",
          prompt: "As an identification clue, vessels of these pressurized, rounded shapes most often suggest the contents are:",
          path: "Shape is a clue: shape, pressure, capacity",
          options: [
            "Corrosive liquids at atmospheric pressure",
            "Dry bulk solids",
            "Gases stored under pressure",
            "Low-hazard combustible liquids",
          ],
          key: 2,
          note: "Rounded, pressurized vessels — spheres and cylinders with rounded ends — are built to hold pressure, which points to gases. Flat-ended, atmospheric shapes point the other way; the silhouette is one of the few identification tools that works from a long distance.",
          source: "Accuracy Packet — HazMat Awareness, hazaware-011 (verified-on-hand): NFPA 470 §4.2.1(6), §4.2.2; IFSTA HMFR 6e Ch. 2, pp. 39–48.",
        },
        {
          type: "spec",
          spec: "You are scanning a driver's shipping papers from a safe location, line by line.",
          prompt: "Which feature of the paper flags which entries are hazardous materials?",
          path: "Papers are an identification source",
          options: [
            "An entry in the HM column of the paper",
            "Entries printed in red ink",
            "Entries listed last, after all non-hazardous freight",
            "A highlighted yellow background on the hazmat lines",
          ],
          key: 0,
          note: "Hazardous-materials entries are flagged in the HM column — the quick visual scan that tells you which lines matter. From there, the basic description runs in a fixed order: proper shipping name, hazard class, UN/NA number, packing group.",
          source: "Accuracy Packet — HazMat Awareness, hazaware-010 and hazaware-009 (verified-on-hand): NFPA 470 §4.2.1(10)–(12); IFSTA HMFR 6e Ch. 2, pp. 84–89.",
        },
      ],
    },
    {
      id: "C",
      name: "Round C — ERG guide races",
      targetSec: 15,
      intro:
        "Number or name — land the guide. Fifteen seconds a card: the race is the lookup at scene speed. Bring your own ERG and check every miss in the book.",
      cards: [
        {
          type: "race",
          prompt: "UN1203 — Gasoline",
          path: "Yellow index — by ID number",
          options: ["Guide 115", "Guide 122", "Guide 125", "Guide 128"],
          key: 3,
          note: "Gasoline, UN1203 → Guide 128, read by number.",
          source: "ERG 2024, yellow index (held copy); cross-checked in the passed ERG Lookup Drill, Round A (PR-3).",
        },
        {
          type: "race",
          prompt: "UN1005 — Ammonia, anhydrous",
          path: "Yellow index — by ID number",
          options: ["Guide 115", "Guide 124", "Guide 125", "Guide 128"],
          key: 2,
          note: "Anhydrous ammonia, UN1005 → Guide 125 — and the entry is highlighted: a toxic inhalation hazard, so its Table 1 distances ride along.",
          source: "ERG 2024, yellow index (held copy); cross-checked in the passed ERG Lookup Drill, Round A (PR-3).",
        },
        {
          type: "race",
          prompt: "UN1075 — Liquefied petroleum gas",
          path: "Yellow index — by ID number",
          options: ["Guide 115", "Guide 122", "Guide 124", "Guide 127"],
          key: 0,
          note: "LPG, UN1075 → Guide 115, read by number.",
          source: "ERG 2024, yellow index (held copy); cross-checked in the passed ERG Lookup Drill, Round A (PR-3).",
        },
        {
          type: "race",
          prompt: "Shipping name: Chlorine",
          path: "Blue index — by name → UN1017",
          options: ["Guide 115", "Guide 122", "Guide 124", "Guide 128"],
          key: 2,
          note: "Chlorine, UN1017 → Guide 124 — highlighted in the index: a toxic inhalation hazard, Table 1 distances included.",
          source: "ERG 2024, blue index (held copy); cross-checked in the passed ERG Lookup Drill, Round A (PR-3).",
        },
        {
          type: "race",
          prompt: "UN1202 — Diesel fuel",
          path: "Yellow index — by ID number",
          options: ["Guide 122", "Guide 124", "Guide 128", "Guide 153"],
          key: 2,
          note: "Diesel fuel (gas oil), UN1202 → Guide 128, read by number.",
          source: "ERG 2024, yellow index (held copy); cross-checked in the passed ERG Lookup Drill, Round A (PR-3).",
        },
        {
          type: "race",
          prompt: "UN1072 — Oxygen, compressed",
          path: "Yellow index — by ID number",
          options: ["Guide 115", "Guide 122", "Guide 125", "Guide 128"],
          key: 1,
          note: "Oxygen, compressed, UN1072 → Guide 122, read by number.",
          source: "ERG 2024, yellow index (held copy); cross-checked in the passed ERG Lookup Drill, Round A (PR-3).",
        },
        {
          type: "race",
          prompt: "UN1170 — Ethanol",
          path: "Yellow index — by ID number",
          options: ["Guide 124", "Guide 127", "Guide 128", "Guide 131"],
          key: 1,
          note: "Ethanol, UN1170 → Guide 127, read by number. (Guide 127 is also the placard-only answer for a Class 3 placard — two routes can land on the same guide.)",
          source: "ERG 2024, yellow index (held copy).",
        },
        {
          type: "race",
          prompt: "UN1978 — Propane",
          path: "Yellow index — by ID number",
          options: ["Guide 115", "Guide 120", "Guide 125", "Guide 131"],
          key: 0,
          note: "Propane, UN1978 → Guide 115 — the flammable-gas guide, same as LPG (UN1075).",
          source: "ERG 2024, yellow index (held copy).",
        },
      ],
    },
  ],
};

export const PHOTO_ID_OPERATIONS: PhotoDeck = {
  id: "photo-id-operations",
  desk: "hazmat-operations",
  tier: "member",
  title: "HazMat Photo ID Deck — Operations",
  pairline:
    "Pairs with the Operations hazard-identification JPR (NFPA 470 §7.2): container shape and markings, labels and placards, and monitoring information gathered from a safe distance — the identification the tactic choice is built on.",
  rule: "Read the mark, name the hazard — then read the number, because the number beats the class. This deck trains the full table, the route conflicts, and the race.",
  basis:
    "Built on the ERG's complete Table of Markings, Labels and Placards (pp. 8–9) and the NFPA 470 identification set. Every render is drawn from the verified spec on its card; cards whose symbol cannot be drawn exactly deal as text/spec cards and say so.",
  modes: MODES,
  scoring: SCORING,
  provenance: PROVENANCE,
  status: "built",
  batch: "Run 34",
  rounds: [
    {
      id: "A",
      name: "Round A — Placards: the full table",
      targetSec: 30,
      intro:
        "The divisions and the traps: the rest of the ERG's placard table, including the yellow placard that is not an oxidizer and the mixed-load placard that sends you to a route, not a class.",
      cards: [
        {
          type: "placard",
          placard: { bg: "solid", top: "#F58220", symbol: "bomb", symbolColor: "#111111", lines: ["EXPLOSIVES", "1.1"], numeral: "1", glyphScale: 0.68 },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 1, Division 1.1 — Explosives",
            "Class 1, Division 1.4 — Explosives",
            "Class 1, Division 1.3 — Explosives",
            "Class 1, Division 1.6 — Explosives",
          ],
          key: 0,
          note: "The division is printed on the placard — read it, don't infer it. In the ERG table, divisions 1.1, 1.2, 1.3, and 1.5 (including 1.5 blasting agents) ride Guide 112; 1.4 and 1.6 ride Guide 114.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 8 (Guide 112 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "stripes-red", top: "#FFFFFF", symbol: "flame", symbolColor: "#EE2A24", lines: ["FLAMMABLE", "SOLID"], numeral: "4", textInk: "#EE2A24" },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 4, Division 4.1 — Flammable solids",
            "Class 4, Division 4.2 — Spontaneously combustible",
            "Class 4, Division 4.3 — Dangerous when wet",
            "Class 3 — Flammable liquids",
          ],
          key: 0,
          note: "White field, red vertical stripes, red flame: Division 4.1. The ERG table pairs this placard with Guide 134.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 9 (Guide 134 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "split", top: "#FFFFFF", bottom: "#EE2A24", symbol: "flame", symbolColor: "#EE2A24", lines: ["SPONTANEOUSLY", "COMBUSTIBLE"], numeral: "4" },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 4, Division 4.1 — Flammable solids",
            "Class 4, Division 4.2 — Spontaneously combustible",
            "Class 4, Division 4.3 — Dangerous when wet",
            "Class 5, Division 5.2 — Organic peroxides",
          ],
          key: 1,
          note: "White over red with a red flame: Division 4.2. The ERG table pairs this placard with Guide 136.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 9 (Guide 136 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "solid", top: "#0066B3", symbol: "flame", symbolColor: "#FFFFFF", lines: ["DANGEROUS", "WHEN WET"], numeral: "4" },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 4, Division 4.1 — Flammable solids",
            "Class 4, Division 4.2 — Spontaneously combustible",
            "Class 4, Division 4.3 — Dangerous when wet",
            "Class 8 — Corrosive substances",
          ],
          key: 2,
          note: "Blue field, white flame: Division 4.3 — substances which, in contact with water, emit flammable gases. The ERG table pairs this placard with Guide 139.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 9 (Guide 139 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "split", top: "#EE2A24", bottom: "#FFD200", symbol: "flame", symbolColor: "#111111", lines: ["ORGANIC", "PEROXIDE"], numeral: "5.2" },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 5, Division 5.1 — Oxidizers",
            "Class 5, Division 5.2 — Organic peroxides",
            "Class 4, Division 4.2 — Spontaneously combustible",
            "Class 6, Division 6.1 — Toxic substances",
          ],
          key: 1,
          note: "Red over yellow with the flame: Division 5.2. The ERG table pairs this placard with Guide 148.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 9 (Guide 148 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "solid", top: "#FFD200", symbol: "flame-circle", symbolColor: "#111111", lines: ["OXYGEN"], numeral: "2" },
          prompt: "Name this placard's class and division.",
          path: "Read the field: color, symbol, text, numeral — all four",
          options: [
            "Class 5, Division 5.1 — Oxidizers",
            "Class 2, Division 2.2 — Oxygen",
            "Class 2, Division 2.1 — Flammable gases",
            "Class 9 — Miscellaneous",
          ],
          key: 1,
          note: "The table's standing trap: yellow field and the flame-over-circle say oxidizer — but the text says OXYGEN and the corner says 2. Oxygen is placarded in Class 2, and the ERG table pairs this placard with Guide 122. Read all four fields before you name the class.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 8 (Guide 122 cluster) — held copy.",
        },
        {
          type: "spec",
          spec: "Placard (spec form — the biohazard emblem is not drawn): diamond, white. Symbol: the black biological-hazard emblem. Text: INFECTIOUS SUBSTANCE. Class numeral 6 in the corner.",
          prompt: "Name this placard's class and division.",
          path: "Read the spec: colors, symbol, text, numeral",
          options: [
            "Class 6, Division 6.1 — Toxic substances",
            "Class 6, Division 6.2 — Infectious substances",
            "Class 2, Division 2.3 — Toxic gases",
            "Class 9 — Miscellaneous",
          ],
          key: 1,
          note: "White field, biohazard emblem, INFECTIOUS SUBSTANCE: Division 6.2. The ERG table pairs this placard with Guide 158 — the same guide the UN3373 mark rides with, in Round B.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 9 (Guide 158 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "stripes-black", top: "#FFFFFF", symbol: "none", symbolColor: "#111111", lines: ["MISCELLANEOUS"], numeral: "9" },
          prompt: "Name this placard's class.",
          path: "Read the field: color, symbol, text, numeral",
          options: [
            "Class 9 — Miscellaneous",
            "Class 6, Division 6.1 — Toxic substances",
            "Class 7 — Radioactive materials",
            "Class 5, Division 5.2 — Organic peroxides",
          ],
          key: 0,
          note: "Black vertical stripes on the upper half of a white field, and a 9: Class 9 — the class for materials that fit no other class. The ERG table pairs this placard with Guide 171.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 9 (Guide 171 cluster) — held copy.",
        },
        {
          type: "placard",
          placard: { bg: "split", top: "#EE2A24", bottom: "#FFFFFF", symbol: "none", symbolColor: "#111111", lines: ["DANGEROUS"], numeral: "", textHalf: "upper", textInk: "#FFFFFF" },
          prompt: "A mixed load wears this placard. The ERG's placard table sends you first to:",
          path: "The placard route: use this table only when the ID number or name is not available",
          options: ["Guide 111", "Guide 127", "Guide 153", "Guide 163"],
          key: 0,
          note: "Guide 111. The ERG's own words: use Guide 111 when the DANGEROUS placard is displayed, or when the nature of the material is not known — and when a specific number or name becomes available, the more specific guide replaces it.",
          source: "ERG 2024, p. 7 prose and Table of Markings, Labels and Placards, p. 8 (Guide 111 cluster) — held copy.",
        },
      ],
    },
    {
      id: "B",
      name: "Round B — Containers, marks, and route conflicts",
      targetSec: 30,
      intro:
        "The number beats the class, marks ride beside placards, and containers talk. Each card is a read an Operations responder actually reports.",
      cards: [
        {
          type: "mark",
          mark: "numbered-1005",
          prompt: "This numbered placard is on a nurse tank. Read the number — the ERG sends you to:",
          path: "Number beats class color: yellow index by 1005",
          options: ["Guide 115", "Guide 122", "Guide 125", "Guide 128"],
          key: 2,
          note: "The placard itself carries the number: 1005 is anhydrous ammonia → Guide 125. The ERG's table prints this exact numbered placard in the 125 cluster — a white placard with a cylinder symbol and the number does the identifying, not the color.",
          source: "ERG 2024, Table of Markings, Labels and Placards, p. 8 (Guide 125 cluster) and yellow index — held copy.",
        },
        {
          type: "spec",
          spec: "A tote wears a CORROSIVE placard (white over black, corrosion symbol, numeral 8) — and its orange panel is readable: 1760.",
          prompt: "Which guide governs?",
          path: "Decide the route before the guide: number, or placard only?",
          options: ["Guide 153", "Guide 154", "Guide 127", "Guide 111"],
          key: 1,
          note: "UN1760 (corrosive liquid, n.o.s.) → Guide 154, read by number. Guide 153 is the placard-only answer for a CORROSIVE placard — a readable number always beats the class.",
          source: "ERG Lookup Drill, Round B (passed, PR-3) and Accuracy Packet — HazMat Awareness, hazaw-020: ERG 2024, p. 7 and yellow index; UN1760 → Guide 154 — packet pinpoint unrecorded on the draft; verified against the ERG 2024 primary in the Run #34 audit pass (Oct 26, 2026).",
        },
        {
          type: "mark",
          mark: "un3373",
          prompt: "A package wears this mark. What does it identify?",
          path: "Marks ride beside placards — package marks",
          options: [
            "Biological substance, Category B",
            "An infectious substance in Category A",
            "A radioactive material, excepted package",
            "A marine pollutant",
          ],
          key: 0,
          note: "UN3373 is Biological substance, Category B — the mark is the number in a white diamond. Category A infectious substances take the full INFECTIOUS SUBSTANCE placard instead (Round A). In the ERG's yellow index, 3373 lands on Guide 158.",
          source: "ERG 2024, yellow index (UN3373 → Guide 158) and Table of Markings, Labels and Placards, p. 9 (UN3373 mark, Guide 158 cluster) — held copy.",
        },
        {
          type: "mark",
          mark: "marine",
          prompt: "A container wears this mark beside its placard. What does the mark say?",
          path: "Special markings, read at sight",
          options: [
            "The material is a marine pollutant",
            "The container is approved for water transport only",
            "The material is an environmentally hazardous substance in Class 9",
            "The container holds fish or seafood products",
          ],
          key: 0,
          note: "The dead-tree-and-fish mark is the marine pollutant mark — one of the special marks recognized at sight. (It often rides with a Class 9 material, but the mark itself says one thing: marine pollutant.)",
          source: "Accuracy Packet — HazMat Awareness, hazaware-006 (verified-on-hand): NFPA 470 §4.2.1(7); IFSTA HMFR 6e Ch. 2, pp. 66–73. Mark pictured in ERG 2024, p. 9 (Guide 171 cluster).",
        },
        {
          type: "mark",
          mark: "lithium",
          prompt: "A package wears this mark. What does it identify?",
          path: "Special markings, read at sight",
          options: [
            "Lithium batteries in the package",
            "A battery-powered vehicle",
            "An oxidizer in limited quantity",
            "A Class 9 material with no further hazard",
          ],
          key: 0,
          note: "The striped-top mark with the battery group is the lithium battery mark — one of the special marks in the Awareness identification set, and it appears in the ERG's table beside the lithium-battery guides (138 for metal, 147 for ion).",
          source: "Accuracy Packet — HazMat Awareness, hazaware-006 (verified-on-hand): NFPA 470 §4.2.1(7); IFSTA HMFR 6e Ch. 2, pp. 66–73. Mark pictured in ERG 2024, p. 9 (Guides 138/147).",
        },
        {
          type: "spec",
          spec: "Container read: at a fixed facility, a vertical cylinder with a cone bottom, among spherical vessels and horizontal tanks.",
          prompt: "Which read of this container is correct?",
          path: "Separate fixed shapes from transport shapes",
          options: [
            "It is a fixed-facility storage container shape",
            "It is an intermodal tank container",
            "It is a rail tank car",
            "It is a highway cargo tank",
          ],
          key: 0,
          note: "Fixed storage shapes include the spherical vessel, cylindrical tanks with rounded or flat ends, the horizontal cylinder with flat ends, and the vertical cylinder with a cone bottom. Intermodal tanks, tank cars, and cargo tanks are transportation containers — separating the two sharpens the container clue you report.",
          source: "Accuracy Packet — HazMat Awareness, hazaware-012 (verified-on-hand): NFPA 470 §4.2.1(6), §4.2.2; IFSTA HMFR 6e Ch. 2, pp. 39–48.",
        },
        {
          type: "spec",
          spec: "In the ERG's green-bordered section, the tables are specialized: Table 1 carries the general initial isolation and protective action distances.",
          prompt: "Table 2 of the green section lists:",
          path: "The green tables, each with its own population",
          options: [
            "The six most common toxic-inhalation-hazard gases",
            "Initial isolation distances for all materials by guide number",
            "Placard-to-guide conversions",
            "Water-reactive materials that produce toxic gases when spilled in water",
          ],
          key: 3,
          note: "Table 2 covers water-reactive materials that produce toxic gases; Table 3 covers the six common TIH gases. Picking the wrong table applies another material's distances to your incident.",
          source: "Accuracy Packet — HazMat Awareness, hazaware-014 (verified-on-hand): NFPA 470 §4.2.3, §4.4.1(6)–(9); IFSTA HMFR 6e Ch. 3, pp. 110–113.",
        },
        {
          type: "spec",
          spec: "Nine UN hazard classes. Some are further subdivided into divisions, which refine the primary hazard — the division, not just the class, drives the placard and the ERG entry.",
          prompt: "Within the nine classes, the classes that are subdivided into divisions are:",
          path: "Class structure, NFPA 470 §4.2.1",
          options: [
            "All nine classes",
            "Only Classes 1 and 2",
            "Classes 3, 7, 8, and 9",
            "Classes 1, 2, 4, 5, and 6",
          ],
          key: 3,
          note: "Classes 1, 2, 4, 5, and 6 carry divisions; Classes 3, 7, 8, and 9 do not. That is why this deck's Class 3, 7, 8, and 9 cards name a class only, and the rest name a division.",
          source: "Accuracy Packet — HazMat Awareness, hazaware-004 (verified-on-hand): NFPA 470 §4.2.1(2)–(3), Annex H; IFSTA HMFR 6e Ch. 2, pp. 49–64.",
        },
      ],
    },
    {
      id: "C",
      name: "Round C — ERG guide races: the Operations set",
      targetSec: 15,
      intro:
        "The wider index at race speed: gases, a toxic liquid, a corrosive, and the Class 9 liquid. Fifteen seconds a card — check every miss in your own ERG.",
      cards: [
        {
          type: "race",
          prompt: "UN1049 — Hydrogen, compressed",
          path: "Yellow index — by ID number",
          options: ["Guide 115", "Guide 120", "Guide 125", "Guide 131"],
          key: 0,
          note: "Hydrogen, compressed, UN1049 → Guide 115, read by number.",
          source: "ERG 2024, yellow index (held copy).",
        },
        {
          type: "race",
          prompt: "UN1062 — Methyl bromide",
          path: "Yellow index — by ID number",
          options: ["Guide 119", "Guide 123", "Guide 125", "Guide 153"],
          key: 1,
          note: "Methyl bromide, UN1062 → Guide 123 — the toxic-gas guide, the same guide the POISON GAS placard routes to.",
          source: "ERG 2024, yellow index (held copy).",
        },
        {
          type: "race",
          prompt: "UN1052 — Hydrogen fluoride, anhydrous",
          path: "Yellow index — by ID number",
          options: ["Guide 122", "Guide 124", "Guide 125", "Guide 154"],
          key: 2,
          note: "Hydrogen fluoride, anhydrous, UN1052 → Guide 125, read by number.",
          source: "ERG 2024, yellow index (held copy).",
        },
        {
          type: "race",
          prompt: "UN1230 — Methanol",
          path: "Yellow index — by ID number",
          options: ["Guide 127", "Guide 128", "Guide 131", "Guide 153"],
          key: 2,
          note: "Methanol, UN1230 → Guide 131 — a flammable liquid that is also toxic, which is why it does not ride the plain Class 3 guide.",
          source: "ERG 2024, yellow index (held copy).",
        },
        {
          type: "race",
          prompt: "UN1824 — Sodium hydroxide solution",
          path: "Yellow index — by ID number",
          options: ["Guide 143", "Guide 153", "Guide 154", "Guide 171"],
          key: 2,
          note: "Sodium hydroxide solution, UN1824 → Guide 154 — the by-number corrosive guide, as with UN1760.",
          source: "ERG 2024, yellow index (held copy).",
        },
        {
          type: "race",
          prompt: "UN2810 — Toxic liquid, organic, n.o.s.",
          path: "Yellow index — by ID number",
          options: ["Guide 131", "Guide 153", "Guide 154", "Guide 163"],
          key: 1,
          note: "Toxic liquid, organic, n.o.s., UN2810 → Guide 153 — the same guide number the POISON placard routes to, reached here by number.",
          source: "ERG 2024, yellow index (held copy).",
        },
        {
          type: "race",
          prompt: "UN3082 — Environmentally hazardous substance, liquid, n.o.s.",
          path: "Yellow index — by ID number",
          options: ["Guide 153", "Guide 158", "Guide 163", "Guide 171"],
          key: 3,
          note: "UN3082 → Guide 171 — the Class 9 guide, the same guide the striped MISCELLANEOUS placard routes to.",
          source: "ERG 2024, yellow index (held copy).",
        },
        {
          type: "race",
          prompt: "UN1013 — Carbon dioxide, compressed",
          path: "Yellow index — by ID number",
          options: ["Guide 115", "Guide 119", "Guide 120", "Guide 122"],
          key: 2,
          note: "Carbon dioxide, compressed, UN1013 → Guide 120 — the non-flammable gas guide, the same guide the green placard routes to.",
          source: "ERG 2024, yellow index (held copy).",
        },
      ],
    },
  ],
};
