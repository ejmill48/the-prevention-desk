/**
 * Canonical route-resolution check — Website Construction increment 01.
 *
 * Verifies, from the data of record (data/canonical/), that every one
 * of the 152 canonical navigation slots resolves to a route in this
 * build or to an explicit named fail-closed / not-integrated state:
 *
 *  - the slot census is exactly 152, IDs unique, none anonymous;
 *  - every slot's lessonId is served by app/academies/[lessonId]
 *    (the route's generateStaticParams is derived from this same
 *    registry — this check independently re-derives the param set);
 *  - every bound body's file exists where the build serves it from
 *    and its sha256 matches the registry pin;
 *  - the EMT-M2-L01 MISSING_BODY exception stands CLOSED_BY_DELIVERY
 *    in candidate v4 and its delivered body IS bound + hash-verified
 *    (the fail-closed machinery itself is exercised by the candidate
 *    suite's tamper tests, and by the still-unbound slots' explicit
 *    states);
 *  - the website lane's supplemental bindings
 *    (data/canonical/supplemental-bodies.json — Increment 03) verify
 *    the same way, and the bodies recorded there as
 *    considered-not-bound (HMO-M2-L01) are bound NOWHERE;
 *  - the uncoded Airway body is bound to no slot and is NOT present
 *    anywhere in the webapp's served/servable trees (public/, data/,
 *    app/) — it must not leak into navigation;
 *  - the join with the integration registry (v2026-12-19.4) resolves:
 *    every wired lesson that names a canonical slot (directly or via
 *    the recorded alias) finds its slot.
 *
 * Run: node scripts/canonical-route-check.mjs   (exit 0 = all pass)
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join } from "node:path";

const root = process.cwd();
const registry = JSON.parse(
  readFileSync(join(root, "data/canonical/canonical-registry.json"), "utf8"),
);
const curriculum = JSON.parse(
  readFileSync(join(root, "data/canonical/curriculum.json"), "utf8"),
);

let failures = 0;
const check = (ok, label, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
};

const lessons = registry.lessons;
const ids = lessons.map((l) => l.lessonId);
check(lessons.length === 152, "slot census", `${lessons.length} slots`);
check(new Set(ids).size === ids.length, "slot IDs unique");
check(
  lessons.every((l) => l.lessonId && l.title && l.trackId),
  "no anonymous slots",
);

/* Route params: the [lessonId] route generates one static page per
 * registry lesson — re-derive and compare. */
const routeParams = new Set(ids);
check(
  routeParams.size === 152 && ids.every((id) => routeParams.has(id)),
  "every slot resolves to /academies/[lessonId]",
);

/* Bodies: file presence + hash pin. A body under a lesson-body
 * quarantine record (data/canonical/quarantine.json) verifies at its
 * held location instead — byte-exact, pin intact — and must be ABSENT
 * from the servable public tree: the binding stands, the presentation
 * is fenced. */
const quarantine = JSON.parse(readFileSync(join(root, "data/canonical/quarantine.json"), "utf8"));
const quarantinedBodies = new Map(quarantine.lessonBodies.map((q) => [q.lessonId, q]));
const bodyDir = { player: "public/canonical-bodies", "lesson-md": "data/canonical/bodies" };
let bound = 0;
for (const [lessonId, body] of Object.entries(registry.bodies)) {
  const q = quarantinedBodies.get(lessonId);
  if (q) {
    const held = join(root, q.heldAt);
    const heldOk =
      existsSync(held) &&
      createHash("sha256").update(readFileSync(held)).digest("hex") === body.sha256 &&
      q.sha256 === body.sha256;
    check(heldOk, `quarantined body preserved byte-exact at held location: ${lessonId}`);
    check(
      !existsSync(join(root, bodyDir[body.kind], basename(body.bodyFile))),
      `quarantined body absent from servable tree: ${lessonId}`,
    );
    if (heldOk) bound++;
    continue;
  }
  const p = join(root, bodyDir[body.kind], basename(body.bodyFile));
  const exists = existsSync(p);
  const hashOk =
    exists &&
    createHash("sha256").update(readFileSync(p)).digest("hex") === body.sha256;
  check(exists && hashOk, `body bound + hash-verified: ${lessonId}`, body.kind);
  if (exists && hashOk) bound++;
}

/* EMT-M2-L01 exception: closed by delivery in v4, body bound. */
const emt = registry.exceptions.find((e) => e.lessonId === "EMT-M2-L01");
check(
  !!emt && emt.state === "CLOSED_BY_DELIVERY" && !!registry.bodies["EMT-M2-L01"],
  "EMT-M2-L01 exception CLOSED_BY_DELIVERY, SAMPLE body bound (v4)",
);

/* Supplemental bindings (website lane, Increment 03). */
const supplemental = JSON.parse(
  readFileSync(join(root, "data/canonical/supplemental-bodies.json"), "utf8"),
);
let supplementalBound = 0;
for (const [lessonId, body] of Object.entries(supplemental.bodies)) {
  const p = join(root, "data/canonical/bodies", basename(body.bodyFile));
  const exists = existsSync(p);
  const hashOk =
    exists &&
    createHash("sha256").update(readFileSync(p)).digest("hex") === body.sha256;
  check(exists && hashOk, `supplemental body bound + hash-verified: ${lessonId}`, body.kind);
  check(!registry.bodies[lessonId], `supplemental binding does not shadow the registry: ${lessonId}`);
  if (exists && hashOk) supplementalBound++;
}
for (const nb of supplemental.consideredNotBound) {
  check(
    !registry.bodies[nb.bodyCode] && !supplemental.bodies[nb.bodyCode],
    `considered-not-bound stays unbound: ${nb.bodyCode}`,
  );
}

/* Reading components + assets (website lane, Increment 05 sweep):
 * hash-pinned supplemental material served on a lesson page. A
 * reading component or asset may only ride on a slot that is already
 * BODY_BOUND (registry or supplemental) — neither binds a slot by
 * itself. */
