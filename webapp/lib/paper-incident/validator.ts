/**
 * The Paper Incident — package validator (SPEC §6, Design Pass 2026-10-24).
 *
 * A mechanical checker over scenario packages. It proves a package is
 * structurally and legally shippable; it does NOT pass accuracy (the SME
 * pass does — §6's two-key gate), does not judge quality or difficulty,
 * and never softens a FAIL into a warning. Validator-clean never means
 * accurate.
 *
 * Checks: V-1 completeness · V-2 fact/citation integrity · V-3 state
 * machine + level shape (§3.8) · V-4 guardrail scan (banned claims,
 * boundary sentence verbatim, no voice/accent grading) · V-5 balance
 * lint (FLAG only) · V-6 rights + identifiers · V-7 label discipline
 * (telemetry floor) · V-8 scaffold-variant key mapping (§9.1).
 *
 * Content hash: sha256 over canonical JSON of the package EXCLUDING the
 * two reference fields (meta.smePassRecordId, meta.validatorManifestId)
 * — references to the keys, not content; any content edit changes the
 * hash and thereby invalidates both keys together, as §6 requires.
 */

import { createHash } from "crypto";

export const VALIDATOR_VERSION = "pi-validator-0.1 (2026-10-25)";
export const TELEMETRY_LABEL_FLOOR = 5; // paired member completions (scenario telemetry of record)
export const ARTIFACT_BOUNDARY =
  "Simulation — training artifact. Not an operational record, not a qualification.";
export const BOUNDARY_MARKER = "educational simulation of judgment";

export interface Finding {
  check: string;
  level: "FAIL" | "FLAG";
  path: string;
  message: string;
}
export interface ValidationReport {
  validatorVersion: string;
  packageId: string;
  contentHash: string;
  timestamp: string;
  findings: Finding[];
  verdict: "CLEAN" | "FAILED" | "CLEAN_WITH_FLAGS";
}

/**
 * The package shape the checks read. A package is untrusted input, so
 * the CONTAINERS are typed (the arrays and nested objects the checks
 * walk) while every LEAF stays `unknown`: the checks never trust a leaf
 * — each is blank-tested, coerced with String(), compared against a
 * set, or typeof-checked before use, exactly as the code below does.
 * The one field typed at its format shape is governsConsiderationIds:
 * V-5 iterates it undefensively (the code carries it as a string list,
 * and a malformed value fails the run, as it always has).
 * Fields a check reads defensively (optional chaining over possibly
 * absent data) are optional here for the same reason.
 */
interface PkgFact { id?: unknown; text?: unknown }
interface PkgTraffic {
  line?: unknown; factIds?: unknown; trigger?: unknown;
  delaySec?: unknown; mayday?: unknown; choiceId?: unknown;
}
interface PkgState { id?: unknown; kind?: unknown; traffic?: PkgTraffic[] }
interface PkgEdge { from?: unknown; to?: unknown; via?: { choiceId?: unknown } | null }
interface PkgConsideration { id?: unknown; text?: unknown; factIds?: unknown; floor?: unknown }
interface PkgHook {
  id?: unknown; standard?: unknown; pinpoint?: unknown;
  absentByDesign?: unknown; governsConsiderationIds?: string[];
}
interface PkgElement { key?: unknown; id?: unknown; prompt?: unknown }
interface PkgVariantElement { key?: unknown; additive?: unknown }
interface PkgSurface { template?: unknown }
interface Pkg {
  id?: unknown; version?: unknown; class?: unknown; level?: unknown;
  scene?: { factSheet?: PkgFact[] };
  scaffold?: { elements?: PkgElement[] };
  scaffoldVariants?: Array<{ elements?: PkgVariantElement[] }>;
  states?: PkgState[];
  edges?: PkgEdge[];
  considerations?: PkgConsideration[];
  hooks?: PkgHook[];
  artifact?: { template?: unknown };
  surfaces?: Record<string, PkgSurface | string>;
  meta?: {
    author?: unknown; doorId?: unknown;
    imagery?: {
      source?: unknown; rightsId?: unknown; sensitivityReviewer?: unknown;
      makersLicense?: unknown; personsReleases?: unknown; marksLocationPermission?: unknown;
    };
    humanClearances?: Array<{ hitId?: unknown }>;
    label?: { telemetryRuns?: unknown };
    smePassRecordId?: unknown; validatorManifestId?: unknown;
  };
}

