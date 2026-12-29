/**
 * Canonical curriculum data layer — Website Construction increment 01
 * (Eric's Website Construction Directive, Dec 19, 2026).
 *
 * Data-driven, never hardcoded lesson content. Two sources of record,
 * copied byte-exact into data/canonical/ from their lanes of record:
 *
 *  - canonical-registry.json — the canonical navigation candidate v4
 *    (registry version correction-2026-12-19.4; file sha256 3f56235d…,
 *    matching the candidate's own MANIFEST.sha256): the 152 curriculum
 *    slots bound to Session 27 canonical IDs, the bodies bound to
 *    slots (hash-pinned in the registry itself), the exceptions, and
 *    the uncoded bodies register. Owner ruling applied in that
 *    registry: EMT-M2-L01 is the S27 SAMPLE & OPQRST lesson; its body
 *    was delivered via Gemini Batch 10 (expansion of the Session 15
 *    seed — NOT the recovered original; recovery still open), so the
 *    MISSING_BODY exception stands CLOSED_BY_DELIVERY and the slot is
 *    BODY_BOUND. The S28 Airway comprehensive lesson is UNCODED
 *    (bound to no lesson) and therefore appears NOWHERE in this
 *    navigation.
 *  - supplemental-bodies.json — website-lane bindings (Increment 03)
 *    for recovered bodies whose canonical code + topic both match a
 *    slot but which the candidate registry does not itself bind
 *    (DO-M3-L02, Gemini Batch 10B). The registry copy is never edited
 *    by this lane; supplemental bindings carry their own provenance
 *    and hash pins, and bodies considered-but-not-bound are recorded
 *    there with their reasons (HMO-M2-L01). Increment 05's custody
 *    sweep added two sibling records there: readingComponents
 *    (hash-pinned lesson texts served alongside an already-bound
 *    body — the S28 DO-M2-L01 comprehensive reading) and assets
 *    (hash-pinned graphics wired onto a bound lesson's page — the
 *    record's first candidate, the Batch 10B EMT-M2-L01 pocket-card
 *    SVG, is HELD for responsive rework per Slappy2 QA and stands
 *    in consideredNotBound, not wired), plus the sweep's full
 *    considered-not-bound record (Batch 10B FO1 bodies, the recovery
 *    academy guides, the MoEG pilot, and the held graphics).
 *    Increment 06 (Sprint Block 1) bound the Gemini Batches 11–19
 *    canonical lessons the same way: 58 bodies whose stated code +
 *    title + taught topic all match exactly one S27 slot, copied
 *    byte-exact from the ZIP custody with manifest-verified hashes
 *    (never from the Google-Doc mirror exports). The Batch 14
 *    FO1-M1-L02 body resolves that code's dual-body conflict (the
 *    Batch 10B body is mis-coded and stays in consideredNotBound);
 *    one Batch 19 body is recorded not-bound as a second body for
 *    an already registry-bound slot (HM_AWARENESS-M2-L02).
 *    Increment 07 (Sprint Block 2) added the engineLinks record
 *    (Session 20 package exercises linked from their bound lessons'
 *    pages — the package's own linkage, harness-verified 48/48
 *    contract-valid; DOM/click behavior NOT VERIFIED) and the first
 *    two asset wirings: the pocket-card responsive re-authoring
 *    (new website-lane artifact; the Batch 10B original stays held)
 *    and the Session 20 egress diagram on CFI-M2-L03.
 *    Increment 08 bound Batches 20–25 + CurricBatches 26–32 the
 *    same way (87 more bodies; manifests verified first-hand in
 *    this lane), wired the five remaining Session 20 graphics to
 *    their package-mapped slots and completed the engineLinks set
 *    (48/48), and recorded AdvExp01's three non-body components
 *    as considered-not-bound. Census: 151 of 152 slots BODY_BOUND;
 *    FO1-M2-L01 remains not-integrated (no gate-passing body in
 *    custody — the Batch 10B body under that code is off-topic).
 *    Increment 11 (Dec 21, 2026) bound FO1-M2-L01: the Inc03 R2
 *    Part 1 body, staged at incoming/increment-11-fo1-binding/ and
 *    ACCEPTED by the unified ingestion gate (content gate + Gate
 *    v3 via its host driver; provenance NOT ESTABLISHED — standing
 *    posture). Census: 152 of 152 slots BODY_BOUND in this isolated
 *    tree; SME approval remains 0/152 and every record remains
 *    DEV_ONLY_UNVERIFIED. The FO1 authority pin stays NOT RESOLVED
 *    (the bound body carries both pathways labeled, per ruling).
 *  - curriculum.json — the integration tree registry v2026-12-19.4:
 *    the academy structure and the 11 lessons wired in the isolated
 *    integration tree (1,817 bound items), joined here by lessonId.
 *
 * Every entry is DEV_ONLY_UNVERIFIED; SME review is PENDING — NOT
 * GRANTED throughout. Nothing in this layer upgrades a status.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import registryJson from "@/data/canonical/canonical-registry.json";
import curriculumJson from "@/data/canonical/curriculum.json";
import supplementalJson from "@/data/canonical/supplemental-bodies.json";
import quarantineJson from "@/data/canonical/quarantine.json";
import heldFromSeatingJson from "@/data/canonical/held-from-seating.json";
import checkCitationOverlayJson from "@/data/canonical/check-citation-overlay.json";
import { s11aCitationDisplay } from "./s11a-citation-registry";

export interface CanonicalLesson {
  lessonId: string;
  title: string;
  trackId: string;
  moduleId: string;
  authorityPin: string;
  smeStatus: string;
  access: string;
  integrationStatus: string;
  bodyStatus?: string;
}

export interface CanonicalBody {
  bodyFile: string;
  sha256: string;
  kind: "player" | "lesson-md";
  note: string;
}

export interface CanonicalException {
  lessonId?: string;
  id?: string;
  type: string;
  fenced?: boolean;
  state?: string;
  detail: string;
}

interface CanonicalRegistry {
  version: string;
  lessonCount: number;
  smeVerifiedCount: number;
  lessons: CanonicalLesson[];
  bodies: Record<string, CanonicalBody>;
  uncodedBodies: { title: string; boundToLessonId: string | null }[];
  exceptions: CanonicalException[];
  aliases: { alias: string; canonical: string; backing: string }[];
  legacyPilotsHeldSeparate: { lessonKey: string; countsToward152: boolean; detail: string }[];
  careerPassportBoundary: { key: string; serverVerified: boolean; credentialAward: boolean };
}

export interface WiredLesson {
  lessonId: string;
  title?: string;
  trackId: string;
  engine?: string;
  engines?: string[];
  access: string;
  [key: string]: unknown;
}

interface Curriculum {
  version: string;
  accessPolicy: string;
  academies: { trackId: string; label: string; family: string; access: string }[];
  lessons: WiredLesson[];
}

export const canonicalRegistry = registryJson as unknown as CanonicalRegistry;
export const curriculum = curriculumJson as unknown as Curriculum;

export const CANONICAL_REGISTRY_VERSION = canonicalRegistry.version;
/** Increment 37: census/SME counts of record, derived from the
 *  registry data — learner faces render these, never hardcoded
 *  literals, so a future SME pass or denominator ruling cannot
 *  leave stale copy behind. Client components receive them via
 *  props/payload (this module reads the filesystem). */
