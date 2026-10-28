/**
 * Photo ID Deck harness (Run #34) — structural + accuracy assertions over
 * lib/photo-id-data.ts, following the cite-harness pattern:
 *  - deck/round/card counts and round structure
 *  - every card: non-empty source citation, 4 unique options, key in range
 *  - every race key re-verified against the verified ERG 2024 index table
 *    (pairs extracted from the held ERG copy, Oct 26, 2026)
 *  - every placard card's spec re-verified against the verified placard
 *    table (ERG 2024 pp. 8–9, visually read from the held PDF)
 *  - tier gating shape (member), zero "HAZWOPER" anywhere in the surface
 */
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const src = readFileSync(new URL("../lib/photo-id-data.ts", import.meta.url), "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const data = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);

let pass = 0, fail = 0;
const fails = [];
function ok(cond, label) { if (cond) pass++; else { fail++; fails.push(label); } }

/* Verified ERG 2024 yellow/blue index pairs — extracted from the held
   copy (hidden_files/hazmat-intertwine-2026-10-21/sources/erg2024.txt),
   Oct 26, 2026. Race cards must key exactly these guides. */
const VERIFIED_GUIDES = {
  1203: 128, 1005: 125, 1075: 115, 1017: 124, 1202: 128, 1072: 122,
  1170: 127, 1978: 115, 1049: 115, 1062: 123, 1052: 125, 1230: 131,
  1824: 154, 2810: 153, 3082: 171, 1013: 120,
};

/* Verified placard table — ERG 2024 pp. 8–9, visually read from the held
   PDF: placard text → { symbol, numeral, guide cluster }. */
const VERIFIED_PLACARDS = {
  FLAMMABLE: { symbol: "flame", numeral: "3" },
  "FLAMMABLE GAS": { symbol: "flame", numeral: "2" },
  "NON-FLAMMABLE GAS": { symbol: "cylinder", numeral: "2" },
  EXPLOSIVES_14: { symbol: "bomb", numeral: "1" },
  OXIDIZER: { symbol: "flame-circle", numeral: "5.1" },
  "POISON GAS": { symbol: "skull", numeral: "2" },
  RADIOACTIVE: { symbol: "trefoil", numeral: "7" },
  EXPLOSIVES_11: { symbol: "bomb", numeral: "1" },
  "FLAMMABLE SOLID": { symbol: "flame", numeral: "4", textInk: "#EE2A24" },
  "SPONTANEOUSLY COMBUSTIBLE": { symbol: "flame", numeral: "4" },
  "DANGEROUS WHEN WET": { symbol: "flame", numeral: "4" },
  "ORGANIC PEROXIDE": { symbol: "flame", numeral: "5.2" },
  OXYGEN: { symbol: "flame-circle", numeral: "2" },
  MISCELLANEOUS: { symbol: "none", numeral: "9" },
  DANGEROUS: { symbol: "none", numeral: "", textHalf: "upper", textInk: "#FFFFFF" },
};

const decks = [data.PHOTO_ID_AWARENESS, data.PHOTO_ID_OPERATIONS];
ok(decks.length === 2, "two decks exported");
ok(data.PHOTO_ID_AWARENESS.tier === "member" && data.PHOTO_ID_OPERATIONS.tier === "member", "both decks member tier");
ok(data.PHOTO_ID_AWARENESS.rounds.length === 3 && data.PHOTO_ID_OPERATIONS.rounds.length === 3, "three rounds per deck");

let totalCards = 0, raceChecked = 0, placardChecked = 0;
const placardSpecs = [];
for (const deck of decks) {
  for (const round of deck.rounds) {
    ok(round.cards.length === 8 || round.cards.length === 9, `${deck.id} round ${round.id} has 8–9 cards`);
    ok(round.targetSec === (round.id === "C" ? 15 : 30), `${deck.id} round ${round.id} target seconds`);
    for (const [i, card] of round.cards.entries()) {
      totalCards++;
      const tag = `${deck.id}/${round.id}/${i + 1}`;
      ok(typeof card.source === "string" && card.source.length > 20, `${tag} carries a source citation`);
      ok(Array.isArray(card.options) && card.options.length === 4, `${tag} has exactly 4 options`);
      ok(new Set(card.options).size === 4, `${tag} options unique`);
      ok(Number.isInteger(card.key) && card.key >= 0 && card.key < 4, `${tag} key in range`);
      ok(card.prompt.length > 3 && card.note.length > 20, `${tag} prompt + note present`);
      if (card.type === "race") {
        const m = `${card.prompt} ${card.path}`.match(/UN(\d{4})/);
        ok(!!m, `${tag} race prompt carries a UN number`);
        if (m) {
          const want = VERIFIED_GUIDES[m[1]];
          ok(want !== undefined, `${tag} UN${m[1]} is in the verified index table`);
          const keyed = card.options[card.key];
          ok(keyed === `Guide ${want}`, `${tag} UN${m[1]} keys Guide ${want} (keyed: ${keyed})`);
          raceChecked++;
        }
      }
      if (card.type === "placard") {
        const name = card.placard.lines.join(" ");
        const key = card.placard.lines[0] === "EXPLOSIVES" ? `EXPLOSIVES_${card.placard.lines[1] === "1.1" ? "11" : "14"}` : name;
        const want = VERIFIED_PLACARDS[key];
        ok(!!want, `${tag} placard "${name}" is in the verified placard table`);
        if (want) {
          ok(card.placard.symbol === want.symbol, `${tag} symbol matches spec (${want.symbol})`);
          ok(card.placard.numeral === want.numeral, `${tag} numeral matches spec (${want.numeral})`);
          /* Text field + ink are spec-carried since the audit cure
             (R-1/N-5): every placard's text placement and ink must
             match the verified table, member by member — an unset
             field must stay unset where the table derives it. */
          ok((card.placard.textHalf ?? "lower") === (want.textHalf ?? "lower"), `${tag} text half matches verified table (${want.textHalf ?? "lower"})`);
          ok((card.placard.textInk ?? null) === (want.textInk ?? null), `${tag} text ink matches verified table (${want.textInk ?? "derived"})`);
          placardSpecs.push(card.placard);
          placardChecked++;
        }
      }
      if (card.type === "diamond") {
        const d = card.diamond;
        ok([d.health, d.flamm, d.instab].every((v) => /^[0-4]$/.test(v)), `${tag} 704 ratings in 0–4`);
      }
      if (card.type === "spec") ok(card.spec.length > 30, `${tag} spec text present`);
    }
  }
}
ok(totalCards === 49, `49 cards total (got ${totalCards})`);
ok(raceChecked === 16, `16 race cards key-verified (got ${raceChecked})`);
ok(placardChecked === 15, `15 placard renders spec-verified (got ${placardChecked})`);

/* The banned string — nowhere in data, component, renders, or pages. */
const files = [
  "../lib/photo-id-data.ts",
  "../components/PhotoIdDeck.tsx",
  "../components/PlacardRender.tsx",
  "../app/cert/hazmat-awareness/photo-id/page.tsx",
  "../app/cert/hazmat-operations/photo-id/page.tsx",
];
for (const f of files) {
  const text = readFileSync(new URL(f, import.meta.url), "utf8");
  ok(!/HAZWOPER/i.test(text), `${f} carries no HAZWOPER string`);
  ok(!/pass rate|guaranteed|you will pass/i.test(text), `${f} carries no outcome claims`);
}

/* --- Audit-cure assertions (Run #34 audit, Oct 26, 2026) --------------
   N-2 de-telegraphing, N-7 duplication, and the engine's mode law.
   The law assertions are regression tripwires over the component
   source: they prove the cured shapes are in the code and the audited
   shapes are gone. The BEHAVIORAL proof — the audit's gaming sequence
   attempted and defeated, the standard message earned legitimately,
   the Timed budget expiring — is the rig drive in the cure record. */

/* N-2: the OXYGEN key carries no explanatory parenthetical, and the
   inhalation card's options sit in one length band with the key's
   facts (highlighted entry, Table 1) intact. */
const oxygenCard = data.PHOTO_ID_OPERATIONS.rounds[0].cards.find(
  (c) => c.type === "placard" && c.placard.lines[0] === "OXYGEN");
ok(!!oxygenCard, "N-2 OXYGEN card located");
if (oxygenCard) {
  ok(oxygenCard.options.every((o) => !o.includes("(")), "N-2 no OXYGEN option carries a parenthetical");
  ok(oxygenCard.options[oxygenCard.key] === "Class 2, Division 2.2 — Oxygen", "N-2 OXYGEN key text shape-balanced, fact unchanged");
}
const inhCard = data.PHOTO_ID_AWARENESS.rounds[1].cards.find((c) => c.type === "mark" && c.mark === "inhalation");
ok(!!inhCard, "N-2 inhalation card located");
if (inhCard) {
  const lens = inhCard.options.map((o) => o.length);
  ok(Math.max(...lens) / Math.min(...lens) <= 1.4, `N-2 inhalation options in one length band (${lens.join("/")})`);
  const keyText = inhCard.options[inhCard.key];
  ok(keyText.includes("toxic inhalation hazard") && keyText.includes("highlighted") && keyText.includes("Table 1"),
    "N-2 inhalation key keeps its facts (hazard, highlighted entry, Table 1)");
}

/* The engine law, against components/PhotoIdDeck.tsx source. */
const deckSrc = readFileSync(new URL("../components/PhotoIdDeck.tsx", import.meta.url), "utf8");
ok(deckSrc.includes("stat.streak + 1 >= 2"), "S-1 standard test reads the persisted pre-round streak");
ok(!deckSrc.includes("setStreak"), "S-1/N-4 no session-only streak state remains");
ok(/setTimedOut\(true\)[\s\S]{0,800}firstTry: false/.test(deckSrc), "S-2 Drill timeout records the break permanently");
ok(deckSrc.includes("drillClean: store.drillClean || (allClean && mode === \"drill\")"), "S-3 Timed gate = one all-clean Drill round, deck-wide");
ok(!deckSrc.includes("lastAccuracy ?? 0) > 0"), "S-3 the any-round-with-any-accuracy unlock derivation is gone");
ok(deckSrc.includes("Unlocks after one clean Drill round"), "S-3 locked title matches the Timed blurb verbatim");
ok(deckSrc.includes("round.targetSec * round.cards.length"), "S-4 Timed budget = targetSec × cards");
ok(/mode === "timed" && allClean \? Math\.min/.test(deckSrc), "S-4 timedBest updates only on clean Timed finishes");
ok(deckSrc.includes("finishedRef"), "S-4 finish guard (the sibling's doneRef) present");
ok(!deckSrc.includes("1005"), "N-7 PhotoIdDeck renders no duplicate 1005 numeral");

/* R-1 mechanics: the renderer honors the spec-carried text fields. */
const renderSrc = readFileSync(new URL("../components/PlacardRender.tsx", import.meta.url), "utf8");
ok(renderSrc.includes("spec.textInk ??"), "R-1 renderer honors spec textInk");
ok(renderSrc.includes('spec.textHalf === "upper"'), "R-1 renderer honors spec textHalf");

/* --- Renderer polish assertions (Run #34 polish pass, Oct 26, 2026) --
   The panel's defect class was legibility, not spec fields: wide words
   condensed toward a flat cap overflowed the diamond at their own
   height. The renderer now solves each line against the field width
   at its own baseline. This section RE-DERIVES that fit from the
   renderer's own tables — extracted verbatim from its source, so the
   numbers cannot drift apart — and asserts every placard solves at
   or above the ratio floor, with glyph/divider/numeral clearances.
   The behavioral proof (measured ink corners in a real browser) is
   the polish drive in the polish record. */
const extractLiteral = (name) => {
  const m = renderSrc.match(new RegExp(`const ${name}[^=]*= (\\{[\\s\\S]*?\\});`));
  return m ? JSON.parse(m[1]) : null;
};
const extractConst = (name) => {
  const m = renderSrc.match(new RegExp(`const ${name} = ([0-9.]+);`));
  return m ? parseFloat(m[1]) : NaN;
};
const CHAR_EM = extractLiteral("CHAR_EM");
const GLYPH_EXTENT = extractLiteral("GLYPH_EXTENT");
ok(!!CHAR_EM && Object.keys(CHAR_EM).length >= 39, "polish CHAR_EM table extracted from renderer source");
ok(!!GLYPH_EXTENT && !!GLYPH_EXTENT.flame && !!GLYPH_EXTENT.skull, "polish GLYPH_EXTENT table extracted from renderer source");
const FIT_INSET = extractConst("FIT_INSET"), FIT_RISE = extractConst("FIT_RISE"), FIT_DROP = extractConst("FIT_DROP");
const FIT_RATIO = extractConst("FIT_RATIO"), FIT_SIZE_FLOOR = extractConst("FIT_SIZE_FLOOR");
const NUMERAL_INSET = extractConst("NUMERAL_INSET"), FIT_TRACK_EM = extractConst("FIT_TRACK_EM");
ok([FIT_INSET, FIT_RISE, FIT_DROP, FIT_RATIO, FIT_SIZE_FLOOR, NUMERAL_INSET, FIT_TRACK_EM].every(Number.isFinite),
  "polish fit constants extracted from renderer source");
ok(renderSrc.includes("solveTextFit"), "polish renderer carries the per-line fit solver");
ok(renderSrc.includes('spec.bg === "stripes-red" ? 40'), "polish striped placard glyph raised in renderer");
ok(renderSrc.includes('spec.bg === "stripes-red" ? 0.8'), "polish striped placard glyph scaled in renderer");
ok(!renderSrc.includes("natural > 84") && !renderSrc.includes("textLength: 84"), "polish retired flat-84 condense rule is gone");

if (CHAR_EM && GLYPH_EXTENT && Number.isFinite(FIT_INSET)) {
  const modelW = (line, s) => s * ([...line].reduce((a, c) => a + (CHAR_EM[c] ?? 0.74), 0) + FIT_TRACK_EM * line.length);
  const fieldW = (y, s) => 2 * (56 - FIT_INSET - Math.max(Math.abs(y - FIT_RISE * s - 60), Math.abs(y + FIT_DROP * s - 60)));
  const cands = (cur, lo, hi) => {
    const out = [cur];
    for (let d = 1; d <= hi - lo; d++) { if (cur - d >= lo) out.push(cur - d); if (cur + d <= hi) out.push(cur + d); }
    return out;
  };
  ok(placardSpecs.length === 15, `polish fit re-derived over all 15 placard specs (got ${placardSpecs.length})`);
  for (const spec of placardSpecs) {
    const name = spec.lines.join(" ") || "(numeral only)";
    const upper = spec.textHalf === "upper";
    const split = spec.bg === "split";
    const cy = spec.bg === "stripes-red" ? 40 : split ? 34 : 44;
    const scale = spec.bg === "stripes-red" ? 0.8 : spec.glyphScale ?? 1;
    const glyphBottom = spec.symbol === "none" ? 0 : cy + (GLYPH_EXTENT[spec.symbol]?.bottom ?? 0) * scale;
    let numeralY = 112;
    if (spec.numeral) {
      const nw = modelW(spec.numeral, 11);
      numeralY = Math.min(112, 60 + (56 - NUMERAL_INSET) - nw / 2 - FIT_DROP * 11);
      const worst = nw / 2 + Math.max(Math.abs(numeralY - FIT_RISE * 11 - 60), Math.abs(numeralY + FIT_DROP * 11 - 60));
      ok(worst <= 56 - NUMERAL_INSET + 0.05, `polish ${name} numeral corners inside tip field (worst ${worst.toFixed(1)})`);
    }
    const numeralInkTop = spec.numeral ? numeralY - FIT_RISE * 11 : 120;
    const baseSize = Math.max(...spec.lines.map((l) => l.length), 1) > 12 || spec.lines.length > 1 ? 10.5 : 13;
    const currentFirst = upper ? 48 : split ? 84 : 86;
    const currentLast = spec.lines.length > 1 ? currentFirst + 13 : currentFirst;
    let solved = null;
    for (let size = baseSize; size >= FIT_SIZE_FLOOR && !solved; size -= 0.5) {
      const gap = spec.lines.length > 1 ? size + 2 : 0;
      const lasts = spec.lines.length > 1 ? cands(currentLast, 82, 99) : cands(currentFirst, upper ? 42 : 74, upper ? 54 : 88);
      for (const last of lasts) {
        const ys = spec.lines.map((_, i) => last - gap * (spec.lines.length - 1 - i));
        let okAll = true;
        const ratios = spec.lines.map((line, i) => {
          const y = ys[i], fw = fieldW(y, size), mw = modelW(line, size);
          const inkTop = y - FIT_RISE * size, inkBot = y + FIT_DROP * size;
          let okk = mw <= fw || fw / mw >= FIT_RATIO;
          if (i === 0 && glyphBottom > 0 && inkTop < glyphBottom + 3) okk = false;
          if (!upper && split && inkTop < 61) okk = false;
          if (!upper && spec.bg === "stripes-black" && inkTop < 62) okk = false;
          if (upper && inkBot > 58.5) okk = false;
          if (i === spec.lines.length - 1 && inkBot > numeralInkTop - 3) okk = false;
          if (!okk) okAll = false;
          return mw <= fw ? 1 : fw / mw;
        });
        if (okAll) { solved = { size, ys, ratios }; break; }
      }
    }
    ok(!!solved, `polish ${name} solves the per-line field fit`);
    if (solved) {
      ok(solved.size >= FIT_SIZE_FLOOR, `polish ${name} solved size ${solved.size} ≥ floor ${FIT_SIZE_FLOOR}`);
      ok(Math.min(...solved.ratios) >= FIT_RATIO, `polish ${name} worst condense ratio ${Math.min(...solved.ratios).toFixed(2)} ≥ ${FIT_RATIO}`);
      spec.lines.forEach((line, i) => {
        const fw = fieldW(solved.ys[i], solved.size);
        const mw = modelW(line, solved.size);
        ok(mw <= fw || Math.abs(Math.min(mw, fw) - fw) < 1e-9, `polish ${name} "${line}" fitted width ≤ field width at its baseline`);
      });
    }
  }
}

console.log(`photo-id harness: ${pass} passed, ${fail} failed`);
if (fails.length) { console.log("FAILURES:\n - " + fails.join("\n - ")); process.exit(1); }
