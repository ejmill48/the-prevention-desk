/**
 * Field Mode — view resolution, link-outs, and drill grading
 * (Run #5, Oct 27, 2026).
 *
 * THE TWO-KEY GATE. A jurisdiction serves its overlay only when
 * BOTH keys turn: (1) the registry (lib/fieldmode-registry.ts)
 * marks it "built", AND (2) an overlay is actually registered for
 * it in OVERLAYS below. Either key alone serves nothing:
 *   - registered + no overlay  → the honest registered state
 *     (the registry page: what the jurisdiction's code picture is,
 *     what its build still takes — no stops, no drills, nothing
 *     borrowed from a built neighbour);
 *   - overlay present + registry not "built" → still the registered
 *     state. Registering content can never flip a jurisdiction
 *     live on its own; the registry status is the Desk's word that
 *     a build cleared, and content arrives under it, never ahead
 *     of it;
 *   - registry "built" + overlay missing → the registered state
 *     too (fail-closed: a built CLAIM without content serves the
 *     honest not-built face, never a partial render).
 * An id the registry does not know at all resolves "unregistered",
 * and the route answers it with a 404 — no page, no placeholder.
 *
 * LINK-OUTS. A stop's base link is built by the estate's verified
 * citation resolver (lib/codebook.ts) — the same fail-quiet law:
 * a link only where the construction was verified, otherwise the
 * citation prints as text with its reason. The delta link is the
 * state chapter's own free-read page (verified at registry build);
 * the section number beside it is text, never a constructed
 * section URL. No path in this module can emit an NFPA URL or an
 * UpCodes URL — the resolver refuses the first by construction and
 * the second exists nowhere in the Desk's data.
 *
 * GRADING LIVES HERE, server-side. The client runner receives
 * drills WITHOUT their keys (see publicDrills); gradeFieldDrill is
 * the only path that can judge a choice, and it knows nothing about
 * jurisdictions whose overlays are not built — an unbuilt drill id
 * grades exactly like an invented one: null, which the API turns
 * into a refusal.
 */
import { resolveSegment, type PinpointOutcome } from "./codebook";
import {
  fieldModeJurisdiction,
  type FieldModeJurisdiction,
} from "./fieldmode-registry";
import {
  WA_OVERLAY,
  type FieldDrill,
  type FieldStop,
} from "./fieldmode-wa";

export interface FieldOverlay {
  jurisdictionId: string;
  method: readonly string[];
  stops: readonly FieldStop[];
  collisions: readonly { id: string; title: string; note: string }[];
  drills: readonly FieldDrill[];
}

/** The overlay table — the second key. An entry appears here only
 *  when its build has actually landed. WA is the reference
 *  implementation; OH, GA, MN register here in sequence as each
 *  build clears, and not before. */
export const FIELD_MODE_OVERLAYS: Readonly<Record<string, FieldOverlay>> = {
  wa: WA_OVERLAY,
};

export type FieldModeView =
  | { state: "unregistered" }
  | { state: "registered"; entry: FieldModeJurisdiction }
  | { state: "built"; entry: FieldModeJurisdiction; overlay: FieldOverlay };

/**
 * Resolve what a jurisdiction id may serve. Pure, so the harness
 * can prove the gate against synthetic entries and overlay tables
 * (the stub-registration proofs) without touching the real tables.
 */
export function resolveFieldModeView(
  entry: FieldModeJurisdiction | undefined,
  overlay: FieldOverlay | undefined,
): FieldModeView {
  if (!entry) return { state: "unregistered" };
  if (entry.status !== "built" || !overlay || overlay.jurisdictionId !== entry.id) {
    return { state: "registered", entry };
  }
  return { state: "built", entry, overlay };
}

export function fieldModeView(id: string): FieldModeView {
  const entry = fieldModeJurisdiction(id);
  return resolveFieldModeView(entry, entry ? FIELD_MODE_OVERLAYS[entry.id] : undefined);
}

/** The overlay for a jurisdiction, or null — null for every
 *  unbuilt and unregistered id, by the two-key rule. */
