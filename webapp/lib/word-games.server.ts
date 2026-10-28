/**
 * Word Games — SERVER-ONLY data + engines (Crossword № 1 + № 2 and the
 * daily Word Search), ported verbatim-faithful from the retired site
 * tree's files/site/games.html (Site-Tree Migration follow-on: the
 * Crossword + Word Search migration, Oct 22, 2026).
 *
 * Port sources (extracted programmatically from games.html — no hand
 * transcription; deep-equality with the source literals is proven in
 * the migration record's grid recompute):
 *   CW     sha256 14aceb30863262b777809a8b4f795ba0828f0e52362a49e93a1b06081de12c05
 *   CW2    sha256 acca0dc2ce9f1f121bcbec20aaf19eac0340f8959eaf239308cf948a0d370f08
 *   WSBANK sha256 b879ea9e101d5ae72b084bf6cf1d5ec4c95ba0044d88bcef334848e1046e2d3a
 *   games.html (whole file) sha256 db3f263a736a7b387268e01767a2122c571b71797fe9738bb57ca0afd3a69b0d
 *
 * KEY-HANDLING (Panel P3-7 cure): the full puzzles — grids WITH their
 * solution letters, the word lists, and the word-search placement map —
 * live ONLY in this module. It is imported exclusively by server code
 * (the /lab/word-games page's server gate and /api/games/check). The
 * public projections below are the only shapes that may cross to the
 * client:
 *   - crossword: block pattern + clue numbers + clues + word LENGTHS
 *     (exactly what the printed clue list in the source showed: "clue
 *     (N)"). No solution letter, no answer word, no `grid` string.
 *   - word search: the filled letter grid + the PLACED word list (the
 *     source printed the word list beside the grid — the words are the
 *     hunt, not the key; the key is WHERE they sit, and the placement
 *     map never leaves this module).
 * Checking is server-side, per the estate's quiz pattern (/api/grade,
 * /api/ibc/grade): the client submits entries/endpoints and receives
 * verdicts — never the key. The source engine stored every correct
 * letter on its input (`dataset.ans`); the port has no equivalent.
 *
 * DENOMINATOR CURE (Panel P3-8 cure), named precisely: the source
 * counted "found of WORDS.length" where WORDS was the 8 words DRAWN,
 * but a drawn word whose 300 placement tries all failed never entered
 * `meta` — it stayed in the printed list and in the denominator while
 * being impossible to find, so the board could be silently unwinnable.
 * The cure: buildWordSearch returns `words` = the PLACED words only
 * (the keys of the placement map, in draw order). The public list, the
 * found counter, and the completion test all read that one placed set,
 * so list, denominator, and winnability can never diverge.
 */

export interface CrosswordEntry {
  n: number;
  clue: string;
  word: string;
  row: number;
  col: number;
}

export interface CrosswordPuzzle {
  size: number;
  grid: string[];
  across: CrosswordEntry[];
  down: CrosswordEntry[];
  nums: Record<string, number>;
}

