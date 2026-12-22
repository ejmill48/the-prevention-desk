// Shared domain types. Shapes mirror supabase/migrations/0001_init.sql —
// the database is the production source of truth; these are its TypeScript face.

import type { InspectionHotspotVerdict } from "./inspection";
import type { ExamId } from "./exam-sets";

export type CertSlug = "fi1" | "fi2" | "cfi" | "ff1" | "ff2" | "emt";

/** A code-year exam edition a member can declare (Exam-Edition Tab,
 *  Oct 19, 2026). The declared edition is a study target, never a
 *  paywall difference: PLUS/member gating never reads it. */
export type ExamEdition = "2021" | "2024";

/** Declared editions keyed by cert slug — sparse by design: an absent
 *  cert means unset, and unset reads as the 2021 posture everywhere. */
export type ExamEditions = Partial<Record<CertSlug, ExamEdition>>;

/** The Intro units that carry a Stage 1 baseline (the five Intro
 *  units' UNIT_SLUGs of record). */
export type BaselineUnitSlug = "intro-1" | "intro-2" | "intro-3" | "intro-4" | "intro-5";

/** A member's Stage 1 baseline answers, keyed by unit slug — sparse
 *  by design: an absent unit means no baseline stands for it yet.
 *  Each value is the unit's answers in authored (question) order.
 *  The record follows the member (migration 0074); the fence for
 *  which units appear and how many answers each holds is
 *  lib/memberdata.ts BASELINE_UNIT_COUNTS. */
export type MemberBaselines = Partial<Record<BaselineUnitSlug, string[]>>;

/** The question banks' review-status vocabulary, as authored (census
 * Nov 10, 2026 — every distinct `reviewStatus` string in
 * data/questions/**, plus the code-assigned "pending" of the TEI
 * audit). The banks load through `as unknown as Question[]`
 * (lib/questions.ts), so this union describes the bank-carried
 * strings; consumers that gate on a status compare the raw string
 * (see lib/diagnostic.ts). The sentence-form members are batch
 * provenance stamps Division authored at banking time — they are
 * statuses in the data, not display copy, and ride verbatim. */
export type ReviewStatus =
  | "pending"
  | "verified"
  | "retired"
  | "eric-approved"
  | "authored — D/O-G1 Thin-Bank Growth Batch 1"
  | "authored — D/O-G2 Thin-Bank Growth Batch 2"
  | "authored — D/O-G3 Thin-Bank Growth Batch 3"
  | "authored — HazOps Bank Growth OPS-G1"
  | "authored — HazOps Bank Growth OPS-G2"
  | "authored — Tranche 3 FF-II Batch 1 (rotation)"
  | "authored — Tranche 3 FF-II Batch 2 (rotation)"
  | "authored — Tranche 3 FF-II Batch 2 (rotation) — REPLACEMENT for the held ff2-135 (PLI correction, Nov 5, 2026)"
  | "authored — Hose Lays candidate bank items (STAGED, 2026-11-10); not banked — BANKED Nov 10, 2026 by this instrument (Cycle 48 sign-off, Item 5)"
  | "authored — Hose Lays candidate bank items (STAGED, 2026-11-10); not banked — BANKED Nov 10, 2026 by this instrument (Cycle 48 sign-off, Item 5): authored at family grain under NV-HL-2 — the split lay's corpus seat at pinpoint grain remains PLI's read; conforms or re-keys on PLI's corpus read"
  | "banked — PLI-verified candidate (165 keys sustained)"
  | "draft — queue for Eric's accuracy pass"
  | "draft — released under delegation (Oct 28, 2026)";

/**
 * Question format (TEI engine, Oct 17, 2026):
 *  - "single" — one correct option, keyed by `answerIndex`. The original
 *    format; EVERY shipped item is this type.
 *  - "multi" — select-all-that-apply, keyed by `answerIndices` (the full
 *    correct set). Scored all-or-nothing: the student's set must equal the
 *    key set exactly.
 *  - "order" — arrange the options into sequence, keyed by `correctOrder`
 *    (option indices in correct sequence — a permutation of all options).
 *    Scored all-or-nothing: the sequence must match exactly.
 *  - "sort" — Drag-and-Drop (TEI spec, adopted Nov 26, 2026): assign every
 *    option to one category from `labels`, keyed by `labelKey` (parallel
 *    to `options`; the label index of each option's category).
 *  - "classify" — Option/Check Box (same spec): classify every row
 *    (option) against the `labels` columns, keyed by the same `labelKey`
 *    convention. Scored all-or-nothing: the assignment vector must equal
 *    `labelKey` position for position; partial placement is wrong.
 *
 * A bank record OMITS `type` for single-answer items (absence = "single"),
 * which keeps every pre-TEI bank file valid unchanged. For TEI items,
 * `answerIndex` carries the sentinel -1 (there is no single key) and the
 * real key lives ONLY in the type-specific field — see lib/tei.ts for the
 * validation + grading rules.
 */
export type QuestionType = "single" | "multi" | "order" | "sort" | "classify";

export interface Question {
  id: string;
  cert: CertSlug;
  domain: string;
  subsection: string | null;
  stem: string;
  options: string[];
  /** single: the correct option index. TEI types: sentinel -1 — the key
   *  is `answerIndices` / `correctOrder`, never this field. */
  answerIndex: number;
  explanation: string;
  citation: string | null;
  flagged: boolean;
  reviewStatus: ReviewStatus;
  source?: string;
  /** Explain Your Answer extension (Division's spec, PLI PASS
   * Nov 25, 2026; Build-Out Phase 2). Optional + additive only —
   * appended per item as authored, never required, and absence is
   * invisible on every face. Post-answer surfaces ONLY (§1.4).
   * whyWrong: parallel to options; null at answerIndex, a string
   * at every other position; whole-or-none per item. Records with
   * answerIndex < 0 (select-all) take NO extension. */
  whyWrong?: (string | null)[];
  /** The memory anchor for the keyed fact (≤ 25 words, one line). */
  memoryTip?: string;
  /** A related item's id, in the same bank (same objective,
   * different proposition). Rendered from the bank, never stored text. */
  relatedId?: string;
  /** Absent = "single". Present only on TEI items. */
  type?: QuestionType;
  /** multi only: every correct option index (the complete set). */
  answerIndices?: number[];
  /** order only: option indices in the correct sequence (a permutation). */
  correctOrder?: number[];
  /** sort/classify only: the category (sort) or column (classify) names,
   *  in display order. PRESENTATION data — it names the bins, never what
   *  belongs in them, so it may ride the public projection. */
  labels?: string[];
  /** sort/classify only: the key — parallel to `options`, the index into
   *  `labels` of each option's correct category/column. KEY data:
   *  server-side only, never on PublicQuestion. */
  labelKey?: number[];
}

