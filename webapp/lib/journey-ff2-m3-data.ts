/**
 * FF-II Module 3 journey data — bodies assembled verbatim by script from
 * Division’s journey slice of record (Session 14 Module 3 sections +
 * Session 04 IFSTA 8th-edition guide extracts: Ch. 4 with each lesson,
 * §8.4 with L01 as the slice assigns), Dec 22, 2026. Objectives:
 * Division seated-objectives draft in seated form (Traced tails
 * stripped), PLI review PASS, Eric SME pass Dec 22, 2026 —
 * objectives only; lessons NOT VERIFIED. No graded assessment sets
 * have been cut for this module yet; practice arrays stand empty
 * with the state named per lesson.
 * Carried notes (Division slice, not resolved here): no lesson-count
 * conflict in this module (three lessons in every source); the
 * register’s Session 11 stub attribution for L01 (ff2-L03) conflicts
 * with that stub’s actual body — the foam stub is ff2-L02 — and the
 * discrepancy stands for PLI/Secretary. FF2-Q38 (NFPA 1962) stands
 * HELD for re-citation and appears in no pool in this module.
 */
export type Ff2M3Lesson = {
  id: string;
  title: string;
  body: string;
  practiceItemCount: number;
  objectivesState: string;
  objectives: string[];
  quizItems: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  flashcards: { front: string; back: string; bankId?: string; servesObjective?: string }[];
  bankItems: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  poolPractice: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  seatNote: string;
};