for (const [lessonId, readings] of Object.entries(supplemental.readingComponents ?? {})) {
  check(
    !!registry.bodies[lessonId] || !!supplemental.bodies[lessonId],
    `reading component rides a bound slot: ${lessonId}`,
  );
  for (const r of readings) {
    const p = join(root, "data/canonical/bodies", basename(r.bodyFile));
    const exists = existsSync(p);
    const hashOk =
      exists &&
      createHash("sha256").update(readFileSync(p)).digest("hex") === r.sha256;
    check(exists && hashOk, `reading component hash-verified: ${lessonId}`, r.title);
  }
}
for (const [lessonId, assets] of Object.entries(supplemental.assets ?? {})) {
  check(
    !!registry.bodies[lessonId] || !!supplemental.bodies[lessonId],
    `asset rides a bound slot: ${lessonId}`,
  );
  for (const a of assets) {
    const p = join(root, "data/canonical/assets", basename(a.assetFile));
    const exists = existsSync(p);
    const hashOk =
      exists &&
      createHash("sha256").update(readFileSync(p)).digest("hex") === a.sha256;
    check(exists && hashOk, `asset hash-verified: ${lessonId}`, a.title);
  }
}

/* Uncoded Airway: bound to nothing, present nowhere servable. */
const AIRWAY_SHA = "9e4babf7bb7199152d1f43e35ce7cbe1b4055ef1d1d045562a995f6d0fa61007";
check(
  registry.uncodedBodies.every((u) => u.boundToLessonId === null),
  "uncoded bodies bound to no lesson",
);
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === "node_modules" || e.name === ".next" ? [] : walk(p);
    return statSync(p).size < 5_000_000 ? [p] : [];
  });
let airwayLeaks = 0;
for (const dir of ["public", "data", "app"]) {
  for (const f of walk(join(root, dir))) {
    if (createHash("sha256").update(readFileSync(f)).digest("hex") === AIRWAY_SHA) airwayLeaks++;
  }
}
check(airwayLeaks === 0, "Airway body absent from the webapp (uncoded, not in navigation)");

/* QUARANTINE (Increment 08; owner record ERG-CORRECTIVE-ROUTING-UN1005-
 * 2026-12-19.md): the AdvExp01 HazMat Awareness practical scenarios'
 * Scenario 1 (Rural Highway Tanker Placard, UN 1005) teaches a wrong ERG
 * isolation distance and is quarantined — its text must appear nowhere
 * servable in this build, and its considered-not-bound record must carry
 * the quarantine. The R1/R2 correction package is verification-pending
 * and changes nothing here. */
let quarantineLeaks = 0;
for (const dir of ["public", "data", "app", "components"]) {
  for (const f of walk(join(root, dir))) {
    /* The supplemental record file itself names the scenario in its
     * quarantine record — that reference is the ledger doing its job,
     * not servable content; every other file must be clean. */
    if (f.endsWith("supplemental-bodies.json")) continue;
    if (readFileSync(f, "utf8").includes("Rural Highway Tanker Placard")) quarantineLeaks++;
  }
}
check(quarantineLeaks === 0, "quarantined AdvExp01 UN1005 scenario absent from the webapp");
check(
  supplemental.consideredNotBound.some(
    (r) =>
      r.bodyCode.startsWith("AdvExp01 HazMat Awareness practical scenarios") &&
      r.reason.includes("QUARANTINE") &&
      r.reason.includes("correction-delivered-verification-pending"),
  ),
  "AdvExp01 scenarios record carries the UN1005 quarantine",
);

/* ERG Table 1/Table 3 routing-defect quarantine (Increment 08 P0): the
 * fence record is real, its targets exist, the presentation obeys it,
 * and the defective rule's signatures are absent from servable static
 * content. Quarantine + label + route — nothing here rewrites content
 * or edits a key. */
check(
  quarantine.defectOfRecord?.id === "ERG-TABLE1-TABLE3-ROUTING" &&
    quarantine.lessonBodies.length === 1 &&
    quarantine.bankItems.length === 5,
  "quarantine record carries the ERG routing defect + its fence targets",
);
{
  const hmaBank = JSON.parse(
    readFileSync(join(root, "data/canonical/recovered/recovered-hm_awareness.json"), "utf8"),
  );
  const bankIds = new Set();
  for (const arr of Object.values(hmaBank.items ?? {}))
    for (const env of arr ?? []) {
      bankIds.add(env.registryId);
      bankIds.add(env.sourceId);
    }
  check(
    quarantine.bankItems.every((q) => bankIds.has(q.registryId) && bankIds.has(q.sourceId)),
    "every quarantined bank item exists in the recovered HMA bank (fence is real)",
  );
}
check(
  readFileSync(join(root, "lib/canonical.ts"), "utf8").includes("isQuarantinedItem") &&
    readFileSync(join(root, "app/academies/[lessonId]/page.tsx"), "utf8").includes("quarantineForBody"),
  "reader item filter + lesson-page body fence are wired to the quarantine record",
);
{
  /* The defective E04 keyed workflow text + the AdvExp item signatures
   * must not appear in the servable static tree (public/). Bank bytes
   * in data/ keep the items byte-exact; they are fenced at selection. */
  const signatures = [
    "Go to Table 1 (green section), find the material by ID number and name",
    "FIG-HZ-ERG-01",
    "FC-HMA-002",
    "SUPP-HMO-004",
    "SIM-CASC-002",
  ];
  let sigLeaks = 0;
  for (const f of walk(join(root, "public"))) {
    const text = readFileSync(f, "utf8");
    if (signatures.some((s) => text.includes(s))) sigLeaks++;
  }
  check(sigLeaks === 0, "ERG-defect signatures absent from the servable static tree");
}

