"use client";

/**
 * Code-book chip rows (wiring stage, Oct 25, 2026 — the seven-ruling set
 * of record in files/Code-Book Links - Design Pass - Assembled for
 * Ruling - 2026-10-25.md). Renders the resolver's link outcomes for one
 * citation as SMALL LABEL-ONLY chips: the visible text is exactly the
 * book-edition short form (IFC 2021 · IBC 2021 · IFC 2024); the URL lives
 * behind the label and is never displayed as text (Eric's link-form
 * amendment + "NOT A FULL LINK HYPERLINK" clarification). Section detail
 * stays in the citation itself, which the surface renders as before.
 *
 * Fail-quiet by construction: text outcomes (unverified, unparseable,
 * gated NFPA, missing construction) emit NO chip — the citation stands
 * as text, exactly as it did before this stage. Dual-book segments emit
 * one chip per book (Ruling 4, resolver order). Multi-section outcomes
 * arrive already capped by the resolver (Ruling 5). A PINNED 2024 slot
 * adds its chip after the segment's 2021 chips, with Amendment 4's
 * "— restructured in 2024" as adjacent small text when the slot record
 * carries it — never inside the label. Chips dedupe by URL within the
 * citation (two tables in one section are one door).
 *
 * Placement law lives at the surfaces: post-reveal only on scored
 * surfaces, inline on study surfaces, and FREE surfaces never import
 * this component at all (Ruling 7 — text-only by construction).
 */
import type { CSSProperties } from "react";
import { resolveCitation } from "@/lib/codebook";

/** Pathway accents (discoverability D-2, passed at the seat Oct 25,
 *  2026): the chip takes a 2px left edge in the surface's per-track
 *  accent — the --c-* tokens of record in globals.css. */
const ACCENT_CERTS = new Set([
  "fi1", "fi2", "cfi", "ff1", "ff2", "emt", "hazaw", "hazop", "do",
]);

/** The cert a bank question id belongs to, from the id's own prefix
 *  (fi2-001 → fi2 · ibc-fi1-… → fi1). Null when the id names no bank
 *  family — the chip then keeps its plain edge. */
export function certFromQuestionId(id: string | null | undefined): string | null {
  if (!id) return null;
  const m = id.match(/^(?:ibc-)?([a-z]+\d*)-/);
  return m && ACCENT_CERTS.has(m[1]) ? m[1] : null;
}

interface Chip {
  url: string;
  label: string;
  rung: "section" | "chapter";
  restructured?: boolean;
}

function chipsFor(citation: string): Chip[] {
  const seen = new Set<string>();
  const chips: Chip[] = [];
  for (const seg of resolveCitation(citation)) {
    for (const o of seg.outcomes) {
      if (o.kind !== "link" || seen.has(o.url)) continue;
      seen.add(o.url);
      chips.push({ url: o.url, label: o.label, rung: o.rung });
    }
    const slot = seg.edition2024;
    if (slot?.state === "PINNED" && slot.url && !seen.has(slot.url)) {
      seen.add(slot.url);
      chips.push({ url: slot.url, label: slot.label, rung: "section", restructured: slot.restructured });
    }
  }
  return chips;
}

/** Where a surface family's chips land, counted from the resolver's
 *  own outcomes (distinct doors per citation, as rendered). The
 *  standing note names its landings honestly (F2 settlement, Oct 25,
 *  2026): a chapter-rung chip opens a whole chapter, and the note
 *  says so wherever one stands. */
export interface CodebookLandings {
  section: number;
  chapter: number;
}

export function codebookLandings(
  citations: (string | null | undefined)[],
): CodebookLandings {
  let section = 0;
  let chapter = 0;
  for (const c of citations) {
    if (!c) continue;
    for (const chip of chipsFor(c)) {
      if (chip.rung === "chapter") chapter++;
      else section++;
    }
  }
  return { section, chapter };
}

/** True when the citation yields at least one chip (surfaces use it to
 *  place the standing note at the first chip-bearing citation block). */
export function hasCodebookLinks(citation: string | null | undefined): boolean {
  return !!citation && chipsFor(citation).length > 0;
}

/** The F4 dark-chapter note — PASSED AT THE SEAT (Eric, Oct 25, 2026),
 *  the shorter alternate, verbatim. It renders in the chip row's slot
 *  on a block whose citation resolves to zero links WHILE its surface
 *  family carries at least one chip (the familyHasLinks opt-in): a
 *  dark block among lit siblings explains itself; a surface where
 *  nothing links stays silent (the free-sample posture). Never on a
 *  block with no citation — the note's last sentence leans on it. */
