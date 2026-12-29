"use client";

import { useState } from "react";
import type { PublicCrossword } from "@/lib/word-games.server";

/**
 * Word Games player (Crossword + Word Search migration, Oct 22, 2026) —
 * the webapp port of the engines in files/site/games.html.
 *
 * What the client holds (by construction — see lib/word-games.server.ts):
 *   - crosswords: the block pattern, clue numbers, clues, and word
 *     LENGTHS only. No solution letter and no answer word ever reaches
 *     this component: there is no `dataset.ans` equivalent here (the
 *     source engine stored one on every input — Panel P3-7, cured).
 *     "Check answers" POSTs the filled grid to /api/games/check and
 *     paints the server's per-cell verdicts.
 *   - word search: the filled letter grid and the PLACED word list (the
 *     words are the hunt; where they sit is the key, and the placement
 *     map never leaves the server). Clicking a first and last cell
 *     POSTs the candidate to the server, which rebuilds today's board
 *     and answers found / not found. The score denominator is
 *     words.length — the placed set — so it always reads true (Panel
 *     P3-8 denominator cure, applied server-side at board build).
 */

export interface PublicWordSearch {
  day: number;
  size: number;
  grid: string[][];
  words: string[];
}

async function postCheck(body: unknown): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch("/api/games/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */

function Crossword({ puzzle }: { puzzle: PublicCrossword }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [marks, setMarks] = useState<Record<string, "good" | "bad">>({});
  const [score, setScore] = useState<string>("");

  const check = async () => {
    const out = await postCheck({ kind: "crossword", puzzle: puzzle.id, entries: values });
    if (!out) {
      setScore("The check could not reach the Desk — try again.");
      return;
    }
    setMarks((out.cells ?? {}) as Record<string, "good" | "bad">);
    setScore(`${out.correctWords} of ${out.totalWords} words fully correct.`);
  };

  return (
    <div>
      <div style={{ overflowX: "auto" }} role="region" aria-label={puzzle.title} tabIndex={0}>
        <table className="xw">
          <caption className="sr-only">{puzzle.title}</caption>
          <tbody>
            {puzzle.blocks.map((row, r) => (
              <tr key={r}>
                {row.map((block, c) => {
                  if (block) return <td key={c} className="block" />;
                  const key = `${r},${c}`;
                  const num = puzzle.nums[key];
                  return (
                    <td key={c}>
                      <input
                        type="text"
                        autoCapitalize="characters"
                        autoComplete="off"
                        spellCheck={false} autoCorrect="off"
                        maxLength={1}
                        enterKeyHint="next" value={values[key] ?? ""}
                        aria-label={`Row ${r + 1}, column ${c + 1}`}
                        onChange={(e) => {
                          const letter = e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 1);
                          setValues((v) => ({ ...v, [key]: letter }));
                        }}
                        className={marks[key] ?? ""}
                      />
                      {num ? <span className="num">{num}</span> : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <span className="score" role="status" aria-live="polite">{score}</span>
      </p>
      <button className="btn alt" type="button" onClick={check}>
        Check answers
      </button>
      <div className="xw-clues">
        <div>
          <h4>Across</h4>
          {puzzle.across.map((e) => (
            <p key={`a${e.n}`}>
              <b>{e.n}.</b> {e.clue} ({e.length})
            </p>
          ))}
        </div>
        <div>
          <h4>Down</h4>
          {puzzle.down.map((e) => (
            <p key={`d${e.n}`}>
              <b>{e.n}.</b> {e.clue} ({e.length})
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function WordSearch({ board }: { board: PublicWordSearch }) {
  const [sel, setSel] = useState<{ r: number; c: number } | null>(null);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [foundCells, setFoundCells] = useState<Record<string, true>>({});
  const [note, setNote] = useState<string>("");

  const total = board.words.length;

  const click = async (r: number, c: number) => {
    if (!sel) {
      setSel({ r, c });
      return;
    }
    const from = sel;
    setSel(null);
    // The source tried every remaining word against the two clicked
    // endpoints; the port does the same, but the verdict is the
    // server's — the placement map never ships.
    for (const w of board.words) {
      if (foundWords.includes(w)) continue;
      const out = await postCheck({
        kind: "wordsearch",
        word: w,
        from,
        to: { r, c },
      });
      if (out && out.found === true) {
        const cells: Record<string, true> = {};
        // The found word runs straight H or V between the two clicks
        // (the only directions the generator places), so the highlight
        // path is derivable from the endpoints the player chose.
        const dr = Math.sign(r - from.r);
        const dc = Math.sign(c - from.c);
        let rr = from.r;
        let cc = from.c;
        for (let i = 0; i < w.length; i++) {
          cells[`${rr},${cc}`] = true;
          rr += dr;
          cc += dc;
        }
        setFoundCells((prev) => ({ ...prev, ...cells }));
        const next = [...foundWords, w];
        setFoundWords(next);
        setNote(
          `${next.length} of ${total} found.` +
            (next.length === total ? " Full board — nice hunting." : ""),
        );
        return;
      }
    }
    setNote(`${foundWords.length} of ${total} found.`);
  };

  return (
    <div>
      <div style={{ overflowX: "auto" }} role="region" aria-label="Word search grid" tabIndex={0}>
        <table className="ws">
          <caption className="sr-only">Word search grid</caption>
          <tbody>
            {board.grid.map((row, r) => (
              <tr key={r}>
                {row.map((ch, c) => {
                  const isSel = sel !== null && sel.r === r && sel.c === c;
                  const isFound = foundCells[`${r},${c}`];
                  return (
                    <td
                      key={c}
                      className={`${isSel ? "sel" : ""} ${isFound ? "found" : ""}`.trim()}
                    >
                      <button
                        type="button"
                        className="ws-cell"
                        aria-pressed={isSel}
                        aria-label={`Row ${r + 1}, column ${c + 1}, letter ${ch}${isFound ? ", in a found word" : ""}`}
                        onClick={() => void click(r, c)}
                      >
                        {ch}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {board.words.map((w) => (
          <span
            key={w}
            style={{ marginRight: 12 }}
            className={foundWords.includes(w) ? "ws-struck" : undefined}
          >
            {w}
            {foundWords.includes(w) ? <span className="sr-only"> (found)</span> : null}
          </span>
        ))}
      </p>
      <p>
        <span className="score" role="status" aria-live="polite">
          {note || `0 of ${total} found.`}
        </span>
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export default function WordGames({
  crosswords,
  wordSearch,
}: {
  crosswords: PublicCrossword[];
  wordSearch: PublicWordSearch;
}) {
  return (
    <>
      {crosswords.map((p) => (
        <section key={p.id} style={{ marginTop: 30 }}>
          <h2>🧩 {p.title}</h2>
          <Crossword puzzle={p} />
        </section>
      ))}
      <section style={{ marginTop: 30 }}>
        <h2>🔤 Word Search — prevention terms</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          <span className="status">Pathway: Inspector family — Desk glossary terms</span>
        </p>
        <p style={{ maxWidth: 680 }}>
          Terms hide in the grid, across or down — a fresh set drawn from the Desk glossary every
          day. Click a word&apos;s first letter, then its last letter.
        </p>
        <WordSearch board={wordSearch} />
      </section>
    </>
  );
}