export const CANONICAL_LESSON_COUNT = canonicalRegistry.lessonCount;
export const SME_VERIFIED_COUNT = canonicalRegistry.smeVerifiedCount;
export const SME_COUNT_LABEL = `${SME_VERIFIED_COUNT}/${CANONICAL_LESSON_COUNT}`;
export const CURRICULUM_REGISTRY_VERSION = `v${curriculum.version}`;

/** Track labels: the six ruled-sequence academies read from the
 *  integration registry; the remaining tracks are labeled from the
 *  estate's own certbar naming (components/ChromeNav.tsx). Labels are
 *  structure, not lesson content. */
export const TRACK_LABELS: Record<string, string> = {
  ff1: "Firefighter I",
  emt: "NREMT EMT",
  hm_awareness: "HazMat Awareness",
  hm_operations: "HazMat Operations",
  hm_technician: "HazMat Technician",
  ff2: "Firefighter II",
  fi1: "ICC Fire Inspector I",
  fi2: "ICC Fire Inspector II",
  cfi: "NFPA Certified Fire Inspector",
  do: "Driver/Operator",
  fo1: "Fire Officer I",
};

/** The ruled track sequence (FF-I → EMT → HazMat A+O → FF-II → FI-I →
 *  FI-II → NFPA CFI). Tracks outside it stay in the index, flagged. */
export const RULED_SEQUENCE: readonly string[] = [
  "ff1",
  "emt",
  "hm_awareness",
  "hm_operations",
  "ff2",
  "fi1",
  "fi2",
  "cfi",
];

export type LessonState =
  | "BODY_BOUND" // a hash-pinned body is bound; opens in this development build only (DEV_ONLY, SME not reviewed)
  | "FAIL_CLOSED_MISSING_BODY" // ruled slot whose body is not in custody
  | "NOT_INTEGRATED"; // canonical slot; no body bound in this build yet

export type BindingSource = "candidate-registry" | "website-lane-supplemental";

export interface SlotView {
  lesson: CanonicalLesson;
  state: LessonState;
  body: CanonicalBody | null;
  bindingSource: BindingSource | null;
  exception: CanonicalException | null;
  wired: WiredLesson | null;
}

export interface SupplementalReading extends CanonicalBody {
  title: string;
}

export interface SupplementalAsset {
  assetFile: string;
  sha256: string;
  kind: "svg";
  title: string;
  caption: string;
  note: string;
}

export interface EngineLink {
  academy: string;
  academyLabel: string;
  engine: string;
  href: string;
  keyStatus: string;
  note: string;
}

interface SupplementalBodies {
  bodies: Record<string, CanonicalBody>;
  readingComponents?: Record<string, SupplementalReading[]>;
  assets?: Record<string, SupplementalAsset[]>;
  engineLinks?: Record<string, EngineLink>;
  consideredNotBound: { bodyCode: string; reason: string }[];
}

const supplemental = supplementalJson as unknown as SupplementalBodies;

/** Bodies bound by the website lane (Increment 03), outside the
 *  candidate registry — see data/canonical/supplemental-bodies.json. */
export const supplementalBodies = supplemental.bodies;
export const consideredNotBound = supplemental.consideredNotBound;

/** Hash-pinned reading components served alongside an already-bound
 *  lesson body (Increment 05 sweep). A reading component never binds
 *  a slot by itself: its lesson must already be BODY_BOUND. */
export function readingComponentsFor(lessonId: string): SupplementalReading[] {
  return supplemental.readingComponents?.[lessonId] ?? [];
}

/** Hash-pinned graphics wired onto a bound lesson's page
 *  (Increment 05 sweep). */
export function assetsFor(lessonId: string): SupplementalAsset[] {
  return supplemental.assets?.[lessonId] ?? [];
}

/** Session 20 engine entry point for a bound lesson (Increment 07):
 *  the package's own linkage (its academy pages' exercise sets +
 *  priority_48_fp_verification.csv) carries an exercise for this
 *  lesson; the link doors to the byte-exact academy page where the
 *  exercise runs. Practice only — the key stands
 *  PRACTICE_KEY_PENDING_SME_APPROVAL. A link never binds a slot:
 *  every recorded link's lesson is already BODY_BOUND (asserted in
 *  the route check). */
export function engineLinkFor(lessonId: string): EngineLink | null {
  return supplemental.engineLinks?.[lessonId] ?? null;
}

/** Read a supplemental asset's bytes (server only). */
export function readAssetText(asset: SupplementalAsset): string {
  const file = asset.assetFile.split("/").pop() as string;
  return readFileSync(join(process.cwd(), "data", "canonical", "assets", file), "utf8");
}

const wiredById = new Map<string, WiredLesson>(
  curriculum.lessons.map((l) => [l.lessonId, l]),
);
/* The integration tree keys the HazMat Awareness lesson by its package
 * alias (HMA-M2-L02); the canonical registry binds the body under the
 * canonical ID and records the alias. Join through the alias table. */
for (const a of canonicalRegistry.aliases) {
  const w = wiredById.get(a.alias);
  if (w && !wiredById.has(a.canonical)) wiredById.set(a.canonical, w);
}