function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  const rec = value as Record<string, unknown>;
  const keys = Object.keys(rec).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonical(rec[k])).join(",") + "}";
}

export function contentHash(pkg: Pkg): string {
  const clone: Pkg = JSON.parse(JSON.stringify(pkg));
  if (clone.meta) {
    delete clone.meta.smePassRecordId;
    delete clone.meta.validatorManifestId;
  }
  return createHash("sha256").update(canonical(clone)).digest("hex");
}

const isBlank = (v: unknown) =>
  v === undefined || v === null || (typeof v === "string" && v.trim() === "") ||
  (Array.isArray(v) && v.length === 0);

/* ---------------- V-1 Completeness ---------------- */
function v1(pkg: Pkg, out: Finding[]) {
  const req: Array<[string, unknown]> = [
    ["id", pkg.id], ["version", pkg.version], ["class", pkg.class], ["level", pkg.level],
    ["scene.factSheet", pkg.scene?.factSheet], ["scaffold.elements", pkg.scaffold?.elements],
    ["states", pkg.states], ["considerations", pkg.considerations],
    ["artifact.template", pkg.artifact?.template],
    ["meta.author", pkg.meta?.author], ["meta.doorId", pkg.meta?.doorId],
    ["meta.imagery.source", pkg.meta?.imagery?.source],
    ["meta.imagery.rightsId", pkg.meta?.imagery?.rightsId],
    ["meta.imagery.sensitivityReviewer", pkg.meta?.imagery?.sensitivityReviewer],
  ];
  for (const [path, v] of req) {
    if (isBlank(v)) out.push({ check: "V-1", level: "FAIL", path, message: "required field absent or empty" });
  }
  // hooks list: explicitly empty is a value; absent is a failure (§6 V-1)
  if (!Array.isArray(pkg.hooks)) {
    out.push({ check: "V-1", level: "FAIL", path: "hooks", message: "hooks list absent (an explicitly empty list is a value; absent is a failure)" });
  }
  if (!Array.isArray(pkg.edges)) {
    out.push({ check: "V-1", level: "FAIL", path: "edges", message: "edges list absent" });
  }
  (pkg.scene?.factSheet ?? []).forEach((f, i) => {
    if (isBlank(f?.id) || isBlank(f?.text))
      out.push({ check: "V-1", level: "FAIL", path: `scene.factSheet[${i}]`, message: "fact entry needs id + text" });
  });
}

/* ---------------- V-2 Fact + citation integrity ---------------- */
function learnerTexts(pkg: Pkg): Array<[string, string]> {
  const texts: Array<[string, string]> = [];
  (pkg.considerations ?? []).forEach((c, i) => texts.push([`considerations[${i}].text`, String(c?.text ?? "")]));
  (pkg.states ?? []).forEach((s, i) =>
    (s?.traffic ?? []).forEach((t, j) => texts.push([`states[${i}].traffic[${j}].line`, String(t?.line ?? "")])));
  (pkg.scaffold?.elements ?? []).forEach((e, i) => texts.push([`scaffold.elements[${i}].prompt`, String(e?.prompt ?? "")]));
  return texts;
}

