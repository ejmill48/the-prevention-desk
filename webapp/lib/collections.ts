import type { CertSlug } from "./types";

/**
 * Crew-shared collections (FORK-3, ruled Oct 21, 2026) — pure shapes
 * and wire discipline shared by the /api/member/collections routes
 * and the library UI, in the lib/memberdata.ts pattern: the wire is
 * never trusted, junk is dropped field by field, and a pointer is a
 * SHAPE here — the allowlist verdict (does this pointer name a real
 * Desk item?) is server-only work in lib/collections.server.ts,
 * exactly as sanitizeFavoriteKey's catalog check is the favorites
 * boundary.
 *
 * THE RULE THIS MODULE EXISTS TO KEEP: a collection holds POINTERS
 * and member-authored NOTES only — never content. No type in this
 * file has a field that could carry a stem, an option, an excerpt,
 * or any other content byte; the resolved shapes below are the most
 * a collection read may ever return for an item, and they are built
 * server-side per reader (see collections.server.ts).
 */

export type PointerItemType = "library" | "lab" | "question";

/** One pointer, as stored (migration 0022, collection_items). */
export interface CollectionPointer {
  itemType: PointerItemType;
  /** The family's stable id: a library catalog key ("product:fi1-system",
   *  "desk:fi2", …), a Lab activity id, or a bank question id. */
  itemRef: string;
}

/** The pointer's canonical string form — the add-pointer wire shape:
 *  library pointers are their catalog key verbatim; lab and question
 *  pointers carry their family prefix ("lab:ladder", "question:fi1-001"). */
export function pointerKey(p: CollectionPointer): string {
  if (p.itemType === "library") return p.itemRef;
  return `${p.itemType}:${p.itemRef}`;
}

/** F-6 (fix pass): localStorage key for the shelf's per-device
 *  "seen pointer count" map — the collection detail view records
 *  the count a member has seen; the shelf marks what grew since.
 *  Shared here so both clients use the one key. */
export const COLLECTIONS_SEEN_KEY = "pd-collections-seen-v1";

/** FORK-3-A (ruled Oct 21, 2026): the note screen's block message.
 *  Plain about what happened and why, no accusation — the norm is
 *  the member's own words, and a paraphrase or citation always
 *  saves. Shared so every note-write path answers identically. */
export const NOTE_SCREEN_MESSAGE =
  "That note tracks a practice question's wording too closely to save. Collection notes are for your own words — a short paraphrase or the citation works fine.";

/** FORK-3-A: the stated policy, shown at the note editors on the
 *  surface itself (not buried in terms). */
export const NOTE_POLICY_LINE =
  "Notes are your own words for the crew — sum it up, cite the source, don't paste question text. Saves are screened for bank wording.";

const ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

/**
 * Parse a wire pointer into its (type, ref) shape. Shape only:
 *  - "lab:{id}" / "question:{id}" — the id must be a plain identifier;
 *  - anything else is tried as a library catalog key verbatim (the
 *    catalog keys are themselves prefixed: product:/desk:/deck:/…).
 * Returns null for anything malformed. Whether the parsed pointer
 * names a REAL item is decided server-side against the allowlists
 * (LIBRARY_KEYS, LAB_CARDS, the question banks) — never here, so a
 * client-shaped string can never mint a pointer by looking right.
 */
export function parsePointer(raw: unknown): CollectionPointer | null {
  if (typeof raw !== "string") return null;
  const key = raw.trim();
  if (!key || key.length > 120) return null;
  if (key.startsWith("lab:")) {
    const ref = key.slice(4);
    return ID_RE.test(ref) ? { itemType: "lab", itemRef: ref } : null;
  }
  if (key.startsWith("question:")) {
    const ref = key.slice(9);
    return ID_RE.test(ref) ? { itemType: "question", itemRef: ref } : null;
  }
  // Library keys carry a known family prefix and a plain ref; a bare
  // word or a foreign scheme is not a pointer shape at all.
  if (key.includes("://")) return null;
  const m = /^([a-z]+):(.+)$/.exec(key);
  if (!m) return null;
  if (m[1] === "lab" || m[1] === "question") return null; // handled above
  return { itemType: "library", itemRef: key };
}

/* Titles + notes ------------------------------------------------------- */

/** Collection titles: one line, plainly capped (house title discipline). */
export function sanitizeCollectionTitle(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const title = raw.trim().replace(/\s+/g, " ").slice(0, 80);
  return title ? title : null;
}

/** The note cap — mirrors migration 0022's CHECK and the
 *  question_flags.note precedent (member-authored text, length-capped). */
export const COLLECTION_NOTE_MAX = 1000;

/**
 * A member-authored note off the wire. Notes are free text BY the
 * member — sanitized for shape only (string, trimmed, capped), never
 * filtered for content (whether the Desk polices note text is a seat
 * decision, recorded as a fork in the build report — not made here).
 * An empty/blank note sanitizes to null, which is also how a note is
 * cleared.
 */
export function sanitizeCollectionNote(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== "string") return null;
  const note = raw.trim().slice(0, COLLECTION_NOTE_MAX);
  return note ? note : null;
}

