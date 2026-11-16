import type { AcademyModule } from "./academy-types";

/**
 * lib/academy-haztech.ts — THE HAZMAT TECHNICIAN ACADEMY: THE
 * ELEVEN MODULES, CONVERTED (Academy Seating Machinery build,
 * Nov 12, 2026 — the design of record: files/Academy Seating
 * Machinery - DESIGN-AHEAD RECORD (App) - 2026-11-12.md,
 * 0b1be534).
 *
 * SOURCE OF RECORD: Division's eleven authored module filings
 * (files/HazMat Technician Academy - MODULE T-<n> (…) -
 * AUTHORED DRAFT (For PLI Check) - 2026-11-10.md), each
 * PLI-sustained Nov 10, 2026 and inside Eric's Nov 12 pass;
 * each module below carries its filing's pin + bytes in its
 * sourcePin/sourceBytes and a provenance line in its comment.
 * T-7 does not exist — consolidated into T-6 by Division's
 * ruling (T-6's rider) — and the numbering is the modules'
 * identity: no module is renumbered to fill it.
 *
 * THE CONVERSION (the design's five rules, §4.4):
 *  1. THE FACE PARTS ONLY. §1's points, §2's check roster, the
 *     face-carried fences, and T-11's §2 chains enter the
 *     data. Header apparatus (beyond the fences), §3 THE
 *     ACCOUNT, and every rider are verification record and
 *     never enter the data.
 *  2. Item ids as a sentence's own prose stay in the text; id
 *     groups that key a point/beat move to its `loci` (a
 *     trailing pure-id parenthetical moves whole; a prose
 *     parenthetical leading with an id keeps its text and
 *     registers its lead id; T-11's beats cite by italic
 *     group, which moves whole).
 *  3. THE CHECK ROSTER IS §2's LIST VERBATIM, cross-asserted
 *     against §3's drawn accounting in the build battery.
 *  4. NO BANK JOIN AT CONVERSION. The data carries ids,
 *     never item text: checks resolve against the bank at
 *     its serving pin (728c31e2) at grade/serve time.
 *  5. THE FENCES CONVERT VERBATIM, numbers and NH codes
 *     included. (Fence-block lead-in labels — "FENCES AT THE
 *     HEAD:" and its siblings — are the blocks' furniture,
 *     not fence lines, and are not carried.)
 *
 * The checks draw 39 bank items exactly once each across the
 * eleven (10·4·2·4·5·5·2·0·2·0·5); haztech-011 stands
 * referenced-only (named in the modules' prose and accounts,
 * drawn in no check); the expansion (041…052) stands in no
 * check, as authored.
 *
 * SERVER USE ONLY — the registry (lib/academies.ts) holds
 * these modules; the check rosters carry no keys (the bank
 * holds them, behind the grade seam).
 */
