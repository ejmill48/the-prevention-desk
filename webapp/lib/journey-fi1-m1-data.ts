/**
 * FI-I Module 1 journey data — bodies seated verbatim from Division's
 * journey slice of record (Session 13 academy Module 1 sections,
 * brief grain — the only grain in custody for this module), Dec 23,
 * 2026. Objectives: Division authored them from the bodies after the
 * recovery census found none in any original material; PLI review
 * PASS (463rd) with three rulings carried (the egress pointer stays
 * a domain objective, not re-pointed here · L02's body governs its
 * title · no pinpoint prints until PLI's primary-text audit);
 * Eric SME pass Dec 23, 2026 — objectives only; lessons NOT
 * VERIFIED. Assessment sets seated as graded (PLI 475th):
 * L01 9/15, L02 2/15 THIN, L03 2/15 THIN — PASS WITH SHORTFALL,
 * state named per lesson seatNote; lessons NOT VERIFIED.
 * Seat rulings Dec 23, 2026 (App cure, same day): fi1-056 is
 * FENCE-VISIBLE — it carries fenced: true, renders a FENCED label,
 * and sits outside every quiz count (L02 practiceItemCount counts
 * ordinary items only: 1); an invisible fence does not survive.
 * L03's title conforms to the REGISTER: "Reports" (PLI 506th) —
 * the body is unchanged.
 * FI1-M1-L04 (Session 15 top-off) is not delivered — the register
 * carries three lessons; the 3-or-4 question stands with
 * PLI/Secretary.
 */
export type Fi1M1Lesson = {
  id: string;
  title: string;
  body: string;
  practiceItemCount: number;
  objectivesState: string;
  objectives: string[];
  quizItems: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string; fenced?: boolean }[];
  flashcards: { front: string; back: string; bankId?: string; servesObjective?: string }[];
  bankItems: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  seatNote: string;
};