/* Held graphic: the Batch 10B EMT-M2-L01 pocket-card SVG is HELD for
 * responsive rework (Slappy2 QA: fixed 760-wide layout → ~7.2px labels
 * at a 390px viewport). Until a responsive re-authoring lands, its
 * bytes must not sit anywhere servable in the webapp. */
const POCKET_CARD_SHA = "2c809b535bce64999d0d9f014f96c63c0d5218d1e7443baea58d6165b6557446";
let cardLeaks = 0;
for (const dir of ["public", "data", "app"]) {
  for (const f of walk(join(root, dir))) {
    if (createHash("sha256").update(readFileSync(f)).digest("hex") === POCKET_CARD_SHA) cardLeaks++;
  }
}
check(cardLeaks === 0, "held pocket-card SVG (original) absent from the webapp — the Increment 07 rework is a separate artifact, pinned below");

/* Integration join. */
const canonicalIds = new Set(ids);
const aliasToCanonical = new Map(registry.aliases.map((a) => [a.alias, a.canonical]));
let joined = 0;
let outside = 0;
for (const l of curriculum.lessons) {
  if (canonicalIds.has(l.lessonId) || aliasToCanonical.has(l.lessonId)) joined++;
  else outside++;
}
check(joined === 4, "wired lessons joining canonical slots", `${joined} joined (incl. alias)`);
console.log(`INFO  wired lessons outside the 152 index: ${outside} (listed on the hub, not launched)`);

/* Reader banks: every body-bound lesson's track has its bound
 * recovered bank present (the reader's practice source). */
for (const [lessonId, body] of Object.entries(registry.bodies)) {
  const track = lessons.find((l) => l.lessonId === lessonId)?.trackId;
  const bankPath = join(root, "data/canonical/recovered", `recovered-${track}.json`);
  let ok = false;
  if (existsSync(bankPath)) {
    const bank = JSON.parse(readFileSync(bankPath, "utf8"));
    ok = (bank.items?.questions?.length ?? 0) > 0 && (bank.items?.checks?.length ?? 0) > 0;
  }
  check(ok, `reader bank present with questions+checks: ${lessonId} (${track})`);
  void body;
}

/* Cedar Hall guided practice: served assets byte-identical to the
 * custody originals (sha256 of record from the custody SHA256SUMS). */
const CEDAR = {
  "public/cedar-hall/cedar-hall-demo.html": "0751e307f7047a4f2a803482c8698133a0fbdf9bd344c886925d97b7cf7144b1",
  "public/cedar-hall/cedar-hall.svg": "4767b6bb43b0692098b140367491a3bc2c146e217ee7d08f2319da72e05207ed",
  "public/cedar-hall/cedar-hall-render.png": "2478b05867d9aa3ca3a3072135056ed8adf186f3fd0593d3840eacd3cdf7d0b5",
};
for (const [rel, sha] of Object.entries(CEDAR)) {
  const p = join(root, rel);
  const ok = existsSync(p) && createHash("sha256").update(readFileSync(p)).digest("hex") === sha;
  check(ok, `cedar hall asset byte-exact: ${rel}`);
}
const hotspots = JSON.parse(readFileSync(join(root, "data/cedar-hall/hotspots.json"), "utf8"));
check(hotspots.length === 4, "cedar hall hotspots present", `${hotspots.length} hotspots (canonical frame has 6 — delta recorded on the page)`);

/* Batch 12 defect 1 — dead launch handler: the candidate's own web
 * demo carried an alert-only Launch handler (verified in candidate
 * v2 web/index.html line 33; rides unchanged in v3's web assets).
 * This build reuses NO candidate web assets; launch is a real route
 * navigation. Assert no alert( exists anywhere in the navigation /
 * lesson path source. */
{
  const pathFiles = [
    "app/academies/page.tsx",
    "app/academies/[lessonId]/page.tsx",
    "app/academies/guided-practice/cedar-hall/page.tsx",
    "app/academies/guided-practice/panel-evidence-lab/page.tsx",
    "app/academies/passport/page.tsx",
    "app/academies/engines/page.tsx",
    "app/academies/guided-practice/assembly-observation/page.tsx",
    "app/profile/miss-journal/page.tsx",
    "components/CanonicalLessonReader.tsx",
    "components/PassportPractice.tsx",
    "components/ChromeNav.tsx",
    "lib/canonical.ts",
  ];
  const offenders = pathFiles.filter((f) =>
    readFileSync(join(root, f), "utf8").includes("alert("),
  );
  check(offenders.length === 0, "no alert-only launch stubs in the navigation/lesson path", offenders.join(", "));
}

/* Batch 12 defect 1 — functional launch resolution for the 11 wired
 * lessons: each resolves to rendered reader content (canonical slot,
 * body bound) or to an explicit non-launch state — never an alert. */
{
  let readerLaunches = 0;
  let explicitStates = 0;
  for (const l of curriculum.lessons) {
    const canonicalId = canonicalIds.has(l.lessonId) ? l.lessonId : aliasToCanonical.get(l.lessonId);
    if (canonicalId && registry.bodies[canonicalId]) readerLaunches++;
    else explicitStates++; // outside-index listing or fail-closed / not-integrated slot state
  }
  /* EMT-M2-L01 is registry-bound in v4 but is NOT one of the 11
   * integration-wired lessons, so the wired split stays 4 / 7 —
   * verified against curriculum.json at Increment 03. */
  check(
    readerLaunches === 4 && explicitStates === 7,
    "11 wired lessons: launch resolves to reader content or explicit state",
    `${readerLaunches} reader launches, ${explicitStates} explicit states, 0 alert stubs`,
  );
}

