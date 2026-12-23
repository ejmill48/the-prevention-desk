/**
 * FF-II Module 4 journey data — bodies assembled verbatim by script from
 * Division’s journey slice of record (Session 14 Module 4 sections +
 * Session 04 IFSTA 8th-edition guide extracts: Ch. 5 + §8.5 for L01,
 * Ch. 6 + §8.6 for L02, Ch. 7 + §8.6 for L03; the package’s §4.4
 * capstone section rides at the close of L03’s body for the register
 * lesson’s capstone limb, flagged as the slice flags it), Dec 22,
 * 2026. Objectives: Division seated-objectives draft in seated form
 * (Traced tails stripped), PLI review PASS, Eric SME pass Dec 22,
 * 2026 — objectives only; lessons NOT VERIFIED. No graded assessment
 * sets have been cut for this module yet; practice arrays stand
 * empty with the state named per lesson.
 * Carried notes (Division slice, not resolved here): the register
 * carries THREE lessons; the Session 14 package splits its L03 in
 * two and its §4.4 capstone is NOT delivered as a register lesson.
 * The Session 11 stub attribution (ff2-L03) was adjudicated by PLI
 * to this module’s L01 on the bodies’ content; the register’s
 * FF2-M3 attribution stands as an open discrepancy (Secretary’s).
 */
export type Ff2M4Lesson = {
  id: string;
  title: string;
  body: string;
  practiceItemCount: number;
  objectivesState: string;
  objectives: string[];
  quizItems: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  flashcards: { front: string; back: string; bankId?: string; servesObjective?: string }[];
  bankItems: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  seatNote: string;
};

