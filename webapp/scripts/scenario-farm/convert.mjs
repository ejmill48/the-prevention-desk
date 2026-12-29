/**
 * The Scenario Farm converter — Twee → paper-incident package JSON.
 *
 * Deliberately dumb (SPEC §2): format fidelity only. It compiles the
 * §3 authoring conventions into the estate's native package format:
 *
 *   passages            → states        (one passage = one state)
 *   links               → edges         ([[choice-id->sN]])
 *   FactSheet passage   → scene.factSheet   (lines become f1, f2, …)
 *   Hooks passage       → hooks         (registered citations)
 *   Package passage     → id / version / class / level / meta
 *   consideration-tagged passages → considerations
 *   bracket trailers    → factIds / trigger / choiceId / delaySec
 *
 * Every judgment — completeness, traceability, citation discipline,
 * graph sanity, guardrails — stays with the existing validator
 * (lib/paper-incident/validator.ts), which this converter never
 * calls, pre-clears, or forks.
 *
 * Loss discipline: any construct with no faithful package mapping is
 * NAMED in the loss report and refuses the whole conversion. Nothing
 * is silently dropped, approximated, or partially emitted: a refused
 * conversion produces no package at all. Constructs the converter
 * *can* map but the package must still prove (missing fact traces,
 * absent metadata, graph bounds) are mapped as-is and left for the
 * validator to judge loudly.
 */

import { parseTwee, TweeParseError } from "./twee.mjs";

/* Estate-standard session boilerplate, verbatim from the package
 * fixture of record (lib/paper-incident/fixtures/scenario-1-draft.json).
 * These are fixed interface surfaces — the boundary sentence and the
 * marker text are required verbatim by validator V-4 — not author
 * content, so authors never write them in Twine; the converter stamps
 * them exactly as a compiler stamps a runtime preamble. */
const STANDARD_SCAFFOLD_ELEMENTS = [
  { key: "conditions", label: "Conditions", prompt: "What do you see, and what is it doing?" },
  { key: "actions", label: "Actions", prompt: "What is underway, and what did you order?" },
  { key: "needs", label: "Needs", prompt: "What do you need that you do not have yet?" },
];
const STANDARD_ARTIFACT_TEMPLATE =
  "PAPER INCIDENT — SESSION ARTIFACT\nSimulation — training artifact. Not an operational record, not a qualification.\n[session record]";
const STANDARD_SURFACES = {
  header: { template: "THE PAPER INCIDENT — an educational simulation of judgment. [session]" },
  traffic: { template: "SIMULATED TRAFFIC — an educational simulation of judgment. [lines]" },
  scaffold: { template: "THE REPORT SCAFFOLD — an educational simulation of judgment. [elements]" },
  reveal: {
    template:
      "WHAT THE SIZE-UP HAD TO CARRY — an educational simulation of judgment.\nStandards basis: the considerations rest on the references named in the package hook list, verified at the SME pass.\n[considerations]",
  },
};

const RESERVED = new Set(["StoryData", "StoryTitle", "StoryStylesheet", "StoryScript", "Package", "FactSheet", "Hooks"]);
const STATE_TAGS = new Set(["conditions", "actions", "needs", "debrief", "escalated"]);
const SCAFFOLD_TAGS = ["conditions", "actions", "needs"];
const CHOICE_ID_RE = /^[a-z0-9][a-z0-9-]*$/;
const STATE_NAME_RE = /^s\d+$/;
const CONSIDERATION_NAME_RE = /^c\d+$/;

const PACKAGE_KEYS = new Map([
  ["id", "id"], ["version", "version"], ["class", "class"], ["level", "level"],
  ["author", "author"], ["door", "doorId"],
  ["imagery-source", "source"], ["imagery-rights", "rightsId"], ["imagery-license", "makersLicense"],
  ["imagery-releases", "personsReleases"], ["imagery-marks", "marksLocationPermission"],
  ["imagery-reviewer", "sensitivityReviewer"],
]);
const IMAGERY_KEYS = new Set(["source", "rightsId", "makersLicense", "personsReleases", "marksLocationPermission", "sensitivityReviewer"]);

/* Unmappable-construct scans (SPEC §3: no freeform HTML, no variables,
 * no macros in v1). Applied to every line destined for learner text. */
