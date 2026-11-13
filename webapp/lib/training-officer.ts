/**
 * Training Officer tab — the presentation registry (Slice 0, Oct 28, 2026).
 *
 * The tab's only net-new machinery (Charter §4.1): a PRESENTATION layer
 * over content of record — descriptors keyed to content that lives in
 * its own lanes (the Officer Development Library · the Field Training
 * program · the Lab families), never a second copy of the content.
 * Modeled on Stage 4's deskContentItems() projection pattern: pure,
 * deterministic, no member data of any kind — facet values describe
 * CONTENT, never people, and sit nowhere near the field list.
 *
 * THE RUN-READY BAR (Charter §3.1) is a property of this layer: an
 * item presents as a lookup result (a run card) only when (a) its
 * pipeline state is PASSED and (b) its facet record is COMPLETE —
 * all four values read off the item's own packaged form, or named
 * at authoring from the item's own facts (§1.3's extension rule),
 * never estimated at this layer. Anything else renders in its
 * section in its honest named state (Charter §3.5's state law).
 * Slice 0 seeded the registry with what exists; Slice 1 brought
 * the Table Talk seed to the bar (run sheet + completed facet
 * record): it is the registry's one run card. The eleven Field
 * Training topics stand in the accuracy-pass queue — no topic
 * presents as a run card until its pass lands (Slice 2).
 *
 * Facet vocabularies are the charter's (§1.3), verbatim: the topic
 * list is seeded by the Field Training pairings and extends only by
 * new PASSED content naming its family at authoring — a value is
 * never added here to make an item fit.
 */

export type TrainingTimeFacet = "table-talk" | "short" | "half-hour" | "hour" | "drill-block";
export type TrainingSettingFacet = "kitchen-table" | "apparatus-bay" | "training-ground" | "anywhere";
export type TrainingCrewFacet = "pair" | "crew" | "company";
export type TrainingTopicFacet =
  | "fire-behavior"
  | "ventilation"
  | "search-rescue"
  | "fire-attack-streams"
  | "size-up"
  | "incident-command"
  | "ems-airway-oxygen"
  | "ems-trauma"
  | "local-delta";

export interface TrainingFacets {
  time: TrainingTimeFacet;
  setting: TrainingSettingFacet;
  crew: TrainingCrewFacet;
  topic: TrainingTopicFacet;
}

export const TRAINING_TIME_FACETS: { value: TrainingTimeFacet; label: string }[] = [
  { value: "table-talk", label: "Table talk (up to ~10 min)" },
  { value: "short", label: "Short (~15 min)" },
  { value: "half-hour", label: "Half hour (~30 min)" },
  { value: "hour", label: "Hour (~60 min)" },
  { value: "drill-block", label: "Drill block (90+ min)" },
];

export const TRAINING_SETTING_FACETS: { value: TrainingSettingFacet; label: string }[] = [
  { value: "kitchen-table", label: "Kitchen table" },
  { value: "apparatus-bay", label: "Apparatus bay" },
  { value: "training-ground", label: "Training ground" },
  { value: "anywhere", label: "Anywhere (no set space)" },
];

export const TRAINING_CREW_FACETS: { value: TrainingCrewFacet; label: string }[] = [
  { value: "pair", label: "Pair (2)" },
  { value: "crew", label: "Crew (3–5)" },
  { value: "company", label: "Company+ (6 or more / multi-crew)" },
];

export const TRAINING_TOPIC_FACETS: { value: TrainingTopicFacet; label: string }[] = [
  { value: "fire-behavior", label: "Fire Behavior" },
  { value: "ventilation", label: "Ventilation" },
  { value: "search-rescue", label: "Search & Rescue" },
  { value: "fire-attack-streams", label: "Fire Attack & Streams" },
  { value: "size-up", label: "Size-Up" },
  { value: "incident-command", label: "Incident Command / Acting Officer" },
  { value: "ems-airway-oxygen", label: "EMS — Airway & Oxygen" },
  { value: "ems-trauma", label: "EMS — Trauma Decisions" },
  { value: "local-delta", label: "Local Delta / SOP Reading" },
];

