import type { TrainingPackage } from "./package-types";

/**
 * lib/package-hazaw-1.ts — WAVE D, PACKAGE 1: HAZMAT AWARENESS
 * ("Recognize, Isolate, Notify: The Awareness Job"), converted
 * to the package type (lib/package-types.ts) — the first
 * seating through the Form 1 machinery (Package Machinery
 * build, Nov 11, 2026).
 *
 * SOURCE OF RECORD: files/Training Library Program - WAVE D
 * PACKAGE 1, HAZMAT AWARENESS (Recognize, Isolate, Notify -
 * The Awareness Job) - AUTHORED, STAGED - 2026-11-10.md at
 * pin 01597f71… · 31,548 B — the state PLI's chain closed
 * whole on ("All Eight Package 1 Checks Closed": authored
 * be0a8d93 → conforms 9c9336cf → Table Correction Rider
 * f74533ab → Second Table Correction Rider 01597f71). The
 * routed pin be0a8d93 is the PRE-CONFORM state and is never
 * seated from (the seating record, e76efc57, §1).
 *
 * SERVER USE ONLY — Part 4's keys ride in place in this
 * module, like the banks. The face's server shell projects
 * the practice set to PackagePublicQuestion shape; no key
 * crosses before an attempt.
 *
 * THE CONVERSION RULES (the fidelity contract the build
 * record's diff verifies):
 *  1. THE NINE PARTS ONLY. The package file's header
 *     apparatus and its three riders (Conform · Table
 *     Correction · Second Table Correction) are verification
 *     record, not face content, and never enter this data —
 *     the file's only ERG-output strings sit inside a rider's
 *     quotation of struck text, which is exactly why the
 *     distinction is load-bearing.
 *  2. Trailing parenthetical bank-id groups in the source
 *     ("(hazaw-039 · 040)") move into the element's `loci`
 *     field, expanded to full ids; the text carries none.
 *     Bank ids that are a sentence's own prose (Part 7's
 *     "hazaw-016 teaches the opposite") stay in the text.
 *  3. Part 4's stems/options/keys are the PACKAGE's printed
 *     forms (condensed + rotated against the bank at
 *     Division's conforms — the package's key governs its
 *     printed options, never the bank's answerIndex).
 *  4. THE REVIEW APPARATUS IS PACKAGE STOCK. A bank join was
 *     NOT taken for explanations or citations: the bank's
 *     explanations for the two ERG-performance items
 *     (hazaw-002 · hazaw-006) key lookup outputs (UN numbers
 *     → Guide numbers) as worked text — passed bank stock,
 *     lawful on bank faces, and exactly what this package's
 *     NH-4 fence strikes from ITS face (its own flashcard 6
 *     was conformed for the same carriage). So each item's
 *     `reviewNote` is the package's own teaching text for its
 *     proposition (Part 2's keyed definition; the Part 3
 *     flashcard back where no definition keys the item —
 *     Q7 · Q10), and `citation` cites at Part 5's own scoped
 *     grain (NFPA 470 Ch. 5 §5.2 / §5.3 / §5.4 per family).
 *     The data therefore carries ZERO guide numbers, ZERO UN
 *     numbers, ZERO distance figures — censused over this
 *     module's values in the build record, not only over the
 *     source.
 *  5. THE LEVEL DISCIPLINE RIDES AS DATA: `levelMark` stands
 *     on Q14 (its key rejects the Operations act), Part 7's
 *     boundary point, and Part 8's family 6; the performed
 *     lookup's method locus (hazaw-019) rides the scenario's
 *     third decision point in its `loci`.
 *
 * State: BUILT in tree · NOT SERVED (rides the next
 * composition). The package's Part 9 state line updates only
 * through Division's hand, not this conversion's.
 */