export const ACADEMY_HAZTECH_MODULES: AcademyModule[] = [
  {
    id: "haztech-t1",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 1,
    title: "Technician Responsibilities and Advanced Hazard Assessment",
    trackLine: "HazMat Technician Academy",
    sourcePin: "96c4c3a5",
    sourceBytes: 6957,
    fences: [
      "Fence 1 (the level line — the Technician stops the release under an incident action plan, with specialized training, PPE, monitoring, and technical support; the conditions are the level's character, not decoration)",
      "Fence 2/NH-4 (**no property figure, threshold, distance, or exposure value prints anywhere in this module** — T-2's ground, doubly fenced, is not entered)",
      "Fence 5 (**academy completion is a training record, never a credential**; no simulated activity here authorizes hazardous materials entry or control operations; supervised practical work is employer-verified territory)",
      "NH-TW-1 (**no technique step-sequence is authored** — performance interiors stand NOT HELD behind GATE T-2)",
      "NH-TW-3 (the specialty chapters stand outside Ch. 11 and outside this module)",
    ],
    points: [
      { text: "**Chapter 11's shape.** The Technician JPRs stand under five duty families — **Analyze the Incident · Response Planning · Action Options Selection and Implementation · Evaluating Progress · Terminating the Incident** (haztech-001's key) — carried in §§11.2 through 11.6, with §11.1 as front matter, not a duty family.", loci: ["haztech-001", "haztech-002", "haztech-040"] },
      { text: "**What a JPR is made of.** Every JPR section in the chapter follows one form: a JPR statement, followed by (A) requisite knowledge and (B) requisite skills. The chapter carries **21 JPR sections** across its five families. The learner who can read that form can navigate every module that follows.", loci: ["haztech-036", "haztech-037"] },
      { text: "**The base the chapter presupposes.** The Technician JPRs build on the Awareness JPRs (§§5.1–5.4) and the Operations JPRs — the family road (Awareness → Operations → Technician) is the chapter's own structure, not the academy's invention — and beyond that base, §11.1.5 adds **mission-specific competencies as assigned by the AHJ**. The General Knowledge Requirements section is **Reserved** — it carries no requirements, and a learner who hunts it for duties hunts a deliberately empty room.", loci: ["haztech-003", "haztech-004", "haztech-005"] },
      { text: "**The mirror, honestly stated.** Chapters 10 (Technician Competencies) and 11 (Technician JPRs) pair **partially** — the six main headings mirror, with named exceptions. The module teaches the pairing at exactly the bank's grain: partial, with the qualifier carried, never rounded to \"the chapters mirror.\"", loci: ["haztech-038"] },
      { text: "**Where the specialties live.** The Technician specialties — tank car, cargo tank, intermodal tank, marine, bulk storage and the rest — stand **in their own chapters, outside Chapter 11**. This academy teaches the core chapter; the specialties are named here so the learner knows the map's edge, and no specialty content is performed (NH-TW-3). **The responsibility line, stated as the module's thesis:** the Technician's responsibilities begin where the plan, the monitoring, and the support are in place — the level is defined by stopping the release *under those conditions* (Fence 1), and \"advanced hazard assessment\" in this module means assessment at the chapter's decision grain: collecting and interpreting hazard and response information (§11.2.1, the family's opening JPR) so the plan the entry serves is built on an interpreted picture, not a raw one.", loci: ["haztech-039"] },
    ],
    check: ["haztech-036", "haztech-037", "haztech-038", "haztech-039", "haztech-040", "haztech-001", "haztech-002", "haztech-003", "haztech-004", "haztech-005"],
    next: 2,
  },
  {
    id: "haztech-t2",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 2,
    title: "Chemical and Physical Properties (interpretation grain)",
    trackLine: "HazMat Technician Academy",
    sourcePin: "db05fdf5",
    sourceBytes: 5797,
    fences: [
      "Eric's module table names this module *Chemical and physical properties*. The Academies filing fenced that ground twice: property content for any material is corpus content, and **none is held at this rung** — no property value, threshold, instrument reading, or exposure figure for any substance prints anywhere in this module, and none keys any teaching point or check item. What the verified bank keys on this ground is the **interpretation discipline**: how hazard and response information is collected, what its references can and cannot tell the technician, and how behavior is predicted from interpreted information. That — and only that — is what this module teaches. A T-2 that printed property tables would be a defect in the filing's own terms, named before any reader must find it.",
      "Fence 1 (level line)",
      "Fence 5 (completion is a training record, never a credential)",
      "NH-TW-1 (no technique sequenced — how a sample is physically drawn is NOT HELD performance)",
    ],
    points: [
      { text: "**Interpretation is a JPR, with a knowledge side and a skill side.** §11.2.1 — Hazard and Response Information Collection and Interpretation — carries requisite knowledge that includes **reference-information types, their uses, and their limits**: the technician's references are instruments with stated reach, and knowing a source's limit is part of knowing the source.", loci: ["haztech-006"] },
      { text: "**The skills are performed on the incident's own information.** §11.2.1's requisite skills include **determining a radiation rate from container labels** — information read off the incident itself, at the JPR's own statement. (No rate, label value, or figure is printed here; the skill is named as the standard names it.)", loci: ["haztech-007"] },
      { text: "**The product is a synthesized picture.** Handed the reference sources, container data, and field reports, the technician's work product is the interpreted picture the response plan consumes — collection and interpretation are one JPR because the plan cannot use uninterpreted returns.", loci: ["haztech-008"] },
      { text: "**Behavior is predicted, not guessed.** §11.2.4 — Predicting Behavior — projects what the material and its container will do (haztech-012, whose key pairs it against §11.2.3's container-condition assessment, the sibling JPR in T-1's family home). Prediction is the interpretation family's forward limb: references and readings, interpreted, become a projection the plan can act on.", loci: ["haztech-012"] },
      { text: "**The chain's middle is another module's home.** Detection, monitoring, and sampling stand as their own JPR at §11.2.2 — T-3's ground. This module names the link so the learner sees the whole Analyze chain — collect and interpret (§11.2.1) → detect, monitor, sample (§11.2.2) → assess the container (§11.2.3) → predict behavior (§11.2.4) — and learns the two ends here, in their conformed homes.", loci: ["haztech-009"] },
    ],
    check: ["haztech-006", "haztech-007", "haztech-008", "haztech-012"],
    next: 3,
  },
  {
    id: "haztech-t3",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 3,
    title: "Advanced Detection and Monitoring",
    trackLine: "HazMat Technician Academy",
    sourcePin: "2f58662b",
    sourceBytes: 3994,
    fences: [
      "NH-4 — **no threshold, instrument reading, exposure figure, or detection value of any kind prints in this module or keys any check item**; the Academies filing named this module's wall exactly so (\"no threshold or instrument figure prints\")",
      "NH-TW-1 — **no sampling or instrument-handling technique is sequenced**; how a sample is physically drawn or an instrument operated at performance grain stands NOT HELD behind GATE T-2 (HMT 3e interiors)",
      "Fence 1 (the level line: monitoring serves the plan; it does not improvise one)",
      "Fence 5 (completion is a training record, never a credential; nothing here authorizes entry)",
    ],
    points: [
      { text: "**Detection, monitoring, and sampling are one dedicated JPR.** The Analyze family carries a dedicated JPR for them at **§11.2.2** — not a sub-step of interpretation and not an afterthought: the incident's characterization is its own competency, with its own place in the family's order (after §11.2.1's collection/interpretation frame, before §11.2.3's container-condition assessment and §11.2.4's behavior prediction).", loci: ["haztech-009"] },
      { text: "**Its performance, at the JPR's own statement:** the technician **takes samples and runs detection instruments to characterize an incident** — and that performance stands as its own JPR in the Analyze family, at §11.2.2. The module teaches the performance's *place and purpose* — characterization feeding interpretation and planning — and states the performance the way the bank keys it, no deeper: the hands-on technique of sampling and instrument work is supervised, employer-verified territory (Fence 5) and stands NOT HELD at citable grain in this estate (NH-TW-1).", loci: ["haztech-010"] },
      { text: "**Why characterization matters, at decision grain:** §11.2.1's interpreted picture (Module T-2) is only as good as what detection and sampling return; the plan (§11.3, ahead) is built on the characterized incident, not the reported one. Monitoring is therefore continuous with evaluation — the same JPR family that characterizes the incident at the start re-characterizes it as conditions change (the §11.5 limb, Module T-11's ground).", loci: [] },
    ],
    check: ["haztech-009", "haztech-010"],
    next: 4,
  },
  {
    id: "haztech-t4",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 4,
    title: "Specialized PPE and Respiratory Protection",
    trackLine: "HazMat Technician Academy",
    sourcePin: "afff84ea",
    sourceBytes: 4219,
    fences: [
      "NH-4 — **no PPE capability figure, protection factor, service-life, or specification value of any kind prints in this module or keys any item** (the filing named this wall for T-4 in exactly those terms: \"no capability figure prints\")",
      "NH-TW-1 — **no donning, doffing, or equipment-handling technique is sequenced**; the bank names those performances as requisite skills, and this module teaches them as named skills whose hands-on performance is supervised and employer-verified (Fence 5), never as steps to rehearse from a screen",
      "Fence 1 (selection serves the plan; use serves the assignment — PPE is never the plan itself)",
      "Fence 5 (completion is a training record, never a credential, and never an authorization to enter)",
    ],
    points: [
      { text: "**Selection and use are two different JPRs, in two different families — and the split is the lesson.** PPE **selection** stands at **§11.3.2**, a Response Planning JPR; PPE **use** stands at §11.4.2, in the implementation family. The pairing is itself keyed: selection is decided in planning, before entry; use is performed in the work, under the assignment. A technician who treats them as one act has missed the chapter's structure — the plan chooses, the entry performs, and each is graded on its own ground.", loci: ["haztech-015", "haztech-016"] },
      { text: "**What use knows.** §11.4.2's requisite knowledge holds **PPE types matched to hazards, and PPE capabilities and limits** — knowledge stated at the level of matching and limits, with no capability figure printed here or anywhere in this academy (NH-4): the technician knows *that* every ensemble has limits and *which* type matches *which* hazard class; the figures belong to manufacturer data and the employer's program, not to this module.", loci: ["haztech-021"] },
      { text: "**What use does.** §11.4.2's requisite skills name the performance set whole: **testing, inspecting, donning, working in, and doffing PPE**. The module teaches the set as the chapter's named performance — complete, in the bank's own enumeration — and states plainly that performing it is hands-on, supervised, employer-verified work (Fence 5); the enumeration is knowledge, the performance is practice, and this academy never merges the two.", loci: ["haztech-022"] },
    ],
    check: ["haztech-015", "haztech-016", "haztech-021", "haztech-022"],
    next: 5,
  },
  {
    id: "haztech-t5",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 5,
    title: "Entry Planning and Risk Management",
    trackLine: "HazMat Technician Academy",
    sourcePin: "eee4d504",
    sourceBytes: 4774,
    fences: [
      "Fence 1, doubled for this module — **entry planning is where the level line is drawn in advance**: the Technician's offensive work happens under an incident action plan, with specialized training, PPE, monitoring, and technical support, and a plan missing those conditions is not a Technician plan at all",
      "NH-4 (no figure — no risk number, distance, or threshold prints or keys anything; risk management here is the planning structure, not a scoring formula)",
      "NH-TW-1 (no entry technique sequenced)",
      "Fence 5 (completion is a training record, never a credential)",
    ],
    points: [
      { text: "**The planning family has four JPRs, and the learner can name them.** Response Planning (§11.3) contains four JPR sections — **Strategies and Tactics (§11.3.1) · PPE Selection (§11.3.2) · Decontamination Method Selection (§11.3.3) · Action Plan Development (§11.3.4)**. Entry planning and risk management is not one of the four names — it is what the four do together, and this module teaches them as one planning act with four owned parts.", loci: ["haztech-013"] },
      { text: "**Strategy is a knowledge decision before it is a field act.** A plan proposing an **offensive strategy — stopping the release** — rather than a defensive one is worked at requisite-knowledge level within §11.3.1: the offensive/defensive choice is made in planning, on interpreted information (Modules T-2·T-3), and the entry team performs the choice — it does not make it at the container. That ordering is the module's risk-management thesis.", loci: ["haztech-014"] },
      { text: "**Selection and implementation are kept apart everywhere in this family.** Decontamination **method selection** (§11.3.3) is a planning JPR, separate from decontamination's implementation in §11.4 — the same split T-4 taught for PPE (selection §11.3.2, planned in T-4's module; use §11.4.2). The chapter plans in §11.3 and performs in §11.4, and a plan that confuses the two families has lost the chapter's map.", loci: ["haztech-017"] },
      { text: "**The action plan is developed here and implemented there.** Action plan development stands at **§11.3.4**, and the developed plan is implemented under **§11.4.1 — performing assigned roles in the ICS**: the plan's authority runs through the incident command structure, which is where Module T-10 takes it up. The module's closing point is the hand-off itself — planning ends in a document the ICS implements, and risk is managed by keeping that chain unbroken.", loci: ["haztech-018", "haztech-019"] },
    ],
    check: ["haztech-013", "haztech-014", "haztech-017", "haztech-018", "haztech-019"],
    next: 6,
  },
  {
    id: "haztech-t6",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 6,
    title: "Hazardous Materials Control Strategies",
    trackLine: "HazMat Technician Academy",
    sourcePin: "a31d6131",
    sourceBytes: 6776,
    fences: [
      "NH-TW-1, doubled — **no control technique is sequenced anywhere in this module**: how a leak is plugged, patched, clamped, or transferred is performance interior, NOT HELD behind GATE T-2 (HMT 3e interiors), and the module's strategies are *which function, under what decision* — never *how*",
      "Fence 1 (control is performed under the action plan, inside assigned ICS roles — Module T-10's ground — never as freelance entry)",
      "NH-4 (no figure prints or keys anything)",
      "Fence 5 (completion is a training record, never a credential; nothing here authorizes a control operation)",
    ],
    points: [
      { text: "**The control family has four functions, and strategy begins by naming the set.** §11.4.3 — Performing Control Functions — carries four subsections: **Product Control · Controlling Container Leaks · Overpacking (nonbulk and radioactive materials containers) · Liquid Product Transfer**. A control strategy is a selection from this set, made in planning (§11.3.1, Module T-5) and performed here — a strategy that cannot name its function has not been chosen yet.", loci: ["haztech-023"] },
      { text: "**Product control is the level's defining function.** Stopping the release itself stands at **§11.4.3.1**, under §11.4.3 — the Technician level's defining JPR, the act that separates this level from Operations' defensive posture (Fence 1). The module teaches its place and weight; its performance is trained hands-on, elsewhere (Fence 5).", loci: ["haztech-024"] },
      { text: "**Container leaks are their own function, taught at JPR-statement grain.** Controlling container leaks stands at §11.4.3.2, and the bank keys it **at JPR-statement grain — the JPR and its place among the control functions**. The module holds exactly that grain and prints the holding: no verified statement distinct from the JPR's own statement is authored here, because none is held.", loci: ["haztech-025"] },
      { text: "**Overpacking is containment chosen as strategy.** Overpacking — of nonbulk and of radioactive materials containers — stands at **§11.4.3.3**: the function selected when the container cannot be made to hold and the product must be given a container that does.", loci: ["haztech-026"] },
      { text: "**Transfer is the fourth function, named at frame grain.** Liquid product transfer stands at §11.4.3.4, completing the set. The bank keys the function's place in the set and nothing deeper (the Tranche 4 record's unearned-slot discipline), and the module keys it the same way — the set complete, each member at its held grain, the grains printed rather than smoothed.", loci: ["haztech-027"] },
    ],
    check: ["haztech-023", "haztech-024", "haztech-025", "haztech-026", "haztech-027"],
    next: 8,
  },
  {
    id: "haztech-t8",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 8,
    title: "Decontamination Operations",
    trackLine: "HazMat Technician Academy",
    sourcePin: "e492db55",
    sourceBytes: 3971,
    fences: [
      "NH-TW-1 — **no decontamination procedure, corridor setup, solution, or sequence is authored**; decon *operations* as performed technique stand NOT HELD behind GATE T-2, and this module teaches the operation's structure and decisions, never its steps",
      "NH-4 (no figure — no dilution, time, distance, or count prints or keys anything)",
      "Fence 1 (decon serves the plan and the entry; it is positioned by the plan, §11.3.3's selection, not improvised at the corridor)",
      "Fence 5 (completion is a training record, never a credential)",
    ],
    points: [
      { text: "**Selection and implementation, one more time — because decon is where the chapter tests the split.** Decontamination **method selection** is a Response Planning JPR at **§11.3.3**, separate from decontamination's implementation (haztech-017, taught in Module T-5): the method is chosen in planning, on the interpreted picture; the operation is performed in implementation. This module is the implementation half.", loci: ["haztech-017"] },
      { text: "**Implementation splits in two.** Decontamination at **§11.4.5** divides into **Mass Decontamination (§11.4.5.1)** and **Technical Decontamination (§11.4.5.2)** — two operations with different subjects, and the module's work is keeping them distinct: mass decon addresses the exposed many; technical decon addresses the entry team itself.", loci: ["haztech-029"] },
      { text: "**Technical decontamination's subject, at the bank's grain:** it is performed on **entry personnel and equipment** — the team and its gear, coming out. The module teaches that subject and that boundary: technical decon exists so the entry's contamination leaves with neither the personnel nor the equipment, and its performance — the corridor, the sequence, the solutions — is trained hands-on under supervision (Fence 5) and stands NOT HELD here (NH-TW-1).", loci: ["haztech-030"] },
    ],
    check: ["haztech-029", "haztech-030"],
    next: 9,
  },
  {
    id: "haztech-t9",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 9,
    title: "Technical References and Product Identification",
    trackLine: "HazMat Technician Academy",
    sourcePin: "848e4a9a",
    sourceBytes: 5703,
    fences: [
      "the Academies filing's T-9 wall, carried whole — **the ERG limb stands on the Technician row; ERG *instruction* at this rung still waits on the rung's held grain**: no ERG lookup is taught as an act here, no guide number or page is keyed, and no product is identified — a lookup taught as an act is the Desk's standing discipline, and the act's own text is not held at citable grain (the C-12 pin sitting and GATE T-2 are its named gates)",
      "NH-4 (no figure of any kind prints or keys anything)",
      "Fence 5 (completion is a training record, never a credential)",
    ],
    points: [
      { text: "**Identification is interpretation, performed on references.** The technician's product identification is not a lookup trick — it is §11.2.1's JPR (collecting and interpreting hazard and response information, the Analyze family's first) worked through the reference shelf: reference-information types, **their uses, and their limits** (haztech-006, examined in T-2's check). A reference used past its limit is worse than no reference, and the limit is part of the reference.", loci: ["haztech-006"] },
      { text: "**The chapter presupposes its bases rather than restating them.** §§11.1.2–11.1.3 presuppose the Awareness (§§5.1–5.4) and Operations (§§7.2–7.6) bases **by cross-reference rather than restating them** (haztech-003's explanation, examined in T-1's check) — the standard itself models the reference discipline this module teaches: know where the substance lives, cite it, do not counterfeit it by paraphrase. The Desk's own rule — a value consumed only with provenance on its face — is the same discipline at authoring grain.", loci: ["haztech-003"] },
      { text: "**The front matter names what the AHJ adds.** §11.1.5 carries the AHJ's mission-specific additions to the level — for identification work, the local layer: the references and requirements the jurisdiction adds to the chapter's shelf, which the technician consults as part of the shelf, not instead of it.", loci: ["haztech-004"] },
      { text: "**The skills are read off the incident.** §11.2.1's requisite skills include collecting and interpreting hazard and response information, identifying signs of exposure, and determining a radiation rate from container labels (haztech-007's explanation, examined in T-2's check) — the incident's own markings and labels are the first reference, read before any book is opened. (No label value, rate, or figure is printed here.)", loci: ["haztech-007"] },
      { text: "**What this module deliberately does not do** is printed as content, not apology: it teaches no ERG act, keys no guide, and identifies no product — because the acts' texts stand behind their named gates, and an identification performed on unheld grain would be a counterfeit the Desk does not ship.", loci: [] },
    ],
    check: [],
    checkNote: "**none** — by the accounting at the head. The module's completion records on its lesson alone; its substance is examined where its items are drawn.",
    next: 10,
  },
  {
    id: "haztech-t10",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 10,
    title: "Technician Team Organization and Incident Command",
    trackLine: "HazMat Technician Academy",
    sourcePin: "368e419a",
    sourceBytes: 5091,
    fences: [
      "Fence 1, as this module's thesis — **the Technician performs assigned roles inside the ICS; there is no freelance Technician work at this level**",
      "NH-TW-1 (no tactical procedure sequenced)",
      "NH-4 (no figure prints or keys anything — no span, ratio, or count is taught as org doctrine beyond the chapter's own section structure)",
      "Fence 5 (completion is a training record, never a credential)",
    ],
    points: [
      { text: "**Implementation opens with roles, not actions.** §11.4's first section is **§11.4.1 — Performing Assigned Roles in ICS** (haztech-020; its explanation carries the family's map: §11.4.3 carries the control functions · §11.3.4 develops the plan the roles serve · §11.5.1 evaluates). Before PPE is used, before control is performed, the chapter seats the technician inside an assigned role — organization is the implementation family's first competency because every later section presupposes it.", loci: ["haztech-020"] },
      { text: "**The family as an organization chart.** The learner walks the family whole, each section with its performing module: **§11.4.1 roles** (this module) · **§11.4.2 PPE use** (T-4) · **§11.4.3 control functions** (T-6, with T-7 consolidated) · **§11.4.4 rescue** (below) · **§11.4.5 decontamination** (T-8). The map is the teaching: a technician who can place every implementation act in its section and its role understands how a technician team is organized — specialists perform sections, the ICS assigns them, the plan (§11.3.4, Module T-5) directs them.", loci: [] },
      { text: "**Rescue stands inside the organization, planned before it is needed.** §11.4.4 carries the rescue pair — **rescuing an incapacitated entry team member (§11.4.4.1)** and its sibling — seated between control and decontamination in the family's order: the team's organization includes its own recovery, assigned as a role like any other, not improvised when a member goes down. The module teaches the pair's place and purpose; rescue technique is hands-on, supervised territory (Fence 5) and stands NOT HELD (NH-TW-1).", loci: ["haztech-028"] },
    ],
    check: ["haztech-020", "haztech-028"],
    next: 11,
  },
  {
    id: "haztech-t11",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 11,
    title: "Advanced Incident Scenarios",
    trackLine: "HazMat Technician Academy",
    sourcePin: "ffed1071",
    sourceBytes: 14184,
    fences: [
      "**NH-TW-1 (no technique step-sequence is authored anywhere in this module — no valve, patch, plug, transfer, or sampling performance is sequenced; the performed forms author only when GATE T-2's read lands)**",
      "**NH-4 (no figure keys anything — no ERG value, distance, threshold, or exposure figure prints in either chain)**",
      "**NH-TW-3 (no specialty station is performed or named at performance grain)**",
      "**Fence 1 (every act inside the scenes is performed in an assigned ICS role — the scenes open on assignment, not improvisation)**",
      "**Fence 5 (the hands-on performance the scenes point to is supervised, employer-verified territory; completion of this module is a training record, never a credential)**",
    ],
    points: [
      { text: "**The chapter is one organization, and the scenarios are where its families meet.** The ten modules before this one taught the chapter family by family — Analyze (§11.2) · Planning (§11.3) · Implementation (§11.4) · Evaluating and Reporting Progress (§11.5) · Terminating the Incident (§11.6) — each family's items examined in its home module's check. A performed incident does not respect the families' order: the entry team's report (§11.5.1) changes the plan (§11.3) while the control functions (§11.4.3) are still being chosen. This module teaches the meeting points: which family's decision gates which, and where the learner's already-examined propositions combine into a single working incident.", loci: [] },
      { text: "**The shared incident of record is the Academy's spine.** The Academies filing's shared incident — a tanker at an industrial loading dock · a liquid leaking near a storm drain · workers nearby · the product initially unknown — is the ground both chains below are performed on, and the ground the Awareness and Operations Academies' own scenario work stands on at their levels' grains. The Technician's part of that incident is not a new incident: it is the same dock, the same drain, the same unknown product, worked at the level where the release is stopped by assigned specialists inside the ICS. Level discipline holds at the meeting point: nothing in this module performs an Awareness or Operations act as though it were the Technician's, and nothing seats the Technician outside an assigned role.", loci: [] },
      { text: "**A scenario at this level is a decision spine, not a procedure.** Each chain below is cited at the grain its own sustained concepts file it: a sequence of decision beats, every beat keyed to a banked item whose key the beat performs — *which* function, *in what order of decision*, *under what authority*. The learner who has passed the home modules' checks already holds every proposition the beats perform; the scenario's teaching is the order and the authority, and its assessment is the home checks', not a new one.", loci: [] },
    ],
    chains: [
      {
        title: "Chain 1 — the leak-control entry",
        beats: [
          { text: "Take the assignment inside the ICS.", loci: ["haztech-020"] },
          { text: "Enter in the PPE the plan selected.", loci: ["haztech-021", "haztech-015"] },
          { text: "Name the control set before touching the container.", loci: ["haztech-023"] },
          { text: "The defining move: product control.", loci: ["haztech-024"] },
          { text: "The branch: the leak is at the container.", loci: ["haztech-025"] },
          { text: "The branch: the container cannot be made to hold — overpacking.", loci: ["haztech-026"] },
          { text: "The branch: the product must move — liquid product transfer, named at frame grain.", loci: ["haztech-027"] },
          { text: "Rescue and decontamination stand inside implementation, not after it — one item from each of two families, positioned where the chapter positions them.", loci: ["haztech-028", "haztech-029"] },
          { text: "Report progress out of the hot zone.", loci: ["haztech-031"] },
          { text: "Terminate the entry's part — the decision record completes.", loci: ["haztech-033"] },
        ],
      },
      {
        title: "Chain 2 — the sampling / identification chain",
        beats: [
          { text: "Collect and interpret before acting — reference-information types, their uses, and their limits.", loci: ["haztech-006"] },
          { text: "Work the references as skills, not lookups — determining a radiation rate from container labels, read off the incident.", loci: ["haztech-007"] },
          { text: "Synthesize the handoff — the interpreted picture the plan consumes.", loci: ["haztech-008"] },
          { text: "Detect, monitor, sample — the dedicated JPR at its place and scope; the sampling *performance* is technique and stands NOT HELD.", loci: ["haztech-009"] },
          { text: "The interpretation closes the chain — monitoring and sampling returns re-enter §11.2.1's interpretation, and the loop's identification decision exits to the plan it feeds.", loci: ["haztech-010", "haztech-013"] },
        ],
      },
    ],
    check: [],
    checkNote: "**none** — by the accounting at the head. The module's completion records on its lesson alone; its substance is examined where its items are drawn.",
    next: 12,
  },
  {
    id: "haztech-t12",
    academy: "hazmat-technician",
    deskHref: "/cert/hazmat-technician",
    number: 12,
    title: "Practical Competency Evaluations (Academy grain)",
    trackLine: "HazMat Technician Academy",
    sourcePin: "0559f72c",
    sourceBytes: 6023,
    fences: [
      "Fence 5, doubled — **practical competency at this level is supervised, hands-on, employer-verified territory; no online evaluation in this program can stand in for it, and none is drawn.** This module's title carries its grain in its name — *at Academy grain*: what the Academy evaluates is the learner's command of the chapter's evaluation-and-termination *structure*; the competency evaluation itself belongs to the employer and the AHJ, and the module says so to the learner as content, not as fine print.",
      "NH-4 (no figure prints or keys anything)",
      "Fence 1 (termination is an ICS act, performed in role)",
    ],
    points: [
      { text: "**Evaluation is one JPR, and it judges effectiveness, not motion.** The Evaluating and Reporting Progress family (§11.5) carries **one JPR section — §11.5.1 alone** — and its progress evaluation reaches beyond task completion to **the effectiveness of the actions taken**: the incident is evaluated on whether the plan's actions worked, reported out of the hot zone as the state changes (the A2-23 leak-control scene's closing beats walk this same ground). A team that reports tasks done has not yet evaluated anything.", loci: ["haztech-031", "haztech-032"] },
      { text: "**Termination is the chapter's last JPR, and debriefing is its substance.** §11.6 closes with a single termination JPR at **§11.6.1**, whose requisite knowledge holds **debriefing and critique — their purpose and process** and whose requisite skills include **communicating observations at debriefings and completing the incident's records**. The chapter ends not when the leak stops but when the record is complete and the critique is delivered.", loci: ["haztech-035", "haztech-033", "haztech-034"] },
      { text: "**The Academy's own evaluation, honestly bounded.** The learner's completion of this Academy is a training record against the modules' checks — each drawn from the verified bank, each key reproducing at PLI — and it certifies nothing (Fence 5): NFPA 470 is a professional qualification standard, not a guarantee of state certification; the hands-on competency evaluation that this module's title names in Eric's table is performed by employers and AHJs on real equipment, and the Academy's part is to send the learner to that evaluation knowing the structure it will judge.", loci: [] },
    ],
    check: ["haztech-031", "haztech-032", "haztech-033", "haztech-034", "haztech-035"],
    next: null,
  },
];
