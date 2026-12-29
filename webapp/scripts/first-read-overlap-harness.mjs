// First Read, Extended (Run #32) — bank-overlap proof (Oct 26, 2026).
// The doctrine: the method is free, the bank never is — the sibling
// examples must be AUTHORED, never live bank items or paraphrases.
// Proof shape (the parent artifact's verifier method): shared word
// 5-grams between each new example (stem + options) and EVERY bank's
// stems + options + explanations, estate-wide. Any shared 5-gram is
// reported verbatim for adjudication; the pass bar is zero.
import { readFileSync } from "node:fs";

const W = process.cwd();
let pass = 0, fail = 0;
const check = (n, c, x = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${x}`); };

const norm = (s) => s
  .replace(/&ldquo;|&rdquo;/g, '"').replace(/&apos;|&rsquo;/g, "'").replace(/&amp;/g, "&")
  .replace(/<[^>]+>/g, " ").replace(/\{[^}]*\}/g, " ")
  .toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const grams = (s, n) => {
  const w = norm(s).split(" ").filter(Boolean);
  const out = new Set();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
};

const BANKS = ["fi1", "ibc-fi1", "fi2", "ibc-fi2", "cfi", "ff1", "ff2", "emt"];
const bankGrams = new Map(); // gram -> bank id (first holder)
let bankItems = 0;
for (const b of BANKS) {
  try {
    const d = JSON.parse(readFileSync(`${W}/data/questions/${b}.json`, "utf8"));
    const items = Array.isArray(d) ? d : d.questions ?? [];
    bankItems += items.length;
    for (const q of items) {
      const text = [q.stem, ...(q.options ?? []), q.explanation ?? ""].join(" ");
      for (const g of grams(text, 5)) if (!bankGrams.has(g)) bankGrams.set(g, `${b}:${q.id}`);
    }
  } catch { console.log(`(bank ${b} not present, skipped)`); }
}
console.log(`bank corpus: ${bankItems} items · ${bankGrams.size} distinct 5-grams`);

function exampleText(pageFile) {
  const src = readFileSync(`${W}/${pageFile}`, "utf8");
  const em = src.match(/<em>([\s\S]*?)<\/em>/);
  const after = src.slice(src.indexOf("</em>"));
  const opts = after.match(/<p style=\{\{ marginBottom: 0 \}\}>([\s\S]*?)<\/p>/);
  return `${em ? em[1] : ""} ${opts ? opts[1] : ""}`;
}

for (const [label, file] of [
  ["FI-1 code-lookup example", "app/cert/fi1/first-read/page.tsx"],
  ["CFI plans-review example", "app/cert/cfi/first-read/page.tsx"],
]) {
  const text = exampleText(file);
  check(`${label}: stem + options extracted`, norm(text).split(" ").length > 40, `${norm(text).split(" ").length} words`);
  const shared = [...grams(text, 5)].filter((g) => bankGrams.has(g));
  check(`${label}: ZERO shared 5-grams with any bank item`, shared.length === 0,
    shared.slice(0, 3).map((g) => `"${g}" (${bankGrams.get(g)})`).join(" · "));
}

console.log(`\nFIRST-READ OVERLAP: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
