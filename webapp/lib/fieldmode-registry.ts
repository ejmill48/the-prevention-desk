/**
 * Field Mode — jurisdiction registry (Run #5, Oct 27, 2026).
 *
 * The registry is the GATE, not the content. It records, per
 * jurisdiction: the scope class, the adopted base (document +
 * edition), the state title, and where the jurisdiction's own
 * amendment layer ("the delta") is published free by the state.
 * Whether an overlay EXISTS is a separate fact held by the overlay
 * table in lib/fieldmode.ts — a jurisdiction serves only when this
 * registry says "built" AND an overlay is registered for it. Two
 * keys, both must turn (see resolveFieldModeView in lib/fieldmode.ts).
 *
 * SCOPE OF RECORD (Eric's ruling, Oct 26, 2026, CEO seat; research
 * pass: files/Field Mode - State-Code Research Pass - 2026-10-26.md):
 * model code + Class II separable amendment overlays, sequence
 * WA → OH → GA → MN. Class I integrated states are a SECOND WAVE,
 * each only behind a validated state CODE-ID registry entry; Class
 * III (NFPA-family) is deferred to a CFI-side scope question; Class
 * IV is excluded outright. NOTHING outside this sequence is
 * registered here, and an unregistered jurisdiction is refused —
 * never approximated from a registered one.
 *
 * THE HARD BOUNDARY: Field Mode NEVER reproduces ICC/NFPA/model-code
 * text — and it never reproduces state amendment text either. The
 * registry and overlays carry the Desk's own words about what to
 * look at, where it lives in the code's organization, and how the
 * jurisdiction's layer changes the picture — citing sections by
 * number and title only — and link OUT to the publisher's and the
 * state's own free readers. UpCodes is Eric's personal reference
 * bench only: never a Desk dependency, never a data source, never
 * a link target.
 *
 * KEYS ARE (STATE, EDITION) TUPLES, never bare section numbers —
 * the same keying law as lib/codebook-registry.ts, applied to the
 * state layer. State-amendment numbering (WA WAC 51-54A, MN Rules
 * 7511) never enters the exam citation registry, and exam citation
 * pins never enter this one.
 *
 * LINK DISCIPLINE (fail-quiet, the code-book law applied here): a
 * delta source carries a URL only when that URL was verified
 * first-hand at registry build. Otherwise the source is NAMED and
 * url is null — the surfaces print the name, never a guessed link.
 * WA + GA URLs verified Oct 27, 2026 (WAC chapters read first-hand
 * at app.leg.wa.gov; the GAC subject page returned by the Secretary
 * of State's own rules site). OH + MN URLs pin at their build
 * passes — their sources are named, not linked, until then.
 *
 * Import-light on purpose (the lib/codebook.ts precedent): no
 * imports, so scripts/fieldmode-harness.mjs can load this module
 * standalone.
 */

export type FieldModeStatus = "built" | "registered";

export interface FieldModeDeltaSource {
  /** The Desk's name for the source (Desk words). */
  label: string;
  /** The state publication's own cite, as the state prints it. */
  cite: string;
  /** Verified free-read URL, or null when not yet pinned. */
  url: string | null;
}

export interface FieldModeJurisdiction {
  /** Route id — the [state] segment, lowercase. */
  id: string;
  state: string;
  stateCode: string;
  /** Scope class per the research pass of record. Only II builds. */
  scopeClass: "II";
  /** Position in the ruled build sequence (1-based). */
  sequence: number;
  status: FieldModeStatus;
  /** The adopted model base this jurisdiction's overlay keys to. */
  baseDoc: "IFC";
  baseEdition: number;
  /** The jurisdiction's own name for its fire code, as titled. */
  stateTitle: string;
  /** Desk words: the adoption state of play, dated on its face. */
  adoptionNote: string;
  /** Where the state's amendment layer is published free. */
  deltaSources: FieldModeDeltaSource[];
  /** For a registered-not-built entry: what its build still takes.
   *  For the built entry: what the build consisted of. Desk words. */
  buildNote: string;
}

/** The ruled build sequence — WA first as the reference
 *  implementation, then OH, GA, MN in order. */
export const FIELD_MODE_SEQUENCE: readonly string[] = ["wa", "oh", "ga", "mn"];

