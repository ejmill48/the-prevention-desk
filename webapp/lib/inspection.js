"use strict";
/**
 * Walk the Inspection — the Inspection Simulator engine core (Run:
 * Inspection Simulator v1, Oct 27, 2026; Scenario 1 passed Eric's
 * accuracy pass at the CEO seat, Oct 27, 2026 — the fixed parameters
 * below are the pass's, inscribed in the Build Spec's Pass note).
 *
 * Pure module, zero runtime imports — the same discipline as
 * lib/tei.ts: the server grader (the /api/grade "inspection" branch),
 * the client runner (which mirrors the bands for display only), and
 * the audit harness (scripts/inspection-harness.mjs) all run THIS
 * code, so the scoring rule exists in exactly one place.
 *
 * SCORING (Eric's pass, Oct 27, 2026 — the draft's numbers, passed
 * as presented): a finding found earns FINDING_POINTS; the correct
 * citation on top earns CITATION_POINTS more; flagging a compliant
 * item is a false alarm and DEDUCTS FALSE_ALARM_PENALTY. A finding
 * found with the wrong citation earns the finding points only (you
 * saw it; you cited it wrong — the most instructor-like feedback the
 * Desk owns). Missed findings earn nothing. Points never go below
 * zero. Verdict bands sit at 90 / 70 / 50 percent of the maximum.
 *
 * Deterministic by construction: no randomness anywhere in the walk,
 * the scoring, or the verdict — a filed report grades exactly the
 * same way every time.
 *
 * KEY SAFETY: the key (each finding's correctOption index) lives only
 * in the server-side scenario document (data/inspections/*.json,
 * loaded by lib/inspection.server.ts). publicScenario() projects a
 * view whose types have NO key field at all — the same shape
 * discipline as PublicQuestion in lib/types.ts — so no projection of
 * a scenario can leak its key. Every hotspot, finding or compliant,
 * carries a four-option pick-list in the projection, so the payload
 * shape never reveals which hotspots are findings.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.INSPECTION_BANDS = exports.FALSE_ALARM_PENALTY = exports.CITATION_POINTS = exports.FINDING_POINTS = void 0;
exports.publicScenario = publicScenario;
exports.bandForPct = bandForPct;
exports.scenarioFindings = scenarioFindings;
exports.maxPoints = maxPoints;
exports.gradeInspection = gradeInspection;
/** Build the keyless projection: hotspots keep their labels,
 *  observations, and pick-lists; keys and rationales stay
 *  server-side. */
function publicScenario(s) {
    return {
        id: s.id,
        title: s.title,
        occupancy: s.occupancy,
        level: s.level,
        intro: s.intro,
        zones: s.zones.map((z) => ({
            id: z.id,
            name: z.name,
            sceneNote: z.sceneNote,
            hotspots: z.hotspots.map((h) => ({
                id: h.id,
                label: h.label,
                observe: h.finding ? h.finding.statement : (h.observe ?? h.label),
                options: [...h.options],
            })),
        })),
        hotspotCount: s.zones.reduce((n, z) => n + z.hotspots.length, 0),
        findingCount: scenarioFindings(s).length,
    };
}
/* ---------- scoring (the pass's numbers) ---------- */
exports.FINDING_POINTS = 2;
exports.CITATION_POINTS = 1;
exports.FALSE_ALARM_PENALTY = 1;
/** Verdict bands at 90 / 70 / 50 (Eric's pass, Oct 27, 2026).
 *  Desk Check-style words; no pass predictions, no outcome claims. */