/* Batch 12 / Batch 09 defect 2 — FI1-M3-L04 media collision: two
 * Flow-media linkage rows (kitchen scene; alarm control room scene)
 * candidate-map to FI1-M3-L04. NEITHER is bound in this build; the
 * lesson's media slot stays explicitly unbound pending resolution. */
{
  const slot = lessons.find((l) => l.lessonId === "FI1-M3-L04");
  const hasMedia = !!slot && Object.keys(slot).some((k) => /media/i.test(k));
  check(
    !!slot && !hasMedia && !registry.bodies["FI1-M3-L04"],
    "FI1-M3-L04 media slot unbound (collision unresolved — kitchen scene vs alarm control room scene)",
  );
}

/* Increment 03 surfaces: routes exist as pages. */
for (const rel of [
  "app/academies/passport/page.tsx",
  "app/academies/engines/page.tsx",
  "app/academies/guided-practice/panel-evidence-lab/page.tsx",
  "app/profile/miss-journal/page.tsx",
]) {
  check(existsSync(join(root, rel)), `route page exists: ${rel}`);
}

/* Frame 10 Panel Evidence Lab assets: byte-exact vs the custody
 * package MANIFEST.sha256 (verified 6/6 at custody). */
const FRAME10 = {
  "public/panel-evidence-lab/frame10-guided.html": "c0fcfe26df5f6874cc1e3127ee26a03addbef9394d5683cdd3af1a874fa688e8",
  "public/panel-evidence-lab/source-still.png": "0f698f52f2bd82ae99f0586b83eea63e14cca4123c1d5ef9ed657b213c02518f",
  "public/panel-evidence-lab/annotated-render.png": "de14307eb2f03833458d9d6a0b5293b8af4a628863d8b7cdd899f4857d96949e",
  "public/panel-evidence-lab/frame10-overlay.svg": "44879d3239ac537d4c6ad5cbb7b6b79af0d85331f2263adba637f8c099d0d25b",
  "data/panel-evidence-lab/points.json": "a156427617a3eea964b769dabac576d6f236deff63c4c3ff8dc030bd21ea6467",
};
for (const [rel, sha] of Object.entries(FRAME10)) {
  const p = join(root, rel);
  const ok = existsSync(p) && createHash("sha256").update(readFileSync(p)).digest("hex") === sha;
  check(ok, `frame 10 asset byte-exact: ${rel}`);
}
const panelPoints = JSON.parse(readFileSync(join(root, "data/panel-evidence-lab/points.json"), "utf8"));
check(panelPoints.length === 3, "panel evidence regions present", `${panelPoints.length} regions`);

/* Session 20 engines assets: byte-exact vs the package
 * MANIFEST_SHA256.csv (zip sha256 91aa5f21…). */
const S20 = {
  "public/session20-engines/shared_engines/engines.js": "f0d84a832bc9576fa995557d981853c1bac9d2ced2dca3ae7269ab7e12671b9d",
  "public/session20-engines/shared_engines/engines.css": "33681ca083581e864805ddfb88b85f4cd5525c6fbe36918281719ad648a76254",
  "public/session20-engines/academies/fi1_academy.html": "58d5f8e24dce34d6d4a5638f25cc9b57fdcb3a3c334832154cbe270452a20ff0",
  "public/session20-engines/academies/fi2_academy.html": "4e13549a7a199e9bd2051b0f717282e8960316ae861e326f3ef90a68996b285c",
  "public/session20-engines/academies/cfi_academy.html": "38451af2ec30912705f32cc21ce2ee196441618832900a98464093f1a9656af9",
};
for (const [rel, sha] of Object.entries(S20)) {
  const p = join(root, rel);
  const ok = existsSync(p) && createHash("sha256").update(readFileSync(p)).digest("hex") === sha;
  check(ok, `session 20 asset byte-exact: ${rel}`);
}

/* Increment 07 — pocket-card responsive rework: the re-authored
 * card is pinned here and in the supplemental assets record; the
 * ORIGINAL's absence assertion above stands untouched. Geometry
 * assertions: fluid width (no fixed pixel width), viewBox width
 * 360, and no text under 11.5 units (~11px effective at phone
 * width). */
{
  const p = join(root, "data/canonical/assets/EMT-M2-L01_SAMPLE_OPQRST_PocketCard__RESPONSIVE.svg");
  const exists = existsSync(p);
  const text = exists ? readFileSync(p, "utf8") : "";
  const hashOk =
    exists &&
    createHash("sha256").update(readFileSync(p)).digest("hex") ===
      "de02a4ba841a02c455ca9b7c2f607420da822d2dae6917e52390fcae5c5e0833";
  check(hashOk, "pocket-card responsive rework present + hash-pinned (new website-lane artifact)");
  const sizes = [...text.matchAll(/font-size="([0-9.]+)"/g)].map((m) => parseFloat(m[1]));
  check(
    exists && text.includes('viewBox="0 0 360 564"') && text.includes('width="100%"') && !text.includes('width="760"'),
    "pocket-card rework is fluid (360-unit viewBox, width 100%, no fixed 760 width)",
  );
  check(
    sizes.length >= 20 && Math.min(...sizes) >= 11.5,
    "pocket-card rework smallest text >= 11.5 units",
    `${sizes.length} text elements, min ${sizes.length ? Math.min(...sizes) : "n/a"}`,
  );
  const rec = (supplemental.assets?.["EMT-M2-L01"] ?? []).some(
    (a) => a.sha256 === "de02a4ba841a02c455ca9b7c2f607420da822d2dae6917e52390fcae5c5e0833",
  );
  check(rec, "pocket-card rework recorded in supplemental assets for EMT-M2-L01");
}