export const PACKAGE_HAZAW_1: TrainingPackage = {
  id: "wave-d-hazmat-awareness-1",
  wave: "D",
  desk: "hazmat-awareness",
  deskHref: "/cert/hazmat-awareness",
  number: 1,
  title: "Recognize, Isolate, Notify: The Awareness Job",
  trackLine: "HazMat — Awareness level",
  sourcePin: "01597f71",
  sourceBytes: 31548,
  parts: {
    overview:
      "The Awareness job is three verbs, in order: **recognize, isolate, notify.** Recognize that a hazardous-materials problem may exist — from clues that cost nothing to gather: container shapes, placards and labels, shipping papers, the occupancy and activity, people showing symptoms in a pattern. Identify the material from a safe distance, using your eyes, optics, the markings, the papers, and the ERG — never your nose, never your hands, never your presence inside the problem. Then isolate the area and deny entry from a safe position, upwind and uphill, and notify dispatch with what you actually know: the location, the identification or the honest word *unknown*, the conditions, and what you have isolated. The discipline running through all three verbs is distance: every correct answer in this package is bought without exposure, and every wrong one spends it.",
    vocabulary: [
      {
        term: "Recognition",
        definition:
          "the Awareness level's first duty: determining that a hazardous-materials problem may exist, from clues gathered at a safe distance",
        loci: ["hazaw-001"],
      },
      {
        term: "Identification from distance",
        definition:
          "eyes, binoculars, markings, papers, occupancy — smell is an exposure, not an identification: odour can mislead, some materials deaden it, and the cost of the clue is the harm itself",
        loci: ["hazaw-005"],
      },
      {
        term: "Placard vs label",
        definition:
          "placards ride transport vehicles and bulk containers; labels ride individual packages. Size and placement are the distinction",
        loci: ["hazaw-004"],
      },
      {
        term: "Shipping papers",
        definition:
          "an identification source used the safe way: their information taken from the driver at a safe location, never by sending anyone back into the problem area",
        loci: ["hazaw-003"],
      },
      {
        term: "Conflicting identifiers",
        definition:
          "information, not a tie to break by preference: report both, keep distance, treat the identification as unresolved until safely confirmed",
        loci: ["hazaw-009"],
      },
      {
        term: "The ERG's two doors",
        definition:
          "by number through the yellow ID-number index; by name through the blue name index. The index comes first, the guide second",
        loci: ["hazaw-002", "hazaw-006"],
      },
      {
        term: "Highlighted entry",
        definition:
          "a name or number whose ERG entry is highlighted routes the reader to the green isolation/protective-action tables — the highlight changes what you read next",
        loci: ["hazaw-006", "hazaw-012"],
      },
      {
        term: "Hazard class from a placard",
        definition:
          "a placard alone yields the general class or division: useful narrowing, never a specific identification",
        loci: ["hazaw-008"],
      },
      {
        term: "Unknown",
        definition:
          "a lawful conclusion: when identification fails safely, the material is reported as unknown and protective actions proceed on that basis",
        loci: ["hazaw-016"],
      },
      {
        term: "People-as-indicators",
        definition:
          "patterned symptoms in several people, a person down, an animal death near a container: recognition clues that strengthen the picture before any marking is read",
        loci: ["hazaw-017"],
      },
      {
        term: "Isolation",
        definition:
          "establishing the area and denying entry to it, from a safe position — upwind and, where terrain matters, uphill and upstream",
        loci: ["hazaw-023", "hazaw-027"],
      },
      {
        term: "The notification content",
        definition:
          "location · what is involved as identified so far (or unknown) · container and release conditions — through the department's normal reporting chain, as soon as the picture supports it",
        loci: ["hazaw-039", "hazaw-040"],
      },
    ],
    flashcards: [
      {
        front: "The Awareness job's first act?",
        back: "Recognize a problem may exist, keep a safe distance, and start identifying it from that distance",
        loci: ["hazaw-001"],
      },
      {
        front: "A four-digit ID number is readable. First ERG step?",
        back: "The yellow identification-number index — index first, guide second",
        loci: ["hazaw-002"],
      },
      {
        front: "The shipping papers are in the cab, inside the problem area. How do you use them?",
        back: "You don't go get them — the information comes from the driver at a safe location",
        loci: ["hazaw-003"],
      },
      {
        front: "Placard vs label — the distinction?",
        back: "Placards: vehicles and bulk containers. Labels: individual packages",
        loci: ["hazaw-004"],
      },
      {
        front: "\"I could smell almonds, so I knew what it was.\" Grade it.",
        back: "Failed identification — smell is an exposure, not an identification; distance sources only",
        loci: ["hazaw-005"],
      },
      {
        front: "Only a name is known — anhydrous ammonia. ERG door?",
        back: "The blue name index — look the name up; the entry is highlighted, so the lookup routes onward to the green tables for its isolation and protective-action distances",
        loci: ["hazaw-006"],
      },
      {
        front: "What four sources corroborate an identification?",
        back: "Container shape · placards/labels · shipping-paper information · occupancy or location",
        loci: ["hazaw-007"],
      },
      {
        front: "A placard alone tells you the material's name. True?",
        back: "False — it yields the general hazard class or division, never the specific material",
        loci: ["hazaw-008"],
      },
      {
        front: "Two identifiers conflict. The Awareness act?",
        back: "Report both, keep distance, treat identification as unresolved until safely confirmed",
        loci: ["hazaw-009"],
      },
      {
        front: "Tanker offloading at a farm chemical shed, sheen spreading from a hose. What are you reading?",
        back: "A recognition picture — occupancy, location, and activity are identification clues",
        loci: ["hazaw-010"],
      },
      {
        front: "No number and no name can be read safely. The material is…?",
        back: "Unknown — reported as unknown; protective actions proceed on that footing",
        loci: ["hazaw-016"],
      },
      {
        front: "Several bystanders coughing in a pattern, one person down near a drum. Evidentiary value?",
        back: "People-as-indicators — recognition clues strengthening the picture from distance",
        loci: ["hazaw-017"],
      },
      {
        front: "Isolation — from where?",
        back: "A safe position: upwind and, where terrain matters, uphill/upstream",
        loci: ["hazaw-027"],
      },
      {
        front: "The first isolation act?",
        back: "Isolate the area and deny entry to it, from the safe position",
        loci: ["hazaw-023"],
      },
      {
        front: "The notification carries what?",
        back: "Location · what's involved as identified (or unknown) · container and release conditions — through the normal reporting chain",
        loci: ["hazaw-039", "hazaw-040"],
      },
    ],
    questions: [
      {
        id: "hazaw-p1-q01",
        stem: "The Awareness responder's first responsibility at a possible HazMat incident is to:",
        options: [
          "Recognize a problem may exist, keep distance, and identify from that distance",
          "Enter and size up the container",
          "Plug the leak",
          "Interview witnesses inside the area",
        ],
        answerIndex: 0,
        loci: ["hazaw-001"],
        family: "Recognition and Identification",
        reviewNote:
          "the Awareness level's first duty: determining that a hazardous-materials problem may exist, from clues gathered at a safe distance",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q02",
        stem: "A readable UN number is looked up:",
        options: [
          "In the orange guides first",
          "In the yellow ID-number index, which points to the guide",
          "In the green tables first",
          "By radio, never in the book",
        ],
        answerIndex: 1,
        loci: ["hazaw-002"],
        family: "Recognition and Identification",
        reviewNote:
          "by number through the yellow ID-number index; by name through the blue name index. The index comes first, the guide second",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q03",
        stem: "Shipping papers inside the hazard area are used by:",
        options: [
          "Sending a responder in quickly",
          "Ignoring them entirely",
          "Getting their information from the driver at a safe location",
          "Photographing them from inside",
        ],
        answerIndex: 2,
        loci: ["hazaw-003"],
        family: "Recognition and Identification",
        reviewNote:
          "an identification source used the safe way: their information taken from the driver at a safe location, never by sending anyone back into the problem area",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q04",
        stem: "Placards are displayed on:",
        options: [
          "Individual packages",
          "Responders' helmets",
          "The ERG cover",
          "Transport vehicles and bulk containers",
        ],
        answerIndex: 3,
        loci: ["hazaw-004"],
        family: "Recognition and Identification",
        reviewNote:
          "placards ride transport vehicles and bulk containers; labels ride individual packages. Size and placement are the distinction",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q05",
        stem: "Using smell to identify a material is:",
        options: [
          "An exposure, not an identification — odour misleads and the clue costs the harm",
          "Standard practice",
          "Acceptable at arm's length",
          "Required before notifying",
        ],
        answerIndex: 0,
        loci: ["hazaw-005"],
        family: "Recognition and Identification",
        reviewNote:
          "eyes, binoculars, markings, papers, occupancy — smell is an exposure, not an identification: odour can mislead, some materials deaden it, and the cost of the clue is the harm itself",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q06",
        stem: "A material known only by name goes into:",
        options: [
          "The yellow number index",
          "The green tables",
          "The blue name index",
          "The placard table only",
        ],
        answerIndex: 2,
        loci: ["hazaw-006"],
        family: "Recognition and Identification",
        reviewNote:
          "by number through the yellow ID-number index; by name through the blue name index. The index comes first, the guide second",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q07",
        stem: "Identification is corroboration. The sources that narrow the picture are:",
        options: [
          "Smell and touch",
          "Container shape, markings, papers, and occupancy/location",
          "The driver's opinion alone",
          "The color of the vapor alone",
        ],
        answerIndex: 1,
        loci: ["hazaw-007"],
        family: "Recognition and Identification",
        reviewNote:
          "Container shape · placards/labels · shipping-paper information · occupancy or location",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q08",
        stem: "A placard by itself establishes:",
        options: [
          "The exact chemical name",
          "The packing group",
          "The ERG guide number",
          "The general hazard class or division",
        ],
        answerIndex: 3,
        loci: ["hazaw-008"],
        family: "Recognition and Identification",
        reviewNote:
          "a placard alone yields the general class or division: useful narrowing, never a specific identification",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q09",
        stem: "Placard and papers disagree about the material. You:",
        options: [
          "Report both, keep distance, treat the identification as unresolved",
          "Believe the placard",
          "Believe the papers",
          "Average them",
        ],
        answerIndex: 0,
        loci: ["hazaw-009"],
        family: "Recognition and Identification",
        reviewNote:
          "information, not a tie to break by preference: report both, keep distance, treat the identification as unresolved until safely confirmed",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q10",
        stem: "A bulk transfer at a chemical shed with a sheen at a hose connection is:",
        options: [
          "Not an Awareness concern",
          "Proof of the material's identity",
          "A recognition picture — occupancy, location, and activity are clues",
          "An Operations entry cue",
        ],
        answerIndex: 2,
        loci: ["hazaw-010"],
        family: "Recognition and Identification",
        reviewNote:
          "A recognition picture — occupancy, location, and activity are identification clues",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q11",
        stem: "When identification cannot be made safely, the material is:",
        options: [
          "Guessed from the container color",
          "Reported as unknown, with protective actions proceeding",
          "Identified by smell as a last resort",
          "Left unreported",
        ],
        answerIndex: 1,
        loci: ["hazaw-016"],
        family: "Recognition and Identification",
        reviewNote:
          "a lawful conclusion: when identification fails safely, the material is reported as unknown and protective actions proceed on that basis",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q12",
        stem: "Patterned symptoms in several people near a container are:",
        options: [
          "Coincidence until a placard is read",
          "A medical call only",
          "Grounds to enter",
          "People-as-indicators — recognition clues",
        ],
        answerIndex: 3,
        loci: ["hazaw-017"],
        family: "Recognition and Identification",
        reviewNote:
          "patterned symptoms in several people, a person down, an animal death near a container: recognition clues that strengthen the picture before any marking is read",
        citation: "NFPA 470 Ch. 5 §5.2",
      },
      {
        id: "hazaw-p1-q13",
        stem: "Your isolation position is:",
        options: [
          "Upwind and, where terrain matters, uphill/upstream",
          "Downwind, for a better view",
          "Inside the area's edge",
          "Wherever the apparatus parks",
        ],
        answerIndex: 0,
        loci: ["hazaw-027"],
        family: "Initiate Protective Actions",
        reviewNote:
          "establishing the area and denying entry to it, from a safe position — upwind and, where terrain matters, uphill and upstream",
        citation: "NFPA 470 Ch. 5 §5.3",
      },
      {
        id: "hazaw-p1-q14",
        stem: "The first protective action at Awareness level is to:",
        options: [
          "Begin defensive product control",
          "Wash the area down",
          "Isolate the area and deny entry, from a safe position",
          "Vent the container",
        ],
        answerIndex: 2,
        loci: ["hazaw-023"],
        family: "Initiate Protective Actions",
        reviewNote:
          "establishing the area and denying entry to it, from a safe position — upwind and, where terrain matters, uphill and upstream",
        citation: "NFPA 470 Ch. 5 §5.3",
        levelMark: true,
      },
      {
        id: "hazaw-p1-q15",
        stem: "A notification to dispatch leads with:",
        options: [
          "Your opinion of the material",
          "The location, what's involved as identified (or unknown), and container/release conditions",
          "A request to stand down other units",
          "The ERG guide number as the identification",
        ],
        answerIndex: 1,
        loci: ["hazaw-039", "hazaw-040"],
        family: "Notification",
        reviewNote:
          "location · what is involved as identified so far (or unknown) · container and release conditions — through the department's normal reporting chain, as soon as the picture supports it",
        citation: "NFPA 470 Ch. 5 §5.4",
      },
    ],
    accounting: [
      {
        kind: "p",
        text: "Keys ride in place, each derived from its drawn item's keyed proposition and explanation, read at full text from `hazmat-awareness.json` at pin `cc9c06f3…`. **The draw accounting, at item grain (restated under PLI's conform, Nov 10, 2026):**",
      },
      {
        kind: "bullets",
        items: [
          "**Recognition & Identification (22 items banked).** The drill relies on **twelve**: hazaw-001…010 · 016 · 017 — the flashcards map the same twelve. **hazaw-012 is relied in teaching** (it rides Part 2's highlighted-entry definition — the blue-index lookup whose entry is highlighted routes to the green tables) and is counted in neither the drilled twelve nor the unrelied set. **The unrelied nine**, by their true sub-kinds: the **pure guide-number three** (hazaw-011 · 013 · 015 — their keys speak a guide number; excluded from authored stock under the NH-4 fence) · the **method items** (hazaw-019 · 020 · 021 · 022 — the lookup's route and structure, with outputs embedded in their keys; likewise not relied) · the **clue items** (hazaw-014 · 018 — optics-at-distance and container-profile clues; held for a later package, no fence question).",
          "**The scenario carriers:** Protective Actions and Notification families — hazaw-023 · 027 (citing **§5.3**) · hazaw-039 · 040 (citing **§5.4**) — ride Parts 2–3 and the scenario rather than the counted drill; named here so the whole reliance is accounted.",
          "**Citations of record, scoped per family as the bank prints them:** the Recognition items cite **NFPA 470 Ch. 5 §5.2**; the Protective Actions carriers cite §5.3; the Notification carriers cite §5.4. No single sentence states the package's citation account whole — this paragraph is that account.",
          "**The ERG discipline (the NH-4 fence at this package's grain — a package election, as PLI's check states its grain):** authored study stock keys no lookup *output*. The drill's narration names the ERG's *doors* (yellow index · blue index · highlighted-to-green routing) because performing the lookup is the taught act; **no guide number and no distance in this package is presented as a fact to recall** — flashcard 6 was conformed to that rule at this filing's tail (its back now keys the act and the routing; the number is struck). The bank's own guide-number keys (hazaw-011/013/015) are passed stock and stand as banked; their fence adjudication stands as the QC filing carries it — transformed stock is bound whole under the fence; verbatim seeds of passed stock are a different grain, per PLI's check, and the two precedents never merge.",
        ],
      },
    ],
    scenario: {
      title: "The yard gate",
      narrative:
        "Your engine is first at a chemical distributor's yard at shift change. Through the gate you see a tanker mid-offload, a sheen spreading from a hose connection, and two yard workers coughing hard near the trailer; a third sits down on the curb, pale. The driver is walking toward you, papers in hand, waving you in.",
      decisionPoints: [
        {
          lead: "You do not go in.",
          text: "The picture is already a recognition picture — bulk transfer, sheen, patterned symptoms, a person down. You stop the crew at the gate, upwind, and the incident exists from here.",
          loci: ["hazaw-010", "hazaw-017", "hazaw-001"],
        },
        {
          lead: "The driver meets you at your ground.",
          text: "His papers come to you at the safe position — nobody re-enters for information. The papers name a material; through binoculars, the placard's number reads differently. Both are reported; the identification stands unresolved.",
          loci: ["hazaw-003", "hazaw-009"],
        },
        {
          lead: "The ERG is performed, not recited.",
          text: "The readable number goes into the yellow index in front of the crew; whatever it points to is the working guide, and the highlighted-entry rule decides whether the green tables open.",
          loci: ["hazaw-002", "hazaw-019"],
        },
        {
          lead: "Isolation.",
          text: "The area is isolated and entry denied from your position; the yard's own people are directed out by voice along the clean route.",
          loci: ["hazaw-023", "hazaw-028"],
        },
        {
          lead: "Notification.",
          text: "Dispatch gets the whole Awareness sentence: location and access point · the identification as it stands (conflicting, unresolved) · container and release conditions · your isolation position — and the request the level itself names: a HazMat response at the levels this incident needs, and EMS for the exposed.",
          loci: ["hazaw-040", "hazaw-043", "hazaw-048"],
        },
      ],
    },
    teachingPoints: [
      {
        text: "**Distance is the curriculum.** Every correct act in the scenario happens at the gate. If a student moves the crew forward for a better look, that is the failure the package exists to correct — not a style point, the level's definition.",
      },
      {
        text: "**The ERG is a tool with doors, not a trivia deck.** Drill the route (number→yellow · name→blue · highlight→green) until it is motor memory; the numbers the route produces belong to the incident at hand, not to recall.",
      },
      {
        text: "**\"Unknown\" is a professional answer.** Students feel unidentified as unfinished; hazaw-016 teaches the opposite — a named unknown with protective actions moving beats a confident guess.",
      },
      {
        text: "**The level boundary is a kindness, not a ceiling.** hazaw-026/033's line (entry and product control live at Operations) protects the Awareness responder; teach it as the system working as designed.",
        levelMark: true,
      },
    ],
    mistakes: [
      {
        title: "Smell as identification",
        text: "the oldest habit and the level's first prohibition",
        loci: ["hazaw-005"],
      },
      {
        title: "Going back for the papers",
        text: "information bought with exposure when the driver could carry it out",
        loci: ["hazaw-003"],
      },
      {
        title: "Placard-as-name",
        text: "reading the class diamond as a specific identification",
        loci: ["hazaw-008"],
      },
      {
        title: "Breaking a tie by preference",
        text: "believing one identifier over another instead of reporting both",
        loci: ["hazaw-009"],
      },
      {
        title: "Guide-number recall as mastery",
        text: "memorizing the ERG's outputs instead of performing its route (the NH-4 fence, named to students as method, not mystery)",
      },
      {
        title: "Drifting up the ladder",
        text: "the helpful reach toward product control or entry that belongs to Operations",
        loci: ["hazaw-026", "hazaw-033"],
        levelMark: true,
      },
    ],
    mistakesNote:
      "*Keyed to the error families the bank's own explanations document (the programme's Part 8 standard at this track's grain):*",
    sourceLines: [
      "**QC basis:** the Wave D QC filing for HazMat (post-rider `3b8b3e91…` — the Academy-state correction conformed by rider in the authoring act that produced this package), sustained at PLI Nov 10, 2026 (check `2d4996d2…`): Awareness 67 at `cc9c06f3…`, families 22/20/15/10, keys A15 · B19 · C17 · D16, eric-approved ×67 — hazaware-009's state riding its G-24 authority wherever named (not relied on in this package).",
      "**Corpus discipline:** NFPA 470 (2022) as the bank cites it (§5.2 on every drawn item); the ERG taught at ERG 2024's structure (indexes · guides · green tables) as a performed act. No pinpoint beyond the bank's own is claimed anywhere in this package.",
      "**The tell, disclosed as authored:** the drill's fifteen keys run **A2 · B10 · C3 · D0** as framed, machine-censused in the authoring act, printed here rather than smoothed — the Awareness propositions are uniform in shape (the distance-preserving act against three exposure-buying distractors) and the drill inherits it; the cure is PLI's to direct, in the standing form (re-derived distractor-order rotation at the growth/banking grain; no silent rotation, no padding).",
      "**State:** AUTHORED · STAGED · NOT BUILT · NOT SERVED. Operations and Technician tranche packages follow in programme order behind this package's check.",
    ],
  },
};