const exceptionByLesson = new Map<string, CanonicalException>();
for (const e of canonicalRegistry.exceptions) {
  if (e.lessonId) exceptionByLesson.set(e.lessonId, e);
}

export function slotView(lesson: CanonicalLesson): SlotView {
  const registryBody = canonicalRegistry.bodies[lesson.lessonId] ?? null;
  const supplementalBody = registryBody
    ? null
    : (supplemental.bodies[lesson.lessonId] ?? null);
  const body = registryBody ?? supplementalBody;
  const bindingSource: BindingSource | null = registryBody
    ? "candidate-registry"
    : supplementalBody
      ? "website-lane-supplemental"
      : null;
  const exception = exceptionByLesson.get(lesson.lessonId) ?? null;
  const state: LessonState = body
    ? "BODY_BOUND"
    : exception?.state === "FAIL_CLOSED_MISSING_BODY"
      ? "FAIL_CLOSED_MISSING_BODY"
      : "NOT_INTEGRATED";
  return {
    lesson,
    state,
    body,
    bindingSource,
    exception,
    wired: wiredById.get(lesson.lessonId) ?? null,
  };
}

export function allSlots(): SlotView[] {
  return canonicalRegistry.lessons.map(slotView);
}

export function slotById(lessonId: string): SlotView | null {
  const lesson = canonicalRegistry.lessons.find((l) => l.lessonId === lessonId);
  return lesson ? slotView(lesson) : null;
}

export function slotsByTrack(): { trackId: string; label: string; inRuledSequence: boolean; slots: SlotView[] }[] {
  const order = [
    ...RULED_SEQUENCE,
    ...Object.keys(TRACK_LABELS).filter((t) => !RULED_SEQUENCE.includes(t)),
  ];
  return order
    .map((trackId) => ({
      trackId,
      label: TRACK_LABELS[trackId] ?? trackId,
      inRuledSequence: RULED_SEQUENCE.includes(trackId),
      slots: allSlots()
        .filter((s) => s.lesson.trackId === trackId)
        .sort((a, b) => a.lesson.lessonId.localeCompare(b.lesson.lessonId)),
    }))
    .filter((g) => g.slots.length > 0);
}

/** Wired lessons in the integration registry that are NOT canonical
 *  slots (engine lessons + the legacy MoEG pilot set). They are listed
 *  honestly as wired-in-the-integration-tree, not launched from this
 *  build — their players live in the integration tree. */
export function wiredOutsideIndex(): WiredLesson[] {
  const canonicalIds = new Set(canonicalRegistry.lessons.map((l) => l.lessonId));
  return curriculum.lessons.filter((l) => !canonicalIds.has(l.lessonId));
}

/* Increment 41: access posture renders in plain words (mechanical
 * de-underscore of the recorded value; unknown values verbatim,
 * registry data unchanged). */
export function accessLabel(access: string): string {
  return access === "DEV_ONLY_UNVERIFIED"
    ? "Development only — unverified"
    : access;
}

export function stateLabel(state: LessonState): string {
  switch (state) {
    case "BODY_BOUND":
      return "Body bound — development only, SME not reviewed";
    case "FAIL_CLOSED_MISSING_BODY":
      return "Fail closed — body not in custody";
    case "NOT_INTEGRATED":
      return "Not integrated — no body bound yet";
  }
}

/* ── Career Passport boundary (candidate registry of record) ───────
 * The Passport renders progress keyed by lessonId from the local
 * practice-state store ONLY. The boundary is the registry's own:
 * serverVerified: false, credentialAward: false — nothing the
 * Passport shows is a server fact or a credential. */
export const PASSPORT_BOUNDARY = canonicalRegistry.careerPassportBoundary;
export const PRACTICE_STATE_KEY = PASSPORT_BOUNDARY.key;

/** Read a bound markdown body from data/canonical/bodies (server only). */
export function readMarkdownBody(body: CanonicalBody): string {
  const file = body.bodyFile.split("/").pop() as string;
  return readFileSync(join(process.cwd(), "data", "canonical", "bodies", file), "utf8");
}

/* ── Bound practice items + companion seating (Increments 03/12/14) ──
 * The recovered banks bind at ACADEMY level (web/data/recovered-<track>
 * in the integration tree; copied byte-exact to data/canonical/
 * recovered/). A per-lesson item split does not exist in the binding:
 * the checks' lesson_id values are placeholders (ff1-les-01 ×5, and
 * likewise per academy), not canonical lesson codes, so no per-lesson
 * mapping is invented from them. Items are the sources' own, verbatim;
 * keys and rationales ride along. Practice only — unscored, not
 * server-verified.
 *
 * Increment 14 (seating, Eric's ORIGINAL CONTENT FIRST directive,
 * Dec 22, 2026): until now each lesson face served the same head
 * slice of its academy bank — 5 of 70+ questions, 3 of 10 checks,
 * 12 of 65 flashcards — and scenarios/exercises had no reader at
 * all, so most bound companions were unreachable from any face.
 * Seating now: flashcards serve the full bound deck; questions,
 * checks, and scenarios serve a deterministic rotating window per
 * lesson (window sized so the academy's faces together seat every
 * servable item at least once, labeled academy-level binding);
 * exercises carrying a real canonical lesson_code (FI-II's 18)
 * seat on their own lesson. The unkeyed CFI/FI-I code-navigation
 * exercises stay unseated: their target refs are UNVERIFIED and
 * seating them would present unverified citation targets as study
 * content. Quarantined items stay fenced in every reader. */
export interface PracticeItem {
  registryId: string;
  kind: "question" | "check";
  title: string | null;
  question: string;
  options: string[];
  correctIndex: number;
  rationale: string | null;
  citation: string | null;
  /* Increment 16 (original-pool layer): which bank lineage seated
   * the item, and the grain its binding is stated at. Recovered
   * items are "recovered"/"academy" exactly as before; "original"
   * items exist only behind Eric's bank-of-record ruling (see
   * readOriginalBank) and must render with their layer label. */
  layer: "recovered" | "original";
  attributionGrain: "academy" | "module" | "lesson";
}