function v2(pkg: Pkg, out: Finding[]) {
  const factIds = new Set((pkg.scene?.factSheet ?? []).map((f) => f.id));
  const citeFact = (ids: unknown, path: string) => {
    if (!Array.isArray(ids) || ids.length === 0) {
      out.push({ check: "V-2", level: "FAIL", path, message: "structured learner-facing claim carries no fact-sheet trace (factIds)" });
      return;
    }
    for (const id of ids) {
      if (!factIds.has(id)) out.push({ check: "V-2", level: "FAIL", path, message: `factId "${id}" not in the fact sheet` });
    }
  };
  (pkg.considerations ?? []).forEach((c, i) => citeFact(c?.factIds, `considerations[${i}].factIds`));
  (pkg.states ?? []).forEach((s, i) =>
    (s?.traffic ?? []).forEach((t, j) => citeFact(t?.factIds, `states[${i}].traffic[${j}].factIds`)));
  const hookStandards = new Set<string>();
  (pkg.hooks ?? []).forEach((h, i) => {
    const hasPin = !isBlank(h?.pinpoint);
    if (!hasPin && h?.absentByDesign !== true) {
      out.push({ check: "V-2", level: "FAIL", path: `hooks[${i}]`, message: "hook carries neither a pinpoint nor the absent-by-design marker (the Registry Rule: pinpoint or absent, never decorative)" });
    }
    if (isBlank(h?.standard)) out.push({ check: "V-2", level: "FAIL", path: `hooks[${i}].standard`, message: "hook standard absent" });
    else hookStandards.add(String(h.standard).trim());
  });
  const citeRe = /\b(NFPA\s*\d+|IFSTA|OSHA|29\s*CFR\s*[\d.]+|ERG\s*\d{4})\b/g;
  for (const [path, text] of learnerTexts(pkg)) {
    for (const m of text.matchAll(citeRe)) {
      const norm = m[1].replace(/\s+/g, " ").trim();
      const known = [...hookStandards].some((s) => s.replace(/\s+/g, " ").includes(norm) || norm.includes(s.replace(/\s+/g, " ")));
      if (!known) out.push({ check: "V-2", level: "FAIL", path, message: `citation "${m[1]}" appears in learner text but is not in the package's hook list` });
    }
  }
}

