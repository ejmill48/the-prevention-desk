import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import {
  CROSSWORDS,
  buildWordSearch,
  checkWordSearch,
  gradeCrossword,
} from "@/lib/word-games.server";

/**
 * Word Games checking (Crossword + Word Search migration, Oct 22, 2026).
 * Server-side, like /api/grade and /api/ibc/grade: the answer keys — the
 * crossword solution grids and the word-search placement map — never
 * leave the server (lib/word-games.server.ts). The client submits its
 * entries (crossword) or a word + the two cells it clicked (word
 * search); the server rebuilds the canonical board and returns
 * verdicts only.
 *
 * Access: the games are PLUS content, mirroring the /lab/word-games
 * page gate exactly — signed-out → 401, signed-in non-PLUS → 403, and
 * neither error body carries any game data.
 *
 * POST { kind: "crossword", puzzle: "cw1" | "cw2",
 *        entries: { "r,c": "A", ... } }
 *   → { correctWords, totalWords, cells: { "r,c": "good" | "bad" } }
 * POST { kind: "wordsearch", word: "TAMPER",
 *        from: { r, c }, to: { r, c } }
 *   → { found: boolean }
 * The word-search day is derived HERE from the server clock (the
 * source's UTC-day seed) — the client cannot name a different board.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json(
      { error: "The word games are PLUS content — sign in with a PLUS account to play." },
      { status: 401 },
    );
  }
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.isPlus) {
    return NextResponse.json(
      { error: "The word games are PLUS content — PLUS members play; this account does not hold PLUS." },
      { status: 403 },
    );
  }

  const { kind, puzzle, entries, word, from, to } = (body ?? {}) as {
    kind?: unknown;
    puzzle?: unknown;
    entries?: unknown;
    word?: unknown;
    from?: unknown;
    to?: unknown;
  };

  if (kind === "crossword") {
    if (typeof puzzle !== "string" || !(puzzle in CROSSWORDS)) {
      return NextResponse.json({ error: "Unknown crossword puzzle." }, { status: 400 });
    }
    if (typeof entries !== "object" || entries === null || Array.isArray(entries)) {
      return NextResponse.json({ error: "entries must be an object of \"r,c\" -> letter." }, { status: 400 });
    }
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(entries as Record<string, unknown>)) {
      if (!/^\d{1,2},\d{1,2}$/.test(k)) continue;
      if (typeof v !== "string") continue;
      const letter = v.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 1);
      if (letter) clean[k] = letter;
    }
    if (Object.keys(clean).length > 400) {
      return NextResponse.json({ error: "Too many entries." }, { status: 400 });
    }
    const grade = gradeCrossword(CROSSWORDS[puzzle], clean);
    return NextResponse.json(grade);
  }

  if (kind === "wordsearch") {
    const cell = (v: unknown): { r: number; c: number } | null => {
      if (typeof v !== "object" || v === null) return null;
      const { r, c } = v as { r?: unknown; c?: unknown };
      if (typeof r !== "number" || typeof c !== "number") return null;
      if (!Number.isInteger(r) || !Number.isInteger(c)) return null;
      if (r < 0 || r > 11 || c < 0 || c > 11) return null;
      return { r, c };
    };
    const f = cell(from);
    const t = cell(to);
    if (typeof word !== "string" || !f || !t) {
      return NextResponse.json({ error: "A word-search check needs a word and two grid cells." }, { status: 400 });
    }
    const board = buildWordSearch(Math.floor(Date.now() / 86400000));
    const found = checkWordSearch(board, word.toUpperCase(), f.r, f.c, t.r, t.c);
    return NextResponse.json({ found, total: board.words.length });
  }

  return NextResponse.json({ error: "Unknown game kind." }, { status: 400 });
}
