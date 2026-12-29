/**
 * Code-Book Links — citation→URL registry (Oct 25, 2026).
 *
 * The registry of record for the code-book link resolver (lib/codebook.ts).
 * EVERY construction fact in this file traces to Lane 1's publisher
 * verification, read on the publishers' own surfaces:
 *   files/Code-Book Links - Publisher Verification - Lane 1 - 2026-10-25.md
 *   files/Code-Book Links - Publisher Verification - Lane 1 Supplement 2024 IFC - 2026-10-25.md
 * Nothing here is derived from chapter titles, imported from memory, or
 * borrowed across CODE-IDs. A chapter/part/slug that lacks a verified
 * exemplar UNDER THE PINNED CODE-ID is absent from the construction maps —
 * that absence is deliberate: it is what makes the resolver fail quiet and
 * what the acceptance harness reports as named gaps.
 *
 * Keys are (document, edition, section) tuples, never bare section numbers
 * (Amendment 4's collision rule: §320 in the 2021 IFC is additive
 * manufacturing; §320 in the 2024 IFC is battery storage; state-amendment
 * numbering — WA WAC 51-54A, CA Fire Code — never enters this registry).
 *
 * Member-facing labels are SMALL, book + edition only (Eric's link-form
 * amendment, Oct 25, 2026): `IFC 2021` · `IFC 2024` · `IBC 2021`, and the
 * standard's short name for NFPA rows (`NFPA 1030`). The URL is never
 * display text; it lives behind the label only.
 */

export type IccDoc = "IFC" | "IBC";

/** Short member-facing label for a (document, edition) tuple. */
export function iccLabel(doc: IccDoc, edition: number): string {
  return `${doc} ${edition}`;
}

/**
 * ONE pinned CODE-ID per (document, edition) — Amendment 1, rule 1.
 * IDs are not interchangeable; each pin below is validated against a
 * resolved example of the same code under that same ID (see
 * ICC_VALIDATION_EXEMPLARS).
 */
export const PINNED_CODE_IDS: Record<IccDoc, Partial<Record<number, string>>> = {
  IFC: {
    // Lane 1 §1(b): two resolved /s/ section pages under IFC2021P1
    // (§201.3 via Pt01-Ch02, §510.5 via Pt03-Ch05) plus a resolved
    // /content/ chapter page (Ch. 10) — the deepest verified evidence of
    // any 2021 IFC family. (P2 carries one chapter exemplar, Ch. 9; V2.0
    // one section exemplar, Ch. 22 — neither is the pin.)
    2021: "IFC2021P1",
    // Lane 1 Supplement §2: the 2024 IFC serves under P1 + V1.0 + V2.0,
    // the V-families carrying most indexed section pages; V2.0 shows the
    // widest observed spread (six live section pages: §§105.5, 105.6.7,
    // 110.2.1, 604.3.3, 903.3.9, 1013.6, across Chs. 1/6/9/10) and a fully
    // documented resolved /s/ URL (§903.3.9) as its validation exemplar.
    2024: "IFC2024V2.0",
  },
  IBC: {
    // Lane 1 §1(b) + §3 test 2: the resolved /s/ section page for
    // §1001.1 under IBC2021P1, read end-to-end in the far-end test.
    // (IBC2021P2 appears only for front matter — not the pin.)
    2021: "IBC2021P1",
  },
};

/**
 * Verified exemplars under the PINNED IDs — the Amendment 1 validation for
 * each pin, and the acceptance harness's reproduction checks: the resolver
 * must rebuild each of these URLs byte-for-byte from the construction maps.
 */
