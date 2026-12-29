// Verify-and-close #30 + #31 — lib exercise (Oct 26, 2026).
// #30 Crosswords: identity vs the retired source literals (deep-equal),
// grid recompute from entries alone, numbering exactness.
// #31 Word Search: day seeding (deterministic per UTC day, fresh next
// day), quality over a 2,000-day sweep (denominator == placed set,
// every listed word findable by an independent grid scan, no
// silently-unwinnable boards), public projection carries NO meta.
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const GOAL = `${W}/..`;
let js = ts.transpileModule(readFileSync(`${W}/lib/word-games.server.ts`, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const G = await import(`data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`);

let pass = 0, fail = 0;
const check = (n, c, x = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${x}`); };
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function extractLiteral(src, marker, open = "{") {
  const i = src.indexOf(marker); const start = src.indexOf(open, i);
  let depth = 0, inStr = false, esc = false;
  for (let j = start; j < src.length; j++) { const ch = src[j];
    if (inStr) { if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true; else if (ch === open) depth++; else if (ch === (open === "{" ? "}" : "]")) { depth--; if (depth === 0) return src.slice(start, j + 1); } }
  throw new Error("literal: " + marker);
}

// ---- #30 identity: port literals deep-equal the retired source ----
const site = readFileSync(`${GOAL}/files/site/games.html`, "utf8");
const srcCW1 = JSON.parse(extractLiteral(site, "const CW ="));
const srcCW2 = JSON.parse(extractLiteral(site, "const CW2 ="));
const srcBank = JSON.parse(extractLiteral(site, "const WSBANK=", "[").replaceAll("'", '"'));
check("#30 CW1 port deep-equals the retired source literal", deepEq(G.CROSSWORD_1, srcCW1));
check("#30 CW2 port deep-equals the retired source literal", deepEq(G.CROSSWORD_2, srcCW2));
check("#31 WS bank deep-equals the retired source bank (20 terms)", deepEq(G.WS_BANK, srcBank) && G.WS_BANK.length === 20);

// ---- #30 grid recompute from entries alone ----
for (const [name, p, total] of [["CW1", G.CROSSWORD_1, 16], ["CW2", G.CROSSWORD_2, 12]]) {
  const grid = Array.from({ length: p.size }, () => Array(p.size).fill("."));
  let conflicts = 0;
  const put = (e, down) => {
    for (let i = 0; i < e.word.length; i++) {
      const r = e.row + (down ? i : 0), c = e.col + (down ? 0 : i);
      if (grid[r][c] !== "." && grid[r][c] !== e.word[i]) conflicts++;
      grid[r][c] = e.word[i];
    }
  };
  p.across.forEach((e) => put(e, false)); p.down.forEach((e) => put(e, true));
  const rebuilt = grid.map((row) => row.join(""));
  check(`#30 ${name} grid recomputes exactly from entries (0 conflicts)`, deepEq(rebuilt, p.grid) && conflicts === 0);
  const nums = {};
  [...p.across, ...p.down].forEach((e) => { nums[`${e.row},${e.col}`] = e.n; });
  const numKeys = Object.keys(p.nums);
  check(`#30 ${name} numbering exact`, numKeys.length === Object.keys(nums).length && numKeys.every((k) => nums[k] === p.nums[k]));
  check(`#30 ${name} totals ${total} words`, p.across.length + p.down.length === total);
  const pub = G.publicCrossword(name.toLowerCase(), p, "t");
  const pubJson = JSON.stringify(pub);
  check(`#30 ${name} public projection carries NO answer word`,
    [...p.across, ...p.down].every((e) => e.word.length < 4 || !pubJson.includes(`"${e.word}"`)) &&
    !("grid" in pub) && pub.across.every((e) => typeof e.length === "number" && !("word" in e)));
}

// ---- #31 day seeding ----
const TODAY = Math.floor(Date.now() / 86400000);
const b1 = G.buildWordSearch(TODAY), b2 = G.buildWordSearch(TODAY), b3 = G.buildWordSearch(TODAY + 1);
check("#31 same UTC day → identical board (seeded determinism)", deepEq(b1.grid, b2.grid) && deepEq(b1.words, b2.words));
check("#31 next UTC day → a different board", !deepEq(b1.grid, b3.grid));
check("#31 today's board lists 8 placed words", b1.words.length === 8, b1.words.join(" "));

// ---- #31 quality sweep: 2,000 consecutive days ----
function findInGrid(grid, word) {
  const N = grid.length;
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of dirs) {
    let okScan = true;
    for (let i = 0; i < word.length; i++) {
      const rr = r + dr * i, cc = c + dc * i;
      if (rr < 0 || cc < 0 || rr >= N || cc >= N || grid[rr][cc] !== word[i]) { okScan = false; break; }
    }
    if (okScan) return true;
  }
  return false;
}
let denomBad = 0, unfindable = 0, shortDays = 0, totalWords = 0;
for (let d = TODAY - 1000; d < TODAY + 1000; d++) {
  const b = G.buildWordSearch(d);
  if (b.words.length !== Object.keys(b.meta).length) denomBad++;
  if (b.words.length < 8) shortDays++;
  for (const w of b.words) { totalWords++; if (!findInGrid(b.grid, w)) unfindable++; }
  const pub = G.publicWordSearch(b);
  if ("meta" in pub) denomBad++;
}
check("#31 sweep 2,000 days: denominator == placed set on every day", denomBad === 0, `${denomBad} bad`);
check("#31 sweep: every listed word findable by independent scan", unfindable === 0, `${unfindable}/${totalWords}`);
check("#31 sweep: 0 days with placed < drawn (no unwinnable boards)", shortDays === 0, `${shortDays} short days`);

// grading sanity through the lib (the HTTP half proves it over the wire)
const full = {};
const putAll = (p) => { const put = (e, down) => { for (let i = 0; i < e.word.length; i++) full[`${e.row + (down ? i : 0)},${e.col + (down ? 0 : i)}`] = e.word[i]; }; p.across.forEach((e) => put(e, false)); p.down.forEach((e) => put(e, true)); };
putAll(G.CROSSWORD_1);
check("#30 lib grading: full CW1 solve = 16/16", G.gradeCrossword(G.CROSSWORD_1, full).correctWords === 16);
check("#31 lib check: today's placed endpoints found:true; wrong endpoints false",
  b1.words.every((w) => { const m = b1.meta[w]; return G.checkWordSearch(b1, w, m.r1, m.c1, m.r2, m.c2) && !G.checkWordSearch(b1, w, 0, 0, 0, 1); }));

console.log(`\nWORD-GAMES VERIFY (LIB): ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
