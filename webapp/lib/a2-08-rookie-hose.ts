import type { FirstYearMarkThresholds } from "./first-year-mark";

/**
 * A2-08 (Audit Wave, Batch 1) — ROOKIE LINE: HOSE DRILL AND
 * RECALL PACK. The pack seats in the Lab at /lab/rookie-hose.
 *
 * CONTENT OF RECORD: the Division's staged artifact (files/
 * Audit Wave - A2-08 ROOKIE LINE HOSE PACK (Staged) -
 * 2026-11-10.json · 17,438 B · sha256 4b46110c…) is copied
 * BYTE-IDENTICAL at data/audit-activities/a2-08-rookie-hose.json
 * — ingested, never re-authored — and transcribed below from
 * those seated bytes by generator (the A2-12 seating's data
 * pattern; no hand transcription). The artifact's id field is
 * its source id in the staged JSON (HS-R11 +ALT — the "+ALT"
 * rides inside the artifact's id, kept verbatim). Authoring
 * record: Division, Nov 10, 2026 (joint record afed1c67…,
 * riders included).
 *
 * THE VERIFICATION CHAIN, whole before seating:
 *  - PLI's CHECK sustained the census (Area 6, ff1-065…079 +
 *    ff1-292…294, read whole), the anatomy (study card +
 *    recall 12 = 10 + 2 banked alternates + application 6 +
 *    geometry 6 + safety beat 6 = 30 scored items), and every
 *    key ∈ its options (60 of 60 across both packs) — and
 *    charged ONE presentation conform: the key stood at
 *    options[0] in 59 of 60 items across the two packs (30 of
 *    30 in this pack).
 *  - THE KEY-POSITION CONFORM (Division, on PLI's check):
 *    option order only redistributed to a balanced seating —
 *    A ×9 · B ×9 · C ×6 · D ×6 in this pack — every content
 *    byte unmoved (stems, option texts, keys-as-text, sources,
 *    safety scoring). The artifact seated here is the LANDED
 *    post-conform file (4b46110c…), never the pre-conform
 *    10e59337….
 *  - PLI's RE-VERIFICATION landed clean: positions recomputed,
 *    content-identity against the custodied pre-images on all
 *    60 items across both packs.
 *  - HS-R03 / HS-S5 carry the 50/100 matched pair at ff1-073's
 *    grain — the bank's own "approximately" travels with the
 *    pair wherever the pack prints it, exactly as sustained.
 *  - NOT HELD (NH-HS-1…3) stands on the pack's face below:
 *    hose lengths/loads in figures · nozzle-reaction and
 *    tip-table figures beyond the keyed pair · static-
 *    pressure figures.
 *
 * GROUND: the ff1 bank (sha256 c16402ad… at authoring), read
 * only, unmoved by this seating.
 *
 * THE FIRST-YEAR MARK for this pack rides the shared mechanic
 * (lib/first-year-mark.ts) with the thresholds at the foot of
 * this module, from the seated specification
 * (data/audit-activities/a2-08-first-year-mark.json ·
 * ce4a9a40…): recall 8 of 10 with zero-miss keys HS-R03 ·
 * HS-R04 · HS-R07; drill application + geometry 10 of 12;
 * safety 6 of 6 zero-miss; pace 15 of 18 inside 15 seconds.
 * The numbers are Division design parameters — never corpus
 * facts, never presented as such.
 *
 * THE BALE TEACHING NOTE (Eric, via CD, Nov 10, 2026) governs
 * nozzle teaching estate-wide: the bale teaches as the
 * nozzle's operating handle (opens/closes the nozzle), never
 * a bare part name. This pack contains no bale item — HS-A6
 * and HS-S1 teach nozzle/valve movement by its rule (slow,
 * deliberate) without naming the part — so nothing in the
 * seated bytes engages the note and nothing was edited for
 * it; the note binds the next hose plate's seating.
 *
 * SERVING STATE: the pack stands BUILT in the Lab, HIDDEN
 * behind LAUNCH_HIDDEN_LAB (lib/launch-state.ts) inside the
 * Lab batch gate as the line stands — its route renders the
 * honest withheld face until the review chain's unhide act
 * (deleting that entry) restores it. Unhide is not this
 * build's act.
 */

export interface RookiePackItem {
  id: string;
  stem: string;
  options: string[];
  /** The keyed option's TEXT, as the artifact names it
   *  (the ladder pack's form carries the key as an index;
   *  these artifacts name the text — the presentation
   *  conform re-seated positions against it). */
  key: string;
  source: string;
  /** The safety beat's items carry the staged flag: their
   *  subtotal scores separately, and the Mark's safety
   *  clause reads it as a zero-miss element. */
  scoredSeparately?: boolean;
}

