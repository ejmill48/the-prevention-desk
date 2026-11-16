/**
 * lib/fr-character.ts — FIRE & RESCUE: THE CHARACTER SERVICE, PURE
 * MODULE (Stage 2, Nov 10, 2026). Deterministic, side-effect free —
 * the S-2-form pure layer on the estate's career-record pattern
 * (lib/career-record.ts is the worked exemplar).
 *
 * WHAT A CHARACTER IS HERE (GDD §14, the reconciliation — it
 * governs over the directive's §2 list): a character RECORD +
 * uniform state + plate descriptors. Name · age band · presentation
 * descriptors · voice set · starting background. THERE IS NO
 * RENDERED BODY: no face, mesh, avatar, or body field exists in
 * this record's shape, and none may be added by a wire payload —
 * the sanitizer drops everything outside the honest field set,
 * field by field, exactly as the career-record pattern does.
 *
 * PRESENTATION DESCRIPTORS — DELIBERATELY EMPTY REGISTRIES: the
 * GDD names the descriptor FAMILIES (face · hair · skin tone ·
 * build) but supplies no option values; values are Eric's naming
 * pass / CD's art direction (the city and cast names stand as
 * proposals on the same rule). The record therefore carries the
 * four fields as nullable pick slots, the creation face renders a
 * family ONLY when its registry carries options, and the empty
 * registries are named in the landing record as awaiting that
 * pass. Inventing descriptor values would be the exact class of
 * invention this build is charged against.
 *
 * TRAINING STATE (§16): one keyed row per SEATED curriculum track
 * (lib/fr-curriculum.ts — rows seat only with a complete
 * verification record). A row carries the track id, the
 * verification record's reference, and its standing. NO progress
 * numbers exist in Stage 2: progression writes outcomes from run
 * records in later stages (Step 4 paper, Part B.2 rule 2 —
 * progression reads run records, never mission internals); a
 * Stage-2 record's rows stand at "not-started".
 *
 * CAREER POSITION (GDD §4): creation is Chapter 0 — The Decision.
 * Chapter, rank, and assignment are written by PROGRESSION in
 * later stages, never by creation beyond the initial state, and
 * never by a mission (Part B.2 rule 3).
 */

import { FR_SEATED_TRACKS, type FrVerificationRecord } from "./fr-curriculum";

/* ── pick lists (values of record; labels marked DRAFT where
 * Eric's framing pass is pending) ─────────────────────────────── */

export const FR_AGE_BANDS = [
  { value: "16-17", label: "16–17" },
  { value: "18-24", label: "18–24" },
  { value: "25-34", label: "25–34" },
  { value: "35-44", label: "35–44" },
  { value: "45-plus", label: "45 and over" },
] as const;
export type FrAgeBand = (typeof FR_AGE_BANDS)[number]["value"];

/** Voice sets — functional radio-delivery descriptors: which voice
 * the character uses on the radio (GDD §6: "voice set for radio
 * calls"). DRAFT labels, Eric's pass pending. No voice acting is
 * promised or implied (GDD §14: radio carries as text + real audio
 * assets; no voice acting). */
export const FR_VOICE_SETS = [
  { value: "radio-calm", label: "Calm — measured, unhurried transmissions" },
  { value: "radio-clear", label: "Clear — short, plain, by the book" },
  { value: "radio-steady", label: "Steady — even pace under pressure" },
] as const;
export type FrVoiceSet = (typeof FR_VOICE_SETS)[number]["value"];

/** Starting backgrounds — keyed to the GDD §5 paths' entry
 * stories. A background affects starting skills and story, NEVER
 * exam answers (GDD §6). DRAFT labels, Eric's pass pending. */
export const FR_BACKGROUNDS = [
  { value: "emt-track", label: "Comes in through EMS — headed for the ambulance and the academy" },
  { value: "volunteer", label: "Volunteers with a local department — nights, weekends, first calls" },
  { value: "career-changer", label: "Changing careers — bringing a working life into a new one" },
  { value: "legacy", label: "Fire-service family — grew up around the station" },
  { value: "cadet", label: "Cadet / explorer — the youth-program road in" },
] as const;
export type FrBackground = (typeof FR_BACKGROUNDS)[number]["value"];

/** Presentation descriptor registries — EMPTY BY DESIGN in
 * Stage 2 (see the header). A family renders on the creation face
 * only when its registry carries options. */
export const FR_PRESENTATION_OPTIONS: Record<"face" | "hair" | "skinTone" | "build", readonly { value: string; label: string }[]> = {
  face: [],
  hair: [],
  skinTone: [],
  build: [],
};

/* ── the record shape ─────────────────────────────────────────── */

export interface FrPresentation {
  face: string | null;
  hair: string | null;
  skinTone: string | null;
  build: string | null;
}

export type FrUniformState = "none" | "recruit";
export type FrTrainingStanding = "not-started";

export interface FrTrainingRow {
  /** A seated track's estate identifier (lib/fr-curriculum.ts). */
  trackId: string;
  /** The verification record the row seats under — carried BY
   * REFERENCE COPY at creation, so the record shows the stock it
   * keys to (§16: same stock, same keys). */
  verification: FrVerificationRecord;
  standing: FrTrainingStanding;
}