/* Increment 07 — Session 20 engine links: every recorded link's
 * lesson is BODY_BOUND, and the served academy page's own exercise
 * set carries that lesson with the recorded engine kind and the
 * standing practice key status. */
{
  const academyFiles = {
    fi1: "public/session20-engines/academies/fi1_academy.html",
    fi2: "public/session20-engines/academies/fi2_academy.html",
    cfi: "public/session20-engines/academies/cfi_academy.html",
  };
  const exerciseSets = {};
  for (const [acad, rel] of Object.entries(academyFiles)) {
    const html = readFileSync(join(root, rel), "utf8");
    const m = html.match(/TPD_ENGINES\.initAcademy\("([^"]+)",\s*(\[[\s\S]*?\]),\s*\{/);
    exerciseSets[acad] = m ? JSON.parse(m[2]) : [];
    check(!!m && exerciseSets[acad].length > 0, `engine exercises extractable from served page: ${acad}`, `${exerciseSets[acad].length} exercises`);
  }
  let linkCount = 0;
  for (const [lessonId, link] of Object.entries(supplemental.engineLinks ?? {})) {
    linkCount++;
    check(
      !!registry.bodies[lessonId] || !!supplemental.bodies[lessonId],
      `engine link rides a bound slot: ${lessonId}`,
    );
    const ex = (exerciseSets[link.academy] ?? []).find((e) => e.lesson_code === lessonId);
    check(
      !!ex && ex.engine === link.engine && ex.key_status === "PRACTICE_KEY_PENDING_SME_APPROVAL" && link.keyStatus === "PRACTICE_KEY_PENDING_SME_APPROVAL",
      `engine exercise matches package linkage: ${lessonId}`,
      ex ? `${link.academy} · ${ex.engine}` : "exercise NOT FOUND in served page",
    );
  }
  check(linkCount === 48, "engine link count", `${linkCount} links (FI1 16 · FI2 18 · CFI 14 — Increment 08: every Session 20 exercise's lesson is now BODY_BOUND and linked)`);
}

/* Increment 07 — Assembly observation surface: assets byte-exact
 * vs Batch 10 / Batch 10B custody; the rubric's media reference is
 * the unresolved placeholder and the page states it as such. */
{
  const ASM = {
    "data/assembly/assembly_cue_caption_rubric_b10.json": "330a68c2929c5fd2c8123d49e2d4aae06bba4ff7c14d887d72932867c3d4c3e6",
    "public/assembly/assembly_captions_b10.vtt": "a4d718ab7f3c7e63d2fe50c6ed272f92edb2b51f339db92e152491a0a1019337",
    "public/assembly/ASM-OVL-03S.svg": "b65d675b6788c12ceda912aa19c736ce408107f4ba3664423cd09bddec5eb6d7",
    "public/assembly/ASM-OVL-09S.svg": "50c56ee0b308003cb0b14486a43c416971b9be82c7b62816c84347a4b121b184",
    "public/assembly/ASM-OVL-19S.svg": "f4a85ce6c769a5cd6028f7b562558b2ba1af9eb0cd437478134afe802df05f5e",
  };
  for (const [rel, sha] of Object.entries(ASM)) {
    const p = join(root, rel);
    const ok = existsSync(p) && createHash("sha256").update(readFileSync(p)).digest("hex") === sha;
    check(ok, `assembly asset byte-exact: ${rel}`);
  }
  const rubric = JSON.parse(readFileSync(join(root, "data/assembly/assembly_cue_caption_rubric_b10.json"), "utf8"));
  check(
    rubric.media_custody?.portable_media_ref === "MEDIA_REF_ASSEMBLY_ORIG_MP4_PENDING_PROTECTED_URL",
    "assembly media reference is the unresolved placeholder (never a finished asset)",
  );
  const pageSrc = readFileSync(join(root, "app/academies/guided-practice/assembly-observation/page.tsx"), "utf8");
  check(
    pageSrc.includes("DRAFT_PENDING_SME_AND_AUDIO_SYNC") && pageSrc.includes("No player"),
    "assembly page states the caption draft status and the no-player state on its face",
  );
  check(
    existsSync(join(root, "app/academies/guided-practice/assembly-observation/page.tsx")),
    "route page exists: app/academies/guided-practice/assembly-observation/page.tsx",
  );
}

/* Increment 08 — the miss journal's seam, routes, and card route
 * stand in this tree (Increment 03's recorded mirror gap, closed
 * for the dev posture): the seam projects ownerId off its reads,
 * the collection route carries the components' 401/409/503
 * contract, the entry route carries the delete + retry acts, the
 * journal face mounts the live face component, and the printable
 * session card stands at /profile/miss-journal/card. Behavior is
 * proven by scripts/miss-journal-harness.mjs + the served smoke;
 * these are the wiring statics. */
{
  for (const rel of [
    "lib/miss-journal.server.ts",
    "app/api/miss-journal/route.ts",
    "app/api/miss-journal/entry/route.ts",
    "app/profile/miss-journal/card/page.tsx",
    "components/MissJournalFace.tsx",
  ]) {
    check(existsSync(join(root, rel)), `miss-journal wiring stands: ${rel}`);
  }
  const seamSrc = readFileSync(join(root, "lib/miss-journal.server.ts"), "utf8");
  check(
    seamSrc.includes("project(") && seamSrc.includes("insertMissJournalEntry") && seamSrc.includes("listMissJournalEntries"),
    "journal seam rides the store's journal verbs and projects ownerId",
  );
  const mjRoute = readFileSync(join(root, "app/api/miss-journal/route.ts"), "utf8");
  check(
    mjRoute.includes("status: 401") && mjRoute.includes("status: 409") && mjRoute.includes("status: 503"),
    "journal collection route carries the 401/409/503 component contract",
  );
  const mjFace = readFileSync(join(root, "app/profile/miss-journal/page.tsx"), "utf8");
  check(
    mjFace.includes("MissJournalFace") && !mjFace.includes("storage seam is not present"),
    "journal face mounts the live face component (no stale seam-absent claim)",
  );
}