/* ---------------- V-3 State machine + level shape ---------------- */
function v3(pkg: Pkg, out: Finding[]) {
  const states: PkgState[] = pkg.states ?? [];
  const edges: PkgEdge[] = pkg.edges ?? [];
  const ids = new Set<unknown>(states.map((s) => s.id));
  const initials = states.filter((s) => s.kind === "initial");
  if (initials.length !== 1) {
    out.push({ check: "V-3", level: "FAIL", path: "states", message: `exactly one initial state required; found ${initials.length}` });
    return;
  }
  if (states.length > 12) out.push({ check: "V-3", level: "FAIL", path: "states", message: `v1 bound is 12 states; found ${states.length}` });
  const adj = new Map<unknown, unknown[]>();
  edges.forEach((e, i) => {
    if (!ids.has(e?.from) || !ids.has(e?.to)) {
      out.push({ check: "V-3", level: "FAIL", path: `edges[${i}]`, message: "edge references an unknown state" });
      return;
    }
    adj.set(e.from, [...(adj.get(e.from) ?? []), e.to]);
  });
  const seen = new Set<unknown>([initials[0].id]);
  const queue: unknown[] = [initials[0].id];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const nxt of adj.get(cur) ?? []) if (!seen.has(nxt)) { seen.add(nxt); queue.push(nxt); }
  }
  states.forEach((s, i) => {
    if (!seen.has(s.id)) out.push({ check: "V-3", level: "FAIL", path: `states[${i}]`, message: `state "${s.id}" unreachable from the initial state` });
    if (s.kind !== "debrief" && !(adj.get(s.id)?.length)) {
      out.push({ check: "V-3", level: "FAIL", path: `states[${i}]`, message: `state "${s.id}" lacks an exit and is not a debrief state` });
    }
  });
  // every state can reach a debrief state (reverse reachability)
  const debriefs = states.filter((s) => s.kind === "debrief").map((s) => s.id);
  if (debriefs.length === 0) out.push({ check: "V-3", level: "FAIL", path: "states", message: "no debrief state — every path must terminate in debrief" });
  const radj = new Map<unknown, unknown[]>();
  edges.forEach((e) => { if (ids.has(e?.from) && ids.has(e?.to)) radj.set(e.to, [...(radj.get(e.to) ?? []), e.from]); });
  const canDebrief = new Set<unknown>(debriefs);
  const q2: unknown[] = [...debriefs];
  while (q2.length) { const cur = q2.shift()!; for (const prev of radj.get(cur) ?? []) if (!canDebrief.has(prev)) { canDebrief.add(prev); q2.push(prev); } }
  states.forEach((s, i) => {
    if (!canDebrief.has(s.id)) out.push({ check: "V-3", level: "FAIL", path: `states[${i}]`, message: `no path from "${s.id}" reaches a debrief state` });
  });
  // traffic triggers (§3.9)
  let trafficCount = 0; let mayday = false;
  const choiceIds = new Set(edges.map((e) => e?.via?.choiceId).filter(Boolean));
  states.forEach((s, i) => (s?.traffic ?? []).forEach((t, j) => {
    trafficCount++;
    if (t?.mayday === true) mayday = true;
    const path = `states[${i}].traffic[${j}]`;
    if (!([ "on-entry", "after-delay", "on-decision" ] as unknown[]).includes(t?.trigger)) {
      out.push({ check: "V-3", level: "FAIL", path, message: "traffic line declares no §3.9 trigger (on-entry · after-delay · on-decision)" });
    } else if (t.trigger === "after-delay" && !(typeof t.delaySec === "number" && t.delaySec > 0)) {
      out.push({ check: "V-3", level: "FAIL", path, message: "after-delay trigger requires a positive delaySec" });
    } else if (t.trigger === "on-decision" && !choiceIds.has(t.choiceId)) {
      out.push({ check: "V-3", level: "FAIL", path, message: "on-decision trigger names a choiceId no edge carries" });
    }
  }));
  // level shape (§3.8)
  const escalated = states.some((s) => s.kind === "escalated");
  if (pkg.level === 1) {
    if (states.length > 8) out.push({ check: "V-3", level: "FAIL", path: "level", message: `Level 1 allows ≤ 8 states; found ${states.length}` });
    if (trafficCount > 6) out.push({ check: "V-3", level: "FAIL", path: "level", message: `Level 1 allows ≤ 6 traffic lines; found ${trafficCount}` });
    if (escalated) out.push({ check: "V-3", level: "FAIL", path: "level", message: "Level 1 carries no escalated state" });
    if (mayday) out.push({ check: "V-3", level: "FAIL", path: "level", message: "MAYDAY traffic is Level 2+" });
  } else if (pkg.level === 2) {
    if (!escalated) out.push({ check: "V-3", level: "FAIL", path: "level", message: "Level 2 requires at least one escalated state" });
  } else {
    out.push({ check: "V-3", level: "FAIL", path: "level", message: `declared level "${pkg.level}" matches no §3.8 shape` });
  }
}

/* ---------------- V-4 Guardrail scan ---------------- */
const BANNED_CLAIMS: Array<[RegExp, string]> = [
  [/\bcertif(y|ied|ication|ies)\b/i, "certification language"],
  [/\bqualif(y|ied|ication)\b/i, "qualification language"],
  [/\bpass(ed)?\s+the\s+(exam|test|incident)\b/i, "outcome language"],
  [/\bguarantee[ds]?\b/i, "guarantee language"],
  [/\b(field|street|job)[-\s]ready\b/i, "readiness-verdict language"],
  [/\breadiness\s+(verdict|score|grade)\b/i, "readiness-verdict language"],
  [/\byou\s+(passed|failed)\b/i, "pass/fail verdict on the learner"],
  [/\bproves?\s+you\b/i, "proof-of-competence language"],
];
const VOICE_GRADING = /\b(accent|pitch|speech\s*(rate|pattern|disability|impediment)|voice\s*(quality|grading))\b/i;