const CONSTRUCT_SCANS = [
  [/<<[^>]*>>/, "Twine macro", "macros have no paper-incident counterpart in v1"],
  [/\$[A-Za-z_]/, "Twine variable", "variables have no paper-incident counterpart in v1"],
  [/(^|[^A-Za-z0-9_])_[A-Za-z]/, "Twine temporary variable", "variables have no paper-incident counterpart in v1"],
  [/<\/?[a-zA-Z][a-zA-Z0-9-]*(\s[^<>]*)?>/, "HTML tag", "freeform HTML has no paper-incident counterpart in v1"],
];

function scanLine(text, passage, lineNo, refusals) {
  for (const [re, construct, why] of CONSTRUCT_SCANS) {
    const m = text.match(re);
    if (m) refusals.push({ construct, passage, line: lineNo, text: m[0], detail: why });
  }
}

const LINK_RE = /\[\[([^\]]*)\]\]/g;

function parseLink(inner) {
  // Returns { text|null, target } for the three Twine link forms.
  let m = inner.match(/^(.*?)->(.+)$/);
  if (m) return { text: m[1].trim(), target: m[2].trim() };
  m = inner.match(/^(.+?)<-(.*?)$/);
  if (m) return { text: m[2].trim(), target: m[1].trim() };
  m = inner.match(/^(.*?)\|(.+)$/);
  if (m) return { text: m[1].trim(), target: m[2].trim() };
  return { text: null, target: inner.trim() };
}

/** Extract a trailing bracket trailer "[...]" from a line.
 *  Returns { text, tokens|null } — tokens null when no trailer. */
function splitTrailer(line) {
  const m = line.match(/^(.*?)\s*\[([^\]]*)\]\s*$/);
  if (!m) return { text: line, tokens: null };
  return { text: m[1], tokens: m[2].split(/[\s,]+/).filter(Boolean) };
}

function parseTrafficTrailer(tokens, passage, lineNo, refusals) {
  const out = { trigger: "on-entry", factIds: [] };
  let triggerSeen = false;
  for (const tok of tokens) {
    if (/^f\d+$/.test(tok)) { out.factIds.push(tok); continue; }
    if (tok === "on-entry" || tok === "on-decision" || tok === "after-delay") {
      if (triggerSeen) { refusals.push({ construct: "duplicate trigger in trailer", passage, line: lineNo, text: tok, detail: "a traffic line declares exactly one trigger" }); continue; }
      triggerSeen = true; out.trigger = tok; continue;
    }
    if (tok.startsWith("choice=")) { out.choiceId = tok.slice(7); continue; }
    if (tok.startsWith("delay=")) {
      const n = Number(tok.slice(6));
      if (!Number.isFinite(n) || n <= 0) { refusals.push({ construct: "bad delay in trailer", passage, line: lineNo, text: tok, detail: "delay= names a positive number of seconds" }); continue; }
      out.delaySec = n; continue;
    }
    if (tok === "mayday") { out.mayday = true; continue; }
    refusals.push({ construct: "unknown trailer token", passage, line: lineNo, text: tok, detail: "trailer tokens are fact ids (fN), a trigger (on-entry · on-decision · after-delay), choice=<id>, delay=<sec>, mayday" });
  }
  return out;
}

/**
 * Convert Twee source text to a paper-incident package.
 * Returns { ok: true, pkg, report } or { ok: false, report }.
 * On refusal NO package is produced (never a partial scenario).
 */
