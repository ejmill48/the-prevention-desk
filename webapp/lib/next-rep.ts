/**
 * NEXT-REP RAIL — pattern registry + payload (the data fields).
 *
 * Copy source of record: `files/Next-Rep Rail - Recommendation Copy
 * Patterns - 2026-10-20.md` (the book, as corrected by its independent
 * read — §§1–7). Every template below is transcribed from the book
 * with its bracketed figures normalized to payload slots; prices are
 * NEVER stored in a template — they render from the live catalogue at
 * payload build (R-9; the book's exemplar figures predate later price
 * rulings, e.g. PLUS 365 at $99, and the catalogue governs).
 *
 * The 4 gated forms (NR-KIT-02 · NR-SPR-01 · NR-GH-01 · NR-GH-02) are
 * registered as GATED and carry NO template — they stay unbuilt until
 * their named gates clear (Eric's charge, Oct 24, 2026). The struck
 * family (NR-HZ-01/02) and the deleted variant (NR-SPR-02) do not
 * exist here at all.
 */

export type ExamFocus = "fi1" | "fi2" | "cfi" | "cfps" | "emt" | "ff1" | "ff2" | "hazaw" | "hazop";
export type GapMetric = "domain_pct" | "trend" | "bank_stall" | "readiness_fail" | "lookup_time" | "stage_reached" | "book_pct";
export type SurfaceContext = "dashboard" | "library" | "verdict" | "checkout" | "error" | "corner" | "in_run" | "credential" | "career";
export type TasteState = "untaken" | "taken" | "declined" | "none";
export type PatternVariant = "BASE" | "PLUS" | "LADDER" | "TASTE" | "OWNED";

/** The diagnosed-gap payload (book §5 + §7) — server-computed per
 *  member, refreshed on render. A pattern fires only when ALL its
 *  required fields are present and fresh; otherwise the rail renders
 *  a free rep (R-1: data or silence). */
export interface RailPayload {
  examFocus: ExamFocus;
  gap: {
    domain: string;
    cluster: string | null;
    metric: GapMetric;
    value: number;
    priorValue: number | null;
    window: string;
    runsN: number;
    measuredAt: string; // ISO
    /** Secondary domain for stall patterns (two untested domains). */
    domain2?: string | null;
    /** Lookup-time facts (NR-KIT-01): untimed vs timed accuracy. */
    untimedPct?: number | null;
    timedPct?: number | null;
    lookupSecPer?: number | null;
  } | null;
  ownershipSkus: string[];
  /** Live catalogue record for the target SKU. */
  catalog: {
    orderable: boolean;
    contentsLine: string | null;
    bundleComposition: string | null;
  };
  /** Per-target contents lines from the catalogue (Block 4). */
  contentsByTarget: Record<string, string | null>;
  /** Per-pattern prices resolved from the live catalogue at payload
   * build (Block 4, lib/rail-prices.ts), keyed by target SKU. */
  prices: Record<string, { base?: { totalCents: number; termLabel: string | null }; ladder?: { totalCents: number; termLabel: string | null }; plusUnitCents?: number }>;
  /** PLUS variant figures (book §2 [PLUS] forms) — all three or none. */
  /** The member's PLUS term facts (member-level, not per-SKU). */
  plusTerm: { capRemainingCents: number; termLabel: string } | null;
  freeAlt: { dueCount: number | null; label: string | null };
  suppression: {
    dismissedSkus: string[];
    lastPaidImpressionAt: string | null;
    /** Impressions of the TARGET product in the last 30 days. */
    targetImpressions30d: number;
    /** The member's recent primary-slot kinds, most recent first —
     *  the R-5 mix ceiling (at most 1 paid in any 3) needs the order. */
    recentPrimaryKinds: ("paid" | "free")[];
    lastNegativeEventAt: string | null;
  };
  surface: SurfaceContext;
  examDate: string | null;
  taste: { state: TasteState; label: string | null; href: string | null };
  /** PLUS usage facts (NR-PLUS-01). */
  plusUsage?: { tutorUses30d: number; capHits: number; missdeckDaily: boolean } | null;
  /** Rendered PLUS term line (NR-PLUS-01) from the live catalogue,
   *  e.g. "$39 for 3 months, $65 for 6, $99 for the year". */
  plusTerms?: string | null;
  /** PATH-03 arithmetic, rendered from the catalogue. */
  bundlePrice?: string | null;
  pairSum?: string | null;
  now: string; // ISO — injected for testability
}

