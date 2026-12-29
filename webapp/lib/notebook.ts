/**
 * THE NOTEBOOK — the member's own notes, platform-wide (Intro 1's
 * Stage 6 is its first surface; the ruled take-notes component
 * generalized into persistence).
 *
 * DEVICE-FIRST — RULED BY ERIC, Nov 4, 2026 (the seat relaying,
 * Samsonite's paper's recommendation adopted): the Notebook lives
 * on the member's DEVICE. The Desk holds NO Notebook store —
 * server-primary is DEFERRED until Eric rules a retention +
 * deletion basis, and no server Notebook store builds. The
 * server seam this module once fed (lib/notebook.server.ts, the
 * /api/notebook routes, the DevFileStore parity arm, the account
 * purge limb) is RETIRED whole; migration 0066 stands
 * STAGED-NOT-APPLIED and untouched — its disposition is the
 * Launch Sitting's, now under this ruling's context.
 *
 * WHAT PERSISTS on the device (the ruling's list, closed):
 *  - the member's own notes (text + draw, per unit + prompt);
 *  - teach-back entries — notes whose prompt is a teach-back
 *    prompt (the form is derived from the prompt key at read;
 *    the teach-back GRADER question is Eric's, open — entries
 *    persist as entries, nothing here grades);
 *  - links to miss-journal entries — a link is a REFERENCE (the
 *    journal entry's id) plus the member's own words typed at
 *    the tick. It never carries journal text;
 *  - counts only as counts — aggregates are computed on read
 *    and never stored as figures.
 *
 * REFUSED, ALWAYS (schema-level — no field exists that could
 * hold them): item text or answer keys · tutor transcripts ·
 * derived figures · any signed credential · department/cohort
 * material. The persisted record shapes below are the whole
 * schema; there is nowhere else for a refused class to hide.
 *
 * THE JOURNAL FENCE STANDS: links, never merges. This module
 * imports nothing from the journal family and the journal
 * imports nothing from here; a journal link is created ONE
 * entry at a time by the member's own tick (the store's only
 * link verb takes a single entry reference — there is no bulk,
 * range, or track path in this code), and following a link is
 * a navigation to the journal's own face, never a copy.
 *
 * KEYING + HYGIENE: one localStorage record per member on the
 * device — pd_notebook_v1:<member id> — in the estate's device
 * pattern (cf. the intro decks' pd_intro*_v1 keys).
 * lib/device-stores.ts sweeps the pd_notebook_ prefix at
 * sign-out like every other device store (firehouses share
 * computers): signing out ends this device's tenancy of the
 * notes, which is the device's own erase path.
 *
 * NULL IS LOAD-BEARING: reads answer null when the device's
 * storage itself refuses (disabled, blocked, or unreadable) —
 * the faces render their honest no-device-storage state, never
 * an empty-notebook impostor, and a write that cannot land
 * answers false, never a fake success.
 */

/** The fence line the faces print, in the rewrite's words. */
export const NOTEBOOK_FENCE_LINE =
  "Your Notebook is yours: never reported — and never merged with your miss journal, which is a different record under its own wall. The one check inside it is yours too: the teach-back check grades your explanation on its concepts, right here in your session, on your device — a deterministic check with no server path. Its grade is yours, not a Desk record, and it reports nowhere.";

export type NotebookNoteKind = "text" | "draw";

/** An entry's form. "note" and "teach-back" are note forms,
 *  derived from the prompt key at read (teach-back prompts
 *  carry the family's teach-back- key); "journal-link" is the
 *  link records' form. Derived, never stored. */
export type NotebookEntryForm = "note" | "teach-back" | "journal-link";

export interface NotebookNote {
  id: string;
  /** The unit the note belongs to (e.g. "intro-1"); notes persist across units. */
  unit: string;
  /** The prompt the note answers (the unit's own prompt key, or "free"). */
  promptKey: string;
  kind: NotebookNoteKind;
  /** Text: the member's words. Draw: the strokes as SVG path data. */
  body: string;
  createdAt: string;
  updatedAt: string;
}

/** A link to ONE miss-journal entry: the entry's id as a bare
 *  reference + the member's own words typed at their tick.
 *  There is deliberately no field for journal content — a
 *  link can point at the journal, it cannot hold it. */
export interface NotebookJournalLink {
  id: string;
  /** The miss journal entry's own id — a reference, never content. */
  journalEntryId: string;
  /** The member's own words, typed at the tick (may be empty). */
  ownWords: string;
  createdAt: string;
  updatedAt: string;
}

/** The whole persisted shape — the ruling's list and nothing
 *  else: notes and links. Counts are NOT stored (computed on
 *  read by notebookCounts); no other collection exists. */
