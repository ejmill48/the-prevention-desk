/**
 * FI-I Module 2 journey data — bodies seated verbatim from Division’s
 * journey slice of record (Session 13 academy Module 2 sections,
 * brief grain — the only grain in custody for this module), Dec 22,
 * 2026. Objectives: Division seated-objectives draft in seated form
 * (trace tails stripped), PLI review PASS, Eric SME pass Dec 22,
 * 2026 — objectives only; lessons NOT VERIFIED. No graded
 * assessment sets have been cut for this module yet; practice
 * arrays stand empty with the state named per lesson.
 * Carried notes (Division slice, not resolved here): the register
 * carries THREE lessons; the Session 15 package’s L04 (Corridor
 * Obstructions, Key-Deadbolt Exceptions & Assembly Doors) is NOT
 * delivered as a register lesson — PLI adjudicated the FI-I L04s
 * held unseated draft pool, no renumbering. FI1-M1 stands
 * unbuilt: Division has authored no seated-objectives draft for
 * it (objectives POINTER-ONLY/MISSING in their slice) — M1
 * builds when that draft lands and PLI passes it.
 */
export type Fi1M2Lesson = {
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

export const FI1_M2_LESSONS: Fi1M2Lesson[] = [
  {
    "id": "FI1-M2-L01",
    "title": "Exit Access, Exit & Exit Discharge Continuity",
    "body": "# ICC Fire Inspector I Academy — Module 2: Means of Egress Field Inspection\n\n**Pinned Code Authority:** 2021 International Fire Code (IFC) Chapter 10 & 2021 IBC Chapter 10 — strictly separated from NFPA 101.\n\n---\n\n## 2.1 Tracing All Three Egress Components\nUnder the 2021 IFC Chapter 10 framework (`[UNVERIFIED]`), a compliant means of egress forms an unbroken life-safety chain:\n1. **Exit Access:** The interior travel path from any occupied point to an exit door or exit stairway—must remain free of retail racks, holiday displays, or stored boxes (`2021 IFC Sec. 1032.2 / 1032.3 [UNVERIFIED]`).\n2. **Exit:** The protected component (exterior exit door at grade, interior exit stairway, horizontal exit, or exit passageway) separated from interior spaces as required.\n3. **Exit Discharge:** The exterior portion between the termination of an exit and a **public way** (street, alley, or dedicated open space leading to a street). Always walk *outside* Side C and Side D rear exits—blocked exterior alleys, locked chain-link gates, and piled snow/pallets are among the most missed FI-I field defects.\n\n",
    "practiceItemCount": 1,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Trace** a means of egress end to end — exit access, exit, exit discharge — and state, for a given occupied space, where each of the three components begins and ends.",
      "**Identify** obstructions in exit access (retail racks, holiday displays, stored boxes) and record each as a continuity defect.",
      "**Walk** the exterior of Side C and Side D rear exits and verify the exit discharge reaches a public way unobstructed, checking for blocked exterior alleys, locked chain-link gates, and piled snow/pallets."
    ],
    "quizItems": [
      {
        "stem": "A restaurant's second exit discharges through an enclosed courtyard whose gate opens onto an alley that does not reach a street. The deficiency is that an exit discharge must:",
        "choices": [
          "Discharge anywhere at all outside the building's exterior walls — into an enclosed courtyard, a fenced yard, or a walled lot — provided the occupants are outdoors when they leave the exit",
          "Reach a public way only in buildings over three stories in height, where the exit discharge requirement applies by story count; lower buildings may discharge into any yard",
          "Be approved provided the courtyard the discharge crosses is at least 10 feet wide at its narrowest point along the exit path and is kept clear of storage and parked vehicles",
          "Lead directly to a public way — occupants leaving the building must be able to reach a street or other public way without re-entering a building or being trapped in a yard"
        ],
        "key": 3,
        "rationale": "Egress is not complete at the exit door. The discharge path is part of the system, and it must deliver people all the way to a public way — a fenced yard or dead-end alley is a trap wearing an exit sign.",
        "citation": "2021 IFC §1028 (exit discharge)",
        "bankId": "fi1-071",
        "servesObjective": "OBJ-3"
      }
    ],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "Assessment set seated as graded (PLI 472nd): 1 item — PASS WITH SHORTFALLS at 1 of the 15-item target; the shortfall is pool size (the FI-I bank's adjudicated pool for this lesson), named here per the grade. The journey's practice fills from this item until the pool grows. No pilot-pack items draw — pack-to-bank identity is PLI's queued stem-level adjudication. The mapped core pool is THIN (1 item); the 50-item Session 01 egress pilot pack stands against this lesson’s scope, and alignment between pack, bank, and lesson is PLI adjudication, not assumed here. Baseline discrepancy carried: the register cites Session 11 fi1-L02 as this slot’s baseline, but that entry teaches extinguisher clearance — the topically matching entry is fi1-L01 (three egress components); correction is PLI/Secretary’s."
  },
  {
    "id": "FI1-M2-L02",
    "title": "Single-Motion Egress Door Hardware & Panic Hardware",
    "body": "## 2.2 Door Hardware, Single-Motion Unlatching & Panic Hardware\n- **Single-Motion Egress:** Egress doors must open readily from the egress side without keys, tools, special knowledge, or excessive force (`2021 IFC Sec. 1010.2 [UNVERIFIED]`). Slide bolts, padlocks, chains, and secondary deadbolts on required exit doors are immediate violations.\n- **Panic / Fire Exit Hardware:** Required on Group A (Assembly) and Group E (Educational) doors serving an occupant load of **50 or more** and Group H doors (`2021 IFC Sec. 1010.2.9 [UNVERIFIED]`). Verify the actuating bar spans at least half the door leaf width and releases smoothly under single push.\n- **Key-Operated Lock Exception:** Only allowed on the **main exterior entrance door** of specific Group B, F, M, or S occupancies when explicitly marked *\"THIS DOOR TO REMAIN UNLOCKED WHEN THIS SPACE IS OCCUPIED\"* in compliant lettering (`2021 IFC Sec. 1010.2.4 [UNVERIFIED]`). Never allow key-operated deadbolts on rear Side C exits.\n\n",
    "practiceItemCount": 1,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Test** an egress door from the egress side and confirm it opens readily in a single motion without keys, tools, special knowledge, or excessive force.",
      "**Identify** prohibited secondary locking on required exit doors — slide bolts, padlocks, chains, secondary deadbolts — and record each as an immediate violation.",
      "**Verify** panic / fire exit hardware where required (Group A and Group E doors serving an occupant load of 50 or more, and Group H doors): actuating bar spans at least half the door leaf width and releases smoothly under a single push.",
      "**Apply** the key-operated lock exception only to the main exterior entrance door of qualifying Group B, F, M, or S occupancies bearing the required “THIS DOOR TO REMAIN UNLOCKED WHEN THIS SPACE IS OCCUPIED” marking — and reject key-operated deadbolts on rear Side C exits."
    ],
    "quizItems": [
      {
        "stem": "Panic hardware (or fire exit hardware, where the door is fire rated) is required on egress doors serving which of the following?",
        "choices": [
          "A Group A or Group E occupancy with an occupant load of 50 or more",
          "Every door in every occupancy, regardless of the occupant load the door serves",
          "Only doors in high-rise buildings, where crowd pressure at exits is most severe",
          "Only storage rooms containing hazardous materials, where a panic release is needed"
        ],
        "key": 0,
        "rationale": "Panic hardware exists for crowd conditions: in assembly and educational occupancies with 50 or more occupants, a door that needs a key, a knob turn, or knowledge of a latch will fail under crowd pressure. The requirement follows the occupancy and occupant load, not the building's height.",
        "citation": "2021 IFC §1010.2.9",
        "bankId": "fi1-022",
        "servesObjective": "OBJ-3"
      }
    ],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "Assessment set seated as graded (PLI 472nd): 1 item — PASS WITH SHORTFALLS at 1 of the 15-item target; the shortfall is pool size (the FI-I bank's adjudicated pool for this lesson), named here per the grade. The journey's practice fills from this item until the pool grows. No pilot-pack items draw — pack-to-bank identity is PLI's queued stem-level adjudication. The mapped core pool is THIN (1 core item, 1 companion). Whether the Session 01 pilot clauses reach this lesson’s hardware scope is PLI adjudication, not assumed."
  },
  {
    "id": "FI1-M2-L03",
    "title": "Exit Signage, Illumination & Exterior Clearance",
    "body": "## 2.3 Exit Signs & Emergency Egress Illumination\n- **Exit Sign Visibility:** Illuminated continuously (internally or externally) along the path of egress; test battery backup via the push-to-test button and verify directional chevrons point toward the actual exit (`2021 IFC Sec. 1013 [UNVERIFIED]`).\n- **Emergency Lighting:** Confirm operational battery backup at corridors, stairs, and exterior exit discharge landings (`2021 IFC Sec. 1008 [UNVERIFIED]`). Document dark fixtures or failed test buttons as maintenance violations.\n",
    "practiceItemCount": 1,
    "objectivesState": "SME-passed (Eric, Dec 22, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Verify** exit signs are illuminated continuously (internally or externally) along the path of egress and that directional chevrons point toward the actual exit.",
      "**Test** exit-sign battery backup using the push-to-test button and record any sign that fails the test.",
      "**Confirm** operational emergency-lighting battery backup at corridors, stairs, and exterior exit discharge landings, and document dark fixtures or failed test buttons as maintenance violations."
    ],
    "quizItems": [
      {
        "stem": "Exit signs must be placed and illuminated so that they are visible along the exit access. The maximum distance from any point in an exit access corridor to the nearest visible exit sign is:",
        "choices": [
          "50 feet",
          "100 feet",
          "75 feet",
          "200 feet"
        ],
        "key": 1,
        "rationale": "The 100-foot visibility rule is what drives sign spacing down long corridors: a person anywhere in the corridor must be within that distance of a sign they can actually see. Direction of travel to the exit must be unmistakable at every decision point.",
        "citation": "2021 IFC §1013.1 (100-ft nearest-visible-sign rule)",
        "bankId": "fi1-072",
        "servesObjective": "OBJ-1"
      }
    ],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "Assessment set seated as graded (PLI 472nd): 1 item — PASS WITH SHORTFALLS at 1 of the 15-item target; the shortfall is pool size (the FI-I bank's adjudicated pool for this lesson), named here per the grade. The journey's practice fills from this item until the pool grows. No pilot-pack items draw — pack-to-bank identity is PLI's queued stem-level adjudication. The mapped core pool is THIN (1 core item, 1 companion, 1 flashcard). Title/body gap named: the title includes “Exterior Clearance,” but the body in custody reaches exterior exit-discharge landings (emergency lighting) only — no broader exterior-clearance text is in custody for this lesson."
  }
];
