import type { CertSlug } from "./types";

/**
 * The one-sentence includes lines (Pricing Simplification Move 4,
 * adopted Oct 28, 2026: includes print on every price card — one
 * sentence per product, no price moves). Each sentence is a faithful
 * one-sentence compression of the product's catalog `includes` of
 * record in lib/products.ts — nothing is promised here that the
 * catalog's own includes do not carry. Two surfaces consume this one
 * source so they can never disagree: /pricing (the full restatement,
 * C-1 Form A) prints the line on every price card, and the checkout
 * control (components/BuyButton) restates it at the purchase moment.
 *
 * Coverage: every product that carries a price card on /pricing or a
 * purchase control anywhere — the packet shelf, the bundles, PLUS,
 * crew, Sprint, the tool, and the seven owner-ladder rungs (whose
 * lines print only inside their owner-gated cards, per Move 2).
 * The packages joined coverage with the bundle-first build (Nov 9,
 * 2026) and its price fill (Nov 10, 2026): the ICC package's card
 * and checkout restate its line like every bundle's; the HazMat
 * package's line stands ready for its card — its row renders
 * nowhere until the Technician packet seats, so nothing prints it
 * yet.
 * The Training Division membership joined coverage Oct 29, 2026
 * (B-4 conform — completing the /pricing restatement under C-1
 * Form A, on Money's recommendation): /pricing carries its price
 * card, so this map carries its line; it still has no purchase
 * control, so no checkout restates it, and its gated card on the
 * Training Division face still states its composition in prose.
 * Not covered, by construction: the diagnostic / field-mode grant
 * entries (non-orderable, no price, no checkout). The Retake Reset
 * joined coverage under Pricing Simplification Move 5 (Oct 28,
 * 2026): /pricing carries its card, and this map carries its line.
 */
// OF-001 conform (Nov 4, 2026): the unbacked "free updates for the
// life of the edition" promise came out; it returns only when an
// updates mechanism exists and serves.
const GUIDE_LINE =
  "Includes the domain-by-domain study guide, the flashcard deck for spaced reps, and a code-citation index for every topic.";
const SYSTEM_LINE =
  "Includes the full question bank with explanations and citations, timed practice at real exam pace, per-domain score breakdowns, the Tool Roll readiness verdict on every run, and unlimited retakes with reshuffled questions.";
// B6 CONFORM (PLI Claims Annex grade, Nov 11, 2026): the FI-I ·
// CFI · FF-I system exams are own-pace on their faces, so their
// lines state that form — a faithful compression of the catalog
// includes as conformed in lib/products.ts. FI-II keeps the
// timed line (its Timed Run honors it); FF-II · EMT keep the
// standing line, ungraded.
const SYSTEM_LINE_OWN_PACE =
  "Includes the full question bank with explanations and citations, own-pace practice — work through at your own pace, per-domain score breakdowns, the Tool Roll readiness verdict on every run, and unlimited retakes with reshuffled questions.";
// TIMING TRUTH CONFORM (Nov 11, 2026): QA's Completeness Census
// graded the FF-II · EMT system steps untimed as shown; the switch
// now covers them. The graded FI-I · CFI · FF-I lines above are
// byte-unchanged, and FI-II keeps the timed line — its Timed Run
// honors it.
const OWN_PACE_CERTS: CertSlug[] = ["fi1", "cfi", "ff1", "ff2", "emt"];
const UPGRADE_LINE =
  "Includes everything in the Exam System, unlocked automatically on your account.";
const PLUS_LINE =
  "Includes the PLUS games, the 50-question Timed Run for Fire Inspector II at real Exam 67 pace, the full FI-II Exam Bank flashcard deck, and the Tool Roll readiness verdict on every run.";

const GAUGE_LINE =
  "Includes a timed 50-question diagnostic drawn from the live bank, an automated score report mapped to the exam's domains, and the track's study map — weakest domains first.";
const CERTS: CertSlug[] = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];
const GAUGE_TRACKS: CertSlug[] = ["ff1", "ff2", "emt", "fi1", "fi2"];