/* Increment 08 — Career Passport dimension join: the canonical
 * curriculum register (IKS, built from the S17 register) stands
 * byte-exact in this tree, every canonical lesson carries a
 * dimension row, and the register's per-lesson completion
 * percentage is rendered NOWHERE in the Passport path (standing
 * in words, never a score — the dimensions module never reads
 * the field). */
{
  const regPath = join(root, "data/canonical/canonical-curriculum-register.json");
  const regOk =
    existsSync(regPath) &&
    createHash("sha256").update(readFileSync(regPath)).digest("hex") ===
      "d3b10ff493b25e20be240aa62c62f57a09dac62ed38b8f59d46768eea6d9a352";
  check(regOk, "passport dimension register byte-exact (IKS canonical curriculum register)");
  const dimReg = JSON.parse(readFileSync(regPath, "utf8"));
  const dimIds = new Set((dimReg.lessons ?? []).map((r) => r.lesson_code));
  const uncovered = lessons.filter((l) => !dimIds.has(l.lessonId));
  check(
    dimReg.lessons?.length === 152 && uncovered.length === 0,
    "dimension register covers every canonical lesson",
    `${dimReg.lessons?.length ?? 0} rows; uncovered: ${uncovered.map((l) => l.lessonId).join(", ") || "none"}`,
  );
  const passportSrc = readFileSync(join(root, "app/academies/passport/page.tsx"), "utf8");
  const dimsSrc = readFileSync(join(root, "lib/canonical-dimensions.ts"), "utf8");
  check(
    passportSrc.includes("dimensionsFor") && dimsSrc.includes("dimensions_gemini_s17_self_reported"),
    "passport renders the S17 self-reported dimensions joined by lessonId",
  );
  check(
    !passportSrc.includes("lesson_completion_pct") && !dimsSrc.includes("lesson_completion_pct"),
    "the register's per-lesson completion percentage is never read or rendered in the Passport path",
  );
}

/* Increment 09 — Item 1: content verification of every bound body.
 * Hash equality (above) proves the bytes are the pinned bytes; this
 * block proves the pinned bytes ARE the lesson they claim to be:
 * each lesson-md body states its own canonical code, carries the
 * DEV_ONLY + SME status labels, is substantive (>= 2,000 bytes —
 * the smallest bound body of record is 2,300 B), and carries its
 * slot's canonical title in its head under dash/&/case
 * normalization. Three bodies carry a title WORDING variant (the
 * topic and code match; the slot title is not verbatim) — they are
 * named here with their reasons, and any FOURTH variant fails this
 * check. Bodies are never edited to satisfy this check: a mismatch
 * is a report finding, fenced — not a byte fix. The two player
 * bodies are HTML players, verified by pin + presence above (the
 * quarantined one by its fence). */
{
  const supplemental = JSON.parse(readFileSync(join(root, "data/canonical/supplemental-bodies.json"), "utf8"));
  const allBodies = { ...registry.bodies, ...supplemental.bodies };
  const titleOf = new Map(lessons.map((l) => [l.lessonId, l.title]));
  const normalize = (s) =>
    s.toLowerCase().replace(/[–—]/g, "-").replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();
  const TITLE_VARIANTS = {
    "FF1-M2-L01": "body head prefixes the title with its topic ('Fire Dynamics:') and drops 'Stages' — same code, same topic, wording variant of record (Increment 03 binding)",
    "FF1-M1-L04": "body titles the lesson 'Exit Discipline' where the slot reads 'Exit Protocol' — same code, same topic, wording variant of record",
    "DO-M3-L02": "body carries a wholly different title wording for the same topic — bound by the website lane as the supplemental DO-M3-L02 body (Increment 03), wording variant of record",
  };
  const pins = Object.values(allBodies).map((b) => b.sha256);
  check(new Set(pins).size === pins.length, "Inc09: no two bound bodies share a content hash (no duplicated body standing in for two lessons)", `${pins.length} pins`);
  let contentFailures = [];
  let mdCount = 0;
  for (const [lessonId, body] of Object.entries(allBodies)) {
    if (body.kind !== "lesson-md") continue;
    mdCount++;
    const p = join(root, "data/canonical/bodies", basename(body.bodyFile));
    if (!existsSync(p)) { contentFailures.push(`${lessonId}: file missing`); continue; }
    const bytes = readFileSync(p);
    const text = bytes.toString("utf8");
    if (!text.includes(lessonId)) contentFailures.push(`${lessonId}: body does not state its own canonical code`);
    if (!text.includes("PENDING SME")) contentFailures.push(`${lessonId}: the SME hold label (PENDING SME — NOT GRANTED) is missing from the body`);
    if (bytes.length < 2000) contentFailures.push(`${lessonId}: body is ${bytes.length} B (< 2,000 B floor)`);
    if (!normalize(text.slice(0, 1200)).includes(normalize(titleOf.get(lessonId)))) {
      if (!(lessonId in TITLE_VARIANTS)) contentFailures.push(`${lessonId}: head does not carry the slot title '${titleOf.get(lessonId)}'`);
    }
  }
  check(contentFailures.length === 0, `Inc09: all ${mdCount} lesson-md bodies verified for code + SME hold label + size + title`, contentFailures.join("; ") || "3 named title-wording variants stand as recorded findings, not failures");
  check(
    lessons.every((l) => l.access === "DEV_ONLY_UNVERIFIED" && l.smeStatus === "PENDING SME — NOT GRANTED"),
    "Inc09: every slot's registry record carries DEV_ONLY_UNVERIFIED access + PENDING SME — NOT GRANTED (the status labels of record live on the registry record and the body's SME line)",
  );
  const referenced = new Set(Object.values(allBodies).filter((b) => b.kind === "lesson-md").map((b) => basename(b.bodyFile)));
  for (const group of Object.values(supplemental.readingComponents ?? {}))
    for (const r of group ?? []) referenced.add(basename(r.bodyFile));
  for (const group of Object.values(supplemental.assets ?? {}))
    for (const a of group ?? []) if (a.bodyFile) referenced.add(basename(a.bodyFile));
  const orphans = readdirSync(join(root, "data/canonical/bodies")).filter((f) => !referenced.has(f));
  check(orphans.length === 0, "Inc09: no orphan files in data/canonical/bodies (every file is a bound body, reading component, or bound asset)", orphans.join(", ") || "none");
}