/** A question with everything a solver could grade from stripped out.
 *  Paid-bank questions are ONLY ever sent to the client in this shape.
 *  `type` is presentation data (which control to render), never key data:
 *  the key fields (`answerIndex` / `answerIndices` / `correctOrder`) are
 *  NOT part of this shape and never cross. */
export interface PublicQuestion {
  id: string;
  cert: CertSlug;
  domain: string;
  subsection: string | null;
  stem: string;
  options: string[];
  type: QuestionType;
  /** sort/classify only: the category/column names (presentation data —
   *  the bins the member sorts into). `labelKey` is NEVER part of this
   *  shape. Absent on every other type, so those projections stay
   *  byte-identical. */
  labels?: string[];
}

export interface Profile {
  id: string;
  email: string;
  displayName: string;
  targetCerts: CertSlug[];
  /** Welcome-flow creation-signal marker (migration 0054): the
   *  instant the profile's one `Created Account` Klaviyo event was
   *  claimed (lib/creation-signal.server.ts). SERVER BOOKKEEPING
   *  ONLY — optional because rows written before the signal carry
   *  none, and the browser-facing profile load does not select it;
   *  the dev store round-trips it on its profile records so the
   *  dev face's claim can persist it. Never a member surface. */
  creationSignalAt?: string | null;
  /** Teen account model (migration 0062; spec §2): the age
   *  record — birth MONTH + YEAR, two integers, never a day.
   *  Present only on accounts the age screen routed as teen;
   *  null/absent on standard-route and pre-model accounts. The
   *  account's KIND is derived from these + the consent record
   *  (lib/teen-account.ts deriveAccountKind) — never stored as
   *  a flag anywhere. */
  birthMonth?: number | null;
  birthYear?: number | null;
  /** In-development desk interest captured at signup (e.g.
   *  "hazmat-awareness") — a demand signal for desks with no products
   *  yet, distinct from cert targets. Null when none was given. */
  interest?: string | null;
  /** The member's next exam date (YYYY-MM-DD) — the foundation for the
   *  profile countdown and the tutor's pacing context. Null until set. */
  examDate: string | null;
  /** Declared exam edition per cert (Exam-Edition Tab, Oct 19, 2026):
   *  which code year the member is studying for, e.g. { fi1: "2024" }.
   *  An absent cert = unset = the 2021 posture. Only certs with two
   *  verified live exam editions may appear (lib/memberdata.ts
   *  EDITIONS_BY_CERT is the fence — today FI-I alone). */
  examEditions: ExamEditions;
  /** Stage 1 baseline answers per Intro unit (Baseline Pair,
   *  migration 0074): the member's own before-picture answers,
   *  e.g. { "intro-1": ["…", "…", "…", "…"] }. An absent unit =
   *  no baseline stands for it. PRIVATE row data under ED-10
   *  separation, never read by any entitlement gate. */
  baselines: MemberBaselines;
  /** Professional record story + snapshots (Package 5 P2, migration
   *  0025): member-declared plain text on the member's own row —
   *  PRIVATE row data under ED-10 separation, never read by any
   *  entitlement gate. Optional: rows written before 0025 carry none. */
  storyStarted?: string | null;
  storyNow?: string | null;
  storyHeaded?: string | null;
  storyWhy?: string | null;
  serviceType?: string | null;
  serviceYearsBand?: string | null;
  /** The member's one structured goal (E3, migration 0025) — declared
   *  by the member, labeled as declared, never a Desk measurement. */
  goalType?: string | null;
  goalCert?: string | null;
  goalStatement?: string | null;
  goalDate?: string | null;
  goalState?: string | null;
  /** Story + goal ENTRIES (Eric's Entries ruling, Nov 7, 2026;
   *  migration 0067): the accumulating record behind the profile
   *  columns above — every substantive save appends a dated entry;
   *  the columns stay the CURRENT story/goal, the entries are the
   *  growth. Dev-store parity shape; production reads its tables
   *  through lib/career-record.server.ts. PRIVATE row data under
   *  ED-10 separation, exactly like the columns. */
  storyEntries?: StoryEntryRecord[];
  goalEntries?: GoalEntryRecord[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

export type EntitlementSource = "purchase" | "admin" | "promo";

export interface Entitlement {
  id: string;
  userId: string;
  productSlug: string;
  source: EntitlementSource;
  orderId: string | null;
  startsAt: string; // ISO
  expiresAt: string | null; // null = permanent (owned packets)
  /** The purchased code year for year-edition products (the
   *  Inspector Year-Pick rider, Nov 7, 2026): set at grant from
   *  the product slug (lib/editions.ts editionYearOfSlug) and
   *  mirrored by migration 0069's edition_year column, staged
   *  for the Launch Sitting. Absent/null = no edition — every
   *  non-inspector product, and rows granted before the wiring
   *  build; resolution then derives the year from the slug. */
  editionYear?: 2021 | 2024 | null;
}

/**
 * An ops grant record — the audit trail for a non-purchase grant (today:
 * the owner's full-access comp, lib/ownergrant.server.ts). A grant writes
 * ordinary entitlement rows (source "admin", orderId null) through the
 * same store path every grant uses, AND one of these records naming who
 * granted it, when, and exactly what it covered. It is deliberately NOT
 * an order: orders mirror the payment processor, and a comp must never
 * be countable as revenue by the sales ledger. `email`/`userId` are
 * nulled if the account is later deleted (the record survives
 * anonymized, the same rule orders follow).
 */
export interface GrantRecord {
  id: string;
  kind: "owner-comp" | "reviewer-comp";
  userId: string | null;
  email: string | null;
  grantedBy: string;
  grantedAt: string; // ISO
  /** Slugs this run actually granted (empty on an idempotent re-run). */
  slugsGranted: string[];
  /** Slugs skipped because an active entitlement already covered them. */
  slugsAlreadyActive: string[];
}

export type ProductKind = "packet" | "bundle" | "plus_term" | "crew" | "sprint" | "tool" | "diagnostic" | "field-mode" | "retake-reset" | "td_membership" | "gauge" | "module" | "intro-line" | "companion" | "bureau" | "drawn-run" | "membership" | "study-plan" | "certified-plan" | "plan-upgrade";

export interface Product {
  slug: string;
  name: string;
  kind: ProductKind;
  /** Whole dollars. */
  price: number;
  /** Undiscounted comparison price in whole dollars, when the item is a deal. */
  list?: number;
  /** Cert this product belongs to, for per-cert items. */
  cert?: CertSlug;
  /** Desk this product belongs to, for desk-keyed items that are
   *  not certs (the Driver/Operator pair, seated Nov 9, 2026 on
   *  the seating plan of record — D/O is a desk, never a
   *  CertSlug, and joins no CERT_ORDER). */
  desk?: string;
  /** Prerequisite, as STRUCTURE only: the door line a product's desk
   *  prints when one applies (e.g. a HazMat rung's required prior
   *  rung). Optional; no product data carries it today — no HazMat
   *  products exist in the catalog — and nothing is priced or sold
   *  by this field. */
  prerequisite?: string;
  /** Change 3 (Nov 3, 2026): optional multi-attach — additional cert
   *  track sections on /products where this product also renders, IN
   *  ADDITION to its cert section (if any) and its kind shelf. Existing
   *  placements are unchanged; the attachment renders with the existing
   *  product card and BuyButton (same link destination as its canonical
   *  placement). Gated products never render via attachment. */
  attachTo?: CertSlug[];
  /** PLUS terms only: length of the term in days. */
  termDays?: number;
  /** The purchased code year for year-edition products (the
   *  Inspector Year-Pick rider, Nov 7, 2026): the 2021 editions
   *  carry the standing inspector slugs, the 2024 editions
   *  carry the -2024 slugs (lib/editions.ts). Absent = not a
   *  year edition (every non-inspector product). */
  editionYear?: 2021 | 2024;
  /** Buy-decision delivery note, printed on the product card (e.g. the
   *  EMT voucher bundle's code-delivery explanation). */
  deliveryNote?: string;
  /** Buy-decision refund carve-out, printed on the product card under the
   *  standard refund line (e.g. the voucher portion's non-refundability). */
  refundNote?: string;
  /** Launch gate: the product exists in the catalog (the webhook can grant
   *  it, LS can carry its variant) but renders NOWHERE until its gate opens.
   *  "emt-line" = renders with the EMT desk when Assembly A ships.
   *  "shirt-bundle" = the material + shirt bundles (Ruling Sheet, Oct 21,
   *  2026; Option A adopted at the seat Oct 22, 2026): renders only when
   *  the EMT-1 garment gates open (§7 design approval + sample order +
   *  physical proof + the issued-and-redeemed-in-test mechanic proof).
   *  "bank-pending" = the product's question bank does not exist yet
   *  (Eric's ruling, Nov 22, 2026, on the CFPS Exam System): the row
   *  renders nowhere and returns to the faces only when its bank is
   *  real. */
  gated?: "emt-line" | "shirt-bundle" | "pilot-path" | "price-slot" | "bank-pending" | "fold" | "bundle-fold";
  blurb: string;
  includes: string[];
}

export interface OrderRecord {
  id: string; // processor order id
  userId: string | null;
  productSlug: string | null;
  amountCents: number;
  status: string;
  createdAt: string; // ISO
  /** Buyer email as the processor reported it. Recorded on UNMATCHED dev
   *  orders (userId null, no account at grant time) so the A3 claim-heal
   *  can attach the order when an account with that email appears.
   *  Matched orders don't need it (the account carries the email), and
   *  account-deletion anonymization never sets it — a deleted account's
   *  orders stay unclaimable. */
  userEmail?: string | null;
  /** Gift metadata (the narrow gift exception, Oct 24, 2026 —
   *  lib/gifts.ts): present on orders bought as gifts. The row's
   *  userId/userEmail always name the RECIPIENT (the account the
   *  access is born in / the email a pending gift waits under);
   *  the purchaser is recorded here, for the ledger and for
   *  reconciliation of held gift orders. Supabase rows carry the
   *  same facts in raw (gift / recipient_* / purchaser_*). */
  gift?: {
    recipientName: string;
    recipientEmail: string;
    purchaserEmail: string;
  } | null;
  /** Discount-register reconciliation detail (PLUS10 pool & binding
   *  register, Oct 26, 2026 — lib/discount-codes.server.ts): present
   *  only on orders the webhook's discount reconciliation touched.
   *  state "unknown_code": the order redeemed a code string the
   *  register never minted — the amount/fence path decided the grant,
   *  and this is the order's reconciliation record of the string
   *  (design §3.2.3). state "held_binding": the order redeemed a code
   *  bound to a different account (or a pooled, never-issued code)
   *  and was recorded held_discount_binding, granting nothing;
   *  boundEmail is the binding of record (null for a pooled code) —
   *  ops detail, mirrored in Supabase rows' raw (discount_code /
   *  discount_bound_email / discount_hold). */
  discount?: {
    code: string;
    boundEmail: string | null;
    /** "reconciled_grant" / "reconciled_refund": a held_binding
     *  order after the human closure act (audit S-4 cure, Oct 26,
     *  2026 — lib/store.server.ts closeDiscountBindingHold); the
     *  row's status carries the matching granted/refunded state. */
    state: "unknown_code" | "held_binding" | "reconciled_grant" | "reconciled_refund";
  } | null;
  /** BYOB provisioning (lib/byob.ts, Oct 27, 2026): the VALIDATED
   *  pick a Build Your Own Bundle order provisioned from — present
   *  on granted BYOB orders and on unmatched BYOB orders waiting for
   *  the A3 claim-heal (the heal re-validates and grants exactly
   *  these components). The order row is the provenance record: the
   *  component entitlement rows carry the picks themselves, each
   *  bound to this order's id. Supabase rows carry the same list in
   *  raw (byob_picks). Held BYOB orders record the raw claim in raw
   *  (byob_picks_raw) instead — an unvalidated string is never
   *  stored in this field's shape. */
  byob?: {
    picks: string[];
  } | null;
  /** Bureau hold detail (Nov 26, 2026 — Eric's ruling: seats
   *  issued by the Desk on purchase): present only on dev rows
   *  recorded under held_bureau_issuance. seats is the checkout
   *  quantity; amountVerified is the intake amount fence's
   *  verdict (paid subtotal against $119 × seats); state
   *  "held_issuance" is the row's standing until the Desk issues
   *  or a refund flips it. The dev-face twin of what the Supabase
   *  face carries in raw (bureau_hold / seats / amount_verified /
   *  issuance). */
  bureau?: {
    seats: number;
    amountVerified: boolean;
    state: "held_issuance";
  } | null;
  /** BYOB held-claim detail (Oct 27, 2026 — provisioning verify
   *  F-1 cure): present only on dev rows recorded under
   *  held_byob_pick. reason/detail are the ByobPickFailure class +
   *  its sentence (lib/byob.ts); picksRaw is the pick string
   *  EXACTLY as the checkout carried it (null when the order
   *  carried none) — the claim the human reconciliation works
   *  from. This is the dev-face twin of what the Supabase face
   *  carries in raw (byob_held / byob_picks_raw); the unvalidated
   *  claim never rides `byob` above, whose shape is validated
   *  picks only. */
  byobHeld?: {
    reason: string;
    detail: string;
    picksRaw: string | null;
  } | null;
  /** Founding reservation detail (R-01 deposit test, Oct 28, 2026 —
   *  lib/reservations.ts): present only on dev rows recorded under
   *  the reservation statuses. slug is the RESERVATION slug
   *  (reserve-<catalog slug>) — the deposit's own identity; the
   *  row's productSlug stays the RESERVED catalog slug (the
   *  orders.product_slug FK target, and the product the gate-off
   *  balance act converts against). depositCents is the amount the
   *  reservation arm verified; fullPriceCents is the founding price
   *  held for the buyer (spec §1.2 — proof-step increases never
   *  apply to a reservation honored at gate-off). Supabase rows
   *  carry the same facts in raw (reservation /
   *  reservation_slug / deposit_cents / full_price_cents). */
  reservation?: {
    slug: string;
    depositCents: number;
    fullPriceCents: number;
  } | null;
  /** Reservation order-ID claim stamp ((D), Nov 12, 2026 —
   *  lib/store.server.ts claimReservationByOrderId): present only
   *  on a reservation row a signed-in buyer attached to their
   *  account by proving the receipt triple (order id + amount
   *  paid + checkout email as typed). The attach changed ONLY the
   *  row's userId; this stamp is its audit. Supabase rows carry
   *  the same facts in raw (reservation_claimed_at /
   *  claimed_via). */
  reservationClaim?: {
    claimedAt: string; // ISO
    via: "order-id-claim";
  } | null;
}

export interface SessionUser {
  id: string;
  email: string;
}

export interface DomainScore {
  domain: string;
  total: number;
  correct: number;
  pct: number; // 0–100
}

/**
 * By-book split of a graded run (IBC module): the run's scored items
 * divided by source book — 2021 IBC vs IFC/other, lib/ibc.ts's bookOf
 * labels. Present only when the run actually carried IBC items; null
 * otherwise. One vocabulary across the grade result, the attempt
 * record, and the autopsy snapshot (lib/missdeck.ts).
 */
export interface BookSplit {
  ibc: { total: number; correct: number };
  other: { total: number; correct: number };
}

export interface GradeResult {
  cert: CertSlug;
  mode: GradeMode;
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  /**
   * Fork 2 Q1 (ruled Oct 25, 2026): the by-book split, computed at
   * grade time and recorded as an additive attempt field — never
   * reconstructed later from per-answer rows.
   */
  bookSplit: BookSplit | null;
  /** Sim mode only: raw % reported on the scaled readout whose pass line is 75. */
  scaledScore: number | null;
  passed: boolean | null; // sim mode only
  domains: DomainScore[];
  review: GradeReviewItem[];
  /**
   * Study Engine provenance (Nov 21, 2026; migration 0075): the pin of
   * the bank this run graded from — "<cert>/<mode>:<sha256-12>" over
   * the bank's item ids + keys, computed at grade time in
   * lib/grading.ts. Recorded on the attempt row (attempts.bank_version)
   * so later derivations can fence by bank version. Optional so
   * non-bank graders (inspection, pretests, packages) construct their
   * results exactly as before.
   */
  bankVersion?: string | null;
  /**
   * Inspection mode only (Walk the Inspection, Oct 27, 2026): the
   * scenario report's own readout — points against the maximum, the
   * found/cited/false-alarm counts, the verdict band, and the
   * per-hotspot verdicts the report renders. Additive: absent on
   * every bank mode, whose responses stay byte-identical. It rides
   * the GradeResult so the TDOC-2 grade mark stores the whole report:
   * a retry is answered with the recorded report verbatim, exactly
   * like a bank grade. The attempts table does not persist this
   * field (recordAttempt maps its known columns); the attempt's
   * domainScores carry the Desk Check feed.
   */
  inspection?: {
    scenarioId: string;
    points: number;
    maxPoints: number;
    findingsTotal: number;
    findingsFound: number;
    citationsCorrect: number;
    falseAlarms: number;
    bandKey: string;
    bandLabel: string;
    bandNote: string;
    verdicts: InspectionHotspotVerdict[];
  } | null;
  /**
   * EMT Exam System only (seat ruling, Oct 27, 2026): the run's
   * unscored field-test (pilot) items — presented mixed into the run
   * unidentified, graded APART from the score (lib/pilots.server.ts),
   * and rendered in the debrief as bonus intel under their own
   * heading, the one place a pilot item is ever identified. Additive
   * exactly like `inspection` above: ABSENT whenever the pilot pool
   * draw is empty (the pool ships unseeded — see the module), and on
   * every other cert and mode, so those responses stay byte-identical
   * to the pre-pilot contract. The attempts table does not persist
   * this field; pilot responses persist in their own store
   * (lib/pilot-stats.server.ts), keyed by the items' true pool ids —
   * the review rows here carry the run's presentation ids, like
   * every other review row carries the id the run presented.
   */
  pilot?: {
    presented: number;
    answered: number;
    correct: number;
    review: GradeReviewItem[];
  } | null;
}

export interface GradeReviewItem {
  questionId: string;
  /** single: the student's pick (null = unanswered). For TEI items this
   *  stays null — the student's answer lives in `selected` / `order`. */
  chosen: number | null;
  /** single: the correct option index. For TEI items: -1 (no single key);
   *  the key is in `correctIndices` / `correctOrder`. TEI fields below are
   *  present ONLY on TEI review items, so a single-answer grade response
   *  is byte-identical to the pre-TEI contract. */
  correctIndex: number;
  correct: boolean;
  explanation: string;
  citation: string | null;
  /** EYA only (Phase 2, Nov 25, 2026): the extension's three fields,
   *  present ONLY on single-answer review items whose bank record
   *  carries them — the same presence discipline as the TEI fields
   *  below, so an unextended item's grade response is byte-identical
   *  to the pre-EYA contract. `relatedStem` is the related item's
   *  stem text, resolved by the grader from its own bank (the client
   *  never holds the paid banks, so the id alone could not print). */
  whyWrong?: (string | null)[];
  memoryTip?: string;
  relatedStem?: string;
  /** TEI only: the item's format. */
  type?: QuestionType;
  /** multi only: the student's submitted set (original bank index space). */
  selected?: number[];
  /** multi only: the key set. */
  correctIndices?: number[];
  /** order only: the student's submitted sequence (original index space). */
  order?: number[];
  /** order only: the key sequence. */
  correctOrder?: number[];
  /** sort/classify only: the category/column names (presentation data,
   *  echoed so the review can name the bins). */
  labels?: string[];
  /** sort/classify only: the student's submitted assignment vector
   *  (parallel to options, original bank index space; -1 = unplaced). */
  assignment?: number[];
  /** sort/classify only: the key assignment vector (the record's
   *  `labelKey`, revealed only after grading, like every key). */
  correctAssignment?: number[];
}

export type GradeMode = "sample" | "system" | "sim" | "simtaste" | "cite" | "inspection";

/**
 * The two HazMat desks (Q-4 corpus load, Oct 29, 2026). HazMat is NOT a
 * CertSlug: the six-cert registry carries ruled surfaces a HazMat desk
 * does not have (pinned sample packs, products, desk roads, worked
 * samples), and extending the union would force content onto all of
 * them. The HazMat banks live in lib/questions.ts under these desk keys
 * — the same keys the desk routes, career record, and skill sheets use.
 */
export type HazmatDesk = "hazmat-awareness" | "hazmat-operations" | "hazmat-technician";

/**
 * The Technician member joined the union Nov 11, 2026 (the
 * completion build on the Door Completeness Audit + the seat's
 * ruling): its Tranche 1 bank stood banked with no loader, so the
 * desk key now resolves in lib/questions.ts like its siblings.
 * The union widening loads the machinery only — the desk's DOOR
 * is withheld (lib/launch-state.ts, LAUNCH_WITHHELD_CERT_DESKS)
 * until PLI verifies the stock as served and the held item
 * (haztech-050, outside the bank) resolves.
 */

/**
 * The Driver/Operator desk (Wave 1 bank load, Nov 1, 2026 — Expansion
 * Line 3's M-5 loader). Like HazMat, D/O is NOT a CertSlug: the
 * six-cert registry carries ruled surfaces this desk does not have yet
 * (pinned sample packs, products, desk roads). The bank lives in
 * lib/questions.ts under this desk key — the same key the desk route
 * uses. Products, sample pinning, and exam wiring are separate ruled
 * acts that follow on their own charges.
 */
export type DriverOperatorDesk = "driver-operator";

/**
 * The HazMat practice grade wire shape (POST /api/grade, mode "hazmat"
 * — the inspection branch's precedent: its own payload, its own access
 * rule, its own engine). Mirrors GradeResult's bank-mode fields; the
 * run is member-free content, graded apart from the attempts store,
 * whose records are CertSlug-typed.
 */
export interface HazmatGradeResult {
  desk: HazmatDesk;
  mode: "hazmat";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

/**
 * The Driver/Operator practice grade wire shape (POST /api/grade,
 * mode "driver-operator" — the HazMat branch's precedent, applied to
 * this desk by the D/O Served-Draw Cure, Nov 1, 2026: the written
 * bank had a proven loader and no served draw). Mirrors
 * HazmatGradeResult's fields; the run is member-free content (no D/O
 * product exists), graded apart from the attempts store, whose
 * records are CertSlug-typed.
 */
export interface DriverOperatorGradeResult {
  desk: DriverOperatorDesk;
  mode: "driver-operator";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

/**
 * The NIMS practice grade wire shape (POST /api/grade, mode
 * "nims" — the Driver/Operator branch's precedent: member-tier,
 * returned, never recorded in the CertSlug-typed attempts store).
 */
export interface NimsGradeResult {
  desk: "nims";
  mode: "nims";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

/**
 * The Systems Literacy practice grade wire shape (POST
 * /api/grade, mode "systems-literacy" — the NIMS branch's form).
 */
export interface SystemsLiteracyGradeResult {
  desk: "systems-literacy";
  mode: "systems-literacy";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

/**
 * The Departments practice grade wire shape (POST /api/grade,
 * mode "departments" — the NIMS branch's form).
 */
export interface JfaGradeResult {
  desk: "jfa";
  mode: "jfa";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

export interface CadetGradeResult {
  desk: "cadet";
  mode: "cadet";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

export interface DepartmentsGradeResult {
  desk: "departments";
  mode: "departments";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

/**
 * The Class C-1 pre-test grade wire shape (POST /api/grade,
 * mode "class-c1-pretest" — the HazMat branch's precedent: its
 * own payload, its own access rule, its own engine). The
 * pre-test is the Lesson Flow's Step 2 instrument (Template
 * §8, rule F-8): a formative baseline drawn from the ff1
 * bank's Area 2 + Area 13 shelves — a mirror, not a gate,
 * unscored for standing. It grades apart from the attempts
 * store, whose records are CertSlug-mode typed, and fences to
 * the submitted draw inside the C-1 population, so keys
 * return only for items the member actually attempted.
 */
export interface ClassC1PretestGradeResult {
  mode: "class-c1-pretest";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

/**
 * The FI-I egress check grade wire shape (POST /api/grade,
 * mode "fi1-egress-check" — the Class C-1 pre-test branch's
 * shape, on the FI-I desk lesson "Measuring the Means of
 * Egress," built Nov 14, 2026). The check is the lesson's
 * closing instrument (Division's FI-I lesson spec §3): a
 * formative draw of 10 from the fi1 bank's 17-item egress
 * cluster, graded on the server, returned and never recorded
 * in the CertSlug-typed attempts store. Grading fences to the
 * cluster, so keys return only for items the member actually
 * attempted.
 */
export interface Fi1EgressCheckGradeResult {
  mode: "fi1-egress-check";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

/**
 * A pre-test track (the Pre-Test Step build, Nov 11, 2026 — the
 * 4 AM Plan's cure for QA's Completeness Census headline: "The
 * pre-test step works NOWHERE"). Every banked track the estate
 * carries, in one key space: the six CertSlugs, the three HazMat
 * desks, the Driver/Operator desk, and Fire Officer I. A track's
 * presence here states only that a bank resolves for it — whether
 * its pre-test SERVES is lib/pretest.ts's track table (the doors
 * withheld by ruling — Fire Officer I, HazMat Technician — carry
 * their withheld state there, and their faces never render a live
 * step). CFPS stands outside this union deliberately: no CFPS
 * bank exists, so there is no track to key and no door state to
 * serve.
 */
export type PretestTrack = CertSlug | HazmatDesk | DriverOperatorDesk | "fo1";

/**
 * The cert-door pre-test grade wire shape (POST /api/grade,
 * mode "pretest" — the Class C-1 branch's precedent estate-wide:
 * its own payload, its own access rule, its own engine). A
 * formative baseline — a mirror, not a gate, unscored for
 * standing — returned, never recorded in the CertSlug-typed
 * attempts store. Grading fences to the track's drawn ten, so
 * keys return only for the items the member actually attempted,
 * only after the attempt.
 */
export interface PretestGradeResult {
  track: PretestTrack;
  mode: "pretest";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

/**
 * A Training Library package's practice grade (Package
 * Machinery — Form 1 build, Nov 11, 2026). Part 4 of a seated
 * package grades in its own mode for the pretest's reason: its
 * own payload (the package id), its own access rule (the
 * package face's member gate), its own engine (the grader
 * fences to the package's own fifteen). A package's practice
 * is formative lesson work — returned, never recorded in the
 * CertSlug-typed attempts store. `domains` carries the items'
 * bank families (the package type's `family` field), so the
 * section read names the bank's own families.
 */
export interface PackageGradeResult {
  packageId: string;
  mode: "package";
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  domains: DomainScore[];
  review: GradeReviewItem[];
}

/**
 * An Academy module check's graded result (Academy Seating
 * Machinery build, Nov 12, 2026 — the design of record §4.2,
 * room 4). The check graded against the named module's roster
 * fence, resolved server-side from the desk's bank: `total`
 * is the roster size (a check-less module never reaches the
 * grader), `band` is the band of record at pct grain
 * (lib/academy-types.ts's academyBandFor), and the review is
 * the bank's stock, returned only after the attempt (the
 * exam-sets rule). The grade route adds `recorded` when the
 * completion write lands — the grader itself never claims a
 * record.
 */
export interface AcademyGradeResult {
  moduleId: string;
  academy: string;
  mode: "academy";
  total: number;
  correct: number;
  pct: number;
  band: string;
  domains: DomainScore[];
  review: GradeReviewItem[];
}

/** One graded run, persisted server-side (public.attempts in production,
 *  the dev file store locally) so the profile can show real diagnostics —
 *  the Tool Roll history — instead of a browser-local flag. Mirrors the
 *  attempts table; domainScores is the GradeResult.domains array stored
 *  as jsonb. */
/** One dated Your Story entry (Entries ruling, Nov 7, 2026):
 *  the story as it stood at one save. Entries accumulate; the
 *  profile's story columns mirror the latest. */
export interface StoryEntryRecord {
  id: string;
  started: string;
  now: string;
  headed: string;
  why: string;
  serviceType: string | null;
  serviceYearsBand: string | null;
  createdAt: string; // ISO
}

/** One dated Your Goal entry (Entries ruling, Nov 7, 2026):
 *  a goal as declared at one save, with the member's own state
 *  for it. Goals accumulate rather than vanish on update; the
 *  profile's goal columns mirror the latest. */
export interface GoalEntryRecord {
  id: string;
  type: string | null;
  cert: string | null;
  statement: string;
  date: string | null;
  state: string | null;
  createdAt: string; // ISO
}

export interface AttemptRecord {
  id: string;
  userId: string;
  cert: CertSlug;
  mode: GradeMode;
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  scaledScore: number | null;
  domainScores: DomainScore[];
  /** Fork 2 Q1 (ruled Oct 25, 2026): recorded at grade time; absent on
   *  attempts graded before the field existed, until they age out. */
  bookSplit?: BookSplit | null;
  createdAt: string; // ISO — when the run was graded
  /** VDOC-1 (migration 0009): the run's measured practice time in
   *  seconds — the sum of the engine's per-question dwell, computed
   *  server-side at grade time. Null on runs graded before the
   *  measurement existed and on runs that carried no dwell; the
   *  profile's practice-time figure sums only non-null rows and
   *  never estimates. */
  durationSeconds: number | null;
  /** Bureau Console Stage 1 (migration 0042): the entitlement-source
   *  tag written ONCE at grade time by the tagging firewall
   *  (lib/bureau.ts resolveAttemptTag, S0-1 F-1). Absent/null on every
   *  run graded before tagging existed — pre-tagging history is
   *  aggregate-only in named reporting FOREVER, never retro-attributed. */
  entitlementSource?: AttemptEntitlementSource | null;
  seatId?: string | null;
  orgId?: string | null;
  orderRef?: string | null;
}

/**
 * Which world paid for a measured run (Bureau Console firewall,
 * Scope of Record §4.1): "seat" = a live org seat's grant covered it;
 * "personal" = the member's own entitlements (purchases, PLUS, comps)
 * covered it; "ambiguous" = both covered and no entry stamp decided —
 * cohort aggregates only, never a named-row source.
 */
export type AttemptEntitlementSource = "seat" | "personal" | "ambiguous";

/** The tag stamped on an attempt / diagnostic enrolment at creation. */
export interface AttemptTag {
  source: AttemptEntitlementSource;
  seatId: string | null;
  orgId: string | null;
  orderRef: string | null;
}

/** One member-entered career date (MDOC-8, migration 0009): a
 *  certification the member says they hold + its renewal date, or a
 *  training date they want on their calendar. Member-supplied data
 *  only — the Desk never verifies or asserts these dates, and no CE
 *  or completion claim ever attaches. Feeds the Training Calendar
 *  view (VDOC-5) and its in-product reminders. */
export interface MemberDateEntry {
  id: string;
  name: string;
  kind: "certification" | "training";
  /** YYYY-MM-DD. For a wallet entry this is the expiry / renewal date. */
  date: string;
  /** Cert Wallet fields (E6, migration 0025) — present only on
   *  certification entries the member logged through the wallet.
   *  All self-reported, like the date itself. */
  issuer?: string | null;
  credentialNumber?: string | null;
  /** YYYY-MM-DD the credential was issued, when the member gave it. */
  issuedDate?: string | null;
  /** Key into lib/career-record.ts KNOWN_CREDENTIALS, or "other". */
  credentialKey?: string | null;
}

/** One application-tracker row (E7(a), migration 0025): a private
 *  career log entry — department, position, the member's applied
 *  date, a status from the real process vocabulary, next step, and
 *  private notes. Member-declared throughout; never visible to any
 *  department, officer, Bridge, or entitlement gate (ED-10). */
export interface MemberApplicationEntry {
  id: string;
  department: string;
  position: string;
  /** YYYY-MM-DD, or null when the member hasn't applied (watching). */
  appliedDate: string | null;
  status: string;
  nextStep: string;
  notes: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

/** MemberApplicationEntry as stored in the dev file store. */
export interface MemberApplicationRecord extends MemberApplicationEntry {
  userId: string;
}

/** MemberDateEntry as stored in the dev file store (the dev face of
 *  public.member_dates): the entry plus its owner. */
export interface MemberDateRecord extends MemberDateEntry {
  userId: string;
}

/** One stored member file (E1 photo / E4 vault / E7(b) kinds;
 *  migration 0028): the metadata face of an object in the private
 *  member-files bucket. contentType and sizeBytes describe the
 *  STORED object (post re-encode for photos), never the raw upload.
 *  The bytes are never parsed in v1. */
export interface MemberFileEntry {
  id: string;
  kind: "photo" | "resume" | "cover-letter" | "certificate-copy" | "other";
  contentType: string;
  sizeBytes: number;
  originalName: string;
  createdAt: string; // ISO
}

/** MemberFileEntry as stored (the dev face of public.member_files):
 *  the entry plus its owner and its per-user storage path. */
export interface MemberFileRecord extends MemberFileEntry {
  userId: string;
  storagePath: string;
}

/** One interview recording (AI Oral Board, practice door; migration
 *  0031): the metadata face of an object in the private
 *  career-recordings bucket. contentType is the SNIFFED container,
 *  never the claimed one; durationSec is client-reported and stored
 *  labeled as reported (design §3.3). The transcript is the
 *  member-corrected final (or null when declined); coaching is the
 *  labeled AI block (lib/recordings.ts Coaching), or null — absent
 *  until criteria Eric has passed operate (D-OB-2). */
export interface RecordingEntry {
  id: string;
  context: string; // 'practice' in v1 ('game_run:<run id>' is Door 2's shape, unbuilt)
  runId: string | null;
  interviewId: string | null;
  questionId: string | null;
  questionPrompt: string | null;
  contentType: string;
  sizeBytes: number;
  durationSec: number | null;
  transcriptText: string | null;
  transcriptSource: "on_device" | "cloud_opt_in" | "none" | null;
  transcriptState: "corrected" | "declined" | "pending" | null;
  coaching: import("./recordings").Coaching | null;
  consentVersion: string;
  createdAt: string; // ISO
}

/** RecordingEntry as stored (the dev face of
 *  public.career_interview_recordings): the entry plus its owner
 *  and its per-user storage path. */
export interface RecordingRecord extends RecordingEntry {
  userId: string;
  storagePath: string;
}

/** The member's recording-consent stamp (migration 0031's consent
 *  store): which consent-text version the member stamped, and when.
 *  A stamp of a retired version keeps old recordings valid and
 *  gates NEW ones (design §3.3/§6.1). */
export interface RecordingConsentRecord {
  userId: string;
  consentVersion: string;
  consentedAt: string; // ISO
}

/** One own-data export REQUEST (Phase 2 Lane C; migration 0021's dev
 *  face). The Oct 20, 2026 boundary: own-data exit export is a
 *  by-request right — in-product, a member can only START the request;
 *  the data itself is fulfilled by hand through the HereToHelp path
 *  and never downloads from a product surface. A request record is
 *  therefore just who asked and when — it carries NO member data
 *  payload of any kind. */
export interface ExportRequestRecord {
  id: string;
  userId: string;
  email: string;
  requestedAt: string;
  status: "requested" | "fulfilled";
}

/** One IN-PROGRESS paid run (Exam System / Timed Run), persisted so it
 *  survives sessions and devices — RR-L15-02 (the webapp half of CP-1;
 *  F-GAME S2-3's run shape). The state carries ONLY the student's own
 *  work: the run seed (which reproduces the shuffled run exactly —
 *  lib/quizrun.ts), their answers in original bank index space (the
 *  same spaces QuizEngine records in), where they stopped, their
 *  per-question dwell (the Run Autopsy's pacing signal), and — for
 *  timed runs — the seconds left when saved, so the clock resumes
 *  where it stopped. No question text, no keys: the bank never leaves
 *  the server, and a resumed run re-derives its questions from the
 *  seed against the page's keyless PublicQuestion set. */
export interface ExamRunState {
  cert: CertSlug;
  mode: "system" | "sim";
  /** The four-way split (Eric's ruling, Nov 7, 2026): a system run's
   *  exam identity (alpha/bravo/charlie/delta). Absent on sim runs,
   *  on sample runs, and on system saves from before the split -
   *  readers treat an absent exam as the retired single run, never
   *  as any one exam. */
  exam?: ExamId;
  seed: number;
  answers: Record<string, number>;
  multiAnswers: Record<string, number[]>;
  orderAnswers: Record<string, number[]>;
  /** sort/classify placements (TEI parity build, Nov 28, 2026): the
   *  per-option label vectors, in bank index space. Optional — saves
   *  from before the label forms carry none and resume as unplaced. */
  labelAnswers?: Record<string, number[]>;
  /** Order-item engagement (F-GAME S3-7): an item counts as answered
   *  only once re-placed — persisted so a resumed run keeps the same
   *  honesty the live run had. */
  orderTouched: Record<string, boolean>;
  /** Study Engine confidence marks, carried with the run (the
   *  persistence cure, Nov 22, 2026): the member's OWN pressed marks
   *  (components/ConfidenceControl), saved at press time beside the
   *  answers so a resume — or any state re-application — restores
   *  them with the answers. Pressed marks only: nothing here is
   *  ever reconstructed or defaulted, and a mark the member never
   *  pressed never appears. Absent on saves from before the cure;
   *  readers treat an absent field as no marks, as unmarked. */
  confidence?: Record<string, ConfidenceMark>;
  /** The sim's drawn set, carried with the run (the resume re-draw
   *  cure, Nov 22, 2026): the drawn questions' ids, in draw order.
   *  The sim pages re-roll their draw on every request, so the saved
   *  shuffle seed alone rebuilt the run over a DIFFERENT draw and an
   *  answered question could fall out of its own run. With the ids
   *  saved, a resume rebuilds the run over the very set the member
   *  left (the page hands the engine the draw universe to select
   *  from). The ids — not the draw seed — because the draw's strata
   *  membership is not public data (IBC membership rides citations
   *  the public set never carries), so a seed re-draw client-side
   *  could not be exact; the id list is the draw itself. Absent on
   *  saves from before the cure, which resume as they always did. */
  drawIds?: string[];
  index: number;
  dwell: Record<string, number>;
  secondsLeft: number | null;
  /** Exam Sim HARD DEADLINE (Eric's ruling, Oct 18, 2026): the wall-clock
   *  moment the Sim's clock runs out, set at run start (startedAt + the
   *  time limit). Sim runs only — the clock keeps running while the
   *  candidate is away, and at the deadline the run submits with whatever
   *  is answered. Null/absent on system runs (untimed, save/resume as
   *  always) and on Sim saves from before the ruling — readers derive
   *  the deadline from startedAt + the limit for those (see
   *  lib/runstate.ts deadlineOf). */
  deadlineAt?: string | null;
  /** TDOC-2 divergence hold: the id of the engine instance (one per
   *  mount) that wrote this state. A live tab compares it against its
   *  own id before every save — a state written by a DIFFERENT writer
   *  since this tab based its work means the run was picked up in
   *  another tab or on another device, and this tab must stop rather
   *  than overwrite it wholesale. Null on saves from before the field
   *  existed. */
  writer?: string | null;
  startedAt: string; // ISO — when this run began
  updatedAt: string; // ISO — last save; newest wins across devices
}

/** ExamRunState as stored in the dev file store (the dev face of
 *  public.exam_run_state): the state plus its owner. */
export interface ExamRunStateRecord extends ExamRunState {
  userId: string;
}

/** One DURABLE grade mark (RC-1, Oct 18, 2026): the recorded result of
 *  one graded submission, keyed by the submission identity the engine
 *  mints per run (seed | startedAt) and reuses across retries. It
 *  lives in its OWN store (this dev face; public.grade_marks in
 *  production, migration 0010) so it OUTLIVES the run record: an
 *  anchored past-deadline grade consumes the run in the same request
 *  that writes the mark, and a retry of that submission must still
 *  find the mark and be answered with the recorded result — never a
 *  second attempt graded as-sent. Keyed per submission, not one mark
 *  per run-of-record: a stale identity replayed after a newer run
 *  graded still resolves to its own recorded result. */
export interface GradeMarkRecord {
  userId: string;
  submissionId: string;
  cert: CertSlug;
  mode: "system" | "sim" | "cite" | "inspection";
  result: GradeResult;
  createdAt: string; // ISO — when the grade was recorded
}

/** The accumulated field-test evidence for ONE pilot item (seat
 *  ruling, Oct 27, 2026, limb 4): every scored EMT run that presented
 *  the item adds one `presented`; an answered presentation adds one
 *  `answered`; a correct answer adds one `correct`. Difficulty reads
 *  off correct/answered; the per-response rows (PilotResponseRecord)
 *  carry the respondent's scored pct so discrimination can be
 *  derived at promotion time. Keyed by the item's TRUE pool id —
 *  never a presentation id. Production face: public.pilot_item_stats
 *  (migration 0050), accumulated by trigger from the response rows. */
export interface PilotItemStat {
  presented: number;
  answered: number;
  correct: number;
  updatedAt: string; // ISO — last response recorded
}

/** One member's response to one pilot item in one scored run (the
 *  dev face of public.pilot_responses, migration 0050). chosen is
 *  the option index in bank index space, null when the item was
 *  presented but left unanswered. scoredPct is the run's SCORED
 *  percentage (pilots excluded) — the discrimination covariate,
 *  recorded at grade time from the same result. */
export interface PilotResponseRecord {
  questionId: string; // the item's TRUE pool id
  userId: string;
  scoredPct: number;
  chosen: number | null;
  correct: boolean;
  createdAt: string; // ISO
}

/** One member-raised question flag (Learning Loop, migration 0007): the
 *  SME review queue's unit. Written by POST /api/questions/flag through
 *  lib/flags.server.ts; read back only by service-role tooling (the weekly
 *  Learning Loop digest) — never rendered to members. */
export interface QuestionFlagRecord {
  id: string;
  userId: string;
  questionId: string;
  note: string;
  createdAt: string; // ISO — when the flag was filed
}

/** The Study Engine confidence mark's three ruled states (Nov 21, 2026). */
export type ConfidenceMark = "guessing" | "somewhat" | "confident";

export interface AnswerInput {
  questionId: string;
  /** single: the chosen option index (original bank index space);
   *  null/absent = unanswered. */
  chosen?: number | null;
  /** multi: the chosen option indices (original bank index space). */
  selected?: number[];
  /** order: option indices in the student's chosen sequence (original
   *  bank index space). */
  order?: number[];
  /** sort/classify: the student's per-option label vector — parallel to
   *  the bank record's `options`, each entry a label index or -1 for
   *  unplaced (original bank index space). */
  assignment?: number[];
  /** Study Engine capture (Nov 21, 2026; migration 0075): the member's
   *  OPTIONAL 3-state confidence mark on this answer, set in the
   *  QuizEngine only. Absent = unmarked — never inferred. Persisted on
   *  the attempt_answers row by the write seam; never graded. */
  confidence?: ConfidenceMark;
  /** Study Engine capture (Nov 21, 2026; migration 0075): whether the
   *  member changed their selection before submitting this answer. */
  answerChanged?: boolean;
  /** Weakness Engine capture (Nov 26, 2026; migration 0079): the
   *  per-question response time — milliseconds from the question's
   *  first display to the member's first answer on it. The field
   *  R-8 deferred, shipped on Eric's §9-item-5 ruling; T-5 MISREAD
   *  derives on it. Absent = unmeasured — never inferred. */
  responseMs?: number | null;
}

/** The library-facing view of a buyer's EMT Voucher Bundle code
 *  (migration 0005; lib/vouchers.server.ts). `code` is present ONLY in the
 *  "revealed" state — pre-reveal responses never carry a code value, so
 *  nothing about the inventory can leak through the status read. */
export type VoucherStateView =
  | { state: "none" }
  | { state: "preparing" }
  | { state: "ready" }
  | { state: "revealed"; code: string; revealedAt: string };

/** A physical-component kind delivered as a pre-generated single-use
 *  Shopify discount code through the component-code system (migration
 *  0029; lib/component-codes.server.ts) — the voucher pattern generalized
 *  per the Material + Shirt Bundle ruling (Option A, seat, Oct 22, 2026).
 *  The code's fixed amount equals the garment's shelf anchor, so the
 *  buyer pays exactly the labeled size step + shipping at the store. */
export type ComponentKind = "emt-shirt-tee" | "emt-shirt-crew";

/** The library-facing view of one owned component code. `code` is present
 *  ONLY in the "revealed" / "redeemed" states, for its owner — pre-reveal
 *  responses never carry a code value (the voucher discipline, unchanged).
 *  The shirt leg's point of no return is REDEMPTION (the store order),
 *  not reveal: a revealed-but-unredeemed code is voided on refund and the
 *  full bundle refund still applies (Ruling Sheet §2). */
export type ComponentCodeStateView =
  | { state: "none"; component: ComponentKind }
  | { state: "preparing"; component: ComponentKind }
  | { state: "ready"; component: ComponentKind; amountCents: number; expiresAt: string | null }
  | {
      state: "revealed";
      component: ComponentKind;
      code: string;
      revealedAt: string;
      amountCents: number;
      expiresAt: string | null;
    }
  | {
      state: "redeemed";
      component: ComponentKind;
      code: string;
      revealedAt: string;
      redeemedAt: string;
      amountCents: number;
    };
