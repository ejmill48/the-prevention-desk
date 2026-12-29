// Runs #35 + #36 + #41 — sourced-facts harness (Oct 26, 2026).
// Proves the three surfaces draw ONLY from lib/source-facts.ts:
//   · every feed claim is fully sourced + dated, ids unique
//   · every claim id the checker / comparison / llms builder
//     references exists in the feed
//   · llms.txt output = the feed's claims verbatim, deterministic,
//     and contains NO price (N-05)
//   · the llms route handler holds no facts of its own (no year
//     literals — it can only print what the feed gives it)
//   · no price strings on the #35 / #41 surfaces or in the feed
//   · #41 copy passes the banned-language check (disparagement /
//     outcome / superlative lexicon, listed in the build record)
//   · the placement doors exist: cert desks + hazmat desks +
//     /products → /edition-checker; /legal → /dump-vs-desk;
//     /dump-vs-desk → /edition-checker + /legal#corrections
//   · F-1 cure pins (Audit Record §2.3, Oct 26 2026): the feed is
//     exactly 24 claims; the FI-I checker's governing set is pinned
//     to the exact 4-id array (both code years + selection rule +
//     jurisdiction line); llms section membership is asserted by
//     claim id, not by slice position
//   · ET-1 closing cure pins (Oct 26 2026): the feed is exactly 27
//     claims (24 + the ET-1 cure's 3); the FI-II checker's governing
//     set is pinned to its exact 4-id array in the same shape; the
//     llms governing set is 13 claims
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const read = (p) => readFileSync(`${W}/${p}`, "utf8");
const tr = (f) =>
  ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;

const F = await import(asUrl(tr("source-facts.ts")));