/* ── Quarantine overlay (Increment 08) ─────────────────────────────
 * data/canonical/quarantine.json is this lane's fence record: content
 * confirmed defective (the ERG Table 1/Table 3 routing defect) is
 * marked there with its reason, and presentation obeys it — a
 * quarantined body is not rendered, and a quarantined bank item is
 * excluded from every practice sample. Nothing quarantined is edited:
 * bodies stay byte-exact at their held location (hash pin intact),
 * bank items stay byte-exact in their banks. Corrections arrive from
 * the production lane and are judged fresh. */
export interface QuarantinedBody {
  lessonId: string;
  artifact: string;
  sha256: string;
  heldAt: string;
  status: string;
  reason: string;
  remainsServable: string;
}

const QUARANTINE = quarantineJson as unknown as {
  lessonBodies: QuarantinedBody[];
  bankItems: { registryId: string; sourceId: string }[];
};

export function quarantineForBody(lessonId: string): QuarantinedBody | null {
  return QUARANTINE.lessonBodies.find((q) => q.lessonId === lessonId) ?? null;
}

const QUARANTINED_ITEM_IDS: ReadonlySet<string> = new Set(
  QUARANTINE.bankItems.flatMap((q) => [q.registryId, q.sourceId]),
);

export function isQuarantinedItem(registryId: string, sourceId?: string): boolean {
  return QUARANTINED_ITEM_IDS.has(registryId) || (sourceId !== undefined && QUARANTINED_ITEM_IDS.has(sourceId));
}

/* ── Held-from-seating fence (Increment 201) ──────────────────────
 * data/canonical/held-from-seating.json names recovered items held
 * out of every practice sample on citation debt alone: the supp-10
 * questions carry neither `citation` nor `citation_id` and
 * self-mark [UNVERIFIED] (citation-debt census R4, Dec 26 2026).
 * They seated through the recovered rotating window before the
 * packet named them; this fence is the recovered-layer shape of
 * the original layer's heldFromSeating manifest entries (ff2-099).
 * Distinct from the quarantine overlay above: nothing here is
 * confirmed defective and nothing is approved — bank bytes stay
 * exact, and release is a PLI-verified pin bound into the item's
 * citation field, after which the entry leaves the record. */
const HELD_FROM_SEATING = heldFromSeatingJson as unknown as {
  items: { registryId: string; sourceId: string }[];
};

const HELD_FROM_SEATING_IDS: ReadonlySet<string> = new Set(
  HELD_FROM_SEATING.items.flatMap((h) => [h.registryId, h.sourceId]),
);

export function isHeldFromSeating(registryId: string, sourceId?: string): boolean {
  return (
    HELD_FROM_SEATING_IDS.has(registryId) ||
    (sourceId !== undefined && HELD_FROM_SEATING_IDS.has(sourceId))
  );
}

/* Citation display (Increment 201): an item's own `citation` field
 * stands as written; an s11a item carrying only `citation_id`
 * resolves through the bound registry (Increment 200) and renders
 * its chapter-grain pin with the UNVERIFIED fence attached, instead
 * of rendering no citation at all. A dangling ID renders null —
 * never an invented pin. */
/* Check citation overlay (Increment 202): 15 orig checks carried
 * their pin only in rationale prose, so every face rendered them
 * uncited. The overlay binds each pin verbatim with its evidence
 * label attached; transcription, not verification — PLI is what
 * upgrades a label. Bank bytes stay exact (Inc200/201 shape). */
const CHECK_CITATION_OVERLAY = checkCitationOverlayJson as unknown as {
  items: { registryId: string; citation: string; evidenceLabel: string }[];
};

const CHECK_CITATION_BY_ID: ReadonlyMap<string, string> = new Map(
  CHECK_CITATION_OVERLAY.items.map((o) => [
    o.registryId,
    `${o.citation} [${o.evidenceLabel} — pin transcribed from rationale prose, overlay Inc202]`,
  ]),
);

function citationDisplay(
  raw: {
    citation?: string;
    citation_id?: string;
    nfpa_citation?: string;
    ref?: string;
  },
  registryId?: string,
): string | null {
  if (raw.citation) return raw.citation;
  /* Orig flashcards in six tracks spell the pin `ref` (Increment
   * 203 dialect finding: 300 cards rendered uncited while carrying
   * a chapter/authority pin) — read as written, no label invented;
   * the pin grain is the bank's own. */
  if (raw.ref) return raw.ref;
  /* CFI orig checks spell the pin `nfpa_citation` (Increment 201
   * dialect finding) — the bank's own field, read as written. */
  if (raw.nfpa_citation) return raw.nfpa_citation;
  if (raw.citation_id) return s11aCitationDisplay(raw.citation_id) ?? null;
  if (registryId) return CHECK_CITATION_BY_ID.get(registryId) ?? null;
  return null;
}

interface RawEnvelope {
  registryId: string;
  sourceId?: string;
  kind: string;
  item: {
    title?: string;
    /* The recovered banks carry these item dialects (Increment 12
     * journey finding; Increment 14 adds the last): the original
     * banks spell the stem `question` with a letter key
     * (`correct_answer`); the Session 11 banks spell it `stem` with
     * a numeric `correct_index`; the supplemental banks spell it
     * `prompt` with `choices` and a `correct_key`; the FO1 bank
     * spells it `stem` with a numeric `answer_index`
     * (+ `answer_text`), and its original checks spell the key
     * `correct` carrying the option TEXT (a multi_select check
     * carries an array of texts — no single key exists, so the
     * reader excludes it rather than mis-keying it). Increment 16
     * adds the legacy banks' spelling — `stem` with a numeric
     * camelCase `answerIndex` and the rationale spelled
     * `explanation` — for the original-pool layer. Every spelling
     * is the bank's own — the normalizer accepts all of them and
     * invents none. */
    question?: string;
    stem?: string;
    prompt?: string;
    options?: Record<string, string> | string[];
    choices?: Record<string, string> | string[];
    correct_answer?: string;
    correct_key?: string;
    correct_index?: number;
    answer_index?: number;
    answerIndex?: number;
    answer_text?: string;
    correct?: string | string[];
    rationale?: string;
    explanation?: string;
    citation?: string;
    citation_id?: string;
    nfpa_citation?: string;
  };
}