export const FF2_M4_LESSONS: Ff2M4Lesson[] = [
  {
    "id": "FF2-M4-L01",
    "title": "Protecting Suspect Origin & Chain of Custody",
    "body": "# Firefighter II Academy — Module 4: Origin/Cause Preservation, Hose Testing & Capstone (Lessons FF2-M4-L01 to L04)\n\n**Instructional Basis:** IFSTA *Essentials of Fire Fighting*, 8th Edition; **NFPA 1010 (2024)** underlying JPR mapping only.\n\n---\n\n## Lesson 4.1 (FF2-M4-L01): Fire Cause Indicators, Area of Origin & Evidence Chain of Custody\nFirefighter II personnel are NOT formal fire investigators, but they are the first guardians of **scene evidence** (`IFSTA 8th Ed. Ch. 21 [UNVERIFIED]`):\n- Watch for unusual indicators: multiple disconnected points of origin, unnatural pour patterns, trailers, tampered fire protection valves, or removed valuables.\n- **Protect in Place:** Stop digging/shoveling immediately, leave suspect appliances/debris untouched, limit foot traffic, maintain continuous **chain of custody** (guarding the scene so nobody enters unlogged), and notify the company officer to summon a fire investigator.\n- Maintain SCBA throughout overhaul until atmospheric monitoring confirms safe CO/HCN/O2 levels.\n\n## Chapter 5 — Fire Origin and Cause Determination\n**Objectives:** Distinguish accidental, natural, incendiary, and undetermined causes; protect physical fire scenes and chain of custody; document observations accurately for investigators.\n\nWhile formal cause determination and arson prosecution belong to certified fire investigators, **Firefighter II personnel are the first eyes on scene** who observe and preserve crucial clues:\n- **Observations during arrival/attack:** Note first-arriving vehicle positions, unlocked/forced doors, broken windows, unusual smoke colors/odors, occupant statements (exact words, not interpretations), blocked fire protection valves, and presence of fuel containers or ignition sources.\n- **Area of origin indicators:** V-patterns, inverted cone patterns, depth of char, calcination of gypsum board, spalling, and directional heat damage help investigators trace back to the point of origin—**never** rely on one single pattern alone without context.\n- **Evidence protection & chain of custody:** Leave suspicious items **in place** whenever safe, restrict foot traffic with scene tape, guard the entry point with a signed **scene security log**, take no unauthorized personal photos, and document every person who handles, moves, or secures physical evidence (exact time, date, location, name, signature).\n- **Legal authority:** Once overhaul finishes and active firefighting concludes, remaining on private property strictly for investigation generally requires **owner consent** or an **administrative/criminal search warrant** (follow AHJ legal counsel guidance).\n\n### 8.5 Scene Documentation & Legal Safeguards (FF-II Chapter 5)\nStrong origin and cause support starts with **zero alteration**. Never flip circuit breakers, turn gas valves beyond necessary life-safety shutoff without noting original position, scoop debris into piles over the suspected point of origin, or discard burned appliances before an investigator releases the scene. When recording written observations for your company officer or fire investigator, document:\n- First-arriving smoke volume, color, buoyancy, and location on Sides A–D.\n- Original status of exterior doors and windows (locked, ajar, forced prior to arrival, broken glass inside vs. outside).\n- Exact wording of spontaneous occupant or witness statements with name and contact information.\n- Any fire protection system conditions observed (closed sprinkler valve, silenced alarm panel, missing extinguishers).",
    "practiceItemCount": 13,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Recognize** suspect-origin indicators during attack and overhaul — multiple disconnected points of origin, unnatural pour patterns, trailers, tampered fire-protection valves, and removed valuables — while remembering FF-II personnel are the first guardians of scene evidence, not formal fire investigators.",
      "**Protect** the scene in place: stop digging and shoveling immediately, leave suspect appliances and debris untouched, limit foot traffic, restrict entry with scene tape, and guard the entry point with a signed scene security log so chain of custody is continuous until an investigator arrives.",
      "**Record** first-arriving observations accurately for the company officer and investigator — vehicle positions, door and window status, smoke volume/color/buoyancy and location on every side of the building, exact occupant or witness words (not interpretations), and fire-protection system conditions — and document every person who handles, moves, or secures physical evidence with time, date, location, name, and signature; never rely on a single burn pattern alone when reading origin indicators.",
      "**Maintain** SCBA throughout overhaul until atmospheric monitoring confirms safe CO, HCN, and O₂ levels, and observe the legal boundary: once firefighting concludes, remaining on private property for investigation generally requires owner consent or an administrative/criminal search warrant under AHJ legal counsel guidance."
    ],
    "quizItems": [
      {
        "stem": "During overhaul in a room you believe is the area of origin, the fire investigator has not yet arrived. As the senior firefighter on the crew, you should:",
        "choices": [
          "Limit overhaul in the suspected area, preserve evidence in place where possible, and note and report what your crew observed and anything that had to be moved",
          "Complete a thorough overhaul and wash the room down so the investigator starts with a clean scene, free of the debris and water that would slow the examination of the room",
          "Carry the debris out to the yard so it can be sorted faster",
          "Allow crew members to keep unusual items as souvenirs"
        ],
        "key": 0,
        "rationale": "Firefighter II does not determine cause — but firefighters can easily destroy it. Minimal disturbance in the suspected area, documentation of what was moved and why, and scene protection until the investigator releases the area are the firefighter's part of the investigation.",
        "citation": "NFPA 1010 §7.3.5 (fire cause awareness and evidence preservation)",
        "bankId": "ff2-026",
        "servesObjective": "OBJ-2"
      },
      {
        "stem": "Investigators use fire patterns when searching for an area of origin because:",
        "choices": [
          "Smoke color alone identifies the exact point of origin",
          "The highest point of damage in a room is always the origin",
          "Patterns such as V-patterns point back toward their source, and the search generally works from the least damaged areas toward the most damaged",
          "Fire patterns become meaningless as soon as any ventilation has occurred, because moving air redraws every pattern the fire leaves behind it on scene"
        ],
        "key": 2,
        "rationale": "Full pattern interpretation is the investigator's discipline (systematized in NFPA 921). The firefighter's awareness level is this: a V-pattern's point aims back toward its heat source, damage gradients run least-to-most toward the origin, and an accurate report of what you saw is evidence in itself.",
        "citation": "NFPA 1010 Ch. 7 (fire cause and origin awareness); NFPA 921 (investigation methodology — investigator discipline)",
        "bankId": "ff2-027",
        "servesObjective": "OBJ-3"
      },
      {
        "stem": "Which observation during size-up and fire attack most warrants an immediate note to your officer as a possible incendiary indicator?",
        "choices": [
          "Two separate, unconnected fires in different parts of the building, with no natural fire path between them",
          "Heavy fire showing on arrival at a kitchen fire, which always means the fire was set deliberately in that room",
          "A dog barking in the yard next door",
          "Furniture arranged in the center of a living room"
        ],
        "key": 0,
        "rationale": "Multiple unconnected points of origin are a classic incendiary indicator, alongside trailers, contents removed before the fire, and signs of forced entry. Firefighters observe, protect, note, and report — they do not accuse, and they do not draw the conclusion themselves.",
        "citation": "NFPA 1010 Ch. 7 (incendiary indicators awareness)",
        "bankId": "ff2-030",
        "servesObjective": "OBJ-1"
      }
    ],
    "flashcards": [
      {
        "front": "At a house fire, a neighbor tells you she saw a man run from the side door just before the alarm sounded. Your correct action is to:",
        "back": "Note the witness's information, pass it promptly to your officer or the investigator, and record your own first-arrival observations in the incident report — Firefighters capture and forward; investigators investigate. Your documented first observations — smoke and flame conditions on arrival, doors and windows found open or closed, who was present — are perishable evidence that no one can recreate later.",
        "bankId": "ff2-028",
        "servesObjective": "OBJ-3"
      },
      {
        "front": "During size-up of a house fire you notice clear footprints and a tire track in fresh mud leading to a rear door that stands open. Before crews cross that area, you should:",
        "back": "Protect the area from traffic, keep apparatus and personnel out of it, and report the observation to your officer for the investigator — Exterior evidence is as fragile as interior evidence, and a single apparatus tire ends it. Firefighters preserve and report; following the tracks is the investigator's work, done with methods a fire crew's boots would destroy.",
        "bankId": "ff2-075",
        "servesObjective": "OBJ-2"
      },
      {
        "front": "During overhaul of a fire-damaged rental house, your crew notes the rooms are almost empty — nearly all furniture and personal belongings are absent, though the tenant reportedly lived there until the fire. This observation should be:",
        "back": "Noted factually and reported to your officer or the investigator as a possible indicator — without accusing the occupant or drawing a conclusion yourself — Contents removed before a fire is a recognized incendiary indicator — and an indicator is a fact to report, not a verdict to deliver. Firefighters observe, protect, note, and report; investigators and courts draw conclusions.",
        "bankId": "ff2-079",
        "servesObjective": "OBJ-1"
      },
      {
        "front": "Regarding fire cause and origin (§7.3.5), the FF-II firefighter's responsibility at a structure fire is to:",
        "back": "Protect the suspected area of origin, note and report fire conditions and observations on arrival, and preserve evidence for investigators — The first crew writes the scene's only unedited draft: what they saw on arrival — smoke and flame behavior, doors and windows open or shut, who was present — is evidence that exists nowhere else, and preserving it (and the area it points to) is the FF-II's whole investigative role. Determining origin and cause is the investigator's discipline, overhaul proceeds under direction where evidence is concerned, and accelerant testing belongs to the laboratory chain, not the engine company.",
        "bankId": "ff2-126",
        "servesObjective": "OBJ-2"
      },
      {
        "front": "To preserve physical evidence at a fire scene, firefighters must:",
        "back": "Leave potential evidence undisturbed, limit access to the area, and document who enters it — Evidence survives by being left alone inside a controlled perimeter: every entry, movement, and well-meant cleanup between the fire and the investigator degrades what the scene can still say. Hosing down 'cleans' nothing forensically, moving artifacts destroys their positional evidence, and souvenir-taking is spoliation with a keepsake's excuse.",
        "bankId": "ff2-127",
        "servesObjective": "OBJ-2"
      },
      {
        "front": "How does overhaul interact with origin-and-cause work?",
        "back": "Coordinate with the investigator and limit overhaul in the area of origin to what fire extinguishment requires — Overhaul is where evidence goes to die usefully — necessary for extinguishment, destructive by design — so in the suspected origin area it proceeds only as far as extinguishment requires and under the investigator's direction where one is engaged. Full overhaul before investigation, furniture removal for convenience, and washing patterns away each complete the fire's work on the evidence.",
        "bankId": "ff2-130",
        "servesObjective": "OBJ-2"
      }
    ],
    "bankItems": [
      {
        "stem": "A smoldering mattress in the suspected room of origin must be dragged outside to complete extinguishment. The firefighter-correct way to handle it is:",
        "choices": [
          "Refuse to move it under any circumstances until the investigator arrives",
          "Move it and say nothing; overhaul is expected to disturb scenes",
          "Move it as required for extinguishment, but note — and photograph if department procedure provides — its original position and condition, and report exactly what was moved and why",
          "Burn it completely in the yard so no evidence questions arise"
        ],
        "key": 2,
        "rationale": "Extinguishment outranks preservation — a still-burning item gets moved. What preservation requires is the record: where it was, what it looked like, and what the crew did, reported while the memory is fresh.",
        "citation": "NFPA 1010 Ch. 7 (evidence preservation during overhaul)",
        "bankId": "ff2-076",
        "servesObjective": "OBJ-3"
      },
      {
        "stem": "While your crew works, the homeowner tells you, 'I left a candle burning next to the curtains when I ran out.' Your correct handling of that statement is to:",
        "choices": [
          "Remember it accurately, pass it promptly to your officer or the investigator, and include your own observations in the incident report — without conducting your own interrogation",
          "Question the homeowner in depth on scene to test whether the story changes",
          "Announce the cause of the fire to the gathered neighbors",
          "Keep it to yourself, since the statement was made casually"
        ],
        "key": 0,
        "rationale": "An occupant's first account is perishable evidence. The firefighter's role is capture and forward — accurately, promptly, and without turning a statement into an interrogation or a public cause determination.",
        "citation": "NFPA 1010 Ch. 7 (origin/cause awareness; witness information)",
        "bankId": "ff2-077",
        "servesObjective": "OBJ-3"
      },
      {
        "stem": "At the awareness level, a V-shaped burn pattern on a wall tells the firefighter:",
        "choices": [
          "A V-pattern proves an accelerant was used, and is the first thing investigators look for",
          "The lowest point of the V is always the exact point of origin in every case, however the fire actually traveled, and the investigator's job is simply to confirm it",
          "A V-pattern's apex points generally toward the area from which the fire spread — an indicator for investigators, not a determination of origin",
          "Ventilation has no effect on fire patterns or the patterns it leaves behind"
        ],
        "key": 2,
        "rationale": "Awareness-level pattern reading is directional, not determinative: the V opens toward the fire's travel and its apex region points back along the path — one indicator among several, read with the ventilation and fuel context, and handed to investigators as an observation. The apex does not name the cause, patterns do not read themselves in reverse from damage alone, and ventilation effects are real confounders, not cancellations.",
        "citation": "IFSTA Essentials 8e (FF-II volume)",
        "bankId": "ff2-128",
        "servesObjective": "OBJ-3"
      },
      {
        "stem": "When occupants or bystanders report what they saw before the fire department arrived, the FF-II firefighter should:",
        "choices": [
          "Interview all witnesses together so they can agree on a single account before anyone writes anything down, and settle their differences as a group",
          "Record only the witnesses whose accounts support the crew's theory and set the rest aside",
          "Wait until the incident report is due at the end of the week — promptness matters less than convenience",
          "Identify witnesses and record their observations promptly and factually, and pass them to the investigator"
        ],
        "key": 3,
        "rationale": "Witness value decays by the hour and distorts by the retelling — capturing who saw what, verbatim and early, preserves the one version investigators can weigh. Group witness discussions cross-contaminate accounts, conclusions are the investigator's to draw, and waiting for the report deadline forfeits the memory the interview exists to save.",
        "citation": "NFPA 1010 (2024) §7.3.5",
        "bankId": "ff2-129",
        "servesObjective": "OBJ-3"
      }
    ],
    "seatNote": "Graded assessment set seated (PLI 462nd): 13 items (quiz 3 · flashcards 6 · bank 4) — the mapped pool cut whole; OBJ-4 ×0 stands as the lesson's gap, named. The Session 11 stub ff2-L03 (Overhaul & Evidence Preservation) supports this lesson at stub grain under PLI’s bodies-govern adjudication; the register’s attribution of that stub to FF2-M3-L01 stands as an open discrepancy for the Secretary. Chapter seat carried: S14 cites Essentials Ch. 21 [UNVERIFIED]; the PLI map seat and the Session 04 guide seat this matter at FF-II Ch. 5. Lessons not yet SME-verified."
  },
  {
    "id": "FF2-M4-L02",
    "title": "Annual Hose & Appliance Service Testing",
    "body": "## Lesson 4.2 (FF2-M4-L02): Annual Fire Hose, Coupling & Appliance Service Testing\nAnnual service testing verifies hose integrity under controlled hydrostatic test pressure (`IFSTA 8th Ed. Ch. 22 [UNVERIFIED]`):\n- Lay hose out cleanly without kinks (commonly max 300 ft per test line `[UNVERIFIED]`), mark coupling collars to spot slippage, fill slowly while bleeding ALL trapped air (air pockets store dangerous explosive energy!), raise pressure steadily to required test pressure (verify NFPA 1962 service test psi for attack vs. supply hose `[UNVERIFIED]`), hold for required duration while inspecting from a safe angle, drain, and log every hose ID number.\n\n## Chapter 6 — Maintenance and Testing Responsibilities\n**Objectives:** Inspect, service-test, and document condition for fire hose, apparatus lighting/power equipment, generators, and rescue tools; tag out deficient gear cleanly.\n\n### 6.1 Power Plants, Generators, and Rescue Tools\nVerify fuel levels, oil/fluid levels, air filters, spark plugs, cords, plugs, and GFCI protection on portable generators and power equipment weekly and after every incident. Inspect hydraulic/battery-powered rescue tools for fluid leaks, nicked high-pressure hoses, worn spreader tips, cracked cutter blades, and full battery charge cycles. Run equipment outdoors or with approved exhaust capture.\n\n### 6.2 Annual Service Testing of Fire Hose *(Underlying JPR: NFPA 1010, 2024 §7.5.2)*\nFollow department SOP and adopted testing guidelines (commonly aligned with **NFPA 1962** intervals; `UNVERIFIED` pending AHJ edition):\n1. Lay out hose straight without kinks on a flat surface free of sharp debris; verify **maximum length** and clear serial tags.\n2. Mark hose jackets cleanly at each coupling with a pencil/marker to detect **coupling slippage** during pressurization.\n3. Connect to a hose tester or pumper manifold, fill slowly with water while **bleeding all air** (trapped air acts as a violent spring if hose bursts!).\n4. Raise pressure gradually to the specified service test pressure (verify exact rating for attack vs. supply hose per AHJ/NFPA 1962 table; `UNVERIFIED`), hold for the mandated duration (typically 3–5 minutes), and inspect along the full length from a safe distance for leaks, jacket separation, blisters, or coupling slippage.\n5. Release pressure slowly, drain thoroughly, dry completely, log test date/result per hose ID number, and **immediately red-tag and remove from service** any defective section.\n\n### 8.6 Maintenance Records & Pre-Incident Survey Updates (FF-II Chapters 6–7)\nEvery maintenance check, annual hose service test, generator load run, and hydraulic rescue tool inspection requires **dated written documentation** listing the unique equipment ID, inspector name, test pressure or runtime metrics, pass/fail status, and corrective action or red-tag date. Unrecorded maintenance cannot be verified after an equipment failure. Likewise, **pre-incident surveys** stay valuable only when updated after major renovations, occupancy changes, new hazardous materials deliveries, or blocked fire lane modifications—sharing updates promptly with responding shifts so every crew pulls onto Side A with accurate, current intelligence.\n\n---",
    "practiceItemCount": 13,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Prepare** hose for annual service testing: lay it out cleanly, straight and without kinks on a surface free of sharp debris, verify the section’s ID/serial tag, and mark the jacket cleanly at each coupling so coupling slippage shows under pressure.",
      "**Pressurize** the test line safely: fill slowly with water while bleeding ALL trapped air — trapped air stores dangerous explosive energy if a section bursts — then raise pressure gradually to the service test pressure specified by department SOP and the adopted testing guideline, hold for the mandated duration, and inspect the full length from a safe distance/angle for leaks, jacket separation, blisters, or coupling slippage.",
      "**Complete** the test record: release pressure slowly, drain and dry the section thoroughly, log test date and result against every hose ID number with inspector name, pressure metrics, and pass/fail status — and red-tag and remove from service immediately any defective section."
    ],
    "quizItems": [
      {
        "stem": "During a service test, a length of hose bursts near a coupling as it reaches test pressure. You should:",
        "choices": [
          "Re-couple the length and keep retesting it until it passes",
          "Remove the length from service, tag or mark it as failed, and record the failure in the hose records",
          "Cut off the damaged end, re-couple it, and return it to the apparatus without a record of the failure or the repair",
          "Lower the test pressure and retest the length until it holds"
        ],
        "key": 1,
        "rationale": "A burst at test pressure is the test doing its job — on the test ground instead of at a fire. Failed hose leaves service, gets identified so it cannot drift back onto an apparatus, and the record shows what failed and when.",
        "citation": "NFPA 1930 (service test failures); NFPA 1010 Ch. 7 (hose testing)",
        "bankId": "ff2-032",
        "servesObjective": "OBJ-3"
      },
      {
        "stem": "A safe service-test setup, before pressure is applied, includes:",
        "choices": [
          "Hose laid out straight without kinks or twists, couplings checked and secured, air purged as the hose fills, pressure raised gradually, and the test area kept clear of personnel",
          "Coiling the extra hose neatly at the pump panel to save space",
          "Standing on the hose to hold it down while it pressurizes",
          "Filling the hose from a discharge outlet at full pump pressure as fast as possible"
        ],
        "key": 0,
        "rationale": "A hose failure at test pressure is a violent event. The safety discipline — straight lays, checked couplings, air purged, gradual pressure, and nobody standing in the whip zone — is what keeps a testing injury from replacing the fireground injury the test exists to prevent.",
        "citation": "NFPA 1930 (service test procedure and safety); NFPA 1010 Ch. 7 (hose testing)",
        "bankId": "ff2-033",
        "servesObjective": "OBJ-2"
      },
      {
        "stem": "Before the annual service test begins, each length of hose laid out must be:",
        "choices": [
          "Identified by its unique inventory number, so the test result is recorded against that specific length",
          "Identified only by the apparatus it came from",
          "Tested anonymously; results are recorded for the inventory as a whole, since individual lengths are interchangeable on the apparatus",
          "Marked with the name of the firefighter laying it out"
        ],
        "key": 0,
        "rationale": "Hose records work because they are per-length: a pass, a failure, and a repair history all attach to an identified length. Anonymous testing produces a pile of hose and a number, neither of which protects the next crew.",
        "citation": "NFPA 1930 (hose identification and records); NFPA 1010 Ch. 7 (hose testing)",
        "bankId": "ff2-080",
        "servesObjective": "OBJ-1"
      }
    ],
    "flashcards": [
      {
        "front": "A complete hose record for an individual length of hose includes:",
        "back": "Its unique inventory identification number, size and type, test dates and pressures, test results, and its repair or removal-from-service history — Records turn hose from anonymous lengths into managed equipment: identity, test history, and final disposition are all traceable to the individual length. That record is also what an after-action review — or a court — will ask for after a failure.",
        "bankId": "ff2-034",
        "servesObjective": "OBJ-3"
      },
      {
        "front": "While hose is held at test pressure, the inspection is conducted:",
        "back": "From a safe position — checking each length and coupling for leaks, slipping couplings, and jacket defects without straddling the hose or standing in line with a coupling — A coupling or jacket failure at test pressure releases energy violently and without warning. Observation happens from outside the whip and jet zone — the test exists to find failures without anyone being in front of them.",
        "bankId": "ff2-081",
        "servesObjective": "OBJ-2"
      },
      {
        "front": "Under the hose service-testing standard (§7.5.5), attack hose and supply hose are service tested at:",
        "back": "300 psi for attack hose and 250 psi for supply (large-diameter) hose — The service test prices the two families differently because their working pressures differ: attack hose proves at 300 psi; large-diameter supply hose, built for relay pressures rather than attack pressures, proves at 250. Testing supply hose to attack pressures damages sound hose, waiving tests invites the burst that injures a crew, and 150 psi proves almost nothing.",
        "bankId": "ff2-131",
        "servesObjective": "OBJ-2"
      },
      {
        "front": "Safety during a hose service test requires that:",
        "back": "Hose is restrained against movement, the test area is controlled, and personnel stay clear of couplings and the pressurized layout — A service test stores the energy of a small bomb along every length, so the test area is run like one: restrained lines, marked boundaries, and nobody in line with a coupling when pressure comes up — most test injuries are standing-in-the-wrong-place injuries. Slow walking alongside pressurized hose is exactly the exposure the boundary exists to remove.",
        "bankId": "ff2-132",
        "servesObjective": "OBJ-2"
      },
      {
        "front": "In the service-test layout, each coupling is checked for slippage by:",
        "back": "Make a chalk or pencil mark on the hose at each coupling before pressurizing, so coupling slippage shows against the mark after the test — Marking the hose at the coupling before the test gives slippage something to be measured against — after the hold, a coupling that has crept stands off its mark. Without the mark, slippage has no before-state and passes unnoticed; a permanent pre-test mark would corrupt the next test's baseline, and a burst length is marked and removed under the failure disposition, not as a routine test step.",
        "bankId": "ff2-135",
        "servesObjective": "OBJ-1"
      },
      {
        "front": "Your company is laying out hose for the annual service test. The service-testing standard puts a size limit on the layout itself:",
        "back": "No single hose line in the test layout may exceed 300 feet (large-diameter hose excepted); a greater amount of hose is tested as additional separate lines — The cap is on each line in the layout, not on the layout as a whole. A company testing a full bed of attack hose builds several lines, each within the limit — so the layout stays manageable, each line's result is recorded against the lengths in it, and a burst or a slipping coupling involves one line's worth of hose letting go rather than the whole bed's. Large-diameter hose is excepted from the 300-foot line limit under its own test regime.",
        "bankId": "ff2-223",
        "servesObjective": "OBJ-1"
      }
    ],
    "bankItems": [
      {
        "stem": "Under the fire hose service-testing standard, in-service fire hose is service tested:",
        "choices": [
          "Only after it fails a visual inspection",
          "Every five years, or whenever the department's budget allows a full test of the inventory",
          "At least annually — and before new hose is placed in service, and after repairs",
          "Only after it has been used at a working fire"
        ],
        "key": 2,
        "rationale": "Annual service testing is the standard's baseline for hose in service, with additional testing when hose is new and after it is repaired. Hose that is not tested on schedule is a burst waiting for a fireground to happen on.",
        "citation": "NFPA 1930 (hose service testing); NFPA 1010 §7.5.5 (hose testing)",
        "bankId": "ff2-031",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "While laying hose out for the annual test, you find a length with a cut jacket and a bent coupling. Before any pressure is applied:",
        "choices": [
          "Test it anyway — the pressure test will find any real problem, and a jacket cut rarely matters under pressure at all",
          "Wrap the cut with tape and proceed with the test",
          "Remove the length from service for inspection and repair — visibly damaged hose is not tested back into compliance",
          "Place it on the reserve rack without telling anyone"
        ],
        "key": 2,
        "rationale": "Visual inspection gates the pressure test. Damaged hose is pulled, tagged, and routed to repair or condemnation; pressurizing it risks a violent failure and proves nothing about the rest of the inventory.",
        "citation": "NFPA 1930 (hose inspection); NFPA 1010 Ch. 7 (hose care and maintenance)",
        "bankId": "ff2-035",
        "servesObjective": "OBJ-3"
      },
      {
        "stem": "A length of hose is condemned after failing inspection. So that it can never drift back onto an apparatus, it must be:",
        "choices": [
          "Marked or rendered unusable as condemned per department procedure, removed from the hose inventory, and its final disposition recorded in the hose records",
          "Placed on the reserve rack with a verbal warning to the crews",
          "Given to a neighboring department without any record",
          "Stored in the station attic in case it is needed in an emergency"
        ],
        "key": 0,
        "rationale": "Condemned equipment that still looks like hose eventually gets loaded like hose. Physical identification, removal, and a closing record entry are what make a condemnation permanent instead of temporary.",
        "citation": "NFPA 1010 §7.5.5 (annual hose service test and hose records)",
        "bankId": "ff2-082",
        "servesObjective": "OBJ-3"
      },
      {
        "stem": "Lengths that have passed the service test are noticeably damp and gritty from the test ground. Before they are loaded back on the apparatus, they should be:",
        "choices": [
          "Loaded immediately while wet so they stay flexible",
          "Cleaned and dried per department procedure — loading wet, dirty hose invites mildew and jacket deterioration that shorten the length's service life",
          "Left coiled on the apparatus floor until the next call dries them, since hose dries fastest in the warm station air of the bay through the winter months and spring",
          "Dragged through the station parking lot to shake the grit off"
        ],
        "key": 1,
        "rationale": "Hose care is part of hose testing: moisture trapped in a loaded bed attacks the jacket for weeks. Clean, dry, and properly loaded is the state a length must be in before it goes back in service.",
        "citation": "NFPA 1010 Ch. 7 (hose care and maintenance)",
        "bankId": "ff2-084",
        "servesObjective": "OBJ-3"
      }
    ],
    "seatNote": "Graded assessment set seated as amended (PLI 462nd): 13 items (quiz 3 · flashcards 6 · bank 4) — ff2-133 and ff2-134 STRUCK as rotation-authored duplicates of the verified ff2-032/ff2-034, which ride. The numerals on ff2-131/223 ride as banked, unendorsed — they verify at the FF wells or not at all. ff2-135 rides named as the Nov 5 PLI-correction replacement item. Every numeral in the bodies (test-line length, hold duration, test pressures) is body-asserted [UNVERIFIED] and keyed by the bodies to NFPA 1962 — the objectives teach the verify-against-SOP/AHJ step and assert no numeral as verified. Chapter seat carried: S14 cites Ch. 22 [UNVERIFIED]; the seat of record is FF-II Ch. 6. Lessons not yet SME-verified."
  },
  {
    "id": "FF2-M4-L03",
    "title": "Pre-Incident Survey & FF-II Capstone",
    "body": "## Lesson 4.3 (FF2-M4-L03): Pre-Incident Planning, Private Fire Protection & Fire Safety Education\nDuring company pre-incident surveys, map Side A/B/C/D access, hydrant locations, FDCs, sprinkler riser rooms, roof construction (trusses/skylights/solar arrays), and special hazards so incoming crews have actionable intelligence before the alarm rings. Deliver clear community smoke-alarm and home-escape education cleanly without guaranteeing safety outcomes.\n\n## Chapter 7 — Community Risk Reduction\n**Objectives:** Conduct **pre-incident surveys** and basic **home fire safety surveys**; deliver fire and life-safety education clearly to diverse audiences.\n\nPrevention stops emergencies before apparatus roll:\n- **Pre-incident planning (surveys):** Record building construction type (I–V), roof/floor truss systems, access routes on **Sides A–D**, FDC/hydrant locations, main utility shutoffs (gas/electric/water), hazardous materials storage, locked gates, and occupant-load hazards. Keep pre-plans strictly factual, updated regularly, and accessible on mobile data terminals.\n- **Residential fire safety surveys:** With homeowner invitation/consent, check working **smoke alarms** (every sleeping room, outside sleeping areas, every level including basement) and **carbon monoxide alarms**, inspect electrical cords/outlets for overloading, verify safe space-heater clearance, check kitchen grease hazards, and review a two-ways-out home escape plan with a meeting spot outside.\n- **Public education:** Deliver concise, age-appropriate presentations (Stop-Drop-Roll, low-crawl under smoke, calling 911 with clear address, extinguisher PASS) in plain, welcoming language without jargon.\n\n### 8.6 Maintenance Records & Pre-Incident Survey Updates (FF-II Chapters 6–7)\nEvery maintenance check, annual hose service test, generator load run, and hydraulic rescue tool inspection requires **dated written documentation** listing the unique equipment ID, inspector name, test pressure or runtime metrics, pass/fail status, and corrective action or red-tag date. Unrecorded maintenance cannot be verified after an equipment failure. Likewise, **pre-incident surveys** stay valuable only when updated after major renovations, occupancy changes, new hazardous materials deliveries, or blocked fire lane modifications—sharing updates promptly with responding shifts so every crew pulls onto Side A with accurate, current intelligence.\n\n---\n\n## Lesson 4.4 (FF2-M4-L04): Multi-Company FF-II Tactical Capstone\nSynthesize all FF-II duties: transmit concise CAN updates, stabilize hybrid vehicles with peel-and-peek discipline, apply bank-down/roll-on Class B foam without plunging, manage pressurized gas cylinders safely, and preserve origin evidence untouched under full overhaul air monitoring.",
    "practiceItemCount": 15,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Conduct** a company pre-incident survey that records actionable intelligence for incoming crews: construction type, roof and floor truss systems, skylights and solar arrays, access routes on every side of the building, hydrant and FDC locations, sprinkler riser rooms, main utility shutoffs, hazardous materials storage, locked gates, and occupant-load hazards.",
      "**Maintain** pre-plans as strictly factual, current documents: update them after major renovations, occupancy changes, new hazardous-materials deliveries, or blocked fire-lane modifications, and share updates promptly with responding shifts so every crew arrives with accurate intelligence.",
      "**Deliver** community fire-safety education — smoke-alarm placement checks (every sleeping room, outside sleeping areas, every level), carbon-monoxide alarms, and a two-ways-out home escape plan with an outside meeting spot — in clear, plain language, without guaranteeing safety outcomes."
    ],
    "quizItems": [
      {
        "stem": "The primary reason a department conducts pre-incident surveys of target hazards is to:",
        "choices": [
          "Generate inspection revenue before a fire occurs",
          "Learn the building before the emergency — construction, hazards, access, protection systems, and water supply — so the first-due plan starts from knowledge instead of discovery",
          "Replace the need for scheduled fire inspections",
          "Certify that the building will never have a fire"
        ],
        "key": 1,
        "rationale": "A pre-incident plan converts a 3 a.m. unknown into a known: where the fire department connection is, what is stored inside, where the water is, and how the building is built. Surveys support the inspection program; they do not replace it, and they promise nothing about whether a fire will happen.",
        "citation": "NFPA 1010 §7.5.3 (pre-incident planning)",
        "bankId": "ff2-021",
        "servesObjective": "OBJ-1"
      },
      {
        "stem": "During a survey of a warehouse, the finding that belongs at the top of the pre-incident plan — because it directly shapes the first engine's actions — is:",
        "choices": [
          "The brand of the racking system",
          "The names of the tenant's employees who work in the warehouse on each shift of the week, with their vehicles and their usual parking places by the dock doors",
          "The location and condition of the fire department connection, the sprinkler control valves, and the nearest reliable hydrants",
          "The color of the building's roof"
        ],
        "key": 2,
        "rationale": "First-due work runs on protection systems and water: FDC position, valve locations, and hydrant reliability decide the first five minutes of a working fire. Cosmetic and administrative details do not.",
        "citation": "NFPA 1010 Ch. 7 (pre-incident survey content)",
        "bankId": "ff2-022",
        "servesObjective": "OBJ-1"
      },
      {
        "stem": "The survey is finished and the information is entered into the department's records. To make the work worth anything, the next step is to:",
        "choices": [
          "File it where only the crew that did the survey can see it",
          "Share and use it — brief the other shifts and companies that would respond to the occupancy, and flag the target hazards and changes the survey revealed",
          "Wait for an incident at the address to find out whether the information was right, and correct the plan from what the incident teaches the crews on scene that day",
          "Discard the previous year's plan without comparing it"
        ],
        "key": 1,
        "rationale": "Pre-incident plans only pay off when the crews who will actually respond have seen them. Brief across shifts, compare against the old plan to catch what changed, and keep the record current as the occupancy changes.",
        "citation": "NFPA 1010 §7.5 (pre-incident planning and information sharing)",
        "bankId": "ff2-025",
        "servesObjective": "OBJ-2"
      }
    ],
    "flashcards": [
      {
        "front": "On a survey you examine a building of protected steel and concrete — frame, floors, and roof assemblies all carrying significant fire-resistance ratings. This construction is classified as:",
        "back": "Type I (fire resistive) — Type I is the most protected construction class, with structural members and assemblies fire-resistance rated. Construction classification drives fire-behavior expectations — how the building will hold up and where it will fail — which is why it belongs in every pre-incident plan.",
        "bankId": "ff2-023",
        "servesObjective": "OBJ-1"
      },
      {
        "front": "While surveying, your crew finds the hydrant nearest a target hazard damaged and out of service. The correct follow-through is to:",
        "back": "Document it in the survey and pre-incident plan, mark it out of service per department procedure, and notify the responsible water utility so the plan's water supply is honest — A pre-incident plan built on a dead hydrant is worse than no plan at all, because it will be believed at 3 a.m. Out-of-service hydrants get tagged, recorded, reported for repair, and planned around until they are back.",
        "bankId": "ff2-024",
        "servesObjective": "OBJ-1"
      },
      {
        "front": "On a pre-incident survey you note a warehouse roof supported by lightweight wood trusses. This finding matters to the plan because:",
        "back": "Lightweight truss assemblies can fail early and suddenly under fire exposure, so the plan must flag the construction for every responding officer's tactical decisions — Construction is destiny in a working fire: unprotected lightweight assemblies lose strength fast and fail without the warning sag of heavy timber. Recording the hazard in the plan is how the 3 a.m. commander learns it before crews are committed under it.",
        "bankId": "ff2-070",
        "servesObjective": "OBJ-1"
      },
      {
        "front": "A useful pre-incident plan sketch of a commercial building shows the building layout and access points, and also:",
        "back": "Exposures, hydrant and fire department connection locations, utility shutoffs, and a north reference so the drawing can be oriented on scene — The sketch is a tactical document: water, connections, shutoffs, exposures, and orientation are what a commander uses in the first minutes. A drawing without them is a floor plan, not a pre-incident plan.",
        "bankId": "ff2-071",
        "servesObjective": "OBJ-1"
      },
      {
        "front": "A target hazard sits on a rural road with no hydrants within working distance. The pre-incident plan for this address must identify:",
        "back": "The static water sources and drafting sites that can serve the property, and how a tender shuttle or relay would be established to use them — No hydrants does not mean no water supply plan — it means the plan does the work in advance: which pond or cistern can be drafted, whether apparatus can reach it, and what shuttle the first alarm must start.",
        "bankId": "ff2-072",
        "servesObjective": "OBJ-1"
      },
      {
        "front": "Your department prioritizes its limited survey hours. Which property should be surveyed first?",
        "back": "A nursing home — a high life-hazard occupancy where occupants cannot self-evacuate and the first-due plan must be built on knowledge, not discovery — Survey priority follows risk: life hazard first, then hazard to firefighters, then property value. An occupancy full of people who cannot escape on their own is where pre-incident knowledge saves the most lives.",
        "bankId": "ff2-074",
        "servesObjective": "OBJ-1"
      }
    ],
    "bankItems": [
      {
        "stem": "Six months after a survey, your crew passes the building and notices a new locked gate across the rear access and a new tenant moving in. The pre-incident planning follow-through is to:",
        "choices": [
          "Wait for the next annual survey cycle to record the changes, so the plan is updated on its regular schedule each year without exception",
          "Report and document the changes so the plan is updated and responding companies are not surprised by them at an incident",
          "Cut the new lock during a drill to test the access",
          "Assume the new tenant filed its own plan with dispatch"
        ],
        "key": 1,
        "rationale": "A pre-incident plan is a living record: access, occupancy, and hazards change between survey cycles, and a stale plan is a hazard of its own. Observed changes get reported and folded into the plan when they are seen.",
        "citation": "NFPA 1010 §7.5 (pre-incident planning and information sharing)",
        "bankId": "ff2-073",
        "servesObjective": "OBJ-2"
      },
      {
        "stem": "A preincident survey (§7.5.3) gathers and records which information about a building?",
        "choices": [
          "The building's architectural style and landscaping and the era in which it was designed, together with the names of its architects and the history of its ownership",
          "Construction type and features, occupancy and contents, life-safety and fire protection systems, hazards, and water supply",
          "The names of all employees on each shift on every floor of the building",
          "The building's assessed market value, appraised for the owner's insurance carrier"
        ],
        "key": 1,
        "rationale": "The preincident survey is the building's biography written for its worst day: how it is built, what it holds, what threatens it, and where its systems and water are. Decorative features, employee counts alone, and broker valuations do not change tactics; construction, contents, hazards, and system locations are exactly what the first-arriving officer needs pre-loaded.",
        "citation": "NFPA 1010 (2024) §7.5.3",
        "bankId": "ff2-121",
        "servesObjective": "OBJ-1"
      },
      {
        "stem": "The preincident plan's diagram or sketch must show:",
        "choices": [
          "Interior finishes and furniture placement in the detail an architect would draw them, down to the materials, colors, and arrangement of every room's contents",
          "The number of parking spaces in the lot available for patients and apparatus",
          "A photograph of the roof from the street, taken on the survey day",
          "Access points and apparatus placement, hydrant and FDC locations, utility shutoffs, exposures, and the building's layout"
        ],
        "key": 3,
        "rationale": "The sketch is a tactical document, not an architectural one: it must show how companies will reach, enter, supply, and shut down the building — so hydrants, FDC, shutoffs, and access points are drawn in their real positions relative to the structure. Interior decorating details, parking counts without access context, and roof ornamentation do not change a single hose lay.",
        "citation": "NFPA 1010 (2024) §7.5.3",
        "bankId": "ff2-122",
        "servesObjective": "OBJ-1"
      },
      {
        "stem": "Which occupancies receive priority for preincident surveys?",
        "choices": [
          "High life-hazard and high-value occupancies — assembly, health care, educational, high-rise, and hazardous-process properties",
          "Only buildings that have already had a fire and toughened by the fire they survived",
          "Vacant lots awaiting development and other open ground with no structure on it",
          "Single-family homes on a rotating door-to-door basis in the first-due district, worked street by street until every house in the district has been visited"
        ],
        "key": 0,
        "rationale": "Survey priority prices consequence: occupancies where occupants cannot self-evacuate (health care, detention), gather in crowds (assembly), sleep (residential/hotels), or house high-hazard processes earn surveys first, because the plan matters most where the incident will be worst. Small low-hazard storage, vacant land, and single-family homes can matter but do not outrank the consequence list.",
        "citation": "NFPA 1010 (2024) §7.5.3",
        "bankId": "ff2-123",
        "servesObjective": "OBJ-1"
      },
      {
        "stem": "A preincident plan must be reviewed and updated:",
        "choices": [
          "It never needs updating once filed; it is a one-time exercise, filed and finished",
          "Only when the building's owner requests it and filed with the department",
          "Whenever there is a change in occupancy, contents, construction, or fire protection systems that affects the plan",
          "Every ten years, on the anniversary of the original survey whether or not anything in the building has changed, and not one review sooner"
        ],
        "key": 2,
        "rationale": "A survey that does not track change becomes a liability: the plan must match the building as it stands at the next alarm, so occupancy, contents, construction, and system changes trigger re-survey — the plan is a living record, not a one-time exercise. Staff turnover at the fire station does not change the building, and owner requests alone would leave hazardous changes unsurveyed.",
        "citation": "NFPA 1010 (2024) §7.5.3",
        "bankId": "ff2-124",
        "servesObjective": "OBJ-2"
      },
      {
        "stem": "During the survey walkthrough, the firefighter must specifically locate and record:",
        "choices": [
          "The condition of office furniture and finishes and the building's housekeeping generally, noting worn upholstery, scuffed walls, and the state of the carpets in every office",
          "The locations of the FDC, fire alarm control panel, sprinkler control valves, and standpipe connections relative to apparatus access",
          "The building's tenant directory design and the lettering on its cover",
          "Whether the cafeteria has adequate seating for the crew working the visit"
        ],
        "key": 1,
        "rationale": "The survey walks the building as the first alarm will experience it: where the FDC is (and whether apparatus can reach it), where the alarm panel announces, where standpipes and control valves live — the systems the first crews must find in the dark and smoke. Office finishes, tenant signage aesthetics, and cafeteria equipment do not serve that walk.",
        "citation": "NFPA 1010 (2024) §7.5.3",
        "bankId": "ff2-125",
        "servesObjective": "OBJ-1"
      }
    ],
    "seatNote": "Graded assessment set seated (PLI 462nd): 15 items (quiz 3 · flashcards 6 · bank 6) — ALL from the survey limb (OBJ-1 ×12 · OBJ-2 ×3 · OBJ-3 ×0); the 17-item incident-management family stands NOT CUT whole. This set is survey-limb coverage only — it must not be read as capstone coverage. The body below closes with the package’s §4.4 capstone section, carried for this register lesson’s capstone limb exactly as Division’s slice flags it — it is not a separate register lesson and carries no pool of its own. Lessons not yet SME-verified."
  }
];