export interface NotebookStoreData {
  notes: NotebookNote[];
  links: NotebookJournalLink[];
}

export function emptyNotebookStore(): NotebookStoreData {
  return { notes: [], links: [] };
}

/* Keying ----------------------------------------------------------------------- */

/** The device key's prefix family — registered for the
 *  sign-out sweep in lib/device-stores.ts (pd_notebook_). */
export const NOTEBOOK_KEY_PREFIX = "pd_notebook_v1:";

export function notebookStorageKey(memberKey: string): string {
  return `${NOTEBOOK_KEY_PREFIX}${memberKey}`;
}

/* Validation (the write allowlist) ---------------------------------------------- */

export const NOTEBOOK_BODY_MAX = 20000;
export const NOTEBOOK_KEY_MAX = 80;
export const NOTEBOOK_LINK_WORDS_MAX = 2000;

function cleanKey(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (s.length === 0 || s.length > NOTEBOOK_KEY_MAX) return null;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(s)) return null;
  return s;
}

/** The parsed, validated note write the store accepts — an
 *  allowlist, exactly as the retired route's parser shaped it:
 *  only unit, promptKey, kind, body can ever arrive. */
export interface ParsedNotebookNote {
  unit: string;
  promptKey: string;
  kind: NotebookNoteKind;
  body: string;
}

export function parseNotebookNote(body: unknown): ParsedNotebookNote | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  const unit = cleanKey(b.unit);
  const promptKey = cleanKey(b.promptKey);
  const kind = b.kind === "draw" ? "draw" : b.kind === "text" ? "text" : null;
  if (!unit || !promptKey || !kind) return null;
  if (typeof b.body !== "string") return null;
  const text = b.body.trim();
  if (text.length === 0 || text.length > NOTEBOOK_BODY_MAX) return null;
  return { unit, promptKey, kind, body: text };
}

/** The parsed, validated link write — ONE journal entry per
 *  tick: a single entry reference + the member's own words.
 *  The input shape itself refuses a set: an array, a range, or
 *  a track-wide ask has no parse here. */
export interface ParsedNotebookLink {
  journalEntryId: string;
  ownWords: string;
}

function cleanEntryRef(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (s.length === 0 || s.length > NOTEBOOK_KEY_MAX) return null;
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(s)) return null;
  return s;
}

export function parseNotebookLink(body: unknown): ParsedNotebookLink | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  const journalEntryId = cleanEntryRef(b.journalEntryId);
  if (!journalEntryId) return null;
  if (b.ownWords !== undefined && typeof b.ownWords !== "string") return null;
  const ownWords = (typeof b.ownWords === "string" ? b.ownWords : "").trim();
  if (ownWords.length > NOTEBOOK_LINK_WORDS_MAX) return null;
  return { journalEntryId, ownWords };
}

/* Forms + counts (computed on read, never stored) ------------------------------- */

export function notebookNoteForm(note: NotebookNote): NotebookEntryForm {
  return note.promptKey.startsWith("teach-back") ? "teach-back" : "note";
}

/** Counts only as counts — the ruling's aggregate shape: how
 *  many of each persisted class stand. No other figure is
 *  derivable from the store, and none is stored. */
export interface NotebookCounts {
  notes: number;
  teachBacks: number;
  links: number;
}

export function notebookCounts(data: NotebookStoreData): NotebookCounts {
  let teachBacks = 0;
  for (const n of data.notes) {
    if (notebookNoteForm(n) === "teach-back") teachBacks++;
  }
  return { notes: data.notes.length, teachBacks, links: data.links.length };
}

/* Record validation on read ------------------------------------------------------- */