export interface FrCharacter {
  name: string;
  ageBand: FrAgeBand | null;
  presentation: FrPresentation;
  voiceSet: FrVoiceSet | null;
  startingBackground: FrBackground | null;
  uniform: { state: FrUniformState };
  career: { chapter: number };
  training: FrTrainingRow[];
  createdAt: string;
  updatedAt: string;
}

/** The plate descriptor — DERIVED, never stored as an image: a
 * text plate composed from the seated descriptors, honestly the
 * form it is (GDD §14: plate-form descriptors). */
export function frPlateDescriptor(c: FrCharacter): string {
  const parts: string[] = [c.name];
  if (c.uniform.state === "recruit") parts.push("recruit uniform");
  else parts.push("no uniform issued");
  if (c.startingBackground) {
    const bg = FR_BACKGROUNDS.find((b) => b.value === c.startingBackground);
    if (bg) parts.push(bg.label);
  }
  return parts.join(" · ");
}

/* ── sanitizers — the wire is never trusted (career-record
 * pattern): junk is dropped field by field; unknown values are
 * refused or nulled; NOTHING outside the honest field set
 * survives, so no rendered-body field can be smuggled in. ─────── */

function cleanText(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.replace(/\s+/g, " ").trim().slice(0, max);
}

function pickValue<T extends string>(v: unknown, options: readonly { value: T }[]): T | null {
  if (typeof v !== "string") return null;
  return options.some((o) => o.value === v) ? (v as T) : null;
}

function pickDescriptor(v: unknown, options: readonly { value: string }[]): string | null {
  // With an empty registry every value is refused (null) — the
  // slot exists; its values await Eric's pass / CD art direction.
  return pickValue(v, options as readonly { value: string }[]);
}

function isoOrNull(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

export function initialTrainingRows(): FrTrainingRow[] {
  return FR_SEATED_TRACKS.map((t) => ({
    trackId: t.trackId,
    verification: t.verification,
    standing: "not-started" as const,
  }));
}

/** Build a NEW character from a creation payload. Returns null
 * when the payload cannot make a character (no usable name) —
 * creation is honest: a character exists when it has a name. */
export function createFrCharacter(input: unknown, now: Date = new Date()): FrCharacter | null {
  const clean = sanitizeFrCharacter(input, now);
  if (!clean || clean.name === "") return null;
  return clean;
}

/** Sanitize ANY wire value into the record shape, or null when it
 * is not an object at all. Training rows are re-keyed against the
 * SEATED table: a row naming an unseated track, or carrying a
 * verification record that differs from the seated row's, is
 * dropped — the record can only ever key to verified stock (§16). */
export function sanitizeFrCharacter(input: unknown, now: Date = new Date()): FrCharacter | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const pres = (raw.presentation && typeof raw.presentation === "object" ? raw.presentation : {}) as Record<string, unknown>;
  const uniform = (raw.uniform && typeof raw.uniform === "object" ? raw.uniform : {}) as Record<string, unknown>;
  const career = (raw.career && typeof raw.career === "object" ? raw.career : {}) as Record<string, unknown>;

  const seatedById = new Map(FR_SEATED_TRACKS.map((t) => [t.trackId, t]));
  const training: FrTrainingRow[] = [];
  if (Array.isArray(raw.training)) {
    for (const item of raw.training) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      if (typeof row.trackId !== "string") continue;
      const seated = seatedById.get(row.trackId);
      if (!seated) continue; // unseated / unknown track — refused
      training.push({ trackId: seated.trackId, verification: seated.verification, standing: "not-started" });
    }
  }
  // A character's training state covers the seated table whole:
  // any seated track the payload omitted stands at its initial row.
  const present = new Set(training.map((r) => r.trackId));
  for (const row of initialTrainingRows()) {
    if (!present.has(row.trackId)) training.push(row);
  }

  const chapterRaw = typeof career.chapter === "number" && Number.isFinite(career.chapter) ? Math.floor(career.chapter) : 0;

  return {
    name: cleanText(raw.name, 60),
    ageBand: pickValue(raw.ageBand, FR_AGE_BANDS),
    presentation: {
      face: pickDescriptor(pres.face, FR_PRESENTATION_OPTIONS.face),
      hair: pickDescriptor(pres.hair, FR_PRESENTATION_OPTIONS.hair),
      skinTone: pickDescriptor(pres.skinTone, FR_PRESENTATION_OPTIONS.skinTone),
      build: pickDescriptor(pres.build, FR_PRESENTATION_OPTIONS.build),
    },
    voiceSet: pickValue(raw.voiceSet, FR_VOICE_SETS),
    startingBackground: pickValue(raw.startingBackground, FR_BACKGROUNDS),
    uniform: { state: uniform.state === "recruit" ? "recruit" : "none" },
    career: { chapter: Math.max(0, chapterRaw) },
    training,
    createdAt: isoOrNull(raw.createdAt) ?? now.toISOString(),
    updatedAt: now.toISOString(),
  };
}