/** A run sheet — the bar's steps limb (Charter §3.1(b) + §3.2's
 *  grammar), carried only by an item whose tab presentation includes
 *  one. Every line is the item's own packaged text, lifted or
 *  sequenced: the presentation layer adds order and the prep line's
 *  form, never a new claim (the zero-new-claims rule — QA's
 *  line-check is the tripwire; the per-line trace stands in the
 *  build record of the slice that brought the item to the bar). */
export interface TrainingRunSheet {
  /** The bar's prep limb (§3.1(a)) in its one-line form: what the
   *  officer needs in hand — the item's own materials only. */
  prep: string;
  /** The setup read-aloud (2–3 lines): the scene's own words, read
   *  to the crew ahead of the situation. */
  setup: string;
  /** The situation, in the item's own words. */
  situation: string;
  /** The discussion questions, in the item's own order and words. */
  questions: string[];
  /** The close — "what we take from this" — in the item's own words. */
  close: string;
  /** The "Check your SOPs" line, in the item's own words. */
  sopLine: string;
  /** The citation line, in the item's own words. */
  citation: string;
}

export type TrainingLine = "table-talk" | "ideas" | "crew-training";

/** The pipeline state law (Charter §3.5), as this layer carries it:
 *  an item's state is rendered honestly and never upgraded by
 *  adjacency. Only "passed" can ever present as a run card, and only
 *  with a complete facet record (presentsAsRunCard). */
export type TrainingItemState = "format-proof" | "authored" | "in-pass-queue" | "passed";

export interface TrainingItemDescriptor {
  id: string;
  line: TrainingLine;
  title: string;
  /** The run card's point, in the item's own words — null until the
   *  item's tab presentation carries one (Slice 1+ work, derived from
   *  passed text only). */
  point: string | null;
  /** The facet values the item's packaged form honestly carries
   *  today. A missing key means the packaged form does not state it —
   *  this layer never fills a value in by inference. */
  facets: Partial<TrainingFacets>;
  /** The item's run sheet, when its tab presentation carries one.
   *  Absent until the item is brought to the bar (the seed's arrived
   *  in Slice 1); an item without one never renders a sheet. */
  runSheet?: TrainingRunSheet;
  state: TrainingItemState;
  /** The state in words, as the entitled face renders it. */
  stateLine: string;
  /** Where the content of record lives (the descriptor is a key to
   *  it, never a copy). */
  source: string;
}

const TIME_RANK: Record<TrainingTimeFacet, number> = {
  "table-talk": 0,
  short: 1,
  "half-hour": 2,
  hour: 3,
  "drill-block": 4,
};

const SETTING_RANK: Record<TrainingSettingFacet, number> = {
  "kitchen-table": 0,
  anywhere: 1,
  "apparatus-bay": 2,
  "training-ground": 3,
};

/** The facet keys an item's record still lacks — the completeness
 *  half of the run-ready bar, computed, never asserted. */
export function missingFacets(item: TrainingItemDescriptor): (keyof TrainingFacets)[] {
  const keys: (keyof TrainingFacets)[] = ["time", "setting", "crew", "topic"];
  return keys.filter((k) => item.facets[k] === undefined);
}

/** The run-ready bar's presentation half (Charter §3.1 + §3.5): an
 *  item presents as a lookup result only when it has PASSED and its
 *  facet record is complete. (The bar's content limbs — prep line,
 *  steps, debrief — are proven per item at its build, QA §5.3; this
 *  predicate is the gate the face renders by.) */
export function presentsAsRunCard(item: TrainingItemDescriptor): boolean {
  return item.state === "passed" && missingFacets(item).length === 0;
}

/** The content family a session names for an item's line — the
 *  session machinery's own vocabulary (Stage 3: content is
 *  REFERENCED by family + ref, never authored in the console;
 *  bureau.ts's BureauDrillSession). The ref is the item's registry
 *  id: the session record names the item of record, and the tab
 *  resolves the ref back to the descriptor to stand its run sheet
 *  in front of the officer. */
export const TRAINING_LINE_SESSION_FAMILY: Record<TrainingLine, string> = {
  "table-talk": "Tailboard Talk",
  ideas: "Training Idea",
  "crew-training": "Company Drill",
};

/** How a registry item is referenced by a drill session (Slice 3):
 *  the family of its line + its registry id as the ref. */
export function sessionContentFor(item: TrainingItemDescriptor): {
  contentFamily: string;
  contentRef: string;
} {
  return { contentFamily: TRAINING_LINE_SESSION_FAMILY[item.line], contentRef: item.id };
}

