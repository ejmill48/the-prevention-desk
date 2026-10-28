import { MIN_GROUNDED_SCORE, retrieve } from "./grounding";
import { SITE_MAP, SITE_MAP_VERSION, siteMapText, type SiteMapEntry } from "./site-map";
import type { CorpusChunk } from "./types";

/**
 * SITE-HELP — the labeled navigation scope inside Talk to Dispatch
 * (Eric's ruling, Oct 21, 2026, 15:14 PDT, amended 15:17 PDT).
 *
 * Design, per the ruling:
 *  - LABELED + SEPARATE: a site-help turn is answered HERE, from the
 *    site map alone — the study corpus is never consulted, the
 *    provider is never called, and the response carries
 *    `answerKind: "site-help"` + a site scope line so every client
 *    renders it as site help, visibly distinct from a study answer.
 *  - MAP-ONLY: the answer text is COMPOSED from the matched map
 *    entries (their names, blurbs, and paths, verbatim) — there is
 *    no generative step that could invent a door. Below the
 *    grounding floor, the lane answers with the scripted silence
 *    reply: the map doesn't cover that, said plainly.
 *  - ENTITLEMENT: open to every signed-in member (free included —
 *    the 15:17 amendment); the study scope is the members-only one.
 *    Both predicates live in usage.ts, read off the same scope
 *    resolution as the rest of Dispatch.
 *
 * SERVER-ONLY (retrieval runs over the map server-side; routes return
 * the composed answer, never the map itself).
 */

/** The label every client renders on a site-help answer. */
export const SITE_HELP_LABEL = "Site help";

/** The scope line for a site-help answer — chrome, composed from the
 *  map's own version, in the FORK-2 scope-line pattern but naming a
 *  different source: the site map, never study material. */
export function siteHelpScopeLine(): string {
  return `Site help · answered from the Desk site map (v${SITE_MAP_VERSION}) — navigation only, no study material`;
}

/** When the map has nothing to say: say so, never improvise a door. */
export const SITE_HELP_SILENCE =
  "The Desk's site map doesn't cover that, and I won't guess at navigation. Try naming the page or feature you're after — your Library, your Tool Roll, the practice doors, the Timed Run — or reach a human through the Help page and HereToHelp@thepreventiondesk.com.";

/** The map as retrieval candidates — CorpusChunk-shaped so the
 *  estate's own deterministic scorer does the matching, but a
 *  SEPARATE set: these chunks never enter the study corpus, and the
 *  study corpus never enters this lane's candidate set. */
const MAP_CHUNKS: CorpusChunk[] = SITE_MAP.map((entry) => ({
  id: `sitemap:${entry.id}`,
  kind: "doc",
  cert: null,
  certs: [],
  depth: "member",
  sourceId: `site-map.ts#${entry.id}`,
  title: entry.name,
  text: siteMapText(entry),
  citation: null,
}));

const BY_ID: Map<string, SiteMapEntry> = new Map(SITE_MAP.map((e) => [e.id, e]));

export interface SiteHelpAnswer {
  reply: string;
  entries: SiteMapEntry[];
}

/**
 * Compose the site-help answer for a message, or null when the map
 * has nothing at grounding strength (the caller then serves
 * SITE_HELP_SILENCE). The reply text is built from the matched
 * entries only — name, blurb, path, verbatim from the map.
 */
export function composeSiteHelpAnswer(message: string): SiteHelpAnswer | null {
  const scored = retrieve(message, MAP_CHUNKS, 3);
  const hits = scored.filter((s) => s.score >= MIN_GROUNDED_SCORE);
  if (hits.length === 0) return null;
  const entries = hits
    .map((s) => BY_ID.get(s.chunk.id.replace(/^sitemap:/, "")))
    .filter((e): e is SiteMapEntry => Boolean(e));
  if (entries.length === 0) return null;
  const doors = entries.map((e) => `${e.name} — ${e.blurb}\nOpen it at ${e.path}`);
  const reply =
    entries.length > 1
      ? `A few doors match that — closest first:\n\n${doors.join("\n\n")}`
      : doors[0];
  return { reply, entries };
}