function cleanStoredNote(v: unknown): NotebookNote | null {
  if (typeof v !== "object" || v === null) return null;
  const r = v as Record<string, unknown>;
  if (typeof r.id !== "string" || r.id.length === 0) return null;
  const unit = cleanKey(r.unit);
  const promptKey = cleanKey(r.promptKey);
  if (!unit || !promptKey) return null;
  if (r.kind !== "text" && r.kind !== "draw") return null;
  if (typeof r.body !== "string" || r.body.length === 0 || r.body.length > NOTEBOOK_BODY_MAX) {
    return null;
  }
  if (typeof r.createdAt !== "string" || typeof r.updatedAt !== "string") return null;
  return {
    id: r.id,
    unit,
    promptKey,
    kind: r.kind,
    body: r.body,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

function cleanStoredLink(v: unknown): NotebookJournalLink | null {
  if (typeof v !== "object" || v === null) return null;
  const r = v as Record<string, unknown>;
  if (typeof r.id !== "string" || r.id.length === 0) return null;
  const journalEntryId = cleanEntryRef(r.journalEntryId);
  if (!journalEntryId) return null;
  if (typeof r.ownWords !== "string" || r.ownWords.length > NOTEBOOK_LINK_WORDS_MAX) {
    return null;
  }
  if (typeof r.createdAt !== "string" || typeof r.updatedAt !== "string") return null;
  return {
    id: r.id,
    journalEntryId,
    ownWords: r.ownWords,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

/** Parse a raw stored record into the store's shape: records
 *  that fail validation are dropped, never repaired into
 *  content (a corrupt record reads as absent, not as a
 *  manufactured note). A non-object / unparseable raw answers
 *  an empty store — the device simply holds nothing yet. */
export function parseNotebookStoreData(raw: string | null): NotebookStoreData {
  if (!raw) return emptyNotebookStore();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyNotebookStore();
  }
  if (typeof parsed !== "object" || parsed === null) return emptyNotebookStore();
  const p = parsed as Record<string, unknown>;
  const notes = Array.isArray(p.notes)
    ? p.notes.map(cleanStoredNote).filter((n): n is NotebookNote => n !== null)
    : [];
  const links = Array.isArray(p.links)
    ? p.links.map(cleanStoredLink).filter((l): l is NotebookJournalLink => l !== null)
    : [];
  return { notes, links };
}

/* Pure store verbs (storage-free — the smoke proves these) ----------------------- */

function mintId(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  return `${prefix}_${rand}`;
}

/** Save one prompt's note: one note stands per (unit, prompt) —
 *  saving again edits it in place (the Stage 1 goal is re-read
 *  and edited at Stage 8 as the same note). Returns the new
 *  store + the standing note. */
export function standNotebookNote(
  data: NotebookStoreData,
  parsed: ParsedNotebookNote,
  now: string,
): { data: NotebookStoreData; note: NotebookNote } {
  const i = data.notes.findIndex(
    (n) => n.unit === parsed.unit && n.promptKey === parsed.promptKey,
  );
  if (i >= 0) {
    const note: NotebookNote = {
      ...data.notes[i],
      kind: parsed.kind,
      body: parsed.body,
      updatedAt: now,
    };
    const notes = [...data.notes];
    notes[i] = note;
    return { data: { ...data, notes }, note };
  }
  const note: NotebookNote = {
    id: mintId("ntb"),
    unit: parsed.unit,
    promptKey: parsed.promptKey,
    kind: parsed.kind,
    body: parsed.body,
    createdAt: now,
    updatedAt: now,
  };
  return { data: { ...data, notes: [...data.notes, note] }, note };
}

export function removeNotebookNote(
  data: NotebookStoreData,
  id: string,
): NotebookStoreData {
  return { ...data, notes: data.notes.filter((n) => n.id !== id) };
}

/** Add ONE journal link — the member's individual tick. One
 *  link stands per journal entry: ticking the same entry again
 *  edits its own-words in place. There is no multi-entry verb. */
export function addNotebookJournalLink(
  data: NotebookStoreData,
  parsed: ParsedNotebookLink,
  now: string,
): { data: NotebookStoreData; link: NotebookJournalLink } {
  const i = data.links.findIndex((l) => l.journalEntryId === parsed.journalEntryId);
  if (i >= 0) {
    const link: NotebookJournalLink = {
      ...data.links[i],
      ownWords: parsed.ownWords,
      updatedAt: now,
    };
    const links = [...data.links];
    links[i] = link;
    return { data: { ...data, links }, link };
  }
  const link: NotebookJournalLink = {
    id: mintId("nbl"),
    journalEntryId: parsed.journalEntryId,
    ownWords: parsed.ownWords,
    createdAt: now,
    updatedAt: now,
  };
  return { data: { ...data, links: [...data.links, link] }, link };
}

export function removeNotebookJournalLink(
  data: NotebookStoreData,
  id: string,
): NotebookStoreData {
  return { ...data, links: data.links.filter((l) => l.id !== id) };
}

/** The member's notes grouped by unit, units in first-written
 *  order, notes in first-written order within a unit — the
 *  Notebook face's read shape, computed on read, never stored. */
export function groupNotebookNotes(
  notes: NotebookNote[],
): { unit: string; notes: NotebookNote[] }[] {
  const order: string[] = [];
  const byUnit = new Map<string, NotebookNote[]>();
  for (const n of notes) {
    if (!byUnit.has(n.unit)) {
      byUnit.set(n.unit, []);
      order.push(n.unit);
    }
    byUnit.get(n.unit)!.push(n);
  }
  return order.map((unit) => ({ unit, notes: byUnit.get(unit)! }));
}

/* The device seam (client-only) --------------------------------------------------- */

function deviceStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

/** The raw stored string for this member on this device — the
 *  read the faces mirror through useSyncExternalStore. Null
 *  answers BOTH "nothing stored" and "storage refuses"; the
 *  availability probe below separates the two. */
export function readNotebookRaw(memberKey: string): string | null {
  const s = deviceStorage();
  if (!s) return null;
  try {
    return s.getItem(notebookStorageKey(memberKey));
  } catch {
    return null;
  }
}

/** Whether this device's storage can hold the Notebook at all
 *  (present + writable). False is the faces' no-device-storage
 *  state: storage disabled, blocked, or full. */
export function notebookStorageAvailable(): boolean {
  const s = deviceStorage();
  if (!s) return false;
  const probe = "pd_notebook_probe";
  try {
    s.setItem(probe, "1");
    s.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

/** Load this member's store from the device. Null = the
 *  storage refuses (the unavailable state); an absent key is
 *  an EMPTY store, not an unavailable one. */
export function loadNotebookStore(memberKey: string): NotebookStoreData | null {
  const s = deviceStorage();
  if (!s) return null;
  try {
    return parseNotebookStoreData(s.getItem(notebookStorageKey(memberKey)));
  } catch {
    return null;
  }
}

/** Persist the store to the device. False = the write did not
 *  land (storage refused, full, or silently dropped) — never a
 *  fake success. CX3b successor row2: success requires a verified
 *  readback byte-identical to the payload written; a silent-drop
 *  setItem answers false, so callers keep the prior record in the
 *  UI and speak failure honestly instead of announcing removal. */
export function saveNotebookStore(memberKey: string, data: NotebookStoreData): boolean {
  const s = deviceStorage();
  if (!s) return false;
  try {
    const payload = JSON.stringify(data);
    s.setItem(notebookStorageKey(memberKey), payload);
    return s.getItem(notebookStorageKey(memberKey)) === payload;
  } catch {
    return false;
  }
}

/* Export (printable-first, file-second — from the device store only) -------------- */

/** The export's plain-text rendering of the member's own store:
 *  their notes in unit order, their teach-backs among them,
 *  their journal links as REFERENCES (id + their own words —
 *  never journal text, which this store does not hold). The
 *  print face renders the same content as a document. */
export function notebookExportText(data: NotebookStoreData): string {
  const lines: string[] = ["Your Notebook — The Prevention Desk", ""];
  for (const g of groupNotebookNotes(data.notes)) {
    lines.push(`## ${g.unit}`);
    for (const n of g.notes) {
      const form = notebookNoteForm(n) === "teach-back" ? " (teach-back)" : "";
      lines.push(`### ${n.promptKey}${form} — ${n.createdAt.slice(0, 10)}`);
      lines.push(n.kind === "draw" ? "[drawing note — strokes as drawn in the Notebook]" : n.body);
      lines.push("");
    }
  }
  if (data.links.length > 0) {
    lines.push("## Linked miss-journal entries (references only)");
    for (const l of data.links) {
      lines.push(`- journal entry ${l.journalEntryId}${l.ownWords ? ` — ${l.ownWords}` : ""}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

/* The U-4 combined wording (ADOPTED, Eric's ruling, Nov 5, 2026) -----------------
 * The member-facing statement of the U-4 boundary, adopted whole
 * as PLI checked it (the distinguishing clause — the Notebook's
 * device-only posture — in place in paragraph 2). Two homes, ruled
 * Nov 5, 2026: the Notebook home prints all three paragraphs in
 * full, in order; the export screen prints paragraph 3 only.
 * Settings is not a home. This wording is a SEPARATE placement
 * from NOTEBOOK_FENCE_LINE above — the two never merge. The text
 * below is byte-exact as adopted; do not reword. */

export const NOTEBOOK_U4_WORDING: readonly [string, string, string] = [
  "Your study activity lives on your account. Your answers, sets, decks, guides, and plans travel with you from phone to laptop, and they're saved to your account when you sync.",
  "Your Notebook lives on this device only. Your notes, your links to your miss journal — the journal itself stays under its own wall, and your teach-back entries stay here — we don't keep a copy, and they don't travel to your other devices on their own.",
  "Your export is your copy. You can take a printable summary of your Notebook, and then a file, whenever you choose. If this device is lost, the export you kept is the way your Notebook comes back — we can't restore it for you.",
];

/** Paragraph 3 alone — the export screen's paragraph. */
export const NOTEBOOK_U4_EXPORT_PARAGRAPH: string = NOTEBOOK_U4_WORDING[2];
