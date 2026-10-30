// Diagnostic Code Enforcement harness (Oct 26, 2026).
// Proves, against the REAL catalog + predicate modules:
//   · the predicate truth table per holder class (empty · bundle-only
//     = the Test 2 negative-control shape · one route · both routes ·
//     expired · not-yet-started · owner full-catalog);
//   · route-level keying (one route's grant never opens the other);
//   · the catalog invariants that keep the two diagnostic entries
//     non-rendering / non-orderable by construction (kind, gate, no
//     cert, no plusPrice, price sentinel, productsForCert exclusion,
//     gift fence).
import { readFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const tr = (f, reps = []) => {
  let js = ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
const typesStubUrl = asUrl(`export {};`);
const certsUrl = asUrl(tr("certs.ts", [['from "./types"', `from "${typesStubUrl}"`]]));
const productsUrl = asUrl(
  tr("products.ts", [
    ['from "./certs"', `from "${certsUrl}"`],
    ['from "./types"', `from "${typesStubUrl}"`],
  ]),
);
const entUrl = asUrl(
  tr("entitlements.ts", [
    ['from "./products"', `from "${productsUrl}"`],
    ['from "./types"', `from "${typesStubUrl}"`],
  ]),
);
const giftsUrl = asUrl(tr("gifts.ts", [['from "./products"', `from "${productsUrl}"`]]));

const P = await import(productsUrl);
const E = await import(entUrl);
const G = await import(giftsUrl);

let pass = 0,
  fail = 0;
const check = (n, c, extra = "") => {
  c ? pass++ : fail++;
  console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`);
};

const NOW = new Date("2026-10-26T12:00:00Z");
const row = (productSlug, over = {}) => ({
  id: `ent-${productSlug}`,
  userId: "u-fixture",
  productSlug,
  source: "admin",
  orderId: null,
  startsAt: "2026-10-20T00:00:00Z",
  expiresAt: null,
  ...over,
});
const can = (list, edition) => E.canAccessDiagnostic(list, edition, NOW);

// ---- Predicate truth table -------------------------------------------
check("empty account: refused (any/2021/2024)", !can([]) && !can([], 2021) && !can([], 2024));
const bundleOnly = [row("all-access"), row("plus-1yr")];
check(
  "Test 2 shape (All-Access + PLUS, no diagnostic): REFUSED everywhere",
  !can(bundleOnly) && !can(bundleOnly, 2021) && !can(bundleOnly, 2024),
);
const only2021 = [row("all-access"), row("plus-1yr"), row("diagnostic-2021")];
check(
  "2021-only holder: any ✓ · 2021 ✓ · 2024 ✗ (route-level keying)",
  can(only2021) && can(only2021, 2021) && !can(only2021, 2024),
);
const only2024 = [row("diagnostic-2024", { source: "purchase", orderId: "PILOT-0007" })];
check(
  "2024-only holder: any ✓ · 2024 ✓ · 2021 ✗ (route-level keying)",
  can(only2024) && can(only2024, 2024) && !can(only2024, 2021),
);
const both = [row("diagnostic-2021"), row("diagnostic-2024")];
check("both routes (Test 1 / Test 3 grant shape): admitted everywhere", can(both) && can(both, 2021) && can(both, 2024));
const expired = [row("diagnostic-2021", { expiresAt: "2026-10-25T00:00:00Z" })];
check("expired 2021 grant: refused", !can(expired) && !can(expired, 2021));
const future = [row("diagnostic-2021", { startsAt: "2026-11-01T00:00:00Z" })];
check("not-yet-started 2021 grant: refused", !can(future) && !can(future, 2021));
const owner = P.PRODUCTS.map((p) => row(p.slug));
check("owner full-catalog shape: admitted everywhere", can(owner) && can(owner, 2021) && can(owner, 2024));
check(
  "slug map: diagnosticSlugForEdition(2021/2024)",
  E.diagnosticSlugForEdition(2021) === "diagnostic-2021" &&
    E.diagnosticSlugForEdition(2024) === "diagnostic-2024",
);

// ---- Catalog invariants ----------------------------------------------
const diag = P.PRODUCTS.filter((p) => p.kind === "diagnostic");
check("catalog carries exactly 2 diagnostic entries", diag.length === 2, `(${diag.map((d) => d.slug).join(", ")})`);
check(
  "both entries: price 0 sentinel · gated pilot-path · no cert · no plusPrice",
  diag.every(
    (d) => d.price === 0 && d.gated === "pilot-path" && d.cert === undefined && d.plusPrice === undefined,
  ),
);
const certSlugs = ["ff1", "ff2", "fi1", "fi2", "cfi", "emt"];
check(
  "productsForCert excludes both slugs on every cert shelf",
  certSlugs.every((c) =>
    P.productsForCert(c).every((p) => p.slug !== "diagnostic-2021" && p.slug !== "diagnostic-2024"),
  ),
);
check(
  "gift fence: neither diagnostic slug is giftable",
  G.isGiftableProduct("diagnostic-2021") === false && G.isGiftableProduct("diagnostic-2024") === false,
);
check(
  "gift fence regression: a normal packet stays giftable",
  G.isGiftableProduct("fi1-guide") === true,
);
check("catalog size = 42 (47 − the 5 retired BYOB entries — Pricing Simplification Move 3, Oct 28, 2026)", P.PRODUCTS.length === 42, `(${P.PRODUCTS.length})`);

console.log(`\ndiagnostic-enforcement harness: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
