// Emblem wiring checker — the placement pass's own guard (Night
// Order, Oct 26, 2026; adoption of record: Eric, Oct 24, 2026).
//
// Static half (always runs): the wiring maps carry the emblems of
// record, the served masters are byte-identical to the adopted
// strikes, the derivative sets exist, and no retired fallback art
// remains in the three desks' rows.
// Driven half (with --drive <baseUrl>): the three desks' heroes
// serve their emblems, no desk serves another desk's emblem, and
// THE SEAL appears on the CFI surface only — never an ICC surface.
//
// CONFORM (seat ruling, Oct 26, 2026 — the CFI desk-slot ruling):
// the CFI desk hero is the DEDICATED COVER (adopted as struck
// Oct 25, 2026; master files/brand/cfi-cover-2026-10-25/
// cfi-cover.png, sha256 bccacc8b…). The Seal left the hero roster:
// it keeps emblem/mark duties only (packet emblem + product-line
// seal, carried in art — not in wiring) and serves as the hero
// nowhere. This checker now guards that state: COVERS + DOORS
// carry the cover for cfi, the served cover is byte-identical to
// its master, and NO app/component/lib file references cfi-seal.
//
// G-14 (Eric's ruling, Oct 29, 2026): the CFI emblem of record is
// Candidate B — the shield (/brand/nfpa-cfi-emblem.png). The
// generic Life Safety Track badge no longer stands for CFI: the
// /products wall tile serves the shield, and this checker guards
// that state on the driven half. The Seal (D-06) is superseded
// as emblem of record; its containment above is unchanged.
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const goalRoot = join(root, "..");
let pass = 0, fail = 0;
const check = (n, c, extra = "") => { c ? pass++ : fail++; console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };
const md5 = (p) => createHash("md5").update(readFileSync(p)).digest("hex");

const EMBLEMS = [
  { slug: "ff1", name: "The Curb", base: "ff1-curb", strike: "ff1-emblem-labeled.png", fullW: 2512 },
  { slug: "ff2", name: "The Command Board", base: "ff2-command-board", strike: "ff2-emblem-labeled.png", fullW: 1920 },
];
const RETIRED = [
  { slug: "ff1", was: "cadet-emblem", where: "TrackCoin ff1 door row" },
  { slug: "ff2", was: "badge-fire-track", where: "TrackCoin ff2 door row" },
  { slug: "cfi", was: "coin-fire", where: "TrackCoin cfi door row" },
];

const certCover = readFileSync(join(root, "components/CertCover.tsx"), "utf8");
const trackCoin = readFileSync(join(root, "components/TrackCoin.tsx"), "utf8");

for (const e of EMBLEMS) {
  check(`${e.slug} COVERS carries ${e.name}`, certCover.includes(`${e.slug}: {`) && certCover.includes(`/brand/${e.base}.png`));
  check(`${e.slug} DOORS carries ${e.name}`, trackCoin.includes(`"/brand/${e.base}.png"`));
  const served = join(root, "public/brand", `${e.base}.png`);
  const strike = join(goalRoot, "files/brand/unique-emblems-2026-10-22/strikes", e.strike);
  check(`${e.base}.png served byte-identical to the adopted strike`, existsSync(served) && md5(served) === md5(strike));
  check(`${e.base} webp set complete`, [480, 768, 1024].every((w) => existsSync(join(root, "public/brand", `${e.base}-${w}.webp`))) && existsSync(join(root, "public/brand", `${e.base}.webp`)));
}
for (const r of RETIRED) {
  const row = new RegExp(`${r.slug}: \\{[^}]*${r.was}`);
  check(`${r.slug}: retired fallback (${r.was}) out of the ${r.where}`, !row.test(trackCoin));
}
// The CFI desk hero (seat ruling, Oct 26, 2026): the dedicated
// cover holds the slot in both wiring maps, the served PNG is
// byte-identical to the adopted master, and its WebP set exists.
{
  check("cfi COVERS carries the dedicated cover", certCover.includes("cfi: {") && certCover.includes("/brand/cfi-cover.png"));
  check("cfi DOORS carries the dedicated cover", trackCoin.includes('"/brand/cfi-cover.png"'));
  const served = join(root, "public/brand", "cfi-cover.png");
  const master = join(goalRoot, "files/brand/cfi-cover-2026-10-25/cfi-cover.png");
  check("cfi-cover.png served byte-identical to the adopted master", existsSync(served) && existsSync(master) && md5(served) === md5(master));
  check("cfi-cover webp set complete", [480, 768, 1024].every((w) => existsSync(join(root, "public/brand", `cfi-cover-${w}.webp`))) && existsSync(join(root, "public/brand", "cfi-cover.webp")));
  check("no hero/door wiring references the Seal (cfi-seal)", !certCover.includes("cfi-seal") && !trackCoin.includes("cfi-seal"));
}
// The Seal's post-ruling containment, statically: its base name
// appears NOWHERE in the app tree's code — its emblem/mark duties
// (packet emblem + product-line seal) are carried in art files,
// never in hero/door wiring.
{
  const { execSync } = await import("node:child_process");
  const hits = execSync(
    `grep -rl 'cfi-seal' "${join(root, "app")}" "${join(root, "components")}" "${join(root, "lib")}" || true`,
    { encoding: "utf8" },
  ).trim().split("\n").filter(Boolean);
  check("cfi-seal referenced nowhere in app/components/lib", hits.length === 0, hits.join(", "));
}