export const FIELD_MODE_JURISDICTIONS: readonly FieldModeJurisdiction[] = [
  {
    id: "wa",
    state: "Washington",
    stateCode: "WA",
    scopeClass: "II",
    sequence: 1,
    status: "built",
    baseDoc: "IFC",
    baseEdition: 2021,
    stateTitle: "2021 Washington State Fire Code",
    adoptionNote:
      "Washington adopts the 2021 IFC and IBC with state amendments, effective March 15, 2024. The fire-code amendments live in WAC 51-54A, the building-code amendments in WAC 51-50, and both chapters number their sections to mirror the model section they amend — the placement fact the whole overlay is built on.",
    deltaSources: [
      {
        label: "Washington's fire-code amendments (the IFC delta)",
        cite: "WAC 51-54A",
        url: "https://app.leg.wa.gov/wac/default.aspx?cite=51-54A",
      },
      {
        label: "Washington's building-code amendments (the IBC delta)",
        cite: "WAC 51-50",
        url: "https://app.leg.wa.gov/wac/default.aspx?cite=51-50",
      },
    ],
    buildNote:
      "Built Oct 27, 2026 as the reference implementation: the mirror-rule method, a thirteen-stop delta map, five numbering-collision callouts, and eight lookup drills keyed (WA, 2021, section), every WAC cite read first-hand from the chapter tables of contents at app.leg.wa.gov that day.",
  },
  {
    id: "oh",
    state: "Ohio",
    stateCode: "OH",
    scopeClass: "II",
    sequence: 2,
    status: "registered",
    baseDoc: "IFC",
    baseEdition: 2021,
    stateTitle: "Ohio Fire Code",
    adoptionNote:
      "Ohio carries its fire code as a chapter of the Ohio Administrative Code (1301:7-7) that incorporates the 2021 IFC — with Chapter 12 taken from the 2024 IFC — and prints Ohio's own changes in the same chapter. One free state publication carries the whole picture.",
    deltaSources: [
      {
        label: "The Ohio Fire Code, as a chapter of the Ohio Administrative Code",
        cite: "OAC 1301:7-7",
        url: null,
      },
    ],
    buildNote:
      "Registered, overlay not built. Its build takes the same pass WA's took: the chapter's own organization read first-hand, a delta map and drills keyed (OH, 2021, section) written in Desk words, and the free-read link pinned at that build — never before.",
  },
  {
    id: "ga",
    state: "Georgia",
    stateCode: "GA",
    scopeClass: "II",
    sequence: 3,
    status: "registered",
    baseDoc: "IFC",
    baseEdition: 2024,
    stateTitle: "Georgia State Minimum Fire Safety Standards",
    adoptionNote:
      "Georgia adopts the 2024 IFC through its State Minimum Fire Safety Standards, with Georgia's modifications printed as state rules (Ga. Comp. R. 120-3-3) and read free at the Secretary of State's rules site. Georgia's base edition is 2024 — one cycle ahead of Washington's — which is exactly why every Field Mode key carries its edition.",
    deltaSources: [
      {
        label: "Georgia's fire safety standards and modifications",
        cite: "Ga. Comp. R. 120-3-3",
        url: "https://rules.sos.ga.gov/gac/120-3-3",
      },
    ],
    buildNote:
      "Registered, overlay not built. Its build keys to the 2024 base — a different edition from WA's and OH's — so nothing from an earlier overlay carries over; the delta map and drills are written from Georgia's own rules at that build.",
  },
  {
    id: "mn",
    state: "Minnesota",
    stateCode: "MN",
    scopeClass: "II",
    sequence: 4,
    status: "registered",
    baseDoc: "IFC",
    baseEdition: 2018,
    stateTitle: "2020 Minnesota State Fire Code",
    adoptionNote:
      "Minnesota's state fire code (the 2020 code) is built on the 2018 IFC, with Minnesota's amendments carried in Minnesota Rules, Chapter 7511, whose part numbers mirror the IFC section they amend — the same mirror placement Washington uses, on an older base edition.",
    deltaSources: [
      {
        label: "Minnesota's fire code amendments, in the state rules",
        cite: "Minnesota Rules, Chapter 7511",
        url: null,
      },
    ],
    buildNote:
      "Registered, overlay not built. Its build reads Chapter 7511's organization first-hand and keys drills (MN, 2018, section); the free-read link pins at that build, and the 2018 base is never silently upgraded to a newer edition.",
  },
];

const JURISDICTION_MAP: ReadonlyMap<string, FieldModeJurisdiction> = new Map(
  FIELD_MODE_JURISDICTIONS.map((j) => [j.id, j]),
);

export function fieldModeJurisdiction(id: string): FieldModeJurisdiction | undefined {
  return JURISDICTION_MAP.get(id.trim().toLowerCase());
}