export const FI1_M1_LESSONS: Fi1M1Lesson[] = [
  {
    "id": "FI1-M1-L01",
    "title": "2021 IFC Administrative Scope & Adopted Amendments",
    "body": "# ICC Fire Inspector I Academy — Module 1: Code Administration, Legal Authority & Defensible Reports\n\n**Pinned Code Authority:** 2021 International Fire Code (IFC) & 2021 International Building Code (IBC) — strictly separated from NFPA standards.\n**Verification Status:** Exact section numbers and local amendments are labeled `[UNVERIFIED]` until audited against your jurisdiction's licensed 2021 ICC code book.\n\n---\n\n## 1.1 Administrative Scope & Adopting Ordinances\nA Fire Inspector I operates strictly under the legal authority adopted by the governing jurisdiction (`2021 IFC Ch. 1, Sec. 101–104 [UNVERIFIED]`). Model codes have no legal force until adopted by local or state ordinance, which frequently adds local amendments. Always verify:\n1. The exact adopted edition year (here **2021 IFC / IBC** — never cite a 2024 edition in a 2021-adopted jurisdiction).\n2. Whether the inspected condition falls under retroactive maintenance provisions (e.g., unobstructed egress, working fire protection systems) versus new construction criteria.\n3. The boundary between **ICC Fire Inspector I** (adopted 2021 IFC/IBC field inspections) and **NFPA CFI** (NFPA 1/101/25/72/1030). Do not mix NFPA standards into ICC violation citations unless specifically referenced by the adopted IFC chapter.\n\n",
    "practiceItemCount": 9,
    "objectivesState": "SME-passed (Eric, Dec 23, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**State** the source of a Fire Inspector I's legal authority — the code as adopted by the governing jurisdiction's ordinance, including its local amendments — and explain why a model code has no legal force until adopted.",
      "**Verify** the exact adopted edition year before citing any provision, and refuse to cite a 2024 edition in a jurisdiction that has adopted the 2021 IFC/IBC.",
      "**Determine** whether an inspected condition is judged under retroactive maintenance provisions (e.g., unobstructed egress, working fire protection systems) or under new construction criteria.",
      "**Distinguish** ICC Fire Inspector I scope (adopted 2021 IFC/IBC field inspections) from NFPA CFI scope (NFPA 1/101/25/72/1030), and cite an NFPA standard in an ICC violation citation only where the adopted IFC chapter specifically references it."
    ],
    "quizItems": [
      {
        "stem": "A nationally developed model fire code has no legal force in a community until it is:",
        "choices": [
          "Published in final form by the model code organization that developed it",
          "Adopted by the authority having jurisdiction through the local legislative process",
          "Purchased by the fire department and placed on the department's reference shelf",
          "Referenced by name in a nationally recognized standard published by a standards body"
        ],
        "key": 1,
        "rationale": "Model codes are proposals, not law. A code — and any standard it references — becomes enforceable only when the jurisdiction adopts it, usually with local amendments. Inspectors enforce the adopted edition, not the newest one on the publisher's shelf.",
        "citation": "IFSTA, Fire Inspection and Code Enforcement, 9th ed. (code adoption); 2021 IFC §101.2 [UNVERIFIED]",
        "bankId": "fi1-005",
        "servesObjective": "OBJ-1"
      },
      {
        "stem": "A business owner argues that the fire code cannot apply to his building because it was built in 1968, \"before the code existed.\" The inspector's correct position is that:",
        "choices": [
          "The owner is correct in substance — the fire code's requirements apply only to buildings constructed after the code was first adopted in the jurisdiction, and a 1968 building predates them all",
          "The fire code applies to existing buildings and conditions; it addresses ongoing life-safety hazards and the maintenance of fire protection features regardless of when the building was built",
          "The fire code begins to apply to an existing building only after a fire has occurred in it, an investigation has been opened, and the fire's cause has been traced to a condition the code addresses",
          "The building code, not the fire code, governs all existing buildings and their conditions, and the inspector should refer the owner — and the file — to the building department for any further action"
        ],
        "key": 1,
        "rationale": "This is the fire code's defining difference from the building code. The building code mainly governs construction; the fire code governs conditions — it applies to existing occupancies, requires fire protection systems to be maintained, and is used to correct hazards that endanger occupants today, in buildings of any age.",
        "citation": "2021 IFC §102.1 [UNVERIFIED]",
        "bankId": "fi1-009",
        "servesObjective": "OBJ-3"
      },
      {
        "stem": "A manufacturer proposes an alternative sprinkler arrangement the code does not literally describe, claiming it protects as well as the required design. As the field inspector you may:",
        "choices": [
          "Approve the arrangement verbally on the spot if it looks reasonable during the walkthrough, and note the verbal approval in the inspection report so the file reflects that the design was reviewed and accepted",
          "Reject the proposal automatically and close the matter in the file — the code never permits alternative designs, materials, or methods under any circumstances, however strong the manufacturer's supporting evidence",
          "Approve the arrangement yourself, as the assigned field inspector, if the manufacturer offers a full written warranty covering the installation's performance for the life of the system",
          "Not approve it on the spot — alternative materials, designs, and methods require approval by the fire code official, supported by evidence that the proposal is at least equivalent in safety and performance"
        ],
        "key": 3,
        "rationale": "The code has an equivalency door, but it opens at the fire code official's desk, on documented evidence — not at a walkthrough, and not on a sales warranty. The field inspector's job is to document the proposal and route it, which is neither a pocket approval nor a blanket refusal.",
        "citation": "2021 IFC §104.11 (alternative materials, design and methods of construction and equipment) [UNVERIFIED]",
        "bankId": "fi1-057",
        "servesObjective": "BODY-ONLY"
      }
    ],
    "flashcards": [
      {
        "front": "A notice of violation must be served on the responsible party. Where personal service on that party cannot be accomplished, the fire code provides that service may be completed by:",
        "back": "Mailing the notice to the responsible party's last known address and posting a copy in a conspicuous place on the property — Section 112.3.1 supplies the fallback when personal service fails: mailing to the responsible party's last known address together with posting a copy in a conspicuous place on the affected property completes service, so an unreachable party cannot stall enforcement by avoiding the inspector.",
        "bankId": "fi1-146",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "An inspector arrives to find framing and sprinkler piping being installed in direct violation of the approved plans, and the work is continuing. Chapter 1 of the fire code arms the fire code official in this situation with the authority to:",
        "back": "Order all work on the project stopped by issuing a stop work order, which remains in effect until the violation is corrected and the official authorizes the work to proceed — The stop work order is Chapter 1's tool for work proceeding contrary to the code or in an unsafe manner: the official orders the work stopped, and it stays stopped until the violation is corrected and proceeding is authorized — the remedy targets the work, not the workers' property or an on-the-spot fine.",
        "bankId": "fi1-147",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "After an evacuation, a building is placarded as unsafe and ordered to remain vacant. A week later the inspector finds the placard torn down and a tenant moved back in. Under Chapter 1, the placard on an unsafe structure:",
        "back": "Is the fire code official's notice that the structure is unsafe, and it must remain posted until the official removes it; the structure must not be reoccupied while it stands — The unsafe-structure placard is the official's posted notice, not a suggestion: it remains in place until the fire code official removes it, the structure stays vacant while it stands, and removing the placard or reoccupying on one's own authority defeats the order the placard carries.",
        "bankId": "fi1-148",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "An owner received a notice of violation, was rechecked after the correction date, and still has not corrected the cited conditions or obtained more time. Chapter 1 treats continued failure to comply as:",
        "back": "An offense subject to the code's penalties, with each day the violation continues constituting a separate offense — Chapter 1's penalty provision keeps the pressure on an uncorrected violation: failure to comply exposes the responsible party to the jurisdiction's penalties, and the violation is a separate offense for each day it continues — it does not expire, restart, or wash out on a promise.",
        "bankId": "fi1-149",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "During a final inspection, the fire code official finds that a permit was obtained by misstating the occupancy the space would actually be used for. Chapter 1 gives the fire code official the authority in this situation to:",
        "back": "Revoke the permit, because it was issued in error or on the basis of incorrect information — Permits rest on the information they were issued from: a permit issued in error, or based on incorrect, inaccurate, or incomplete information, may be revoked by the fire code official — the permit does not become untouchable merely because it was issued.",
        "bankId": "fi1-150",
        "servesObjective": "BODY-ONLY"
      },
      {
        "front": "An owner asks to keep a historic storefront feature that cannot literally meet a prescriptive requirement of the fire code, offering a documented alternative that maintains the code's level of protection. The Chapter 1 door the fire code official may use is:",
        "back": "A modification, granted where the special individual reason makes strict letter compliance impractical and the modification is in compliance with the intent and purpose of the code and does not lessen health, life, and fire safety — The modification is the official's documented relief valve for the individual hard case: where a special reason makes strict compliance impractical, the official may modify the requirement — but only where the intent and purpose of the code is still met and health, life, and fire safety are not lessened, and the decision belongs in the record.",
        "bankId": "fi1-151",
        "servesObjective": "BODY-ONLY"
      }
    ],
    "bankItems": [],
    "seatNote": "Assessment set seated as graded (PLI 475th): 9 items (quiz 3 · flashcards 6) — PASS WITH SHORTFALL at 9 of the 15-item target; the cut is the narrowing's IN 9 only (partition IN 9 · CONDITIONAL 1 · OUT 40), and CONDITIONAL fi1-006 is correctly not drawn — it rides PLI's well-queue item read. OBJ-2 and OBJ-4 stand as taught-but-untested gaps: no IN item tests them and none was forced. Objectives: Division seated-objectives draft authored from the Session 13 body (the recovery census found NO objectives for this lesson in any original material — authored, not recovered), PLI review PASS (463rd) with its rulings carried, Eric SME pass Dec 23, 2026 — objectives only; lesson NOT VERIFIED. Practice on this face is the graded set named above; the mapping pools stand as recorded (see lesson note), and no item beyond the seated set seats until PLI cuts a further graded set. Every code pinpoint in the body carries the source's own [UNVERIFIED] label, held for PLI's primary-text audit. Carried named: the register's only pointer for this lesson is Session 11 fi1-L01's egress objective_ref — a domain-grain egress objective that teaches nothing in this administrative-scope body; PLI ruled (463rd) it is NOT re-pointed into this module and stays a domain objective with the egress lessons. This lesson's pool is BROAD-flagged (50 core mapped, Batch 5); alignment of any item to these objectives is PLI's adjudication, not claimed here."
  },
  {
    "id": "FI1-M1-L02",
    "title": "Right of Entry, Permits & Legal Notice Basics",
    "body": "## 1.2 Right of Entry, Operational Permits & Imminent Hazards\n- **Consent Entry:** Most routine inspections proceed with owner or occupant consent during reasonable business hours (`2021 IFC Sec. 104.3 [UNVERIFIED]`). Present official credentials clearly at Side A (front entrance) and explain the scope of the walkthrough.\n- **Refusal of Entry:** If an occupant refuses entry during a routine non-emergency inspection, **do not force entry**. Leave calmly, record the date, time, witness names, and exact statement, and escalate through your Fire Marshal / municipal attorney for an administrative inspection warrant.\n- **Operational Permits:** Verify current operational permits for regulated activities such as compressed gases, high-piled combustible storage, hot work, tents/canopies, or places of assembly (`2021 IFC Sec. 105.5 [UNVERIFIED]`).\n- **Imminent Life-Safety Hazards:** Locked or blocked exits, active unauthorized hot work near flammables, or an impaired sprinkler system without fire watch require immediate abatement before leaving the site (`2021 IFC Sec. 111 / 112 [UNVERIFIED]`).\n\n",
    "practiceItemCount": 1,
    "objectivesState": "SME-passed (Eric, Dec 23, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Conduct** a routine inspection entry on owner/occupant consent during reasonable business hours: present official credentials clearly at Side A (front entrance) and explain the scope of the walkthrough before entering.",
      "**Respond** to a refusal of entry without forcing entry: leave calmly, record the date, time, witness names, and the exact statement, and escalate through the Fire Marshal / municipal attorney for an administrative inspection warrant.",
      "**Verify** current operational permits for regulated activities — compressed gases, high-piled combustible storage, hot work, tents/canopies, and places of assembly.",
      "**Require** immediate abatement before leaving the site upon finding an imminent life-safety hazard: locked or blocked exits, active unauthorized hot work near flammables, or an impaired sprinkler system without fire watch."
    ],
    "quizItems": [
      {
        "stem": "An inspector arrives for an inspection and the owner refuses entry, stating that no one may come in without legal process. The inspector's correct response is to:",
        "choices": [
          "Enter anyway, over the owner's objection — fire inspectors may enter any property at any time, with or without the owner's consent, and need no legal process of any kind to complete a scheduled inspection",
          "Threaten the owner with immediate arrest for obstruction, to gain entry on the spot and complete the scheduled inspection",
          "Not force entry — withdraw professionally and follow the jurisdiction's process for obtaining entry, which may include an administrative warrant, documenting the refusal",
          "Wait outside in the parking lot until the owner leaves for the day, then enter the empty building and conduct the inspection"
        ],
        "key": 2,
        "rationale": "The right of entry is real but bounded: inspectors enter at reasonable times with consent, and where consent is refused the remedy is the legal process the code and courts provide — not force, threats, or trickery, each of which poisons the enforcement case that follows.",
        "citation": "2021 IFC §104.3 (right of entry) [UNVERIFIED]",
        "bankId": "fi1-055",
        "servesObjective": "OBJ-2"
      },
      {
        "stem": "A notice of violation is legally useful only if it gives the owner everything needed to comply and to contest. At minimum it must identify the property and the deficiency, and state:",
        "choices": [
          "The code section violated, the correction required, the time allowed for correction, and the owner's right to appeal",
          "Only the inspector's badge number, department, and a demand for immediate payment of the assessed penalty",
          "The owner's insurance deductible for fire losses, so the owner understands the financial exposure of the deficiency",
          "A warning that the building will be condemned and closed the same day the notice issues, in all cases without exception"
        ],
        "key": 0,
        "rationale": "Due process lives in the notice: what provision, what fix, how long, and how to appeal. A notice missing the citation or the correction cannot be complied with intelligently or defended in a hearing — the two things a notice exists to do.",
        "citation": "2021 IFC §112.3 (notice of violation) [UNVERIFIED]",
        "bankId": "fi1-056",
        "fenced": true,
        "servesObjective": "BODY-ONLY"
      }
    ],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "Assessment set seated as graded (PLI 475th): 2 items seated (quiz 1 ordinary + 1 fenced) — PASS WITH SHORTFALL at 2 of the 15-item target; the THIN pool of 2 cut whole. fi1-056 rides BODY-ONLY and FENCED (seat ruling, Dec 23, 2026): it renders a visible FENCED label on this face and sits outside the quiz count: it tests the notice limb this lesson's body does not teach — context, not coverage, per the 463rd body-governs ruling. Objectives: Division seated-objectives draft authored from the Session 13 body (the recovery census found NO objectives for this lesson in any original material — authored, not recovered), PLI review PASS (463rd) with its rulings carried, Eric SME pass Dec 23, 2026 — objectives only; lesson NOT VERIFIED. Practice on this face is the graded set named above; the mapping pools stand as recorded (see lesson note), and no item beyond the seated set seats until PLI cuts a further graded set. Every code pinpoint in the body carries the source's own [UNVERIFIED] label, held for PLI's primary-text audit. Carried named: this lesson's title carries a \"Legal Notice Basics\" limb its body does not teach — notice-writing lives in §1.3 (L03); PLI ruled (463rd) the body governs the title, no objective authors for the untaught limb, and the title conform is the register's act (Secretary's lane). This lesson's pool is THIN (2 core mapped)."
  },
  {
    "id": "FI1-M1-L03",
    "title": "Reports",
    "body": "## 1.3 Writing Legally Defensible Inspection Notices\nEvery line item on an FI-I correction notice must answer five concrete questions so any owner, contractor, or hearing officer can verify compliance:\n1. **Exact Location:** Room name and standardized orientation (Side A front, Side B left, Side C back, Side D right).\n2. **Observed Factual Condition:** Objective physical measurements and counts—never speculation (\"Three wooden pallets stacked 4 ft high directly outside Side C rear exit door,\" not \"sloppy housekeeping\").\n3. **Adopted Code Citation:** Exact 2021 IFC chapter/section (`[UNVERIFIED — verify local edition]`).\n4. **Required Corrective Action:** Concrete performance outcome (\"Remove all exterior obstructions immediately and maintain clear continuous exit discharge to the public way\").\n5. **Abatement Timeline & Re-Inspection Date:** Immediate for imminent life safety; defined calendar date (e.g., 14 or 30 days) for routine maintenance items.\n",
    "practiceItemCount": 2,
    "objectivesState": "SME-passed (Eric, Dec 23, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Write** every correction-notice line item to answer all five required elements: exact location, observed factual condition, adopted code citation, required corrective action, and abatement timeline with re-inspection date.",
      "**Record** the observed condition as objective physical measurements and counts — never speculation (the body's form: \"Three wooden pallets stacked 4 ft high directly outside Side C rear exit door,\" not \"sloppy housekeeping\").",
      "**State** the exact location of each condition by room name and standardized orientation — Side A front, Side B left, Side C back, Side D right.",
      "**Set** the abatement timeline by hazard class — immediate for imminent life safety; a defined calendar date (e.g., 14 or 30 days) for routine maintenance items — and enter the re-inspection date on the notice."
    ],
    "quizItems": [
      {
        "stem": "A tenant calls the fire department to report that the rear exit of her workplace is blocked by stock. The inspection generated by this report is classified as a:",
        "choices": [
          "Complaint inspection",
          "Change-of-occupancy inspection",
          "New-construction inspection",
          "Annual (routine) inspection"
        ],
        "key": 0,
        "rationale": "Inspections are categorized by what triggers them: scheduled cycles (annual/routine), construction, a change of occupancy, a permit, an owner's request — or a complaint. A citizen report of a hazard generates a complaint inspection, and life-safety complaints like blocked exits get priority response.",
        "citation": "IFSTA, Fire Inspection and Code Enforcement, 9th ed. (categories of inspections) [UNVERIFIED]",
        "bankId": "fi1-003",
        "servesObjective": "BODY-ONLY"
      },
      {
        "stem": "A completed inspection report is legally useful only if it documents the inspection properly. Which set of items must the report contain?",
        "choices": [
          "The inspector's personal opinion of the business's management, its housekeeping standards, its maintenance practices, and its general attitude toward compliance with the fire code",
          "The assessed value of the property as carried on the county tax rolls, its insurance carrier and policy number, and the policy limits and deductibles the owner carries",
          "Only the violations the owner agreed to correct during the walkthrough conversation, listed in the order they were found and without any of the items the owner disputed",
          "The property and occupant identification, date of inspection, each deficiency with its code reference, the correction required, and the inspector's identification"
        ],
        "key": 3,
        "rationale": "The report is the record the whole enforcement process stands on. Every deficiency needs its code reference and required correction, tied to a specific property, occupant, date, and inspector — including deficiencies the owner disputes. Opinions and agreed-to-only lists have no place in it.",
        "citation": "IFSTA, Fire Inspection and Code Enforcement, 9th ed. (inspection reports and documentation) [UNVERIFIED]",
        "bankId": "fi1-004",
        "servesObjective": "OBJ-1"
      }
    ],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "Assessment set seated as graded (PLI 475th): 2 items (quiz 2) — PASS WITH SHORTFALL at 2 of the 15-item target; the THIN pool of 2 cut whole. Objectives: Division seated-objectives draft authored from the Session 13 body (the recovery census found NO objectives for this lesson in any original material — authored, not recovered), PLI review PASS (463rd) with its rulings carried, Eric SME pass Dec 23, 2026 — objectives only; lesson NOT VERIFIED. Practice on this face is the graded set named above; the mapping pools stand as recorded (see lesson note), and no item beyond the seated set seats until PLI cuts a further graded set. Every code pinpoint in the body carries the source's own [UNVERIFIED] label, held for PLI's primary-text audit. Carried named: FI1-M1-L04 (Recordkeeping, Appeals & Ethics — Session 15 top-off section) is NOT delivered as a register lesson: the register carries three lessons for this module and the 3-or-4 question stands open with PLI/Secretary; nothing renumbers here. This lesson's pool is THIN (2 core mapped)."
  }
];
