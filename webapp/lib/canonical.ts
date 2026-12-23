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
  | "BODY_BOUND" // a hash-pinned body is bound; the lesson launches it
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

export function stateLabel(state: LessonState): string {
  switch (state) {
    case "BODY_BOUND":
      return "Body bound — launches";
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

/* ── Bound practice items (integration binding, Increment 3) ────────
 * The recovered banks bind at ACADEMY level (web/data/recovered-<track>
 * in the integration tree; copied byte-exact to data/canonical/
 * recovered/). A per-lesson item split does not exist in the binding,
 * so the reader presents a deterministic sample of the academy's
 * bound questions + checks, labeled as academy-level binding. Items
 * are the sources' own, verbatim; keys and rationales ride along.
 * Practice only — unscored, not server-verified. */
export interface PracticeItem {
  registryId: string;
  kind: "question" | "check";
  title: string | null;
  question: string;
  options: string[];
  correctIndex: number;
  rationale: string | null;
  citation: string | null;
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

interface RawEnvelope {
  registryId: string;
  sourceId?: string;
  kind: string;
  item: {
    title?: string;
    /* The recovered banks carry three item dialects (Increment 12
     * journey finding): the original banks spell the stem
     * `question` with a letter key (`correct_answer`); the Session
     * 11 banks spell it `stem` with a numeric `correct_index`; the
     * supplemental banks spell it `prompt` with `choices` and a
     * `correct_key`; the FO1 original bank spells it `stem` with a
     * numeric `answer_index` (+ `answer_text`). Every spelling is
     * the bank's own — the normalizer accepts all of them and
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
    answer_text?: string;
    rationale?: string;
    citation?: string;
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
    if (key) {
      const idx = "ABCD".indexOf(key.toUpperCase());
      if (idx >= 0) return { options, correctIndex: idx };
    }
    if (raw.answer_text) {
      const idx = options.findIndex((o) => o.trim() === raw.answer_text!.trim());
      if (idx >= 0) return { options, correctIndex: idx };
    }
    return { options, correctIndex: -1 };
  }
  const entries = Object.entries(rawOptions ?? {}).sort(([a], [b]) => a.localeCompare(b));
  const options = entries.map(([, v]) => v);
  const correctIndex = entries.findIndex(([k]) => k.toUpperCase() === key.toUpperCase());
  return { options, correctIndex };
}

export function practiceItemsFor(trackId: string, questions = 5, checks = 3): PracticeItem[] {
  let bank: { items: { questions: RawEnvelope[]; checks: RawEnvelope[] } };
  try {
    bank = JSON.parse(
      readFileSync(join(process.cwd(), "data", "canonical", "recovered", `recovered-${trackId}.json`), "utf8"),
    );
  } catch {
    return [];
  }
  const take = (list: RawEnvelope[], kind: "question" | "check", n: number): PracticeItem[] =>
    list
      .filter((env) => !isQuarantinedItem(env.registryId, env.sourceId))
      .flatMap((env) => {
        /* Validate BEFORE slicing (Increment 12): the sample is
         * the first n items that actually parse under the banks'
         * own dialects — never a silently shrunken set. */
        const { options, correctIndex } = normalizeOptions(env.item);
        const stem = itemStem(env.item);
        if (!stem || options.length === 0 || correctIndex < 0 || correctIndex >= options.length) return [];
        return [
          {
            registryId: env.registryId,
            kind,
            title: env.item.title ?? null,
            question: stem,
            options,
            correctIndex,
            rationale: env.item.rationale ?? null,
            citation: env.item.citation ?? null,
          },
        ];
      })
      .slice(0, n);
  return [
    ...take(bank.items.questions ?? [], "question", questions),
    ...take(bank.items.checks ?? [], "check", checks),
  ];
}

/* ── Bound flashcards (Increment 12) ─────────────────────────────
 * The recovered banks bind a flashcard deck per academy
 * (items.flashcards: front/back pairs, the banks' own bytes), but
 * no canonical-layer surface exposed them — the lesson page could
 * only quote the deck's size from the totals. flashcardsFor serves
 * the deck itself: verbatim front/back/citation, quarantined cards
 * excluded by the same fence as practice items. A track with no
 * bound deck returns [] — the honest empty state. */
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
  };
}

export function flashcardsFor(trackId: string, limit = 12): Flashcard[] {
  let bank: { items: { flashcards?: RawFlashcardEnvelope[] } };
  try {
    bank = JSON.parse(
      readFileSync(join(process.cwd(), "data", "canonical", "recovered", `recovered-${trackId}.json`), "utf8"),
    );
  } catch {
    return [];
  }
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
          citation: env.item.citation ?? null,
        },
      ];
    })
    .slice(0, limit);
}

/** Academy bank totals from the bound recovered file (for display). */
export function academyBankTotals(trackId: string): Record<string, number> | null {
  try {
    const bank = JSON.parse(
      readFileSync(join(process.cwd(), "data", "canonical", "recovered", `recovered-${trackId}.json`), "utf8"),
    );
    return bank.totals ?? null;
  } catch {
    return null;
  }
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

function inline(s: string): string {
  return escapeHtml(s)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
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