export interface RailPattern {
  id: string;
  variant: Exclude<PatternVariant, "TASTE">;
  /** Target SKU in lib/products.ts terms. */
  targetSku: string;
  /** The base SKU a [LADDER] variant keys on (owned, target not owned). */
  ladderBaseSku?: string;
  metrics: GapMetric[];
  /** Template with {slots}; null ONLY for gated forms. */
  template: string | null;
  gated: boolean;
  /** Minimum member-activity instances for T-4 (taste.state = none). */
  minInstances: number;
}

/** Slot names a template may use; the renderer refuses to fire a
 *  pattern whose slots cannot all fill from the payload (K-5). */
/** The per-pattern price context the engine resolves before rendering. */
export interface PriceCtx {
  figure: { totalCents: number; termLabel: string | null } | null;
  memberCents: number | null;
  savingsCents: number | null;
  termLabel: string | null;
  /** The winning pattern's OWN contents line (per-target, Block 4). */
  contentsLine: string | null;
}

export const SLOT_FILL: Record<string, (p: RailPayload, ctx: PriceCtx) => string | null> = {
  domain: (p) => p.gap?.domain ?? null,
  domain2: (p) => p.gap?.domain2 ?? null,
  pct: (p) => (p.gap ? String(Math.round(p.gap.value)) : null),
  prior_pct: (p) => (p.gap?.priorValue != null ? String(Math.round(p.gap.priorValue)) : null),
  window: (p) => p.gap?.window ?? null,
  runs_n: (p) => (p.gap ? String(p.gap.runsN) : null),
  cluster: (p) => p.gap?.cluster ?? null,
  contents: (p, ctx) => ctx.contentsLine,
  bundle_composition: (p) => p.catalog.bundleComposition,
  price: (p, ctx) => (ctx.figure ? `$${(ctx.figure.totalCents / 100).toFixed(ctx.figure.totalCents % 100 ? 2 : 0)}` : null),
  term_label: (p, ctx) => ctx.termLabel,
  member_price: (p, ctx) => (ctx.memberCents != null ? `$${(ctx.memberCents / 100).toFixed(2)}` : null),
  savings: (p, ctx) => (ctx.savingsCents != null ? `$${(ctx.savingsCents / 100).toFixed(2)}` : null),
  cap_remaining: (p) => (p.plusTerm ? String(Math.round(p.plusTerm.capRemainingCents / 100)) : null),
  due_count: (p) => (p.freeAlt.dueCount != null ? String(p.freeAlt.dueCount) : null),
  free_alt: (p) => p.freeAlt.label,
  days: (p) => (p.gap ? String(Math.round(p.gap.value)) : null),
  untimed_pct: (p) => (p.gap?.untimedPct != null ? String(Math.round(p.gap.untimedPct)) : null),
  timed_pct: (p) => (p.gap?.timedPct != null ? String(Math.round(p.gap.timedPct)) : null),
  lookup_time: (p) => {
    const s = p.gap?.lookupSecPer;
    if (s == null) return null;
    const m = Math.floor(s / 60);
    const r = Math.round(s % 60);
    return `${m} minute${m === 1 ? "" : "s"} ${r} seconds`;
  },
  tutor_uses: (p) => (p.plusUsage ? String(p.plusUsage.tutorUses30d) : null),
  plus_terms: (p) => p.plusTerms ?? null,
  bundle_price: (p) => p.bundlePrice ?? null,
  pair_sum: (p) => p.pairSum ?? null,
};