export function fieldModeOverlayFor(id: string): FieldOverlay | null {
  const view = fieldModeView(id);
  return view.state === "built" ? view.overlay : null;
}

/* ── Link-outs ─────────────────────────────────────────────────── */

export type BaseLink =
  | { kind: "link"; url: string; label: string }
  | { kind: "text"; label: string; reason: string };

/** The base book's link for a stop: a verified section/chapter URL
 *  behind the estate's small book-edition label, or the citation as
 *  text with the resolver's named reason. Never a guessed URL. */
export function stopBaseLink(stop: FieldStop): BaseLink {
  const segment = stop.base.section.startsWith("Chapter")
    ? `${stop.base.edition} ${stop.base.doc} Ch. ${stop.base.section.replace("Chapter ", "")}`
    : `${stop.base.edition} ${stop.base.doc} §${stop.base.section}`;
  const result = resolveSegment(segment);
  const outcome: PinpointOutcome | undefined = result.outcomes[0];
  const label = `${stop.base.doc} ${stop.base.edition}`;
  if (outcome?.kind === "link") {
    return { kind: "link", url: outcome.url, label };
  }
  return {
    kind: "text",
    label,
    reason: outcome?.kind === "text" ? outcome.reason : "unparseable-segment",
  };
}

/** The delta link for a stop: the state chapter's verified
 *  free-read page. The WAC section number is text beside it. */
export function stopDeltaLink(stop: FieldStop): { url: string; cite: string } {
  return { url: stop.wa.chapterUrl, cite: stop.wa.cite };
}

/* ── Drills: public shape + server-side grading ───────────────── */

export interface PublicDrill {
  id: string;
  section: string;
  scenario: string;
  prompt: string;
  options: string[];
  targetSeconds: number;
  stopId: string;
}

/** Drills as the client may see them — the key (answerIndex) and
 *  the explanation never leave the server in this shape. */
export function publicDrills(overlay: FieldOverlay): PublicDrill[] {
  return overlay.drills.map((d) => ({
    id: d.id,
    section: d.key.section,
    scenario: d.scenario,
    prompt: d.prompt,
    options: [...d.options],
    targetSeconds: d.targetSeconds,
    stopId: d.stopId,
  }));
}

export interface DrillGrade {
  correct: boolean;
  why: string;
  targetSeconds: number;
  stop: { topic: string; baseCite: string; waCite: string };
  baseLink: BaseLink;
  deltaUrl: string;
}

/**
 * Grade one choice against the server-held key. Returns null for
 * an unknown jurisdiction, an unbuilt jurisdiction, an unknown
 * drill, or a malformed choice — the API refuses all four the same
 * way, and no key material exists to leak for an unbuilt state.
 */
export function gradeFieldDrill(
  jurisdictionId: string,
  drillId: string,
  choice: unknown,
): DrillGrade | null {
  const overlay = fieldModeOverlayFor(jurisdictionId);
  if (!overlay) return null;
  const drill = overlay.drills.find((d) => d.id === drillId);
  if (!drill) return null;
  if (
    typeof choice !== "number" ||
    !Number.isInteger(choice) ||
    choice < 0 ||
    choice >= drill.options.length
  ) {
    return null;
  }
  const stop = overlay.stops.find((s) => s.id === drill.stopId);
  if (!stop) return null;
  const baseRef = stop.base.section.startsWith("Chapter")
    ? `${stop.base.doc} ${stop.base.edition} ${stop.base.section}`
    : `${stop.base.doc} ${stop.base.edition} §${stop.base.section}`;
  return {
    correct: choice === drill.answerIndex,
    why: drill.why,
    targetSeconds: drill.targetSeconds,
    stop: {
      topic: stop.topic,
      baseCite: `${baseRef} — ${stop.base.title}`,
      waCite: `${stop.wa.cite} — ${stop.wa.title}`,
    },
    baseLink: stopBaseLink(stop),
    deltaUrl: stop.wa.chapterUrl,
  };
}
