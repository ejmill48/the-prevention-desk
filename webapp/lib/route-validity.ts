/**
 * Request-time slug validity for the dynamic route families —
 * the soft-404 cure (Site Panel Defect 4, Oct 22, 2026).
 *
 * WHY THIS LIVES IN THE PROXY'S PATH: under Cache Components, every
 * request-time check (cookies, `connection()`) must render inside a
 * <Suspense> boundary, so a page's own notFound() can only fire AFTER
 * the static shell has streamed — the response keeps its 200 status
 * and the 404 exists only as a payload confession
 * (`NEXT_HTTP_ERROR_FALLBACK;404`). The Next docs name the two ways a
 * 404 keeps its status: call notFound() before streaming starts, or
 * run "a request-time check in Proxy before the page renders"
 * (node_modules/next/dist/docs/01-app/03-api-reference/04-functions/
 * not-found.md). This module is that check; proxy.ts rewrites a failed
 * slug to /__desk-404, a route that reaches notFound() at prerender
 * and therefore serves the branded not-found with a true 404 status.
 *
 * The pages keep their own notFound() calls as a second line (they
 * still govern any path that reaches render without the proxy).
 *
 * KEEP IN SYNC: the cert set is imported live from lib/certs (the
 * same source the pages validate against). The Lab id set is a
 * literal copy of the LAB_CARDS ids (lib/lab-lookup, built from the
 * generated lib/lab-data slices) — it is NOT imported because the
 * proxy bundle must not pull the Lab data slices in; the Lane B
 * exercise harness (hidden_files/wave-2026-10-22/) re-derives the ids
 * from lib/lab-data and fails if this list and the data disagree.
 * The static sibling routes under the same prefixes (real pages, not
 * slugs) are named in STATIC_SIBLINGS and always pass.
 *
 * EXTENSION (Oct 22, 2026 — the two families Lane B flagged out of
 * its scope, cured with the same mechanism):
 *
 * - /source/[questionId]: the valid set is the id set of
 *   questionById() (lib/questions.ts) — enumerable, but the banks
 *   themselves must never enter the proxy bundle (they carry stems,
 *   options, and answer keys). The guard imports IDS ONLY from
 *   data/source-question-ids.json, a GENERATED file:
 *   scripts/build-source-question-ids.mjs derives it from exactly
 *   the seven bank files lib/questions.ts folds into
 *   QUESTION_BY_ID, `npm run prebuild` regenerates it in the build
 *   path, and the script's --check mode re-derives and fails on
 *   drift (the lab-id sync proof, mechanized). Never hand-edit
 *   the JSON.
 * - /library/collections/[id] (Panel 1 Defect 13): collection ids
 *   are runtime member data — minted per collection by
 *   newId("col") (lib/store.ts) as `col_` + crypto.randomUUID() —
 *   and existence is PER-READER (lib/collections.server.ts
 *   guardrail 3: a non-member must not learn a collection exists),
 *   so no static id set can ever be this family's truth. The
 *   enumerable truth is the minted FORMAT: an id outside
 *   COLLECTION_ID_RE cannot resolve and is 404'd here; a
 *   well-formed id passes to the page, whose API answers 404 to
 *   anyone outside the crew and whose client renders its
 *   not-available face — existence stays exactly as hidden as
 *   the API keeps it.
 * - /profile/success/hiring-road/[stage] (Error Hunt Lane 1
 *   F-05, Oct 22, 2026): the Hiring Road stage rooms were the one
 *   dynamic family this guard did not cover, so a bogus stage
 *   answered the Lane B disease in its original form — HTTP 200
 *   carrying the branded 404 (the [stage] page's own notFound()
 *   fires only after the static shell streams). The valid set is
 *   the ROAD_STAGES slugs (lib/road-stages.ts) — a literal copy
 *   below, NOT imported, for the same bundle reason as the Lab
 *   ids (the stages module carries the full room prose); the
 *   completion exercise re-derives the slugs from lib/road-stages
 *   and fails on drift. The index page (no fourth segment) and
 *   the page's own notFound() second line are untouched. The
 *   guard judges BOTH prefixes by this set: the canonical
 *   /profile path directly, and the legacy /profession path as
 *   the proxy sees it before next.config's 308 carries it to
 *   the canonical home (registry-parity cure, Nov 1, 2026 —
 *   ROAD_STAGE_IDS completed with chiefs-interview the same
 *   pass; before it the branch keyed only the legacy prefix and
 *   the canonical family stood unguarded).
 * - /bureau/training-officer/field-mode/[state] (SF-1 RE-SPEC,
 *   Eric's ruling, Oct 27, 2026; Master List §1 item 9): the
 *   Field Mode state face's own notFound() fires inside its
 *   Suspense child, after the shell streams — the same soft-200
 *   disease in its last unguarded family. The named page-level
 *   cure (dynamicParams = false + generateStaticParams) is
 *   framework-rejected under Cache Components (isolated build
 *   EXIT 1, Re-Fire Record §7) and STAYS rejected; the ruled
 *   re-spec is this proxy-layer check, against the jurisdiction
 *   registry. The valid set DERIVES from the registry of record
 *   (FIELD_MODE_JURISDICTIONS, lib/fieldmode-registry.ts —
 *   imported live like the cert set; no parallel hardcoded
 *   list), so a jurisdiction joins this guard by being
 *   registered — G-4's Ohio registration is the worked example.
 *   Registered states pass untouched (WA built · OH/GA/MN the
 *   honest not-built face); an unregistered state hard-404s
 *   here. Segment case is judged as the registry's own lookup
 *   judges it (fieldModeJurisdiction lowercases). The legacy
 *   /field-mode/[state] prefix is judged by the same set:
 *   next.config.ts 308s it to the canonical path, and the guard
 *   refuses an unregistered state at whichever hop it is seen.
 *   The signed-out gate posture is untouched — like every family
 *   here, this check runs only where the gate lets the request
 *   through (see proxy.ts).
 * - /field-training/[slug] (CURE-09, Oct 30, 2026): the Field
 *   Training topic faces meet the same disease — the topic page's
 *   own notFound() fires in its shell after the prerendered shell
 *   streams, so a bogus topic answered 200 with the branded 404
 *   face in its payload. The valid set is the eleven topic slugs
 *   of record (lib/field-training.ts, FIELD_TRAINING_TOPICS) — a
 *   literal copy below, NOT imported, for the same bundle reason
 *   as the Lab ids (the corpus module carries the full panel
 *   prose; the proxy bundle must never pull it in). The
 *   verification exercise re-derives the slugs from
 *   lib/field-training.ts and fails on drift. The section index
 *   (/field-training itself, one segment) always passes; the
 *   page's own notFound() stays as the second line.
 * - /store/[group] (F-1 cure, Nov 2, 2026): the Digital Store's
 *   group pages (Products Doors build, Nov 2, 2026) stood
 *   outside this guard, so an unknown group answered the Lane B
 *   disease in its current form — the [group] page's own
 *   notFound() fires after `connection()`, behind the streamed
 *   shell, and a bogus group served the branded 404 at HTTP
 *   200. The valid set is the twelve PRODUCT_GROUPS slugs
 *   (lib/product-groups.ts) — a literal copy below, NOT
 *   imported: the mapping module imports lib/products.ts (the
 *   whole catalog) for its assignment work, and the proxy
 *   bundle must never carry the catalog (the same bundle
 *   reason as the Lab ids, the road stages, and the Field
 *   Training topics). The copy's tie is mechanized:
 *   scripts/check-store-group-ids.mjs re-derives the slug set
 *   from lib/product-groups.ts, fails on any drift between the
 *   mapping and this list, and exercises this predicate over
 *   the whole /store family. The /store index itself (one
 *   segment) always passes; the three honestly-empty groups
 *   (hazmat-awareness · ops · technician) are valid slugs and
 *   serve their honest states — empty is a state, not a 404;
 *   the page's own notFound() stays as the second line.
 * - /practice/[cert]/subjects/[subject]/flashcards (soft-404
 *   rider, QA's Charge 2 adjudication, Nov 14, 2026): the route
 *   matches every (cert, subject) pair, but its seat registry
 *   holds exactly the decks of record — so for an unseated pair
 *   the page's own notFound() fires inside its Suspense child,
 *   after the shell has streamed, and the answer is a 200 empty
 *   shell: no deck, no gate, no branded 404. The valid set is
 *   the seat registry (SUBJECT_DECK_SEATS, lib/subject-decks-
 *   data.ts) — that module imports data/subject-decks.json (the
 *   decks themselves: stems, answers, whys, citations), so the
 *   seat pairs stand below as a literal copy, never imported,
 *   for the same bundle reason as the Lab ids. The tie is
 *   mechanized: scripts/check-subject-deck-seats.mjs re-derives
 *   the pairs from lib/subject-decks-data.ts (cross-checked
 *   against the deck file's own keys) and exercises this
 *   predicate over the whole family. A seated pair passes to
 *   the page untouched; the page's own notFound() stays as the
 *   second line.
 */