exports.INSPECTION_BANDS = [
    {
        key: "command",
        minPct: 90,
        label: "Command of the walk",
        note: "You found what was planted and cited it clean. This is the standard the report is judged by.",
    },
    {
        key: "solid",
        minPct: 70,
        label: "Solid walk",
        note: "Most of the report holds up. Work the misses below — they are the findings an owner would have kept.",
    },
    {
        key: "developing",
        minPct: 50,
        label: "Developing eye",
        note: "Half the report holds. The misses and false alarms below are the reps: walk it again and watch what changes.",
    },
    {
        key: "first-walk",
        minPct: 0,
        label: "First walk",
        note: "Every inspector's first walks look like this. Read each verdict below, then walk it again — the building has not changed.",
    },
];
function bandForPct(pct) {
    for (const b of exports.INSPECTION_BANDS)
        if (pct >= b.minPct)
            return b;
    return exports.INSPECTION_BANDS[exports.INSPECTION_BANDS.length - 1];
}
function scenarioFindings(s) {
    return s.zones.flatMap((z) => z.hotspots.filter((h) => h.finding));
}
function maxPoints(s) {
    return scenarioFindings(s).length * (exports.FINDING_POINTS + exports.CITATION_POINTS);
}
/** Grade one filed report. Pure and deterministic. */
function gradeInspection(s, flags) {
    const byId = new Map();
    for (const f of flags)
        if (!byId.has(f.hotspotId))
            byId.set(f.hotspotId, f);
    const max = maxPoints(s);
    let points = 0;
    let found = 0;
    let cited = 0;
    let falseAlarms = 0;
    const verdicts = [];
    for (const z of s.zones) {
        for (const h of z.hotspots) {
            const flag = byId.get(h.id);
            const pickedLabel = flag && Number.isInteger(flag.pickIndex) && flag.pickIndex >= 0 && flag.pickIndex < h.options.length
                ? h.options[flag.pickIndex]
                : null;
            if (h.finding) {
                const correctLabel = h.finding.citation.label;
                if (!flag) {
                    verdicts.push({
                        hotspotId: h.id,
                        label: h.label,
                        zoneName: z.name,
                        outcome: "missed",
                        points: 0,
                        pickedLabel: null,
                        correctLabel,
                        statement: h.finding.statement,
                        note: h.finding.rationale,
                    });
                }
                else if (flag.pickIndex === h.finding.correctOption) {
                    found += 1;
                    cited += 1;
                    points += exports.FINDING_POINTS + exports.CITATION_POINTS;
                    verdicts.push({
                        hotspotId: h.id,
                        label: h.label,
                        zoneName: z.name,
                        outcome: "cited",
                        points: exports.FINDING_POINTS + exports.CITATION_POINTS,
                        pickedLabel,
                        correctLabel,
                        statement: h.finding.statement,
                        note: h.finding.rationale,
                    });
                }
                else {
                    found += 1;
                    points += exports.FINDING_POINTS;
                    verdicts.push({
                        hotspotId: h.id,
                        label: h.label,
                        zoneName: z.name,
                        outcome: "found-uncited",
                        points: exports.FINDING_POINTS,
                        pickedLabel,
                        correctLabel,
                        statement: h.finding.statement,
                        note: h.finding.rationale,
                    });
                }
            }
            else if (flag) {
                falseAlarms += 1;
                points -= exports.FALSE_ALARM_PENALTY;
                verdicts.push({
                    hotspotId: h.id,
                    label: h.label,
                    zoneName: z.name,
                    outcome: "false-alarm",
                    points: -exports.FALSE_ALARM_PENALTY,
                    pickedLabel,
                    correctLabel: null,
                    statement: null,
                    note: h.compliantNote ?? "Compliant — nothing to write up here.",
                });
            }
            else {
                verdicts.push({
                    hotspotId: h.id,
                    label: h.label,
                    zoneName: z.name,
                    outcome: "left-alone",
                    points: 0,
                    pickedLabel: null,
                    correctLabel: null,
                    statement: null,
                    note: h.compliantNote ?? "Compliant — nothing to write up here.",
                });
            }
        }
    }
    const floored = Math.max(0, points);
    const pct = max > 0 ? Math.round((floored / max) * 100) : 0;
    return {
        scenarioId: s.id,
        points: floored,
        maxPoints: max,
        pct,
        findingsTotal: scenarioFindings(s).length,
        findingsFound: found,
        citationsCorrect: cited,
        falseAlarms,
        band: bandForPct(pct),
        verdicts,
    };
}
