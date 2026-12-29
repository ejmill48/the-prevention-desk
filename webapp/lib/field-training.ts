/**
 * FIELD TRAINING — the paired-panel corpus (CURE-09, Oct 30, 2026).
 *
 * The program of record: `files/The Prevention Desk - Field Training
 * (Field Translation Layer) - Adopted Design - 2026-10-28.md` §3
 * (eleven paired topics, Eric's ruling Oct 27, 2026) as amended by
 * its §9 amendment log (Oct 28, 2026), with content from the eleven
 * sourced drafts of record (`files/Field Training - Topic N (...) -
 * Sourced Draft - DRAFT - 2026-10-28.md`). Each topic's text below is
 * its draft's Form A panel text verbatim (markdown furniture
 * stripped): the exam claims with their bank anchors, the field
 * claims with their sources, the §3 safety floor, and the §5 printed
 * source hierarchy. Every claim was read first-hand by R&I's
 * pre-reads (101 claims · 32 anchors re-read · zero held) and the
 * set stands packaged for ERIC'S accuracy pass — the corpus is
 * inert until a topic's slug enters FIELD_TRAINING_PUBLISHED
 * (lib/launch-state.ts), which happens only on that pass.
 *
 * THE FENCE (design §4, printed on every panel): Field Training
 * teaches RECOGNITION and JUDGMENT from published research and
 * practice literature. It NEVER teaches hands-on technique as
 * Desk-graded content; where a topic borders a technique, it prints
 * the recognition cue and the judgment, and states that the
 * mechanics belong to supervised training. The exam answers never
 * move: where the field and the textbook part, the panel names the
 * divergence and the key stands.
 */

export interface FieldClaim {
  id: string;
  head: string;
  text: string;
}

export interface FieldTrainingTopic {
  slug: string;
  number: number;
  name: string;
  subtitle: string;
  /** The bank family the topic pairs against (named list of record). */
  track: string;
  /** The §6.5 fence class, as conformed in the QA-48 re-read. */
  fenceClass: string;
  fenceNote: string;
  /** The Form C Lab-variant family (design §5) — a Lab-program build,
   *  named here so the pairing reads whole; the variant itself is a
   *  sketch in the draft of record, not part of this surface. */
  formCFamily: string;
  /** The exam-half anchors, as the pairing prints them. */
  examAnchors: string;
  examProse: string;
  examClaims: FieldClaim[];
  fieldClaims: FieldClaim[];
  /** The §3 safety floor, as printed on the panel. */
  safetyFloor: string;
  /** The §5 source hierarchy, as printed on the panel. */
  hierarchy: string;
}