export const RAIL_PATTERNS: RailPattern[] = [
  // §2.1 FI-I
  { id: "NR-FI1-01", variant: "BASE", targetSku: "fi1-system", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "Across your {window}, {domain} is at {pct}% — your lowest domain, and it's where the misses repeat. The FI-I System trains that domain with the full bank ({contents}), every answer cited to the code section. {price}, one-time. Or keep it free: {due_count} MissDeck cards from those same misses are due today." },
  { id: "NR-FI1-02", variant: "PLUS", targetSku: "fi1-system", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "Across your {window}, {domain} is at {pct}% — your lowest domain, and it's where the misses repeat. The FI-I System trains that domain with the full bank ({contents}), every answer cited to the code section. With your {term_label} term, it's {member_price} — {savings} of PLUS10 savings, inside the ${cap_remaining} remaining on your term's cap before this purchase. Or keep it free: {due_count} MissDeck cards from those same misses are due today." },
  { id: "NR-FI1-03", variant: "LADDER", targetSku: "fi1-system", ladderBaseSku: "fi1-guide", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "You own the FI-I Guide, and your {window} put {domain} at {pct}% — the Guide covers the reading; the question bank is the part you haven't trained. The System upgrade is {price}, one-time, at the owner price. The Guide stays yours either way, and your MissDeck keeps working free." },
  // Fork 2 book patterns — copy PASSED at the seat Oct 25, 2026 (the
  // non-owner forms as staged; the owner forms with the cert-specific
  // texture Eric delegated). The BASE form pitches the System; the
  // OWNED form is a free rep to the module door for the members who
  // already hold it (system owners and PLUS — the canSystem
  // population). One book pattern, two registry forms, on the FI-I
  // domain pattern's own precedent (01/02/03).
  { id: "NR-FI1-04", variant: "BASE", targetSku: "fi1-system", metrics: ["book_pct"], gated: false, minInstances: 1,
    template: "Across your {window}, {domain} are at {pct}% — trailing everything else you answered, and it's where the misses repeat. The FI-I System carries the full 2021 IBC Module ({contents}), every answer cited to the code section. {price}, one-time. Or keep it free: {due_count} MissDeck cards from those same misses are due today." },
  { id: "NR-FI1-05", variant: "OWNED", targetSku: "fi1-system", metrics: ["book_pct"], gated: false, minInstances: 1,
    template: "Across your {window}, {domain} are at {pct}% — trailing everything else you answered. Your System already holds the training for exactly this: the 2021 IBC Module works the code book directly — classification, height and area, and construction types — with its 44-card deck, section quizzes, and 20-question module test. It costs nothing and it's already yours — the module door is this rep's step. Free either way: {free_alt}." },
  // §2.2 FI-II
  { id: "NR-FI2-01", variant: "BASE", targetSku: "fi2-system", metrics: ["domain_pct", "readiness_fail"], gated: false, minInstances: 1,
    template: "Your FI-II readiness check put {domain} at {pct}%, and the full runs agree — {cluster} is the repeat miss. The FI-II System trains egress with the full bank and timed runs, every answer cited. {price}, one-time. Free path: the egress drill from your own misses is queued on your rail." },
  { id: "NR-FI2-02", variant: "LADDER", targetSku: "fi2-system", ladderBaseSku: "fi2-guide", metrics: ["trend"], gated: false, minInstances: 1,
    template: "You own the FI-II Guide. Since then, your Systems runs have held strong but {domain} has slid from {prior_pct}% to {pct}% across {window} — a trend, not a bad day. The System upgrade is {price}, one-time, at the owner price, and adds the plan-review bank ({contents}). Nothing about your Guide changes if you pass on it — and the Plan Review MissDeck cards from those runs stay free on your rail." },
  // Fork 2 book patterns (FI-II) — copy passed at the seat Oct 25,
  // 2026, on the same terms as the FI-I pair above.
  { id: "NR-FI2-05", variant: "BASE", targetSku: "fi2-system", metrics: ["book_pct"], gated: false, minInstances: 1,
    template: "Across your {window}, {domain} are at {pct}% — trailing everything else you answered, and it's where the misses repeat. The FI-II System carries the full 2021 IBC Module ({contents}), every answer cited to the code section. {price}, one-time. Or keep it free: {due_count} MissDeck cards from those same misses are due today." },
  { id: "NR-FI2-06", variant: "OWNED", targetSku: "fi2-system", metrics: ["book_pct"], gated: false, minInstances: 1,
    template: "Across your {window}, {domain} are at {pct}% — trailing everything else you answered. Your System already holds the training for exactly this: the 2021 IBC Module works the code book directly — classification at application depth, height and area from the tables, construction types, rated assemblies, and the design-side egress sections — with its 85-card deck, section quizzes, and 25-question module test. It costs nothing and it's already yours — the module door is this rep's step. Free either way: {free_alt}." },
  { id: "NR-FI2-03", variant: "BASE", targetSku: "fi2-system", metrics: ["bank_stall"], gated: false, minInstances: 1,
    template: "It's been {days} days since your last FI-II run, and two domains — {domain} and {domain2} — have never been tested in a full run. The FI-II System covers both in timed runs. {price}, one-time. Or start smaller, free: one 10-question domain drill is on your rail now." },
  // §2.3 CFI
  { id: "NR-CFI-01", variant: "BASE", targetSku: "cfi-system", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "On the NFPA side of your Desk, {domain} is at {pct}% across your {window} — well under your other 1030 domains. The CFI System trains that domain against the NFPA blueprint, answers cited to standard and section. {price}, one-time. Your MissDeck holds {due_count} free cards from exactly those misses." },
  { id: "NR-CFI-02", variant: "LADDER", targetSku: "cfi-system", ladderBaseSku: "cfi-guide", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "You own the CFI Guide. Since you bought it, Administration has run strong while field-inspection questions sit at {pct}% across your runs. The System upgrade is {price}, one-time, at the owner price, and trains the field side against the NFPA blueprint. The Guide remains yours regardless — and your field-inspection MissDeck cards from those runs are free on your rail." },
  // §2.4 CFPS
  { id: "NR-CFPS-01", variant: "BASE", targetSku: "cfps-system", metrics: ["domain_pct"], gated: false, minInstances: 2,
    template: "Your {window} put {domain} at {pct}%, your widest gap to the NFPA blueprint. The CFPS System trains it with the full bank ({contents}), every answer cited. {price}, one-time. Free path: your MissDeck has the cards from those misses, due now." },
  { id: "NR-CFPS-02", variant: "LADDER", targetSku: "cfps-system", ladderBaseSku: "cfps-guide", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "You own the CFPS Guide. Your runs since: the management domains run strong, {domain} at {pct}% — the gap has moved to the technical domains. The System upgrade is {price}, one-time, at the owner price. Nothing is bundled or auto-added. Or stay with the Guide — the {domain} cards from those runs are in your MissDeck, free." },
  // §2.5 EMT
  { id: "NR-EMT-01", variant: "BASE", targetSku: "emt-system", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "{domain} is at {pct}% across your {window} — the misses concentrate in {cluster}. The EMT System trains {domain} with the full bank ({contents}), every answer explained and cited. {price}, one-time. Free: {due_count} MissDeck cards from those runs are due." },
  { id: "NR-EMT-02", variant: "PLUS", targetSku: "emt-system", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "{domain} is at {pct}% across your {window} — the misses concentrate in {cluster}. The EMT System trains {domain} with the full bank ({contents}), every answer explained and cited. With your {term_label} term, it's {member_price} — {savings} of PLUS10 savings, inside the ${cap_remaining} remaining on your term's cap before this purchase. Free: {due_count} MissDeck cards from those runs are due." },
  { id: "NR-EMT-03", variant: "LADDER", targetSku: "emt-system", ladderBaseSku: "emt-guide", metrics: ["trend"], gated: false, minInstances: 1,
    template: "You own the EMT Guide. Since you bought it, your other domains have climbed, and {domain} hasn't moved — {pct}% across your {window}. The System upgrade is {price}, one-time, at the owner price, and trains {domain} in the full bank ({contents}). Or stay with the Guide — the {domain} drill from your misses is free on your rail." },
  // §2.6 FF-I
  { id: "NR-FF1-01", variant: "BASE", targetSku: "ff1-system", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "Across your {window}, {domain} is at {pct}% — your lowest domain. The FF-I System trains {domain} with the full bank ({contents}), answers cited to the standard. {price}, one-time. Your free domain drill from those misses is queued." },
  { id: "NR-FF1-02", variant: "LADDER", targetSku: "ff1-system", ladderBaseSku: "ff1-guide", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "You own the FF-I Guide. Your written domains are climbing, but {domain} is holding at {pct}% across your runs. The System upgrade is {price}, one-time, at the owner price, and trains that domain in the full bank ({contents}). The Guide stays in your library either way — and the {domain} drill from your misses is free on your rail." },
  // §2.7 FF-II
  { id: "NR-FF2-01", variant: "BASE", targetSku: "ff2-system", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "Your FF-II runs put {domain} at {pct}% — the II-level domains, and the ones your other scores can't cover for. The FF-II System trains them with the full bank ({contents}), every answer cited. {price}, one-time. Free: the report-writing drill built from your misses is on your rail." },
  { id: "NR-FF2-02", variant: "BASE", targetSku: "ff2-system", metrics: ["trend"], gated: false, minInstances: 1,
    template: "Four runs ago your FF-II {domain} score was {prior_pct}%. The last two runs: down to {pct}%. The FF-II System trains {domain} in depth — full bank ({contents}), cited answers. {price}, one-time. Or start with the free tutor session on your most-missed {domain} question — it's flagged on your rail." },
];