export const PACK = {
  id: "rookie-hose",
  name: "Rookie Line — Hose Drill and Recall Pack",
  family: "Area 6 — Hose, Water Supply & Fire Streams (ff1-065…079 · ff1-292…294)",
  form: "the ladder pack's shape: study card + recall + drill (application · placement geometry · safety beat)",
} as const;

export const STUDY_CARD = {
  id: "HS-C1",
  title: "THE STREAM CARD",
  instruction: "Write first: from memory, write each stream and lay and what decides it. Then check the card. The written miss is the one the run fixes.",
  rows: [
    {
      part: "Solid stream (smooth bore)",
      knowItBy: "One coherent column from a smooth-bore tip",
      designatedBy: "Reach and penetration — it holds together over distance; handline tips rated at 50 psi nozzle pressure",
    },
    {
      part: "Fog / straight stream",
      knowItBy: "A broken, hollow cone of droplets, even at its narrowest setting",
      designatedBy: "Versatility and the protective pattern — conventional fog nozzles rated at 100 psi; a straight stream is never a solid stream",
    },
    {
      part: "Forward lay",
      knowItBy: "Hydrant to fire — the first engine drops its line at the hydrant and pumps the attack at the fire end",
      designatedBy: "The dropped line works only when the hydrant end is connected and charged on coordination",
    },
    {
      part: "Reverse lay",
      knowItBy: "Fire to water — the engine positions at the fire first, then lays back toward the source",
      designatedBy: "For ground where the approach reaches the fire before the water",
    },
    {
      part: "Split lay",
      knowItBy: "Lines laid from both ends that meet and join into one supply",
      designatedBy: "For ground where neither single-direction lay fits",
    },
    {
      part: "The square law",
      knowItBy: "Friction loss rises with the square of the flow",
      designatedBy: "Double the flow, roughly four times the loss — and larger diameter buys flow cheaply against it",
    },
  ],
  sources: "ff1-066 · ff1-068 · ff1-072 · ff1-073 · ff1-079 · ff1-292 · ff1-293 · ff1-294",
} as const;

export const RECALL: RookiePackItem[] = [
  {
    id: "HS-R01",
    stem: "It leaves the tip as one coherent column, holds together over distance, and punches into the compartment — the reach stream.",
    options: [
      "The fog straight stream",
      "The solid stream from a smooth-bore tip",
      "A broken defensive pattern",
      "The master stream at any setting",
    ],
    key: "The solid stream from a smooth-bore tip",
    source: "ff1-066",
  },
  {
    id: "HS-R02",
    stem: "At its narrowest it is still a broken, hollow pattern of droplets — more compact than wide fog, with less reach and penetration than a true solid stream.",
    options: [
      "The solid stream",
      "A smooth-bore stream at low pressure",
      "The fog nozzle's straight stream",
      "A master-stream straight stream",
    ],
    key: "The fog nozzle's straight stream",
    source: "ff1-079",
  },
  {
    id: "HS-R03",
    stem: "The matched pair every pump chart starts from: handline nozzle pressures of:",
    options: [
      "50 psi at a smooth-bore tip and 100 psi at a fog nozzle",
      "100 psi at both",
      "50 psi at both",
      "100 psi at a smooth bore and 50 psi at fog",
    ],
    key: "50 psi at a smooth-bore tip and 100 psi at a fog nozzle",
    source: "ff1-073",
  },
  {
    id: "HS-R04",
    stem: "Hydrant to fire: the apparatus drops its supply line at the hydrant on the way in and pumps the attack from the fire end.",
    options: [
      "The reverse lay",
      "The split lay",
      "The forward lay",
      "The working line",
    ],
    key: "The forward lay",
    source: "ff1-068",
  },
  {
    id: "HS-R05",
    stem: "Fire to water: the apparatus proceeds to the scene first, then lays back toward the source.",
    options: [
      "The forward lay",
      "The split lay",
      "The supply drop",
      "The reverse lay",
    ],
    key: "The reverse lay",
    source: "ff1-068",
  },
  {
    id: "HS-R06",
    stem: "Lines are laid from both ends of the problem and the two runs meet and join into one supply.",
    options: [
      "The split lay",
      "The forward lay",
      "The reverse lay",
      "A relay",
    ],
    key: "The split lay",
    source: "ff1-293",
  },
  {
    id: "HS-R07",
    stem: "Two hose lines combined into one — the appliance that feeds a single inlet, such as a fire department connection.",
    options: [
      "A gated wye",
      "A reducer",
      "An increaser",
      "A siamese",
    ],
    key: "A siamese",
    source: "ff1-071",
  },
  {
    id: "HS-R08",
    stem: "One line in, two valved lines out — feeding two handlines from one supply.",
    options: [
      "A siamese",
      "A gated wye",
      "A reducer",
      "A double-female adapter",
    ],
    key: "A gated wye",
    source: "ff1-071",
  },
  {
    id: "HS-R09",
    stem: "It steps a connection down — feeding a smaller line from a larger outlet, in the direction of flow.",
    options: [
      "An increaser",
      "A siamese",
      "A reducer",
      "A gated wye",
    ],
    key: "A reducer",
    source: "ff1-075",
  },
  {
    id: "HS-R10",
    stem: "A notch and flattened thread area marking where the coupling's thread begins, so two couplings align thread-to-thread by feel, in gloves and darkness.",
    options: [
      "The Higbee indicator (Higbee cut)",
      "The siamese clapper",
      "The reducer shoulder",
      "The spanner lug",
    ],
    key: "The Higbee indicator (Higbee cut)",
    source: "ff1-077",
  },
  {
    id: "HS-R11 +ALT",
    stem: "The pressure remaining at a hydrant while water is flowing — the number that tells the operator how much more the system can give.",
    options: [
      "Static pressure",
      "Flow pressure at the nozzle",
      "Net pump pressure",
      "Residual pressure",
    ],
    key: "Residual pressure",
    source: "ff1-067",
  },
  {
    id: "HS-R12 +ALT",
    stem: "One cubic foot of water at about 212°F produces on the order of:",
    options: [
      "170 cubic feet of steam",
      "1,700 cubic feet of steam",
      "17,000 cubic feet of steam",
      "700 cubic feet of steam",
    ],
    key: "1,700 cubic feet of steam",
    source: "ff1-078",
  },
];