/** THE PLANNABLE SET (Slice 3 — Charter §1.4 + §3.5): the Plan &
 *  Run picker's ONLY source. Planning a session around an unpassed
 *  item is impossible by construction because the picker's options
 *  are exactly this set — the items that present as run cards
 *  (PASSED + complete facet record, presentsAsRunCard) — and the
 *  face carries no other way to name content for a session: no
 *  free-text ref, no id field. (The console's general capture
 *  surface at /bureau/sessions keeps its own form; that is the
 *  console's machinery face, not this tab's picker.) */
export function plannableItems(items: TrainingItemDescriptor[]): TrainingItemDescriptor[] {
  return items.filter(presentsAsRunCard);
}

/** The lookup's filter: an item matches a facet query only on values
 *  it actually carries — an item missing a queried facet never
 *  matches under it (it cannot be found by a fact it does not state). */
export function filterTrainingItems(
  items: TrainingItemDescriptor[],
  query: Partial<TrainingFacets>,
): TrainingItemDescriptor[] {
  return items.filter((item) =>
    (Object.keys(query) as (keyof TrainingFacets)[]).every(
      (k) => query[k] === undefined || item.facets[k] === query[k],
    ),
  );
}

/** The default shelf's order (Charter §1.2): shortest first,
 *  kitchen-table first — an officer who sets nothing still lands on
 *  the quickest runnable thing. Non-mutating; items without a time
 *  or setting value sort after those that carry one. */
export function shelfOrder(items: TrainingItemDescriptor[]): TrainingItemDescriptor[] {
  const rank = (v: number | undefined) => (v === undefined ? 99 : v);
  return [...items].sort((a, b) => {
    const t = rank(a.facets.time ? TIME_RANK[a.facets.time] : undefined) -
      rank(b.facets.time ? TIME_RANK[b.facets.time] : undefined);
    if (t !== 0) return t;
    const s = rank(a.facets.setting ? SETTING_RANK[a.facets.setting] : undefined) -
      rank(b.facets.setting ? SETTING_RANK[b.facets.setting] : undefined);
    if (s !== 0) return s;
    return a.id < b.id ? -1 : 1;
  });
}

/* ── The registry (Slice 0 seed; the Table Talk seed at the bar
 *    since Slice 1) ────────────────────────────────────────────────
 *
 * TABLE TALK — the seed, AT THE BAR (Slice 1). The Tailboard Talk
 * format + one built sample seed the line (Charter §3.2). Slice 0
 * recorded the sample's packaged substance complete (point ·
 * scenario · three questions · citation · SOP line · the
 * officer-depth close) and its presentation short of the bar on
 * exactly three limbs: no run-sheet step sequence, no prep line in
 * the bar's form, and two of four facet values (crew size · topic
 * family) stated nowhere on the card. Slice 1 closed those limbs:
 *  · THE RUN SHEET below — the Tailboard grammar made executable
 *    (Charter §3.2). Every line is lifted from the card's packaged
 *    text or sequenced from it: the setup read-aloud is the
 *    scenario's own scene-setting; the prep line states the card's
 *    own materials (the card alone, at the table). No new claim —
 *    the per-line trace stands in the Slice 1 build record, and
 *    QA's zero-new-claims line-check is the tripwire.
 *  · THE FACET RECORD, completed at authoring from the item's own
 *    facts (§1.3's extension rule — the charter's Slice 1 runway):
 *    crew = crew (the card's questions are put to the crew as a
 *    group — "who owns the monthly extinguisher check — by name,
 *    not by shift?"); topic = local-delta (the talk's payload is
 *    the department's own check assignment, and its SOP line is
 *    the card's own). Time + setting were already the card's
 *    (five-minute table talk · kitchen table).
 * The seed's state is therefore PASSED — it is the built,
 * audit-confirmed sample of record, at the bar: the line's format
 * proof and its one runnable card. That state is the seed's own;
 * net-new scenarios present only through §3.2's per-batch pipeline.
 */