function v4(pkg: Pkg, out: Finding[]) {
  const texts = learnerTexts(pkg);
  texts.push(["artifact.template", String(pkg.artifact?.template ?? "")]);
  (pkg.surfaces ? Object.entries(pkg.surfaces) : []).forEach(([k, v]) =>
    texts.push([`surfaces.${k}`, String((typeof v === "object" ? v?.template : undefined) ?? v ?? "")]));
  for (const [path, raw] of texts) {
    // The §1 boundary sentence is REQUIRED text and itself says "not a
    // qualification" — it is exempt from the claim scan, verbatim only.
    const text = raw.split(ARTIFACT_BOUNDARY).join(" ");
    for (const [re, label] of BANNED_CLAIMS) {
      if (re.test(text)) out.push({ check: "V-4", level: "FAIL", path, message: `banned claim in learner-facing text: ${label}` });
    }
    if (VOICE_GRADING.test(text)) out.push({ check: "V-4", level: "FAIL", path, message: "grading reference to voice/accent/speech characteristics — never graded, anywhere" });
  }
  if (!String(pkg.artifact?.template ?? "").includes(ARTIFACT_BOUNDARY)) {
    out.push({ check: "V-4", level: "FAIL", path: "artifact.template", message: "artifact template lacks the §1 boundary sentence verbatim" });
  }
  if (pkg.surfaces) {
    for (const face of ["header", "traffic", "scaffold", "reveal"]) {
      const faceVal = pkg.surfaces[face];
      const t = String((typeof faceVal === "object" ? faceVal?.template : undefined) ?? faceVal ?? "");
      if (!t.includes(BOUNDARY_MARKER)) {
        out.push({ check: "V-4", level: "FAIL", path: `surfaces.${face}`, message: "session-surface template lacks the boundary statement" });
      }
    }
    const revealVal = pkg.surfaces.reveal;
    const reveal = String((typeof revealVal === "object" ? revealVal?.template : undefined) ?? revealVal ?? "");
    if (!/standards basis/i.test(reveal)) {
      out.push({ check: "V-4", level: "FAIL", path: "surfaces.reveal", message: "reveal template lacks its standards-basis block" });
    }
  }
  const logicBlob = JSON.stringify({ edges: pkg.edges ?? [], states: (pkg.states ?? []).map((s) => ({ id: s.id, kind: s.kind })) });
  if (VOICE_GRADING.test(logicBlob)) out.push({ check: "V-4", level: "FAIL", path: "package logic", message: "package logic references voice/accent/speech grading" });
}

/* ---------------- V-5 Balance lint (FLAG only) ---------------- */
function v5(pkg: Pkg, out: Finding[]) {
  const governed = new Map<unknown, unknown>();
  (pkg.hooks ?? []).forEach((h) => (h?.governsConsiderationIds ?? []).forEach((cid: string) => governed.set(cid, h.id)));
  (pkg.considerations ?? []).forEach((c, i) => {
    if (c?.id && governed.has(c.id) && c.floor !== true) {
      out.push({ check: "V-5", level: "FLAG", path: `considerations[${i}]`, message: `consideration governed by hook "${governed.get(c.id)}" carries no floor marker — flagged for the SME pass (the validator flags; only the pass judges balance)` });
    }
  });
}

/* ---------------- V-6 Rights + identifiers ---------------- */
const IDENTIFIER_PATTERNS: Array<[RegExp, string]> = [
  [/\b\d{1,5}\s+[A-Z][a-z]+\s+(St|Street|Ave|Avenue|Blvd|Rd|Road|Dr|Drive|Ln|Lane|Way|Ct|Court)\b/, "street address"],
  [/\b(Engine|Ladder|Truck|Rescue|Squad|Battalion)\s+\d+\b/i, "unit number"],
];
function v6(pkg: Pkg, out: Finding[]) {
  const img = pkg.meta?.imagery ?? {};
  for (const field of ["source", "makersLicense", "personsReleases", "marksLocationPermission", "sensitivityReviewer"] as const) {
    if (isBlank(img[field])) out.push({ check: "V-6", level: "FAIL", path: `meta.imagery.${field}`, message: "imagery rights enumeration incomplete (§5: documented rights means the full enumeration on EVERY route)" });
  }
  if (!isBlank(img.sensitivityReviewer) && img.sensitivityReviewer === pkg.meta?.author) {
    out.push({ check: "V-6", level: "FAIL", path: "meta.imagery.sensitivityReviewer", message: "sensitivity reviewer must differ from the package's author (§5 gate)" });
  }
  const cleared = new Set<unknown>((pkg.meta?.humanClearances ?? []).map((c) => c?.hitId));
  for (const [path, text] of learnerTexts(pkg)) {
    for (const [re, label] of IDENTIFIER_PATTERNS) {
      const m = text.match(re);
      if (m && !cleared.has(`${path}:${m[0]}`)) {
        out.push({ check: "V-6", level: "FAIL", path, message: `possible identifier in scene text (${label}: "${m[0]}") — fails until a human clears it in writing (meta.humanClearances)` });
      }
    }
  }
}

