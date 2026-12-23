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
 * VERIFIED. No graded assessment sets have been cut for this module
 * yet; practice arrays stand empty with the state named per lesson.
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
  quizItems: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  flashcards: { front: string; back: string; bankId?: string; servesObjective?: string }[];
  bankItems: { stem: string; choices: string[]; key: number; rationale: string; citation?: string; bankId?: string; servesObjective?: string }[];
  seatNote: string;
};

export const FI1_M1_LESSONS: Fi1M1Lesson[] = [
  {
    "id": "FI1-M1-L01",
    "title": "2021 IFC Administrative Scope & Adopted Amendments",
    "body": "# ICC Fire Inspector I Academy — Module 1: Code Administration, Legal Authority & Defensible Reports\n\n**Pinned Code Authority:** 2021 International Fire Code (IFC) & 2021 International Building Code (IBC) — strictly separated from NFPA standards.\n**Verification Status:** Exact section numbers and local amendments are labeled `[UNVERIFIED]` until audited against your jurisdiction's licensed 2021 ICC code book.\n\n---\n\n## 1.1 Administrative Scope & Adopting Ordinances\nA Fire Inspector I operates strictly under the legal authority adopted by the governing jurisdiction (`2021 IFC Ch. 1, Sec. 101–104 [UNVERIFIED]`). Model codes have no legal force until adopted by local or state ordinance, which frequently adds local amendments. Always verify:\n1. The exact adopted edition year (here **2021 IFC / IBC** — never cite a 2024 edition in a 2021-adopted jurisdiction).\n2. Whether the inspected condition falls under retroactive maintenance provisions (e.g., unobstructed egress, working fire protection systems) versus new construction criteria.\n3. The boundary between **ICC Fire Inspector I** (adopted 2021 IFC/IBC field inspections) and **NFPA CFI** (NFPA 1/101/25/72/1030). Do not mix NFPA standards into ICC violation citations unless specifically referenced by the adopted IFC chapter.\n\n",
    "practiceItemCount": 0,
    "objectivesState": "SME-passed (Eric, Dec 23, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**State** the source of a Fire Inspector I's legal authority — the code as adopted by the governing jurisdiction's ordinance, including its local amendments — and explain why a model code has no legal force until adopted.",
      "**Verify** the exact adopted edition year before citing any provision, and refuse to cite a 2024 edition in a jurisdiction that has adopted the 2021 IFC/IBC.",
      "**Determine** whether an inspected condition is judged under retroactive maintenance provisions (e.g., unobstructed egress, working fire protection systems) or under new construction criteria.",
      "**Distinguish** ICC Fire Inspector I scope (adopted 2021 IFC/IBC field inspections) from NFPA CFI scope (NFPA 1/101/25/72/1030), and cite an NFPA standard in an ICC violation citation only where the adopted IFC chapter specifically references it."
    ],
    "quizItems": [],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "Objectives: Division seated-objectives draft authored from the Session 13 body (the recovery census found NO objectives for this lesson in any original material — authored, not recovered), PLI review PASS (463rd) with its rulings carried, Eric SME pass Dec 23, 2026 — objectives only; lesson NOT VERIFIED. Practice: no graded assessment set has been cut for this module yet — practice stands empty, stated, not padded. The mapping pools stand as recorded (see lesson note); no item seats until PLI cuts a graded set. Every code pinpoint in the body carries the source's own [UNVERIFIED] label, held for PLI's primary-text audit. Carried named: the register's only pointer for this lesson is Session 11 fi1-L01's egress objective_ref — a domain-grain egress objective that teaches nothing in this administrative-scope body; PLI ruled (463rd) it is NOT re-pointed into this module and stays a domain objective with the egress lessons. This lesson's pool is BROAD-flagged (50 core mapped, Batch 5); alignment of any item to these objectives is PLI's adjudication, not claimed here."
  },
  {
    "id": "FI1-M1-L02",
    "title": "Right of Entry, Permits & Legal Notice Basics",
    "body": "## 1.2 Right of Entry, Operational Permits & Imminent Hazards\n- **Consent Entry:** Most routine inspections proceed with owner or occupant consent during reasonable business hours (`2021 IFC Sec. 104.3 [UNVERIFIED]`). Present official credentials clearly at Side A (front entrance) and explain the scope of the walkthrough.\n- **Refusal of Entry:** If an occupant refuses entry during a routine non-emergency inspection, **do not force entry**. Leave calmly, record the date, time, witness names, and exact statement, and escalate through your Fire Marshal / municipal attorney for an administrative inspection warrant.\n- **Operational Permits:** Verify current operational permits for regulated activities such as compressed gases, high-piled combustible storage, hot work, tents/canopies, or places of assembly (`2021 IFC Sec. 105.5 [UNVERIFIED]`).\n- **Imminent Life-Safety Hazards:** Locked or blocked exits, active unauthorized hot work near flammables, or an impaired sprinkler system without fire watch require immediate abatement before leaving the site (`2021 IFC Sec. 111 / 112 [UNVERIFIED]`).\n\n",
    "practiceItemCount": 0,
    "objectivesState": "SME-passed (Eric, Dec 23, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Conduct** a routine inspection entry on owner/occupant consent during reasonable business hours: present official credentials clearly at Side A (front entrance) and explain the scope of the walkthrough before entering.",
      "**Respond** to a refusal of entry without forcing entry: leave calmly, record the date, time, witness names, and the exact statement, and escalate through the Fire Marshal / municipal attorney for an administrative inspection warrant.",
      "**Verify** current operational permits for regulated activities — compressed gases, high-piled combustible storage, hot work, tents/canopies, and places of assembly.",
      "**Require** immediate abatement before leaving the site upon finding an imminent life-safety hazard: locked or blocked exits, active unauthorized hot work near flammables, or an impaired sprinkler system without fire watch."
    ],
    "quizItems": [],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "Objectives: Division seated-objectives draft authored from the Session 13 body (the recovery census found NO objectives for this lesson in any original material — authored, not recovered), PLI review PASS (463rd) with its rulings carried, Eric SME pass Dec 23, 2026 — objectives only; lesson NOT VERIFIED. Practice: no graded assessment set has been cut for this module yet — practice stands empty, stated, not padded. The mapping pools stand as recorded (see lesson note); no item seats until PLI cuts a graded set. Every code pinpoint in the body carries the source's own [UNVERIFIED] label, held for PLI's primary-text audit. Carried named: this lesson's title carries a \"Legal Notice Basics\" limb its body does not teach — notice-writing lives in §1.3 (L03); PLI ruled (463rd) the body governs the title, no objective authors for the untaught limb, and the title conform is the register's act (Secretary's lane). This lesson's pool is THIN (2 core mapped)."
  },
  {
    "id": "FI1-M1-L03",
    "title": "Writing Objective, Fact-Based Inspection Reports",
    "body": "## 1.3 Writing Legally Defensible Inspection Notices\nEvery line item on an FI-I correction notice must answer five concrete questions so any owner, contractor, or hearing officer can verify compliance:\n1. **Exact Location:** Room name and standardized orientation (Side A front, Side B left, Side C back, Side D right).\n2. **Observed Factual Condition:** Objective physical measurements and counts—never speculation (\"Three wooden pallets stacked 4 ft high directly outside Side C rear exit door,\" not \"sloppy housekeeping\").\n3. **Adopted Code Citation:** Exact 2021 IFC chapter/section (`[UNVERIFIED — verify local edition]`).\n4. **Required Corrective Action:** Concrete performance outcome (\"Remove all exterior obstructions immediately and maintain clear continuous exit discharge to the public way\").\n5. **Abatement Timeline & Re-Inspection Date:** Immediate for imminent life safety; defined calendar date (e.g., 14 or 30 days) for routine maintenance items.\n",
    "practiceItemCount": 0,
    "objectivesState": "SME-passed (Eric, Dec 23, 2026) — objectives only; lesson NOT VERIFIED",
    "objectives": [
      "**Write** every correction-notice line item to answer all five required elements: exact location, observed factual condition, adopted code citation, required corrective action, and abatement timeline with re-inspection date.",
      "**Record** the observed condition as objective physical measurements and counts — never speculation (the body's form: \"Three wooden pallets stacked 4 ft high directly outside Side C rear exit door,\" not \"sloppy housekeeping\").",
      "**State** the exact location of each condition by room name and standardized orientation — Side A front, Side B left, Side C back, Side D right.",
      "**Set** the abatement timeline by hazard class — immediate for imminent life safety; a defined calendar date (e.g., 14 or 30 days) for routine maintenance items — and enter the re-inspection date on the notice."
    ],
    "quizItems": [],
    "flashcards": [],
    "bankItems": [],
    "seatNote": "Objectives: Division seated-objectives draft authored from the Session 13 body (the recovery census found NO objectives for this lesson in any original material — authored, not recovered), PLI review PASS (463rd) with its rulings carried, Eric SME pass Dec 23, 2026 — objectives only; lesson NOT VERIFIED. Practice: no graded assessment set has been cut for this module yet — practice stands empty, stated, not padded. The mapping pools stand as recorded (see lesson note); no item seats until PLI cuts a graded set. Every code pinpoint in the body carries the source's own [UNVERIFIED] label, held for PLI's primary-text audit. Carried named: FI1-M1-L04 (Recordkeeping, Appeals & Ethics — Session 15 top-off section) is NOT delivered as a register lesson: the register carries three lessons for this module and the 3-or-4 question stands open with PLI/Secretary; nothing renumbers here. This lesson's pool is THIN (2 core mapped)."
  }
];