export const INCLUDES_LINE: Record<string, string> = {
  // The generated packet shelf (lib/products.ts certProducts): the
  // Guide and System includes are uniform across the six desks, and
  // the rung line restates the rungs' own two includes.
  ...Object.fromEntries(
    CERTS.flatMap((cert) => [
      [`${cert}-guide`, GUIDE_LINE],
      [
        `${cert}-system`,
        OWN_PACE_CERTS.includes(cert) ? SYSTEM_LINE_OWN_PACE : SYSTEM_LINE,
      ],
      [`${cert}-system-upgrade`, UPGRADE_LINE],
    ]),
  ),
  "fi2-guide-upgrade":
    "Includes the full Inspector II Study Guide + Flashcards, unlocked automatically on your account.",
  // The Gauge (adopted Oct 29, 2026): the door's line prints on its
  // /pricing card and at its purchase control; the completion
  // rung's line is the rung line — it prints only inside its
  // owner-gated cards, per Move 2, like every ladder rung.
  ...Object.fromEntries(
    GAUGE_TRACKS.flatMap((cert) => [
      [`${cert}-gauge`, GAUGE_LINE],
      [`${cert}-gauge-upgrade`, UPGRADE_LINE],
    ]),
  ),
  // CONDENSE LAW, first application (CD's Bundles Shelf draft,
  // PLI fact-retention PASS, Nov 6, 2026): the bundle cards'
  // What's-inside lines, in the draft's own compressed form.
  "guides-bundle":
    "Includes Fire Inspector I Guide + Flashcards · Fire Inspector II Guide + Flashcards.",
  "systems-bundle":
    "Includes Fire Inspector I Exam System · Fire Inspector II Exam System.",
  // OF-002 conform (Nov 4, 2026): the unbacked "owner pricing on
  // future prevention titles" promise came out; it returns only
  // when that pricing mechanism exists and serves.
  "career-track":
    "Includes Fire Inspector I Guide + System · Fire Inspector II Guide + System.",
  "all-access":
    "Includes Study Guides + Exam Systems for Firefighter I & II, NREMT EMT, Fire Inspector I & II, and NFPA CFI — yours today. The intro teaching line on every track is free inside.",
  // The intro line (Pathway Simplification Items 2–6; the fee
  // ruled Nov 4, 2026 — $29 per track, whole line): a faithful
  // compression of each row's catalog includes of record
  // (lib/products.ts) — the whole line for one fee, the B-1
  // conference (free inside All-Access + Training Division), and
  // Item 4's full credit toward the same track's packet. No
  // figure prints in this line: the fee stands on the card's own
  // price, and the completion figures compute in lib/intro-line
  // from the catalog, never as literals here.
  "intro-line-ff1":
    "Includes every intro class on the Firefighter I track as one teaching line — free inside All-Access and the Training Division membership, and bought outside them its fee credits in full toward the same track's Guide or System.",
  "intro-line-ff2":
    "Includes every intro class on the Firefighter II track as one teaching line — free inside All-Access and the Training Division membership, and bought outside them its fee credits in full toward the same track's Guide or System.",
  "intro-line-fi1":
    "Includes every intro class on the Fire Inspector I track as one teaching line — free inside All-Access and the Training Division membership, and bought outside them its fee credits in full toward the same track's Guide or System.",
  "intro-line-fi2":
    "Includes every intro class on the Fire Inspector II track as one teaching line — free inside All-Access and the Training Division membership, and bought outside them its fee credits in full toward the same track's Guide or System.",
  "intro-line-emt":
    "Includes every intro class on the NREMT EMT track as one teaching line — free inside All-Access and the Training Division membership, and bought outside them its fee credits in full toward the same track's Guide or System.",
  "intro-line-cfi":
    "Includes every intro class on the NFPA CFI track as one teaching line — free inside All-Access and the Training Division membership, and bought outside them its fee credits in full toward the same track's Guide or System.",
  "fi2-exam-room-kit":
    "Includes the Fire Inspector II Study Guide + Flashcards and Exam System, the exact-edition materials list, a Tab & Find plan for the books, a scheduling walkthrough, and an exam-day checklist.",
  "ff1-exam-room-kit":
    "Includes the Firefighter I Study Guide + Flashcards and Exam System, the exact-edition materials list, the find-your-testing-authority walkthrough, the JPR study map, and a written + skills-day checklist.",
  "ff1-package":
    "Includes the Firefighter I Study Guide + Flashcards, the full Exam System, and the Gauge — the track's Guide, System, and readiness run as one package.",
  "emt-package":
    "Includes the NREMT EMT Study Guide + Flashcards, the full Exam System, and the Gauge — the track's Guide, System, and readiness run as one package.",
  "icc-package":
    "Includes the Fire Inspector I and Fire Inspector II Study Guides + Flashcards and Exam Systems — both inspector desks' Guides and Systems as one package.",
  "hazmat-package":
    "Includes the HazMat Awareness and HazMat Operations packets — in build; the package opens when both packets exist.",
  "emt-voucher-bundle":
    "Includes the NREMT EMT Study Guide + Flashcards and Exam System, plus a genuine NREMT EMT exam voucher — the $104 NREMT exam fee, prepaid — delivered to your library and Day 0 email.",
  "emt-material-tee-bundle":
    "Includes the NREMT EMT Study Guide + Flashcards and Exam System, plus the EMT-1 EMT STUDENT tee as a single-use store code worth its full $29.99 shelf price — at the store checkout you pay only any size step and shipping.",
  "emt-material-crew-bundle":
    "Includes the NREMT EMT Study Guide + Flashcards and Exam System, plus the EMT-1 EMT STUDENT crewneck as a single-use store code worth its full $39.99 shelf price — at the store checkout you pay only any size step and shipping.",
  "emt-full-boat-bundle":
    "Includes the NREMT EMT Study Guide + Flashcards and Exam System, a genuine NREMT EMT exam voucher ($104), and the EMT-1 EMT STUDENT tee as a single-use store code worth its full $29.99 shelf price — at the store checkout you pay only any size step and shipping.",
  "gethired-run-pack":
    "Includes 4 Full Process loops of the Get Hired practice game — banked, never expiring — plus 1 Automated Deep Resume Review token.",
  "plus-3mo": PLUS_LINE,
  "plus-6mo": PLUS_LINE,
  "plus-1yr": PLUS_LINE,
  // B-4 conform (Oct 29, 2026): a faithful compression of the
  // membership's catalog includes of record (lib/products.ts) —
  // PLUS itself for the term, and the practice home's seven rooms.
  // The catalog's 15% seat term does not ride this line: on
  // /pricing the 15% prints once, in TD_MEMBER_SEAT_LINE's ruled
  // verbatim form, under the Crew packs cards (Move 7) — never in
  // a second, paraphrased print. The founding-rate renewal rides
  // the page's First-Due Pricing block, which binds every public
  // price on the page.
  "training-division-membership":
    "Includes PLUS itself for the whole membership term and the Training Division practice home — Find Training, Table Talk, Crew Training, Officer Development, Field Mode, Plan & Run, and Records.",
  "crew-5":
    "Includes 5 Exam System seats (any titles), with team-run seat assignment from your roster — one named person per seat.",
  "crew-10":
    "Includes 10 Exam System seats (any titles), with team-run seat assignment from your roster — one named person per seat.",
  // Move 6 (Oct 28, 2026): the seat clause left this line. The
  // seat's terms-complete print is SPRINT_SEAT_LINE
  // (lib/sprint-seat), which prints beside this line on the
  // Sprint's /pricing card and on the Career Track's faces — the
  // figure gets exactly one terms-complete statement per face
  // instead of a summary here and the terms elsewhere.
  sprint:
    "Includes an 8-week guided study plan with weekly timed checkpoints and a self-serve finisher review — fully self-serve, no 1:1 review.",
  "background-packet-builder":
    "Includes the section-by-section builder for the whole packet, completeness and consistency checks, the disclosure-beats-discovery method with worked examples, a document-gathering checklist, and your assembled packet worksheet.",
  // Reading Smoke (ruled Oct 31, 2026 — the training-module
  // family): a faithful compression of the module's catalog
  // includes of record (lib/products.ts) — the trainer whole, the
  // authored batches as they pass, outright ownership, and the
  // Training Division inclusion the ruling carries with the price.
  // SS-014 (Pin 5, Nov 4, 2026): the FF-I System-owner free
  // entitlement joins both module lines — the catalog includes
  // of record carry it ("open to PLUS members and Firefighter I
  // Exam System owners at no extra charge") and /store/ff1
  // states it twice, but this compression had dropped it, so a
  // /pricing reader saw $179 where an FF-I System owner pays
  // nothing. The words are /store/ff1's own ("open free to
  // Firefighter I Exam System owners").
  "reading-smoke":
    "Includes the full Reading Smoke trainer — generated buildings, the four reads, the structured size-up, and the coverage readout — yours outright, included in the Training Division membership, and open free to Firefighter I Exam System owners.",
  // Read the Door (ruled Oct 31, 2026 — the training-module
  // family's second member): a faithful compression of the
  // module's catalog includes of record (lib/products.ts) — the
  // trainer whole, outright ownership, the Training Division
  // inclusion, and the priced-in fence: the read and the call,
  // never the hands, never a certification.
  "read-the-door":
    "Includes the full Read the Door trainer — door assessment and tactical decision-making, the read and the call, never the hands and never a certification — yours outright, included in the Training Division membership, and open free to Firefighter I Exam System owners.",
  // Move 5 (Oct 28, 2026): a faithful compression of the Reset's
  // catalog includes of record (lib/products.ts) — the readout, the
  // diagnosis, the plan, the drills.
  "retake-reset":
    "Includes the readout of your entered result as distance from the standard and its retake clock, the diagnosis of where the marks went, a dated day-by-day retake plan, and targeted drills drawn from the packet through your Miss Deck.",
};