export function convertTwee(source) {
  const report = {
    story: { title: null, start: null, ifid: null },
    mapped: { states: 0, edges: 0, facts: 0, hooks: 0, considerations: 0, trafficLines: 0 },
    derivations: [],
    attachments: [],
    notesPassages: [],
    ignoredEditorMetadata: 0,
    refusals: [],
  };
  const refusals = report.refusals;

  let parsed;
  try {
    parsed = parseTwee(source);
  } catch (e) {
    if (e instanceof TweeParseError) {
      refusals.push({ construct: "malformed Twee", passage: null, line: e.line, text: e.reason, detail: "the story file does not parse as Twee 3 — conversion refuses rather than guessing" });
      return { ok: false, report };
    }
    throw e;
  }

  const { storyData, storyTitle, passages } = parsed;
  report.story.title = storyTitle;
  if (storyData) { report.story.ifid = storyData.ifid ?? null; report.story.start = storyData.start ?? null; }

  const byName = new Map(passages.map((p) => [p.name, p]));
  const notesNames = new Set();
  for (const p of passages) {
    if (p.metadata) {
      for (const k of Object.keys(p.metadata)) {
        if (k !== "position" && k !== "size") {
          report.derivations.push({ kind: "editor-metadata-ignored", passage: p.name, detail: `passage metadata key "${k}" is editor data with no package home; ignored` });
        } else report.ignoredEditorMetadata++;
      }
    }
    if (p.tags.includes("notes")) { notesNames.add(p.name); report.notesPassages.push(p.name); }
  }

  // Code/style passages: Twine machinery with no v1 home.
  for (const name of ["StoryStylesheet", "StoryScript"]) {
    const p = byName.get(name);
    if (p && p.body.trim() !== "") {
      refusals.push({ construct: `${name} content`, passage: name, line: p.line, text: p.body.trim().slice(0, 60), detail: "story code/styles have no paper-incident counterpart in v1" });
    }
  }

  /* ---- Package passage → identity + meta ---- */
  const pkgFields = {};
  const imagery = {};
  const pkgPassage = byName.get("Package");
  if (pkgPassage) {
    const seenKeys = new Set();
    pkgPassage.body.split("\n").forEach((raw, i) => {
      const line = raw.trim();
      if (line === "") return;
      const m = line.match(/^([a-z-]+):\s*(.*)$/);
      if (!m) { refusals.push({ construct: "unshaped Package line", passage: "Package", line: pkgPassage.line + 1 + i, text: line, detail: "Package lines are 'key: value'" }); return; }
      const [, key, value] = m;
      if (!PACKAGE_KEYS.has(key)) { refusals.push({ construct: "unknown Package key", passage: "Package", line: pkgPassage.line + 1 + i, text: key, detail: `known keys: ${[...PACKAGE_KEYS.keys()].join(", ")}` }); return; }
      if (seenKeys.has(key)) { refusals.push({ construct: "duplicate Package key", passage: "Package", line: pkgPassage.line + 1 + i, text: key, detail: "each Package key appears once" }); return; }
      seenKeys.add(key);
      const field = PACKAGE_KEYS.get(key);
      if (field === "level") {
        const n = Number(value);
        if (!Number.isInteger(n)) { refusals.push({ construct: "non-integer level", passage: "Package", line: pkgPassage.line + 1 + i, text: value, detail: "level maps to the package's numeric level" }); return; }
        pkgFields.level = n;
      } else if (IMAGERY_KEYS.has(field)) imagery[field] = value;
      else if (field === "author") pkgFields.author = value;
      else if (field === "doorId") pkgFields.doorId = value;
      else pkgFields[field] = value;
    });
  }

  /* ---- FactSheet passage → scene.factSheet ---- */
  const factSheet = [];
  const factPassage = byName.get("FactSheet");
  if (factPassage) {
    factPassage.body.split("\n").forEach((raw, i) => {
      const line = raw.trim();
      if (line === "") return;
      scanLine(line, "FactSheet", factPassage.line + 1 + i, refusals);
      const assigned = `f${factSheet.length + 1}`;
      const pm = line.match(/^f(\d+)\s*[:.]\s*(.*)$/);
      let text = line;
      if (pm) {
        if (`f${pm[1]}` !== assigned) {
          refusals.push({ construct: "fact id out of order", passage: "FactSheet", line: factPassage.line + 1 + i, text: `f${pm[1]}`, detail: `facts are id'd by line order; this line is ${assigned}` });
          return;
        }
        text = pm[2];
      }
      factSheet.push({ id: assigned, text });
    });
  }
  report.mapped.facts = factSheet.length;

  /* ---- Hooks passage → hooks ---- */
  const hooks = [];
  const hookPassage = byName.get("Hooks");
  if (hookPassage) {
    hookPassage.body.split("\n").forEach((raw, i) => {
      const line = raw.trim();
      if (line === "") return;
      const lineNo = hookPassage.line + 1 + i;
      const parts = line.split("|").map((s) => s.trim());
      const standard = parts[0];
      if (!standard || parts.length < 2) {
        refusals.push({ construct: "unshaped Hooks line", passage: "Hooks", line: lineNo, text: line, detail: "Hooks lines are 'STANDARD | pinpoint: … (| governs: cN, …)' or 'STANDARD | absent-by-design'" });
        return;
      }
      const hook = { id: `h${hooks.length + 1}`, standard };
      let okLine = true;
      for (const part of parts.slice(1)) {
        if (part.startsWith("pinpoint:")) { hook.pinpoint = part.slice(9).trim(); scanLine(hook.pinpoint, "Hooks", lineNo, refusals); }
        else if (part === "absent-by-design") hook.absentByDesign = true;
        else if (part.startsWith("governs:")) hook.governsConsiderationIds = part.slice(8).split(/[\s,]+/).filter(Boolean);
        else { refusals.push({ construct: "unknown Hooks field", passage: "Hooks", line: lineNo, text: part, detail: "fields are pinpoint:, absent-by-design, governs:" }); okLine = false; }
      }
      if (okLine) hooks.push(hook);
    });
  }
  report.mapped.hooks = hooks.length;

  /* ---- Classify passages ---- */
  const considerationPassages = new Map();
  const statePassages = [];
  for (const p of passages) {
    if (RESERVED.has(p.name) || notesNames.has(p.name)) continue;
    if (p.tags.includes("consideration")) {
      if (!CONSIDERATION_NAME_RE.test(p.name)) {
        refusals.push({ construct: "consideration name", passage: p.name, line: p.line, text: p.name, detail: "consideration passages are named c1, c2, … (the name is the consideration id)" });
        continue;
      }
      considerationPassages.set(p.name, p);
      continue;
    }
    if (!STATE_NAME_RE.test(p.name)) {
      refusals.push({ construct: "unmappable passage", passage: p.name, line: p.line, text: p.name, detail: "state passages are named s0, s1, … (one passage = one state); reserved and consideration/notes-tagged passages are the only others" });
      continue;
    }
    for (const tag of p.tags) {
      if (!STATE_TAGS.has(tag) && tag !== "notes") {
        refusals.push({ construct: "unknown state tag", passage: p.name, line: p.line, text: tag, detail: `state tags in v1: ${[...STATE_TAGS].join(", ")}` });
      }
    }
    statePassages.push(p);
  }

  /* ---- Start state ---- */
  const startName = storyData?.start ?? null;
  if (!startName) {
    refusals.push({ construct: "no start passage", passage: "StoryData", line: null, text: "(absent)", detail: "StoryData must name the start passage — the converter will not guess the initial state" });
  } else if (!byName.has(startName)) {
    refusals.push({ construct: "start passage not found", passage: "StoryData", line: null, text: startName, detail: "the named start passage does not exist in the story" });
  } else if (!statePassages.includes(byName.get(startName))) {
    refusals.push({ construct: "start is not a state", passage: startName, line: byName.get(startName).line, text: startName, detail: "the start passage must be a state passage (sN)" });
  }

  /* ---- States + edges ---- */
  const states = [];
  const edges = [];
  const edgeKeys = new Set();
  for (const p of statePassages) {
    const isStart = p.name === startName;
    const scaffoldTags = p.tags.filter((t) => SCAFFOLD_TAGS.includes(t));
    if (scaffoldTags.length > 1) {
      refusals.push({ construct: "multiple scaffold tags", passage: p.name, line: p.line, text: scaffoldTags.join(", "), detail: "a state's decision point serves one scaffold prompt" });
    }
    const hasDebrief = p.tags.includes("debrief");
    const hasEscalated = p.tags.includes("escalated");
    if (hasDebrief && hasEscalated) {
      refusals.push({ construct: "conflicting state kind", passage: p.name, line: p.line, text: p.tags.join(", "), detail: "a state passage carries exactly one kind tag — debrief and escalated conflict; the converter refuses rather than silently keeping one and dropping the other (VF-1)" });
    }
    let kind;
    if (isStart) {
      kind = "initial";
      if (hasDebrief || hasEscalated) {
        refusals.push({ construct: "conflicting state kind", passage: p.name, line: p.line, text: p.tags.join(", "), detail: "the start passage is the initial state; it cannot also be tagged debrief/escalated" });
      }
    } else if (hasDebrief) kind = "debrief";
    else if (hasEscalated) kind = "escalated";
    else kind = "developed";

    const state = { id: p.name, kind, traffic: [] };
    if (scaffoldTags.length === 1) state.scaffold = scaffoldTags[0];

    p.body.split("\n").forEach((raw, i) => {
      const lineNo = p.line + 1 + i;
      const line = raw.trim();
      if (line === "") return;
      const links = [...line.matchAll(LINK_RE)];
      const withoutLinks = line.replace(LINK_RE, "").trim();
      if (links.length > 0 && withoutLinks !== "") {
        refusals.push({ construct: "inline link in prose", passage: p.name, line: lineNo, text: line.slice(0, 80), detail: "links stand on their own line in v1 — a link embedded in a text line has no faithful mapping" });
        return;
      }
      if (links.length > 0) {
        for (const lm of links) {
          const { text, target } = parseLink(lm[1]);
          const targetPassage = byName.get(target);
          if (!targetPassage) {
            refusals.push({ construct: "link to unknown passage", passage: p.name, line: lineNo, text: lm[0], detail: `no passage named "${target}" exists` });
            continue;
          }
          if (considerationPassages.has(target)) {
            report.attachments.push({ state: p.name, consideration: target });
            continue;
          }
          if (!statePassages.includes(targetPassage)) {
            refusals.push({ construct: "link to non-state passage", passage: p.name, line: lineNo, text: lm[0], detail: `"${target}" is not a state passage; links from a state go to states (edges) or considerations (attachments)` });
            continue;
          }
          let choiceId;
          if (text === null) {
            choiceId = `to-${target}`;
            report.derivations.push({ kind: "choice-id-derived", passage: p.name, line: lineNo, detail: `bare link [[${target}]] carries no choice text; choiceId derived as "${choiceId}"` });
          } else if (!CHOICE_ID_RE.test(text)) {
            refusals.push({ construct: "prose link text", passage: p.name, line: lineNo, text: lm[0], detail: "link text is the edge's choiceId in v1 and must be id-shaped (lowercase, digits, hyphens): [[choice-id->sN]]" });
            continue;
          } else choiceId = text;
          const key = `${p.name}:${choiceId}`;
          if (edgeKeys.has(key)) {
            refusals.push({ construct: "duplicate choiceId from one state", passage: p.name, line: lineNo, text: choiceId, detail: "two edges from one state cannot share a choiceId" });
            continue;
          }
          edgeKeys.add(key);
          edges.push({ from: p.name, via: { choiceId }, to: target });
        }
        return;
      }
      // A traffic line.
      scanLine(line, p.name, lineNo, refusals);
      const { text, tokens } = splitTrailer(line);
      const traffic = tokens === null
        ? { line: text, trigger: "on-entry", factIds: [] }
        : (() => { const t = parseTrafficTrailer(tokens, p.name, lineNo, refusals); return { line: text, ...t }; })();
      // Fixture-shaped field order: line, trigger, choiceId?, delaySec?, mayday?, factIds.
      const ordered = { line: traffic.line, trigger: traffic.trigger };
      if (traffic.choiceId) ordered.choiceId = traffic.choiceId;
      if (traffic.delaySec) ordered.delaySec = traffic.delaySec;
      if (traffic.mayday) ordered.mayday = true;
      ordered.factIds = traffic.factIds;
      state.traffic.push(ordered);
      report.mapped.trafficLines++;
    });
    states.push(state);
  }
  report.mapped.states = states.length;
  report.mapped.edges = edges.length;

  /* ---- Considerations ---- */
  const considerations = [];
  for (const [name, p] of considerationPassages) {
    const bodyLines = p.body.split("\n");
    bodyLines.forEach((raw, i) => scanLine(raw.trim(), name, p.line + 1 + i, refusals));
    const { text, tokens } = splitTrailer(p.body.trim());
    const c = { id: name, text: text.trim() };
    if (tokens === null) {
      c.factIds = []; // no trace — the validator's V-2 judges this loudly
    } else {
      const factIds = [];
      for (const tok of tokens) {
        if (/^f\d+$/.test(tok)) factIds.push(tok);
        else if (tok === "floor") c.floor = true;
        else refusals.push({ construct: "unknown trailer token", passage: name, line: p.line, text: tok, detail: "consideration trailers carry fact ids (fN) and optionally 'floor'" });
      }
      c.factIds = factIds;
    }
    // Package field order per fixture: id, text, factIds, floor.
    const ordered = { id: c.id, text: c.text, factIds: c.factIds };
    if (c.floor) ordered.floor = true;
    considerations.push(ordered);
  }
  considerations.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  report.mapped.considerations = considerations.length;

  if (refusals.length > 0) return { ok: false, report };

  const pkg = {
    id: pkgFields.id,
    version: pkgFields.version,
    class: pkgFields.class,
    level: pkgFields.level,
    scene: { images: [], factSheet },
    scaffold: { elements: STANDARD_SCAFFOLD_ELEMENTS },
    states,
    edges,
    considerations,
    hooks,
    artifact: { template: STANDARD_ARTIFACT_TEMPLATE },
    surfaces: STANDARD_SURFACES,
    meta: {
      author: pkgFields.author,
      doorId: pkgFields.doorId,
      imagery,
    },
  };
  // Drop undefined identity fields so the validator sees absence, not nulls.
  for (const k of ["id", "version", "class", "level"]) if (pkg[k] === undefined) delete pkg[k];
  if (pkg.meta.author === undefined) delete pkg.meta.author;
  if (pkg.meta.doorId === undefined) delete pkg.meta.doorId;

  return { ok: true, pkg, report };
}
