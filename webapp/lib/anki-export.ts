import { shotRank, type MissEntry, type MissStore } from "./missdeck";

/**
 * Anki deck export for the Miss Deck (Idea Run #45, Oct 27, 2026) —
 * RULED CREATE at the seat, Oct 26, 2026: a ONE-WAY export of the
 * member's OWN missed cards only, carrying the Desk's citations and
 * brand. The bank and the scheduling stay home: nothing here reads
 * the question bank, and there is no import path back — what leaves
 * is a static snapshot of the pile as it stands.
 *
 * FORMAT CHOICE (named): a tab-separated text file with Anki file
 * headers (Anki 2.1.54+), per Anki's documented text-import format
 * (docs.ankiweb.net/importing/text-files.html) — NOT a .apkg. The
 * text format is the one whose round-trip this build can PROVE end
 * to end (the harness parses the file back under Anki's own rules —
 * #-lines are comments/directives, fields tab-separated with
 * double-quote escaping — and censuses the card set against the
 * pile). Every field is quote-wrapped with "" escaping, content
 * newlines become <br> under #html:true, so a card's text can carry
 * anything the bank printed without breaking the file's shape.
 *
 * Columns: Front · Back · Tags. The Front is the question with its
 * options; the Back is the correct answer, the SOURCE CHECK
 * rationale and citation exactly as the member saw them graded, and
 * the Desk's name. The global #tags header brands every note; the
 * per-card tags carry cert / domain / miss class.
 */

export interface AnkiCard {
  key: string;
  front: string;
  back: string;
  tags: string;
}

function escHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function tagToken(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_:.\-]/g, "");
}

/** The pile's own order — the shot/due/domain order the deck shows. */
export function ankiCardsFor(store: MissStore): AnkiCard[] {
  const entries = Object.keys(store).map((k) => ({ ...store[k], _key: k }));
  entries.sort(
    (a, b) =>
      shotRank(a) - shotRank(b) ||
      (a.due < b.due ? -1 : a.due > b.due ? 1 : a.domain < b.domain ? -1 : 1),
  );
  return entries.map((e) => cardFor(e));
}

function cardFor(e: MissEntry & { _key: string }): AnkiCard {
  const letters = "ABCDEFGH";
  const front = [
    escHtml(e.stem),
    ...e.options.map((o, j) => `${letters[j] ?? `${j + 1}`}. ${escHtml(o)}`),
  ].join("<br>");
  const backParts = [
    `<b>Correct answer: ${letters[e.answerIndex] ?? e.answerIndex + 1}. ${escHtml(
      e.options[e.answerIndex] ?? "",
    )}</b>`,
  ];
  if (e.why) backParts.push(escHtml(e.why));
  if (e.citation) backParts.push(`SOURCE CHECK — ${escHtml(e.citation)}`);
  backParts.push("— The Prevention Desk · Due at the Desk");
  const tags = [
    "prevention-desk",
    "miss-deck",
    `cert::${tagToken(e.cert)}`,
    e.domain ? `domain::${tagToken(e.domain)}` : "",
    `class::${tagToken(e.cls)}`,
  ]
    .filter(Boolean)
    .join(" ");
  return { key: e._key, front, back: backParts.join("<br><br>"), tags };
}

/** Anki text-import field quoting: wrap in double quotes, "" escapes. */
function quoteField(s: string): string {
  return `"${s.replace(/\t/g, " ").replace(/\r?\n/g, "<br>").replace(/"/g, '""')}"`;
}

export const ANKI_EXPORT_FILENAME = "prevention-desk-miss-deck.txt";

/**
 * The whole export file. For an empty pile this is headers only —
 * a valid file with zero notes in it (the deck surface never offers
 * the export on an empty pile; the honest empty state lives there).
 */
export function buildAnkiExportText(store: MissStore): string {
  const cards = ankiCardsFor(store);
  const lines = [
    "# The Prevention Desk — Due at the Desk · your miss pile, exported for Anki. One-way: the scheduling stays at the Desk.",
    "#separator:Tab",
    "#html:true",
    "#notetype:Basic",
    "#deck:The Prevention Desk::Miss Deck",
    "#tags:prevention-desk miss-deck",
    "#columns:Front\tBack\tTags",
    "#tags column:3",
    ...cards.map((c) => [quoteField(c.front), quoteField(c.back), quoteField(c.tags)].join("\t")),
  ];
  return lines.join("\n") + "\n";
}