const driveIdx = process.argv.indexOf("--drive");
if (driveIdx > 0) {
  const base = process.argv[driveIdx + 1];
  const heroOf = async (slug) => {
    const res = await fetch(`${base}/cert/${slug}`);
    const html = await res.text();
    return html;
  };
  const pages = {};
  for (const slug of ["cfi", "ff1", "ff2", "fi1", "fi2", "emt"]) {
    pages[slug] = await heroOf(slug);
  }
  for (const e of EMBLEMS) {
    check(`/cert/${e.slug} hero serves ${e.name}`, pages[e.slug].includes(`/brand/${e.base}`));
    for (const other of Object.keys(pages)) {
      if (other !== e.slug) {
        check(`/cert/${other} does NOT serve ${e.name}`, !pages[other].includes(`/brand/${e.base}`));
      }
    }
  }
  // The CFI desk hero at served bytes (seat ruling, Oct 26, 2026):
  // the dedicated cover serves, the Seal serves on NO desk page.
  check("/cert/cfi hero serves the dedicated cover", pages.cfi.includes("/brand/cfi-cover"));
  for (const other of Object.keys(pages)) {
    if (other !== "cfi") {
      check(`/cert/${other} does NOT serve the CFI cover`, !pages[other].includes("/brand/cfi-cover"));
    }
    check(`/cert/${other} does NOT serve the Seal (cfi-seal)`, !pages[other].includes("cfi-seal"));
  }
  const products = await (await fetch(`${base}/products`)).text();
  // The wall's tile contract (Eric's Oct 22, 2026 carve-outs, "these
  // tiles only"): cfi tile → Life Safety Track badge (superseded
  // for cfi by G-14, Oct 29, 2026 — the tile now serves the
  // dedicated CFI shield, Candidate B) · ff2 tile →
  // Fire Track badge · fi1 tile → Training Track badge. The emblems'
  // wall duty flows through the ff1 tile (no carve-out): The Curb
  // serves there via CertCover. The Command Board holds hero/door
  // duty on its desk (asserted above) — the tiles keep Eric's
  // assigned badges, and no emblem leaks onto a tile that is not
  // its own desk's. The Seal holds NO tile duty (Oct 26, 2026).
  check("/products ff1 tile serves The Curb (CertCover)", products.includes("/brand/ff1-curb"));
  check("/products cfi tile serves the G-14 CFI shield (Candidate B)", products.includes("/brand/nfpa-cfi-emblem.png"));
  check("/products carries no generic Life Safety badge standing for CFI (G-14)", !products.includes("/brand/badge-life-safety-track.png"));
  check("/products ff2 tile keeps Eric's Fire Track badge carve-out", products.includes("/brand/badge-fire-track.png"));
  check("/products carries no cfi-seal anywhere (Seal = emblem/mark duty in art only)", !products.includes("cfi-seal"));
}

console.log(`EMBLEM WIRING CHECK: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