export function DarkChapterNote() {
  return (
    <p className="cb-darknote">
      Book links light up chapter by chapter as each is pinned against the
      publisher&rsquo;s viewer — this chapter isn&rsquo;t pinned yet. Your citation still
      names the place to read.
    </p>
  );
}

export function CitationLinks({
  citation,
  variant = "row",
  noteLandings = null,
  accentCert = null,
  familyHasLinks = false,
}: {
  citation: string | null | undefined;
  /** "row" = its own line under the citation; "inline" = joins the citation line. */
  variant?: "row" | "inline";
  /** Render the standing note with this block, carrying the surface
   *  family's landings (codebookLandings over the family's citations).
   *  The surface passes it for exactly one block — its first
   *  chip-bearing one, decided by position at render (see the note in
   *  the body). */
  noteLandings?: CodebookLandings | null;
  /** The pathway accent for this block's chips (D-2): a cert slug
   *  (fi2, emt, …) or null for the plain edge. */
  accentCert?: string | null;
  /** F4 opt-in: this block's surface family carries at least one chip
   *  somewhere. A zero-link block then renders the dark-chapter note
   *  in its row slot; without the flag the block stays silent. The
   *  inline variant never renders it (its surface places
   *  DarkChapterNote itself, beneath the citation line). */
  familyHasLinks?: boolean;
}) {
  const chips = citation ? chipsFor(citation) : [];
  const has = chips.length > 0;
  // The standing note renders ONLY where the surface passes note — and
  // surfaces decide deterministically at render (the first chip-bearing
  // block, by position), never through a report-back flag: a flag the
  // parent flips in response to this block's own effect unmounts the
  // note on the re-render it causes, and a per-instance latch claims
  // the note on every simultaneously-mounted block. Both failure modes
  // were caught by the Oct 25, 2026 verify drives (note counts 0, then
  // 13, on the same surface); positional decision reads exactly once.
  if (!has) {
    // F4 dark state (row variant only — see the prop note).
    if (citation && familyHasLinks && variant === "row") return <DarkChapterNote />;
    return null;
  }
  const inner = chips.map((c) => (
    <span key={c.url} className="cb-chipwrap">
      <a className="cb-chip" href={c.url} target="_blank" rel="noopener noreferrer">
        {c.label} ↗
        <span className="sr-only">(opens in new tab)</span>
      </a>
      {c.restructured ? <small className="cb-restructured">— restructured in 2024</small> : null}
    </span>
  ));
  const accentStyle: CSSProperties | undefined =
    accentCert && ACCENT_CERTS.has(accentCert)
      ? ({ "--cb-accent": `var(--c-${accentCert})` } as CSSProperties)
      : undefined;
  if (variant === "inline")
    return (
      <span className="cb-inline" style={accentStyle}>
        {" "}
        {inner}
      </span>
    );
  return (
    <>
      <p className="cb-row" style={accentStyle}>
        {/* D-1 (discoverability, passed at the seat Oct 25, 2026): the
            row names its kind before its content. */}
        <span className="cb-lead" aria-hidden="true">
          IN THE BOOK:
        </span>
        {inner}
      </p>
      {noteLandings ? <CodebookNote landings={noteLandings} /> : null}
    </>
  );
}

/** The standing note (design §4.3): once per surface family, at the
 *  first citation block that carries links. ICC wording only while the
 *  NFPA side stays inert behind the Ruling 2 gate.
 *  F2 chain (Oct 25, 2026, logged in full in the wiring verify
 *  record): the original "Section links…" sentence was ruled a
 *  factual inaccuracy wherever a chapter-rung chip stands → the
 *  struck-claim cure ("Links…") → a seat check-off adopting the
 *  struck-claim wording → the rung-naming variant built + proven
 *  under the "Lets fix this" charge → a crossed sequence (revert to
 *  neutral on the check-off, hold at the seat) → SETTLEMENT AT THE
 *  SEAT: the rung-naming below IS the final state. The note names
 *  the landings its own surface actually carries, computed from the
 *  resolver's outcomes; with no landings passed, the struck-claim
 *  wording renders (true at any mix). */
export function CodebookNote({
  landings = null,
}: {
  landings?: CodebookLandings | null;
}) {
  const noun =
    landings && landings.chapter > 0 && landings.section > 0
      ? "Section and chapter links"
      : landings && landings.chapter > 0
        ? "Chapter links"
        : landings && landings.section > 0
          ? "Section links"
          : "Links";
  return (
    <p className="cb-note">
      {noun} open the publisher&rsquo;s own viewer — ICC Digital Codes. The Prevention Desk
      doesn&rsquo;t host code text.
    </p>
  );
}