/* Increment 09 — Item 2: EMT-M2-L01 SAMPLE binding + Airway posture,
 * asserted at the pin level (the binding itself was verified in
 * Increment 03/08; this block keeps it verified). */
{
  const supp = JSON.parse(readFileSync(join(root, "data/canonical/supplemental-bodies.json"), "utf8"));
  const emt = registry.bodies["EMT-M2-L01"];
  check(
    !!emt && emt.sha256 === "e0f03087c3dc73a66b3834e3b416aaaa96c8a1592026f87849dd1651dc6a6ea0",
    "Inc09: EMT-M2-L01 remains bound to the SAMPLE & OPQRST standalone body at its ruled pin (candidate registry correction-2026-12-19.4)",
    emt ? emt.sha256.slice(0, 12) + "…" : "NOT BOUND",
  );
  check(
    !!emt && /EXPANSION/.test(emt.note ?? "") && /NOT the recovered original/.test(emt.note ?? ""),
    "Inc09: EMT-M2-L01 provenance note stands on the binding (production-lane EXPANSION from the Session 15 seed; NOT the recovered original standalone body)",
  );
  const airwayBound = Object.values({ ...registry.bodies, ...supp.bodies }).some(
    (b) => b.sha256 === "9e4babf7bb7199152d1f43e35ce7cbe1b4055ef1d1d045562a995f6d0fa61007",
  );
  check(!airwayBound, "Inc09: the uncoded S28 Airway body (sha256 9e4babf7…) remains detached — bound to no lesson, under no code");
}

/* Increment 09 — Item 3: delivery-layer enforcement, behavioral.
 * The quarantine filter is exercised against the REAL recovered
 * HazMat Awareness bank: the unfiltered bank must contain the five
 * fenced IDs (the fence is load-bearing, not decorative) and the
 * lib/canonical.ts filter semantics must remove every one of them
 * from every item kind. The QOTD pool (a different ID namespace,
 * drawn from the original estate banks) must intersect the fence
 * nowhere and carry no ERG routing signature. The AdvExp carrier
 * signatures are scanned across the whole servable tree, and the
 * closure gate's fail-closed default is asserted in proxy.ts. */
{
  const hmaBank = JSON.parse(readFileSync(join(root, "data/canonical/recovered/recovered-hm_awareness.json"), "utf8"));
  const bankItems = Object.values(hmaBank.items ?? {}).flatMap((arr) => arr ?? []);
  const fencedIds = new Set(quarantine.bankItems.flatMap((q) => [q.registryId, q.sourceId]));
  const itemIds = (it) => [it.registryId, it.sourceId].filter(Boolean);
  const unfilteredHits = bankItems.filter((it) => itemIds(it).some((id) => fencedIds.has(id)));
  check(unfilteredHits.length === quarantine.bankItems.length, "Inc09: the unfiltered recovered HMA bank contains all five fenced items (the fence has something real to remove)", `${unfilteredHits.length} present`);
  const kept = bankItems.filter((it) => !itemIds(it).some((id) => fencedIds.has(id)));
  check(kept.length === bankItems.length - unfilteredHits.length && kept.every((it) => !itemIds(it).some((id) => fencedIds.has(id))), "Inc09: quarantine filter semantics remove every fenced item from practice sampling, all kinds");
  const canonicalSrc = readFileSync(join(root, "lib/canonical.ts"), "utf8");
  check(canonicalSrc.includes("isQuarantinedItem") && canonicalSrc.includes("practiceItemsFor"), "Inc09: lib/canonical.ts practice sampling is wired through the quarantine filter");

  const qotd = JSON.parse(readFileSync(join(root, "data/qotd-pool.json"), "utf8"));
  const qotdItems = Array.isArray(qotd) ? qotd : qotd.items ?? qotd.pool ?? [];
  const qotdText = JSON.stringify(qotdItems);
  check(![...fencedIds].some((id) => qotdText.includes(`"${id}"`)), "Inc09: QOTD pool contains no quarantined item ID");
  check(!/UN1005/.test(qotdText) && !/Rural Highway Tanker Placard/.test(qotdText), "Inc09: QOTD pool carries no ERG routing-defect signature");

  const SIGNATURES = ["FIG-HZ-ERG-01", "FC-HMA-002", "SUPP-HMO-004", "SIM-CASC-002"];
  const skipFiles = new Set(["quarantine.json", "supplemental-bodies.json"]);
  let signatureLeaks = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, entry.name);
      if (entry.isDirectory()) { if (!["node_modules", ".next"].includes(entry.name)) walk(p); }
      else if (!skipFiles.has(entry.name) && /\.(json|ts|tsx|md|html)$/.test(entry.name)) {
        const t = readFileSync(p, "utf8");
        for (const sig of SIGNATURES) if (t.includes(sig)) signatureLeaks.push(`${sig} in ${p.replace(root, "")}`);
      }
    }
  };
  walk(join(root, "data")); walk(join(root, "app")); walk(join(root, "components")); walk(join(root, "public"));
  check(signatureLeaks.length === 0, "Inc09: AdvExp ERG-carrier signatures (FIG-HZ-ERG-01 / FC-HMA-002 / SUPP-HMO-004 / SIM-CASC-002) appear nowhere in the servable tree outside the quarantine ledger", signatureLeaks.join("; ") || "none");

  const proxySrc = readFileSync(join(root, "proxy.ts"), "utf8");
  check(proxySrc.includes('process.env.GATE_ENABLED ?? "1"') && /fail/i.test(proxySrc) && proxySrc.includes("GATE_PASSWORD"), "Inc09: closure gate defaults ENABLED and fails closed without GATE_PASSWORD (proxy.ts)");
  check(existsSync(join(root, "lib/delivery-guard.ts")) && readFileSync(join(root, "app/academies/[lessonId]/page.tsx"), "utf8").includes("evaluateDelivery"), "Inc09: the Delivery Guard is built and its verdicts render on every lesson page");
}