function itemStem(raw: RawEnvelope["item"]): string {
  return raw.question ?? raw.stem ?? raw.prompt ?? "";
}

function normalizeOptions(raw: RawEnvelope["item"]): { options: string[]; correctIndex: number } {
  const rawOptions = raw.options ?? raw.choices;
  const key = (raw.correct_answer ?? raw.correct_key ?? "").toString().trim();
  if (Array.isArray(rawOptions)) {
    const options = rawOptions.map((o) => o.replace(/^[A-D][.)]\s*/, ""));
    if (typeof raw.answer_index === "number") return { options, correctIndex: raw.answer_index };
    if (typeof raw.correct_index === "number") return { options, correctIndex: raw.correct_index };
    if (typeof raw.answerIndex === "number") return { options, correctIndex: raw.answerIndex };
    if (key) {
      const idx = "ABCD".indexOf(key.toUpperCase());
      if (idx >= 0) return { options, correctIndex: idx };
    }
    if (raw.answer_text) {
      const idx = options.findIndex((o) => o.trim() === raw.answer_text!.trim());
      if (idx >= 0) return { options, correctIndex: idx };
    }
    if (typeof raw.correct === "string") {
      const idx = options.findIndex((o) => o.trim() === (raw.correct as string).trim());
      if (idx >= 0) return { options, correctIndex: idx };
    }
    return { options, correctIndex: -1 };
  }
  const entries = Object.entries(rawOptions ?? {}).sort(([a], [b]) => a.localeCompare(b));
  const options = entries.map(([, v]) => v);
  const correctIndex = entries.findIndex(([k]) => k.toUpperCase() === key.toUpperCase());
  return { options, correctIndex };
}

interface RecoveredBank {
  totals?: Record<string, number>;
  items: {
    questions?: RawEnvelope[];
    checks?: RawEnvelope[];
    flashcards?: RawFlashcardEnvelope[];
    scenarios?: RawScenarioEnvelope[];
    exercises?: RawExerciseEnvelope[];
  };
}

function readRecoveredBank(trackId: string): RecoveredBank | null {
  try {
    return JSON.parse(
      readFileSync(join(process.cwd(), "data", "canonical", "recovered", `recovered-${trackId}.json`), "utf8"),
    ) as RecoveredBank;
  } catch {
    return null;
  }
}

/* Deterministic rotating window (Increment 14): lesson `lessonIndex`
 * of `lessonCount` in the academy serves the window starting at
 * lessonIndex × windowSize, wrapping; the window is sized
 * max(minWindow, ceil(servable / lessonCount)) so the academy's
 * faces together seat every servable item at least once. With the
 * defaults (0 of 1) the whole servable set serves — the remediation
 * catalog and the journey battery read that form. Pure function of
 * its inputs: the same lesson always seats the same window. */
function rotateWindow<T>(list: T[], lessonIndex: number, lessonCount: number, minWindow: number): T[] {
  if (list.length === 0) return [];
  const count = Math.max(1, lessonCount);
  const win = Math.min(list.length, Math.max(minWindow, Math.ceil(list.length / count)));
  const start = (((lessonIndex % count) + count) % count) * win % list.length;
  return Array.from({ length: win }, (_, i) => list[(start + i) % list.length]);
}

/* A key index is servable only as an integer inside the options
 * range (Increment 15). A non-integer index (e.g. 0.5 from a
 * malformed bank item) satisfies a bare `0 <= i < length` range
 * check yet indexes no option — options[0.5] is undefined, so the
 * item would serve with no correct answer. Every reader that
 * seats a keyed item (practice, decision scenarios, lesson-bound
 * exercises) gates on this guard; the item is excluded, never
 * rounded or otherwise repaired into a key it does not carry. */
function isServableKeyIndex(index: number, optionCount: number): boolean {
  return Number.isInteger(index) && index >= 0 && index < optionCount;
}

function servablePracticeItems(
  bank: RecoveredBank,
  kind: "question" | "check",
  layer: PracticeItem["layer"] = "recovered",
): PracticeItem[] {
  const list = (kind === "question" ? bank.items.questions : bank.items.checks) ?? [];
  return list
    .filter(
      (env) =>
        !isQuarantinedItem(env.registryId, env.sourceId) &&
        !isHeldFromSeating(env.registryId, env.sourceId),
    )
    .flatMap((env) => {
      /* Validate BEFORE windowing (Increment 12): only items that
       * actually parse under the banks' own dialects are servable —
       * never a silently shrunken or mis-keyed set. The integer
       * guard (Increment 15) applies to every layer identically. */
      const { options, correctIndex } = normalizeOptions(env.item);
      const stem = itemStem(env.item);
      if (!stem || options.length === 0 || !isServableKeyIndex(correctIndex, options.length)) return [];
      return [
        {
          registryId: env.registryId,
          kind,
          title: env.item.title ?? null,
          question: stem,
          options,
          correctIndex,
          rationale: env.item.rationale ?? env.item.explanation ?? null,
          citation: citationDisplay(env.item, env.registryId),
          layer,
          attributionGrain: "academy" as const,
        },
      ];
    });
}

/* ── Original-pool layer (Increment 16) ────────────────────────────
 * The legacy FF-II (150 distinct) and FI-II (191 distinct from 484
 * gross) pools, wrapped verbatim into data/canonical/original/
 * under the origpool: namespace (design:
 * original-pool-layer-design-2026-12-23.md). The recovered layer
 * is untouched and its pins do not move.
 *
 * SEATING GATE: readOriginalBank returns null while the layer
 * manifest's rulingReference for the track is null. Row 3 ruled
 * C/B/B (Eric Miller, Dec 24 2026 20:24 PST, Gmail
 * 1a2ab71b736ccb9c), confirmed Dec 26 2026 14:53 PST, records
 * "layered-both" for ff2/fi2: original questions join the
 * rotating window pool AFTER recovered items (checks/flashcards/
 * scenarios/exercises unchanged: the legacy pools are
 * questions-only), each item labeled with its layer and
 * academy-level attribution grain. Manifest heldFromSeating
 * registryIds (ff2-099, empty citation, PLI owed) are excluded
 * from seating, never edited. Seating changes availability for
 * study, never approval state: every envelope stands
 * DEV_ONLY_UNVERIFIED, SME PENDING — NOT GRANTED; practice stays
 * unscored, not server-verified, scoredSimulationEligible false. */
