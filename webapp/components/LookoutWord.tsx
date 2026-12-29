import { connection } from "next/server";
import glossary from "@/data/glossary.json";
import { qotdDayNumber } from "@/lib/questions";

/**
 * LOOK-OUT — the Desk's daily word, presented plainly (Eric's
 * finding via the seat, Nov 7, 2026: the section served
 * "Still completing — its daily words are in build" meta-copy on
 * a live face; the cure presents the word). The draw mirrors the
 * Daily Size-Up's discipline: a pure function of the UTC day
 * number (qotdDayNumber), so the same word stands everywhere on
 * a given day, rotating through the Desk glossary of record
 * (data/glossary.json — the same bank the Training Lab's daily
 * Word Search draws from). No state, no storage.
 */
export default async function LookoutWord() {
  await connection();
  const date = new Date();
  const terms = glossary as { term: string; definition: string; tested: string }[];
  const idx = ((qotdDayNumber(date) % terms.length) + terms.length) % terms.length;
  const word = terms[idx];
  return (
    <div style={{ maxWidth: 680 }}>
      <p style={{ fontSize: "1.35rem", margin: "4px 0 6px" }}>
        <strong>{word.term}</strong>
      </p>
      <p style={{ color: "var(--slate)", margin: "0 0 6px" }}>{word.definition}</p>
      <p className="fine" style={{ margin: 0 }}>
        Tested: {word.tested}
      </p>
    </div>
  );
}