import { CERT_ORDER } from "./certs";
import { IBC_SECTIONS } from "./ibc";
import { FIELD_MODE_JURISDICTIONS } from "./fieldmode-registry";
import sourceQuestionIds from "../data/source-question-ids.json";

const CERTS = new Set<string>(CERT_ORDER);
const IBC_CERTS = new Set(["fi1", "fi2"]);
const SIM_CERTS = new Set(["fi2"]); // sim + sim taste: FI-II only
/** Study-plan routes that render a face: fi2 (the live Tour) plus
 *  fi1/cfi, whose gated drafts render the named in-review gate face
 *  (F-5 posture, Strand F cure, Oct 23, 2026) instead of a 404.
 *  Certs with no plan at all stay invalid here and keep the true
 *  404; PlanGate remains the content authority behind this map. */
const STUDY_PLAN_CERTS = new Set(["fi2", "fi1", "cfi", "ff1", "ff2", "emt"]);
/** SUBJECT_DECK_SEATS (lib/subject-decks-data.ts) as cert/subject
 *  pairs — a literal copy; see the header note. A pair joins this
 *  guard by being seated in that registry (and its deck standing
 *  in data/subject-decks.json); the parity script fails on drift. */
const SUBJECT_DECK_PAIRS = new Set(["fi2/administration"]);
const IBC_SECTION_IDS = new Set(IBC_SECTIONS.map((s) => s.id));