export const ICC_VALIDATION_EXEMPLARS: {
  doc: IccDoc;
  edition: number;
  pinpoint: string;
  kind: "section" | "chapter";
  url: string;
  source: string;
}[] = [
  {
    doc: "IFC",
    edition: 2021,
    pinpoint: "201.3",
    kind: "section",
    url: "https://codes.iccsafe.org/s/IFC2021P1/chapter-2-definitions/IFC2021P1-Pt01-Ch02-Sec201.3",
    source: "Lane 1 §1(b): resolved /s/ page, 2021 IFC §201.3 under IFC2021P1",
  },
  {
    doc: "IFC",
    edition: 2021,
    pinpoint: "510.5",
    kind: "section",
    url: "https://codes.iccsafe.org/s/IFC2021P1/part-iii-building-and-equipment-design-features/IFC2021P1-Pt03-Ch05-Sec510.5",
    source: "Lane 1 §1(b): resolved /s/ page, 2021 IFC §510.5 under IFC2021P1",
  },
  {
    doc: "IFC",
    edition: 2021,
    pinpoint: "Ch. 10",
    kind: "chapter",
    url: "https://codes.iccsafe.org/content/IFC2021P1/chapter-10-means-of-egress",
    source: "Lane 1 §1(b): resolved /content/ chapter page, 2021 IFC Ch. 10 under IFC2021P1",
  },
  {
    doc: "IBC",
    edition: 2021,
    pinpoint: "1001.1",
    kind: "section",
    url: "https://codes.iccsafe.org/s/IBC2021P1/chapter-10-means-of-egress/IBC2021P1-Ch10-Sec1001.1",
    source: "Lane 1 §1(b) + §3 test 2: resolved /s/ page, 2021 IBC §1001.1 under IBC2021P1, far-end read verified",
  },
  {
    doc: "IFC",
    edition: 2024,
    pinpoint: "903.3.9",
    kind: "section",
    url: "https://codes.iccsafe.org/s/IFC2024V2.0/chapter-9-fire-protection-and-life-safety-systems/IFC2024V2.0-Pt03-Ch09-Sec903.3.9",
    source: "Lane 1 Supplement §2: indexed /s/ page with full §903.3.9 text under IFC2024V2.0",
  },
];

/**
 * Per-chapter construction facts, VERIFIED UNDER THE PINNED CODE-ID ONLY.
 *
 * - sectionSlug: the middle segment of the /s/ URL, from a resolved
 *   section page of that chapter under the pinned ID.
 * - part: the IFC Pt{nn} value, from the same exemplar. IBC section IDs
 *   carry no Pt segment (Lane 1 §1(b)) — IBC entries never have `part`.
 * - chapterSlug: the /content/ chapter-page slug, from a resolved chapter
 *   page under the pinned ID. (One flagged cross-family use: IBC Ch. 10's
 *   chapterSlug is the same string Lane 1 verified as that chapter's /s/
 *   middle segment under IBC2021P1, together with Lane 1's note that IBC
 *   chapter slugs follow the same `chapter-N-{slug}` form — named in the
 *   harness report as a judgment call with its evidence chain.)
 *
 * A chapter absent here has NO verified construction under the pinned ID:
 * its pinpoints degrade to text-only (2021 ladder: section → chapter →
 * text; chapters present with only a chapterSlug degrade to the chapter
 * page). Exemplars that exist under OTHER IDs (IFC Ch. 9 chapter page
 * under IFC2021P2 · IFC Ch. 22 section page under IFC2021V2.0) are
 * recorded in ICC_CROSS_ID_EVIDENCE as the validation tranche's targets —
 * they are NOT construction facts and never build a URL in this build.
 */
export const ICC_CONSTRUCTION: Record<
  IccDoc,
  Partial<
    Record<
      number,
      {
        chapters: Partial<
          Record<number, { part?: string; sectionSlug?: string; chapterSlug?: string }>
        >;
      }
    >
  >
> = {
  IFC: {
    2021: {
      chapters: {
        // Pt01 + slug from the §201.3 exemplar (IFC2021P1).
        2: { part: "01", sectionSlug: "chapter-2-definitions" },
        // Pt03 + part-slug from the §510.5 exemplar (IFC2021P1).
        5: { part: "03", sectionSlug: "part-iii-building-and-equipment-design-features" },
        // Chapter page only (IFC2021P1 /content/ exemplar). No /s/
        // construction for IFC Ch. 10 is verified under the pinned ID —
        // Ch. 10 sections degrade to this chapter page.
        10: { chapterSlug: "chapter-10-means-of-egress" },
      },
    },
    2024: {
      // Construction EVIDENCE exists (see ICC_VALIDATION_EXEMPLARS,
      // §903.3.9: Pt03 + chapter-9 slug under IFC2024V2.0), but a 2024
      // slot additionally requires a per-citation counterpart record
      // (Amendment 2/4: never number-matching). No counterpart in this
      // registry carries a resolved /s/ URL, so NO 2024 construction is
      // entered here and the resolver emits no 2024 URL in this build.
      chapters: {},
    },
  },
  IBC: {
    2021: {
      chapters: {
        // Slug from the §1001.1 exemplar (IBC2021P1); no Pt — IBC section
        // IDs carry none. chapterSlug: same verified string (see the
        // cross-family note in this map's header comment).
        10: {
          sectionSlug: "chapter-10-means-of-egress",
          chapterSlug: "chapter-10-means-of-egress",
        },
      },
    },
  },
};