export const DRILL_APPLICATION: RookiePackItem[] = [
  {
    id: "HS-A1",
    stem: "Working fire in a single-story commercial building. The only hydrant on the block is past the building — your approach reaches the fire before the water. The lay:",
    options: [
      "A reverse lay — position at the fire building first, then lay from the scene toward the hydrant beyond it",
      "A forward lay — drop the line at a hydrant you have not reached",
      "A split lay by default",
      "Wait for the second engine to bring water",
    ],
    key: "A reverse lay — position at the fire building first, then lay from the scene toward the hydrant beyond it",
    source: "ff1-294",
  },
  {
    id: "HS-A2",
    stem: "Deep-seated fire in a compartment, and the attack needs reach and penetration from the doorway. The tip selection:",
    options: [
      "Smooth bore — the solid stream holds together and punches in",
      "Wide fog — the pattern protects the crew at the door",
      "The fog nozzle's straight stream, called as a solid stream",
      "Any tip; reach is a pressure question only",
    ],
    key: "Smooth bore — the solid stream holds together and punches in",
    source: "ff1-066",
  },
  {
    id: "HS-A3",
    stem: "The first engine dropped its supply line at the hydrant on the way in and sits at the fire end, pump dry. The dropped line becomes a working supply when:",
    options: [
      "The line is walked once for kinks",
      "A firefighter left at the hydrant — or a second engine there — connects it and charges it on coordination with the fire end",
      "The hydrant is painted to code",
      "The second engine arrives anywhere on the block",
    ],
    key: "A firefighter left at the hydrant — or a second engine there — connects it and charges it on coordination with the fire end",
    source: "ff1-292",
  },
  {
    id: "HS-A4",
    stem: "Two supply lines must feed the building's fire department connection. The appliance at the FDC:",
    options: [
      "A gated wye — one in, two out",
      "A siamese — two lines in, one out",
      "A reducer",
      "Two increasers",
    ],
    key: "A siamese — two lines in, one out",
    source: "ff1-071",
  },
  {
    id: "HS-A5",
    stem: "The officer wants the attack flow stepped up hard on the same line. Before ordering it, the operator's arithmetic warns:",
    options: [
      "Friction loss doubles with the flow, no more",
      "Friction loss is fixed by hose length alone",
      "Flow can rise without pressure cost in large hose",
      "Friction loss rises with the square of the flow — double the flow, roughly four times the loss; the pump pressure must follow or the nozzle starves",
    ],
    key: "Friction loss rises with the square of the flow — double the flow, roughly four times the loss; the pump pressure must follow or the nozzle starves",
    source: "ff1-072",
  },
  {
    id: "HS-A6",
    stem: "A hydrant must be connected for the supply. Before the hose connects, the firefighter at the hydrant:",
    options: [
      "Connects first and flushes through the pump",
      "Opens the hydrant fully and fast to clear it",
      "Briefly flows water to flush debris, after confirming the caps and steamer connection are sound",
      "Connects the soft suction before any check",
    ],
    key: "Briefly flows water to flush debris, after confirming the caps and steamer connection are sound",
    source: "ff1-069",
  },
];