interface OriginalManifestTrack {
  file: string;
  bytes: number;
  sha256: string;
  countsByKind: Record<string, number>;
  bankOfRecord: string;
  rulingReference: string | null;
  heldFromSeating?: { registryId: string; reason: string }[];
  seatedQuestions?: number;
}

interface OriginalManifest {
  layer: string;
  tracks: Record<string, OriginalManifestTrack>;
}

function readOriginalManifest(): OriginalManifest | null {
  try {
    return JSON.parse(
      readFileSync(join(process.cwd(), "data", "canonical", "original", "original-manifest.json"), "utf8"),
    ) as OriginalManifest;
  } catch {
    return null;
  }
}

/** The track's original-pool bank, or null when no layer file
 *  exists OR the manifest carries no bank-of-record ruling for the
 *  track (the seating gate — see above). */
export function readOriginalBank(trackId: string): RecoveredBank | null {
  const manifest = readOriginalManifest();
  const track = manifest?.tracks?.[trackId];
  if (!track || !track.rulingReference) return null;
  try {
    return JSON.parse(
      readFileSync(join(process.cwd(), "data", "canonical", "original", `original-${trackId}.json`), "utf8"),
    ) as RecoveredBank;
  } catch {
    return null;
  }
}

function servableOriginalItems(trackId: string, bank: RecoveredBank): PracticeItem[] {
  const held = new Set(
    (readOriginalManifest()?.tracks?.[trackId]?.heldFromSeating ?? []).map((h) => h.registryId),
  );
  return servablePracticeItems(bank, "question", "original").filter(
    (item) => !held.has(item.registryId),
  );
}

/* Face label for a practice item's lineage lives in
 * lib/practice-item-label.ts (client-safe; this module is
 * server-only) and is re-exported here for server consumers. */
export { practiceItemLayerLabel } from "./practice-item-label";

/** Per-layer academy bank totals, reported separately and never
 *  summed into a single bank count (the 484-vs-191 lesson).
 *  Original totals come from the manifest and stand null while
 *  the seating gate is closed — the layer is built and custodied,
 *  not seated, and no face may present its counts as bound. */
export function academyLayerTotals(trackId: string): {
  recovered: Record<string, number> | null;
  original: Record<string, number> | null;
} {
  const manifest = readOriginalManifest();
  const track = manifest?.tracks?.[trackId];
  return {
    recovered: academyBankTotals(trackId),
    original: track?.rulingReference ? track.countsByKind : null,
  };
}

export function practiceItemsFor(trackId: string, lessonIndex = 0, lessonCount = 1): PracticeItem[] {
  const bank = readRecoveredBank(trackId);
  const originalBank = readOriginalBank(trackId);
  if (!bank && !originalBank) return [];
  return [
    ...(bank ? rotateWindow(servablePracticeItems(bank, "question"), lessonIndex, lessonCount, 5) : []),
    ...(bank ? rotateWindow(servablePracticeItems(bank, "check"), lessonIndex, lessonCount, 3) : []),
    /* Original-pool questions seat after recovered items, only
     * when the manifest carries Eric's ruling (gate above). */
    ...(originalBank
      ? rotateWindow(servableOriginalItems(trackId, originalBank), lessonIndex, lessonCount, 5)
      : []),
  ];
}

/* ── Bound flashcards (Increments 12/14) ───────────────────────────
 * The recovered banks bind a flashcard deck per academy
 * (items.flashcards: front/back pairs, the banks' own bytes).
 * Increment 12 exposed the deck; Increment 14 seats all of it —
 * the full servable deck on every lesson face (the deck player
 * steps through it), quarantined cards excluded by the same fence
 * as practice items. A track with no bound deck returns [] — the
 * honest empty state. */
export interface Flashcard {
  registryId: string;
  front: string;
  back: string;
  citation: string | null;
}

interface RawFlashcardEnvelope {
  registryId: string;
  sourceId?: string;
  item: {
    front?: string;
    back?: string;
    citation?: string;
    citation_id?: string;
    ref?: string;
  };
}

export function flashcardsFor(trackId: string): Flashcard[] {
  const bank = readRecoveredBank(trackId);
  if (!bank) return [];
  return (bank.items.flashcards ?? [])
    .filter((env) => !isQuarantinedItem(env.registryId, env.sourceId))
    .flatMap((env) => {
      const front = (env.item.front ?? "").trim();
      const back = (env.item.back ?? "").trim();
      if (!front || !back) return [];
      return [
        {
          registryId: env.registryId,
          front,
          back,
          citation: citationDisplay(env.item, env.registryId),
        },
      ];
    });
}

/* ── Bound scenarios (Increment 14) ────────────────────────────────
 * Every recovered bank binds scenarios (14–17 per academy) that no
 * surface presented before this increment. Three dialects, all the
 * banks' own: decision (situation_brief + decision_prompt + options
 * + correct_index + debrief_rationale), narrative (situation +
 * expected actions), and checkpoints (side_layout + critical
 * checkpoints). Seating mirrors practice items: rotating window per
 * lesson, academy-level binding labeled on the face, quarantined
 * scenarios fenced. Practice only — unscored,
 * scoredSimulationEligible: false, not server-verified. */
export interface Scenario {
  registryId: string;
  title: string;
  kind: "decision" | "narrative" | "checkpoints";
  context: string | null;
  situation: string | null;
  prompt: string | null;
  options: string[];
  correctIndex: number;
  debrief: string | null;
  safetyTrigger: string | null;
  expectedActions: string[];
  sideLayout: { side: string; text: string }[];
  checkpoints: string[];
  citation: string | null;
}

interface RawScenarioEnvelope {
  registryId: string;
  sourceId?: string;
  item: {
    title?: string;
    side_context?: string;
    situation?: string;
    situation_brief?: string;
    decision_prompt?: string;
    options?: string[];
    correct_index?: number;
    debrief_rationale?: string;
    safety_trigger?: string;
    expected_actions?: string[];
    expected_action?: string;
    action?: string;
    inspector_action?: string;
    side_layout?: Record<string, string> | string;
    critical_checkpoints?: string[];
    citation?: string;
    citation_id?: string;
    standard_ref?: string;
    citations?: (string | { authority?: string; document?: string; edition?: string; section_ref?: string })[];
  };
}