/** Two-segment static pages that share the dynamic families' prefixes. */
const STATIC_SIBLINGS: Record<string, Set<string>> = {
  // cert: the desk sub-pages plus, from Oct 30, 2026 (Organization
  // Pass Lane 1 — the choosers), the three tab chooser pages
  // /cert/firefighter · /cert/fire-inspector · /cert/hazmat: real
  // static routes the tab bars land on, never [slug] values.
  // hazmat-technician registered Nov 11, 2026 in the completion
  // build that adds its route, on the Voice Drills rule: its
  // static page renders the honest withheld face while its desk
  // stands in LAUNCH_WITHHELD_CERT_DESKS (lib/launch-state.ts),
  // and the guard must not rewrite it to the branded 404 either
  // — withheld is a face, not a missing route.
  cert: new Set(["driver-operator", "fire-officer-1", "hazmat-awareness", "hazmat-operations", "hazmat-technician", "firefighter", "fire-inspector", "hazmat"]),
  // lab: the Lab's own room pages: real static routes under the
  // [activity] family's prefix, never [activity] values. Voice
  // Drills (Phase A, Nov 1, 2026) stands here on the mark-stem
  // precedent — a static Lab route is registered in this set in
  // the same build that adds it, or the guard rewrites it to the
  // branded 404 (Step 12 FAIL, Nov 1, 2026). The six
  // launch-hidden room routes (erg-walk · rookie-scba ·
  // rookie-hose · pump-panel · technician-walk ·
  // incident-commander) registered Nov 10, 2026 in the
  // composition that first carries them, on the same
  // precedent: their static pages render the honest
  // accuracy-review face while their ids stand in
  // LAUNCH_HIDDEN_LAB, and the guard must not rewrite them
  // to the branded 404 either — withheld is a face, not a
  // missing route.
  // Fire & Rescue's hub (fire-rescue) registered Nov 10, 2026 in
  // the Stage 2 build that adds it, on the same precedent: its
  // static page renders the honest withheld face while its id
  // stands in LAUNCH_HIDDEN_FR, and the guard must not rewrite
  // it to the branded 404 either.
  // The studio family rooms (mayday-transmitter · size-up-studio)
  // registered Nov 14, 2026 in the hub door cure build that adds
  // them, on the same precedent: real static faces behind the
  // hub's two family doors (CD Addendum 3), never [activity]
  // values.
  lab: new Set(["casebook", "clear-path", "code-chase", "crew-shift", "erg-walk", "fire-rescue", "fix-the-work", "game-deposits", "incident-commander", "kit-check", "mark-stem", "mayday-transmitter", "name-that-knot", "pump-panel", "red-tag", "right-hospital", "rookie-hose", "rookie-scba", "size-up", "size-up-studio", "studio", "technician-walk", "voice-drills", "word-games"]),
  // store: the family doors pages (Nov 7, 2026 — the families
  // move behind their doors): real static routes under the
  // [group] family's prefix, never [group] values — the same
  // three names the cert choosers carry. Registered in the
  // same build that adds the routes, on the Voice Drills rule.
  store: new Set(["firefighter", "hazmat", "fire-inspector"]),
};