export const FIELD_TRAINING_TOPICS: FieldTrainingTopic[] = [
  {
    "slug": "close-the-door",
    "name": "Close the Door",
    "track": "Firefighter I",
    "fenceClass": "Tactics",
    "fenceNote": "Prints where the practice is recognition and where judgment is what the statement trains; the mechanics of door control and forcible entry stay with supervised training.",
    "formCFamily": "Size-Up Lab",
    "examAnchors": "FF-I Areas 2 + 7 · door control · ff1-080 · ff1-083 · ff1-086 · ff1-089",
    "number": 1,
    "subtitle": "Door Control on Entry",
    "examProse": "The candidate answers from FF-I Area 2 (Fire Behavior) + Area 7 (Ventilation). The exam answers, unchanged, cited to the landed bank of record (`ff1-LANDED-BASELINE-2026-10-21.json`, LANDED-MANIFEST slot ff1, 150 items):",
    "examClaims": [
      {
        "id": "T1-E1",
        "head": "Door control until the line is ready.",
        "text": "Until a charged attack line is in position and ready, a crew making entry keeps the entry door as closed as possible — limiting the air track feeding the fire and slowing the flow path an open door creates toward the crew's opening. Wedging the door fully open and removing the door are both wrong answers. (ff1-086, key D; citation of record: NFPA 1010 §6.3 — ventilation, door control and flow path.)"
      },
      {
        "id": "T1-E2",
        "head": "Wind-driven fires.",
        "text": "Wind blowing into an opening can drive heat and flame through the structure and down hallways faster than crews can retreat — openings on the windward side are controlled or avoided, and vent points are chosen with the wind's push in mind. (ff1-089, key B; citation of record: NFPA 1010 §6.3 — ventilation, wind-driven fires.)"
      },
      {
        "id": "T1-E3",
        "head": "Why ventilate at all.",
        "text": "Ventilation's purposes are to remove heat and smoke, improve visibility and tenability for search, and help control the fire's path in coordination with suppression. (ff1-080, key B; citation of record: NFPA 1010 §6.3 — ventilation objectives.)"
      },
      {
        "id": "T1-E4",
        "head": "Every opening is a flow-path change.",
        "text": "Horizontal ventilation uses openings at the fire's level — and because every opening made changes the flow path, which windows get taken, and when, is a coordinated order, not freelancing. (ff1-083, key A; citation of record: NFPA 1010 §6.3 — ventilation, horizontal ventilation.)"
      }
    ],
    "fieldClaims": [
      {
        "id": "T1-F1",
        "head": "The door is a ventilation decision.",
        "text": "On the street, the entry door is not a doorway you pass through and forget — the moment it opens, it becomes part of the flow path: an air supply for a ventilation-limited fire and an exhaust track the fire will grow toward. Working crews therefore treat door state as a decision that stays made: control the door on entry, and close doors behind you as you move through the structure. (UL FSRI flow-path research program, as carried on the topic of record; doctrine consistent with bank ff1-086.)"
      },
      {
        "id": "T1-F2",
        "head": "What closing a door measured.",
        "text": "In UL's reporting of its 2012 Governors Island residential flow-path experiments, closing the door reduced room temperatures by as much as 70% compared with the open-door condition — the single cheapest temperature control on the fireground is a door pulled shut. (UL, \"Interrupting the Flow Path,\" New Science, Winter 2014 — the figure's owner is the 2012 residential series, pinned at pre-read; see T1-F5, which distinguishes it from the 2008 series.)"
      },
      {
        "id": "T1-F3",
        "head": "The survivable-space figure.",
        "text": "UL FSRI's \"Close Your Door\" reporting (UL news release, Jan 10, 2017) puts the contrast in occupant terms: a room with its door open can exceed 1,000 °F, while a room behind a closed lightweight door can remain near 100 °F — a closed door is a layer between the victim and the fire that also limits the oxygen feeding it."
      },
      {
        "id": "T1-F4",
        "head": "The other direction is measured too.",
        "text": "The same research line found that increasing ventilation in a ventilation-limited structure — opening doors, clearing windows, cutting the roof — can drive a rapid transition to flashover, and that anyone in the exhaust path, between the fire and its direction of travel, is in danger. Door control is the interrupt: closing doors or windows limits fire growth and reduces temperatures."
      },
      {
        "id": "T1-F5",
        "head": "The Governors Island series — two of them, kept distinct.",
        "text": "Governors Island hosts two different live-fire series, and this panel never blends them. The February 2008 series — a seven-story building, FDNY with NIST and the Polytechnic Institute of NYU — tested wind-driven fire tactics: positive-pressure fans, wind control devices, and floor-below exterior water application. The 2012 series — some twenty two-story residential townhouses, UL with FDNY and NIST, FDNY-funded — is the flow-path series that owns T1-F2's 70% figure. Same island, different experiments, different questions. (NIST's wind-driven fires program page for the 2008 series; UL's flow-path reporting for the 2012 series.)"
      },
      {
        "id": "T1-F6",
        "head": "The standard-text tier.",
        "text": "The pairing's second tier is IFSTA Essentials of Fire Fighting 8e, fire-behavior and ventilation chapters — the edition of record, held in the estate's IFSTA eLibrary well. (Chapter text not read in this drafting lane — see §6, claim marked UNVERIFIED-SOURCE; the pre-read pins the chapter loci from the eLibrary.)"
      }
    ],
    "safetyFloor": "The less-safe habit this pairing exists to retire is the wedged-open door: the entry door propped or wedged fully open for crew convenience — for hose movement, for light, because \"we're going in and out anyway.\" The bank itself marks it a wrong answer (ff1-086). In this panel the habit appears only as recognition: you will see doors wedged open on real fires; here is what that hands the fire — an unlimited air supply and a permanent flow path aimed at your crew's position — and here is the measured cost (T1-F2, T1-F4). It is never presented as a technique, a shortcut, or a department way. The same recognition framing covers interior doors found propped open by occupants: a condition to correct on the way through, not a condition to work around.",
    "hierarchy": "① Peer-reviewed research / joint position statements — UL FSRI flow-path research program; NIST wind-driven fire experiments (Governors Island, Feb 2008) · ② Current standard text — IFSTA Essentials 8e, fire-behavior/ventilation chapters (bank anchors cite NFPA 1010 §6.3) · ③ LOCAL — none ships in set 1 · ④ PRACTICE — none used."
  },
  {
    "slug": "vent-with-the-water",
    "name": "Vent With the Water",
    "track": "Firefighter I",
    "fenceClass": "Tactics",
    "fenceNote": "Prints where the practice is recognition and where judgment is what the statement trains; ventilation mechanics stay with supervised training.",
    "formCFamily": "MAYDAY Scenario",
    "examAnchors": "FF-I Areas 7 + 9 · ventilation · ff1-082 · ff1-108",
    "number": 2,
    "subtitle": "Coordinated Ventilation",
    "examProse": "The candidate answers from FF-I Area 7 (Ventilation). The exam answers, unchanged, cited to the landed bank of record (`ff1-LANDED-BASELINE-2026-10-21.json`, LANDED-MANIFEST slot ff1, 150 items):",
    "examClaims": [
      {
        "id": "T2-E1",
        "head": "Ventilation is atmosphere management, coordinated.",
        "text": "Its purposes: remove heat and smoke, improve visibility and tenability for search, and help control the fire's path in coordination with suppression — and the bank's own explanation carries the warning the field half is built on: ventilation not coordinated with the attack line can pull fire across a building and over a search crew. (ff1-080, key B; citation of record: NFPA 1010 §6.3 — ventilation objectives.)"
      },
      {
        "id": "T2-E2",
        "head": "PPV is a setup, not a reflex.",
        "text": "The fan sits outside the entry opening, set back so its air cone seals the doorway, with an exhaust opening made so contaminated air has a controlled path out. Set up before crews are ready — or without the planned exhaust — positive pressure can push heat and fire into uninvolved spaces and onto victims. (ff1-082, key C; citation of record: NFPA 1010 §6.3 — mechanical ventilation.)"
      },
      {
        "id": "T2-E3",
        "head": "Hydraulic ventilation works after water, not instead of it.",
        "text": "A fog stream directed out a window or door opening from inside entrains smoke and pulls it out with the stream; it needs no extra equipment and starts the moment a line is in the room — and because it adds water to the room, it is used after knockdown, not instead of attack. (ff1-084, key B; citation of record: NFPA 1010 §6.3 — ventilation, hydraulic ventilation.)"
      }
    ],
    "fieldClaims": [
      {
        "id": "T2-F1",
        "head": "Ventilation is timed, not just performed.",
        "text": "The exam teaches the mechanics of the openings; the street variable the research isolates is when. In UL FSRI's Coordinated Fire Attack work, the same opening that helps when it is made with the water hurts when it is made ahead of it — coordination with suppression, not the opening itself, is the tactic."
      },
      {
        "id": "T2-F2",
        "head": "The coordinated case, measured.",
        "text": "In the project's single-family series — 20 experiments in eight acquired single-family homes — there was no meaningful increase in temperature outside the fire rooms when ventilation tactics were executed in close coordination with (shortly after or shortly before) the onset of suppression. Horizontal, vertical, positive-pressure, and hydraulic ventilation were all examined; coordination was the variable that decided their effect."
      },
      {
        "id": "T2-F3",
        "head": "The uncoordinated case, measured — the gap is seconds.",
        "text": "The same research line found growth is possible even when ventilation and suppression are separated by no more than 30–60 seconds: ceiling temperatures in the areas between the fire and the vent began to rise while the vent pulled fresh air through. \"Vent now, water when it gets here\" is not a neutral wait — it is fire growth on a timer the crew started."
      },
      {
        "id": "T2-F4",
        "head": "The multi-family confirmation.",
        "text": "In the project's multi-family dwellings series, ventilation executed with delayed suppression increased temperature exposures throughout the fire apartment, and where the apartment door was left open, temperatures and carbon monoxide exposures rose throughout the common stairwell. The tactics shown to limit gas flows into the stairwell — door control, positive-pressure ventilation, and hydraulic ventilation, used simultaneously with or sequentially after suppression — are the exam mechanics of T2-E2/T2-E3, run in sequence with the water."
      },
      {
        "id": "T2-F5",
        "head": "The commercial series agrees.",
        "text": "In the strip-mall experiments of the same project, ventilation of a ventilation-limited fire without suppression increased the heat release rate and temperatures; when suppression was conducted simultaneously with horizontal and vertical ventilation, no measured increases in unit temperature or pressure occurred during suppression."
      },
      {
        "id": "T2-F6",
        "head": "The reports, identified for the record.",
        "text": "Analysis of the Coordination of Suppression and Ventilation in Single-Family Homes (Regan, Bryant & Weinschenk, UL FSRI; released March 19, 2020; DOI 10.54206/102376/slzh7498) — experiments run with the City of Sidney Fire Department and Beavercreek Township Fire Department (Ohio). Companion volume: …in Multi-Family Dwellings (Stakes et al., UL FSRI; released June 2020; DOI 10.54206/102376/YMPJ4047)."
      },
      {
        "id": "T2-F7",
        "head": "The standard-text tier.",
        "text": "The pairing's second tier is IFSTA Essentials of Fire Fighting 8e, ventilation chapters — the edition of record, held in the estate's IFSTA eLibrary well. (Chapter text not read in this drafting lane — see §6, claim marked UNVERIFIED-SOURCE; the pre-read pins the chapter loci from the eLibrary.)"
      }
    ],
    "safetyFloor": "The less-safe habit this pairing retires is venting on arrival habit: taking the windows or starting the fan because the truck always vents first — openings made before the attack line is ready, on the theory that ventilation is always help. The bank already teaches against it (T2-E1's warning; T2-E2's \"coordinated tactic, not a reflex\"), and the field data prices it (T2-F3: growth inside 30–60 seconds; T2-F4: exposures throughout the apartment). In this panel the habit appears only as recognition: you will work fires where the first window comes out before anyone has water; here is what the measurements say that buys the fire, and why the officer who holds the vent order for the line is not being slow. It is never presented as a technique, a shortcut, or a local way.",
    "hierarchy": "① Peer-reviewed research / joint position statements — UL FSRI, Study of Coordinated Fire Attack Utilizing Acquired Structures (Single-Family Homes report, Mar 19, 2020 · Multi-Family Dwellings report, Jun 2020 · Strip Mall experiments) · ② Current standard text — IFSTA Essentials 8e, ventilation chapters (bank anchors cite NFPA 1010 §6.3) · ③ LOCAL — none ships in set 1 · ④ PRACTICE — none used."
  },
  {
    "slug": "isolate-as-you-search",
    "name": "Isolate as You Search",
    "track": "Firefighter I",
    "fenceClass": "Tactics — conditional card · ⚠ fence-closest",
    "fenceNote": "The set's high-risk card, carried under its conditional placement (named on the adoption sheet): floor-covering counting, closed-door search-side discipline, and the isolate sequence print in full as recognition and judgment — search technique itself stays with supervised training.",
    "formCFamily": "MAYDAY Scenario",
    "examAnchors": "FF-I Areas 2 + 7 · search & rescue · ff1-080 · ff1-083 · ff1-086 · ff1-089",
    "number": 3,
    "subtitle": "Closing Doors Behind the Search",
    "examProse": "The candidate answers from FF-I Area 8 (Search & Rescue). The exam answers, unchanged, cited to the landed bank of record (`ff1-LANDED-BASELINE-2026-10-21.json`, LANDED-MANIFEST slot ff1, 150 items):",
    "examClaims": [
      {
        "id": "T3-E1",
        "head": "In VEIS, isolation is the protective step.",
        "text": "In vent-enter-isolate-search, the step that protects the searching firefighter most directly is isolating the room — closing its door to the rest of the structure — so the vented room does not become a flow path that draws fire into it. The bank's own explanation states the cost of skipping it: opening a window makes the room a low-pressure destination for heat and fire unless it is sealed from the hallway, and \"VEIS without isolation is how a rescue technique turns into a trap.\" (ff1-093, key B; citation of record: NFPA 1010 §6.3 (VEIS).)"
      },
      {
        "id": "T3-E2",
        "head": "The primary search is the fast one.",
        "text": "A rapid search of the areas where victims are most likely to be found — bedrooms, paths of egress, behind the fire door — conducted during fire operations, often under hazardous conditions, trading thoroughness for speed and life. (ff1-092, key D; citation of record: NFPA 1010 §6.3 (search and rescue).)"
      },
      {
        "id": "T3-E3",
        "head": "The secondary search closes the gaps.",
        "text": "A slow, systematic search of the entire occupancy — ideally by a different crew, after fire control or improved conditions — in which every room and hiding place is checked and completion is reported to command, room by room. (ff1-099, key C; citation of record: NFPA 1010 §6.3 (search and rescue — secondary search).)"
      },
      {
        "id": "T3-E4",
        "head": "Orientation is a crewed decision.",
        "text": "In an oriented search, one firefighter remains at a fixed reference point — a wall, doorway, or the hoseline — maintaining the crew's orientation and contact while partners search off that point and return to it; the bank's explanation calls that member the crew's compass. The exam tests the arrangement; how the search is physically worked off the point is the practical sheet's content, and this panel does not carry it. (ff1-096, key A; citation of record: NFPA 1010 §6.3 (search and rescue — oriented search).)"
      }
    ],
    "fieldClaims": [
      {
        "id": "T3-F1",
        "head": "Isolation is a discipline across the whole search, not one step in one technique.",
        "text": "The exam isolates isolation inside VEIS (T3-E1). UL FSRI's Search & Rescue study examined isolation as a variable across the entire search problem — isolation of the fire compartment and of non-fire compartments, for door-initiated and window-initiated search, before, during, and after suppression. Its considerations are written as decisions, in the study's own form: for window-initiated search into a non-isolated space before suppression, consider isolation of the entry space; for door-initiated search before suppression, consider isolating the room being searched from flow paths connected to the fire compartment. The street form of the finding is the topic's title: every door you pass is a door whose state you have decided."
      },
      {
        "id": "T3-F2",
        "head": "The room behind the closed door, measured.",
        "text": "Across nine experiments (six bedroom, two kitchen, one living room) where a bedroom door stood closed before ignition and was opened and closed as crews searched the space: at the end of the hallway outside, ceiling temperatures peaked above 700 °C with heat fluxes greater than 14 kW/m² — conditions above typical tenability limits for an unprotected occupant. On the bed, on the protected side of that same door: oxygen never fell below 19.1%, carbon monoxide never rose above 0.2% (2,000 ppm), and the temperature did not exceed 25 °C (77 °F) with heat flux at or below 1 kW/m². The study's carried-forward consideration states it plainly: a victim in a bedroom with a closed door between them and the fire has a much higher likelihood of survival than a victim with an open bedroom door."
      },
      {
        "id": "T3-F3",
        "head": "The room you entered and did not isolate, measured.",
        "text": "In the study's paired window-initiated search experiments, the outcomes split on the door. The bedroom left not isolated: within 75 seconds of window ventilation, temperatures at 3 feet exceeded 200 °C and heat flux 7.5 kW/m² — the emergency operating class — peaking at 465 °C and 24 kW/m² before suppression; in the companion experiment, flame spread across the hallway into the un-isolated room, which crossed 800 °C within 90 seconds of ventilation, flashed over, and peaked at 935 °C. The bedrooms that were isolated after entry transitioned back to the routine operating class before suppression — and the rate of toxic exposure increase ran two to three orders of magnitude higher in the open bedroom than in the isolated space. At every measured location, isolation lowered both the toxic and the thermal exposure rates."
      },
      {
        "id": "T3-F4",
        "head": "After you isolate, the vent decision changes.",
        "text": "The study's abstract records the sequence: where search ran ahead of suppression, isolating spaces from flow paths connected to the fire compartment reduced the thermal operating class for firefighters and the toxic and thermal exposure rates — and following isolation, exterior ventilation further reduced the toxic gas and thermal exposures in the protected space. An isolated room is not a sealed problem; it is a space you can now vent on purpose, instead of a vent the fire owns."
      },
      {
        "id": "T3-F5",
        "head": "The found-victim decision: moving is not always the rescue.",
        "text": "When a victim is found in a space isolated from the fire's flow paths and the way out runs past a non-isolated fire compartment, the study's consideration is to delay removal until the toxic and thermal hazards along the egress path are reduced — creating an area of refuge through isolation and local ventilation, and communicating the decision to incident command so suppression and the remaining search coordinate around it. In the experiments, delaying a found occupant's removal from an isolated bedroom until after suppression produced lower toxic gas and thermal exposures than removing them ahead of it. This panel teaches that decision and its conditions — an isolated space, a communicated call. How a victim is physically carried or dragged is a graded performance (the sheet's, and ff1-095's) and is not taught here."
      },
      {
        "id": "T3-F6",
        "head": "The standard-text tier.",
        "text": "The pairing's second tier is IFSTA Essentials of Fire Fighting 8e, search-and-rescue chapters — the edition of record, held in the estate's IFSTA eLibrary well. (Chapter text not read in this drafting lane — see §6, claim marked UNVERIFIED-SOURCE; the pre-read pins the chapter locus from the eLibrary. No Essentials-specific wording is asserted anywhere in this draft.)"
      }
    ],
    "safetyFloor": "The less-safe habit this pairing exists to retire is the door left standing open behind the search: every door passed and left open — for light, for air, because \"we're coming back out that way\" — converting each searched room into a segment of the flow path and spending, room by room, the protection T3-F2 measured. In this panel the habit appears only as recognition: you will search buildings where every door stands open behind the crews ahead of you; here is what that hands the fire — a connected flow path from the fire compartment to wherever you are standing — and here is the measured difference the closed doors made (T3-F2, T3-F3). It is never presented as a technique, a shortcut, or a department way. The equal and opposite misread is also named as recognition: isolation is not delay for its own sake — T3-F5's held victim is a decision with conditions (isolated space, communicated to command, removal when the path is tenable), not a habit of waiting.",
    "hierarchy": "① Peer-reviewed research / joint position statements — UL FSRI, Study of Fire Service Residential Home Size-up and Search & Rescue Operations (Parts I–III, 21 experiments; project total 31 with Part IV) · ② Current standard text — IFSTA Essentials 8e, search-and-rescue chapters (bank anchors cite NFPA 1010 §6.3) · ③ LOCAL — none ships in set 1 · ④ PRACTICE — none used."
  },
  {
    "slug": "water-from-the-safe-side",
    "name": "Water From the Safe Side",
    "track": "Firefighter I",
    "fenceClass": "Tactics",
    "fenceNote": "Prints where the practice is recognition and where judgment is what the statement trains; attack mechanics stay with supervised training.",
    "formCFamily": "Size-Up Lab",
    "examAnchors": "FF-I Areas 7 + 9 · fire attack · ff1-082 · ff1-108",
    "number": 4,
    "subtitle": "Transitional Attack and the Flow Path",
    "examProse": "The candidate answers from FF-I Area 9 (Fire Suppression). The exam answers, unchanged, cited to the landed bank of record (`ff1-LANDED-BASELINE-2026-10-21.json`, LANDED-MANIFEST slot ff1, 150 items):",
    "examClaims": [
      {
        "id": "T4-E1",
        "head": "The transitional attack, defined.",
        "text": "A brief, deliberate application of water from the exterior through an opening to knock down and reset fire conditions, followed immediately by an interior attack to finish extinguishment. The bank's explanation calls the exterior hit a reset button: water through the window collapses the heat release so the interior crew advances into a room survivable to search and work in — it is neither a permanent exterior strategy nor a delay tactic. (ff1-114, key C; citation of record: NFPA 1010 §6.3.10 (fire attack methods — transitional attack).)"
      },
      {
        "id": "T4-E2",
        "head": "The direct attack it hands off to.",
        "text": "Water applied directly onto the burning fuel to cool it below its ignition temperature — fuel-focused, the fastest way to stop pyrolysis and gas production. The transitional hit exists to make this attack's first ten feet safer; the finish is always interior. (ff1-104, key C; citation of record: NFPA 1010 §6.3.10 (fire attack methods).)"
      },
      {
        "id": "T4-E3",
        "head": "Advance from the unburned side.",
        "text": "When conditions allow, attack crews advance from the unburned side, because a hose stream is a piston: attacking from the burned side pushes fire, heat, and steam deeper into the building, toward victims and egress paths, while the unburned-side advance pushes the fire back into the already-burned area and out. Hold this explanation against the field half below — the field half is where its limit is measured. (ff1-112, key B; citation of record: NFPA 1010 §6.3.10 (fire attack — attack positions).)"
      }
    ],
    "fieldClaims": [
      {
        "id": "T4-F1",
        "head": "Water does not push fire — the legacy fear, measured and retired.",
        "text": "UL's published key finding, verbatim in substance: \"The key findings of our experiments show that the common belief about exterior fire attack pushing the fire is unfounded\" — and its companion line: \"Water applied via exterior attack does not push the fire.\" UL's research director's summary of the same experiments states the mechanism: fire \"was never close to being forced from one room to another with a hose stream.\" What a stream moves is heat, steam, and gas along a flow path — T4-E3's piston is real physics for products of combustion. Flame itself was not driven into uninvolved rooms by exterior water in any experiment in this research line."
      },
      {
        "id": "T4-F2",
        "head": "The reset, measured.",
        "text": "In the Governors Island experiments (UL with FDNY and NIST), water was applied to the fire from the exterior in every experiment — through the doorway in some, through the window in others — flowing for approximately 15 seconds and delivering about 25 gallons. Comparing temperatures just before application to 60 seconds after flow stopped: an average 40% decrease in fire-room temperatures and a 22% decrease in the temperatures of surrounding rooms. In almost all experiments, tenability improved everywhere in both structures — even in locations downstream of the fire in the flow path, the very places the legacy fear said exterior water would endanger."
      },
      {
        "id": "T4-F3",
        "head": "The ten-second version.",
        "text": "In one two-story experiment, 25 gallons of water directed off the ceiling of the fire room from the exterior decreased fire-room temperatures from 1,792 °F to 632 °F in 10 seconds; the hallway outside the room fell from 273 °F to 104 °F in the same 10 seconds. The exterior hit is not a compromise position — measured, it is the fastest temperature reduction available to the first-arriving crew, and it is bought from outside the flow path."
      },
      {
        "id": "T4-F4",
        "head": "Why crews swore it pushed — the four explanations.",
        "text": "UL's summary names why the anecdote felt true, and none of the four is flame being pushed: (1) a flow path is changed by ventilation, not by the water application, and the change is credited to the stream; (2) the thermal layer is disrupted and steam moves ahead of the line, elevating heat downstream and creating the impression of pushed fire; (3) turnout gear saturates with energy and begins passing it through just as a hoseline opens nearby; (4) one room is extinguished, air entrains into the next, and that room ignites or flashes — after the stream, not because of it. A crew that can name these four reads its own fireground more accurately than a crew arguing from the anecdote."
      },
      {
        "id": "T4-F5",
        "head": "The full-scale confirmation.",
        "text": "The finding was then tested at scale in the Impact of Fire Attack Utilizing Interior and Exterior Streams project (2013 DHS FEMA grant): 26 full-scale structure-fire experiments in a single-story 1,600 ft² ranch, interior and transitional attacks across three ventilation configurations. Its tactical considerations include, by title: \"Suppression Operations, Both Interior and Transitional, Did Not Increase Potential Burn Injuries to Occupants\" · \"Water in the Fire Compartment Matters, and so Does Timing\" · \"Speed of Transition is the Enemy of Re-growth\" · \"Water Flow Can Impact Flow Path\" — the last one the honest limit: a stream's flow interacts with the flow path (it entrains air and moves gases), which is exactly why position is a decision and not a slogan. The project's structure bounds this panel's claims: Part I studied water distribution, Part II air entrainment — the stream-selection science is Topic 5's pairing, and no selection claim is made here."
      },
      {
        "id": "T4-F6",
        "head": "Position follows the fire, not the habit.",
        "text": "The same project's considerations are written as a position decision keyed to what the size-up shows: \"Transitional Attack With Fire Showing Near the Entry Point\" stands beside \"Fire Showing Remote from The Primary Entry Point\" — different fire locations, different first water. A second FSRI series confirms the position question from the search side: in the Search & Rescue experiments, \"suppression, from either interior and exterior positions, was effective at reducing the thermal operating class for searching firefighters and the rate of thermal exposure increase to occupants\" — water from the position that reaches the fire compartment helps the search; water withheld on principle helps nothing. And the research line's own closing discipline, from its earliest summary forward: an attack may be commenced from the exterior to improve conditions — it must be finished inside (T4-E1/E2 are that finish, as the exam teaches them)."
      },
      {
        "id": "T4-F7",
        "head": "The standard-text tier.",
        "text": "The pairing's second tier is IFSTA Essentials of Fire Fighting 8e, fire-suppression chapters — the edition of record, held in the estate's IFSTA eLibrary well. (Chapter text not read in this drafting lane — see §6, claim marked UNVERIFIED-SOURCE; the pre-read pins the chapter locus from the eLibrary. No Essentials-specific wording is asserted anywhere in this draft — and the one chapter-level pin that exists in this neighborhood, Ch. 12 \"Tactical Ventilation\" from the Topics 1+2 pre-read, belongs to Topic 2's pairing and is not borrowed here.)"
      }
    ],
    "safetyFloor": "Two habits face each other across this pairing, and both appear only as recognition. The first is refusing exterior water on principle — \"we never fight it from the yard\" — a legacy rule that spends the reset T4-F2 and T4-F3 measured and leaves the interior crew to advance into unreset conditions; the panel prices it, it does not teach around it. The second, its mirror, is treating the exterior hit as the whole attack — flowing from the doorway and staying there while the fire re-grows behind the reset; the research's own line answers it (commenced outside, finished inside — T4-F6), and the exam half's definition (T4-E1: \"followed immediately by an interior attack\") is the same sentence in exam form. Between the two habits sits a third recognition: the crew downstream that feels steam arrive and concludes the fire was pushed onto them (T4-F4, explanation 2) — named here so the impression is read as steam and layering, not as evidence against the position the officer chose.",
    "hierarchy": "① Peer-reviewed research / joint position statements — UL FSRI fire-attack research program: Impact of Fire Attack Utilizing Interior and Exterior Streams on Firefighter Safety and Occupant Survival (Parts I–III; Part III full-scale experiments, 2018) · Governors Island experiments (UL · FDNY · NIST, 2012) as reported in UL's New Science and research summaries · UL FSRI Search & Rescue study (corroborating suppression-position finding) · ② Current standard text — IFSTA Essentials 8e, fire-suppression chapters (bank anchors cite NFPA 1010 §6.3.10) · ③ LOCAL — none ships in set 1 · ④ PRACTICE — none used."
  },
  {
    "slug": "pick-the-stream",
    "name": "Pick the Stream for the Fire You Have",
    "track": "Firefighter I",
    "fenceClass": "Currency",
    "fenceNote": "The exam-side divergence class: where the textbook's rule of thumb and the measured research part, the panel says so on its face and the answer key never moves.",
    "formCFamily": "Plan Lab (PlanFind)",
    "examAnchors": "FF-I Area 9 · streams & nozzles · ff1-108",
    "number": 5,
    "subtitle": "Smooth Bore, Fog, and Modern Fuels",
    "examProse": "The candidate answers from FF-I Area 6 (Hose, Water Supply & Fire Streams). The exam answers, unchanged, cited to the landed bank of record (`ff1-LANDED-BASELINE-2026-10-21.json`, LANDED-MANIFEST slot ff1, 150 items):",
    "examClaims": [
      {
        "id": "T5-E1",
        "head": "The smooth bore's advantage is reach and penetration.",
        "text": "Compared with an adjustable fog nozzle, a smooth-bore nozzle generally provides greater reach and penetration, with a solid stream that holds together over distance. The bank's own explanation carries the trade in the same breath: the solid stream stays coherent and punches into a fire compartment better than a broken fog pattern — at the cost of the fog nozzle's protective wide pattern and versatility — and closes: \"Choosing between them is a fire-attack decision, not a habit.\" (ff1-066, key A; citation of record: NFPA 1010 §6.3.10 (nozzles and streams).)"
      },
      {
        "id": "T5-E2",
        "head": "The two rated pressures are a matched pair.",
        "text": "The standard nozzle operating pressures taught for handlines are approximately 50 psi at a smooth-bore tip and 100 psi at a fog nozzle. The bank's explanation states what a mismatch buys: a fog tip run at smooth-bore pressure gives a broken, short stream; a smooth bore run at fog pressure gives a violent nozzle reaction for little extra reach — and the pump operator's friction-loss math starts from whichever of the two the nozzle team is holding. (ff1-073, key B; citation of record: NFPA 1010 §6.3.10 (nozzles and streams — operating pressures).)"
      },
      {
        "id": "T5-E3",
        "head": "\"Straight\" is not \"solid.\"",
        "text": "A fog nozzle adjusted to its narrowest pattern produces a straight stream — still a broken, hollow pattern of droplets, more compact than wide fog, but with less reach and penetration than a true solid stream from a smooth-bore tip. The bank's explanation names this the terminology trap students fail on: the names sound interchangeable and are not. (ff1-079, key C — anchor found by bank search beyond the topic sheet's named pair; citation of record: NFPA 1010 §6.3.10 (nozzles and streams — stream types).)"
      },
      {
        "id": "T5-E4",
        "head": "Flow is earned through the square law.",
        "text": "Friction loss rises with the square of the flow: double the flow through a line and friction loss increases roughly four times. The bank's explanation draws the operational consequence — small increases in flow demand big jumps in pump pressure, and stepping up to a larger-diameter line buys flow cheaply because diameter attacks the loss that flow creates. (ff1-072, key C — anchor found by bank search beyond the topic sheet's named pair; citation of record: NFPA 1010 §6.3 (water supply — friction loss principles).)"
      }
    ],
    "fieldClaims": [
      {
        "id": "T5-F1",
        "head": "The research program this pairing rests on.",
        "text": "UL FSRI's fire-attack study — Impact of Fire Attack Utilizing Interior and Exterior Streams on Firefighter Safety and Occupant Survival — was built in three parts: Part I: Water Distribution · Part II: Air Entrainment · Part III: Full-Scale Residential Fire Experiments. The selection question this topic teaches — which stream, at what flow, doing what to the compartment — is the question those three parts divide between them: where the water lands (I), what the stream does to the air (II), and what happens when both meet a real residential fire (III)."
      },
      {
        "id": "T5-F2",
        "head": "Where the water lands is a property of the stream and the angle (Part I, 2017).",
        "text": "The water-distribution experiments found that water distribution is dependent on hose stream type and stream elevation angle — and that deflecting the hose stream off the ceiling or walls during an indirect attack can be beneficial in surface cooling. The decision content: the same nozzle in the same hand puts water in different places at different angles, and a stream bounced off the compartment's surfaces can wet fuel a direct stream flies past. Selection is not only which tip — it is which stream state, aimed how, at the fuel you actually have. Part III, citing Part I, adds the steep-angle finding: a solid or straight stream applied at a steep angle, deflected off the ceiling, coats the most surfaces (Part III, §7.2)."
      },
      {
        "id": "T5-F3",
        "head": "On air entrainment, the two exam streams are peers (Part II, 2017).",
        "text": "The air-entrainment experiments compared the streams head to head and found no significant difference in air entrainment between the smooth-bore stream and the straight stream from a combination nozzle — and that nozzle pressure, flow rate, and line size did not significantly change air entrainment. What did raise entrainment was the stream breaking up: a broken stream pattern increased it, and moving the nozzle faster increased it too — a faster-worked stream breaks into more droplets (Part II, §6.5). What made little difference was the choice among movement patterns — the O, Z, n, and rapid patterns all entrained similarly. The street translation: if your worry is moving air, the smooth-bore-vs-fog argument is not where that worry lives — pattern brokenness and how fast the stream is worked are."
      },
      {
        "id": "T5-F4",
        "head": "The wide fog is the air-mover — measured independently (NIST, 2016).",
        "text": "NIST Technical Note 1938 (Willi, Madrzykowski & Weinschenk) ran seven series of experiments on four streams — straight, narrow fog, and wide fog from a combination nozzle, and a solid stream from a smooth bore — applied static, sweeping, and rotating. The wide fog stream caused the most air movement of any tested stream, reaching a maximum velocity of 2.6 m/s (5.8 mph) and a maximum air flow rate of approximately 9,000 cfm; the narrow fog followed; and the straight stream and the solid stream caused approximately the same amount of air movement — the same parity T5-F3 reports from the other program. TN 1938 adds the movement clause: the straight stream only caused air movement when it was applied in a moving pattern. Two independent programs, one decision: reach for the wide pattern knowing it is also a ventilation act, and do not credit either exam stream with an air advantage over the other."
      },
      {
        "id": "T5-F5",
        "head": "At the exam's own pressures, both nozzles knocked the fires down (the Coordinated Fire Attack acquired-structure series, reported 2020).",
        "text": "Across that series' residential experiments (20 + 13 acquired structures), 31 of 33 were knocked down and suppressed with a single 1¾-inch hoseline — flown either as a combination nozzle flowing 150 gpm at 50 psi nozzle pressure or a 7/8-inch smooth-bore nozzle flowing 160 gpm at 50 psi. The water actually used for primary suppression of those room-and-contents fires averaged 145 gallons ± 51, ranging from 73 to 256 gallons — inside a standard booster tank's capacity, though the study does not devalue securing a supply. Read the pairing against T5-E2: the experiments ran their smooth bores at the exam's 50 psi rating and achieved knockdown with both nozzle families. What the full-scale record does not contain is a pattern ideology — it contains flows, pressures, and water reaching the compartment early (the Part III record's own summary of the suppression sequence: cooling the gases, then cooling the surfaces of the fuel; where the fuel's surfaces were not sufficiently cooled, the fire could regrow). The flow \"target\" this panel teaches is therefore not a number a standard prints — it is the experimental one: enough flow, at the rated pressure, onto the fuel and its surfaces, early — and T5-E4's square law is the math that decides whether the flow you chose survives the trip down the line."
      },
      {
        "id": "T5-F6",
        "head": "Why the window shrank: modern fuels (2012).",
        "text": "The dynamics analysis behind the modern-fuel-load premise (Kerber, Fire Technology, 2012) records that residential fires have changed with larger homes, different geometries, increased synthetic fuel loads, and changing construction materials — and that in the comparison experiments, living-room fires reached flashover in less than 5 minutes where they used to take on the order of 30 minutes, with failure times of wall linings, windows, and interior doors also decreased. The selection consequence this panel teaches: the stream decision is made inside a compressed timeframe, against a fuel load that regrows fast when its surfaces are left hot (T5-F5) — which is why \"the tip we always run\" stopped being an acceptable answer. The fire you have sets the stream; the clock the fuels set is why the choice cannot wait for habit to make it."
      },
      {
        "id": "T5-F7",
        "head": "The standard-text tier.",
        "text": "The pairing's second tier is IFSTA Essentials of Fire Fighting 8e, fire-streams chapters — the edition of record, held in the estate's IFSTA eLibrary well. (Chapter text not read in this drafting lane — see §6, claim marked UNVERIFIED-SOURCE; the pre-read pins the chapter locus from the eLibrary. No Essentials-specific wording is asserted anywhere in this draft, and the standing pins from the Topics 1+2 pre-read — Ch. 5 \"Fire Dynamics\" · Ch. 12 \"Tactical Ventilation\" — do not cover this pairing's chapters and are not borrowed here.)"
      }
    ],
    "safetyFloor": "The less-safe habit this pairing exists to retire is nozzle selection by rig default — the tip that happens to be on the preconnect, run because it is there, in whichever pattern it was left in — together with its pressure cousin: flowing a pattern the pressure doesn't support (the fog tip at smooth-bore pressure producing the broken, short stream T5-E2's explanation names). In this panel both appear only as recognition: you will ride rigs whose default load was chosen by someone else's habit; here is what the default costs when the fire in front of you needed reach the pattern doesn't have, or protection the solid stream doesn't give — and here is the measured record (T5-F2–F5) for choosing on purpose instead. Neither habit is presented as a technique, a shortcut, or a department way, and the panel names the opposite misread too: the research record does not crown a tip — a crew that swaps one default for another has changed its habit, not made a decision.",
    "hierarchy": "① Peer-reviewed research / the experiments in their own reports — UL FSRI, Impact of Fire Attack Utilizing Interior and Exterior Streams on Firefighter Safety and Occupant Survival (Part I: Water Distribution · Part II: Air Entrainment · Part III: Full-Scale Residential Fire Experiments; technical-panel summary in Coordinated Fire Attack, Firehouse supplement, Sept 2020) · NIST Technical Note 1938 (2016) · Kerber, \"Analysis of Changing Residential Fire Dynamics,\" Fire Technology (2012) — findings print with their study years · ② Current standard text — IFSTA Essentials 8e, fire-streams chapters (bank anchors cite NFPA 1010 §6.3.10 / §6.3) · ③ LOCAL — none ships in set 1 · ④ PRACTICE — none used."
  },
  {
    "slug": "the-board-is-a-tool",
    "name": "The Board Is a Tool, Not a Ride",
    "track": "EMT",
    "fenceClass": "Currency — with the Judgment flag · ⚠ fence-closest",
    "fenceNote": "Currency class with the Judgment flag (§6.5 of the design): the scoop-and-run limb is recognition printing, and the practice-tier hospital-by-time claim prints as the field's contested question, never as a Desk answer.",
    "formCFamily": "Triage Lab (TriageSort)",
    "examAnchors": "EMT · scope & skills · emt-030 · emt-150",
    "number": 6,
    "subtitle": "Selective Spinal Motion Restriction",
    "examProse": "The candidate answers from the EMT bank (Scene Size-Up & Safety · Primary Assessment · Secondary Assessment). The exam answers, unchanged, cited to the landed bank of record (`emt-LANDED-BASELINE-2026-10-21.json`, LANDED-MANIFEST slot emt, 150 items). An honesty note the panel prints rather than hides: no landed EMT item keys the device choice itself — board or no board. The bank tests the gates that feed that decision: whether the mechanism earns suspicion, what is sequenced before any packaging, and whether the assessment is complete enough to decide on. The device decision is the field half's content, and the gap is named for the pre-read (§7.5) rather than papered over.",
    "examClaims": [
      {
        "id": "T6-E1",
        "head": "Mechanism is a determination, not a detail.",
        "text": "A roofer fell two stories — about 20 feet — onto grass; he is alert and complaining only of back pain. The keyed determination: a significant mechanism — anticipate spinal, pelvic, and internal injuries, request appropriate resources, and transport to a trauma center per protocol. The bank's explanation is explicit that the energy is in the fall, not in the landing surface or the first complaint: \"Back pain after that fall is a spinal injury until the trauma center says otherwise.\" This is the gate every SMR decision stands behind — suspicion is earned by mechanism before any device is discussed. (emt-073, key C; citation of record: National EMS Education Standards — Scene size-up; mechanism of injury; falls.)"
      },
      {
        "id": "T6-E2",
        "head": "The bleed outranks the board.",
        "text": "A motorcyclist has an arterial bleed spurting from his forearm and a suspected cervical spine injury; his partner is ready to apply a cervical collar and board. The keyed first action: control the catastrophic bleeding immediately (tourniquet) while the partner manually stabilizes the head — bleeding control does not wait for spinal precautions. The bank's explanation gives the doctrine its name — the modern XABC order — and its shape: spinal care is not skipped, it is sequenced; packaging him first \"lets him bleed out protected from a hypothetical injury.\" (emt-112, key A; citation of record: National EMS Education Standards — Trauma primary assessment (XABC); hemorrhage control.)"
      },
      {
        "id": "T6-E3",
        "head": "Mechanism earns the full assessment before any focused decision.",
        "text": "A restrained driver self-extricated from a high-speed rollover, complaining only of ankle pain, vitals normal, asking for \"just a splint.\" The keyed secondary assessment: a rapid trauma assessment — a full head-to-toe examination — because the mechanism can hide injuries his symptoms have not announced yet; normal vitals \"describe compensation, not the absence of bleeding.\" The decision content: packaging and disposition decisions made on a focused exam of a significant mechanism are decisions made on partial information. (emt-117, key D — anchor found by bank search beyond the topic sheet's named item; citation of record: National EMS Education Standards — Secondary assessment; rapid vs. focused trauma assessment.)"
      }
    ],
    "fieldClaims": [
      {
        "id": "T6-F1",
        "head": "The name changed because the claim changed.",
        "text": "The governing instrument is the 2018 joint position statement — Spinal Motion Restriction in the Trauma Patient, issued jointly by the American College of Surgeons Committee on Trauma (ACS-COT), the American College of Emergency Physicians (ACEP), and the National Association of EMS Physicians (NAEMSP) (Fischer et al., Prehospital Emergency Care, 2018). Its opening consensus points set the frame this whole panel teaches inside: unstable spinal column injuries can progress to severe neurological injury in the presence of excessive movement — the risk is real — and current techniques limit or reduce undesired motion but do not provide true spinal immobilization, which is why the term \"spinal motion restriction (SMR)\" has gained favor over \"spinal immobilization.\" The goal, in the statement's words, is to minimize unwanted movement of the potentially injured spine. A candidate who learns \"restriction, not immobilization\" has learned the decision posture: enough motion control to protect, no more device than the indications earn."
      },
      {
        "id": "T6-F2",
        "head": "Whether SMR is owed — the indications, and the profile that owes none.",
        "text": "The statement's indications for SMR following blunt trauma are five: (1) acutely altered level of consciousness (e.g., GCS <15, evidence of intoxication) · (2) midline neck or back pain and/or tenderness · (3) focal neurologic signs and/or symptoms (e.g., numbness or motor weakness) · (4) anatomic deformity of the spine · (5) distracting circumstances or injury (long bone fracture, degloving or crush injuries, large burns, emotional distress, communication barrier, or any similar injury that impairs the patient's ability to contribute to a reliable examination). NAEMSP's companion statement states the corollary as a decision rule in its own five elements: spinal immobilization is not recommended for the patient who presents with GCS 15, no spine tenderness or anatomic abnormality, no neurologic complaints or deficits, no intoxication, and no distracting injury — alertness rides inside the GCS 15 element, as the statement prints it. Read the pair as one instrument: the indications are a checklist a provider reads, not a mechanism reflex — T6-E1's significant mechanism earns the assessment (T6-E3) that the checklist is then applied to; it does not itself board anyone."
      },
      {
        "id": "T6-F3",
        "head": "When SMR is owed, the board is one device among several — and the cot is a device.",
        "text": "The statement's third consensus point: SMR \"may also be achieved by use of a scoop stretcher, vacuum splint, ambulance cot, or other similar device to which a patient is safely secured\" — backboards are named as the historical instrument, not the required one. When SMR is employed, the statement holds that it should apply to the entire spine (noncontiguous injuries), names an appropriately sized cervical collar as a critical component of SMR whenever SMR is employed, describes the remainder of the spine as stabilized by keeping the head, neck, and torso in alignment on a long backboard, a scoop stretcher, a vacuum mattress, or an ambulance cot — and records that SMR cannot be properly performed with a patient in a sitting position. Every clause of that is a decision this panel teaches — which surface, how much restriction, whether the position itself defeats the purpose — and none of it is a fitting, strapping, or securing instruction, which is the stations' content and stays there (§1)."
      },
      {
        "id": "T6-F4",
        "head": "The board's role: a tool for the move, not the ride.",
        "text": "The joint statement assigns the rigid devices their job in its transfer points: all patient transfers create potential for unwanted displacement, and a long spine board, scoop stretcher, or vacuum mattress is recommended to assist with patient transfers; once a patient is safely positioned on an ambulance cot, transfer or extrication devices may be removed where enough trained personnel are present to minimize movement during removal — with the weighing stated honestly (if transport time is expected to be short, it may be better to ride on the device and remove it at the hospital), and SMR maintained on the cot, collar in place, if the device comes off in the field. Hospitals, in turn, should be prepared to remove patients from a backboard, scoop, or vacuum mattress as soon as possible after arrival. The role's street name — the backboard as primarily an extrication device — comes from the UK/PHECC consensus language, not from a NAEMSP sentence; the NAEMSP-side support for the same role is its resource document's: White et al. call the board \"a useful spinal protection tool during extrication,\" and the joint statement's transfer points above assign the device exactly that job. NAEMSP's reason, in the statement's own words: \"Long backboards are commonly used to attempt to provide rigid spinal immobilization among EMS trauma patients. However, the benefit of long backboards is largely unproven. The long backboard can induce pain, patient agitation, and can cause respiratory compromise. Additionally, long backboards can decrease tissue perfusion at pressure points, leading to the development of pressure ulcers. Utilization of backboards for spinal immobilization during transport should be judicious, so that the potential benefits outweigh the risks.\" For children the joint statement adds the time clause: minimize the time on backboards, with vacuum mattress or padding considered as adjuncts where time on the device will be prolonged. The title of this topic is that paragraph compressed: the board earns its keep in the extrication and the transfer; the ride belongs to the cot."
      },
      {
        "id": "T6-F5",
        "head": "The penetrating-trauma exception.",
        "text": "The joint statement's ninth point is one sentence: \"There is no role for SMR in penetrating trauma.\" Its reference list carries the evidence the point rests on — the penetrating-trauma immobilization literature (Haut et al., Journal of Trauma, 2010, \"Spinal immobilization in penetrating trauma: more harm than good?\") and the Eastern Association for the Surgery of Trauma's practice management guideline on prehospital spine immobilization/SMR in penetrating trauma (Velopulos et al., 2018). The decision content for the EMT cohort: in penetrating trauma the immobilization reflex is not caution, it is delay — the life threats (T6-E2's sequencing, at its sharpest) are the whole call, and no board decision is owed. (No standalone mortality figure is printed in this panel; if one is ever proposed, it pins against the statement's reference list at Eric's pass — §7.4.)"
      },
      {
        "id": "T6-F6",
        "head": "The Registry era agrees — the terminology the exam now lives in.",
        "text": "The National Registry's own definition, as published by NREMT: \"Spinal motion restriction is defined as attempting to maintain the spine in anatomic alignment and minimizing gross movement irrespective of adjuncts or devices\" — a definition of a goal, pointedly not of a device. The National EMS Scope of Practice Model has likewise updated its terminology from spinal immobilization to spinal motion restriction, and a 2025 ILCOR scoping review of SMR for possible traumatic cervical spine injury records the landscape the statements created: \"a widespread deadoption has occurred, with Emergency Medical Service protocols eliminating or limiting the use of the long spine board and terminology shifting from 'spinal immobilization' to 'spinal motion restriction.'\" The currency point for the candidate: the joint statement is not a dissent from the exam's world — it is the position the exam's own instruments have been converging on, and the older board-everyone framing survives mainly as the habit §3 names."
      },
      {
        "id": "T6-F7",
        "head": "The standard-text tier.",
        "text": "The pairing's textbook tier is the AAOS Emergency Care and Transportation of the Sick and Injured line — the EMT standard text — held against the National EMS Education Standards, the exam basis named on this pairing's own bank citations (T6-E1–E3). (Text not read in this drafting lane — see §6, claim marked UNVERIFIED-SOURCE; the pre-read pins the edition of record and the spinal-chapter locus before any text-specific wording prints. No AAOS wording is asserted anywhere in this draft.)"
      }
    ],
    "safetyFloor": "The less-safe habit this pairing exists to retire is board-everyone: the legacy reflex that straps every trauma patient to a long board by default — mechanism plus habit, no indications read. Per the topic of record, that habit is taught in this panel as recognition only: you will ride with crews for whom the board comes out before the assessment does; here is what the default costs, in the governing statement's own findings — pain and agitation induced, breathing restricted, tissue perfusion decreased at pressure points toward pressure injury (T6-F4) — spent on patients a majority of whom the indications read would never have boarded (T6-F2), on a device whose benefit the statement calls largely unproven. It is never presented as a technique, a shortcut, or a department way. The equal and opposite misread is also named as recognition: selective is not never — the statement's first consensus point is that unstable injuries progress with excessive movement, its indications list is real, and a patient who meets it is owed restriction done properly. The discipline this panel teaches is the read, in both directions.",
    "hierarchy": "① Joint position statements — ACS-COT / ACEP / NAEMSP, Spinal Motion Restriction in the Trauma Patient — A Joint Position Statement (Fischer et al., Prehospital Emergency Care, 2018), with NAEMSP's EMS Spinal Precautions and the Use of the Long Backboard (the NAEMSP/ACS-COT position statement, Prehospital Emergency Care 2013;17(3):392–393 — the 2013 text NAEMSP posted in August 2018, not a 2018 update; resource document: White, Domeier & Millin, Prehospital Emergency Care 2014;18(2):306–314) behind it · ② National standard / exam basis — National EMS Education Standards (current edition — the basis the pairing's bank items cite), with the NREMT definition of SMR and the National EMS Scope of Practice Model's terminology as the era's instruments · ③ LOCAL — the member's own agency protocol occupies this tier; the panel names the slot and prints no department's SOP · ④ PRACTICE — none used."
  },
  {
    "slug": "oxygen-is-a-drug",
    "name": "Oxygen Is a Drug With a Dose",
    "track": "EMT",
    "fenceClass": "Currency",
    "fenceNote": "The exam-side divergence class: the post-arrest band prints at the settled figure of record (90–98%, AHA 2025), and the answer key never moves.",
    "formCFamily": "Jump-Kit Lab (JumpKitGame)",
    "examAnchors": "EMT · oxygen therapy · emt-014",
    "number": 7,
    "subtitle": "Titration, Not Habit",
    "examProse": "The candidate answers from the EMT bank — Primary Assessment and Patient Treatment & Transport (the pairing of record). The exam answers, unchanged, cited to the landed bank of record (`emt-LANDED-PARITY-2026-10-27.json`, LANDED-MANIFEST slot emt, 150 items):",
    "examClaims": [
      {
        "id": "T7-E1",
        "head": "High-flow oxygen belongs to the patient working to breathe with a low number.",
        "text": "Of four patients, the one who most needs high-flow oxygen by nonrebreather mask right now is the man in a tripod position, respiratory rate 30, SpO₂ 89% on room air. The bank's own explanation carries the whole titration logic in one item: tripod positioning, a rate of 30, and 89% is significant hypoxemia with increased work of breathing — that is the high-flow patient — while the woman with mild chest tightness at 95% calls for low-flow titration, not a mask at 15 liters, and the patients at 99% and 100% have no hypoxemia to treat at all. (emt-081, key C; citation of record: National EMS Education Standards — Oxygen therapy; respiratory assessment.)"
      },
      {
        "id": "T7-E2",
        "head": "The ACS item itself says \"oxygen as needed.\"",
        "text": "A 58-year-old man with crushing substernal pressure radiating to the jaw, nausea and sweating, BP 128/82, no allergies: along with oxygen as needed and rapid transport, the EMT-level medication is chewable aspirin, 162–325 mg. The bank's explanation: textbook acute coronary syndrome; chewed aspirin given early — not allergic, hasn't just taken it — is the intervention that changes outcomes because it limits clot growth; nitroglycerin may follow under protocol. The exam's own stem frames oxygen in ACS as a titrated drug, not a standing order — the field half below is that framing's evidence. (emt-010, key D; citation of record: AHA Guidelines (2025) — Acute coronary syndromes.)"
      },
      {
        "id": "T7-E3",
        "head": "Sometimes the correct dose is zero.",
        "text": "A stroke patient, alert, breathing comfortably 16 times a minute, SpO₂ 97% on room air, gets no supplemental oxygen — monitor the saturation and titrate oxygen only if it falls. The bank's explanation opens with the sentence this topic is named for: \"Oxygen is a drug with a dose, and this patient's dose is zero\" — at 97% his blood is already saturated, excess oxygen in stroke is associated with worse outcomes, and the modern rule is to titrate to need, treating hypoxia when it exists. Routine high-flow and the precautionary cannula both dose a patient whose numbers never asked for it. (emt-121, key D; citation of record: National EMS Education Standards — Stroke care; oxygen titration.)"
      },
      {
        "id": "T7-E4",
        "head": "The hypoxic COPD patient is owed oxygen — the full dose.",
        "text": "A 67-year-old man with COPD, leaning forward on his knees, speaking in two-word sentences, rate 26, pale and sweaty, SpO₂ 88% on room air: the first treatment action is oxygen by nonrebreather mask at 15 L/min. The bank's explanation: he is in respiratory distress but still ventilating — moving air with increased work — so the move is high-concentration oxygen and transport, sitting upright; laying him flat and coaching his rate down both delay oxygen to a hypoxic patient, and he does not need assisted ventilations while his own breathing is adequate. (emt-001, key B — anchor found by bank search beyond the topic sheet's named set; citation of record: National EMS Education Standards — Airway, Respiration & Ventilation.)"
      },
      {
        "id": "T7-E5",
        "head": "Post-ROSC, the target is a band, not a flood.",
        "text": "After return of spontaneous circulation in a 70-year-old who remains unresponsive, pulse 88, respirations 8 per minute, the priorities include supporting her ventilations and titrating oxygen to an SpO₂ of about 90–98%. The bank's explanation: after ROSC the brain is injured and fragile — support breathing, titrate oxygen to normal levels; the current AHA post-ROSC target is an SpO₂ of 90–98%, prolonged SpO₂ of 100% on high-flow oxygen is associated with worse outcomes, and hyperventilating her blows off CO₂ and drops cerebral blood flow. Placing her on a nonrebreather at 15 L/min regardless of her SpO₂ — \"more oxygen is always safer after an arrest\" — is the item's named wrong answer. (emt-014, key A — anchor found by bank search; citation of record: AHA Guidelines (2025) — Post–cardiac arrest care.)"
      },
      {
        "id": "T7-E6",
        "head": "Mild hypoxemia gets a matched, low dose.",
        "text": "A 61-year-old woman with chest discomfort, alert, speaking in full sentences, rate 18, SpO₂ 92% on room air: the most appropriate delivery is a nasal cannula at 2–4 L/min, titrated to her response and SpO₂. The bank's explanation: breathing adequately with mild hypoxemia — the match is low-flow oxygen by cannula, titrated to effect; the nonrebreather is for significant hypoxemia and distress she does not have, \"modern teaching titrates oxygen rather than flooding every chest complaint,\" and withholding oxygen at 92% with symptoms undertreats her. (emt-059, key A — anchor found by bank search; citation of record: National EMS Education Standards — Oxygen therapy; AHA Guidelines (2025) — ACS guidance.)"
      }
    ],
    "fieldClaims": [
      {
        "id": "T7-F1",
        "head": "The governing instrument, and what changed.",
        "text": "The field half rests on the 2025 ACC/AHA/ACEP/NAEMSP/SCAI Guideline for the Management of Patients With Acute Coronary Syndromes (Rao et al., Journal of the American College of Cardiology, published online Feb 27, 2025; copublished in Circulation 2025;151:e771–e862). Its §4.1, Oxygen Therapy, carries oxygen's standing in ACS as a two-recommendation structure — a duty below a threshold and an affirmative no-benefit finding above it (T7-F2). The legacy reflex this topic retires — oxygen for every chest pain, at the mask's full flow, because it cannot hurt — is the practice that structure replaced."
      },
      {
        "id": "T7-F2",
        "head": "The recommendation pair (§4.1, read verbatim).",
        "text": "Recommendation 1 (Class 1, Level C-LD): \"In patients with ACS and confirmed hypoxia (oxygen saturation <90%), supplemental oxygen to increase oxygen saturations to ≥90% is recommended to improve myocardial oxygen supply and decrease anginal symptoms.\" Recommendation 2 (Class 3: No Benefit, Level A): \"In patients with ACS and oxygen saturations ≥90%, routine administration of supplemental oxygen is not recommended because it does not improve cardiovascular outcomes.\" Read the pair as one rule: below 90%, oxygen is owed — a Class 1 duty, dosed to bring the saturation to at least 90%. At or above 90%, routine oxygen is not neutral — it carries the guideline's strongest negative class, No Benefit, at its highest evidence level. The dose decision is made against the number, in both directions."
      },
      {
        "id": "T7-F3",
        "head": "Why Class 3: the trial record (§4.1 supportive text).",
        "text": "The guideline's synopsis names the evidence shape: randomized trials enrolling MI patients without hypoxia showed no clinical benefit from routine oxygen (6 L/min) and raised concern it may increase myocardial injury via vasoconstriction and oxidative stress; a systematic review and meta-analysis in acutely ill adults suggested worse short- and long-term mortality with liberal versus conservative oxygen; and the oxygenation–outcome relationship appears U-shaped, with the lowest mortality at an SpO₂ of 94% to 96% at presentation — while the trials were unable to define an optimal target range. The two named trials: AVOID — 8 L/min in STEMI patients with SpO₂ ≥94%: no benefit, with a possible increase in myocardial injury and infarct size. DETO2X-AMI — routine oxygen at 6 L/min in 6,629 patients with suspected MI and SpO₂ ≥90%: no reduction in 1-year all-cause mortality or rehospitalization with MI. The street translation: 100% is not the safe end of the dial — it is past the bottom of the U."
      },
      {
        "id": "T7-F4",
        "head": "Post-ROSC: 100% only until you can measure, then titrate to the band.",
        "text": "The 2025 AHA post–cardiac arrest care update carries the same dose logic into the post-arrest patient: 100% FiO₂ initially, until a reliable SpO₂ or PaO₂ can be measured (Class 1), then titrate to an SpO₂ of 90–98% (PaO₂ 60–105 mm Hg) (Class 2a), avoiding hypoxemia throughout. That is T7-E5's exam band stated as a sequence: the unmeasured post-ROSC patient is not under-dosed by the initial 100% — the dose error is leaving it there once the number exists. (Read-state note: this claim was read first-hand in the published summary of the 2025 AHA post–cardiac arrest care guideline update; the primary-document pin is handed to the pre-read at §7.1, and the topic of record's own \"94–98%\" figure is flagged as a discrepancy at §7.2 — not smoothed here.)"
      },
      {
        "id": "T7-F5",
        "head": "The operating form: oxygen charted like a drug, because it is one.",
        "text": "What titration looks like on the street, assembled from the sources above: an indication (a saturation below the presentation's floor — the reading, not the complaint), a dose (device and flow chosen to the gap: cannula liters for the mild gap of T7-E6, the mask for the significant hypoxemia of T7-E1/T7-E4), a target (the band the presentation carries — ≥90% in ACS per T7-F2, 90–98% post-ROSC per T7-F4, zero for the normoxic stroke patient of T7-E3), and reassessment (the number re-checked after the dose, the dose adjusted to the number). The COPD presentation runs on the same form with the exam item's own content: the patient of T7-E4 is hypoxic and working — oxygen is owed, at the concentration his distress keys — and the dose is then titrated against his re-checked saturation like any other drug's. No COPD-specific target band prints in this panel: no source in this pairing's hierarchy stating one was read in this lane, and the figure does not enter by habit (§7.3)."
      },
      {
        "id": "T7-F6",
        "head": "The standard-text tier.",
        "text": "The pairing's second tier is the National EMS Education Standards — the exam basis the bank's own citations name (T7-E1, T7-E3, T7-E4, T7-E6). (Standards text not read in this drafting lane — see §6, claim marked UNVERIFIED-SOURCE; no Standards-specific wording beyond the bank's printed citation strings is asserted anywhere in this draft.)"
      }
    ],
    "safetyFloor": "The less-safe habit this pairing exists to retire is the 15 L/min reflex — the nonrebreather at full flow for every chest pain, every stroke, every post-arrest patient, applied because the mask is what the kit opens to and because oxygen \"can't hurt.\" T7-F2 and T7-F3 are its measured refutation: above the threshold the guideline classes routine oxygen No Benefit at Level A, and the trial record ties the flood to possible harm. In this panel the reflex appears only as recognition: you will ride rigs and inherit scenes where the mask is already on at 15 before the first saturation is read; here is the number the dose should have waited for, and the class/target structure that decides it. The panel names the opposite misread with equal weight: withholding oxygen from a hypoxic patient out of hypoxic-drive caution — the COPD patient of T7-E4 is owed oxygen at 88% and working, and delay dressed as caution is the same error with the sign reversed. Neither habit is presented as a technique, a shortcut, or a department way; the dose is decided by the reading, in both directions, every time.",
    "hierarchy": "① Guideline of record — 2025 ACC/AHA/ACEP/NAEMSP/SCAI Guideline for the Management of Patients With Acute Coronary Syndromes (Rao et al., JACC, 2025; DOI 10.1016/j.jacc.2024.11.009), §4.1 Oxygen Therapy — drafted against the guideline document itself · with the AHA's 2025 post–cardiac arrest care update for the post-ROSC limb (T7-F4) · ② National EMS Education Standards (the exam basis the bank citations name) · ③ LOCAL — none ships in set 1 · ④ PRACTICE — none used."
  },
  {
    "slug": "reading-smoke",
    "name": "Reading Smoke Is Reading the Fire",
    "track": "Firefighter I",
    "fenceClass": "Judgment",
    "fenceNote": "The divergence is in the judgment the situation demands, not in a fact: the cue system prints as PRACTICE under its author's own name, and the science floor prints beneath it.",
    "formCFamily": "Size-Up Lab",
    "examAnchors": "FF-I Area 4 · fire behavior · ff1-116",
    "number": 8,
    "subtitle": "",
    "examProse": "The candidate answers from FF-I Area 2 (Fire Behavior). The exam answers, unchanged, cited to the landed bank of record (`ff1-LANDED-BASELINE-2026-10-21.json`, LANDED-MANIFEST slot ff1, 150 items):",
    "examClaims": [
      {
        "id": "T8-E1",
        "head": "Smoke has four attributes, and velocity is the one that reports the engine.",
        "text": "Reading smoke from outside a burning building, the four attributes firefighters assess are volume, velocity (pressure), density, and color — and of these, velocity is most useful because it indicates the rate of heat release inside and helps locate the fire: fast, turbulent smoke under pressure signals a hot, well-involved fire close to that opening. The bank's own explanation: \"Smoke is the fire's exhaust, and its behavior reports the engine\" — lazy, wispy smoke suggests an early or distant fire, dense smoke pumping under pressure means a large heat release is driving it, and the opening nearest the fastest smoke is usually nearest the fire; velocity cannot name the room or the fuel, and color and density speak more to fuel and stage, which is why all four attributes are read together rather than any one alone. (ff1-025, key B; citation of record: NFPA 1010 §6.3 (fire behavior — reading smoke).)"
      },
      {
        "id": "T8-E2",
        "head": "The closed-up room's smoke picture is a warning, and its name is backdraft.",
        "text": "A room closed up and burning with limited ventilation — dense black smoke under pressure, little visible flame, smoke-stained windows, air being pulled inward at small gaps — shows the warning signs of a backdraft when oxygen is suddenly introduced. The bank's explanation: a ventilation-limited fire leaves the compartment full of heated, fuel-rich gases starved of oxygen; opening the wrong door or breaking the wrong window feeds it air all at once and the mixture can ignite explosively; the correct response is coordinated ventilation and charged lines before or as openings are made, never a lone, unannounced entry. (ff1-015, key B — anchor found by bank search beyond the topic sheet's named item; citation of record: NFPA 1010 §6.3 (fire behavior — ventilation-limited fires).)"
      },
      {
        "id": "T8-E3",
        "head": "The neutral plane is the gauge, read at every opening.",
        "text": "The neutral plane inside a burning compartment is the boundary between the hot, rising gas layer above and the cooler air below — and a neutral plane that drops lower means conditions are worsening. The bank's explanation: at a doorway or vent, hot gases leave above the neutral plane while fresh air enters below it; a high neutral plane with a thin smoke layer means a manageable fire, while a plane sinking toward the floor means the compartment is filling with heat and fuel-rich gas and tenability is disappearing — \"a working gauge, read at every opening.\" (ff1-021, key C — anchor found by bank search; citation of record: NFPA 1010 §6.3 (fire behavior — smoke and gas movement).)"
      }
    ],
    "fieldClaims": [
      {
        "id": "T8-F1",
        "head": "The science floor: the read is instrumented, not folklore.",
        "text": "UL FSRI's flow-path research program — the Governors Island residential experiment series and the Coordinated Fire Attack and Search & Rescue experiment series that followed it — put instruments on the flows this panel teaches members to read: what moves at each opening, in which direction, at which level, and how the picture changes when an opening is made or closed. The field claims below divide the way the topic entry divides them: the measured flow-path record (T8-F2–F4) is the floor; the practitioner craft that names the read (T8-F5–F7) prints as PRACTICE, labeled, and never borrows the floor's authority."
      },
      {
        "id": "T8-F2",
        "head": "At an opening, the flow runs both ways — exhaust above, intake below.",
        "text": "Across the experiment series, openings to a working compartment established bidirectional flow: hot products of combustion exhausted through the upper portion of the opening while fresh air was entrained through the lower portion — measured at windows and doorways alike in the Coordinated Fire Attack and Search & Rescue experiments. And the flow re-draws itself when the openings change: in the two-story series, opening the front door converted it to a unidirectional intake, made the stairwell the intake leg of the flow path, and fire growth followed the more efficient exchange. This is T8-E3's neutral plane with instruments on it: the plane the exam teaches as a definition is, on the street, the visible seam between the fire's exhaust and its air supply — and which openings are running bidirectional, and which have flipped to intake-only, is the map of where the fire is drawing from and pushing to."
      },
      {
        "id": "T8-F3",
        "head": "The ventilation-limited read: less smoke can mean a worse fire.",
        "text": "In the horizontal-ventilation experiment series (the Governors Island-era work, synthesized by Kerber, UL FSRI, 2014), a recurring event: once the fire became ventilation limited, the smoke being forced out of the gaps of the houses greatly diminished or stopped altogether — from which the research's own size-up consideration reads: no smoke showing during size-up should increase awareness of the potential conditions inside. The companion sign at the door: smoke tunneling and rapid air movement through the front door — a rapid in-rush of air, a tunneling effect, once the front door is opened — could indicate a ventilation-limited fire. Read against T8-E2: the exam's backdraft picture (smoke under pressure, air pulled inward at gaps) and the experiments' quiet house are the same compartment at different moments — a fuel-rich fire waiting on air, whose smoke behavior understates it precisely when it is most dangerous to feed."
      },
      {
        "id": "T8-F4",
        "head": "Every opening you make is a new flow path — so the read comes before the opening.",
        "text": "The same synthesis states the flow-path rule flatly: every new ventilation opening provides a new flow path to the fire, and vice versa — and its companion: forcing the front door is ventilation; forcing entry must trigger the thought that air is being fed to the fire and the clock is ticking. The judgment this topic teaches sits exactly there: the smoke read is taken from the openings that exist before the crew changes them, because the first opening the crew makes re-draws the path the smoke was reporting — the read and the vent order are one decision, sequenced read-first."
      },
      {
        "id": "T8-F5",
        "head": "PRACTICE — the four attributes, and the one observation that matters most.",
        "text": "Fire Engineering's smoke-reading account (Dodson) frames what is being read: smoke leaving a structure is an aggregate of solids, aerosols, and fire gases — toxic, flammable, and volatile — and \"hot smoke is extremely flammable and will ultimately dictate fire behavior\"; smoke ignites on two triggers, the right temperature and the right mixture, and ignition of pressurized smoke produces an explosive surge, after which the fire spreads with the smoke flow. The read itself runs on the exam's four attributes (T8-E1) — volume, velocity as an indicator of pressure, density, color — and the account names its key observation: turbulent versus laminar flow is the most important smoke observation — turbulent flow means radiant heat feedback, a compartment that can absorb no more heat, a flashover precursor; laminar flow means the box is still absorbing. (Labeled PRACTICE wherever it prints, per the topic of record.)"
      },
      {
        "id": "T8-F6",
        "head": "PRACTICE — velocity locates, density carries.",
        "text": "The same account's location rule: compare smoke velocity at like-size openings — the faster smoke is closer to the fire; in its street form, find the fastest smoke from the smallest opening — that's where the fire is — and smoke's travel direction is always away from the fire (read at hallway intersections: if smoke is coming from behind you, the fire is behind you). Density is read as thickness, and thickness is fuel load and fuel continuity — how much fuel the smoke is laden with, and therefore how far a flashover or spread event will carry; and smoke showing with uniform color and velocity from multiple openings reads as a concealed or deep-seated fire, not several fires. (Labeled PRACTICE.)"
      },
      {
        "id": "T8-F7",
        "head": "PRACTICE — the color read, and \"black fire.\"",
        "text": "The account's color dictionary, read against stage and fuel: white is moisture and early heating — white smoke with its own push has traveled distance, lazy white is early-stage; tan/brown is wood products; brown smoke issuing from structural spaces — studs, joists, OSB, LVL — reads as a contents fire transitioning to a structural fire, a collapse warning; gray is plastics and painted surfaces; black is hotter, and thin black smoke at high velocity is flame-pushed — the fire is nearby. And the limiting case, named in the account as \"black fire\": high-volume, turbulent, ultra-dense, black smoke — which can exceed 1,000 °F, on the edge of autoignition and flashover — to be treated as flame: vent and cool. (Labeled PRACTICE.)"
      },
      {
        "id": "T8-F8",
        "head": "The standard-text tier.",
        "text": "The pairing's second tier is IFSTA Essentials of Fire Fighting 8e, fire-behavior chapters — the edition of record, held in the estate's IFSTA eLibrary well. (Chapter text not read in this drafting lane — see §6, claim marked UNVERIFIED-SOURCE. Prior-record note, cited as prior record and not as this lane's read: the Topics 1+2 pre-read pinned the 8e's fire-behavior text at chapter level as Chapter 5, \"Fire Dynamics\", from IFSTA's own product page (ISBN 9780879398316) — the 8e carries no chapter titled \"Fire Behavior,\" and earlier-edition chapter numbering must never be substituted. No Essentials-specific wording is asserted anywhere in this draft.)"
      }
    ],
    "safetyFloor": "The less-safe habit this pairing exists to retire is flame-watching with a two-word smoke vocabulary — the size-up that reports \"heavy smoke showing\" and waits for visible fire to learn anything, as if smoke were weather instead of the fire's exhaust. Dodson's framing (T8-F5) is the refutation: the smoke is flammable, volatile product on the move, and its behavior dictates the fire's — a crew that reads only flame is reading the fire one event behind. In this panel the habit appears only as recognition: you will hear \"heavy smoke\" and \"light smoke\" on the radio and in the yard; here are the four attributes those two words are standing in for, and the measured record for reading them instead. The panel names the opposite misread too: treating a quiet house as a small fire — T8-F3's ventilation-limited compartment can show almost nothing while holding the worst conditions on the block, and the absence of smoke is itself a reading, not an all-clear. Neither habit is presented as a technique, a shortcut, or a department way, and nothing in this section teaches an entry, a vent, or an order — it teaches what the smoke was already saying.",
    "hierarchy": "① UL FSRI flow-path research (the science floor) — the Governors Island residential flow-path/horizontal-ventilation experiment series, as synthesized in Kerber, \"Bringing Science to the Street: UL and Firefighter Safety Research\" (UL FSRI, 2014), with the Coordinated Fire Attack and Search & Rescue experiment series' flow reporting · ② IFSTA Essentials of Fire Fighting 8e, fire-behavior chapters (bank anchors cite NFPA 1010 §6.3) · ③ LOCAL — none ships in set 1 · ④ PRACTICE: Fire Engineering, David W. Dodson, \"The Art of Reading Smoke\" (Sept 1, 2005; the velocity material is the article's own \"Velocity\" section) — *face note, corrected at the pre-read: the topic of record named the PRACTICE source as \"Reading the Fireground: Tactical Comprehension\"; that article EXISTS (Walter Lewis, Fire Engineering, Mar 27, 2025) and is a decision-making essay containing no smoke content — the wrong article. The PRACTICE source of record is Dodson's article, and every PRACTICE claim in this draft pins to it verbatim — labeled PRACTICE wherever it prints.*"
  },
  {
    "slug": "the-4-ls",
    "name": "The 4 Ls",
    "track": "Firefighter I",
    "fenceClass": "Judgment",
    "fenceNote": "The divergence is in the judgment the determinations demand, not in a fact: the framework prints as the Desk's own coinage over Topic 8's certified evidence layer, consumed by reference — and where a determination and the evidence part, the panel names the seam and the evidence stands.",
    "formCFamily": "Size-Up Lab",
    "examAnchors": "FF-I Areas 1 + 3 · incident priorities · building construction · ff1-011 · ff1-027 · Topic 8 claims T8-E1 · T8-E3, consumed by reference",
    "number": 12,
    "subtitle": "Four Determinations, In Order",
    "examProse": "The candidate answers from FF-I Area 1 (Fire Department Organization & Communication) + Area 3 (Building Construction). The exam answers, unchanged, cited to the landed bank of record (`ff1-LANDED-LENPARITY-2026-10-31.json`, LANDED-MANIFEST slot ff1, 149 items). Two of the four determinations — LIFT and LOCATION — take their exam ground from Topic 8's certified claims, consumed by reference under the 4 Ls packet's evidence-layer gate: their claims below name the provenance and repeat none of its text.",
    "examClaims": [
      {
        "id": "T12-E1",
        "head": "Life safety is the first incident priority — the exam's order is the framework's first question.",
        "text": "The bank's priorities item asks for the three incident priorities in their correct sequence, and the key stands: life safety, incident stabilization, then property conservation — life safety, of occupants first and then firefighters, outranks everything. That ordering is why the framework's first determination is LIFE: before any smoke is interpreted, the size-up files the life state the exam already told you outranks the rest of the incident. (ff1-011, key A; citation of record: NFPA 1010 §6.1 — incident priorities.)"
      },
      {
        "id": "T12-E2",
        "head": "LIFT's exam ground stands in Topic 8 — consumed by reference, never repeated.",
        "text": "The evidence this determination reads — the smoke attributes and the place of velocity among them — is certified in Topic 8's first exam claim (T8-E1, anchored at ff1-025, key B; citation of record: NFPA 1010 §6.3 — fire behavior, reading smoke). Under the packet's evidence-layer gate, this panel consumes that claim by reference and restates none of it. What this topic adds is the filing: the column's read is the second determination — taken after LIFE, before LAYOUT — and it is filed as a statement about the fire's heat, not as a statement about a room."
      },
      {
        "id": "T12-E3",
        "head": "Construction class is exam knowledge before it is a street read.",
        "text": "The bank's construction item keys the most common residential construction — a wood frame with no inherent fire resistance — as Type V, wood frame: the structure itself is fuel, and the class bounds how much fire involvement the building tolerates before structural failure. The LAYOUT determination files construction first among its facts for exactly that reason: the class is answered from the book before it is read off the building. (ff1-027, key A; citation of record: NFPA 1010 §6.3 — building construction types.)"
      },
      {
        "id": "T12-E4",
        "head": "LOCATION's exam ground stands in Topic 8 — the gauge claim, by reference.",
        "text": "The opening-by-opening evidence this determination is filed from is certified in Topic 8's third exam claim (T8-E3, anchored at ff1-021, key C; citation of record: NFPA 1010 §6.3 — fire behavior, smoke and gas movement), and this panel consumes it by reference under the same gate as T12-E2. What this topic adds is the position: LOCATION files last of the four, because the seat is not read from any single opening — it is the determination the first three exist to discipline: the life state held open, the column read as heat evidence, the building's arrangement stated — and only then the seat claimed, from the whole record and not from the first showing."
      }
    ],
    "fieldClaims": [
      {
        "id": "T12-F1",
        "head": "Four questions, out loud, in order — the Desk's own framework.",
        "text": "The framework is the Desk's own coinage: no fire-service framework in the searched literature carries these four terms, and this panel presents it as what it is — a determination discipline set by its author, claiming no industry authority and borrowing no namesake's. Its whole script is the call-out, adopted verbatim as the framework's single teaching form: \"Life: What are the life hazards and survivability conditions? Lift: How is the smoke rising—what do its buoyancy, speed, and shape tell us about heat and fire location? Layout: How is the building arranged, and where is the fire inside? Location: Where is the fire now, and where is it going?\" The four determinations file in that order on every incident, by commitment: LIFE is answered before LIFT is offered, right or wrong — sequence is the mnemonic, and the order never rearranges."
      },
      {
        "id": "T12-F2",
        "head": "LIFE in the field: the unaccounted state is a held-open fact, not a gap in the report.",
        "text": "On the street the first determination files in one of three states — none reported · reported, accounted for · reported, unaccounted (the filing form of record) — and the third state is the one this topic exists to teach: a reported, unaccounted occupant is not an absence in the size-up, it is its first fact, and it stays filed at the head of every later determination until the person is accounted for. Survivability files with it, as the call-out asks it — the conditions read off the building and the smoke, stated as conditions, never as a promise about who can still be reached. The framework's worked rep of record (passed as written, Oct 31, 2026) files its LIFE line 'Reported, unaccounted — one resident, believed in the sleeping area at the rear of the house' and reads hit: the state was named completely, from the lawn, before any other determination was taken."
      },
      {
        "id": "T12-F3",
        "head": "LIFT in the field: the definition of record, and the wind flag that rides it.",
        "text": "The second determination carries the framework's one adopted definition, printed here exactly as it stands of record: \"Lift — the smoke column's rise: its buoyancy, speed, and shape, read as evidence of the fire's heat and location.\" The filing is two-part — how the column is behaving, and what that behavior indicates about heat — and its evidence layer is Topic 8's, consumed by reference (T8-E1 for the exam ground; T8-F5 for the practice account). One standing rule rides every field read: whenever a scenario carries wind, the wind flag prints beside the LIFT readout, every time (adopted as a standing readout rule, Oct 31, 2026) — a column bent by wind is read with its confound attached, never as a clean read the street will not give."
      },
      {
        "id": "T12-F4",
        "head": "LAYOUT in the field: the walk files the map the fourth determination reads from.",
        "text": "The third determination is the walk's product, filed in four facts — construction · occupancy · height · footprint — plus where the rooms run, because LOCATION cannot be filed against a building that has not been stated. The passed rep of record shows the filing doing its work: its LAYOUT line runs the bedrooms along the rear and the C/D side, two rooms on the fire side of the house — and its readout names the consequence in the rep's own words: the layout gives LOCATION 'a map with two candidate rooms,' so the smoke record, not the walk, has to pick between them. A layout filed thin — a construction class and nothing else — leaves the fourth determination to guess at the shape it is seating the fire inside."
      },
      {
        "id": "T12-F5",
        "head": "LOCATION in the field: the seam, and the evidence consumed by reference.",
        "text": "The fourth determination is where the framework's adopted distinction does its work — the seam, printed exactly as adopted: \"Lift interprets the smoke column's evidence; Location states the fire's location and movement — Lift contributes evidence to Location and never replaces it; neither claims certainty beyond the observations.\" The method beneath the filing is Topic 8's certified set, consumed by reference and restated nowhere in this panel: T8-E3 (the exam ground, cited at T12-E4) · T8-F2 (the measured flow record at openings) · T8-F5 (the practice account's framing) · T8-F6 (the practice location method) · T8-F7 (the practice color read) — each named for the line it feeds; their text lives in Topic 8 and is not repeated here. The passed rep of record is the teaching case: its LOCATION line filed the front living room — where smoke had shown first and longest — and read wrong, because a first showing is a travel fact, not a seat. The rep's reveal stands in the rep; this panel takes only its determination lesson: the seat is claimed from the whole openings record read against the layout, or it is not claimed yet."
      },
      {
        "id": "T12-F6",
        "head": "The filing discipline: by commitment, in order, and never past the evidence.",
        "text": "The four determinations file by commitment, not by correctness: each is answered as its turn comes, a determination not filed files as missed rather than blocking the next, and no determination claims certainty beyond the observations that carry it — the certainty limit the seam states for LIFT and LOCATION binds all four. This panel teaches the call-out and files no reps: the practice home is the Reading Smoke interactive in the Lab, where the same four lines file against frozen scenes under the adopted option design and reveal format — a reference, as Topic 8's panel is the reference for the evidence beneath both. Where the street and the textbook part, the exam answers never move: a determination is judgment filed over evidence, and the key stands."
      }
    ],
    "safetyFloor": "The less-safe habit this pairing exists to retire is the evidence-only size-up — the transmission that reports what the smoke is doing and stops: 'heavy smoke showing, crews investigating,' a list of observations with no determinations filed against them, so the next crew inherits adjectives instead of a life state held open, a building stated, and a seat claimed. In this panel the habit appears only as recognition: you will hear size-ups that are all weather and no decisions, and here is the four-question form that turns the same observations into determinations a crew can act on. The panel names the opposite misread too: determinations filed as certainties — a seat guessed from the first showing and transmitted as fact, a life state closed because no one was seen. A determination is a claim the evidence carries, stated at the strength the evidence carries it; neither habit is presented as a technique, a shortcut, or a department way, and nothing in this section teaches an entry, a vent, or an order — it teaches what the observations were already asking to be filed as.",
    "hierarchy": "① The framework's texts of record — the single source (`lib/four-ls-data.ts`): the LIFT definition (adopted verbatim, Oct 30, 2026) · the call-out (adopted verbatim, Oct 31, 2026) · the seam (adopted verbatim, Oct 31, 2026), each printed in this panel exactly as adopted · ② The landed bank of record, slot ff1 (ff1-011, NFPA 1010 §6.1 · ff1-027, NFPA 1010 §6.3), with IFSTA Essentials of Fire Fighting 8e as the pairing's second tier — LIFE pinned to the strategic-factors teaching, LAYOUT to FF-I Ch. 4 + Ch. 2 and FF-II Ch. 1, per the 4 Ls packet §5.1 · ③ PROVENANCE — Topic 8's certified claim set (T8-E1 · T8-E3 · T8-F2 · T8-F5 · T8-F6 · T8-F7), consumed by reference; QA's Topic 8 certification is the base this panel grades against, and its own hierarchy stands in its panel · ④ PRACTICE — the framework's worked rep of record (passed as written, Eric, Oct 31, 2026), cited where this panel builds on it · LOCAL — none ships with this topic."
  },
  {
    "slug": "the-first-five-minutes",
    "name": "The First Five Minutes",
    "track": "Firefighter II",
    "fenceClass": "Judgment",
    "fenceNote": "The divergence is in the judgment the situation demands, not in a fact: the first-arriving officer's opening moves print as recognition and sequence, never as a script for a live incident.",
    "formCFamily": "MAYDAY Scenario",
    "examAnchors": "FF-II Area 1 · command · ff2-001 · ff2-003 · ff2-004",
    "number": 9,
    "subtitle": "The Acting Officer's Calls",
    "examProse": "The candidate answers from FF-II Area 1 (Incident Management & Acting Officer Basics). The exam answers, unchanged, cited to the landed bank of record (`ff2-LANDED-SEPARATION-2026-10-28.json`, LANDED-MANIFEST slot ff2, 99 items — the separation-landed artifact; conformed at the pre-read, see the conform note at the foot of this draft):",
    "examClaims": [
      {
        "id": "T9-E1",
        "head": "The first-arriving officer — including the acting officer — builds the structure first.",
        "text": "Your engine arrives first at a working fire in a two-story house and you are the senior firefighter, your officer delayed at another call: as acting officer, your first actions are to transmit an arrival and size-up report, announce that you are assuming command, and begin assigning arriving crews. The bank's own explanation: the first-arriving officer establishes the incident management structure — size-up, arrival report, strategy, and supervised assignments — and transferring command later is routine, handled by briefing; interior crews working without command, accountability, or a water supply plan are how firefighters get lost. (ff2-001, key A — the topic of record's named anchor; citation of record: NFPA 1010 §7.1/§7.3 (general requirements; incident management).)"
      },
      {
        "id": "T9-E2",
        "head": "The priorities assign the crews.",
        "text": "The exam applies the priority order — life safety, incident stabilization, property conservation — as a crew-assignment decision: at a working house fire with an elderly resident probably home and fire extending, the keyed assignment sends the first crew to a primary search of the sleeping areas while the second crew stretches a line to the fire. The bank's explanation runs: \"The priorities assign the crews: with a resident unaccounted for, life safety takes the first crew…\" — the order never reorders; what the first five minutes decide is which crew each priority gets. (ff2-003, key A — the landed separation replacement item, Eric-passed Oct 28, 2026; citation of record: NFPA 1010 §7.3 (incident priorities). Conformed at the pre-read from the pre-landing priorities-recall item — see the conform note.)"
      },
      {
        "id": "T9-E3",
        "head": "Span of control is a hard limit, and the fix is structure plus an early ask.",
        "text": "You are the acting officer of a two-person crew, two mutual-aid engines with no officers are arriving, and the incident has outgrown what you can supervise directly: the correct move is to request the command help and resources the incident needs, and organize crews into divisions or groups with designated leaders to restore a workable span of control. The bank's explanation: span of control — three to seven subordinates, five optimal — is a hard supervisory limit, not a preference; when an incident outgrows it, the fix is structure and an early request for the resources the incident actually needs. (ff2-004, key B — bank-search anchor; citation of record: NFPA 1010 §7.3 (span of control and incident organization).)"
      },
      {
        "id": "T9-E4",
        "head": "Command transfers on acceptance — there is never a vacancy.",
        "text": "A chief arrives, hears your transfer briefing, and wants two more minutes of information before she decides: until she accepts command, the incident is commanded by you — command transfers only when the incoming officer accepts it after the briefing. The bank's explanation: arrival does not transfer command; acceptance does, and until the incoming officer accepts, responsibility stays exactly where it was. (ff2-054, key C — bank-search anchor; citation of record: NFPA 1010 §7.3 (transfer of command).)"
      }
    ],
    "fieldClaims": [
      {
        "id": "T9-F1",
        "head": "The first five minutes are where the measured record lives.",
        "text": "The exam half above is the structure; the field half is what the structure's first decisions are worth, and that is a measured question. UL FSRI's Coordinated Fire Attack and Search & Rescue studies instrumented exactly the variables the first-arriving officer calls in the first five minutes — door state, the timing of ventilation against water, isolation during search, the position of first water. The claims below divide the way the topic entry divides them: the studies' findings (T9-F2–T9-F4) are the decision evidence; the practitioner conversation that works these same calls on real building stock prints as PRACTICE (T9-F5), labeled, and never borrows the studies' authority."
      },
      {
        "id": "T9-F2",
        "head": "The vent order is a sequencing decision, and the sequence has a measured clock.",
        "text": "In the Coordinated Fire Attack single-family series (20 experiments in eight acquired homes), the experiments that sequenced ventilation before suppression showed fire growth and temperature increase in the fire room were possible even when initial ventilation and initial suppression were separated by no more than 30–60 seconds — in that gap, ceiling temperatures between the fire and the low-pressure vent began to rise. Run the other way, there was no meaningful increase in temperature outside the fire rooms when ventilation was executed in close coordination with — shortly after or shortly before — the onset of suppression. The first officer's vent call is therefore not \"vent on arrival\" or \"vent when ready\" as habit dictates: it is a call made against the water's clock, and the panel teaches it in the exam's own priority order (T9-E2) — the opening waits for the line that makes it safe, or goes with it."
      },
      {
        "id": "T9-F3",
        "head": "The door order is a vent order.",
        "text": "The multi-family series (the same project's second structure type) records the companion call: opening the apartment door to gain access should itself be thought of as an important ventilation action — for its potential to cause fire growth and to move smoke into the stairwell, limiting egress for occupants in exposure units. Where ventilation occurred with delayed suppression, temperature exposures increased throughout the fire apartment, and where the apartment door was left open, temperatures and carbon monoxide exposures increased throughout the common stairwell; door control, positive pressure ventilation, and hydraulic ventilation — used simultaneously with suppression or sequentially after it — limited those gas flows. The first-arriving officer's door call (hold it, control it, or open it with the water) is made in the same breath as the vent call, because the research measures them as the same act."
      },
      {
        "id": "T9-F4",
        "head": "The size-up the study hands the first-arriving officer.",
        "text": "The Search & Rescue study's own size-up section names the initial arriving factors the first assessment runs on: bystander/witness statements · access concerns on the property · building height, size, and stability · occupancy type · construction type · wind direction relative to the building · fire location, size, and extent · civilian and firefighter life safety · the suspected direction of fire and smoke travel within the structure (the flow path) · smoke and fire exposures · the presence and status of fixed fire protection · firefighter safety marking systems · and resources available. Two of those factors are this topic's whole argument: resources available is read against the crew actually on the rig — the exam's span-of-control answer (T9-E3) applied before the second engine arrives, not after the incident has outgrown the first one — and the study adds that the size-up itself changes with the assignment: crews with different tactical objectives size up the same structure differently, from different vantage points, so the first officer's report (T9-E1) is written for the crews still coming, not only for the crew at hand."
      },
      {
        "id": "T9-F5",
        "head": "PRACTICE — the practitioner conversation works these calls on the stock where they're hardest.",
        "text": "Fire Engineering's named practitioner series for this pairing, \"Main Street Firefighting\" (hosts Chris Tobin and Lex Shady), states its standing subject on its own series page: building construction and firefighting operations on Main Street, U.S.A. — the legacy commercial stock (ordinary construction, parapets, shared voids, stores below and occupancies above) where the first-arriving officer's construction read changes the mode, the door, and the exposure calls before the second company arrives. The panel carries the series for exactly that framing — the first five minutes are a construction problem as much as a command problem — and asserts no episode content beyond the series' stated scope. (Labeled PRACTICE wherever it prints, per the topic of record.)"
      },
      {
        "id": "T9-F6",
        "head": "The standard-text tier.",
        "text": "The pairing's second tier as the topic of record writes it is IFSTA Essentials 8e / the NFPA 1010 Ch. 7 JPR frame — the FF-II exam basis. The 1010 limb is carried by the bank anchors' own citations of record (T9-E1–E4, READ above). The Essentials limb: chapter text not read in this drafting lane — see §6, claim marked UNVERIFIED-SOURCE. The standing chapter pins from the Topics 1+2 pre-read (Ch. 5 \"Fire Dynamics\" · Ch. 12 \"Tactical Ventilation,\" from IFSTA's own product page) are FF-I fire-behavior/ventilation loci; neither is this pairing's command chapter, no chapter number is asserted here, and no Essentials-specific wording appears anywhere in this draft."
      }
    ],
    "safetyFloor": "The less-safe habit this pairing exists to retire is command by default sequence — running the first five minutes as a checklist inherited from a fully staffed textbook company: vent because the vent is next, assign crews that haven't arrived, hold the size-up until the picture is complete. Under a three-person first crew, the default sequence spends the scarcest resource — supervised people — on calls the measured record says can wait (T9-F2's vent ahead of its water) and starves the calls that cannot (T9-F3's door, T9-E3's early ask for help). In this panel the habit appears only as recognition: you will arrive first with two people and a working fire, and the textbook order will feel like the safe order; here is what each call costs in the order the research measured, and here is the span-of-control arithmetic that says the ask for help is a first-five-minutes call, not an admission. The equal and opposite misread is also named as recognition: short staffing is not a license to skip the structure — ff2-001's warning stands in both directions, and crews working without command, accountability, or a water plan are how firefighters get lost at any staffing level. Nothing in this section teaches a procedure, a distress call, or a hands-on act; it teaches what the first calls are worth, in sequence.",
    "hierarchy": "① Peer-reviewed research / joint position statements — UL FSRI, Study of Coordinated Fire Attack Utilizing Acquired Structures (single-family, multi-family, and strip-mall series) + Study of Fire Service Residential Home Size-up and Search & Rescue Operations (the size-up and initial-arriving-factors record) · ② Current standard text — the NFPA 1010 Ch. 7 JPR frame (the FF-II exam basis, carried by the bank anchors' citations of record) with IFSTA Essentials 8e (chapter text not read in this lane — §6, T9-F6) · ③ LOCAL — none ships in set 1; staffing models are discussed as a variable, never printed as a department's way · ④ PRACTICE: Fire Engineering, \"Main Street Firefighting\" (podcast series; hosts Chris Tobin and Lex Shady) — labeled PRACTICE wherever it prints."
  },
  {
    "slug": "benchmarks-lie",
    "name": "Benchmarks Lie",
    "track": "Firefighter I + II skill sheets",
    "fenceClass": "Judgment",
    "fenceNote": "Practice-led by its class: no research tier exists for it, and the panel says so. Nothing in this topic sets, suggests, or grades a time.",
    "formCFamily": "MAYDAY Scenario",
    "examAnchors": "WA SFMO skill packets · Sheets 5 · 8 · 10 · 22",
    "number": 10,
    "subtitle": "Academy Times, Street Conditions",
    "examProse": "The exam half of this pairing is not a bank area — it is the practical instrument itself: the WA SFMO skill-sheet packets whose bars the Desk's PR-5/PR-6a teaching sheets are pinned to (WA SFMO Firefighter I packet, form 3000-420-076 (R 1/23), keyed to NFPA 1001 (2019) — read first-hand in this lane at the issuing authority's published PDF). What the instrument's bars actually are:",
    "examClaims": [
      {
        "id": "T10-E1",
        "head": "The ladder-rescue sheet scores six steps and prints no clock.",
        "text": "Skill Sheet 22 (JPR 4.3.9, Rescue from Window — \"Rescue a victim by removing from a second story window\") scores the candidate pass/fail on each of six task steps — place the ladder for window rescue · heel/secure it at the proper climbing angle · ascend and sound the floor before entering · direct the two firefighters at the window to place the victim · the conscious/unconscious lowering method the evaluator selects · descend safely with the victim — under conditions that resource the test: a ladder, a team member on the ground, firefighters at the window, and a rescue mannequin (or firefighter) not weighing more than 250 pounds. No time figure appears anywhere on the sheet."
      },
      {
        "id": "T10-E2",
        "head": "Where the packet does speak of time, it refuses a number.",
        "text": "The packet's only time language is qualitative: PPE donning must be completed \"within a reasonable amount of time or local AHJ Standard\" (Skill Sheet 1, step 6), and the SCBA sheet carries the same form (\"accomplished all of the above correctly in a reasonable amount of time or local AHJ Standard\"). The state instrument deliberately leaves the number to the local authority — the bar is correct performance, and the clock, where one exists at all, is the AHJ's, not the packet's."
      },
      {
        "id": "T10-E3",
        "head": "The exam's structure is the other half of the bar.",
        "text": "The packet's Test Construction Guide builds the test the bars live inside: a skills examination of at least 4 stations, a random sampling of the standard — seven mandatory and five random skill sheets, 12 total at minimum — with live-fire testing required for Firefighter I certification, conducted in a controlled environment that simulates a real event. Every sheet closes with the same two stop lines (Candidate Stop Safety · Equipment Stop Safety). The certificate therefore attests a specific, bounded thing: the task performed correctly, once, under an evaluator, in conditions staffed, equipped, and reset for the demonstration."
      },
      {
        "id": "T10-E4",
        "head": "The Desk's own pages keep the distinction this topic teaches.",
        "text": "The Desk's PR-5 teaching sheet for the same rescue (ff1-22, pinpointed to packet Skill Sheet 22) carries the packet's conditions figure (victim not more than 250 pounds) and prescribes its drill as \"Ten minutes — the drill is the receive at the sill, where this station is actually won or lost.\" That ten minutes is a drill prescription on a draft teaching sheet — how long to spend practicing — not a pass bar, and nothing in the packet makes it one. The pairing's first lesson is available on the Desk's own pages: a number beside a task is not automatically the standard for the task."
      }
    ],
    "fieldClaims": [
      {
        "id": "T10-F1",
        "head": "PRACTICE — the instructor who calls the benchmarks unacceptable, in his own words.",
        "text": "A FireRescue1 instructor account (\"Firefighter 1 training,\" Trevor Frodge — a fire instructor writing from a decade teaching recruits in trade schools) states the gap plainly: recruits \"have been taught to search the same structures and to fight fire in a building that does not burn down. They've been supervised and have been provided safe training that may not match the realities of the street.\" And the numbers: \"in my state, the maximum timeframe to deploy an extension ladder to a window for rescue is 10 minutes. There is no time limit for deploying a hoseline for fire attack. These are unacceptable benchmarks in my opinion, so as instructors, we teach students to deploy ladders faster than 10 minutes and to deploy a hoseline within 60 seconds.\" Face note, not smoothed: the account's \"my state\" is the author's own (he writes as an Ohio instructor); the WA packet of record for this estate prints no such number (T10-E1/E2). The topic of record's pairing example (\"the state allows ~10 minutes for a ladder-to-window rescue deployment\") is carried here as what it is — the named account's figure for its own state, set beside the WA instrument's silence — and the pre-read is asked to confirm both readings (§7.1). What the account establishes, labeled PRACTICE, is the judgment this topic teaches: where a floor exists, instructors who have watched the street teach past it, because the floor was written for the test's conditions, not the fire's."
      },
      {
        "id": "T10-F2",
        "head": "The planning-factor judgment — the pairing's actual teaching.",
        "text": "The street's number is the academy's task multiplied by conditions the test never applies: a crew of three where the sheet's conditions assume a staffed team; zero visibility where the station is lit; one failed tool where the prop worked; no reset where the evaluator can call one. The judgment the panel teaches is therefore not a different technique and not a faster promise — it is planning factors: the officer who has read the benchmark honestly plans for what the degraded task really costs — what the second crew is actually for, when the second bottle must already be coming, how much slower the real number is than the celebrated one — and says so in the size-up and the assignments, instead of discovering it at the window. The conditions set is the topic of record's own (Class 4: short crew · zero visibility · failed tool · no reset), and the account at T10-F1 is its practitioner witness: training that \"may not match the realities of the street\" is a planning problem before it is a skills problem."
      },
      {
        "id": "T10-F3",
        "head": "PRACTICE/market — the market witness, located under its real title.",
        "text": "The topic of record named, as market evidence that the academy/street gap is paid for, a MissionCIT course as \"Realities of Fireground Operations.\" That title does not exist — the pre-read's hunt (exact-phrase, site-restricted, and catalog reads) located the real course: MissionCIT's \"Realities of the Fireground\" — a single-day, 8-hour course at the New Haven Fire Academy, offered in accordance with NFPA standards (\"No gimmicks, just real world aggressive tactics!\"). The market claim stands on the located facts only: a commercial course sells exactly the academy/street translation this topic teaches. (Labeled PRACTICE/market wherever it prints, per the topic of record. Conformed at the pre-read — see the conform note.)"
      }
    ],
    "safetyFloor": "The less-safe habit this pairing exists to retire is planning to the benchmark — the officer (or the probie) who prices the street task at the academy's number: the ladder rescue that \"takes ten minutes\" on paper staffed by three instead of the sheet's team, the hoseline advance quoted at drill speed in zero visibility with a tool already failed. Plans built on the test's conditions arrive short — of people, of air, of time — and the shortage is discovered at the moment it can least be afforded. In this panel the habit appears only as recognition: you will hear academy numbers quoted on the fireground as if they were street promises; here is what those numbers were actually measured under (T10-E1–E3), here is an instructor of record refusing to teach to them (T10-F1), and here is how to price the difference before the tones drop (T10-F2). The equal and opposite misread is also named as recognition: the benchmark is not therefore meaningless — the packet's bar certifies the task done correctly (T10-E2), and a member who cannot do it correctly at the station will not do it correctly faster in the dark; conditions multiply a correct task, they do not excuse an incorrect one. Neither habit is presented as a technique, a shortcut, or a department way, and nothing in this section sets a time, grades a rep, or rehearses a skill.",
    "hierarchy": "⚠ PRACTICE-LED, as flagged in the topic of record: ① Peer-reviewed research / joint position statements — none exists for this class (no research-tier divergence source; this class is conditions, not doctrine — the absence is printed, not papered over) · ② The exam instrument's own text — WA SFMO Firefighter I skill-sheet packet, form 3000-420-076 (R 1/23), keyed to NFPA 1001 (2019): the Test Construction Guide + Skill Sheets 1, 6, and 22, read at the issuing authority's published PDF; the Desk's PR-5/PR-6a teaching sheets are pinpointed to these packets and carry their bars · ③ LOCAL — none ships in set 1 (an AHJ's own time standard, where one exists under T10-E2's \"local AHJ Standard\" clause, is the member's local tier to read, never printed by the Desk) · ④ PRACTICE: FireRescue1, \"Firefighter 1 training: What prospective firefighters need to know about joining the ranks\" (Trevor Frodge, Jan 17, 2023) (the academy-benchmarks account, named) + MissionCIT, \"Realities of the Fireground\" course (market evidence the gap is paid for — located at the pre-read under its correct title; the sheet's \"Realities of Fireground Operations\" does not exist) — labeled PRACTICE (and PRACTICE/market) wherever they print."
  },
  {
    "slug": "your-departments-way",
    "name": "Your Department's Way",
    "track": "Cross-track — FF-II anchors + Washington law",
    "fenceClass": "Judgment",
    "fenceNote": "The LOCAL tier is the lesson and ships empty: the worked example is a pattern in fictional dress, and the member's own jurisdiction layer is theirs to read first.",
    "formCFamily": "Plan Lab (PlanFind — new content shape)",
    "examAnchors": "FF-II · command & ICS · ff2-051 · WAC 296-305",
    "number": 11,
    "subtitle": "Reading the Local Delta",
    "examProse": "The candidate answers the NFPA JPR standard method — deliberately generic, because certification cannot know where the candidate will work. The exam answers, unchanged, cited to the landed banks of record (`ff1-LANDED-BASELINE-2026-10-21.json`, LANDED-MANIFEST slot ff1, 150 items · `ff2-LANDED-SEPARATION-2026-10-28.json`, slot ff2, 99 items):",
    "examClaims": [
      {
        "id": "T11-E1",
        "head": "The exam tests a department policy — and keys the answer to the fact that departments differ.",
        "text": "Your department's radio policy requires \"clear text\" (plain language) instead of ten-codes on the fireground primarily because plain language is understood across agencies at mutual-aid incidents, where ten-code meanings differ from department to department. The bank's own explanation: a \"10-50\" or \"signal 9\" means different things in different jurisdictions, and a code that means one thing to the sender and another to the receiver is a safety hazard. The exam's first lesson about the local layer is built into this item: the local way varies, the variance is the hazard, and the standard answer is the one written to travel across it. (ff1-006, key B — anchor found by bank search; citation of record: NFPA 1010 §6.2 (emergency communications — clear text).)"
      },
      {
        "id": "T11-E2",
        "head": "The standard method is a floor that departments build on — the bank says so in its own explanation.",
        "text": "The \"two-in/two-out\" rule requires that, before and while firefighters work inside an IDLH atmosphere, at least two firefighters enter and work together in communication with each other, and at least two equipped firefighters remain outside, dedicated and ready to perform rescue. The bank's explanation gives the rule's derivation: it comes from the respiratory-protection rules (OSHA 29 CFR 1910.134(g)) \"that departments build their IDLH procedures on\" — the standard method states the rescue arithmetic; the department's procedure is where that arithmetic becomes assignments, staffing, and exceptions-handling on a real rig. (ff1-045, key A — anchor found by bank search; citation of record: NFPA 1010 §6.3 (SCBA use — two-in/two-out).)"
      },
      {
        "id": "T11-E3",
        "head": "The standard method is written to compose local authorities, not replace them.",
        "text": "At a major highway incident where fire, law enforcement, and EMS all hold lawful responsibilities and no single agency chief can direct the others, the command arrangement is unified command — the agency officers with jurisdiction set one set of objectives and one incident action plan together, while each agency keeps authority over its own personnel. The bank's explanation: one objectives set and one plan, built jointly, with each agency retaining its own authority. Even at the command layer, the generic method's design assumption is that local authority is real and permanent — the standard coordinates it; it does not dissolve it. (ff2-051, key A — anchor found by bank search, read from the post-separation ff2 artifact; citation of record: NFPA 1010 §7.3 (unified command).)"
      }
    ],
    "fieldClaims": [
      {
        "id": "T11-F1",
        "head": "The local layer is not folklore — in Washington, the state rule requires it, and sets its floor.",
        "text": "Washington's firefighter safety standards state their own architecture. In developing the chapter, \"many consensus standards of the industry were considered and evaluated as to adaptability to the Washington state fire service industry. Where adaptable and meaningful, the firefighter safety elements of these standards were incorporated into this WAC,\" and the chapter \"must be considered as the firefighter safety standards for the state of Washington\" (WAC 296-305-01003(3)). Then the sentence this whole topic hangs on: \"The provisions of this chapter cover existing requirements that apply to all fire departments. All fire departments must have in place their own policy statement and operating instructions that meet or exceed these requirements\" (WAC 296-305-01003(4)). Read that as a new member: the delta you will be handed in your first month is not your department improvising around the standard — it is a layer the state layer itself mandates, written down, with a floor under it. Your job is not to guess it; it is to read it."
      },
      {
        "id": "T11-F2",
        "head": "One rule, three layers — the worked example.",
        "text": "Take the exam's two-in/two-out (T11-E2). The exam answer is the generic arithmetic: two in, two out, dedicated. The bank names its derivation (the federal respiratory-protection rule departments build on). Washington's text then writes the same rule operationally, in forms the exam answer does not carry: the \"initial stages\" of an incident are defined as the tasks of the first-arriving company with only one crew in the hot zone (WAC 296-305-05002(2)); in those stages a minimum of four individuals is required — two working as a crew inside, two outside available for assistance or rescue (§(3)); a known rescue — immediate action that could prevent loss of life — is permitted at no less than three personnel (2-in/1-out), and \"[n]o exception must be allowed when there is no possibility to save lives or no 'known' viable victims\" (§(4)); and outside those stages, firefighters \"must not engage in interior structural firefighting in the absence of at least two standby firefighters (2-in/2-out)\" except as §(4) provides (§(5)). (Framing, verified at the pre-read: WAC 296-305-05000, \"Incident management,\" sits above this worked example in the same chapter — IMS, incident command, accountability, mayday, clear text, with its own teams-of-two and rescue provisions at (8)–(9) — and sets no numbers; the numeric structure lives solely in -05002, as worked here.) Same rule — but the number a Washington crew actually staffs to, and the one exception it may actually take, live in the state text and the department instructions under it, not in the exam answer. That distance, measured on one rule the candidate already knows, is what \"the local delta\" means everywhere else."
      },
      {
        "id": "T11-F3",
        "head": "The delta is delivered through your department's own training — the state layer says that too.",
        "text": "The state standards put the training duty on the employer in local terms: \"The employer must provide training, education and ongoing development for all members commensurate with those duties and functions that members are expected to perform,\" provided before members perform emergency activities, and \"[t]he fire department must develop an ongoing proficiency cycle with the goal of preventing skill degradation\" (WAC 296-305-05502(1), (1)(a), (1)(c)). The practical reading for a first-month member: the delta is not absorbed by osmosis at the kitchen table — your department is obligated to teach its own way, on its own equipment, to the duties you will actually perform. If a local practice has never appeared in that training or in the written instructions, that absence is itself a datum — it is one of the things the sort in T11-F4 is for."
      },
      {
        "id": "T11-F4",
        "head": "The pattern — how to read your own department's delta in your first month.",
        "text": "This is the pairing's actual teaching, and it is a pattern, not a place (§4.5). The documents: the policy statement and operating instructions your department is required to keep (T11-F1) — the SOP/SOG book, in whatever form your agency keeps it · your apparatus's load and equipment cards (what is carried, where, is a written local fact) · staffing and run-assignment documents · preplans and the construction stock they describe. The questions: What do we do differently from the standard method I was certified on — and where is that difference written? Which of our differences are the state layer speaking (T11-F2's shape) and which are the department's own choice? Who owns the document, and when did it last change? The sort — every difference you find lands in one of three bins: sanctioned adaptation (written, trained, and it meets or exceeds the safety floor — the state text and the standard beneath it) · safety-floor violation (the practice, as written or as actually run, sits below the floor — below the WAC, below the standard the exam tested — no matter how long it has been done that way) · ask-the-officer (unwritten, or written one way and run another, or you cannot tell which bin it belongs in — the difference you cannot classify from the documents is a question for your officer, asked on the training ground, not discovered on the fireground). The Desk fills none of these bins for your department. It teaches you that the bins exist, what the floor is made of, and that reading the delta is a first-month task with a method — not a year of absorbed habit."
      },
      {
        "id": "T11-F5",
        "head": "PRACTICE — the certification instructor's account of why the generic method exists.",
        "text": "FireRescue1's named practitioner account for this pairing — a certification instructor writing about blending academy instruction with real-world response — states the structure in its own words: academy instructors \"must follow the job performance standards\" and transform recruits into firefighters, which \"[t]his should not be confused with becoming a firefighter at your local fire department\"; at the firehouse a company can drill on its own equipment and policies, which \"simply isn't possible in a certification program, nor is it practical, since there is zero guarantee the recruit will work for a given agency or with certain equipment\"; \"'All firefighting is local'\" — \"[t]he daily staffing of an engine company can vary from department to department, as well as the hose loads, water supply and construction types based on various community needs,\" and \"[i]t's the job of solid company officers, mentors and senior firefighters to take raw recruits and mold them into good firefighters within their organizations\"; and of the standard itself: \"the standard is merely a minimum. It is not designed to be an unbridgeable gap but rather a framework.\" His hoseline example carries the same point at the task level: the state standard specifies no deployment method, \"mainly because, again, firefighting is local and staffing dependent.\" (Labeled PRACTICE wherever it prints, per the topic of record. Face note, not smoothed: the account writes from its author's own state and names NFPA 1001's job performance requirements — the JPR frame of his certification system; the Desk's banks cite NFPA 1010. The claim carried here is the account's structural point about the JPR system — generic by design, locally molded by design — and no NFPA 1001-specific fact is transferred onto the Desk's 1010 basis anywhere in this draft.)"
      },
      {
        "id": "T11-F6",
        "head": "The comparison-text tier.",
        "text": "The pairing's second tier, as the topic of record writes it, pairs WAC 296-305 with the NFPA 1010 JPR standard method as the comparison text. The 1010 limb reaches this draft only through the bank anchors' own citations of record (T11-E1–E3, READ above): no NFPA 1010 text was read in this drafting lane, no 1010 locus beyond those citations is asserted, and no NFPA-specific framing (e.g., the standard's own language about JPRs or AHJ adoption) appears anywhere in this draft. The claim is marked UNVERIFIED-SOURCE in §6 and the pin is handed to the pre-read (§7.2)."
      }
    ],
    "safetyFloor": "The less-safe habit this pairing exists to retire is drift absorbed as \"our way\" — the unwritten local habit, handed to a new member by example rather than by document, that sits below the safety floor or contradicts the department's own written instructions, and is never checked because it arrives wearing the authority of the crew. Its signature is that it cannot be found in the documents T11-F1 says must exist: it is not in the operating instructions, it was never in the department's training (T11-F3), and its only citation is we've always done it this way. In this panel the habit appears only as recognition: in your first month you will be shown things no document contains; here is the floor those things must still clear (T11-F2's layer), here is the sort that separates a written, trained adaptation from an inherited shortcut (T11-F4), and here is why the difference matters most exactly when the shortcut is the one being modeled by someone you trust. The equal and opposite misread is also named as recognition: the new member who treats every local difference as an error because the academy taught the generic method — the generic method is a floor and a framework (T11-F5), the department's written adaptation of it is the job as lawfully organized where they work, and arguing the exam answer against a lawful local instruction is its own failure to read the delta. Neither habit is presented as a technique, a department way, or a shortcut; nothing in this section teaches a procedure, and no sentence in it grades a movement.",
    "hierarchy": "① Peer-reviewed research / joint position statements — none (this class has no research-tier divergence source; the local layer is structural, and the absence is printed, not papered over) · ② Current standard text — WAC 296-305 (Washington firefighter safety standards, WISHA — the citable state layer: §§01003 · 05002 · 05502 read at the official text, app.leg.wa.gov) with the NFPA 1010 JPR standard method as the comparison text (carried by the bank anchors' citations of record; the 1010 text itself not read in this lane — §6, T11-F6) · ③ LOCAL — taught as an empty, labeled slot (the member's own department's policy statement and operating instructions — the occupant the WAC itself requires, T11-F1); never filled by the Desk; no LOCAL instance ships · ④ PRACTICE: FireRescue1, \"3 ways to blend academy instruction with real-world fire response\" (Trevor Frodge, certification instructor) — labeled PRACTICE wherever it prints."
  }
];


export const FIELD_TRAINING_BY_SLUG: ReadonlyMap<string, FieldTrainingTopic> =
  new Map(FIELD_TRAINING_TOPICS.map((topic) => [topic.slug, topic]));