function scenarioCitation(raw: RawScenarioEnvelope["item"]): string | null {
  if (raw.citation) return raw.citation;
  /* FO1 orig scenarios spell the pin `standard_ref` (Increment 203
   * dialect finding: 10 scenarios rendered uncited while carrying
   * a PRIMARY-READ chapter pin) — read as written. */
  if (raw.standard_ref) return raw.standard_ref;
  if (raw.citation_id) return s11aCitationDisplay(raw.citation_id) ?? null;
  if (Array.isArray(raw.citations) && raw.citations.length > 0) {
    return raw.citations
      .map((c) =>
        typeof c === "string"
          ? c
          : [c.authority, c.document, c.edition, c.section_ref].filter(Boolean).join(" · "),
      )
      .filter(Boolean)
      .join("; ");
  }
  return null;
}

function servableScenarios(bank: RecoveredBank): Scenario[] {
  return (bank.items.scenarios ?? [])
    /* Increment 204: the held-from-seating fence reaches scenarios —
     * the 80 uncited orig scenarios (uncited-scenarios-80 packet R1)
     * stay byte-exact in their banks and out of every scenario
     * window until PLI authors/verifies a pin per item. */
    .filter(
      (env) =>
        !isQuarantinedItem(env.registryId, env.sourceId) &&
        !isHeldFromSeating(env.registryId, env.sourceId),
    )
    .flatMap((env): Scenario[] => {
      const raw = env.item;
      const title = (raw.title ?? "").trim();
      if (!title) return [];
      const base = {
        registryId: env.registryId,
        title,
        context: raw.side_context ?? null,
        debrief: raw.debrief_rationale ?? null,
        safetyTrigger: raw.safety_trigger ?? null,
        citation: scenarioCitation(raw),
      };
      if (raw.decision_prompt && Array.isArray(raw.options) && raw.options.length > 0) {
        const correctIndex = raw.correct_index ?? -1;
        if (!isServableKeyIndex(correctIndex, raw.options.length)) return [];
        return [
          {
            ...base,
            kind: "decision" as const,
            situation: raw.situation_brief ?? raw.situation ?? null,
            prompt: raw.decision_prompt,
            options: raw.options,
            correctIndex,
            expectedActions: [],
            sideLayout: [],
            checkpoints: [],
          },
        ];
      }
      if (Array.isArray(raw.critical_checkpoints) && raw.critical_checkpoints.length > 0) {
        const sideLayout =
          raw.side_layout && typeof raw.side_layout === "object"
            ? Object.entries(raw.side_layout).map(([side, text]) => ({ side, text }))
            : [];
        return [
          {
            ...base,
            kind: "checkpoints" as const,
            situation: raw.situation_brief ?? raw.situation ?? null,
            prompt: null,
            options: [],
            correctIndex: -1,
            expectedActions: [],
            sideLayout,
            checkpoints: raw.critical_checkpoints,
          },
        ];
      }
      const expectedActions = [
        ...(raw.expected_actions ?? []),
        ...(raw.expected_action ? [raw.expected_action] : []),
        ...(raw.action ? [raw.action] : []),
        ...(raw.inspector_action ? [raw.inspector_action] : []),
      ];
      if (raw.situation && expectedActions.length > 0) {
        return [
          {
            ...base,
            kind: "narrative" as const,
            situation: raw.situation,
            prompt: null,
            options: [],
            correctIndex: -1,
            expectedActions,
            sideLayout: [],
            checkpoints: [],
          },
        ];
      }
      return [];
    });
}

export function scenariosFor(trackId: string, lessonIndex = 0, lessonCount = 1): Scenario[] {
  const bank = readRecoveredBank(trackId);
  if (!bank) return [];
  return rotateWindow(servableScenarios(bank), lessonIndex, lessonCount, 2);
}

/* ── Lesson-bound exercises (Increment 14) ─────────────────────────
 * FI-II's recovered bank binds 18 exercises carrying real canonical
 * lesson_codes with options, keys, and rationales
 * (key_status PRACTICE_KEY_PENDING_SME_APPROVAL — shown on the
 * face). They seat on their own lesson: the record's mapping, not
 * an invented one. The CFI/FI-I code-navigation exercises carry no
 * lesson_code and no key, and their target refs are UNVERIFIED —
 * they stay unseated (see the seating note above). */
export interface LessonExercise {
  registryId: string;
  title: string;
  engineType: string | null;
  prompt: string;
  options: string[];
  correctIndex: number;
  rationale: string | null;
  keyStatus: string | null;
  citation: string | null;
}

interface RawExerciseEnvelope {
  registryId: string;
  sourceId?: string;
  item: {
    lesson_code?: string;
    title?: string;
    engine_type?: string;
    prompt?: string;
    options?: string[];
    answer_index?: number;
    rationale?: string;
    key_status?: string;
    standards_family?: string;
  };
}

export function exercisesFor(lessonId: string): LessonExercise[] {
  const out: LessonExercise[] = [];
  for (const trackId of Object.keys(TRACK_LABELS)) {
    const bank = readRecoveredBank(trackId);
    if (!bank) continue;
    for (const env of bank.items.exercises ?? []) {
      if (env.item.lesson_code !== lessonId) continue;
      if (isQuarantinedItem(env.registryId, env.sourceId)) continue;
      const options = env.item.options ?? [];
      const correctIndex = env.item.answer_index ?? -1;
      if (!env.item.prompt || options.length === 0 || !isServableKeyIndex(correctIndex, options.length)) continue;
      out.push({
        registryId: env.registryId,
        title: env.item.title ?? "Bound exercise",
        engineType: env.item.engine_type ?? null,
        prompt: env.item.prompt,
        options,
        correctIndex,
        rationale: env.item.rationale ?? null,
        keyStatus: env.item.key_status ?? null,
        /* Increment 203: FI-II exercises carry only a standards
         * family ("ICC"), no pinpoint — render it fenced as family
         * grain, never as a section pin; pinpoint owed PLI. */
        citation: env.item.standards_family
          ? `${env.item.standards_family} — standards family only, pinpoint owed [UNVERIFIED]`
          : null,
      });
    }
  }
  return out;
}