/* Stored records (the dev file store's faces of migration 0022) -------- */

export interface CrewRecord {
  id: string;
  sourceOrderId: string;
  buyerUserId: string | null;
  productSlug: string;
  createdAt: string; // ISO
}

export interface CrewMemberRecord {
  crewId: string;
  userId: string;
  entitlementId: string | null;
  role: "buyer" | "member";
  joinedAt: string; // ISO
}

export interface CollectionRecord {
  id: string;
  crewId: string;
  createdBy: string;
  title: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

export interface CollectionItemRecord {
  id: string;
  collectionId: string;
  itemType: PointerItemType;
  itemRef: string;
  /** The author's note on this pointer entry, or null. NOTE SHAPE:
   *  the note belongs to the pointer entry and its one author is
   *  `addedBy` — only they may edit/clear it or remove the entry. */
  note: string | null;
  addedBy: string;
  sort: number;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

/* Wire shapes (what the API returns — pointer-safe by construction) ----- */

export interface CrewMemberView {
  userId: string;
  /** Display name when the profile carries one, else the email. */
  name: string;
  role: "buyer" | "member";
  /** True when this member is the reading member. */
  isYou: boolean;
}

export interface CrewView {
  id: string;
  productSlug: string;
  sourceOrderId: string;
  members: CrewMemberView[];
}

export interface CollectionSummary {
  id: string;
  crewId: string;
  title: string;
  createdBy: string;
  /** The creator's display name (falls back to email). */
  creatorName: string;
  /** True when the reader created this collection (rename/delete). */
  isCreator: boolean;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Pointer-safe question metadata — the ONLY question shape a
 * collection may carry. Assembled server-side from the bank record
 * (id, cert, domain, subsection, cleaned citation). The stem, the
 * options, and the explanation are content: they are not fields of
 * this type, are never read into it, and never cross in a collection
 * response — for entitled readers either (an entitled reader follows
 * the door to the gated surface, which serves content under its own
 * gate, exactly as the library does).
 */
export interface QuestionPointerMeta {
  id: string;
  cert: CertSlug;
  domain: string;
  subsection: string | null;
  citation: string | null;
}

/**
 * One pointer resolved FOR ONE READER. `hasAccess` is the reader's
 * own entitlement verdict, computed server-side at read time:
 *  - entitled → `doors` (the item's normal doors, as the library
 *    renders them) and no catalog link;
 *  - not entitled → NO doors, only `catalogHref` (where the item is
 *    described/sold) plus the pointer-safe metadata. The response
 *    carries zero content bytes for the item in both branches.
 */
export interface ResolvedPointer {
  pointer: CollectionPointer;
  key: string;
  title: string;
  /** Small print under the title (type/cert line, or a question's
   *  domain · subsection). Metadata only. */
  detail: string | null;
  questionMeta: QuestionPointerMeta | null;
  hasAccess: boolean;
  /** "Yours — via …" style label when entitled (null = plain owned /
   *  member shelf), mirroring itemAccess()'s via. */
  via: string | null;
  /** FIX PASS A-1: the item's access shape ("member" / "plus" /
   *  "product") for LIBRARY pointers, null for Lab/question pointers
   *  (their gates are not the library's shape). The detail client
   *  renders the library's exact label set from via + this field —
   *  before this field existed the client could not distinguish a
   *  PLUS-held item from a product-held one and mislabeled both. */
  accessShape: "member" | "plus" | "product" | null;
  /** FORK-3-D (Eric, Oct 24, 2026): the tier named ON THE POINTER'S
   *  FACE at the point of display, for every viewer — a Sim question
   *  pointer reads "Timed Sim — PLUS" whether or not the viewer's
   *  account covers it, so no member discovers the tier by hitting
   *  the wall. Set for Sim question pointers today; null elsewhere
   *  (library pointers already state their tier through via +
   *  accessShape's label set). */
  tierLabel: string | null;
  /** FIX PASS F-3: for a NOT-entitled pointer, the actual boundary
   *  the reader hit, in plain words (different exam / opens with
   *  PLUS / not in your account's system) — composed server-side
   *  from the same verdicts that produced hasAccess. Null when
   *  entitled. "Yet" appears only where the boundary can change. */
  boundary: string | null;
  /** FIX PASS F-4: a non-store door for a NOT-entitled pointer,
   *  where one honestly exists (a question's free sample / Sim
   *  taste), so the catalog link is never the only action offered
   *  on a crewmate's save. Null where no such door exists. */
  sampleDoor: { href: string; label: string } | null;
  doors: { href: string; label: string }[];
  catalogHref: string;
}

export interface CollectionItemView {
  id: string;
  resolved: ResolvedPointer;
  note: string | null;
  addedBy: string;
  /** The adding member's display name (falls back to email). */
  addedByName: string;
  /** True when the reader added this entry (note edit + remove). */
  isMine: boolean;
  createdAt: string;
}

export interface CollectionDetail extends CollectionSummary {
  crew: CrewView;
  items: CollectionItemView[];
}