export const RAIL_PATTERNS_X: RailPattern[] = [
  // §2.9 Jump Bag (FI-II only at launch; FF-I form is gated)
  { id: "NR-KIT-01", variant: "BASE", targetSku: "fi2-exam-room-kit", metrics: ["lookup_time"], gated: false, minInstances: 1,
    template: "Your FI-II knowledge isn't the problem — untimed, you're at {untimed_pct}%. In timed runs you average {lookup_time} per code lookup, and the timed score drops to {timed_pct}%. That's a finding-speed problem. The Jump Bag trains lookup under exam conditions — tabbing, indexing, and timed find-it drills for FI-II ({contents}). {price}, one-time. Free alternative: {free_alt}." },
  // §2.11 Background Packet Builder
  { id: "NR-BPB-01", variant: "BASE", targetSku: "background-packet-builder", metrics: ["stage_reached"], gated: false, minInstances: 1,
    template: "Your Cadet path is at the Background stage — the door ahead of you is the packet itself: residences, employers, references, in the order departments ask for them. The Background Packet Builder walks it in that order ({contents}). {price}, one-time. You can also start free: {free_alt} — the Builder is the guided pass, not the only door." },
  // §2.13 PLUS itself (usage evidence only; terms render from the catalogue)
  { id: "NR-PLUS-01", variant: "BASE", targetSku: "plus", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "In the last 30 days you've used the tutor {tutor_uses} times and hit the free session cap twice, and your MissDeck reviews run daily. PLUS is the member term: the coach-tier tutor, the Timed Run, and 10% off Guides, Systems, and the Career Track while your term runs — {plus_terms}. One-time — it does not auto-renew, and 'Not now' costs you nothing you've already earned. Your free tools stay exactly as they are." },
  // §2.14 Pathway steps (arithmetic renders from bundle_composition)
  { id: "NR-PATH-01", variant: "BASE", targetSku: "career-track", metrics: ["stage_reached"], gated: false, minInstances: 1,
    template: "Your pathway runs FI-I then FI-II, and you own the FI-I System. {bundle_composition} The Career Track holds all four for {price}, one-time. It changes nothing about your FI-I access, and the FI-I System you own is inside it either way. Staying packet-by-packet is the same training — this is only the arithmetic. Free either way: {free_alt} is on your rail." },
  { id: "NR-PATH-02", variant: "BASE", targetSku: "all-access", metrics: ["stage_reached"], gated: false, minInstances: 1,
    template: "{bundle_composition} All-Access holds the 12 packets in the pass today — 6 Guides and 6 Systems — for {price}, one-time, against the $948 they'd total bought separately. The packets you own stay yours either way. The shelf is also fine one packet at a time; this pattern is the sum, nothing more. Free either way: {free_alt}." },
  { id: "NR-PATH-03", variant: "LADDER", targetSku: "fi2-system", ladderBaseSku: "fi2-guide", metrics: ["domain_pct"], gated: false, minInstances: 1,
    template: "You own the FI-II Guide, and your Systems-domain runs are the gap — {pct}% across {window}. The single step is the FI-II System upgrade at {price}, one-time, at the owner price. The wider arithmetic: the Systems Bundle — both inspector Systems — is {bundle_price}, one-time, against {pair_sum} for the two separately. Both stay on the shelf; your data picked the topic, not the tier. Free either way: {free_alt}." },
];