export const CROSSWORD_1: CrosswordPuzzle = {"size":18,"grid":["..S..D........W...","..I..R.P.DELUGE...","FOAM.Y.R......T...","..M..P.E..C...P...",".VENTILATION..I...","..S..P.C..U...P...","..E.VENT.SPANNER..",".......I..L.O...E.",".BACKFLOW.I.Z...M.","...H...N..N.Z...B.","...I......G.LADDER",".TAMPER.....E...R.","...N..............","...E..............","...Y..............","..................","..................",".................."],"across":[{"n":5,"clue":"System that dumps water through every open head at once","word":"DELUGE","row":1,"col":9},{"n":6,"clue":"Blanket laid on a liquid fuel fire to seal in the vapors","word":"FOAM","row":2,"col":0},{"n":8,"clue":"Controlled removal of smoke and heat from a structure","word":"VENTILATION","row":4,"col":1},{"n":9,"clue":"Opening made or used to let smoke and heat escape","word":"VENT","row":6,"col":4},{"n":10,"clue":"Wrench sized for hose couplings, carried in a pocket or on the rig","word":"SPANNER","row":6,"col":9},{"n":13,"clue":"Device that keeps contaminated water from flowing back into the supply","word":"BACKFLOW","row":8,"col":1},{"n":15,"clue":"Portable climbing tool raised to reach upper floors and roofs","word":"LADDER","row":10,"col":12},{"n":16,"clue":"Switch that reports when a control valve is moved from its normal position","word":"TAMPER","row":11,"col":1}],"down":[{"n":1,"clue":"Twin-inlet connection the engine uses to feed a built-in system","word":"SIAMESE","row":0,"col":2},{"n":2,"clue":"Sprinkler piping filled with pressurized air until a head opens","word":"DRYPIPE","row":0,"col":5},{"n":3,"clue":"Sprinkler piping filled with water, ready the moment a head opens","word":"WETPIPE","row":0,"col":14},{"n":4,"clue":"Sprinkler system that needs a detection event before water enters the pipes","word":"PREACTION","row":1,"col":7},{"n":7,"clue":"Fitting that joins two lengths of hose together","word":"COUPLING","row":3,"col":10},{"n":11,"clue":"Tip that shapes the hose stream at the working end","word":"NOZZLE","row":6,"col":12},{"n":12,"clue":"Glowing fragment that can start a new fire well after the main one","word":"EMBER","row":7,"col":16},{"n":14,"clue":"Vertical flue that can carry fire from a fireplace into hidden spaces","word":"CHIMNEY","row":8,"col":3}],"nums":{"0,2":1,"0,5":2,"0,14":3,"1,7":4,"1,9":5,"2,0":6,"3,10":7,"4,1":8,"6,4":9,"6,9":10,"6,12":11,"7,16":12,"8,1":13,"8,3":14,"10,12":15,"11,1":16}};

export const CROSSWORD_2: CrosswordPuzzle = {"size": 18, "grid": ["..............V...", "..............A...", "..............LOAD", "............T.V...", "......DISCHARGE...", "........E...A.....", "........P...V.....", "...D....A.AREA....", "RISER...R...L.....", "...T....A.........", "..DEFLECTOR.......", ".P.C....I.........", ".U.T..W.O.........", ".M.O..A.N.........", ".PERMIT...........", "......C...........", "......H...........", ".................."], "across": [{"n": 2, "clue": "Occupant ___: the people count a space is designed for, from area times a per-person factor", "word": "LOAD", "row": 2, "col": 14}, {"n": 4, "clue": "Final part of the means of egress, ending at the public way: the exit ___", "word": "DISCHARGE", "row": 4, "col": 6}, {"n": 7, "clue": "Fire ___: floor space bounded by fire walls, fire barriers, and exterior walls", "word": "AREA", "row": 7, "col": 10}, {"n": 8, "clue": "Vertical pipe where a sprinkler system's valves, gauges, and alarm devices gather", "word": "RISER", "row": 8, "col": 0}, {"n": 9, "clue": "The sprinkler part the spray pattern forms off - storage stays 18 inches below it", "word": "DEFLECTOR", "row": 10, "col": 2}, {"n": 12, "clue": "Hot work does not start without one - it wraps the job in conditions and a fire watch", "word": "PERMIT", "row": 14, "col": 1}], "down": [{"n": 1, "clue": "The control point that shuts off water to a sprinkler zone", "word": "VALVE", "row": 0, "col": 14}, {"n": 3, "clue": "___ distance: how far an occupant walks to reach an exit", "word": "TRAVEL", "row": 3, "col": 12}, {"n": 5, "clue": "Fire ___ distance: the building-to-lot-line measurement that drives exterior wall ratings", "word": "SEPARATION", "row": 4, "col": 8}, {"n": 6, "clue": "Sensing device that trips the alarm sequence when it sees smoke, heat, or flame", "word": "DETECTOR", "row": 7, "col": 3}, {"n": 10, "clue": "Fire ___: the machine that boosts water pressure for sprinklers and standpipes", "word": "PUMP", "row": 11, "col": 1}, {"n": 11, "clue": "Fire ___: the trained person who stays on scene 30 minutes past the last hot-work spark", "word": "WATCH", "row": 12, "col": 6}], "nums": {"0,14": 1, "2,14": 2, "3,12": 3, "4,6": 4, "4,8": 5, "7,3": 6, "7,10": 7, "8,0": 8, "10,2": 9, "11,1": 10, "12,6": 11, "14,1": 12}};