/**
 * Resolved exemplars under NON-pinned IDs — evidence trail only. These
 * prove the pattern family is real and name exactly what a future
 * validation tranche under the pinned ID would unlock. The resolver never
 * reads this list.
 */
export const ICC_CROSS_ID_EVIDENCE: {
  doc: IccDoc;
  edition: number;
  codeId: string;
  chapter: number;
  kind: "section" | "chapter";
  url: string;
  source: string;
}[] = [
  {
    doc: "IFC",
    edition: 2021,
    codeId: "IFC2021P2",
    chapter: 9,
    kind: "chapter",
    url: "https://codes.iccsafe.org/content/IFC2021P2/chapter-9-fire-protection-and-life-safety-systems",
    source: "Lane 1 §1(b) + §3 test 1: Ch. 9 chapter page read end-to-end under IFC2021P2 (the pinned ID is IFC2021P1, so Ch. 9 construction is a gap in this build)",
  },
  {
    doc: "IFC",
    edition: 2021,
    codeId: "IFC2021V2.0",
    chapter: 22,
    kind: "section",
    url: "https://codes.iccsafe.org/s/IFC2021V2.0/chapter-22-combustible-dust-producing-operations/IFC2021V2.0-Pt04-Ch22-Sec2203.4.9.3",
    source: "Lane 1 §1(b): §2203.4.9.3 section page under IFC2021V2.0 (Pt04 + slug exist for Ch. 22, but under a non-pinned ID)",
  },
  {
    doc: "IFC",
    edition: 2024,
    codeId: "IFC2024V1.0",
    chapter: 9,
    kind: "section",
    url: "https://codes.iccsafe.org/s/IFC2024V1.0/chapter-9-fire-protection-and-life-safety-systems/IFC2024V1.0-Pt03-Ch09-Sec905.4",
    source: "Lane 1 Supplement §2: §905.4 fetched in full under IFC2024V1.0 (non-pinned 2024 ID)",
  },
  {
    doc: "IFC",
    edition: 2024,
    codeId: "IFC2024P1",
    chapter: 12,
    kind: "section",
    url: "https://codes.iccsafe.org/s/IFC2024P1/chapter-12-energy-systems/IFC2024P1-Pt03-Ch12-Sec1207.4.8",
    source: "Lane 1 Supplement §2: §1207.4.8 fetched in full under IFC2024P1 (non-pinned 2024 ID)",
  },
];

/**
 * 2024 IFC counterpart records (Amendments 2 + 4) — keyed by the 2021
 * section root, established from the Lane 1 Supplement's counterpart
 * check (§3), NEVER by carrying a number forward on assumption.
 *
 * A slot is PINNED only when its counterpart's own /s/ URL has resolved
 * under the pinned 2024 CODE-ID (IFC2024V2.0). The supplement verifies the
 * counterpart NUMBERS below from ICC's own publications but documents no
 * resolved /s/ URL for any of them — so every slot in this build is
 * UNPINNED, the resolver emits no 2024 link, and the harness counts the
 * states. RESTRUCTURED flags ride the entries so a later pinning inherits
 * them (Amendment 4's label call, confined to flagged entries).
 */
export type Counterpart2024 = {
  /** The 2024 section that carries the provision. */
  counterpart: string;
  state: "PINNED" | "NO-COUNTERPART" | "UNPINNED";
  restructured: boolean;
  /** Present only if state is PINNED — never in this build. */
  url?: string;
  note: string;
};

export const IFC_2024_COUNTERPARTS: Record<string, Counterpart2024> = {
  "510": {
    counterpart: "510",
    state: "UNPINNED",
    restructured: true,
    note: "Supplement §3.1 (VERIFIED): 2024 §510 is the ERCES rewrite (NFPA 1225-2022 referenced); number verified from ICC's Significant Changes + the title's own About text. No resolved /s/ URL documented → UNPINNED. Subsection pins re-derive from the 2024 text at pinning.",
  },
  "915": {
    counterpart: "915",
    state: "UNPINNED",
    restructured: true,
    note: "Supplement §3.2 (VERIFIED at section level): 2024 §915 restructured, expanded to all occupancies. 2021 subsection numbers do NOT carry forward (Amendment 4) — the counterpart is recorded at the §915 root only. No resolved /s/ URL documented → UNPINNED.",
  },
  "1103.9": {
    counterpart: "1103.9",
    state: "UNPINNED",
    restructured: false,
    note: "Supplement §3.3 (VERIFIED): '1103.9 — Carbon Monoxide Alarms in Existing Buildings' is an ICC-listed 2024 change entry under that number. No resolved /s/ URL documented → UNPINNED.",
  },
};