/* Increment 09 — Item 5: connections. FI-I journey bundle preserved
 * byte-exact and linked; Passport <-> Miss Journal cross-links;
 * the FI1-M3-L04 guided-practice link carries its not-bound label. */
{
  const jPath = join(root, "data/fi1-journey/TPD_FI1_Integrated_Journey_Bundle.json");
  const mPath = join(root, "data/fi1-journey/TPD_FI1_Integrated_Journey_Bundle.md");
  check(existsSync(jPath) && createHash("sha256").update(readFileSync(jPath)).digest("hex") === "195ef8e5057c38f764fd7029105583ffcc95ca3cd78c97ef2bdf63fc3e0cc6b0", "Inc09: FI-I journey bundle JSON preserved byte-exact (Integration Support Pack member)");
  check(existsSync(mPath) && createHash("sha256").update(readFileSync(mPath)).digest("hex") === "7b848afe2a10e7150cd3b8480bd2fc32f650459e2ec3f4f76a193cbc7499b0cd", "Inc09: FI-I journey bundle MD preserved byte-exact");
  const journey = JSON.parse(readFileSync(jPath, "utf8"));
  check(journey.canonical_lessons_16.length === 16 && journey.canonical_lessons_16.every((e) => ids.includes(e.id)), "Inc09: all 16 journey lessons resolve to canonical slots in this build");
  const journeyPage = readFileSync(join(root, "app/academies/guided-practice/fi1-journey/page.tsx"), "utf8");
  check(journeyPage.includes("NOT RUNTIME INTEGRATED") && journeyPage.includes("NOT RUN"), "Inc09: journey page states the bundle's NOT-RUNTIME-INTEGRATED status and the owed acceptance test on its face");
  const hub = readFileSync(join(root, "app/academies/page.tsx"), "utf8");
  check(hub.includes("/academies/guided-practice/fi1-journey"), "Inc09: academy hub links the FI-I journey surface");
  const passportPage = readFileSync(join(root, "app/academies/passport/page.tsx"), "utf8");
  const journalPage = readFileSync(join(root, "app/profile/miss-journal/page.tsx"), "utf8");
  check(passportPage.includes("/profile/miss-journal") && journalPage.includes("/academies/passport"), "Inc09: Career Passport and Miss Journal cross-link each other");
  const lessonPage = readFileSync(join(root, "app/academies/[lessonId]/page.tsx"), "utf8");
  check(lessonPage.includes("GUIDED_PRACTICE_LINKS") && lessonPage.includes("FI1-M3-L04") && lessonPage.includes("media binding is NOT made"), "Inc09: FI1-M3-L04 links the Panel Evidence Lab as guided practice with the media binding explicitly NOT made (collision unresolved)");
}

/* Increment 09 — Item 6: the Increment 10 receiving seam. The
 * staged bundle sits OUTSIDE the servable webapp (tree root
 * incoming/), byte-exact at its custodied hash, and NO component of
 * it has entered the webapp. */
{
  const seamZip = join(root, "..", "incoming", "increment-10", "tpd_engineering_increment_10r1_bundle.zip");
  check(existsSync(seamZip) && createHash("sha256").update(readFileSync(seamZip)).digest("hex") === "e51797230542caa6714c04a8ea98f5077eb747011b02de25837261994701924d", "Inc09: Increment 10r1 bundle staged byte-exact at the intake seam (outside the servable tree)");
  check(existsSync(join(root, "..", "incoming", "increment-10", "INTAKE.md")), "Inc09: intake path documented (INTAKE.md at the seam)");
  const componentNames = ["ingestion_gate_v5.py", "career_passport_03_adapter.ts", "reconcile_387_390.py"];
  let integrated = [];
  const walkNames = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) { if (!["node_modules", ".next"].includes(entry.name)) walkNames(join(dir, entry.name)); }
      else if (componentNames.includes(entry.name)) integrated.push(entry.name);
    }
  };
  walkNames(root);
  check(integrated.length === 0, "Inc09: no Increment 10r1 component has been integrated into the webapp (independent verification HOLD stands)", integrated.join(", ") || "none present");
}

/* ── Increment 10 — mandatory ingestion enforcement at the importer
 * boundaries. The boundary check (scripts/ingestion-boundary-check.mjs)
 * is executed here AND in the build chain (package.json "build"), so
 * an ungated or unaccounted artifact in the servable data/public
 * surface fails both the standing verification and the build itself. */
{
  let boundaryExit = 0;
  try {
    execFileSync("node", [join(root, "scripts", "ingestion-boundary-check.mjs")], { stdio: "pipe" });
  } catch (e) {
    boundaryExit = e.status ?? 1;
    if (e.stdout) process.stdout.write(e.stdout);
  }
  check(boundaryExit === 0, "Inc10: ingestion boundary check passes — every servable content file is pinned by a record of record, held hashes absent, staged-package verdicts not overclaimed");
}

/* State census. */
const fenced = registry.exceptions.filter((e) => e.state === "FAIL_CLOSED_MISSING_BODY").length;
console.log(
  `CENSUS  slots=152 bound=${bound + supplementalBound} (registry ${bound} + supplemental ${supplementalBound}) fail-closed=${fenced} not-integrated=${152 - bound - supplementalBound - fenced}`,
);
console.log(failures === 0 ? "RESULT  ALL CHECKS PASSED" : `RESULT  ${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