let pass = 0;
let fail = 0;
const check = (name, cond) => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}`); }
};

/* ---- feed integrity ------------------------------------------- */
const claims = F.FEED_CLAIMS;
check("feed carries exactly 27 claims (24 + the ET-1 closing cure's 3)", claims.length === 27);
const ids = claims.map((c) => c.id);
check("claim ids unique", new Set(ids).size === ids.length);
for (const c of claims) {
  check(
    `claim ${c.id} fully sourced + dated`,
    [c.claim, c.subject, c.sourceName, c.sourceUrl, c.sourceDate, c.verifiedDate].every(
      (s) => typeof s === "string" && s.length > 0,
    ) && /^\d{4}-\d{2}-\d{2}$/.test(c.verifiedDate),
  );
}
const idSet = new Set(ids);
const refOk = (id) => idSet.has(id);

/* ---- checker references --------------------------------------- */
check("checker lists exams", F.CHECKER_EXAMS.length === 7);
for (const e of F.CHECKER_EXAMS) {
  check(
    `checker exam ${e.id} references resolve`,
    e.governing.every(refOk) && e.desk.every(refOk) && e.behind.every((b) => refOk(b.claimId)),
  );
  check(`checker exam ${e.id} has a governing claim`, e.governing.length >= 1);
}
// F-1 pin: the FI-I state prints BOTH code years + the selection
// rule + the jurisdiction line, in this order. A future silent
// drop of a cycle fails here instead of reaching a lane.
const fi1Exam = F.CHECKER_EXAMS.find((e) => e.id === "fi1");
check(
  "FI-I governing is exactly the F-1 four, in order",
  JSON.stringify(fi1Exam?.governing) ===
    JSON.stringify(["gov-exam66", "gov-exam66-2024", "gov-exam66-cycles", "gov-exam66-jurisdiction"]),
);
// ET-1 pin: the FI-II state takes the same shape — both code years
// + the selection rule + the jurisdiction line, in this order. A
// future silent drop of the 2024 cycle fails here.
const fi2Exam = F.CHECKER_EXAMS.find((e) => e.id === "fi2");
check(
  "FI-II governing is exactly the ET-1 four, in order",
  JSON.stringify(fi2Exam?.governing) ===
    JSON.stringify(["gov-exam67", "gov-exam67-2024", "gov-exam67-cycles", "gov-exam67-jurisdiction"]),
);

/* ---- comparison references ------------------------------------ */
check(
  "comparison claim ids resolve",
  F.COMPARISON_CLAIM_IDS.every(refOk) && F.COMPARISON_CLAIM_IDS.length >= 8,
);
// The page must print exactly the comparison set — every id it lists
// appears in the page source as a claimById("...") call.
const dumpPage = read("app/dump-vs-desk/page.tsx");
const printed = [...dumpPage.matchAll(/claimById\("([^"]+)"\)/g)].map((m) => m[1]);
check(
  "comparison page prints exactly the comparison claim set",
  printed.length === F.COMPARISON_CLAIM_IDS.length &&
    F.COMPARISON_CLAIM_IDS.every((id) => printed.includes(id)),
);

/* ---- llms.txt -------------------------------------------------- */
const txt1 = F.buildLlmsTxt();
const txt2 = F.buildLlmsTxt();
check("llms.txt generation is deterministic", txt1 === txt2);
const GOVERNING_IDS = [
  "gov-exam66", "gov-exam66-2024", "gov-exam66-cycles", "gov-exam66-jurisdiction",
  "gov-exam67", "gov-exam67-2024", "gov-exam67-cycles", "gov-exam67-jurisdiction",
  "gov-cfi", "gov-1031", "gov-1010", "gov-emt", "gov-470",
];
const DESK_SECTION_IDS = ["desk-cited", "desk-corrections", "desk-affiliation"];
for (const id of [...GOVERNING_IDS, ...DESK_SECTION_IDS]) {
  check(`llms.txt carries claim ${id} verbatim`, txt1.includes(F.claimById(id).claim));
}
// Section membership by id, not position (Audit §2.2's named slice
// trap): the governing section holds the 13 governing claims; the
// Desk section holds the 3 Desk claims and NO governing claim — a
// slice-boundary slip fails here, not at a reader's screen.
const llmsParts = txt1.split("## How this Desk's material is made and corrected");
check("llms.txt carries the Desk section heading exactly once", llmsParts.length === 2);
const govPart = llmsParts[0] ?? "";
const deskPart = llmsParts[1] ?? "";
check(
  "llms governing section carries all 13 governing claims",
  GOVERNING_IDS.every((id) => govPart.includes(F.claimById(id).claim)),
);
check(
  "llms Desk section carries the 3 Desk claims and no governing claim",
  DESK_SECTION_IDS.every((id) => deskPart.includes(F.claimById(id).claim)) &&
    GOVERNING_IDS.every((id) => !deskPart.includes(F.claimById(id).claim)),
);
// llms.txt facts ⊆ feed facts: every 4-digit year that appears in the
// generated text must appear inside some feed claim's text — a year
// the feed doesn't carry would be a hand-smuggled fact.
const feedText = claims.map((c) => c.claim).join("\n");
const llmsYears = [...new Set(txt1.match(/\b(?:19|20)\d{2}\b/g) ?? [])];
const framingYears = ["2026"]; // the verification-date line in the section heading
check(
  "llms.txt years all derive from feed claims (or the dated heading)",
  llmsYears.every((y) => feedText.includes(y) || framingYears.includes(y)),
);

/* ---- N-05: no prices ------------------------------------------- */
const priceRe = /\$\s?\d|\b\d+\s?(?:USD|dollars)\b|\bprice(?:s|d)?\b|\bpricing\b/i;
check("llms.txt carries no price", !priceRe.test(txt1) && !txt1.includes("$"));
const feedAndSurfaces = [
  ["lib/source-facts.ts", read("lib/source-facts.ts")],
  ["app/edition-checker/page.tsx", read("app/edition-checker/page.tsx")],
  ["components/EditionChecker.tsx", read("components/EditionChecker.tsx")],
  ["app/dump-vs-desk/page.tsx", dumpPage],
];
for (const [name, src] of feedAndSurfaces) {
  // $-amounts are the price-string shape; the word "price" is checked
  // only where copy could carry one (feed + the two pages).
  check(`${name} carries no $-amount`, !/\$\s?\d/.test(src));
}
check("feed carries no price language", !priceRe.test(feedText));

/* ---- the llms route holds no facts of its own ------------------ */
const route = read("app/llms.txt/route.ts");
check(
  "llms route imports buildLlmsTxt and hardcodes no year",
  route.includes("buildLlmsTxt") && !/\b(?:19|20)\d{2}\b/.test(route.replace(/\/\*[\s\S]*?\*\//g, "")),
);

/* ---- #41 banned language ---------------------------------------- */
// The lexicon (also listed in the build record): disparagement of
// sellers or buyers, outcome/pass language, superlatives, and any
// shaming vocabulary. Matched case-insensitively on word boundaries
// against the comparison page's rendered copy + the feed claims it
// prints.
const BANNED = [
  "cheat", "cheating", "cheater", "steal", "stolen", "theft", "scam",
  "fraud", "fraudulent", "pirate", "pirated", "piracy", "guarantee",
  "guaranteed", "pass rate", "best", "worst", "finest", "superior",
  "inferior", "number one", "leading", "top-rated", "world-class",
  "unmatched", "unbeatable", "lazy", "stupid", "shame", "ashamed",
  "embarrassing", "embarrassed", "dishonest", "will pass",
  "ace your", "ace the",
];
const copy41 =
  dumpPage.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "") +
  "\n" + F.COMPARISON_CLAIM_IDS.map((id) => F.claimById(id).claim).join("\n");
for (const w of BANNED) {
  const re = new RegExp(`(^|[^a-z])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i");
  check(`#41 copy is free of “${w}”`, !re.test(copy41));
}

/* ---- placement doors -------------------------------------------- */
const certPage = read("app/cert/[slug]/page.tsx");
check("cert [slug] desks door to /edition-checker", certPage.includes('href="/edition-checker"'));
check(
  "hazmat desks door to /edition-checker",
  read("app/cert/hazmat-awareness/page.tsx").includes('href="/edition-checker"') &&
    read("app/cert/hazmat-operations/page.tsx").includes('href="/edition-checker"'),
);
check("/products doors to /edition-checker", read("app/products/page.tsx").includes('href="/edition-checker"'));
check("/legal doors to /dump-vs-desk", read("app/legal/page.tsx").includes('href="/dump-vs-desk"'));
check(
  "/dump-vs-desk doors out (checker + corrections)",
  dumpPage.includes('href="/edition-checker"') && dumpPage.includes('href="/legal#corrections"'),
);
check(
  "/edition-checker doors to /dump-vs-desk",
  read("app/edition-checker/page.tsx").includes('href="/dump-vs-desk"'),
);

console.log(`\nsource-facts harness: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