export function includesLineFor(slug: string): string | undefined {
  return INCLUDES_LINE[slug];
}

/**
 * THE PATHWAY ADDRESS LINES (Pathway Simplification, adopted whole
 * Nov 4, 2026 — Q-C): every product card carries its address on the
 * one map of record — One Ladder + the Professional Door — in the
 * form each product's facts require: "Step N of 4 on the [Cert]
 * ladder · inside All-Access · not in Training Division". The line
 * is a SECOND sentence from this same shared source, printed beside
 * the includes line wherever the includes line prints (Move 4's
 * mechanism), plus the figure-free door cards in the Digital Store
 * (the address carries no figure, so C-1 is untouched). Steps:
 * Check (free) = 1 · Learn (the Guide) = 2 · Master (the System) = 3
 * · Every Packet (All-Access) = 4. The CFI pair's address stated its
 * flip form while the fence stood (it joined All-Access at the
 * re-base, not inside before it); the flip landed with the §A-20
 * re-base (Nov 22, 2026) and the address now states the standing
 * form, inside All-Access, like every other cert (conform Nov 23,
 * 2026). The top step's address carries PLI's standing exclusion
 * line verbatim — wherever the step prints, the exclusion prints.
 */
const LADDER_NAME: Record<string, string> = {
  ff1: "Firefighter I",
  ff2: "Firefighter II",
  emt: "NREMT EMT",
  fi1: "Fire Inspector I",
  fi2: "Fire Inspector II",
  cfi: "NFPA CFI",
};