const TAILBOARD_FRYER: TrainingItemDescriptor = {
  id: "tailboard-fryer",
  line: "table-talk",
  title: "The extinguisher by the fryer",
  point:
    "A portable extinguisher protects nobody the day its gauge sits in the red. Monthly eyes-on checks catch it — but only if somebody owns them.",
  facets: { time: "table-talk", setting: "kitchen-table", crew: "crew", topic: "local-delta" },
  state: "passed",
  stateLine:
    "At the run-ready bar — the Table Talk line's format proof, and its one runnable card today. The bank behind it is net-new authored work: a scenario joins this shelf only through its batch's accuracy pass.",
  source: "Officer Development Library — the sample Tailboard Talk (Desk app, Training Officer page)",
  runSheet: {
    prep: "No prep — this sheet and the crew at the table; the talk runs from the card alone.",
    setup:
      "Picture dinner service at a restaurant, just before 6 PM — the cook line running hot — and yourself passing the fryer station.",
    situation:
      "Dinner service at a restaurant, just before 6 PM, and the cook line is running hot. Passing the fryer station, you spot the portable extinguisher mounted there: its tamper seal is broken, and the pressure-gauge needle is sitting in the red.",
    questions: [
      "On our rigs and in our stations, who owns the monthly extinguisher check — by name, not by shift?",
      "You find one like this — on an inspection, or in your own station kitchen: what happens in the first minute?",
      "Where else in our response area does this exact setup live — fryers, gauges, and nobody checking?",
    ],
    close:
      "The teaching move is the ownership question — a check that belongs to everyone belongs to no one. Close by naming the owner out loud.",
    sopLine: "Check your SOPs on extinguisher inspection assignments.",
    citation:
      "A portable extinguisher must be kept in operable condition — a gauge in the red and a broken seal mean this one is not (NFPA 10 / IFC §906).",
  },
};

/* CREW TRAINING — the Field Training first set, structured per
 * Charter §3.4: the tab structures for all eleven topics now and
 * presents none as ready. The packaged topic forms carry no run
 * sheet, no steps, no prep list, and no facet values — so every
 * descriptor's facet record stands empty here, by the same rule that
 * keeps the seed honest: values are added per passed topic by its
 * Slice 2 presentation layer, read off the run sheet, never at this
 * layer. Titles are the adopted list's own (Field Training —
 * First-Set Topics, adopted Oct 28, 2026). */
const CREW_TRAINING_TOPICS: [string, string][] = [
  ["ft-01-door-control", "Close the Door — Door Control on Entry"],
  ["ft-02-coordinated-ventilation", "Vent With the Water — Coordinated Ventilation"],
  ["ft-03-isolate-as-you-search", "Isolate as You Search — Closing Doors Behind the Search"],
  ["ft-04-transitional-attack", "Water From the Safe Side — Transitional Attack and the Flow Path"],
  ["ft-05-stream-selection", "Pick the Stream for the Fire You Have — Smooth Bore, Fog, and Modern Fuels"],
  ["ft-06-spinal-motion-restriction", "The Board Is a Tool, Not a Ride — Selective Spinal Motion Restriction"],
  ["ft-07-oxygen-titration", "Oxygen Is a Drug With a Dose — Titration, Not Habit"],
  ["ft-08-reading-smoke", "Reading Smoke Is Reading the Fire"],
  ["ft-09-first-five-minutes", "The First Five Minutes — The Acting Officer's Calls"],
  ["ft-10-benchmarks-lie", "Benchmarks Lie — Academy Times, Street Conditions"],
  ["ft-11-local-delta", "Your Department's Way — Reading the Local Delta"],
];

const CREW_TRAINING_SEED: TrainingItemDescriptor[] = CREW_TRAINING_TOPICS.map(([id, title]) => ({
  id,
  line: "crew-training" as const,
  title,
  point: null,
  facets: {},
  state: "in-pass-queue" as const,
  stateLine:
    "Adopted topic, in Eric's accuracy-pass queue. Its tab presentation — run sheet, prompts, prep note, facet record — builds when the pass lands (Slice 2).",
  source: "Field Training — First-Set Topics (adopted Oct 28, 2026)",
}));

/** The registry, deterministic order: Table Talk seed first, then
 *  the Crew Training topics in their adopted order. The Ideas line
 *  carries no descriptors in Slice 0 — its bank is unbuilt (designs
 *  only, Charter §3.3) and its section renders its state in words. */
export function trainingOfficerRegistry(): TrainingItemDescriptor[] {
  return [TAILBOARD_FRYER, ...CREW_TRAINING_SEED];
}