/* ---------------- V-7 Label discipline ---------------- */
function v7(pkg: Pkg, out: Finding[]) {
  const label = pkg.meta?.label;
  if (!label) return;
  const runs = label.telemetryRuns;
  if (typeof runs !== "number" || runs < TELEMETRY_LABEL_FLOOR) {
    out.push({ check: "V-7", level: "FAIL", path: "meta.label", message: `package carries a duration/crew label but its telemetry (${runs ?? "none"} paired completions) is below the floor of ${TELEMETRY_LABEL_FLOOR} — unlabeled until the data exists` });
  }
}

/* ---------------- V-8 Scaffold-variant mapping (§9.1) ---------------- */
function v8(pkg: Pkg, out: Finding[]) {
  const canonical = new Set((pkg.scaffold?.elements ?? []).map((e) => e.key ?? e.id));
  (pkg.scaffoldVariants ?? []).forEach((v, i) => {
    (v?.elements ?? []).forEach((el, j) => {
      const key = el?.key;
      if (!key) { out.push({ check: "V-8", level: "FAIL", path: `scaffoldVariants[${i}].elements[${j}]`, message: "variant element carries no key" }); return; }
      if (!canonical.has(key) && el.additive !== true) {
        out.push({ check: "V-8", level: "FAIL", path: `scaffoldVariants[${i}].elements[${j}]`, message: `variant key "${key}" maps onto no canonical element and is not declared additive — the self-check must always render the canonical mapping` });
      }
    });
  });
}

/* ---------------- The run + the two-key gate ---------------- */
export function validatePackage(pkg: Pkg, now: Date = new Date()): ValidationReport {
  const findings: Finding[] = [];
  v1(pkg, findings); v2(pkg, findings); v3(pkg, findings); v4(pkg, findings);
  v5(pkg, findings); v6(pkg, findings); v7(pkg, findings); v8(pkg, findings);
  const failed = findings.some((f) => f.level === "FAIL");
  const flagged = findings.some((f) => f.level === "FLAG");
  return {
    validatorVersion: VALIDATOR_VERSION,
    packageId: String(pkg.id ?? "(no id)"),
    contentHash: contentHash(pkg),
    timestamp: now.toISOString(),
    findings,
    verdict: failed ? "FAILED" : flagged ? "CLEAN_WITH_FLAGS" : "CLEAN",
  };
}

/** §6 two-key gate: a CURRENT validator manifest AND a current SME-pass
 *  record, both bound to the package's present content hash. Any content
 *  edit changes the hash and invalidates both keys together. */
export function publishGate(
  pkg: Pkg,
  manifest: { contentHash: string; verdict: string } | null,
  smePass: { contentHash: string; passer: string; date: string } | null,
): { open: boolean; reasons: string[] } {
  const h = contentHash(pkg);
  const reasons: string[] = [];
  if (!manifest) reasons.push("no validator manifest on file");
  else {
    if (manifest.contentHash !== h) reasons.push("validator manifest is stale (hash mismatch) — re-run required");
    if (manifest.verdict === "FAILED") reasons.push("last validator run FAILED");
  }
  if (!smePass) reasons.push("no SME-pass record on file");
  else if (smePass.contentHash !== h) reasons.push("SME pass is bound to an earlier hash — the package changed since the pass; re-pass required");
  return { open: reasons.length === 0, reasons };
}
