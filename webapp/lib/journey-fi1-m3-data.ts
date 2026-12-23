/**
 * FI-I Module 3 journey data — seated from the FI1-M3 build-in
 * package of record (Gemini lane, DRAFT posture; package pins in
 * its MANIFEST.md, verified at intake Dec 23, 2026: L01
 * a342ef9f… · L02 c4c18f1a… · L03 621ae028…). Objectives:
 * Division draft verbatim — PLI PASS (483rd/484th); practice
 * re-drawn from the 2021 bank of record under the PLI 483rd
 * cure and re-graded PASS (485th); Eric SME pass Dec 23, 2026
 * — objectives only; lessons NOT VERIFIED. Bodies: L01/L03
 * authored from Session 13 §3.1/§3.3, L02 the tranche-8 body —
 * sections, worked examples and common errors seated as the
 * package carries them. FI1-M3-L04 is NOT seated: it stands in
 * the expanded index but not the register of record — the
 * conflict stays UNRESOLVED with PLI/Secretary.
 * Basis: ICC FI-I keys to the 2021 IFC/IBC (ICC Exam 66),
 * strictly separate from NFPA.
 */
export type Fi1M3Lesson = {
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

export const FI1_M3_LESSONS: Fi1M3Lesson[] = [
  {
    "id": "FI1-M3-L01",
    "title": "IBC/IFC Occupancy Group Recognition (A, B, E, M, S)",
    "body": "## The field task: match the use to the certificate\n\nFire Inspector I verifies that the actual tenant use observed in the field matches the Certificate of Occupancy, and classifies that use into the occupancy groups the code names (2021 IBC Ch. 3 [UNVERIFIED]). Classification is the first call of the inspection: the group the use actually falls in — not the group on the tenant's sign, and not the group the space was built for under a prior tenant — drives what the inspector checks next. When the use in the field and the certificate disagree, the field use governs the finding, and the disagreement itself is the deficiency to document.\n\n## The five groups the source names\n\nGroup A (Assembly) covers dining, taverns, theaters, and banquet venues. Group B (Business) covers professional offices, clinics, salons, and banks, and also seats small dining under the Group A threshold. Group E (Educational) covers K–12 schools and qualifying day-care facilities. Group M (Mercantile) covers retail stores, markets, pharmacies, and sales floors. Group S (Storage) covers warehouses and distribution storage, and it splits by hazard: S-1 is moderate hazard and S-2 is low hazard. The inspector works from the use actually present — a sales floor is Group M even inside a building whose other tenants are offices, and a warehouse is Group S even when its office corner looks like Group B.\n\n## The dining call: Group A or accessory Group B\n\nThe boundary the source names is the dining room. A dining use commonly triggers Group A at 50 or more occupants, while small dining under that threshold seats as accessory Group B. Carry the threshold exactly as the source labels it — [UNVERIFIED] — and verify it against the primary text before relying on it in an enforcement decision. Until that verification lands, the inspector's job is to count the occupants the space is arranged for, record the count, and classify on the observed arrangement rather than on the operator's description of the business.\n\n## Red flag: unpermitted change of occupancy\n\nThe source's red flag is an unpermitted change of occupancy: its example is a Group S-1 warehouse converted into a Group A-2 event venue. Nothing about the conversion was permitted, so the space is being used as an assembly occupancy while its certificate, its protection, and its egress were all approved for storage. The inspector does not field-approve the new use and does not treat the conversion as a minor tenant improvement. It is flagged immediately for Fire Code Official / Building Official review, and the inspection record states the certificated use, the observed use, and the date the mismatch was found.\n\n## Worked Example\n\nA warehouse holding a Certificate of Occupancy as Group S-1 storage is found set up with tables, a stage, and ticketed weekend events (the source body's own red-flag example).\n\n1. Identify the actual use in the field: an assembly event venue — Group A-2 in the source’s example.\n2. Compare against the certificate: Group S-1 storage. The use and the certificate do not match.\n3. Treat the mismatch as an unpermitted change of occupancy, not a tenant improvement.\n4. Flag immediately for Fire Code Official / Building Official review and document both uses.\n\n**Answer:** Flag it. The observed use governs, and this change of occupancy was never permitted.\n\n## Common Errors\n\n- Classifying by the tenant’s description of the business instead of the use observed in the field\n- Treating Group S-1 and S-2 as one storage group and losing the hazard split\n- Passing an unpermitted change of occupancy as a minor tenant improvement\n- Quoting the 50+ occupant dining threshold as verified when the source labels it [UNVERIFIED]",
    "practiceItemCount": 26,
    "objectivesState": "SME-passed (Eric, Dec 23, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "Match the actual tenant use observed in the field to the Certificate of Occupancy and classify the use into the body's named groups — Group A (Assembly: dining, taverns, theaters, banquet venues), Group B (Business: professional offices, clinics, salons, banks), Group E (Educational: K–12 schools and qualifying day-care facilities), Group M (Mercantile: retail stores, markets, pharmacies, sales floors), and Group S (Storage: warehouses, distribution storage, split S-1 moderate hazard vs. S-2 low hazard) (2021 IBC Ch. 3 [UNVERIFIED]).",
      "Distinguish a Group A dining use from an accessory Group B use at the body's stated trigger — commonly 50+ occupants for Group A vs. accessory Group B, with small dining under threshold seated in Group B — carrying the threshold exactly as the body labels it: `[UNVERIFIED]`, to be verified before any seating.",
      "Flag an unpermitted change of occupancy — in the body's example, a Group S-1 warehouse converted to a Group A-2 event venue — immediately for Fire Code Official / Building Official review."
    ],
    "quizItems": [],
    "flashcards": [
      {
        "front": "Group A",
        "back": "Assembly: dining, taverns, theaters, banquet venues"
      },
      {
        "front": "Group B",
        "back": "Business: professional offices, clinics, salons, banks; small dining under the Group A threshold"
      },
      {
        "front": "Group E",
        "back": "Educational: K–12 schools and qualifying day-care facilities"
      },
      {
        "front": "Group M",
        "back": "Mercantile: retail stores, markets, pharmacies, sales floors"
      },
      {
        "front": "Group S",
        "back": "Storage: warehouses, distribution storage — S-1 moderate hazard vs. S-2 low hazard"
      },
      {
        "front": "Red flag: S-1 warehouse running ticketed events",
        "back": "Unpermitted change of occupancy — flag immediately for Fire Code Official / Building Official review"
      }
    ],
    "bankItems": [
      {
        "stem": "A retail clothing store occupies the ground floor of a shopping center. The store is classified as:",
        "choices": [
          "Group S-1 (moderate-hazard storage)",
          "Group M (mercantile)",
          "Group B (business)",
          "Group A-2 (assembly — food and drink consumption)"
        ],
        "key": 1,
        "rationale": "Group M covers occupancies used for the display and sale of merchandise — department stores, retail and wholesale stores, markets, and drug stores. Classify by what the space is used for, not by the building it sits in.",
        "citation": "2021 IBC §309.1",
        "bankId": "fi1-034"
      },
      {
        "stem": "A theater building contains a stage and seats 400 patrons for plays and concerts. The theater is classified as:",
        "choices": [
          "Group A-1",
          "Group A-3",
          "Group A-4",
          "Group A-5"
        ],
        "key": 0,
        "rationale": "The A subgroups split on the performance type: A-1 is assembly with a performance stage (theaters, concert halls, television studios), A-2 is food/drink consumption, A-3 is worship/recreation/amusement, A-4 is indoor spectator sports, and A-5 is outdoor assembly. The stage is the A-1 identifier.",
        "citation": "2021 IBC §303.2",
        "bankId": "fi1-035"
      },
      {
        "stem": "On a residential lot there is a detached private garage, a carport, and a small agricultural barn. These accessory structures are classified as:",
        "choices": [
          "Group S-2 (low-hazard storage)",
          "Group R-3 (residential, one- and two-family)",
          "Group U (utility and miscellaneous)",
          "Group S-1 (moderate-hazard storage)"
        ],
        "key": 2,
        "rationale": "Group U is the catch-all for accessory and miscellaneous structures — private garages, carports, barns, sheds, greenhouses, and similar buildings not classified in another occupancy. Group U does not mean \"unregulated\"; it means the specialized U provisions apply.",
        "citation": "2021 IBC §312.1",
        "bankId": "fi1-036"
      },
      {
        "stem": "An assisted living facility provides 24-hour supervision and personal care to 24 residents, all of whom are capable of responding to an emergency and evacuating with minimal assistance (slow self-preservation). The facility is classified as:",
        "choices": [
          "Group R-4",
          "Group I-2",
          "Group R-2",
          "Group I-1"
        ],
        "key": 3,
        "rationale": "The care occupancies turn on the residents' capability and the head count. More than 16 persons receiving care on a 24-hour basis who are capable of self-preservation = Group I-1. Sixteen or fewer in a residential-style setting points to R-4, and residents incapable of self-preservation point to I-2.",
        "citation": "2021 IBC §308.2",
        "bankId": "fi1-037"
      },
      {
        "stem": "An elementary school provides instruction for children from kindergarten through sixth grade. The school is classified as:",
        "choices": [
          "Group A-3 (assembly — worship, recreation, libraries)",
          "Group E (educational)",
          "Group I-4 (institutional — day care for the youngest children)",
          "Group B (business)"
        ],
        "key": 1,
        "rationale": "Group E covers educational use by six or more persons at any one time through the 12th grade. Day care for children older than 2½ years is also Group E — keep it separate from I-4, which is institutional day care for the youngest children.",
        "citation": "2021 IBC §305.1",
        "bankId": "fi1-038"
      },
      {
        "stem": "A suite in an office building is occupied by a law firm with attorneys' offices, a conference room, and administrative staff. The suite is classified as:",
        "choices": [
          "Group B (business)",
          "Group M (mercantile)",
          "Group A-3 (assembly)",
          "Group S-1 (storage)"
        ],
        "key": 0,
        "rationale": "Group B is the business occupancy: offices for professional services, administration, and similar uses. Its occupant load factor (150 square feet per occupant, gross) and its relatively generous travel distances both follow from this classification.",
        "citation": "2021 IBC §304.1",
        "bankId": "fi1-039"
      },
      {
        "stem": "A four-story apartment building houses tenants who live in their units on a permanent, long-term basis. The building is classified as:",
        "choices": [
          "Group R-1",
          "Group R-3",
          "Group R-2",
          "Group I-1"
        ],
        "key": 2,
        "rationale": "The R subgroups turn on transiency: R-1 is transient lodging (hotels and motels), R-2 is primarily permanent occupancy (apartment houses, dormitories, fraternities and sororities). Long-term tenants in apartment units = R-2.",
        "citation": "2021 IBC §310.4",
        "bankId": "fi1-040"
      },
      {
        "stem": "A warehouse is used to store furniture and household appliances awaiting distribution. The storage use is classified as:",
        "choices": [
          "Group S-2",
          "Group F-2",
          "Group B",
          "Group S-1"
        ],
        "key": 3,
        "rationale": "The S subgroups split on the hazard of what is stored: S-1 is moderate-hazard storage (furniture, appliances, books, and similar combustible contents), while S-2 is low-hazard storage of noncombustible materials (cement in bags, metal products, parking garages). Contents, not the building shell, drive the call.",
        "citation": "2021 IBC §311.2",
        "bankId": "fi1-041"
      },
      {
        "stem": "A child care center provides care during the day for 30 children, all of whom are older than 2½ years of age. The facility is classified as:",
        "choices": [
          "Group I-4 (institutional day care)",
          "Group E (educational)",
          "Group R-3 (residential)",
          "Group A-3 (assembly)"
        ],
        "key": 1,
        "rationale": "Age is the pivot in child care classification. Care for children older than 2½ years is an educational use (Group E); the institutional Group I-4 classification is reserved for care of children 2½ years or younger, who cannot self-evacuate. (Small home-based care for five or fewer children can fall to R-3 instead.)",
        "citation": "2021 IBC §305.2",
        "bankId": "fi1-042"
      },
      {
        "stem": "A coffee shop with seating for 120 customers who eat and drink on the premises is classified as:",
        "choices": [
          "Group A-1",
          "Group A-3",
          "Group A-2",
          "Group B"
        ],
        "key": 2,
        "rationale": "Food and drink consumption defines A-2: restaurants, cafeterias, bars, and coffee shops with dining. The size in this stem matters: under 2021 IBC §303.1.1, a tenant space used for assembly purposes with an occupant load of less than 50 is classified as Group B instead — but that small-space exception does not reach a shop seating 120 customers, so the A-2 classification controls and Group B is not defensible here. The stage of A-1 and the worship/recreation character of A-3 are also absent.",
        "citation": "2021 IBC §303.3",
        "bankId": "fi1-078"
      },
      {
        "stem": "A building used for religious worship, with a fellowship hall used for lectures and community recreation, is classified as:",
        "choices": [
          "Group A-1",
          "Group A-3",
          "Group A-2",
          "Group A-4"
        ],
        "key": 1,
        "rationale": "A-3 is the worship, recreation, and amusement subgroup — churches, lecture halls, libraries, museums, and community halls. Without a performance stage it is not A-1, and without food-and-drink service as the primary use it is not A-2.",
        "citation": "2021 IBC §303.4",
        "bankId": "fi1-079"
      },
      {
        "stem": "An indoor ice arena where spectators watch hockey from fixed seating around the rink is classified as:",
        "choices": [
          "Group A-3",
          "Group A-5",
          "Group A-1",
          "Group A-4"
        ],
        "key": 3,
        "rationale": "A-4 covers indoor spectator sports and viewing areas — arenas, pools, and courts with spectator seating. Outdoors would move it to A-5; the roof and the rink keep this one in A-4.",
        "citation": "2021 IBC §303.5",
        "bankId": "fi1-080"
      },
      {
        "stem": "An outdoor stadium with grandstands for viewing field sports, open to the sky, is classified as:",
        "choices": [
          "Group A-4",
          "Group A-3",
          "Group A-5",
          "Group S-2"
        ],
        "key": 2,
        "rationale": "A-5 is the outdoor assembly subgroup — stadiums, grandstands, amusement parks, and outdoor viewing. The single fact that moves it out of A-4 is that the assembly happens outdoors.",
        "citation": "2021 IBC §303.6",
        "bankId": "fi1-081"
      },
      {
        "stem": "A plant that manufactures wood furniture — cutting, machining, and assembling lumber into finished chairs and tables — is classified as:",
        "choices": [
          "Group F-1 (moderate-hazard factory industrial)",
          "Group F-2 (low-hazard factory industrial)",
          "Group S-1 (moderate-hazard storage)",
          "Group H-3 (high-hazard — flammable and combustible liquids)"
        ],
        "key": 0,
        "rationale": "F-1 is the moderate-hazard factory group, and woodworking is its classic example: combustible material is worked, not merely stored (which would be S-1) — but the process hazard stays below the Group H threshold. F-2 is reserved for low-hazard work on noncombustible materials.",
        "citation": "2021 IBC §306.2",
        "bankId": "fi1-082"
      },
      {
        "stem": "A plant that fabricates metal furniture and machines metal parts, working essentially noncombustible materials, is classified as:",
        "choices": [
          "Group F-1 (moderate-hazard factory industrial)",
          "Group B (business)",
          "Group S-2 (low-hazard storage)",
          "Group F-2 (low-hazard factory industrial)"
        ],
        "key": 3,
        "rationale": "The F subgroups split on the materials worked: F-2 covers fabrication of noncombustible, low-hazard products — metal furniture and foundry-type work are the listed examples. The same building making wooden furniture would be F-1.",
        "citation": "2021 IBC §306.3",
        "bankId": "fi1-083"
      },
      {
        "stem": "A hospital where patients are treated and housed and are, because of their condition, largely incapable of self-preservation in an emergency is classified as:",
        "choices": [
          "Group I-1",
          "Group I-2",
          "Group R-4",
          "Group I-4"
        ],
        "key": 1,
        "rationale": "I-2 is institutional care for people incapable of self-preservation — hospitals and nursing care of that acuity. I-1 covers care residents who can still respond and evacuate with minimal help, and R-4 is the small residential-care setting; capability is the pivot in all three.",
        "citation": "2021 IBC §308.3",
        "bankId": "fi1-084"
      },
      {
        "stem": "A multi-level open parking garage where the public parks cars and retrieves them is classified, for its parking use, as:",
        "choices": [
          "Group S-1 (moderate-hazard storage)",
          "Group S-2 (low-hazard storage)",
          "Group U (utility and miscellaneous)",
          "Group B (business)"
        ],
        "key": 1,
        "rationale": "Parking garages are the anchor example of S-2 low-hazard storage — the stored contents are essentially the vehicles themselves. S-1 is for moderate-hazard contents like furniture and tires, and Group U covers private residential garages, not public parking structures.",
        "citation": "2021 IBC §311.3",
        "bankId": "fi1-085"
      },
      {
        "stem": "A hotel where guests rent rooms for short stays and the occupancy is primarily transient in character is classified as:",
        "choices": [
          "Group R-2",
          "Group R-3",
          "Group A-3",
          "Group R-1"
        ],
        "key": 3,
        "rationale": "Transiency is the R-split: R-1 is sleeping accommodation occupied transiently — hotels, motels, boarding houses. R-2 is the same kind of building with primarily permanent tenants, which is why a hotel and an apartment house with identical floor plans classify differently.",
        "citation": "2021 IBC §310.2 (Residential Group R-1)",
        "bankId": "fi1-086"
      },
      {
        "stem": "Two occupancies share a building under the nonseparated mixed-occupancy provisions of §508.3, with no fire separations between them. How are the building's allowable height, stories and area determined?",
        "choices": [
          "Each occupancy keeps its own allowances, and the larger of the two governs each shared story between them",
          "The allowances of the least restrictive occupancy in the mix govern the entire nonseparated area of the building",
          "The most restrictive allowances of the occupancies involved govern the entire nonseparated area",
          "The allowances of the occupancies are averaged together, and the averaged figures govern the whole building"
        ],
        "key": 2,
        "rationale": "Nonseparated is not 'unseparated and unregulated': with no rated construction doing the work, the most restrictive provisions govern — the most restrictive Chapter 9 requirements apply throughout, and height, stories and area are figured on the most restrictive occupancy's allowances (§508.3.1, §508.3.2). Easy to build, expensive to comply.",
        "citation": "2021 IBC §508.3 (nonseparated occupancies)",
        "bankId": "fi1-ibc-037"
      },
      {
        "stem": "An incinerator room is an incidental use under Table 509.1. Its required protection is:",
        "choices": [
          "2 hours and sprinkler protection",
          "1 hour or sprinkler protection",
          "1 hour and sprinkler protection",
          "No separation or protection required"
        ],
        "key": 0,
        "rationale": "Read the conjunctions in Table 509.1: most rows offer separation OR sprinklers, but the incinerator row demands both — a 2-hour separation and sprinkler protection. Incidental uses are never classified as their own occupancy (§509.2), and together they are capped at 10 percent of the story's building area (§509.3).",
        "citation": "2021 IBC Table 509.1 (incidental uses)",
        "bankId": "fi1-ibc-038"
      }
    ],
    "seatNote": "Practice seated from the package of record (Gemini lane, DRAFT posture): 20 bank items re-drawn from the 2021 bank of record under the PLI 483rd cure (49 field changes; citations 2024→2021, fi1-040 §310.3→§310.4) and re-graded PASS at PLI (485th); 6 flashcards DERIVED from the source extract, labeled as derived in the package. The remaining 72 mapped items (8 CONDITIONAL, 64 OUT) are NOT seated — their dispositions stand in the Division narrowing proposal. Objectives: Division draft verbatim, PLI PASS (483rd/484th), Eric SME pass Dec 23, 2026 — objectives only; lesson NOT VERIFIED. Every code pinpoint carries the source's own [UNVERIFIED] label — no licensed 2021 IFC/IBC text stands in custody for the primary-text audit. Carried named: FI1-M3-L04 stands in the expanded index but NOT in the register of record — the conflict is UNRESOLVED with PLI/Secretary; no L04 is authored or seated here. 9 G2/S28 items coded to this module by their producers are NOT seated (content mismatch; PLI candidates)."
  },
  {
    "id": "FI1-M3-L02",
    "title": "Portable Extinguisher Selection, Mounting & Tag Audits",
    "body": "## Check 1 — hazard class and travel distance\n\nThe FI-I extinguisher audit runs four checks on every unit, on every inspection. The first matches the extinguisher to the hazard and measures the travel distance to reach it: Class A for ordinary combustibles with a stated maximum travel of 75 feet; Class B for flammable liquids at 30 to 50 feet depending on rating; Class K for commercial kitchen fryers at 30 feet; Class C carried as the energized-electrical application (2021 IFC §906, all numerals labeled UNVERIFIED in the source body and carried that way here). Travel distance is the walking path a person actually travels to reach the unit — not a straight line through walls, counters, or stored stock — and a correct extinguisher placed beyond its distance is a finding, not a pass.\n\n## Check 2 — mounting and accessibility\n\nThe second check audits how the unit is mounted and whether it can actually be reached and seen: conspicuously mounted on a hanger or bracket or in a cabinet, unobstructed, with the top not exceeding 5 feet above the floor for units of 40 pounds or less and 3.5 feet for heavier units, and the bottom at least 4 inches above the floor (numerals UNVERIFIED as the body labels them). The field failures are mundane and constant: extinguishers behind stored boxes, under counters, hung at heights the staff cannot lift them from, or sitting on the floor where they are kicked, corroded, and invisible. Each is written as the specific condition found, with the unit's location named.\n\n## Checks 3 and 4 — readiness and tags\n\nThe third check is physical readiness: the pressure gauge needle in the green operating zone, the pull-pin and tamper seal intact, the hose and nozzle clear of debris and cracks. A unit that fails any of these is not an extinguisher, whatever its class and placement. The fourth check reads the tag as a record: monthly quick-check initials on the back of the tag, a current annual maintenance tag from a licensed technician, and the 6-year internal and 12-year hydrostatic stamps where required (UNVERIFIED). The tag audit is where neglected units announce themselves — a perfect gauge on a unit whose tag shows no monthly checks and an expired annual is a documentation finding layered on a readiness question, and both are written.\n\n## Worked Example\n\nA commercial kitchen's Class K extinguisher is mounted with its top at 5 feet, gauge in the green, pin and seal intact — but it hangs 45 feet of travel path from the fryer line, and its annual maintenance tag expired two months ago.\n\n1. Check 1: Class K matches the fryer hazard, but travel is 45 ft against the body's stated 30 ft maximum — FAIL.\n2. Check 2: mounting height at the stated limit for its weight class — record as measured.\n3. Check 3: gauge, pin, seal — PASS as found.\n4. Check 4: annual tag expired — FAIL, independent of the distance failure.\n\n**Answer:** Two findings: excessive Class K travel distance and an expired annual maintenance tag. Correct class and a green gauge cure neither. (Numerals as labeled UNVERIFIED in the source body.)\n\n## Common Errors\n\n- Measuring travel distance as a straight line instead of the walking path\n- Passing a unit on its gauge while its tags are expired\n- Accepting floor-standing or obstructed units as mounted and accessible",
    "practiceItemCount": 1,
    "objectivesState": "SME-passed (Eric, Dec 23, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "Verify that each extinguisher's hazard class matches the hazard present and that travel distance stays within the body's stated maxima — Class A (ordinary combustibles) 75 ft, Class B (flammable liquids) 30 to 50 ft depending on rating, Class K (commercial kitchen fryers) 30 ft, with Class C carried as energized-electrical application — every distance exactly as the body labels it: `[UNVERIFIED]` (2021 IFC Sec. 906 [UNVERIFIED]).",
      "Audit mounting and accessibility against the body's stated form: conspicuously mounted on hanger/bracket or in a cabinet, unobstructed, top not exceeding 5 ft above the floor for units ≤40 lb (3.5 ft for units >40 lb), and bottom at least 4 inches above the floor — numerals `[UNVERIFIED — verify referenced standard]` as the body labels them.",
      "Complete the readiness and tag audit: pressure gauge needle in the green operating zone, pull-pin and tamper seal intact, hose/nozzle clear of debris and cracks; monthly quick-check initials on the back of the tag, a current annual licensed-technician maintenance tag, and 6-year internal / 12-year hydrostatic stamps where required (`[UNVERIFIED]`)."
    ],
    "quizItems": [],
    "flashcards": [],
    "bankItems": [
      {
        "stem": "The tag on a portable fire extinguisher shows no entries for the past eight months. Beyond the annual maintenance performed by a service company, extinguishers must receive a visual inspection at intervals of not more than:",
        "choices": [
          "6 months (semiannually)",
          "1 week (7 days)",
          "5 years (60 months)",
          "31 days (monthly)"
        ],
        "key": 3,
        "rationale": "Two different service rhythms apply and candidates routinely merge them: a quick visual inspection — in place, accessible, gauge in range, no damage — at least monthly, recorded on the tag; and a thorough annual maintenance by qualified service personnel. Eight blank months is a maintenance-program deficiency for the owner.",
        "citation": "2021 IFC §906.2 (referencing NFPA 10 inspection intervals)",
        "bankId": "fi1-017"
      }
    ],
    "seatNote": "Practice seated from the package of record (Gemini lane, DRAFT posture): ONE bank item (fi1-017), re-drawn from the 2021 bank of record under the PLI 483rd cure and re-graded PASS at PLI (485th) — the mapped pool for this lesson is a single item: THIN, named, not padded. Objectives: Division draft verbatim, PLI PASS (483rd/484th), Eric SME pass Dec 23, 2026 — objectives only; lesson NOT VERIFIED. Every numeral carries the source's own [UNVERIFIED] label. Carried named: 2 G2 items coded FI1-M3-L02 by their producer are egress-hardware items that do not match this register title — NOT seated, named in the package manifest for PLI."
  },
  {
    "id": "FI1-M3-L03",
    "title": "Sprinkler Deflector Clearance & Riser Room Access",
    "body": "## Deflector clearance: the 18-inch rule as the source states it\n\nIn standard ceiling storage, maintain at least 18 inches of clear vertical space below sprinkler deflectors (2021 IFC Sec. 315.3.1 [UNVERIFIED]) so the spray pattern — the source calls it the spray umbrella — is not blocked by stacked cartons. The clearance is measured from the deflector down, not from the ceiling: a stack that stops short of the ceiling can still sit inside the protected zone and flatten the discharge. The source states the rule for standard ceiling storage only; it teaches no exceptions and no other storage arrangements, so the inspector cites the arrangement actually found and does not extend the rule past the source’s stated scope.\n\n## Head condition: the five named defects\n\nA sprinkler head is deficient in any of the conditions the source names: painted, corroded, loaded with heavy dust or grease, bent, or obstructed. Each one changes or blocks the discharge the head was listed to deliver — a painted head carries a coating it was never tested with, a loaded head sheds its deposit into the spray, and a bent head throws its pattern off its design. The same limb covers what tenants hang on the system: decorations and electrical cords are never hung from sprinkler piping. When any of these is found, it is documented as a head-condition finding, not passed as housekeeping.\n\n## Riser room access: the full checklist\n\nThe riser room check runs in the source’s full form. The exterior or interior room door is labeled “FIRE SPRINKLER RISER.” The room is unlocked, or accessible via Knox Box or key — a locked room with no access provision fails the check even if everything inside it is in order. The room is clear of janitorial racks and stored clutter so the riser can actually be reached and worked. Inside, the spare head box and wrench are present, and the current annual inspection tag is visible. A room that cannot be entered, cannot be identified from its door, or cannot be worked in is an access finding, recorded with the specific limb that failed.\n\n## Worked Example\n\nA storage tenant has stacked cartons to within a hand’s width below the sprinkler deflectors; one head is painted the same color as the ceiling; the riser room door is unlabeled and the room holds janitorial racks.\n\n1. Clearance: the stack sits inside the 18-inch clear space below the deflectors — finding, restore the clearance.\n2. Head condition: a painted head is one of the source’s five named deficient conditions — flag it.\n3. Riser room: the door carries no \"FIRE SPRINKLER RISER\" label and janitorial racks block the room — two limbs of the access check fail.\n4. Document all three findings against the source’s own lists; none is passed as housekeeping.\n\n**Answer:** Three findings: restore the 18-inch deflector clearance, flag the painted head, and label and clear the riser room.\n\n## Common Errors\n\n- Measuring the clearance from the ceiling instead of from the deflector\n- Accepting a painted head as a cosmetic issue\n- Passing a locked riser room with no Knox Box or key access as acceptable\n- Letting decorations or cords hang from sprinkler piping",
    "practiceItemCount": 6,
    "objectivesState": "SME-passed (Eric, Dec 23, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "Verify at least 18 inches of clear vertical space below sprinkler deflectors in standard ceiling storage so spray patterns are not blocked by stacked cartons (2021 IFC Sec. 315.3.1 [UNVERIFIED]).",
      "Identify deficient sprinkler head conditions in the body's named set — painted, corroded, loaded (heavy dust/grease), bent, or obstructed heads — and flag any decorations or electrical cords hung from sprinkler piping.",
      "Confirm riser room access in the body's full form: the exterior/interior room door labeled \"FIRE SPRINKLER RISER,\" unlocked or accessible via Knox Box/key, clear of janitorial racks, with the spare head box + wrench and the current annual inspection tag visible."
    ],
    "quizItems": [],
    "flashcards": [
      {
        "front": "Clear space below deflectors (standard ceiling storage)",
        "back": "At least 18 inches [UNVERIFIED — 2021 IFC Sec. 315.3.1]"
      },
      {
        "front": "Deficient sprinkler head conditions",
        "back": "Painted, corroded, loaded (heavy dust/grease), bent, or obstructed"
      },
      {
        "front": "Riser room access check",
        "back": "Door labeled \"FIRE SPRINKLER RISER\"; unlocked or Knox Box/key access; clear of janitorial racks; spare head box + wrench and current annual inspection tag visible"
      }
    ],
    "bankItems": [
      {
        "stem": "In a sprinklered storage room, an inspector finds cartons stacked on high shelves until they nearly touch the sprinkler heads. Storage must be maintained below sprinkler head deflectors by a minimum clearance of:",
        "choices": [
          "6 inches",
          "12 inches",
          "36 inches",
          "18 inches"
        ],
        "key": 3,
        "rationale": "Eighteen inches below the deflector is the clearance that lets the sprinkler's spray pattern develop and distribute water over the fire. Storage pushed up into the pattern shadows the area below it — the system is present, but it cannot perform. (In nonsprinklered areas the companion rule keeps storage at least 2 feet below the ceiling.)",
        "citation": "2021 IFC §315.3.1",
        "bankId": "fi1-013"
      },
      {
        "stem": "In a storage room, an inspector finds a sprinkler head coated in overspray paint from a recent repainting. The required disposition of that sprinkler is:",
        "choices": [
          "It may be cleaned with a wire brush and solvent — carefully, by the painting contractor — and returned to service once every trace of paint is off the head and deflector",
          "It must be replaced with a new listed sprinkler of the correct type and temperature rating — painted sprinklers are never cleaned and returned to service",
          "It is acceptable as it stands and may remain in service if less than half of the deflector shows paint, since the heat-responsive element can still sense heat through a partial coating",
          "It must be painted over again, this time with a listed fire-resistive paint applied to the manufacturer's specification, to restore the sprinkler to a listed condition"
        ],
        "key": 1,
        "rationale": "Paint insulates the heat-responsive element and changes how — and whether — the sprinkler operates. There is no field cleaning that restores a listed sprinkler; replacement is the only correction, which is why painting contractors get told to mask heads before work starts.",
        "citation": "2021 IFC §901.6",
        "bankId": "fi1-064"
      },
      {
        "stem": "A flammable-liquid storage room's ventilation system is found switched off, with the room in daily use. The ventilation in an inside liquid storage room matters because it:",
        "choices": [
          "Keeps the room comfortable for the workers assigned to it",
          "Continuously dilutes and removes vapors so they cannot accumulate to a flammable concentration inside the room",
          "Is only required during working hours, and then only while liquids are actively being dispensed into containers or vehicles",
          "Runs only when the fire alarm system is in alarm condition"
        ],
        "key": 1,
        "rationale": "Storage-room ventilation is a vapor-control system, not a comfort system: running continuously, it keeps the vapor concentration inside the room below the flammable range, which is the condition the room's construction and electrical provisions assume. Switched off in an occupied storage room, the room's whole protection scheme is undermined.",
        "citation": "2021 IFC §5704.3.8 (flammable liquids — inside storage room ventilation)",
        "bankId": "fi1-157"
      }
    ],
    "seatNote": "Practice seated from the package of record (Gemini lane, DRAFT posture): 3 bank items (fi1-013 · fi1-064 · fi1-157) re-drawn from the 2021 bank of record under the PLI 483rd cure and re-graded PASS at PLI (485th), + 3 flashcards DERIVED from the source extract — the mapped pool is 3 items: THIN, named, not padded. Objectives: Division draft verbatim, PLI PASS (483rd/484th), Eric SME pass Dec 23, 2026 — objectives only; lesson NOT VERIFIED. Every code pinpoint carries the source's own [UNVERIFIED] label. Carried named: G2/S28 items coded FI1-M3-L03 by their producers (exit-lighting/stairwell matter) do not match this register title — NOT seated, named in the package manifest for PLI."
  }
];
