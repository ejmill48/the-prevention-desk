// Shared domain types. Shapes mirror supabase/migrations/0001_init.sql —
// the database is the production source of truth; these are its TypeScript face.

export type CertSlug = "fi1" | "fi2" | "cfi" | "ff1" | "ff2" | "emt";

/** A code-year exam edition a member can declare (Exam-Edition Tab,
 *  Oct 19, 2026). The declared edition is a study target, never a
 *  paywall difference: PLUS/member gating never reads it. */
export type ExamEdition = "2021" | "2024";

/** Declared editions keyed by cert slug — sparse by design: an absent
 *  cert means unset, and unset reads as the 2021 posture everywhere. */
export type ExamEditions = Partial<Record<CertSlug, ExamEdition>>;

export type ReviewStatus = "pending" | "verified" | "retired";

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
 *
 * A bank record OMITS `type` for single-answer items (absence = "single"),
 * which keeps every pre-TEI bank file valid unchanged. For TEI items,
 * `answerIndex` carries the sentinel -1 (there is no single key) and the
 * real key lives ONLY in the type-specific field — see lib/tei.ts for the
 * validation + grading rules.
 */
export type QuestionType = "single" | "multi" | "order";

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
  /** Absent = "single". Present only on TEI items. */
  type?: QuestionType;
  /** multi only: every correct option index (the complete set). */
  answerIndices?: number[];
  /** order only: option indices in the correct sequence (a permutation). */
  correctOrder?: number[];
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
}

export interface Profile {
  id: string;
  email: string;
  displayName: string;
  targetCerts: CertSlug[];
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
  kind: "owner-comp";
  userId: string | null;
  email: string | null;
  grantedBy: string;
  grantedAt: string; // ISO
  /** Slugs this run actually granted (empty on an idempotent re-run). */
  slugsGranted: string[];
  /** Slugs skipped because an active entitlement already covered them. */
  slugsAlreadyActive: string[];
}

export type ProductKind = "packet" | "bundle" | "plus_term" | "crew" | "sprint" | "tool";

export interface Product {
  slug: string;
  name: string;
  kind: ProductKind;
  /** Whole dollars. */
  price: number;
  /** Undiscounted comparison price in whole dollars, when the item is a deal. */
  list?: number;
  /** PLUS-member price (10% off packets) in whole dollars, when applicable. */
  plusPrice?: number;
  /** Cert this product belongs to, for per-cert items. */
  cert?: CertSlug;
  /** PLUS terms only: length of the term in days. */
  termDays?: number;
  /** Buy-decision delivery note, printed on the product card (e.g. the
   *  EMT voucher bundle's code-delivery explanation). */
  deliveryNote?: string;
  /** Buy-decision refund carve-out, printed on the product card under the
   *  standard refund line (e.g. the voucher portion's non-refundability). */
  refundNote?: string;
  /** Launch gate: the product exists in the catalog (the webhook can grant
   *  it, LS can carry its variant) but renders NOWHERE until its gate opens.
   *  "emt-line" = renders with the EMT desk when Assembly A ships. */
  gated?: "emt-line";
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

export interface GradeResult {
  cert: CertSlug;
  mode: GradeMode;
  total: number;
  correct: number;
  pct: number; // 0–100 raw
  /** Sim mode only: raw % reported on the scaled readout whose pass line is 75. */
  scaledScore: number | null;
  passed: boolean | null; // sim mode only
  domains: DomainScore[];
  review: GradeReviewItem[];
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
}

export type GradeMode = "sample" | "system" | "sim";

/** One graded run, persisted server-side (public.attempts in production,
 *  the dev file store locally) so the profile can show real diagnostics —
 *  the Desk Check history — instead of a browser-local flag. Mirrors the
 *  attempts table; domainScores is the GradeResult.domains array stored
 *  as jsonb. */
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
  createdAt: string; // ISO — when the run was graded
  /** VDOC-1 (migration 0009): the run's measured practice time in
   *  seconds — the sum of the engine's per-question dwell, computed
   *  server-side at grade time. Null on runs graded before the
   *  measurement existed and on runs that carried no dwell; the
   *  profile's practice-time figure sums only non-null rows and
   *  never estimates. */
  durationSeconds: number | null;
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
  /** YYYY-MM-DD. */
  date: string;
}

/** MemberDateEntry as stored in the dev file store (the dev face of
 *  public.member_dates): the entry plus its owner. */
export interface MemberDateRecord extends MemberDateEntry {
  userId: string;
}

/** One IN-PROGRESS paid run (Exam System / Exam Sim), persisted so it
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
  seed: number;
  answers: Record<string, number>;
  multiAnswers: Record<string, number[]>;
  orderAnswers: Record<string, number[]>;
  /** Order-item engagement (F-GAME S3-7): an item counts as answered
   *  only once re-placed — persisted so a resumed run keeps the same
   *  honesty the live run had. */
  orderTouched: Record<string, boolean>;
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
  mode: "system" | "sim";
  result: GradeResult;
  createdAt: string; // ISO — when the grade was recorded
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
