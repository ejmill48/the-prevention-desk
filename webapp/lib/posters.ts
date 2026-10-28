/**
 * Big Numbers Posters — the poster set, folded from the baked site
 * page files/site/posters.html (Site-Tree Migration build pass,
 * Oct 21, 2026; inventory §4, the posters MIGRATE item). Transcribed
 * verbatim — every term, note, and footnote is the composed page's
 * own text; the fold changes the surface, not the words. Printable
 * one-page fire code number posters, free for members (the composed
 * page's terms; no paid content rides this item).
 */

export interface PosterRow {
  term: string;
  note: string;
}

export interface Poster {
  title: string;
  rows: PosterRow[];
  footnote: string;
}

export const POSTER_BRAND_LINE = "THE PREVENTION DESK · Find it fast. Know why. Walk in ready.";

export const POSTERS: Poster[] = [
  {
    title: "Numbers That Fail Inspections",
    rows: [
      { term: "18 inches", note: "Storage clearance below sprinkler deflectors (most arrangements)" },
      { term: "3 feet", note: "Clear space around fire hydrants — nothing planted, parked, or piled" },
      { term: "75 feet", note: "Max travel distance to a Class A extinguisher" },
      { term: "30 days", note: "How often extinguishers get their visual check — monthly, every month" },
      { term: "6 inches", note: "Minimum height of exit-sign letters" },
    ],
    footnote: "2021 IFC/IBC & NFPA 10 study values.",
  },
  {
    title: "Hot Work Numbers",
    rows: [
      { term: "35 feet", note: "Combustibles cleared (or covered) around the work area" },
      { term: "30 minutes", note: "Fire watch after the work ends — IFC §3504.2.1 (2021)" },
      { term: "1", note: "Extinguisher within reach of the fire watch at all times" },
      { term: "Before work", note: "Permit issued and area inspected — in that order" },
    ],
    footnote: "IFC Chapter 35. Your AHJ's permit rules govern.",
  },
  {
    title: "Egress Essentials",
    rows: [
      { term: "Unobstructed", note: "The whole path, the whole time — storage moves out, not 'later'" },
      { term: "No keys, no tools", note: "Egress doors open from inside without special knowledge" },
      { term: "Self-closing", note: "Fire doors close and latch — wedges make findings" },
      { term: "Illuminated", note: "Egress lighting and exit signs, working and tested" },
    ],
    footnote: "IBC/IFC Chapter 10 principles.",
  },
  {
    title: "Extinguisher Basics",
    rows: [
      { term: "Class A", note: "Wood, paper, cloth — ordinary combustibles" },
      { term: "Class B", note: "Flammable liquids and gases" },
      { term: "Class C", note: "Energized electrical equipment" },
      { term: "Class D", note: "Combustible metals" },
      { term: "Class K", note: "Kitchen cooking oils and fats" },
      {
        term: "P.A.S.S.",
        note: "Pull, Aim, Squeeze, Sweep — and only on a small, early fire with your exit at your back",
      },
    ],
    footnote: "NFPA 10 classifications.",
  },
];