/** LAB_CARDS ids (lib/lab-lookup) — see the sync note in the header. */
const LAB_ACTIVITY_IDS = new Set([
  "aerial", "airway", "bodysystems", "bottle1", "bottle2", "bottle3",
  "capnography", "con1", "con2", "con3", "con4", "con5", "heart",
  "heartcircuit", "hose", "jumpkit1", "jumpkit2", "jumpkit3", "ladder",
  "mayday1", "mayday-s1", "mayday-s2", "mayday-s3", "mayday-s4",
  "assessment-interview", "the-call", "the-occupancy-worked", "mws", "mwsseq", "oxygen", "plan1", "plan2", "ppe",
  "pumppanel", "radio1", "radio2", "radio3", "read-the-door", "read-the-imager", "reading-smoke", "scba", "sizeup1",
  "sizeup2", "skeleton", "tools", "triage1",
]);

/** ROAD_STAGES slugs (lib/road-stages.ts) — see the sync note in
 *  the header. The Hiring Road index (no stage segment) always
 *  passes; only the [stage] segment is judged here. */
const ROAD_STAGE_IDS = new Set([
  "application", "written-testing", "physical",
  "background-investigation", "oral-board", "conditional-offer",
  "long-middle", "chiefs-interview",
]);

/** questionById()'s id set — GENERATED ids only, never bank content
 *  (scripts/build-source-question-ids.mjs; see the header note). */
const SOURCE_QUESTION_IDS = new Set<string>(sourceQuestionIds);

/** Field Mode's registered [state] set — DERIVED from the
 *  registry of record (SF-1 re-spec, see the header note): a
 *  jurisdiction is valid here exactly when lib/fieldmode-registry
 *  registers it. The registry module is import-light by design
 *  (no imports), so the proxy bundle takes the derivation live
 *  and no parallel list exists to drift. */
const FIELD_MODE_STATE_IDS = new Set(
  FIELD_MODE_JURISDICTIONS.map((j) => j.id),
);

/** FIELD_TRAINING_TOPICS slugs (lib/field-training.ts) — a literal
 *  copy; see the sync note in the header. */
const FIELD_TRAINING_TOPIC_IDS = new Set([
  "close-the-door", "vent-with-the-water", "isolate-as-you-search",
  "water-from-the-safe-side", "pick-the-stream", "the-board-is-a-tool",
  "oxygen-is-a-drug", "reading-smoke", "the-first-five-minutes",
  "benchmarks-lie", "your-departments-way", "the-4-ls",
]);

/** PRODUCT_GROUPS slugs (lib/product-groups.ts), in the mapping's
 *  own order — a literal copy; see the sync note in the header.
 *  "awareness" rides at the end as the registered alias of
 *  record (SS-010, Nov 4, 2026): GROUP_SLUG_ALIASES in
 *  lib/product-groups.ts resolves it to the hazmat-awareness
 *  group, whose face serves at both slugs; the parity check
 *  derives groups ∪ aliases from that module, so this literal
 *  stays a checked copy, never a hand-kept guess. */
const STORE_GROUP_IDS = new Set([
  "ff1", "ff2", "emt", "hazmat-awareness", "ops", "technician",
  "fi1", "fi2", "cfi", "all-access", "bundles", "department",
  "awareness",
]);