export const CROSSWORDS: Record<string, CrosswordPuzzle> = {
  cw1: CROSSWORD_1,
  cw2: CROSSWORD_2,
};

/** The Desk glossary bank the daily Word Search draws from (verbatim). */
export const WS_BANK: string[] = ["BACKFLOW", "PREACTION", "SIAMESE", "JOCKEY", "DELUGE", "TAMPER", "NOZZLE", "COUPLING", "SPANNER", "CHIMNEY", "DRYPIPE", "WETPIPE", "GAUGE", "LADDER", "FOAM", "VENT", "EMBER", "FLAME", "HEAT", "FIREESCAPE"];

/* ------------------------------------------------------------------ */
/* Public projections — the ONLY crossword shapes that may serialize.  */
/* ------------------------------------------------------------------ */

export interface PublicCrosswordEntry {
  n: number;
  clue: string;
  length: number;
}

export interface PublicCrossword {
  id: string;
  title: string;
  size: number;
  /** blocks[r][c] === true means the cell is a black square. */
  blocks: boolean[][];
  nums: Record<string, number>;
  across: PublicCrosswordEntry[];
  down: PublicCrosswordEntry[];
  totalWords: number;
}

export function publicCrossword(id: string, p: CrosswordPuzzle, title: string): PublicCrossword {
  return {
    id,
    title,
    size: p.size,
    blocks: p.grid.map((row) => row.split("").map((ch) => ch === ".")),
    nums: p.nums,
    across: p.across.map((e) => ({ n: e.n, clue: e.clue, length: e.word.length })),
    down: p.down.map((e) => ({ n: e.n, clue: e.clue, length: e.word.length })),
    totalWords: p.across.length + p.down.length,
  };
}

/* ------------------------------------------------------------------ */
/* Crossword grading — server-side only.                               */
/* ------------------------------------------------------------------ */

export interface CrosswordGrade {
  /** "r,c" -> "good" | "bad", for every filled-or-answer cell checked. */
  cells: Record<string, "good" | "bad">;
  correctWords: number;
  totalWords: number;
}

/**
 * The source check, moved server-side unchanged in semantics: every
 * cell of every word is compared against the key; a word counts only
 * when ALL its letters are right; the score line is "ok of N words
 * fully correct". `entries` is the client's filled grid as "r,c" ->
 * letter; anything missing or malformed grades as a wrong letter.
 */
export function gradeCrossword(p: CrosswordPuzzle, entries: Record<string, string>): CrosswordGrade {
  const cells: Record<string, "good" | "bad"> = {};
  let ok = 0;
  const run = (e: CrosswordEntry, isDown: boolean) => {
    let good = true;
    for (let i = 0; i < e.word.length; i++) {
      const r = e.row + (isDown ? i : 0);
      const c = e.col + (isDown ? 0 : i);
      const v = (entries[`${r},${c}`] ?? "").toUpperCase();
      if (v === e.word[i]) cells[`${r},${c}`] = "good";
      else {
        cells[`${r},${c}`] = "bad";
        good = false;
      }
    }
    if (good) ok++;
  };
  p.across.forEach((e) => run(e, false));
  p.down.forEach((e) => run(e, true));
  return { cells, correctWords: ok, totalWords: p.across.length + p.down.length };
}

/* ------------------------------------------------------------------ */
/* Word Search — the source generator, verbatim except the cure.       */
/* ------------------------------------------------------------------ */