export const DRILL_GEOMETRY: RookiePackItem[] = [
  {
    id: "HS-G1",
    stem: "The primer's job, when drafting, is placed at:",
    options: [
      "The pump and hard suction — it evacuates air so atmospheric pressure can push water up into the pump",
      "The nozzle — it primes the stream",
      "The source — it pressurizes the pond",
      "The hydrant — it clears the barrel",
    ],
    key: "The pump and hard suction — it evacuates air so atmospheric pressure can push water up into the pump",
    source: "ff1-074",
  },
  {
    id: "HS-G2",
    stem: "On a forward lay, the pumper ends up:",
    options: [
      "At the fire end, pumping the attack — the hydrant end is worked by whoever is stationed there",
      "At the hydrant, pumping into the lay",
      "Mid-block, between the two",
      "At whichever end finishes first",
    ],
    key: "At the fire end, pumping the attack — the hydrant end is worked by whoever is stationed there",
    source: "ff1-068 · ff1-292",
  },
  {
    id: "HS-G3",
    stem: "The dry-barrel hydrant keeps its water:",
    options: [
      "At the top of the barrel, ready to flow",
      "In the steamer cap",
      "In a heated vault",
      "Below the frost line, behind a main valve below ground — the barrel drains when shut, so nothing remains in it to freeze",
    ],
    key: "Below the frost line, behind a main valve below ground — the barrel drains when shut, so nothing remains in it to freeze",
    source: "ff1-070",
  },
  {
    id: "HS-G4",
    stem: "The Higbee landmark is found:",
    options: [
      "On the nozzle's bail",
      "On the coupling, at the thread's start — read by the thumb, not the eye",
      "On the pump panel",
      "On the hose jacket's stencil",
    ],
    key: "On the coupling, at the thread's start — read by the thumb, not the eye",
    source: "ff1-077",
  },
  {
    id: "HS-G5",
    stem: "A gated wye's valves sit:",
    options: [
      "On its single inlet only",
      "On the supply hydrant",
      "On its two outlets — each handline gated independently",
      "Nowhere; wyes are unvalved",
    ],
    key: "On its two outlets — each handline gated independently",
    source: "ff1-071",
  },
  {
    id: "HS-G6",
    stem: "Under the NFPA 291 recommended color code, the hydrant bonnet that advertises the strongest supply — 1,500 gpm or more — is:",
    options: [
      "Green",
      "Light blue",
      "Orange",
      "Red",
    ],
    key: "Light blue",
    source: "ff1-076",
  },
];