/**
 * 2024-side SUBJECT pins with no 2021 source entry — recorded so the
 * collision fence is explicit in the data (Amendment 4 + Supplement §3.4):
 * 2024 §320 (battery storage) and §322 (powered micromobility) are new
 * 2024 provisions. They are NOT counterparts of 2021 §320 (additive
 * manufacturing) or any 2021 §322 citation, and a 2021 segment never maps
 * to them. State-amendment numbering (WA WAC 51-54A §322 · CAFC §322 for
 * battery storage) never enters this registry.
 */
export const IFC_2024_SUBJECT_PINS: {
  section: string;
  subject: string;
  note: string;
}[] = [
  {
    section: "320",
    subject: "Lithium-ion / lithium metal battery storage (2024 IFC)",
    note: "Supplement §3.4 (VERIFIED number + subject). COLLISION FENCE: 2021 IFC §320 is additive manufacturing — a different (document, edition, section) tuple; no 2021 §320 segment resolves or maps here.",
  },
  {
    section: "322",
    subject: "Powered micromobility devices (2024 IFC)",
    note: "Supplement §3.4 (VERIFIED). Battery storage at §322 in WA WAC 51-54A / 2022 CA Fire Code is state-amendment numbering and never overwrites this pin.",
  },
];

/** The label flag a RESTRUCTURED entry's 2024 link carries (Amendment 4). */
export const RESTRUCTURED_LABEL_SUFFIX = " — restructured in 2024";

/**
 * NFPA registry rows (Ruling 3 scope: EVERY NFPA citation — 1030 · 470 ·
 * the Firefighter bank's 1010 · and the 1/13/25/72/101 secondaries at the
 * re-base). The resolver recognizes these standards and returns a
 * determined TEXT-ONLY outcome for every NFPA segment: the link branch is
 * INERT BY CONSTRUCTION until NFPA answers the Ruling 2 linking request.
 * `standardPage` is stored as registry DATA (Amendment 1's NFPA_STANDARD
 * slot: standard page + pinpoint as data) — the resolver never emits it,
 * and no outcome in this build carries an NFPA URL.
 */
export const NFPA_STANDARDS: {
  standard: string;
  label: string;
  standardPage: string;
  scopeNote: string;
}[] = [
  { standard: "1030", label: "NFPA 1030", standardPage: "https://www.nfpa.org/1030", scopeNote: "Ruling 3 scope; current edition 2024 (Lane 1 §2(a) VERIFIED). CFI re-base populates pinpoints." },
  { standard: "470", label: "NFPA 470", standardPage: "https://www.nfpa.org/470", scopeNote: "Ruling 3 scope; 2022 edition rides the uniform free-access flow (Lane 1 §2(a))." },
  { standard: "1010", label: "NFPA 1010", standardPage: "https://www.nfpa.org/1010", scopeNote: "Ruling 3 scope (Firefighter bank, ff1/ff2)." },
  { standard: "1031", label: "NFPA 1031", standardPage: "https://www.nfpa.org/1031", scopeNote: "HELD CFI material (re-base charter) — designed, inert until the re-base rules the material's fate; also gated on NFPA's answer like every NFPA row." },
  { standard: "1", label: "NFPA 1", standardPage: "https://www.nfpa.org/1", scopeNote: "Secondary (Ruling 3, at the re-base)." },
  { standard: "13", label: "NFPA 13", standardPage: "https://www.nfpa.org/13", scopeNote: "Secondary (Ruling 3, at the re-base)." },
  { standard: "25", label: "NFPA 25", standardPage: "https://www.nfpa.org/25", scopeNote: "Secondary (Ruling 3, at the re-base)." },
  { standard: "72", label: "NFPA 72", standardPage: "https://www.nfpa.org/72", scopeNote: "Secondary (Ruling 3, at the re-base)." },
  { standard: "101", label: "NFPA 101", standardPage: "https://www.nfpa.org/101", scopeNote: "Secondary (Ruling 3, at the re-base)." },
];

/** The one reason every NFPA segment resolves text-only in this build. */
export const NFPA_GATED_REASON = "gated: NFPA answer pending";