export const FF2_M3_LESSONS: Ff2M3Lesson[] = [
  {
    "id": "FF2-M3-L01",
    "title": "Class B Foam Selection & Proportioning",
    "body": "# Firefighter II Academy — Module 3: Flammable Liquids, Class B Foam & Utility Control (Lessons FF2-M3-L01 to L03)\n\n**Instructional Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition; **NFPA 1010 (2024)** underlying JPR mapping only.\n\n---\n\n## Lesson 3.1 (FF2-M3-L01): Class B Foam Concentrates, Proportioning & Nozzle Selection\nClass B foam extinguishes flammable liquid fires by **separating** fuel from oxygen, **cooling** fuel surfaces, and **suppressing** vapor release (`IFSTA 8th Ed. Ch. 19 [UNVERIFIED]`):\n- **Hydrocarbon Fuels** (gasoline, diesel, kerosene — nonpolar): extinguished with standard Class B foam (verify synthetic fluorine-free SFFF / department-approved concentrate).\n- **Polar Solvents** (ethanol, methanol, acetone — water-miscible): dissolve ordinary foam blankets and require **Alcohol-Resistant (AR)** Class B concentrates.\n- **Proportioning:** Match eductor flow rate, nozzle GPM, and concentrate percentage (commonly 1%–3% hydrocarbons; 3%–6% polar solvents `[UNVERIFIED]`), keeping hose lay length and elevation within eductor limits to avoid losing venturi suction.\n\n## Chapter 4 — Foam Fire Fighting, Liquid Fires, and Gas Fires\n**Objectives:** Classify Class A and Class B foams; explain foam proportioning, expansion, and application techniques; suppress flammable/combustible liquid fires and control pressurized gas leaks safely.\n\n### 4.1 Foam Fundamentals (Class A vs. Class B)\nFoam suppresses fire by **separating** fuel from oxygen, **cooling** burning surfaces, **smothering** vapors, and **penetrating** ordinary combustibles (Class A):\n- **Class A Foam:** Formulated for ordinary combustibles (wood, wildland, structural overhaul); lowers water surface tension so droplets soak deep into fuel.\n- **Class B Foam:** Formulated for flammable and combustible **liquids**. Match **hydrocarbons** (gasoline, diesel, jet fuel) with standard film-forming foams (note: verify transition to **fluorine-free foam / F3** per AHJ environmental policy; `UNVERIFIED`). Match **polar solvents** (alcohols, ketones, ethanol blends) with **alcohol-resistant (AR)** foams so the fuel does not dissolve the foam blanket.\n\n### 4.2 Proportioning & Application Methods\nCommon proportioning devices include **in-line foam eductors** (matching nozzle flow rate exactly to eductor rating), **balanced-pressure systems**, and **Compressed Air Foam Systems (CAFS)**. Apply Class B foam gently without plunging directly into fuel pools:\n- **Roll-on method:** Direct foam onto the ground ahead of a pool fire so it flows gently across the liquid surface.\n- **Bank-down method:** Direct foam off a vertical wall, tank shell, or bulkhead behind the fire so it slides calmly down onto the fuel.\n- **Rain-down method:** Arc foam high above an open tank or diked area so droplets fall softly across the surface without agitating burning liquid.\n\n### 4.3 Liquid & Pressurized Gas Fires\n- **Never extinguish a leaking pressurized gas fire** (propane, natural gas) **unless** you can immediately shut off the fuel flow valve—extinguishing flame while gas continues escaping creates an explosive vapor cloud! Cool exposed tanks heavily with unmanned water streams/monitors from uphill/upwind positions to prevent a **BLEVE (Boiling Liquid Expanding Vapor Explosion)**, and withdraw immediately if tank pressure-relief valves roar with rising pitch or tank metal discolors.\n- Protect exposures on Sides B, C, and D early when fighting bulk flammable-liquid fires.\n\n### 8.4 Foam Proportioning Checks & Spill Containment (FF-II Chapter 4)\nBefore applying Class B foam on a hydrocarbon or polar solvent incident, confirm four alignment checks: (1) **concentrate type** matches fuel class (standard vs. alcohol-resistant; confirm fluorine-free foam SOP where adopted); (2) **proportioning rate** matches concentrate label (commonly 1%, 3%, or 6% per manufacturer specification; `UNVERIFIED` pending product label); (3) **nozzle GPM rating** matches eductor GPM rating with proper inlet pressure and minimal friction loss beyond the eductor; and (4) **continuous water and concentrate supply** can sustain both knockdown and re-application if the blanket breaks down. On sloped terrain, construct **dikes or dams** downhill using absorbent pads, soil, or approved containment materials while keeping runoff away from storm drains and waterways.\n\n## Scenario Exercises — Recovered Pool\n\n*Seated from the recovered journey-ff2-m3-data.ts pool of record (recovered-ff2.json, 132,814 B, SHA-256 da26ec09…) under Eric's Dec 22, 2026 pool-seating ruling — academy-level binding, carried as the pool carries them.*\n\n### Scenario 1 — FF-II Scenario 01 — Initial Command & Transfer (IFSTA 8th FF-II Ch. 1)\n\n**Location:** Side A (Front)\n\n**Situation:** First-due acting officer arrives on Side A (Front) with fire showing from Division 2 window. Battalion Chief arrives 6 minutes later.\n\n**Action:** Establish named command on arrival ('Maple Street Command'), declare offensive mode, assign divisions, verify PAR, then give structured transfer briefing and announce transfer via radio.\n\n*Evidence label: PRIMARY-READ · Pool item FF2-SC01*\n\n### Scenario 2 — FF-II Scenario 02 — Structural Collapse Zone (IFSTA 8th FF-II Ch. 2)\n\n**Location:** Side B (Left) Wall\n\n**Situation:** A 30-foot unreinforced masonry wall on Side B (Left) begins bowing outward with cracking mortar during a defensive commercial fire.\n\n**Action:** Call emergency traffic immediately, establish >=45 ft collapse zone (1.5× wall height), pull crews/apparatus back, and keep perimeter secured.\n\n*Evidence label: UNVERIFIED · Pool item FF2-SC02*",
    "practiceItemCount": 21,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Classify** the fuel before selecting concentrate: match hydrocarbon fuels (gasoline, diesel, kerosene — nonpolar) to standard Class B foam, and polar solvents (ethanol, methanol, acetone — water-miscible) to alcohol-resistant (AR) Class B concentrate, because polar solvents dissolve an ordinary foam blanket.",
      "**Explain** how Class B foam extinguishes a flammable-liquid fire: it separates the fuel from oxygen, cools the fuel surface, and suppresses vapor release.",
      "**Proportion** the foam solution by matching eductor flow rate, nozzle GPM, and the concentrate percentage on the product label, keeping hose-lay length and elevation within eductor limits so venturi suction is not lost.",
      "**Run** the four pre-application alignment checks — concentrate type matches fuel class, proportioning rate matches the concentrate label, nozzle GPM matches eductor GPM, and water/concentrate supply can sustain knockdown and re-application — and dike downhill runoff with absorbent pads, soil, or approved containment materials, keeping runoff away from storm drains and waterways."
    ],
    "quizItems": [
      {
        "stem": "Your foam concentrate is rated at 3 percent. Proportioned correctly, a 100-gallon batch of finished foam solution contains:",
        "choices": [
          "3 gallons of water and 97 gallons of concentrate",
          "3 gallons of concentrate and 97 gallons of water",
          "30 gallons of concentrate and 70 gallons of water",
          "Equal parts concentrate and water"
        ],
        "key": 1,
        "rationale": "The percentage is concentrate per total finished solution: 3% means 3 parts concentrate to 97 parts water. Reversing it wastes concentrate, exhausts the tank in minutes, and still may not build a blanket that holds.",
        "citation": "NFPA 11 (foam proportioning); NFPA 1010 §7.3 (foam operations)",
        "bankId": "ff2-011",
        "servesObjective": "OBJ-3"
      },
      {
        "stem": "A finished foam blanket extinguishes and secures a fuel fire primarily by:",
        "choices": [
          "Chemically converting the fuel into a nonflammable liquid, so the fuel itself can never burn again even when exposed to air and heat afterward in the open",
          "Diluting the fuel until it can no longer burn",
          "Forming a vapor-tight blanket that separates the fuel surface from air and suppresses vapor release, with cooling as a supporting effect",
          "Electrically insulating the fuel from ignition sources"
        ],
        "key": 2,
        "rationale": "Foam works mainly by separation and vapor suppression — the blanket keeps fuel vapors from reaching air and air from reaching fuel, with some cooling along the way. That is exactly why a broken or burned-through blanket means reignition, and why the blanket gets maintained until the fuel is secure.",
        "citation": "NFPA 11 (how foam extinguishes); NFPA 1010 §7.3 (foam operations)",
        "bankId": "ff2-014",
        "servesObjective": "OBJ-2"
      },
      {
        "stem": "A fire involving a polar-solvent fuel (such as an alcohol-based liquid) requires what foam consideration?",
        "choices": [
          "Standard AFFF applied at double the normal percentage, even though the blanket breaks down on contact with the fuel",
          "Class A foam applied at 1 percent",
          "Alcohol-resistant (AR) foam concentrate, which forms a protective membrane on polar-solvent fuels",
          "Water alone, applied gently, so the surface is never disturbed by the application"
        ],
        "key": 2,
        "rationale": "Polar solvents are water-miscible — they dissolve and destroy ordinary foam blankets as fast as they are laid — so the alcohol-resistant concentrate's polymer membrane is the working difference, not a stronger percentage of the wrong foam. Higher percentages of standard AFFF still dissolve, Class A foam is a different tool for different fuel, and straight water spreads and feeds this fire family.",
        "citation": "NFPA 1010 (2024) §7.3.1",
        "bankId": "ff2-112",
        "servesObjective": "OBJ-1"
      }
    ],
    "flashcards": [
      {
        "front": "An inline eductor is in place, but the nozzle crew reports thin, watery foam. The most likely cause is:",
        "back": "The eductor and nozzle flows are mismatched, or there is excessive back pressure downstream of the eductor, so the eductor cannot pick up concentrate at its rated percentage — An eductor is a matched device: it needs its rated inlet pressure (commonly taught as about 200 psi) and a nozzle of the same rated flow, with limited hose and elevation downstream. When the match is wrong, pickup falls off or stops — and watery foam at the nozzle is the symptom.",
        "bankId": "ff2-013",
        "servesObjective": "OBJ-3"
      },
      {
        "front": "During a training evolution you are asked to verify that the finished foam at the nozzle is actually being proportioned at the intended percentage. The field method is to:",
        "back": "Sample the solution and check it with a refractometer (or conductivity meter) against the concentrate's calibration curve — Refractometer and conductivity testing compare solution samples against known-good mixtures of the same concentrate — the standard verification method. Color, guesswork, and tank levels alone do not verify a percentage.",
        "bankId": "ff2-015",
        "servesObjective": "OBJ-3"
      },
      {
        "front": "Twenty minutes into a foam operation, the acting officer's most important supply calculation is:",
        "back": "How much concentrate remains and how long it will last at the current flow — with resupply requested before the tank runs dry, not after — Foam operations fail at the logistics, not the nozzle: an officer who discovers an empty tank mid-attack loses the blanket and the fire. Tracking consumption and ordering early keeps the operation continuous.",
        "bankId": "ff2-064",
        "servesObjective": "OBJ-4"
      },
      {
        "front": "Which statement about inline foam eductors is correct?",
        "back": "It must be supplied at its rated inlet pressure (commonly 200 psi) and paired with a nozzle of matching rated flow — An eductor is a matched venturi device: it meters concentrate correctly only at its rated inlet pressure (commonly 200 psi) pushing through a nozzle of matching flow — mismatch either starves the foam or delivers plain water. It has no fixed hose limit of that kind, an inline eductor does not use pump-panel priming, and its pump-discharge mounting is exactly one of its normal configurations.",
        "bankId": "ff2-114",
        "servesObjective": "OBJ-3"
      }
    ],
    "bankItems": [
      {
        "stem": "The foam tank is running low and a well-meaning firefighter suggests topping it off with a different foam concentrate the station also stocks. The correct response is:",
        "choices": [
          "Mix them freely — all foam concentrates are chemically identical",
          "Mix them only if both concentrates are the same color",
          "Do not mix different foam concentrates in the same tank unless the manufacturer has confirmed they are compatible — mixing can gel or destroy the concentrate and ruin the whole supply",
          "Add water to the tank instead to stretch the remaining concentrate"
        ],
        "key": 2,
        "rationale": "Concentrates are different chemistries; incompatible mixtures can gel in the tank and lines and leave the apparatus with no usable foam at all. Diluting with water silently destroys the proportioning the nozzle crew is counting on.",
        "citation": "NFPA 11 (foam concentrate compatibility); NFPA 1010 §7.3 (foam operations)",
        "bankId": "ff2-060",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "A probationary firefighter uses 'foam solution' and 'finished foam' as if they were the same thing. The correct distinction is:",
        "choices": [
          "Foam solution is the proportioned mixture of concentrate and water; finished foam is that solution after air has been introduced and it has expanded at the nozzle or aspirator",
          "Finished foam is the concentrate before water is added",
          "Foam solution already contains the air; finished foam is what remains after it drains",
          "The two terms describe the same product at different temperatures"
        ],
        "key": 0,
        "rationale": "The production chain matters for troubleshooting: proportioning makes solution, aeration makes finished foam. Thin, watery discharge and poor expansion are different failures at different points in that chain.",
        "citation": "NFPA 1010 §7.3 (foam operations terminology)",
        "bankId": "ff2-061",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "Class A foam improves water's performance on a structure fire and on wildland fuels mainly by:",
        "choices": [
          "Turning the water into a vapor-proof blanket identical to Class B foam, sealing the fuel surface the same way foam does",
          "Raising the water's boiling point so it cannot turn to steam",
          "Making the water electrically conductive so it grounds the fire",
          "Reducing water's surface tension so it soaks into the fuel instead of running off, improving penetration and cooling"
        ],
        "key": 3,
        "rationale": "Class A foam is a wetting agent story: lower surface tension means the water penetrates porous fuel — upholstery, wood, duff — instead of beading and running off. It does not form the sealing film that Class B work depends on.",
        "citation": "NFPA 1010 §7.3 (Class A foam operations)",
        "bankId": "ff2-062",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "During overhaul near a foam-secured fuel spill, a firefighter walks through the foam blanket and breaks it in several places. The blanket must be:",
        "choices": [
          "Left alone; once applied, a foam blanket never needs maintenance",
          "Repaired — broken areas get re-covered with foam, because an open blanket releases fuel vapor and invites reignition until the fuel is removed or fully secured",
          "Washed away with a hose stream so the spill can be inspected",
          "Covered with absorbent pads, which replace the need for a blanket"
        ],
        "key": 1,
        "rationale": "A foam blanket is a maintained condition, not a one-time application: traffic, heat, and fuel breakthrough all open it. Crews protect and repair it, and nobody washes a secured spill back into an unsecured one.",
        "citation": "NFPA 11 (foam blanket maintenance); NFPA 1010 §7.3 (foam operations)",
        "bankId": "ff2-063",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "When applying foam to a flammable-liquid fire, the stream should be applied by:",
        "choices": [
          "Aim the stream directly into the center of the liquid pool, where the plunging stream does the least damage, driving the foam straight down through the fuel surface at full reach",
          "Bank or deflect the stream off an adjacent surface (or rain it down) so the foam flows gently onto the fuel without plunging",
          "Use the lowest pressure available regardless of pattern and gentle application is unnecessary",
          "Never apply foam where any hot metal is present, because heat alone stops the foam from working"
        ],
        "key": 1,
        "rationale": "The finished blanket is the product; a stream plunged into the fuel churns fuel through it and destroys the seal the application exists to build — so applicators bank the stream off a surface or rain it down gently. Aiming for the center of the pool does the opposite, low pressure alone does not fix a plunging stream, and foam over hot metal follows the same blanket logic rather than being prohibited.",
        "citation": "NFPA 1010 (2024) §7.3.1",
        "bankId": "ff2-113",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "Finished foam is classed by its expansion ratio — the volume of finished foam produced from a given volume of foam solution. The three classes, as NFPA 11 sets them, are:",
        "choices": [
          "Low expansion, up to 10:1; medium expansion, 10:1 to 100:1; high expansion, 100:1 to 500:1 — the classes follow the concentrate's rated expansion as manufactured",
          "Low expansion, up to 20:1; medium expansion, 20:1 to 200:1; high expansion, 200:1 to about 1000:1",
          "Low expansion, up to 50:1; medium expansion, 50:1 to 500:1; high expansion, above 500:1 — the classes are read off the finished foam's drain time",
          "The classes are set by concentrate percentage — 1%, 3%, and 6% — not by expansion"
        ],
        "key": 1,
        "rationale": "Expansion is the property that decides what a foam can do. Low-expansion foam is mostly water by volume and behaves like a coating — it is the hose-line foam of flammable-liquid work. As expansion rises the foam becomes mostly air: medium-expansion foam builds depth over spills and diked areas, and high-expansion foam fills spaces. The concentrate percentage is a separate fact — how much concentrate the solution carries — and confusing the two scales misreads both.",
        "citation": "NFPA 11 (foam expansion classes — Annex A.3.3.9 / §3.3.11.6); NFPA 1010 §7.3 (foam operations)",
        "bankId": "ff2-213",
        "servesObjective": "BODY-ONLY"
      }
    ],
    "seatNote": "Graded assessment set seated as amended (PLI 461st): 13 items (quiz 3 · flashcards 4 · bank 6) — ff2-111 and ff2-115 STRUCK as rotation-authored duplicates of the verified ff2-014/ff2-015, which ride. Coverage: OBJ-1 ×1 · OBJ-2 ×2 · OBJ-3 ×5 · OBJ-4 ×1 · body-only ×6. Carried discrepancies: the register names Session 11 stub ff2-L03 as this lesson’s partial baseline, but that stub’s body is Overhaul & Evidence Preservation (M4 grain) — the stub actually carrying this module’s foam rule is ff2-L02; the attribution is PLI/Secretary’s to settle. Chapter seat carried: S14 cites Essentials Ch. 19 [UNVERIFIED]; the PLI map seat and the Session 04 guide seat the module at FF-II Ch. 4. Lessons not yet SME-verified. Recovered-pool seating (Dec 22, 2026, Eric's ruling, form A): the pool of record's canonical practice sample (8 items) rides as the Practice — Recovered Pool group and its first two scenarios close the body — academy-level binding; per-lesson narrowing is PLI's reconcile. The pool's flashcards and checks do not seat under this form.",
    "poolPractice": [
      {
        "stem": "Which IFSTA Essentials 8th Edition chapter contains NIMS-ICS 200 incident command information?",
        "choices": [
          "FF-II Chapter 1 — Incident Scene Operations",
          "FF-II Chapter 5",
          "FF-II Chapter 7",
          "FF-I Chapter 1"
        ],
        "key": 0,
        "rationale": "IFSTA 8th Ed. places NIMS-ICS 200 material directly in FF-II Chapter 1. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2)",
        "bankId": "FF2-Q01",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "Which underlying standard contains the Firefighter II JPRs correlated to IFSTA 8th Edition?",
        "choices": [
          "NFPA 1010 (2024), Chapter 7",
          "NFPA 1010 (2024), Chapter 6",
          "NFPA 1010 (2024), Chapter 5",
          "ICC IBC Chapter 9"
        ],
        "key": 0,
        "rationale": "Firefighter II JPRs moved from NFPA 1001 Ch. 5 to NFPA 1010 (2024) Ch. 7. (IFSTA 8th Ed. FF-II / App. A (JPR: NFPA 1010, 2024 Ch. 7) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II / App. A (JPR: NFPA 1010, 2024 Ch. 7)",
        "bankId": "FF2-Q02",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "What new standalone JPR was added to Firefighter II in NFPA 1010 (2024)?",
        "choices": [
          "7.3.3 — Thermal Imaging",
          "6.1.1 — Uniform Inspection",
          "4.2.2 — Telephone Calls",
          "8.1.1 — Arson Warrants"
        ],
        "key": 0,
        "rationale": "Thermal Imaging (JPR 7.3.3) was added at the Firefighter II level in 2024. (IFSTA 8th Ed. FF-II Ch. 2 (JPR: NFPA 1010, 2024 §7.3.3) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 2 (JPR: NFPA 1010, 2024 §7.3.3)",
        "bankId": "FF2-Q03",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "When naming incident command on arrival, which identifier is clearest on the radio?",
        "choices": [
          "A geographic/location name (e.g., 'Oak Street Command')",
          "Your personal badge number",
          "The color of the sky",
          "Your apparatus mileage"
        ],
        "key": 0,
        "rationale": "Geographic command names stay constant even after command transfers. (IFSTA 8th Ed. FF-II Ch. 1 — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1",
        "bankId": "FF2-Q04",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "Which incident mode emphasizes exterior master streams and exposure protection due to extreme collapse risk?",
        "choices": [
          "Offensive mode",
          "Defensive mode",
          "Investigative mode",
          "Standby mode"
        ],
        "key": 1,
        "rationale": "Defensive operations prioritize responder safety when interior rescue/attack is untenable. (IFSTA 8th Ed. FF-II Ch. 1 — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1",
        "bankId": "FF2-Q05",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "What essential element belongs in every transfer-of-command briefing?",
        "choices": [
          "Casual speculation on blame",
          "Status, unit locations, hazards, water supply, and PAR accountability",
          "Personal lunch orders",
          "Future vacation dates"
        ],
        "key": 1,
        "rationale": "Structured briefings keep command seamless and accountability intact. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2)",
        "bankId": "FF2-Q06",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "What tone and content belong in a written incident report?",
        "choices": [
          "Observed facts, times, conditions, and actions taken",
          "Emotional opinions about occupants",
          "Guesses about insurance coverage",
          "Unverified rumors"
        ],
        "key": 0,
        "rationale": "Incident reports are legal public records and must remain factual and objective. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.1) — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.1)",
        "bankId": "FF2-Q07",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "When coordinating an interior attack, what must be confirmed before committing interior teams to IDLH?",
        "choices": [
          "Freshly waxed apparatus",
          "Continuous water supply and two-in/two-out RIT readiness",
          "Painted hose couplings",
          "Unlocked office cabinets"
        ],
        "key": 1,
        "rationale": "Water supply and rapid rescue support safeguard interior attack teams. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.2) — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.2)",
        "bankId": "FF2-Q08",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      }
    ]
  },
  {
    "id": "FF2-M3-L02",
    "title": "Roll-On, Bank-Down & Rain-Down Techniques",
    "body": "## Lesson 3.2 (FF2-M3-L02): Roll-On, Bank-Down & Rain-Down Foam Blanketing Tactics\nNever plunge a straight stream directly into a burning pool of liquid fuel—plunging drives foam underwater, breaks the vapor-sealing blanket, and spreads burning liquid! Use one of three gentle techniques:\n1. **Roll-On:** Direct foam stream onto the ground just in front of the spill so foam rolls gently across the fuel surface.\n2. **Bank-Down:** Deflect the stream off an adjacent vertical surface (tank wall, curb, building wall) so foam slides smoothly onto the pool.\n3. **Rain-Down:** Loft the stream high into the air above the spill so foam falls gently downward like rain onto the fuel surface.\n\n## Chapter 4 — Foam Fire Fighting, Liquid Fires, and Gas Fires\n**Objectives:** Classify Class A and Class B foams; explain foam proportioning, expansion, and application techniques; suppress flammable/combustible liquid fires and control pressurized gas leaks safely.\n\n### 4.1 Foam Fundamentals (Class A vs. Class B)\nFoam suppresses fire by **separating** fuel from oxygen, **cooling** burning surfaces, **smothering** vapors, and **penetrating** ordinary combustibles (Class A):\n- **Class A Foam:** Formulated for ordinary combustibles (wood, wildland, structural overhaul); lowers water surface tension so droplets soak deep into fuel.\n- **Class B Foam:** Formulated for flammable and combustible **liquids**. Match **hydrocarbons** (gasoline, diesel, jet fuel) with standard film-forming foams (note: verify transition to **fluorine-free foam / F3** per AHJ environmental policy; `UNVERIFIED`). Match **polar solvents** (alcohols, ketones, ethanol blends) with **alcohol-resistant (AR)** foams so the fuel does not dissolve the foam blanket.\n\n### 4.2 Proportioning & Application Methods\nCommon proportioning devices include **in-line foam eductors** (matching nozzle flow rate exactly to eductor rating), **balanced-pressure systems**, and **Compressed Air Foam Systems (CAFS)**. Apply Class B foam gently without plunging directly into fuel pools:\n- **Roll-on method:** Direct foam onto the ground ahead of a pool fire so it flows gently across the liquid surface.\n- **Bank-down method:** Direct foam off a vertical wall, tank shell, or bulkhead behind the fire so it slides calmly down onto the fuel.\n- **Rain-down method:** Arc foam high above an open tank or diked area so droplets fall softly across the surface without agitating burning liquid.\n\n### 4.3 Liquid & Pressurized Gas Fires\n- **Never extinguish a leaking pressurized gas fire** (propane, natural gas) **unless** you can immediately shut off the fuel flow valve—extinguishing flame while gas continues escaping creates an explosive vapor cloud! Cool exposed tanks heavily with unmanned water streams/monitors from uphill/upwind positions to prevent a **BLEVE (Boiling Liquid Expanding Vapor Explosion)**, and withdraw immediately if tank pressure-relief valves roar with rising pitch or tank metal discolors.\n- Protect exposures on Sides B, C, and D early when fighting bulk flammable-liquid fires.\n\n## Scenario Exercises — Recovered Pool\n\n*Seated from the recovered journey-ff2-m3-data.ts pool of record (recovered-ff2.json, 132,814 B, SHA-256 da26ec09…) under Eric's Dec 22, 2026 pool-seating ruling — academy-level binding, carried as the pool carries them.*\n\n### Scenario 1 — FF-II Scenario 01 — Initial Command & Transfer (IFSTA 8th FF-II Ch. 1)\n\n**Location:** Side A (Front)\n\n**Situation:** First-due acting officer arrives on Side A (Front) with fire showing from Division 2 window. Battalion Chief arrives 6 minutes later.\n\n**Action:** Establish named command on arrival ('Maple Street Command'), declare offensive mode, assign divisions, verify PAR, then give structured transfer briefing and announce transfer via radio.\n\n*Evidence label: PRIMARY-READ · Pool item FF2-SC01*\n\n### Scenario 2 — FF-II Scenario 02 — Structural Collapse Zone (IFSTA 8th FF-II Ch. 2)\n\n**Location:** Side B (Left) Wall\n\n**Situation:** A 30-foot unreinforced masonry wall on Side B (Left) begins bowing outward with cracking mortar during a defensive commercial fire.\n\n**Action:** Call emergency traffic immediately, establish >=45 ft collapse zone (1.5× wall height), pull crews/apparatus back, and keep perimeter secured.\n\n*Evidence label: UNVERIFIED · Pool item FF2-SC02*",
    "practiceItemCount": 11,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Refuse** the plunge: never drive a straight stream directly into a burning pool of liquid fuel — plunging drives foam under the fuel, breaks the vapor-sealing blanket, and spreads burning liquid.",
      "**Apply** foam by the roll-on method: direct the stream onto the ground just in front of the spill so the foam rolls gently across the fuel surface.",
      "**Apply** foam by the bank-down method: deflect the stream off an adjacent vertical surface — tank wall, curb, or building wall — so the foam slides smoothly down onto the pool.",
      "**Apply** foam by the rain-down method: loft the stream high into the air above the spill so the foam falls gently downward, like rain, onto the fuel surface."
    ],
    "quizItems": [
      {
        "stem": "Applying finished foam to a burning fuel pool, the technique that preserves the blanket is to:",
        "choices": [
          "Bank the foam off a nearby surface, or rain it down gently, so it flows across the fuel without plunging into it",
          "Plunge the stream directly into the center of the pool at full pressure so the foam is driven across the whole surface at once",
          "Sweep the stream back and forth through the flames as fast as possible",
          "Apply foam only to the far edges and let the center burn itself out"
        ],
        "key": 0,
        "rationale": "A plunging stream agitates the fuel and tears the blanket apart as fast as you build it. Gentle application lets the blanket spread across the surface, seal in vapors, and finish the extinguishment.",
        "citation": "NFPA 1010 §7.3 (foam application techniques)",
        "bankId": "ff2-012",
        "servesObjective": "OBJ-1"
      },
      {
        "stem": "A foam crew faces a fuel spill burning on open ground — a low, spreading pool with no tank wall or bulkhead anywhere near it. The application method built for this geometry is the roll-on, in which the stream is:",
        "choices": [
          "Plunged into the center of the pool so the foam is driven down and spreads from below",
          "Rained down from directly above the pool at maximum reach and pressure",
          "Directed at the near edge of the fuel surface at a low angle, so the foam rolls across the surface and builds the blanket progressively over the pool",
          "Banked off the ground well short of the pool so it creeps forward by gravity alone"
        ],
        "key": 2,
        "rationale": "Foam application has three geometries, and the ground chooses among them. Bank-down needs a surface to deflect from; rain-down suits large or obstructed areas; the roll-on is the open-ground method — the stream lands at the pool's near edge and the finished foam rolls forward across the fuel, laying the blanket down in the direction of travel without plunging into the fuel and churning the seal apart. A stream driven into the pool's center destroys the blanket it is trying to build.",
        "citation": "IFSTA, Essentials of Fire Fighting, 8th ed. (foam application — roll-on method); NFPA 1010 (2024) §7.3.1",
        "bankId": "ff2-187",
        "servesObjective": "OBJ-2"
      },
      {
        "stem": "A driver is trapped by a dashboard driven back and down onto their legs. After relief cuts free the dash structure, the dash roll technique frees the driver by:",
        "choices": [
          "Pulling the steering column straight up with a chain wrapped around it and a come-along anchored ahead of the car, until the column clears the driver's chest",
          "Pushing the entire front clip of the car sideways, off the passenger compartment",
          "Cutting the dashboard into sections and removing it from the car piece by piece",
          "Rolling the dashboard up and forward — a ram or spreader worked across the door opening rotates the dash away from the occupant, toward the front of the car"
        ],
        "key": 3,
        "rationale": "The roll uses the vehicle's own dash structure as the lever: relief cuts in the A-pillar area free the dash to move, and the tool — classically a ram or spreader set diagonally across the door opening — rotates the whole dash assembly up and forward, opening the space the driver's legs are trapped in. It is distinct from the dash lift, which jacks the dash straight up, and from the older column pull, which moved the steering column rather than the dash and has fallen from favor as dash entrapment replaced column entrapment.",
        "citation": "IFSTA Essentials 8e (FF-II volume — dashboard displacement techniques); NFPA 1010 §7.4.1 (vehicle rescue operations)",
        "bankId": "ff2-219",
        "servesObjective": "BODY-ONLY"
      }
    ],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "Graded assessment set seated (PLI 461st): 3 items (quiz 3) — the THIN mapped pool cut whole. OBJ-3 ×0 and OBJ-4 ×0 are the lesson's real gaps, named; nothing was borrowed across lessons to fill. The pool is THIN: 3 core items, carried as THIN (Batch 21); enlarging it is PLI adjudication, not done here. Lessons not yet SME-verified. Recovered-pool seating (Dec 22, 2026, Eric's ruling, form A): the pool of record's canonical practice sample (8 items) rides as the Practice — Recovered Pool group and its first two scenarios close the body — academy-level binding; per-lesson narrowing is PLI's reconcile. The pool's flashcards and checks do not seat under this form.",
    "poolPractice": [
      {
        "stem": "Which IFSTA Essentials 8th Edition chapter contains NIMS-ICS 200 incident command information?",
        "choices": [
          "FF-II Chapter 1 — Incident Scene Operations",
          "FF-II Chapter 5",
          "FF-II Chapter 7",
          "FF-I Chapter 1"
        ],
        "key": 0,
        "rationale": "IFSTA 8th Ed. places NIMS-ICS 200 material directly in FF-II Chapter 1. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2)",
        "bankId": "FF2-Q01",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "Which underlying standard contains the Firefighter II JPRs correlated to IFSTA 8th Edition?",
        "choices": [
          "NFPA 1010 (2024), Chapter 7",
          "NFPA 1010 (2024), Chapter 6",
          "NFPA 1010 (2024), Chapter 5",
          "ICC IBC Chapter 9"
        ],
        "key": 0,
        "rationale": "Firefighter II JPRs moved from NFPA 1001 Ch. 5 to NFPA 1010 (2024) Ch. 7. (IFSTA 8th Ed. FF-II / App. A (JPR: NFPA 1010, 2024 Ch. 7) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II / App. A (JPR: NFPA 1010, 2024 Ch. 7)",
        "bankId": "FF2-Q02",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "What new standalone JPR was added to Firefighter II in NFPA 1010 (2024)?",
        "choices": [
          "7.3.3 — Thermal Imaging",
          "6.1.1 — Uniform Inspection",
          "4.2.2 — Telephone Calls",
          "8.1.1 — Arson Warrants"
        ],
        "key": 0,
        "rationale": "Thermal Imaging (JPR 7.3.3) was added at the Firefighter II level in 2024. (IFSTA 8th Ed. FF-II Ch. 2 (JPR: NFPA 1010, 2024 §7.3.3) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 2 (JPR: NFPA 1010, 2024 §7.3.3)",
        "bankId": "FF2-Q03",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "When naming incident command on arrival, which identifier is clearest on the radio?",
        "choices": [
          "A geographic/location name (e.g., 'Oak Street Command')",
          "Your personal badge number",
          "The color of the sky",
          "Your apparatus mileage"
        ],
        "key": 0,
        "rationale": "Geographic command names stay constant even after command transfers. (IFSTA 8th Ed. FF-II Ch. 1 — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1",
        "bankId": "FF2-Q04",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "Which incident mode emphasizes exterior master streams and exposure protection due to extreme collapse risk?",
        "choices": [
          "Offensive mode",
          "Defensive mode",
          "Investigative mode",
          "Standby mode"
        ],
        "key": 1,
        "rationale": "Defensive operations prioritize responder safety when interior rescue/attack is untenable. (IFSTA 8th Ed. FF-II Ch. 1 — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1",
        "bankId": "FF2-Q05",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "What essential element belongs in every transfer-of-command briefing?",
        "choices": [
          "Casual speculation on blame",
          "Status, unit locations, hazards, water supply, and PAR accountability",
          "Personal lunch orders",
          "Future vacation dates"
        ],
        "key": 1,
        "rationale": "Structured briefings keep command seamless and accountability intact. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2)",
        "bankId": "FF2-Q06",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "What tone and content belong in a written incident report?",
        "choices": [
          "Observed facts, times, conditions, and actions taken",
          "Emotional opinions about occupants",
          "Guesses about insurance coverage",
          "Unverified rumors"
        ],
        "key": 0,
        "rationale": "Incident reports are legal public records and must remain factual and objective. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.1) — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.1)",
        "bankId": "FF2-Q07",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "When coordinating an interior attack, what must be confirmed before committing interior teams to IDLH?",
        "choices": [
          "Freshly waxed apparatus",
          "Continuous water supply and two-in/two-out RIT readiness",
          "Painted hose couplings",
          "Unlocked office cabinets"
        ],
        "key": 1,
        "rationale": "Water supply and rapid rescue support safeguard interior attack teams. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.2) — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.2)",
        "bankId": "FF2-Q08",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      }
    ]
  },
  {
    "id": "FF2-M3-L03",
    "title": "Pressurized Gas & Electrical Hazard Control",
    "body": "## Lesson 3.3 (FF2-M3-L03): Pressurized Flammable Gas Fires & Energized Electrical Control\n- **Pressurized Gas Cylinder / Propane Tank Fires:** **DO NOT extinguish the flame** unless you can immediately shut off the leaking gas valve—extinguishing an active gas leak without stopping fuel flow creates an invisible explosive vapor cloud! Cool the tank shell (especially the upper vapor space) with heavy water streams from a safe upwind/end-protected angle to prevent a **BLEVE** (Boiling Liquid Expanding Vapor Explosion) while advancing two coordinated hoselines to close the valve.\n- **Energized Electrical Hazards:** Establish wide perimeter isolation around downed power lines (treat every wire as energized), use Class C / non-conductive tactics, and wait for utility confirmation before contacting energized vaults or transformers.\n\n## Chapter 4 — Foam Fire Fighting, Liquid Fires, and Gas Fires\n**Objectives:** Classify Class A and Class B foams; explain foam proportioning, expansion, and application techniques; suppress flammable/combustible liquid fires and control pressurized gas leaks safely.\n\n### 4.1 Foam Fundamentals (Class A vs. Class B)\nFoam suppresses fire by **separating** fuel from oxygen, **cooling** burning surfaces, **smothering** vapors, and **penetrating** ordinary combustibles (Class A):\n- **Class A Foam:** Formulated for ordinary combustibles (wood, wildland, structural overhaul); lowers water surface tension so droplets soak deep into fuel.\n- **Class B Foam:** Formulated for flammable and combustible **liquids**. Match **hydrocarbons** (gasoline, diesel, jet fuel) with standard film-forming foams (note: verify transition to **fluorine-free foam / F3** per AHJ environmental policy; `UNVERIFIED`). Match **polar solvents** (alcohols, ketones, ethanol blends) with **alcohol-resistant (AR)** foams so the fuel does not dissolve the foam blanket.\n\n### 4.2 Proportioning & Application Methods\nCommon proportioning devices include **in-line foam eductors** (matching nozzle flow rate exactly to eductor rating), **balanced-pressure systems**, and **Compressed Air Foam Systems (CAFS)**. Apply Class B foam gently without plunging directly into fuel pools:\n- **Roll-on method:** Direct foam onto the ground ahead of a pool fire so it flows gently across the liquid surface.\n- **Bank-down method:** Direct foam off a vertical wall, tank shell, or bulkhead behind the fire so it slides calmly down onto the fuel.\n- **Rain-down method:** Arc foam high above an open tank or diked area so droplets fall softly across the surface without agitating burning liquid.\n\n### 4.3 Liquid & Pressurized Gas Fires\n- **Never extinguish a leaking pressurized gas fire** (propane, natural gas) **unless** you can immediately shut off the fuel flow valve—extinguishing flame while gas continues escaping creates an explosive vapor cloud! Cool exposed tanks heavily with unmanned water streams/monitors from uphill/upwind positions to prevent a **BLEVE (Boiling Liquid Expanding Vapor Explosion)**, and withdraw immediately if tank pressure-relief valves roar with rising pitch or tank metal discolors.\n- Protect exposures on Sides B, C, and D early when fighting bulk flammable-liquid fires.\n\n## Scenario Exercises — Recovered Pool\n\n*Seated from the recovered journey-ff2-m3-data.ts pool of record (recovered-ff2.json, 132,814 B, SHA-256 da26ec09…) under Eric's Dec 22, 2026 pool-seating ruling — academy-level binding, carried as the pool carries them.*\n\n### Scenario 1 — FF-II Scenario 01 — Initial Command & Transfer (IFSTA 8th FF-II Ch. 1)\n\n**Location:** Side A (Front)\n\n**Situation:** First-due acting officer arrives on Side A (Front) with fire showing from Division 2 window. Battalion Chief arrives 6 minutes later.\n\n**Action:** Establish named command on arrival ('Maple Street Command'), declare offensive mode, assign divisions, verify PAR, then give structured transfer briefing and announce transfer via radio.\n\n*Evidence label: PRIMARY-READ · Pool item FF2-SC01*\n\n### Scenario 2 — FF-II Scenario 02 — Structural Collapse Zone (IFSTA 8th FF-II Ch. 2)\n\n**Location:** Side B (Left) Wall\n\n**Situation:** A 30-foot unreinforced masonry wall on Side B (Left) begins bowing outward with cracking mortar during a defensive commercial fire.\n\n**Action:** Call emergency traffic immediately, establish >=45 ft collapse zone (1.5× wall height), pull crews/apparatus back, and keep perimeter secured.\n\n*Evidence label: UNVERIFIED · Pool item FF2-SC02*",
    "practiceItemCount": 23,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Refuse** to extinguish a pressurized-gas flame unless the leaking valve can be shut off immediately — extinguishing the flame while gas keeps flowing builds an invisible explosive vapor cloud.",
      "**Cool** the tank shell — especially the upper vapor space — with heavy water streams from a safe upwind, end-protected position (unmanned monitors where the guide seats them) to prevent a BLEVE, while two coordinated hoselines advance to close the valve, and protect exposures early on bulk flammable-liquid fires.",
      "**Withdraw** immediately on BLEVE warning signs: a pressure-relief valve roaring with rising pitch, or tank metal discoloring.",
      "**Isolate** energized electrical hazards: establish wide perimeter isolation around downed power lines, treat every wire as energized, use Class C / non-conductive tactics, and wait for utility confirmation before contacting energized vaults or transformers."
    ],
    "quizItems": [
      {
        "stem": "Flames are impinging directly on the upper, vapor-space portion of an LPG tank. Your priority cooling assignment is to:",
        "choices": [
          "Cool only the liquid level line — the vapor space does not matter, because the liquid below the line keeps the upper shell cool enough on its own in a steel tank",
          "Apply water to the vapor space of the shell, from a protected or unmanned position, to keep the metal below failure temperature and reduce BLEVE risk",
          "Approach the tank and manually open the relief valve to vent it faster",
          "Stop all water application, because water makes LPG expand"
        ],
        "key": 1,
        "rationale": "Metal in the vapor space has no liquid behind it to absorb heat, so that is where the shell weakens and a BLEVE begins. Cool the vapor space, work from protected positions, and treat warning signs — a rising relief-valve pitch, shell discoloration — as orders to withdraw.",
        "citation": "NFPA 1010 §7.3 (flammable gases fire control; BLEVE prevention)",
        "bankId": "ff2-009",
        "servesObjective": "OBJ-2"
      },
      {
        "stem": "An LPG cylinder is leaking and the escaping gas is burning steadily at the valve. Until the leak itself can be stopped, the correct tactic is generally to:",
        "choices": [
          "Extinguish the flame immediately with a dry chemical extinguisher, then look for the shutoff — an open flame at a leak is the hazard to remove first, before anything else is done",
          "Let the gas burn under control, cool exposures, and shut the supply if it can be done safely — do not extinguish the flame while gas is still escaping",
          "Knock the cylinder over so the leak points at the ground",
          "Spray a straight stream into the valve to freeze the leak shut"
        ],
        "key": 1,
        "rationale": "A burning leak is consuming the gas as it escapes; extinguishing it without stopping the flow builds an unburned vapor cloud that can explode when it finds ignition. Cool, protect exposures, and stop the flow — in that relationship, not flame-first.",
        "citation": "NFPA 1010 §7.3 (flammable gases fire control)",
        "bankId": "ff2-057",
        "servesObjective": "OBJ-1"
      },
      {
        "stem": "At a flammable-gas cylinder incident (§7.3.4), flame is impinging on the vapor space of a tank and the relief valve's sound is rising in pitch. The correct action is to:",
        "choices": [
          "Advance quickly and close the container's valve by hand before the relief valve lifts any further, working inside the flame's reach",
          "Apply foam to the vapor cloud to knock it down while crews withdraw from the vapor space",
          "Withdraw personnel to a safe distance and apply water from protected positions or unmanned streams",
          "Vent the container manually to relieve pressure faster from inside the hazard area"
        ],
        "key": 2,
        "rationale": "Flame impingement plus a vent that is losing the race — rising pitch, discoloration, increasing vent roar — is the BLEVE signature, and the only correct answer at that point is distance: crews pull back to protected positions and let unmanned streams work. Closing a valve inside the flame zone, venting by hand, and foam application on vapor all put people at the exact spot the warning signs say to leave.",
        "citation": "NFPA 1010 (2024) §7.3.4",
        "bankId": "ff2-108",
        "servesObjective": "OBJ-3"
      }
    ],
    "flashcards": [
      {
        "front": "A gasoline spill in a parking lot is burning, and a firefighter directs a straight stream into the pool from close range. The most likely result is:",
        "back": "The burning fuel floats on the water and is splashed and pushed outward, spreading the fire — Gasoline does not mix with water and is lighter than water, so it floats and travels wherever the water carries it — including out of the original pool. Class B pools are foam work (or dry chemical on small fires), not straight-stream work.",
        "bankId": "ff2-006",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "A warehouse fire involves drums of an alcohol-based solvent — a polar solvent. Ordinary AFFF will fail on this fuel, so the correct agent is:",
        "back": "An alcohol-resistant foam (AR-AFFF) formulated for polar solvents — Polar solvents — alcohols, ketones, and similar fuels — draw the water out of an ordinary foam blanket and destroy it; alcohol-resistant concentrates form a protective membrane on the fuel surface first. Matching the foam to the fuel is a pre-incident planning item, not a fireground guess.",
        "bankId": "ff2-007",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "Burning diesel fuel is flowing downhill from a ruptured tank truck toward a storm drain and an exposure building. Beyond extinguishment, your immediate tactical priorities are to:",
        "back": "Dike or dam the flow to contain the fuel, protect the drain and exposures, and keep burning fuel out of waterways — Containment is a first-order tactic on a fuel spill: diking keeps fuel out of drains and waterways, protects exposures, and keeps a containable problem from becoming an environmental incident. Flushing fuel into a drain is precisely the wrong answer, on every exam and every fireground.",
        "bankId": "ff2-008",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "Crews respond to a strong natural-gas odor inside a restaurant. There is no fire. Correct actions include evacuating the occupants, eliminating ignition sources, ventilating as appropriate, and:",
        "back": "Not operating electrical switches or appliances in the affected area, and notifying the gas utility — A switch arc is an ignition source, and you do not create ignition sources inside a gas atmosphere. Evacuate, control ignition from outside the hazard area where possible, meter and ventilate per procedure, and hand the leak itself to the utility.",
        "bankId": "ff2-010",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "A crew knocks down a small gasoline spill fire with a dry chemical extinguisher. The fire is out, but the spill is still on the pavement. The remaining hazard the officer must still address is:",
        "back": "Reignition — dry chemical interrupts the flame reaction but provides no cooling or vapor-suppressing blanket, so the fuel can flash again until the spill is secured or removed — Dry chemical buys knockdown, not security: it leaves hot fuel, vapors, and ignition sources in place. Securing the scene means eliminating the leak, applying foam where appropriate, and controlling ignition until the fuel is dealt with.",
        "bankId": "ff2-055",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "Gasoline has leaked from a vehicle in a low parking area, but the visible pool is twenty feet from a running generator. Crews should still treat the generator as an ignition threat because:",
        "back": "Gasoline vapors are heavier than air — they spread along the ground, collect in low areas, and can travel to a distant ignition source and flash back — Vapor density drives spill tactics: heavier-than-air vapors travel at grade level well beyond the visible liquid. Ignition control, ventilation, and hot-zone distances are all set by where the vapor can go, not just where the pool sits.",
        "bankId": "ff2-056",
        "servesObjective": "BODY-ONLY"
      }
    ],
    "bankItems": [
      {
        "stem": "A vehicle has sheared a natural gas meter at the curb and gas is blowing freely, with no fire. The first-arriving crew's approach should be:",
        "choices": [
          "Straight to the meter from downwind to read the dial before calling the utility",
          "From upwind and uphill of the leak, in full protective equipment, establishing a hazard area, eliminating ignition sources, and notifying the gas utility",
          "Through the gas cloud with the apparatus to reach the shutoff fastest",
          "From inside the nearest building, where the crew is sheltered from the plume and can watch the meter through a window while waiting for the utility crew to arrive"
        ],
        "key": 1,
        "rationale": "Gas you cannot see the edges of is not a place to drive or walk through: approach from upwind, stay out of the plume, control ignition, and let the utility handle its own system. Reading the meter is never the first-arriving mission.",
        "citation": "NFPA 1010 §7.3 (flammable gas emergencies)",
        "bankId": "ff2-058",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "Compared with gasoline, diesel fuel is harder to ignite at ordinary temperatures primarily because diesel has:",
        "choices": [
          "A lower flash point, which makes its vapors too rich to burn",
          "No hydrocarbons, so it produces no flammable vapor at all",
          "A flash point identical to gasoline; the difference is only its color and the additives refiners put in it for road use",
          "A higher flash point — it must be heated further before it gives off enough vapor to ignite"
        ],
        "key": 3,
        "rationale": "Flash point is the temperature at which a liquid produces ignitable vapor. Diesel's higher flash point makes it a combustible rather than flammable liquid at ambient temperatures — harder to light, but fully capable of burning once involved.",
        "citation": "NFPA 1010 §7.3 (liquid fuel properties)",
        "bankId": "ff2-059",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "Under the §202 definitions, a FLAMMABLE liquid is one having:",
        "choices": [
          "A boiling point below 100°F (0°C), measured the same way as its flash point, whatever the liquid's vapor pressure happens to be",
          "A specific gravity less than 1.0, like oil floating on water in a spill",
          "A flash point at or above 100°F (37.8°C), however long the liquid is heated, and however finely it is sprayed or atomized",
          "A flash point below 100°F (37.8°C), in combination with its vapor pressure limits"
        ],
        "key": 3,
        "rationale": "The 100°F line divides the liquid families by how readily they produce ignitable vapor at ordinary temperatures: below it, a liquid is flammable and can flash in a normal room; at and above it, the liquid is combustible and needs heating first. Boiling point, specific gravity, and color belong to other classifications — vapor production at ambient temperature is the hazard the definition prices.",
        "citation": "2021 IFC §202",
        "bankId": "ff2-106",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "Liquefied petroleum gas (propane) leaking from a container presents a particular hazard because:",
        "choices": [
          "It is heavier than air and pools in low areas such as basements, pits, and drains",
          "It rises rapidly and disperses at ceiling level the moment it escapes, leaving nothing at ground level to find an ignition source",
          "It is lighter than air like natural gas in every respect, including where a leak collects",
          "It is inert and displaces oxygen without igniting, so a leak can be ignored wherever it collects"
        ],
        "key": 0,
        "rationale": "Propane's vapor is roughly one and a half times as dense as air, so a leak does not disperse upward — it travels along the ground and collects in the low places (basements, pits, drains) where it finds ignition sources far from the leak. Carbon dioxide shares the sinking behavior but is not the fuel gas at issue, and neither oxygen nor natural gas pools at floor level (methane rises).",
        "citation": "IFSTA Essentials 8e (FF-II volume)",
        "bankId": "ff2-107",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "Why must a straight (solid) stream never be plunged directly into a burning flammable-liquid pool?",
        "choices": [
          "It cools the fuel below its flash point faster than any other pattern — the reason it is the preferred pattern for pool fires",
          "It can splash and spread the burning liquid beyond its containment, enlarging the fire area",
          "It seals the surface with a water film that keeps the fire from spreading",
          "It neutralizes the fuel's vapors on contact the moment it strikes the surface"
        ],
        "key": 1,
        "rationale": "A straight stream plunging into burning liquid does mechanical work the fire does not need: it splashes and carries burning fuel beyond its containment, enlarging the fire it was meant to shrink — the reason foam application techniques bank and deflect streams instead. Ventilating feeds the fire air, dragging the container moves the hazard, and waiting is not a tactic where exposures are threatened.",
        "citation": "IFSTA Essentials 8e (FF-II volume)",
        "bankId": "ff2-109",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "At a reported natural-gas leak inside a residence, the crew's actions must include:",
        "choices": [
          "Turn the building's lights on to see the leak source throughout the structure before anyone checks for gas",
          "Search the basement first without a meter, since methane is non-toxic because a meter only slows the search down",
          "Shut the gas off at the meter yourself as the first action in all cases — no exceptions, whatever the meter shows or the utility advises",
          "Evacuate occupants, approach from upwind, avoid operating electrical switches or appliances that could spark, and notify the gas utility"
        ],
        "key": 3,
        "rationale": "Gas-leak discipline is about removing sparks, not just flames: ordinary electrical switching is itself an ignition source, so the crew's hands stay off switches and appliances while evacuation and ventilation proceed from outside the gas envelope and the utility takes the shutoff role. Operating fans plugged into the structure's power, interior searches without meters, and wrenching a meter shut as a first act each put the ignition or the rescuer in the wrong place.",
        "citation": "IFSTA Essentials 8e (FF-II volume)",
        "bankId": "ff2-110",
        "servesObjective": "BODY-ONLY"
      }
    ],
    "seatNote": "Graded assessment set seated (PLI 461st): 15 items (quiz 3 · flashcards 6 · bank 6), 12 of them labeled body-only context. OBJ-4 (electrical) stands at ×0 across the whole pool — the lesson's depth gap, named, not papered over. Bank defect flagged: ff2-106's option A pairs 100°F with (0°C), internally inconsistent (100°F ≈ 37.8°C); the item rides verbatim — bank text is never corrected inside a seat; the cure runs at the bank's next touch. GAP NAMED: the register title’s “Electrical Hazard Control” reaches, in both bodies, only perimeter isolation, non-conductive tactics, and utility confirmation — no body teaches hands-on control beyond that boundary (no lockout/tagout, no vault entry, no approach-distance table); the deeper content stands PENDING body text. Lessons not yet SME-verified. Recovered-pool seating (Dec 22, 2026, Eric's ruling, form A): the pool of record's canonical practice sample (8 items) rides as the Practice — Recovered Pool group and its first two scenarios close the body — academy-level binding; per-lesson narrowing is PLI's reconcile. The pool's flashcards and checks do not seat under this form.",
    "poolPractice": [
      {
        "stem": "Which IFSTA Essentials 8th Edition chapter contains NIMS-ICS 200 incident command information?",
        "choices": [
          "FF-II Chapter 1 — Incident Scene Operations",
          "FF-II Chapter 5",
          "FF-II Chapter 7",
          "FF-I Chapter 1"
        ],
        "key": 0,
        "rationale": "IFSTA 8th Ed. places NIMS-ICS 200 material directly in FF-II Chapter 1. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2)",
        "bankId": "FF2-Q01",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "Which underlying standard contains the Firefighter II JPRs correlated to IFSTA 8th Edition?",
        "choices": [
          "NFPA 1010 (2024), Chapter 7",
          "NFPA 1010 (2024), Chapter 6",
          "NFPA 1010 (2024), Chapter 5",
          "ICC IBC Chapter 9"
        ],
        "key": 0,
        "rationale": "Firefighter II JPRs moved from NFPA 1001 Ch. 5 to NFPA 1010 (2024) Ch. 7. (IFSTA 8th Ed. FF-II / App. A (JPR: NFPA 1010, 2024 Ch. 7) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II / App. A (JPR: NFPA 1010, 2024 Ch. 7)",
        "bankId": "FF2-Q02",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "What new standalone JPR was added to Firefighter II in NFPA 1010 (2024)?",
        "choices": [
          "7.3.3 — Thermal Imaging",
          "6.1.1 — Uniform Inspection",
          "4.2.2 — Telephone Calls",
          "8.1.1 — Arson Warrants"
        ],
        "key": 0,
        "rationale": "Thermal Imaging (JPR 7.3.3) was added at the Firefighter II level in 2024. (IFSTA 8th Ed. FF-II Ch. 2 (JPR: NFPA 1010, 2024 §7.3.3) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 2 (JPR: NFPA 1010, 2024 §7.3.3)",
        "bankId": "FF2-Q03",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "When naming incident command on arrival, which identifier is clearest on the radio?",
        "choices": [
          "A geographic/location name (e.g., 'Oak Street Command')",
          "Your personal badge number",
          "The color of the sky",
          "Your apparatus mileage"
        ],
        "key": 0,
        "rationale": "Geographic command names stay constant even after command transfers. (IFSTA 8th Ed. FF-II Ch. 1 — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1",
        "bankId": "FF2-Q04",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "Which incident mode emphasizes exterior master streams and exposure protection due to extreme collapse risk?",
        "choices": [
          "Offensive mode",
          "Defensive mode",
          "Investigative mode",
          "Standby mode"
        ],
        "key": 1,
        "rationale": "Defensive operations prioritize responder safety when interior rescue/attack is untenable. (IFSTA 8th Ed. FF-II Ch. 1 — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1",
        "bankId": "FF2-Q05",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "What essential element belongs in every transfer-of-command briefing?",
        "choices": [
          "Casual speculation on blame",
          "Status, unit locations, hazards, water supply, and PAR accountability",
          "Personal lunch orders",
          "Future vacation dates"
        ],
        "key": 1,
        "rationale": "Structured briefings keep command seamless and accountability intact. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2) — PRIMARY-READ).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.1.2)",
        "bankId": "FF2-Q06",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "What tone and content belong in a written incident report?",
        "choices": [
          "Observed facts, times, conditions, and actions taken",
          "Emotional opinions about occupants",
          "Guesses about insurance coverage",
          "Unverified rumors"
        ],
        "key": 0,
        "rationale": "Incident reports are legal public records and must remain factual and objective. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.1) — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.1)",
        "bankId": "FF2-Q07",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      },
      {
        "stem": "When coordinating an interior attack, what must be confirmed before committing interior teams to IDLH?",
        "choices": [
          "Freshly waxed apparatus",
          "Continuous water supply and two-in/two-out RIT readiness",
          "Painted hose couplings",
          "Unlocked office cabinets"
        ],
        "key": 1,
        "rationale": "Water supply and rapid rescue support safeguard interior attack teams. (IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.2) — PACKAGE-ASSERTED).",
        "citation": "IFSTA 8th Ed. FF-II Ch. 1 (JPR: NFPA 1010, 2024 §7.2.2)",
        "bankId": "FF2-Q08",
        "servesObjective": "Recovered pool sample — academy-level binding (pool of record)"
      }
    ]
  }
];