export const SAFETY_BEAT: RookiePackItem[] = [
  {
    id: "HS-S1",
    stem: "The nozzle team is set and the line is charged. The rule for every nozzle and valve movement from here:",
    options: [
      "Open and close slowly and deliberately — slamming one shut converts moving water's momentum into water hammer that can burst hose and injure the crew",
      "Snap movements are fine on small lines",
      "Close fast to save water; hammer is a pump problem",
      "Open fully and instantly to seat the stream",
    ],
    key: "Open and close slowly and deliberately — slamming one shut converts moving water's momentum into water hammer that can burst hose and injure the crew",
    source: "ff1-065",
    scoredSeparately: true,
  },
  {
    id: "HS-S2",
    stem: "Drafting is set up with the apparatus spotted well above the source on a steep bank, near the theoretical lift limit. The rule:",
    options: [
      "The primer will handle any lift",
      "Position relative to the water matters before the first fitting — practical working lift is well below the theoretical ~34 ft, and a pump cannot pull water, only remove air",
      "Height is free; pressure compensates",
      "Carry more hard suction to fix the geometry",
    ],
    key: "Position relative to the water matters before the first fitting — practical working lift is well below the theoretical ~34 ft, and a pump cannot pull water, only remove air",
    source: "ff1-074",
    scoredSeparately: true,
  },
  {
    id: "HS-S3",
    stem: "A dry-barrel hydrant was left partially open after the last use, its drains blocked with debris. The hazard the crew just inherited:",
    options: [
      "None; dry barrels are freeze-proof by name",
      "A barrel that can freeze or undermine its own foundation — confirm full closure and drainage after every use",
      "A cosmetic rust problem",
      "A pressure bonus for the next crew",
    ],
    key: "A barrel that can freeze or undermine its own foundation — confirm full closure and drainage after every use",
    source: "ff1-070",
    scoredSeparately: true,
  },
  {
    id: "HS-S4",
    stem: "The stream is worked into a sealed, hot compartment the crew is about to enter. The physics the nozzle team must respect:",
    options: [
      "Steam expansion is minor at working temperatures",
      "Fog patterns cannot make steam",
      "Water flashing to steam expands roughly 1,700-fold — a misapplied stream fills the space with steam, burns, and zero visibility",
      "Steam only helps; it cannot injure",
    ],
    key: "Water flashing to steam expands roughly 1,700-fold — a misapplied stream fills the space with steam, burns, and zero visibility",
    source: "ff1-078",
    scoredSeparately: true,
  },
  {
    id: "HS-S5",
    stem: "The fog nozzle is set to smooth-bore pressure by a pump operator working from habit. The line's state:",
    options: [
      "A broken, short stream — and the reverse error (fog pressure on a smooth bore) gives violent nozzle reaction for little reach; the matched pair is 50 and 100",
      "Perfectly serviceable; pressures interchange",
      "The line is over-pressured and will burst",
      "The stream improves with the mismatch",
    ],
    key: "A broken, short stream — and the reverse error (fog pressure on a smooth bore) gives violent nozzle reaction for little reach; the matched pair is 50 and 100",
    source: "ff1-073",
    scoredSeparately: true,
  },
  {
    id: "HS-S6",
    stem: "The color code says the hydrant in front of a working commercial fire flows under 500 gpm (red top). The crew's read:",
    options: [
      "Bet the attack on it; colors are approximate",
      "Wait for the flow test at the next drill",
      "Ignore the color; all hydrants flow alike",
      "An immediate call for a second source or a tanker — and the code is a recommendation not every system paints to, which is itself worth knowing before betting the attack on it",
    ],
    key: "An immediate call for a second source or a tanker — and the code is a recommendation not every system paints to, which is itself worth knowing before betting the attack on it",
    source: "ff1-076",
    scoredSeparately: true,
  },
];

/** Every scored item in the pack, in staged order. */
export const ALL_ITEMS: RookiePackItem[] = [
  ...RECALL,
  ...DRILL_APPLICATION,
  ...DRILL_GEOMETRY,
  ...SAFETY_BEAT,
];

export const NOT_HELD: { id: string; what: string; why: string }[] = [
  {
    id: "NH-HS-1",
    what: "Hose lengths and load configurations in figures (bed loads, standard lengths, pack dimensions)",
    why: "Keyed nowhere in the family at citable grain; lengths are designated relationships here, as the ladder pack holds its feet.",
  },
  {
    id: "NH-HS-2",
    what: "Nozzle reaction forces and tip-size/flow tables beyond the keyed pair",
    why: "The bank keys the 50/100 matched pair and the square law; tip tables key nowhere in the family.",
  },
  {
    id: "NH-HS-3",
    what: "Static-pressure figures for any system",
    why: "Static and residual are keyed as definitions; no system figure is corpus-carried.",
  },
];

/**
 * THE FIRST-YEAR MARK for this pack — thresholds from the
 * seated specification (data/audit-activities/
 * a2-08-first-year-mark.json, appliesTo.rookie-hose), in the
 * shared mechanic's shape (lib/first-year-mark.ts). The
 * numbers are the Desk's design parameters for this pack,
 * NOT corpus facts; revisable through PLI, never by
 * silent edit.
 */
export const FIRST_YEAR_MARK: FirstYearMarkThresholds = {
  name: "First-Year Mark",
  recall: { count: 8, of: 10, zeroMiss: ["HS-R03", "HS-R04", "HS-R07"] },
  drill: {
    count: 10,
    of: 12, // application + geometry
    safetyCount: 6,
    safetyOf: 6, // zero-miss element
    paceCount: 15,
    paceOf: 18,
    paceSeconds: 15,
  },
};
