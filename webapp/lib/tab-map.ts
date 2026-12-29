/**
 * THE TAB MAP — "How to Tab Your IFC for Exam 66" (Idea Run #2,
 * Oct 26, 2026). Content of record for the free printable field guide,
 * rendered by app/cert/fi1/tab-map/page.tsx (the page IS the printable
 * artifact — the estate's page-is-the-handout form).
 *
 * Provenance: the R&A draft of record (files/Tab Map - How to Tab
 * Your IFC for Exam 66 - DRAFT - 2026-10-26.md), itself grounded in
 * the Diagnostic package's §2 materials rules + §5 tip library and
 * the Exam 66 weights record (18/48/17/17, ICC live Exam Catalog).
 *
 * ACCURACY RAIL: this guide teaches a METHOD keyed to the book's own
 * structure (chapters, tables, appendices — organization any
 * candidate can verify against their own book's table of contents).
 * It reproduces NO code text: no section language, no table values,
 * no chapter-by-chapter named list (the sources specify tab
 * CATEGORIES and a count, so Layer 1 instructs the candidate to tab
 * from their own book's contents — a printed list would be
 * fabrication, and the draft says so in its own notes). The only
 * numbers printed are the exam's own published shape (60 questions ·
 * 2 hours · open book) and its published domain weights — catalog
 * facts of record, not code.
 *
 * Name conforms (Oct 26, 2026): the draft's working names are
 * conformed to the names of record — the full diagnostic is the
 * "Fire Inspector I Readiness Check — 66 Sprint" and the free door
 * is the "10-Question Mini-Check."
 */

export const TAB_MAP = {
  title: "How to Tab Your IFC for Exam 66",
  examLine:
    "For the 2021 International Fire Code® — the reference book for ICC Fire Inspector I, Exam 66 (60 questions · 2 hours · open book).",
  rules: [
    "Bound books only.",
    "Permanent tabs only. If a tab can be peeled off and moved, it doesn't belong in your book — test centers strip what isn't permanent.",
    "Ink and highlighting already in your book are allowed — put there before exam day.",
    "No marks during the exam. You cannot write, highlight, or add tabs once you're seated.",
    "No study materials in the room. This guide, your notes, your phone — none of it crosses the door. Your book is the only tool you bring.",
  ],
  bulletinRider:
    "Read your own candidate bulletin before you tab anything. Rules vary by exam and they change. The bulletin for your scheduled exam is the final word — this map follows the standard rules above, and your bulletin overrules it wherever they differ.",
  layers: [
    {
      n: 1,
      name: "Tab the skeleton (chapters + appendices)",
      body: "One permanent tab per chapter, along the book's edge, in order — plus the appendices. Work from your own book's table of contents; the tab set is the chapter skeleton, nothing more exotic than that. Add one tab you will use more than any other: Chapter 2 — Definitions. When a stem turns on a defined term, the definition is the answer, and it lives in Chapter 2. Your book should open to any chapter in one motion before you tab a single table.",
    },
    {
      n: 2,
      name: "Tab the key tables (and their footnotes)",
      body: "Tables are where open-book time dies — not finding the table, but reading it wrong. Tab the tables you will actually hunt: the ones your practice keeps sending you to, and the ones carrying the exam's heavy ground. Exam 66's published domain weights tell you where the questions concentrate — General Provisions for Fire Safety is 48% of the exam (General Inspection Administration 18% · Occupancies 17% · Regulated Materials and Processes 17%) — so the tables inside that ground earn their tabs first. When you land on a table, work it in the order that keeps you honest: Title → Columns → Footnotes. The footnote is part of the table. Tab with the footnote in mind: if a table's footnote changes the number, the table isn't found until the footnote is read.",
    },
    {
      n: 3,
      name: "Tab your own misses (the error-log layer)",
      body: "The last tabs are personal, and they're the ones no store-bought set can give you. Every time practice shows you a section you were slow to find — or found in the wrong book — that section earns a tab. This is personal error-log tabbing: your book ends up tabbed for your failure modes, not a stranger's. A tab you placed because you missed something is a tab you will remember exists.",
    },
  ],
  highlight:
    "Highlighting done before exam day is allowed — so highlight for the searcher you'll be at minute 90, not the student you are today. Highlight the operative words: the numbers, the shalls, the exceptions' opening conditions. A page that glows in five colors is a page with no signal. One color, one meaning: this is the line that decides answers.",
  never: [
    "Loose, removable, or repositionable tabs — they can be stripped, and a stripped tab plan is worse than none.",
    "Loose inserts, sticky notes, or tucked-in pages of notes — study materials, not book.",
    "Anything you planned to write during the exam. There is no during. It all goes in before, or it doesn't go in.",
  ],
  audit: [
    "Every tab is permanent — tug each one. If it moves, replace it or remove it.",
    "Tabs total roughly 30–40 — enough to navigate, few enough to read at a glance.",
    "The book is still a bound book — no loose pages, no inserts.",
    "All ink and highlighting is already in — nothing left to add at the test center.",
    "You can open to any chapter in one motion, and to Chapter 2 without thinking.",
    "Nothing in or on the book is a study material you couldn't defend to the proctor.",
  ],
  whyItWorks:
    "A tabbed book doesn't give you answers. It gives you back the seconds you'd spend hunting — seconds that belong to reading the question twice and checking the exception before you commit. We don't claim a tab map saves a set number of minutes; nobody honest has measured that for you. What we can do is measure your pace: the Fire Inspector I Readiness Check — 66 Sprint times every lookup, names the step that cost you (wrong book, index miss, footnote skipped, exception un-checked), and drills exactly that step for 14 days.",
  miniLine:
    "Start free: the 10-Question Mini-Check shows you your pace profile and your first fix — no purchase, no card.",
  disclaimer:
    "ICC®, International Fire Code®, and IFC® are marks of the International Code Council. The Prevention Desk is not affiliated with or endorsed by the ICC. Exam rules are set by the testing provider — your candidate bulletin governs.",
} as const;

/** The capture source tag this door writes on the launch-list rail
 *  (app/api/launch-list accepts it alongside "gate" / "sprint"). */
export const TAB_MAP_SOURCE = "tab-map";