/** The Inspector bundles' ONE shared Terms line (Condense Law,
 *  CD's Bundles Shelf draft, PLI fact-retention PASS, Nov 6,
 *  2026): the three bundles' deciding terms, set once here and
 *  referenced by all three cards — never re-written prose per
 *  card. The retired form was the identical "named shortcut…"
 *  sentence on all three. */
export const INSPECTOR_BUNDLE_TERMS =
  "Yours outright · inside All-Access · not in Training Division";

export const ADDRESS_LINE: Record<string, string> = {
  ...Object.fromEntries(
    CERTS.flatMap((cert) => {
      const name = LADDER_NAME[cert];
      const inside =
        cert === "cfi"
          ? "inside All-Access"
          : "inside All-Access";
      return [
        [`${cert}-guide`, `Step 2 of 4 on the ${name} ladder · ${inside} · not in Training Division`],
        [`${cert}-system`, `Step 3 of 4 on the ${name} ladder · ${inside} · not in Training Division`],
        [`${cert}-system-upgrade`, `The owner rung of Step 3 on the ${name} ladder · ${inside} · not in Training Division`],
        // The intro line (Pathway Simplification, Nov 4, 2026):
        // Step 2's teaching half, in its own facts' form — free
        // inside All-Access (Shape B-1; the seam's conference
        // carries no CFI hold-out — the sale fence scopes to the
        // CFI packet SKUs only), inside the Training Division
        // membership (Item 5), and NOT in PLUS (Item 5's other
        // half, stated on the face).
        [`intro-line-${cert}`, `Step 2 of 4 on the ${name} ladder — the Learn step's teaching line · free inside All-Access · inside the Training Division membership · not in PLUS`],
      ];
    }),
  ),
  "fi2-guide-upgrade":
    "The owner rung of Step 2 on the Fire Inspector II ladder · inside All-Access · not in Training Division",
  ...Object.fromEntries(
    GAUGE_TRACKS.flatMap((cert) => [
      [`${cert}-gauge`, `A diagnostic door beside the ${LADDER_NAME[cert]} ladder · not a packet · not in All-Access`],
      [`${cert}-gauge-upgrade`, `The completion rung of the ${LADDER_NAME[cert]} Gauge · not a packet · not in All-Access`],
    ]),
  ),
  "guides-bundle": INSPECTOR_BUNDLE_TERMS,
  "systems-bundle": INSPECTOR_BUNDLE_TERMS,
  "career-track": INSPECTOR_BUNDLE_TERMS,
  "all-access":
    "Yours outright · not in Training Division · training modules are not packets and are not included — they live behind the Professional Door",
  "fi2-exam-room-kit":
    "One desk deep — the Fire Inspector II Guide and System plus the concierge layer · not in All-Access · not in Training Division",
  "ff1-exam-room-kit":
    "One desk deep — the Firefighter I Guide and System plus the concierge layer · not in All-Access · not in Training Division",
  "ff1-package":
    "The Firefighter I track as one package — its Guide and System are Steps 2 and 3 on the Firefighter I ladder, and inside All-Access; the Gauge rides in this package only · not in Training Division",
  "emt-package":
    "The EMT track as one package — its Guide and System are Steps 2 and 3 on the NREMT EMT ladder, and inside All-Access; the Gauge rides in this package only · not in Training Division",
  "icc-package": INSPECTOR_BUNDLE_TERMS,
  "hazmat-package":
    "The HazMat family as one package — Awareness and Operations · not in All-Access · not in Training Division",
  "emt-voucher-bundle":
    "The EMT Guide and System — Steps 2 and 3 on the NREMT EMT ladder, and inside All-Access — with the bundle's extras · not in Training Division",
  "emt-material-tee-bundle":
    "The EMT Guide and System — Steps 2 and 3 on the NREMT EMT ladder, and inside All-Access — with the bundle's extras · not in Training Division",
  "emt-material-crew-bundle":
    "The EMT Guide and System — Steps 2 and 3 on the NREMT EMT ladder, and inside All-Access — with the bundle's extras · not in Training Division",
  "emt-full-boat-bundle":
    "The EMT Guide and System — Steps 2 and 3 on the NREMT EMT ladder, and inside All-Access — with the bundle's extras · not in Training Division",
  "gethired-run-pack": "A career tool · not a packet · not on the ladder",
  "plus-3mo":
    "The rent form of Step 3 on every ladder · contained in the Training Division membership · not a packet, and not in All-Access",
  "plus-6mo":
    "The rent form of Step 3 on every ladder · contained in the Training Division membership · not a packet, and not in All-Access",
  "plus-1yr":
    "The rent form of Step 3 on every ladder · contained in the Training Division membership · not a packet, and not in All-Access",
  "training-division-membership":
    "The Professional Door — a separate shelf from the ladder · contains no exam packets; packets live on the ladder · the Exam Systems' rent form contained in it — term access, ending with the term",
  "crew-5": "Department seats — behind the Professional Door · not on the ladder",
  "crew-10": "Department seats — behind the Professional Door · not on the ladder",
  sprint: "A cohort seat beside the ladder · not a packet · not in All-Access",
  "background-packet-builder": "A career tool · not a packet · not on the ladder",
  "reading-smoke":
    "A training module — beside the ladder, and inside the Training Division membership · not a packet · not in All-Access",
  "read-the-door":
    "A training module — beside the ladder, and inside the Training Division membership · not a packet · not in All-Access",
  "retake-reset": "An owner service on the ladder's packets · not a packet · not in All-Access",
};

export function addressLineFor(slug: string): string | undefined {
  return ADDRESS_LINE[slug];
}

/**
 * THE RENT-VS-OWN LINE (Pathway Simplification, Nov 4, 2026 — PLI's
 * conformed form, verbatim): prints at the decision points where
 * the own/rent choice presents — the Exam System cards and the PLUS
 * term cards, on /pricing and at the checkout restatement. "Rent"
 * never prints without the term's end beside it. While the CFI fence
 * stood, the line stated it ("every desk except CFI, until its
 * re-base"); the fence discharged with the §A-20 re-base (Nov 22,
 * 2026) — isSystemMembershipFenced returns false and PLUS confers
 * CFI — and the exception came out of the line (conform Nov 23, 2026).
 */
export const RENT_LINE =
  "Own this System outright — or rent the Exam Systems through Training Division membership, which includes PLUS, for its term. When the term ends, the access ends.";