export const ALL_RAIL_PATTERNS: RailPattern[] = [...RAIL_PATTERNS, ...RAIL_PATTERNS_X];

/** The 4 gated forms — registered so the census can see them, with NO
 *  template: they cannot fire, render, or be selected (Eric's charge:
 *  gated and UNBUILT until their gates clear). */
export const GATED_RAIL_FORMS: { id: string; gate: string }[] = [
  { id: "NR-KIT-02", gate: "catalogue/build record naming a timed FF-I instrument" },
  { id: "NR-SPR-01", gate: "catalog.orderable on the Sprint SKU + ruled delivery contents" },
  { id: "NR-GH-01", gate: "catalogue-rendered Interview Practice cost line" },
  { id: "NR-GH-02", gate: "catalogue-rendered Interview Practice cost line" },
  // The Fork 2 book patterns (NR-FI1-04/-05 · NR-FI2-05/-06) stood
  // here gated until Eric's copy pass (Oct 25, 2026); they are live in
  // RAIL_PATTERNS now and no longer register here.
];

/** §7 taste-first pointers — full text exists in the book for these
 *  two families only (NR-FI2-04 · NR-EMT-04). They render as free
 *  reps (variant TASTE): no price, no buy control (T-5). */
export const TASTE_POINTERS: { family: ExamFocus; template: string }[] = [
  { family: "fi2", template: "Your FI-II Daily Size-Ups this month put the misses in {domain} — the pattern in your own numbers. Before any packet: the FI-II sample is 15 real questions drawn from the same bank, every answer explained and cited, and it ends with a domain-by-domain report. Free — about two minutes. Run it, and you get that domain-by-domain report on the 15 you just answered." },
  { family: "emt", template: "{domain} is where your EMT Daily Size-Ups miss this month. Start with the free EMT sample: 15 questions from the same 150-question bank, every answer explained and cited, and a report at the end that names your strongest and weakest areas. Two minutes, no card. What it earns you is a map — what you do with the map is your call." },
];