/** Academy bank totals from the bound recovered file (for display). */
export function academyBankTotals(trackId: string): Record<string, number> | null {
  const bank = readRecoveredBank(trackId);
  return bank?.totals ?? null;
}

/* ── Minimal markdown renderer for the bound lesson bodies ──────────
 * The bound bodies use a small subset: #/##/### headings, paragraphs,
 * - and 1. lists, **bold**, *italic*, `code`, --- rules. Everything is
 * HTML-escaped first; only the subset above is re-introduced as
 * markup. No raw HTML from a body ever reaches the page. */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* Inc271 (MathML census residual 1): 34 $…$ / $$…$$ formula spans
 * in 16 bound bodies carried raw LaTeX (\text, \frac, \mathbf,
 * \times …) and reached the lesson face literal — no typesetter
 * exists estate-wide. Bodies are NOT edited (SME 0/152, nothing
 * seated): at render time only, a formula span converts to the
 * estate's prose + Unicode worked-line grammar (× ÷ ≈ → ² ₂).
 * Fail-closed: a span converts only when it carries a LaTeX
 * command or an equation sign (currency pairs never convert),
 * code spans are never touched, and any unknown command leaves
 * the whole span literal rather than mangling it. */
const TEX_SYMBOLS: Record<string, string> = {
  times: "×",
  cdot: "·",
  div: "÷",
  approx: "≈",
  rightarrow: "→",
  uparrow: "↑",
};
const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻",
};
const SUBSCRIPT: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
  "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  "+": "₊", "-": "₋",
};

/* Parse one TeX fragment to escaped HTML, or null on anything
 * outside the known subset (caller then leaves the span literal). */
function texToHtml(tex: string): string | null {
  let i = 0;
  const parseGroup = (): string | null => {
    if (tex[i] !== "{") return null;
    i++;
    const inner = parseSeq(true);
    if (inner === null || tex[i] !== "}") return null;
    i++;
    return inner;
  };
  const parseSeq = (inGroup: boolean): string | null => {
    let out = "";
    while (i < tex.length) {
      const ch = tex[i];
      if (ch === "}") {
        if (inGroup) return out;
        return null;
      }
      if (ch === "{") {
        const inner = parseGroup();
        if (inner === null) return null;
        out += inner;
        continue;
      }
      if (ch === "\\") {
        const m = tex.slice(i + 1).match(/^[a-zA-Z]+|^%/);
        if (!m) return null;
        const cmd = m[0];
        i += 1 + cmd.length;
        if (cmd === "%") { out += "%"; continue; }
        if (cmd === "left" || cmd === "right") continue;
        if (cmd === "text") {
          const inner = parseGroup();
          if (inner === null) return null;
          out += inner;
          continue;
        }
        if (cmd === "mathbf") {
          const inner = parseGroup();
          if (inner === null) return null;
          out += `<strong>${inner}</strong>`;
          continue;
        }
        if (cmd === "frac") {
          const num = parseGroup();
          const den = num === null ? null : parseGroup();
          if (num === null || den === null) return null;
          out += `${num} ÷ ${den}`;
          continue;
        }
        const sym = TEX_SYMBOLS[cmd];
        if (sym === undefined) return null;
        out += sym;
        continue;
      }
      if (ch === "^" || ch === "_") {
        const map = ch === "^" ? SUPERSCRIPT : SUBSCRIPT;
        i++;
        let arg: string;
        if (tex[i] === "{") {
          const start = i;
          let depth = 0;
          while (i < tex.length) {
            if (tex[i] === "{") depth++;
            if (tex[i] === "}" && --depth === 0) { i++; break; }
            i++;
          }
          arg = tex.slice(start + 1, i - 1);
        } else {
          arg = tex[i] ?? "";
          i++;
        }
        if (!arg || ![...arg].every((c) => map[c] !== undefined)) return null;
        out += [...arg].map((c) => map[c]).join("");
        continue;
      }
      out += escapeHtml(ch);
      i++;
    }
    return inGroup ? null : out;
  };
  return parseSeq(false);
}

function inline(s: string): string {
  /* Extract formula spans outside code spans to placeholders so
   * the emphasis pipeline cannot reach inside them; restore after. */
  const formulas: string[] = [];
  const staged = s.replace(
    /`[^`]+`|\$\$[^$]+\$\$|(?<!\\)\$[^$\n]+?(?<!\\)\$/g,
    (span) => {
      if (span.startsWith("`")) return span;
      const tex = span.replace(/^\$\$?|\$\$?$/g, "");
      if (!/\\[a-zA-Z%]/.test(tex) && !tex.includes("=")) return span;
      const html = texToHtml(tex);
      if (html === null) return span;
      formulas.push(`<span class="math-inline">${html}</span>`);
      return `\u0001${formulas.length - 1}\u0002`;
    },
  );
  return escapeHtml(staged)
    /* Bold may contain nested *italic* / `code` (FI1 Join Guard,
     * Dec 25 2026): [^*]+ left those ** literal on the face.
     * Lazy match to the closing ** keeps adjacent bolds separate. */
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\u0001(\d+)\u0002/g, (_, n) => formulas[Number(n)]);
}

export function renderMarkdown(md: string): string {
  const lines = md.split(/\r?\n/);
  const out: string[] = [];
  let list: "ul" | "ol" | null = null;
  const closeList = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      closeList();
      out.push(`<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`);
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      closeList();
      out.push("<hr />");
      continue;
    }
    const ul = line.match(/^\s*[-*]\s+(.*)$/);
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      const kind = ul ? "ul" : "ol";
      if (list !== kind) {
        closeList();
        list = kind;
        out.push(`<${kind}>`);
      }
      out.push(`<li>${inline((ul ?? ol)![1])}</li>`);
      continue;
    }
    if (line.trim() === "") {
      closeList();
      continue;
    }
    closeList();
    out.push(`<p>${inline(line.trim())}</p>`);
  }
  closeList();
  return out.join("\n");
}