/** The source's seeded PRNG, verbatim (mulberry-style, games.html). */
function wsRand(seed: number): () => number {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const WS_SIZE = 12;
export const WS_DRAW = 8;

export interface WordSearchBoard {
  /** UTC day number — the source's seed: Math.floor(Date.now()/86400000). */
  day: number;
  size: number;
  /** The filled letter grid (rows of letters). */
  grid: string[][];
  /** PLACED words only — the denominator cure (see header). */
  words: string[];
  /** The placement map — SERVER-ONLY. Never serialize this. */
  meta: Record<string, { r1: number; c1: number; r2: number; c2: number }>;
}

/**
 * Builds the day's board exactly as the source did: seed from the UTC
 * day number, shuffle the bank with the seeded PRNG, draw 8, sort
 * longest-first, place each H-or-V with up to 300 tries against the
 * shared grid, then fill the blanks with seeded random letters.
 * The ONE deliberate change is the denominator cure: the returned
 * `words` list is the placed set (meta keys in draw order), not the
 * drawn set — a word that fails all 300 tries is dropped from the
 * list, the denominator, and the completion test together.
 */
export function buildWordSearch(day: number): WordSearchBoard {
  const rand = wsRand(day);
  const pool = WS_BANK.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = pool[i];
    pool[i] = pool[j];
    pool[j] = t;
  }
  const drawn = pool.slice(0, WS_DRAW).sort((a, b) => b.length - a.length);
  const N = WS_SIZE;
  const g: string[][] = Array.from({ length: N }, () => Array(N).fill(""));
  const meta: WordSearchBoard["meta"] = {};
  drawn.forEach((w) => {
    let placed = false;
    let tries = 0;
    while (!placed && tries < 300) {
      tries++;
      const d = rand() < 0.5 ? "H" : "V";
      const r = Math.floor(rand() * (d === "V" ? N - w.length + 1 : N));
      const c = Math.floor(rand() * (d === "H" ? N - w.length + 1 : N));
      let ok = true;
      for (let i = 0; i < w.length; i++) {
        const rr = r + (d === "V" ? i : 0);
        const cc = c + (d === "H" ? i : 0);
        if (g[rr][cc] !== "" && g[rr][cc] !== w[i]) {
          ok = false;
          break;
        }
      }
      if (ok) {
        for (let i = 0; i < w.length; i++) {
          const rr = r + (d === "V" ? i : 0);
          const cc = c + (d === "H" ? i : 0);
          g[rr][cc] = w[i];
        }
        meta[w] = {
          r1: r,
          c1: c,
          r2: r + (d === "V" ? w.length - 1 : 0),
          c2: c + (d === "H" ? w.length - 1 : 0),
        };
        placed = true;
      }
    }
  });
  const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) if (!g[r][c]) g[r][c] = AZ[Math.floor(rand() * 26)];
  // DENOMINATOR CURE: placed words only, in draw order.
  const words = drawn.filter((w) => w in meta);
  return { day, size: N, grid: g, words, meta };
}

/** The word-search shape that may serialize: grid + placed words. NO meta. */
export function publicWordSearch(board: WordSearchBoard) {
  return { day: board.day, size: board.size, grid: board.grid, words: board.words };
}

/**
 * Server-side find check: the client names a word and the two endpoint
 * cells it clicked (the source's interaction, unchanged); the server
 * compares them against the day's placement map it rebuilt itself.
 */
export function checkWordSearch(
  board: WordSearchBoard,
  word: string,
  r1: number,
  c1: number,
  r2: number,
  c2: number,
): boolean {
  const m = board.meta[word];
  if (!m) return false;
  return m.r1 === r1 && m.c1 === c1 && m.r2 === r2 && m.c2 === c2;
}

/** Today's board (UTC day seed, as the source). */
export function todaysWordSearch(): WordSearchBoard {
  return buildWordSearch(Math.floor(Date.now() / 86400000));
}