/** The minted collection-id format: newId("col") = `col_` + a
 *  crypto.randomUUID() (lib/store.ts). See the header note for why
 *  the format, not a set, is this family's validity truth. */
const COLLECTION_ID_RE =
  /^col_[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

/**
 * Returns true when `pathname` belongs to one of the guarded dynamic
 * families AND its slug cannot resolve — the proxy should answer the
 * branded 404. Returns false for everything else: valid slugs, static
 * siblings, and every path outside the families (they are not this
 * module's business — unknown top-level routes already 404 truly at
 * the router).
 */
export function isInvalidDynamicSlug(pathname: string): boolean {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const seg = clean.split("/").filter((s) => s.length > 0);
  if (seg.length < 2) return false;

  if (seg[0] === "cert") {
    if (seg.length !== 2) return false; // deeper cert paths are static routes
    return !CERTS.has(seg[1]) && !STATIC_SIBLINGS.cert.has(seg[1]);
  }

  if (seg[0] === "lab") {
    if (seg.length !== 2) return false;
    return !LAB_ACTIVITY_IDS.has(seg[1]) && !STATIC_SIBLINGS.lab.has(seg[1]);
  }

  if (seg[0] === "practice") {
    const cert = seg[1];
    if (seg.length === 2) return !CERTS.has(cert);
    if (!CERTS.has(cert)) return true; // any deeper path on a bogus cert
    const leaf = seg[2];
    if (seg.length === 3) {
      if (leaf === "system") return false;
      if (leaf === "sim") return !SIM_CERTS.has(cert);
      if (leaf === "study-plan") return !STUDY_PLAN_CERTS.has(cert);
      if (leaf === "ibc") return !IBC_CERTS.has(cert);
      return false; // no other 3-segment practice leaves exist today
    }
    if (leaf === "sim" && seg.length === 4 && seg[3] === "taste") {
      return !SIM_CERTS.has(cert);
    }
    if (leaf === "ibc") {
      if (!IBC_CERTS.has(cert)) return true;
      if (seg.length === 4 && (seg[3] === "test" || seg[3] === "flashcards")) return false;
      if (seg.length === 5 && (seg[3] === "quiz" || seg[3] === "read")) {
        return !IBC_SECTION_IDS.has(seg[4]);
      }
    }
    if (leaf === "subjects" && seg.length === 5 && seg[4] === "flashcards") {
      return !SUBJECT_DECK_PAIRS.has(`${cert}/${seg[3]}`);
    }
    return false;
  }

  if (seg[0] === "source") {
    if (seg.length !== 2) return false; // no deeper source routes exist
    return !SOURCE_QUESTION_IDS.has(seg[1]);
  }

  if (
    (seg[0] === "profession" || seg[0] === "profile") &&
    seg[1] === "success" &&
    seg[2] === "hiring-road"
  ) {
    if (seg.length !== 4) return false; // the index page has no stage segment
    return !ROAD_STAGE_IDS.has(seg[3]);
  }

  if (seg[0] === "library" && seg[1] === "collections") {
    if (seg.length !== 3) return false; // the bare prefix has no route
    return !COLLECTION_ID_RE.test(seg[2]);
  }

  if (
    seg[0] === "bureau" &&
    seg[1] === "training-officer" &&
    seg[2] === "field-mode"
  ) {
    if (seg.length !== 4) return false; // the section hub has no state segment
    return !FIELD_MODE_STATE_IDS.has(seg[3].toLowerCase());
  }

  if (seg[0] === "field-training") {
    if (seg.length !== 2) return false; // the section index has no slug segment
    return !FIELD_TRAINING_TOPIC_IDS.has(seg[1]);
  }

  if (seg[0] === "store") {
    if (seg.length !== 2) return false; // the store index has no group segment
    return !STORE_GROUP_IDS.has(seg[1]) && !STATIC_SIBLINGS.store.has(seg[1]);
  }

  if (seg[0] === "field-mode") {
    // The legacy prefix (next.config.ts 308s it to the canonical
    // section path above) — judged by the same registry-derived
    // set, so an unregistered state is refused at this layer
    // whichever hop the request is seen at.
    if (seg.length !== 2) return false; // the bare prefix has no state segment
    return !FIELD_MODE_STATE_IDS.has(seg[1].toLowerCase());
  }

  return false;
}
