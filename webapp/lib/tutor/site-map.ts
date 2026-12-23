/**
 * THE DESK SITE MAP — the ONLY source Talk to Dispatch site-help may
 * answer from (Eric's ruling, Oct 21, 2026, 15:14 PDT, amended 15:17
 * PDT). Site-help is a labeled scope inside Talk to Dispatch: answers
 * in that scope are composed from these entries and nothing else —
 * never from the study corpus, never invented. Where this map is
 * silent, site-help says so (lib/tutor/site-help.ts).
 *
 * MAINTENANCE RULE (part of the ruling — read before editing):
 *  - This map is DERIVED FROM THE TREES, never written from memory.
 *    Every entry's path must resolve: webapp routes against
 *    `app/** /page.tsx`, Desk-app doors against `files/app/`.
 *    (The baked site tree, `files/site/`, retired as a serving target
 *    in the Site-Tree Migration, Oct 21, 2026 — its surviving value
 *    folded into the webapp. No entry may carry the retired "site"
 *    surface; check-site-map.mjs fails one on sight.)
 *  - `scripts/check-site-map.mjs` is the derivation check: run it
 *    whenever a surface is added, renamed, or removed (any lane that
 *    changes a route owes this map a matching edit in the same
 *    change). A red check means the map is STALE.
 *  - Staleness is a census defect: QUALITY_CENSUS.md §D carries the
 *    "Site map" row; a stale map is reported there like any other
 *    defect, never silently carried.
 *  - Bump SITE_MAP_VERSION on every edit (date + sequence) — the
 *    version rides every site-help answer's scope line, so a member
 *    (or an auditor) can always name the map an answer came from.
 *
 * Entry discipline: `blurb` states what the door IS and what a member
 * does there — facts about the Desk's own surfaces only. No prices
 * (prices live on the product pages and change by ruling), no study
 * content, no promises.
 */

export const SITE_MAP_VERSION = "2026-12-19.5";

export type SiteSurface = "web" | "app" | "site";

export interface SiteMapEntry {
  id: string;
  /** The door's name as a member sees it. */
  name: string;
  /** Root-relative path a member opens (may carry a #anchor). */
  path: string;
  surface: SiteSurface;
  /** What it is / what you do there — one or two plain sentences. */
  blurb: string;
  /** Extra match terms: the words members actually use for this door. */
  keywords: string;
  /** MIRROR GAP (isolated-build annotation, Increment 03, Dec 19,
   *  2026): set ONLY in this isolated website-construction copy when
   *  the entry names the canonical path correctly but the canonical
   *  page tree is absent from the mirror, so the path cannot resolve
   *  here. The reason rides the entry so the staleness is explicit
   *  in the data, never silent. The entry is NOT repointed at an old
   *  tree: the old trees permanent-redirect to these canonicals, so
   *  a repoint would serve a 308 into a 404. When the canonical tree
   *  crosses, the annotation comes off in the same change. */
  mirrorGap?: string;
}

export const SITE_MAP: SiteMapEntry[] = [
  // ---------- Front doors & orientation ----------
  {
    id: "home",
    name: "Home — the front door",
    path: "/",
    surface: "web",
    blurb:
      "The front door of The Prevention Desk: the credential tracks, the situation doors, and the free samples live here.",
    keywords: "home front door start landing main page",
  },
  {
    id: "start-here",
    name: "Start Here",
    path: "/start-here",
    surface: "web",
    blurb:
      "The orientation door: how the Desk works, what to do first, and where each track leads. New members start here.",
    keywords: "start here new member orientation begin first steps how it works",
  },
  {
    id: "dispatch",
    name: "Talk to Dispatch (your tutor)",
    path: "/profile",
    surface: "web",
    blurb:
      "Talk to Dispatch opens from the round Dispatch button at the bottom left of every study page — tap it and the tutor's chat box opens over the page you're on; every member door to the tutor (on the cert desks, after a run, in the Miss Deck) opens the same box in place. There is no tutor page to navigate to — the box is the door. Site help (where things live) is open to every signed-in member; study help is a member feature for packet owners and PLUS.",
    keywords: "tutor dispatch ask the desk ai help chat where is the tutor find the tutor dispatch button chat box",
  },
  {
    id: "help",
    name: "Help",
    path: "/help",
    surface: "web",
    blurb:
      "The help page: account questions, sign-in problems, and how to reach a human at HereToHelp@thepreventiondesk.com.",
    keywords: "help support contact human email account problem stuck",
  },

  // ---------- The six desks ----------
  {
    id: "cert-ff1",
    name: "Firefighter I desk",
    path: "/cert/ff1",
    surface: "web",
    blurb:
      "The Firefighter I desk: the Firefighter I track page — what the exam covers, the free taste, and the packet doors for this certification.",
    keywords: "firefighter 1 ff1 firefighter i desk track certification",
  },
  {
    id: "cert-ff2",
    name: "Firefighter II desk",
    path: "/cert/ff2",
    surface: "web",
    blurb:
      "The Firefighter II track page — what the exam covers, the free taste, and the packet doors for this certification.",
    keywords: "firefighter 2 ff2 desk track certification",
  },
  {
    id: "cert-cfi",
    name: "NFPA Certified Fire Inspector desk",
    path: "/cert/cfi",
    surface: "web",
    blurb:
      "The NFPA CFI desk — the lead Fire Inspector track: what the certification covers, the free taste, and the packet doors. The Bridge at /cert/cfi/bridge lays out the CFI-I to NFPA 1030 (2024) move: the prep re-based to NFPA 1030 (2024), what it covers, and what pipeline candidates finishing CFI-I need to know.",
    keywords: "cfi nfpa certified fire inspector desk track certification 1030",
  },
  {
    id: "cert-fi1",
    name: "ICC Fire Inspector I desk",
    path: "/cert/fi1",
    surface: "web",
    blurb:
      "The ICC Fire Inspector I track page — what Exam 66 covers, the free taste, and the packet doors. The IBC study module for this desk hangs off its practice page. Its Tab Map — how to tab your IFC for Exam 66 — hangs off this desk at /cert/fi1/tab-map.",
    keywords: "fire inspector 1 fi1 icc exam 66 desk track certification",
  },
  {
    id: "cert-fi2",
    name: "ICC Fire Inspector II desk",
    path: "/cert/fi2",
    surface: "web",
    blurb:
      "The ICC Fire Inspector II track page — what Exam 67 covers, the free taste, and the packet doors. The IBC study module for this desk hangs off its practice page.",
    keywords: "fire inspector 2 fi2 icc exam 67 desk track certification",
  },
  {
    id: "cert-emt",
    name: "NREMT EMT desk",
    path: "/cert/emt",
    surface: "web",
    blurb:
      "The EMT Student desk: the NREMT EMT track page — what the exam covers, the free taste, and the packet doors.",
    keywords: "emt nremt desk track certification ems",
  },
  {
    id: "cert-hazmat-awareness",
    name: "HazMat Awareness desk",
    path: "/cert/hazmat-awareness",
    surface: "web",
    blurb:
      "The HazMat Awareness track page, with its own doors to the ERG Drill, the Awareness practicals, and the test-day page.",
    keywords: "hazmat awareness hazardous materials desk track erg",
  },
  {
    id: "cert-hazmat-operations",
    name: "HazMat Operations desk",
    path: "/cert/hazmat-operations",
    surface: "web",
    blurb: "The HazMat Operations track page — what the level covers and the packet doors for it.",
    keywords: "hazmat operations hazardous materials desk track",
  },
  {
    id: "cert-driver-operator",
    name: "Driver/Operator desk",
    path: "/cert/driver-operator",
    surface: "web",
    blurb: "The Driver/Operator track page.",
    keywords: "driver operator apparatus engineer desk track",
  },
  {
    id: "first-read",
    name: "First Read — a desk's free opening taste",
    path: "/cert/fi1/first-read",
    surface: "web",
    blurb:
      "The First Read is a desk's free opening taste — the first real material, read before any packet: Fire Inspector I at /cert/fi1/first-read, the NFPA CFI desk at /cert/cfi/first-read, and EMT at /emt/first-read.",
    keywords: "first read free taste opening sample try before you buy first material",
  },

  // ---------- Readiness Check & Field Mode ----------
  {
    id: "diagnostic",
    name: "The Readiness Check — 66 Sprint",
    path: "/diagnostic",
    surface: "web",
    blurb:
      "The Fire Inspector I Readiness Check — 66 Sprint: the enrolled diagnostic program's home. Enrolled candidates run their timed forms here, each on their own route — the 2021 route or the 2024 route; a signed-in member without an enrolment gets the enrolment card instead. Its doors hang off it: the Day 1 orientation module at /diagnostic/orientation (2021 route) and /diagnostic/orientation-2024 (2024 route), and the Stacked Reps drill loop at /diagnostic/reps — orientation and reps are enrolment doors for their route, just like the forms.",
    keywords: "diagnostic readiness check 66 sprint sprint fire inspector timed form enrolled orientation reps",
  },
  {
    id: "diagnostic-mini",
    name: "The 10-Question Mini-Check — the free taste of the Readiness Check",
    path: "/diagnostic/mini",
    surface: "web",
    blurb:
      "The Mini-Check is the Readiness Check's free door: ten questions, open to everyone — no account and no enrolment — a small taste of how the full diagnostic profiles your lookup pace and route before you commit to the Sprint.",
    keywords: "mini check mini diagnostic free door ten questions taste try the diagnostic no account",
  },
  {
    id: "field-mode",
    name: "Field Mode — the on-the-job lookup trainer",
    path: "/bureau/training-officer/field-mode",
    surface: "web",
    blurb:
      "Field Mode is the Desk's second product, aimed at the working inspector: the Readiness Check's navigation engine pointed at the job — which book, which layer, which number, how fast — organised as model code plus a jurisdiction's own amendment overlay. It is its own section of the Training Division tab: the section opens on the tab's officer or add-on path, or to an existing Field Mode holder whose issued grant carries into the section — and the overlays themselves open only to enrolled Field Mode seats. Field Mode never carries code text: every stop links out to the publisher's and the state's own readers.",
    keywords: "field mode on the job lookup trainer ahj overlay jurisdiction amendments which book field reference training officer",
    mirrorGap:
      "Mirror gap: the canonical /bureau/training-officer/field-mode tree is absent from this isolated copy; the old /field-mode tree stands but permanent-redirects to this canonical. Closes when the canonical tree crosses — the entry already names the canonical path.",
  },
  {
    id: "field-mode-state",
    name: "Field Mode — a state's overlay page",
    path: "/bureau/training-officer/field-mode/<state>",
    surface: "web",
    blurb:
      "A state's Field Mode overlay lives at /bureau/training-officer/field-mode/<state>, inside Field Mode's section of the Training Division tab: Washington's overlay is the built one, at /bureau/training-officer/field-mode/wa, and Ohio, Georgia, and Minnesota are registered — their pages say plainly what their builds still take, with nothing borrowed from Washington's. A state that is not registered has no page at all. An overlay opens only to enrolled Field Mode seats.",
    keywords: "field mode state overlay washington wa ohio georgia minnesota my state jurisdiction page",
    mirrorGap:
      "Mirror gap: the canonical /bureau/training-officer/field-mode/<state> tree is absent from this isolated copy; the old /field-mode tree stands but permanent-redirects to this canonical. Closes when the canonical tree crosses.",
  },
  {
    id: "nims-training",
    name: "NIMS Training — FEMA's courses, at their home",
    path: "/bureau/training-officer/nims-training",
    surface: "web",
    blurb:
      "NIMS Training at /bureau/training-officer/nims-training — the Training Division tab's door for the four FEMA Independent Study courses of the NIMS frame: IS-100, IS-200, IS-700, and IS-800. The courses are FEMA's, presented at their source: each links out to FEMA's own course page at training.fema.gov and is taken through FEMA (EMI Independent Study), and FEMA examines it and issues its certificate — the Desk does not offer, issue, or grant any of them, and no Desk ICS certification prep stands behind this door or anywhere in the estate. The door opens on the Training Division tab's own access law.",
    keywords: "nims training ics is-100 is-200 is-700 is-800 fema independent study emi incident command system certificates",
    mirrorGap:
      "Mirror gap: the route is named by the estate's own record and linked from served pages, but no page tree for it exists in this isolated copy. Closes when the canonical tree crosses.",
  },
  {
    id: "second-attempt",
    name: "Second Attempt — the road back",
    path: "/second-attempt",
    surface: "web",
    blurb:
      "Second Attempt is the road back for a candidate who didn't pass: bring the score report your regulator gave you, and the Desk reads it back as distance and diagnosis, builds a dated plan to your retake, and points your drills at where the marks went. One page per desk stands at /second-attempt/<cert> — what that exam's report actually says and its verified retake facts stand open there; entering your result happens in your own account, and the Retake Reset is the same road with the Desk working it beside you.",
    keywords: "second attempt failed didn't pass did not pass retake road back score report retest try again",
    mirrorGap:
      "Mirror gap: the route is named by the estate's own record and linked from served pages, but no page tree for it exists in this isolated copy. Closes when the canonical tree crosses.",
  },

  // ---------- Practice ----------
  {
    id: "practice-hub",
    name: "Practice — a desk's practice page",
    path: "/practice/<cert>",
    surface: "web",
    blurb:
      "Every desk has a practice page at /practice/<desk> (for example /practice/fi2): the free 15-question practice run and the Exam System door, and — on the Fire Inspector desks — the IBC module door. The Fire Inspector II practice page also carries the 8-Week Tour study-plan card.",
    keywords: "practice runs questions drill where do i practice start a run",
  },
  {
    id: "exam-sim",
    name: "Timed Run",
    path: "/practice/<cert>/sim",
    surface: "web",
    blurb:
      "The Timed Run lives at /practice/fi2/sim — Fire Inspector II only: a full 50-question timed simulation of Exam 67, drawn from the timed bank. The Sim is a PLUS feature (All-Access includes it). A 10-of-50 mini-Sim taste sits beside it at /practice/fi2/sim/taste — free for members: sign in with a free account and the taste opens.",
    keywords: "exam sim simulation mock exam timed test practice exam where is the sim",
  },
  {
    id: "exam-system",
    name: "Exam System",
    path: "/practice/<cert>/system",
    surface: "web",
    blurb:
      "A desk's Exam System is its full study system, opened from the desk's practice page at /practice/<desk>/system. Exam System owners and PLUS members open their system there; the door names what unlocks it if you don't have access yet.",
    keywords: "exam system study system packet content where is my system",
  },
  {
    id: "worked-samples",
    name: "Worked samples — free worked examples for every desk",
    path: "/practice/<cert>/worked",
    surface: "web",
    blurb:
      "Every desk's practice page carries free worked samples at /practice/<desk>/worked — real Desk questions walked through answer by answer, reasoning shown, so you can judge the material before you own the packet.",
    keywords: "worked samples worked examples free examples walkthrough reasoning sample questions",
  },
  {
    id: "cite-run",
    name: "Code-Lookup Timed Run — cite mode",
    path: "/practice/<cert>/cite",
    surface: "web",
    blurb:
      "The Code-Lookup Timed Run lives on a desk's practice page at /practice/<desk>/cite: timed drills on finding the citation itself — the right book, chapter, and section, not just the answer. It is a PLUS feature.",
    keywords: "cite citation code lookup timed run find the section cite mode plus",
  },
  {
    id: "ibc-module",
    name: "IBC study module (Fire Inspector desks)",
    path: "/practice/<cert>/ibc",
    surface: "web",
    blurb:
      "The IBC module hangs off the Fire Inspector practice pages (/practice/fi1/ibc and /practice/fi2/ibc): the companion reader sections, section quizzes built from the IBC pool, and a territory-weighted module test for each desk. Off the module: its flashcards at /practice/<cert>/ibc/flashcards, the section reader at /practice/<cert>/ibc/read/<section>, the section quizzes at /practice/<cert>/ibc/quiz/<section>, and the module test at /practice/<cert>/ibc/test.",
    keywords: "ibc module building code quizzes module test inspector",
  },
  {
    id: "fi2-study-plan",
    name: "FI-II Study Plan — The 8-Week Tour",
    path: "/practice/fi2/study-plan",
    surface: "web",
    blurb:
      "The Fire Inspector II study plan — The 8-Week Tour: Exam 67 in eight weeks, 33 tasks of chapters, drills, flashcards, and timed exams, checked off as you finish; progress saves on your device. Week 1 is open to everyone; the full plan is member content. Fire Inspector II only.",
    keywords: "study plan 8-week tour fi2 schedule weeks tasks inspector ii study plan",
  },
  {
    id: "qotd",
    name: "The Daily Size-Up",
    path: "/qotd",
    surface: "web",
    blurb:
      "One question a day, every day — the Daily Size-Up. Past days live in the archive at /qotd/archive.",
    keywords: "qotd question of the day daily size-up daily question archive",
  },
  {
    id: "daily-board",
    name: "The Daily Line-Up",
    path: "/daily-board",
    surface: "web",
    blurb:
      "The Daily Line-Up — one grouping puzzle a day for your certification: 16 confusable items that sort into four groups of four, with exactly one right partition. No timer. No streak.",
    keywords: "daily board game play",
  },
  {
    id: "academies",
    name: "Academies — canonical curriculum index",
    path: "/academies",
    surface: "web",
    blurb:
      "The Academies index: all 152 canonical curriculum lessons across the Desk's academies, each shown in its real state — a bound body that launches, a ruled fail-closed, or not integrated yet. Guided practice (the Cedar Hall concept study) also doors from this hub.",
    keywords: "academies curriculum index lessons canonical 152 academy structure",
  },
  {
    id: "academies-lesson",
    name: "Academies — a canonical lesson's own page",
    path: "/academies/<lessonId>",
    surface: "web",
    blurb:
      "A canonical lesson's own page at /academies/<lessonId>, reached from the Academies index. A lesson whose body is bound launches it in the lesson reader with its academy's bound practice items; a lesson with no body bound states that plainly instead of opening.",
    keywords: "lesson page open a lesson lesson reader canonical lesson door",
  },
  {
    id: "academies-cedar-hall",
    name: "Cedar Hall — guided practice",
    path: "/academies/guided-practice/cedar-hall",
    surface: "web",
    blurb:
      "Cedar Hall: an assembly-occupancy guided-practice concept study (Frame 08 candidate), reached from the Academies index. Its deltas against the canonical Frame 08 are recorded on its face; it is not the Frame 08 plate.",
    keywords: "cedar hall guided practice frame 08 assembly occupancy hotspots",
  },
  {
    id: "academies-passport",
    name: "Career Passport — the lesson ledger",
    path: "/academies/passport",
    surface: "web",
    blurb:
      "The Career Passport at /academies/passport: all 152 canonical lessons keyed by lessonId with the register's own per-lesson fields, plus your practice record on this device. Practice state only — not server-verified, and no credential is awarded there.",
    keywords: "career passport passport progress ledger my progress lesson record xp practice record",
  },
  {
    id: "academies-panel-evidence-lab",
    name: "Panel Evidence Lab — guided practice",
    path: "/academies/guided-practice/panel-evidence-lab",
    surface: "web",
    blurb:
      "The Panel Evidence Lab guided practice at /academies/guided-practice/panel-evidence-lab, reached from the Academies index: reading what a fire alarm panel frame does and does not establish, from the Frame 10 asset. Guided and unscored; its candidate lesson destination and open binding are recorded on its face.",
    keywords: "panel evidence lab frame 10 fire alarm panel guided practice evidence reading facp",
  },
  {
    id: "academies-assembly-observation",
    name: "Assembly Observation Checkpoints — guided practice",
    path: "/academies/guided-practice/assembly-observation",
    surface: "web",
    blurb:
      "The Assembly Observation Checkpoints guided practice at /academies/guided-practice/assembly-observation, reached from the Academies index: the Batch 10 cue/caption/evidence rubric — three observation checkpoints with their amber overlays, what each frame does not establish, and the required on-site follow-up. Guided and unscored. There is no player and no media on the page; the Assembly media reference is an unresolved placeholder, stated on its face, and its caption file is a draft scaffold, not a transcript.",
    keywords: "assembly observation checkpoints rubric cue caption evidence overlay guided practice extinguisher cord exit doors",
  },
  {
    id: "academies-engines",
    name: "Session 20 Engines — interactive practice",
    path: "/academies/engines",
    surface: "web",
    blurb:
      "The Session 20 engines at /academies/engines: the shared interactive engine runtime and its three fire-prevention academy practice pages, served from the Session 20 package. Practice only — its answer keys stand pending SME approval.",
    keywords: "session 20 engines interactive practice engine runtime calculation sequencing branching",
  },
  {
    id: "lab",
    name: "Training Lab",
    path: "/lab",
    surface: "web",
    blurb:
      "The Training Lab hub: the hands-on trainers — Clear Path, Mark the Stem, Right Hospital, the Casebook, Fix the Work, and the Studio — each with its own door off the hub. The doors: Clear Path at /lab/clear-path, Mark the Stem at /lab/mark-stem, Right Hospital at /lab/right-hospital, the Casebook at /lab/casebook, Fix the Work at /lab/fix-the-work, Name That Knot at /lab/name-that-knot, and the Studio at /lab/studio.",
    keywords: "training lab games trainers activities lab hub where are the games",
  },
  {
    id: "lab-activity",
    name: "Training Lab — an activity's own page",
    path: "/lab/<activity>",
    surface: "web",
    blurb:
      "The Lab's activity set — the packs, circuits, radio drills, bottles, triages, plans, maydays, size-ups, and kits — each also opens on its own page at /lab/<activity>, reached from the Training Lab hub, which names the full set and what unlocks each one.",
    keywords: "lab activity trainer own page open a trainer directly activity door packs circuits",
  },
  {
    id: "watch-me-first",
    name: "Watch Me First — scripted replays",
    path: "/watch-me-first",
    surface: "web",
    blurb:
      "Watch Me First is the scripted replay player: two authored families — EMT oxygen, and the ranch-house radio report — each printing its source basis on its opener, the replays fading as your own Lab run goes unaided. The scripts are member content: a signed-out visitor's page carries the lock note and none of the script.",
    keywords: "watch me first replay player scripted replay emt oxygen radio report watch",
  },
  {
    id: "why-rounds",
    name: "The Why Round — EMT study set",
    path: "/why-rounds",
    surface: "web",
    blurb:
      "The Why Round is a solo EMT study set: twelve questions with the why layer on every item — answer, call your shot, build the causal chain, name why the runner-up fails, then the reveal with the per-item why readout. It is member content: a signed-out visitor gets the lock note and none of the set.",
    keywords: "why round why rounds causal chain emt study set runner up why",
  },
  {
    id: "word-games",
    name: "Word Games — Crosswords & Word Search",
    path: "/lab/word-games",
    surface: "web",
    blurb:
      "The Word Games live in the Training Lab: two fire-code crosswords (prevention terms, and Chapter 9 systems) and a daily word search drawn from the Desk glossary. They are PLUS games — PLUS members play them on the Word Games page; checking runs at the Desk, so answers are never printed on the page.",
    keywords: "crossword word search word games puzzle puzzles games lab plus",
  },
  {
    id: "practicals",
    name: "Practicals",
    path: "/practicals",
    surface: "web",
    blurb:
      "The practicals hub: hands-on skill practice for the desks that carry practical stations. HazMat Awareness practicals live on that desk at /cert/hazmat-awareness/practicals, and the ERG Drill at /cert/hazmat-awareness/erg-drill. The HazMat Awareness test-day page stands at /cert/hazmat-awareness/test-day.",
    keywords: "practicals skills stations hands-on erg drill",
  },
  {
    id: "photo-id",
    name: "HazMat Photo ID Decks",
    path: "/cert/hazmat-awareness/photo-id",
    surface: "web",
    blurb:
      "The HazMat Photo ID Decks train placard, container, and marking identification against the ERG: the Awareness deck at /cert/hazmat-awareness/photo-id and the Operations deck at /cert/hazmat-operations/photo-id. They are member tier — a signed-out visitor receives the lock note and none of the deck.",
    keywords: "photo id deck placard identification hazmat erg guide race container markings photo",
  },
  {
    id: "inspection",
    name: "Walk the Inspection — Inspection Simulator",
    path: "/inspection",
    surface: "web",
    blurb:
      "Walk the Inspection is the Inspection Simulator door: walk a building the way an inspector walks it, find what you would write up, cite it correctly, and leave the compliant items alone — restraint is scored too, and the report grades on the spot. Scenario 1 is free to members; each scenario opens on its own page at /inspection/<scenario>.",
    keywords: "walk the inspection inspection simulator scenario write up findings restraint inspection practice",
  },
  {
    id: "flashcards",
    name: "Flashcards",
    path: "/flashcards",
    surface: "web",
    blurb:
      "Flashcards live on the Desk's flashcards page — 15-card starter decks for all six desks, free with a Desk List account — and in the Desk app, whose demo page carries the track decks and the FI-II Exam Bank deck (PLUS-gated).",
    keywords: "flashcards decks cards flip study cards where are flashcards",
  },
  {
    id: "subject-flashcards",
    name: "Subject-deck flashcards — a desk's subject decks",
    path: "/practice/<cert>/subjects/<subject>/flashcards",
    surface: "web",
    blurb:
      "A desk's subject-deck flashcards live at /practice/<desk>/subjects/<subject>/flashcards — bank-seeded review decks by subject area, reached from the desk's study plan and practice doors. They are Exam System content: the desk's own gate decides who opens them.",
    keywords: "subject deck flashcards subject flashcards administration deck review cards by subject",
  },
  {
    id: "app-games",
    name: "Games in the Desk app",
    path: "/app/demo.html",
    surface: "app",
    blurb:
      "The Desk app carries the game set — Lookup Racer and the retention games live on its demo page.",
    keywords: "games lookup racer where are the games play",
    mirrorGap:
      "Mirror gap: the Desk-app door ships as a file in the baked public/app tree, which is absent from this isolated copy. Closes when the baked app tree crosses.",
  },
  {
    id: "calculators",
    name: "Calculators",
    path: "/calculators",
    surface: "web",
    blurb: "The Desk's calculators page — the working calculators for exam math.",
    keywords: "calculators math help compute",
  },

  // ---------- Library & record ----------
  {
    id: "my-library",
    name: "My Library",
    path: "/library",
    surface: "web",
    blurb:
      "My Library is your own shelf, at /library: everything you own — packets, guides, systems — laid out as a library, with the door into each one, and your Crew Collections. The My Library door on My Career (/profile) opens it.",
    keywords: "my library owned packets where are my products my stuff purchases shelf collections",
  },
  {
    id: "library-page",
    name: "Library",
    path: "/library",
    surface: "web",
    blurb:
      "The Library page: the starter-10 set, the exam-day checklist, and your collections live under it. The doors under it: the Starter 10 at /library/starter-10, the exam-day checklist at /library/exam-day-checklist, the Tab & Highlight Setup Guide at /library/tab-highlight, and your collections under /library/collections.",
    keywords: "library starter 10 exam day checklist collections",
  },
  {
    id: "library-posters",
    name: "Big Numbers Posters",
    path: "/library/posters",
    surface: "web",
    blurb:
      "The Big Numbers Posters — the numbers inspectors quote daily and candidates miss on exams, one page each, made to be printed and taped above a desk. Free for members; they hang off the Library page.",
    keywords: "posters big numbers print printable poster wall chart library posters",
  },
  {
    id: "code-watch",
    name: "The Code Watch — Prevention Updates",
    path: "/code-watch",
    surface: "web",
    blurb:
      "The Code Watch: exam rules, code bases, and eligibility requirements, checked against ICC's and NFPA's own published sources (last verified October 21, 2026). Check here before you register for any exam.",
    keywords: "code watch updates prevention updates exam changes icc nfpa changes verified register",
  },
  {
    id: "maps",
    name: "The Published Maps",
    path: "/maps",
    surface: "web",
    blurb:
      "The Published Maps put two Desk maps in print: the reference editions each exam keys to, bank by bank, beside what each Desk bank is built on — and the banks themselves, with their sizes, landed status, and per-item verification tallies, counted from the bank records.",
    keywords: "maps published maps editions banks in print reference editions bank sizes verification tallies",
  },
  {
    id: "corrections",
    name: "Corrections — the challenge log, the register, and the error-report intake",
    path: "/corrections",
    surface: "web",
    blurb:
      "Corrections — the Desk's published record of what was challenged, what was reported, and what changed. Its Public Challenge Log publishes every decided challenge to a Desk question: the question, the outcome, whether it was pulled while it was reviewed, and how many business days the decision took — generated from the Desk's challenge record, so it cannot quietly drift from it. Its Corrections Register publishes every decided content-error report — filed at Report a Content Error (/corrections/report) or by a member's flag on a post-set review screen — with the item, the kind of error reported, how the check came out, and, when the item was fixed, the dated correction; a report opens a check, never a change, and no score is ever adjusted by one. The policy behind it stands at /corrections-policy, and the sourced comparison of exam dumps versus checkable material stands at /dump-vs-desk. The Desk's Content Standards — how its questions and explanations are sourced, written, and checked — are product-internal only: the page that carried them is withdrawn, this map holds its place, and the standards' text serves inside the Desk only when it is ruled.",
    keywords: "corrections log corrections register report a content error corrections policy challenge a question pulled question wrong answer exam dumps dump vs desk",
  },
  {
    id: "corrections-report",
    name: "Report a Content Error",
    path: "/corrections/report",
    surface: "web",
    blurb:
      "Report a Content Error at /corrections/report — the corrections family's public intake. The form requires the pinpoint: the specific item and the source the reporter believes contradicts it, one of six error categories, and an email for the outcome. A report opens a check against the named source, never a change; every decided report publishes in the Corrections Register at /corrections, and the reporter receives one short close-the-loop note. Members get the same intake in-product as the flag on a post-set review screen — never inside a timed set.",
    keywords: "report a content error wrong question flag a question corrections intake pinpoint source contradicts",
    mirrorGap:
      "Mirror gap: the route is named by the estate's own record and linked from served pages, but no page tree for it exists in this isolated copy. Closes when the canonical tree crosses.",
  },
  {
    id: "desk-check",
    name: "Tool Roll (My Study)",
    path: "/profile#my-study",
    surface: "web",
    blurb:
      "Your Tool Roll — where your runs stand, your weakest domain, and your diagnostics history — is the My Study section of My Career (/profile). Talk to Dispatch reads the same record.",
    keywords: "desk check my study progress readiness score standing results diagnostics weakest",
  },
  {
    id: "profile-inbox",
    name: "Desk Inbox",
    path: "/profile/inbox",
    surface: "web",
    blurb:
      "The Desk Inbox lives in My Career at /profile/inbox: the messages the Desk sends your account, read in the portal rather than your email.",
    keywords: "inbox desk inbox messages notifications mail from the desk my messages",
  },
  {
    id: "miss-journal",
    name: "Miss Journal",
    path: "/profile/miss-journal",
    surface: "web",
    blurb:
      "Your miss journal lives in My Career at /profile/miss-journal: your own private record of practice misses — what you thought, where it went sideways, one fix — with a retry two days later and a weekly pattern view. Its printable session card (and blank cards) stand at /profile/miss-journal/card. It is never reported, never aggregated, and never visible to anyone else; the tutor knows the journal exists as a place, and never what is in it.",
    keywords: "miss journal journal of misses mistakes log error log what i got wrong review my misses pattern",
  },
  {
    id: "source-page",
    name: "Desk source page for a question",
    path: "/source/<questionId>",
    surface: "web",
    blurb:
      "Every question the tutor cites has a Desk source page at /source/<question id> — the citation chips under a Dispatch answer open it. Your access to the item is re-checked on the page.",
    keywords: "source page citation where did that answer come from question source",
  },
  {
    id: "my-record",
    name: "My Record (name & details)",
    path: "/profile#my-record",
    surface: "web",
    blurb:
      "Your display name and account details are edited in the My Record section of My Career (/profile).",
    keywords: "my record profile details display name change my name account details",
  },
  {
    id: "my-dates",
    name: "Dates & my data (exam date, export, delete)",
    path: "/profile#my-dates",
    surface: "web",
    blurb:
      "The Dates & my data section of My Career (/profile) holds your exam date, your data export request, and the account-deletion door. Deleting is total erasure behind one strong confirmation.",
    keywords: "exam date my dates data export delete account close account download my data",
  },
  {
    id: "exam-edition",
    name: "Exam edition declaration",
    path: "/profile",
    surface: "web",
    blurb:
      "Which code edition you're studying for is declared on My Career (/profile) — the Exam-Edition chooser there — and you can also just tell Talk to Dispatch your edition in chat; it records the same declaration.",
    keywords: "exam edition 2021 2024 declare edition which edition code year",
  },
  {
    id: "forgot-password",
    name: "Reset your password",
    path: "/forgot-password",
    surface: "web",
    blurb:
      "Password reset starts at /forgot-password — it emails a reset link to your account address. Sign-in is at /login; a new account starts at /signup.",
    keywords: "password reset forgot password sign in login locked out access account",
  },

  // ---------- Career ----------
  {
    id: "profession",
    name: "The Profession — Getting In, and Staying In",
    path: "/profession",
    surface: "web",
    blurb:
      "The Profession — getting in, and staying in. The Success doors live in My Career, hanging off /profile/success: the Hiring Road, interview practice, Inspector Careers at /profile/success/inspector-career, Resume & the Application Packet at /profile/success/resume, and Watch-Outs at /profile/success/watch-outs. The Wellbeing corner hangs off The Profession, at /profession/wellbeing.",
    keywords: "profession career corner getting in staying in success hub career doors",
  },
  {
    id: "get-hired",
    name: "Get Hired",
    path: "/get-hired",
    surface: "web",
    blurb:
      "The Get Hired door: the Career Passport front — profession, candidacy, and the road into the fire service.",
    keywords: "get hired career passport candidacy profession job",
  },
  {
    id: "hiring-road",
    name: "The Hiring Road",
    path: "/profile/success/hiring-road",
    surface: "web",
    blurb:
      "The Hiring Road walks the hiring process stage by stage — written testing, physical, oral board, background, conditional offer, and the long middle each have their own door off it. The stage rooms: /profile/success/hiring-road/application, /profile/success/hiring-road/written-testing, /profile/success/hiring-road/physical, /profile/success/hiring-road/background-investigation, /profile/success/hiring-road/oral-board, /profile/success/hiring-road/conditional-offer, and /profile/success/hiring-road/long-middle.",
    keywords: "hiring road stages process application road oral board background",
    mirrorGap:
      "Mirror gap: the canonical /profile/success/** tree is absent from this isolated copy; the old /profession/success/** tree stands but permanent-redirects to this canonical. Closes when the canonical tree crosses.",
  },
  {
    id: "resume-builder",
    name: "Resume Builder",
    path: "/profile/resume",
    surface: "web",
    blurb:
      "The Resume Builder lives in My Career (/profile/resume): build your resume in the portal and export the finished file — the one export the Desk allows. The export step itself lives at /profile/resume/export.",
    keywords: "resume builder cv export resume where is the resume",
  },
  {
    id: "background-packet",
    name: "Background Packet Builder",
    path: "/profile/background-packet",
    surface: "web",
    blurb:
      "The Background Packet Builder is in My Career (/profile/background-packet); a read-only sample sits at /profile/background-packet/sample so you can see the shape before you build.",
    keywords: "background packet builder packet sample",
  },
  {
    id: "practice-application",
    name: "Practice Application",
    path: "/profile/practice-application",
    surface: "web",
    blurb:
      "The practice application — the ENTRY LEVEL APPLICATION run — lives in My Career (/profile/practice-application): a full application run, graded stage by stage.",
    keywords: "practice application entry level application apply run",
  },
  {
    id: "profile-get-hired",
    name: "Get Hired — your practice runs (in My Career)",
    path: "/profile/get-hired",
    surface: "web",
    blurb:
      "Your Get Hired practice runs live in My Career at /profile/get-hired: open a run there and its own doors — its path, its interview room, and its offer room — hang under /profile/get-hired/<run>. The program's public front door is Get Hired at /get-hired.",
    keywords: "get hired my runs practice runs my career run status interview room offer",
  },
  {
    id: "interviews",
    name: "Interview practice (Oral Board)",
    path: "/profile/success/interviews",
    surface: "web",
    blurb:
      "Oral-board interview practice — the prompt set and rubric — lives on the Interviews page under Profession → Success.",
    keywords: "interview oral board practice prompts",
    mirrorGap:
      "Mirror gap: the canonical /profile/success/** tree is absent from this isolated copy; the old /profession/success/** tree stands but permanent-redirects to this canonical. Closes when the canonical tree crosses.",
  },
  {
    id: "cadet",
    name: "Fire/EMS Cadets",
    path: "/cadet",
    surface: "web",
    blurb:
      "The Fire/EMS Cadets tab: the Fire/EMS Cadets Academy and the EMT Class doors for students coming up through the academy path. The Academy door itself is at /cadet/academy and the EMT Class door at /cadet/emt-class.",
    keywords: "cadet academy emt class probie student",
  },

  // ---------- Catalog & corners ----------
  {
    id: "products",
    name: "Products & pricing",
    path: "/products",
    surface: "web",
    blurb:
      "The full catalog — packets, guides, systems, bundles, PLUS — with prices and what each one holds, is on the Products page. Every product page gives a real taste before any price: free samples and the 15-question taste come first. The prices also stand on the public pricing page at /pricing.",
    keywords: "products pricing prices catalog buy shop cost plans plus bundles packets",
  },
  {
    id: "store",
    name: "The Digital Store",
    path: "/store",
    surface: "web",
    blurb:
      "The Digital Store is the Desk's shop for digital products, behind the Products page's Digital Products door: twelve doors — FF1, FF2, EMT, HazMat Awareness, OPS, Technician, Fire Inspector 1, Fire Inspector 2, CFI, All Access, Bundles, Department. Each door opens its group page at /store/<group>, where that group's products stand laid out with their purchase doors; a group with nothing sold yet keeps its door with its honest state printed on it. Prices stand on Pricing and on each desk's face, not here.",
    keywords: "digital store store shop buy digital products groups storefront shelf doors",
    mirrorGap:
      "Mirror gap: the route is named by the estate's own record and linked from served pages, but no page tree for it exists in this isolated copy. Closes when the canonical tree crosses.",
  },
  {
    id: "station-store",
    name: "Station Store",
    path: "/station-store",
    surface: "web",
    blurb:
      "The Station Store is the Desk's merchandise store, behind the Products page's Merchandise door: shirts, hoodies, and gear carry the Desk's designs here, and a raised MEMBERSHIP tab (Join The Team) doors into the membership area at /membership. The digital products live in the other store — the Digital Store at /store.",
    keywords: "station store merchandise merch shirts hoodies gear apparel clothing shop buy designs",
    mirrorGap:
      "Mirror gap: the route is named by the estate's own record and linked from served pages, but no page tree for it exists in this isolated copy. Closes when the canonical tree crosses.",
  },
  {
    id: "gift",
    name: "Give a Gift",
    path: "/gift",
    surface: "web",
    blurb:
      "The gift door: give a Prevention Desk packet or bundle to another firefighter — full price, named for one person, delivered into their own account, where it is born in their name and never transferable after. Department seat products and the Run Pack are not giftable and do not appear in the picker.",
    keywords: "gift give a gift buy for someone else present gift a packet gift a bundle",
  },
  {
    id: "reviews",
    name: "Reviews — the First Seven publish here",
    path: "/reviews",
    surface: "web",
    blurb:
      "The Desk's own review surface, where the First Seven reviewers publish: every review publishes whole and unedited, the Desk never sees one before it posts, and each carries its comp disclosure in its furniture. No aggregate rating is shown — three verdicts are three verdicts.",
    keywords: "reviews first seven testimonials ratings what reviewers say honest reviews",
  },
  {
    id: "edition-checker",
    name: "Is This Edition Current? — the Edition Checker",
    path: "/edition-checker",
    surface: "web",
    blurb:
      "The Edition Checker answers one question: pick your exam and see the edition it actually tests on — both editions, where the exam body runs two code years — verified from the exam body's own surface, with the source printed for every fact, including which named products are keyed a cycle behind.",
    keywords: "edition checker is this edition current which edition code year outdated book exam tests on",
  },
  {
    id: "test-your-knowledge",
    name: "Test Your Knowledge",
    path: "/test-your-knowledge",
    surface: "web",
    blurb:
      "Test Your Knowledge is the Desk's free-tools face, behind the front page's Test Your Knowledge door: the Edition Checker stands here as a tool card (its own page is /edition-checker), and the pre-test stands below it in its still-completing state — a short check for each certification that will show your strengths and your weak sections before you study. A pre-test spot also stands behind each certification door, alongside that desk's material.",
    keywords: "test your knowledge tools free tools pre-test pretest edition checker where do i stand check my knowledge",
    mirrorGap:
      "Mirror gap: the route is named by the estate's own record and linked from served pages, but no page tree for it exists in this isolated copy. Closes when the canonical tree crosses.",
  },
  {
    id: "exam-room-kits",
    name: "Jump Bags",
    path: "/kit/fi2",
    surface: "web",
    blurb:
      "The Jump Bags have their own pages — /kit/fi2 for Fire Inspector II and /kit/ff1 for Firefighter I.",
    keywords: "exam room kit kit page",
  },
  {
    id: "wellbeing",
    name: "Wellbeing — the Quiet Corner",
    path: "/profession/wellbeing",
    surface: "web",
    blurb:
      "The Wellbeing corner: help-now resources at /profession/wellbeing/help-now and the resources page at /profession/wellbeing/resources. Crisis lines are on the help-now page. Also in the corner: Today's Briefing at /profession/wellbeing/todays-briefing, Support Systems (peer support, CISM, EAP, chaplains) at /profession/wellbeing/support-systems, The Job and Your Mind at /profession/wellbeing/job-and-mind, When a Brother or Sister Is Struggling at /profession/wellbeing/helping-a-brother, For Families at /profession/wellbeing/families, Family Rhythms at /profession/wellbeing/family-rhythms, Your Support Plan (a private on-device worksheet) at /profession/wellbeing/support-plan, Stress Reflection (a private on-device reflection with no score) at /profession/wellbeing/stress-reflection, the Shift Recovery Planner (a private on-device routine builder) at /profession/wellbeing/shift-recovery, the Sleep Routine Builder (a private on-device sleep checklist) at /profession/wellbeing/sleep-routine, Guided Breathing (a paced-breathing exercise that stores nothing) at /profession/wellbeing/guided-breathing, Grounding (a 5-4-3-2-1 senses exercise that stores nothing) at /profession/wellbeing/grounding, and Leadership & Crew Wellness at /profession/wellbeing/leadership.",
    keywords: "wellbeing mental health briefing help now crisis resources quiet corner todays briefing support systems peer support eap chaplains job and mind brother sister families family rhythms support plan worksheet stress reflection shift recovery planner sleep routine builder guided breathing grounding leadership officers crew wellness",
  },
  {
    id: "prevention-community-education",
    name: "Prevention & Community Education",
    path: "/fire-education",
    surface: "web",
    blurb:
      "Prevention & Community Education at /fire-education — the Desk's public education door. Behind it: Kids Corner at /kids-corner (its one home), the Fire Prevention Week documents and the Educator Toolkit at /kids-corner/educators, the print-and-go hand-outs in the Parent & Teacher Library at /kids-corner/library, and the door's own Educational Articles and Tips & Tricks shelves. Free, nothing collected.",
    keywords: "prevention community education fire education kids corner fire prevention week handouts hand-outs articles tips families classroom public education",
    mirrorGap:
      "Mirror gap: the route is named by the estate's own record and linked from served pages, but no page tree for it exists in this isolated copy. Closes when the canonical tree crosses.",
  },
  {
    id: "kids-corner",
    name: "Kids Corner",
    path: "/kids-corner",
    surface: "web",
    blurb:
      "Kids Corner's one home is behind the Prevention & Community Education door at /fire-education; the Corner itself stands at /kids-corner — an honestly-labeled room for the youngest visitors. Its doors: the lessons at /kids-corner/lessons and the stories at /kids-corner/stories; five games — Drive the Fire Truck at /kids-corner/games/drive-the-fire-truck, the Escape Plan Challenge at /kids-corner/games/escape-plan-challenge, Firefighter Gear Match at /kids-corner/games/firefighter-gear-match, Junior Fire Inspector at /kids-corner/games/junior-fire-inspector, and Spot the Fire Hazard at /kids-corner/games/spot-the-fire-hazard; coloring at /kids-corner/coloring; the kids' library at /kids-corner/library, with its bingo at /kids-corner/library/bingo, home-safety checklist at /kids-corner/library/home-safety-checklist, meeting-place worksheet at /kids-corner/library/meeting-place-worksheet, vocabulary at /kids-corner/library/vocabulary, and word search at /kids-corner/library/word-search; Meet the Crew at /kids-corner/meet-the-crew; the station tour at /kids-corner/station-tour; the home escape plan at /kids-corner/escape-plan; the passport at /kids-corner/passport; the certificate at /kids-corner/certificate; and the educators' corner at /kids-corner/educators, with its tour activity sheet at /kids-corner/educators/tour-activity-sheet.",
    keywords: "kids corner children family",
    mirrorGap:
      "Mirror gap: the canonical /kids-corner tree is absent from this isolated copy; the old /start-here/kids-corner tree stands but permanent-redirects to this canonical (verified in this build: 308 -> 404). Closes when the canonical tree crosses.",
  },
  {
    id: "junior-fire-academy",
    name: "Junior Fire Academy — the grown-ups' consent door",
    path: "/junior-fire-academy",
    surface: "web",
    blurb:
      "The Junior Fire Academy's grown-up home: for parents — consent to a Junior Fire Academy profile for your child, your own consent record, and this device's receipt status. The profile lives only on your family's device; nothing about your child is ever sent to the Desk. The confirmation step lands at /junior-fire-academy/confirm.",
    keywords: "junior fire academy parent consent child profile kids academy consent grown-ups",
  },
  {
    id: "legal",
    name: "Legal — Terms, Privacy, Refund",
    path: "/legal",
    surface: "web",
    blurb:
      "Terms, privacy, the disclaimer, and the refund policy live on the Legal page — the refund section states the general rule and the worked cases (the EMT voucher carve-out, crew-pack repricing, PLUS savings, and the owner ladder) with their examples. The same page is also served on its own public routes — /terms, /privacy, and /refund — so each policy opens directly.",
    keywords: "legal terms privacy refund policy disclaimer",
  },
  {
    id: "departments",
    name: "Departments & crews",
    path: "/departments",
    surface: "web",
    blurb:
      "The Departments page covers crew and department seats — how a crew trains together on the Desk. The older officers' door at /officers points to the Training Division tab's Officer Development section now — officer-facing training lives there; this page carries the department and crew side.",
    keywords: "departments crews seats team bureau class",
  },
  {
    id: "managing-officer",
    name: "Managing Officer Pathway — NFA readiness",
    path: "/bureau/training-officer/managing-officer",
    surface: "web",
    blurb:
      "The Managing Officer Pathway stands on the Officer Development shelf of the Training Division tab at /bureau/training-officer/managing-officer: the Desk's readiness surface for the National Fire Academy's Managing Officer Program — the application gate, the prerequisite five tracked at their NFA Online and FEMA EMI homes, the package checklist, and the readiness map. The Desk teaches readiness; it does not apply for anyone. It opens on the tab's own access law.",
    keywords: "managing officer pathway nfa national fire academy officer development readiness application gate prerequisite",
  },
  {
    id: "seat-assignment",
    name: "Seat assignment",
    path: "/seat-assignment",
    surface: "web",
    blurb: "Seat assignment for crew and class seats lives on its own page.",
    keywords: "seat assignment crew seat class seat assign",
  },
  {
    id: "walk-the-path",
    name: "Walk the Path",
    path: "/walk-the-path",
    surface: "web",
    blurb:
      "Walk the Path — the measurement mode of the Lab's Gate Circuit (The Egress Path): trace the route an occupant actually walks on a floor diagram while the measured length accumulates, then commit Compliant or Violation against the travel-distance and common-path limits given in the stem.",
    keywords: "walk the path egress path gate circuit measure travel distance common path lab game",
  },
  {
    id: "one-pager",
    name: "Employer One-Pager",
    path: "/one-pager",
    surface: "web",
    blurb: "The one-pager a candidate can hand an employer, on its own page.",
    keywords: "one pager employer handout",
  },
];

/** MIRROR-GAP UNMAPPED ROUTES (isolated-build register, Increment
 *  03, Dec 19, 2026): routes the derivation check counts as
 *  unmapped problems that are NOT site-map entries and must not
 *  become entries in this isolated copy — each with its reason, so
 *  the residual census is explicit in the data:
 *
 *  - The old trees /start-here/kids-corner/** (22 routes) and
 *    /profession/success/** (7 routes): the pages stand at pre-move
 *    locations and permanent-redirect to the absent canonical trees
 *    (/kids-corner, /profile/success/**). Listing them would point
 *    site-help at redirecting paths that end in 404 here. They map
 *    themselves when the canonical trees cross; the forward entries
 *    (kids-corner, hiring-road, interviews) already name the
 *    canonicals and carry mirrorGap annotations.
 *  - The launch-hidden Lab routes /lab/erg-walk,
 *    /lab/incident-commander, /lab/pump-panel, /lab/rookie-hose,
 *    /lab/rookie-scba, /lab/technician-walk (6 routes): held in
 *    LAUNCH_HIDDEN_LAB (lib/launch-state.ts) awaiting the review
 *    chain's unhide act; not map-listed while hidden. Listing waits
 *    on the unhide, in the same change, per the map's own rule.
 *
 *  RE-AUDIT (Increment 08, Dec 19, 2026): every residual above was
 *  re-audited against the current build and STANDS, on evidence
 *  re-verified this increment — this tree's own next.config.ts
 *  carries the permanent (308) redirects /start-here/kids-corner
 *  (+ :path*) → /kids-corner and /profession/success (+ :path*)
 *  → /profile/success, and neither canonical tree stands in the
 *  mirror, so those 29 routes serve a redirect into a 404 here,
 *  not a surface site-help may name; the six Lab ids stand in
 *  LAUNCH_HIDDEN_LAB as written. The 13 forward entries carrying
 *  mirrorGap annotations likewise still name canonicals absent
 *  from the mirror (the derivation check re-run this increment
 *  fails the same 48: 13 forward + 35 unmapped). One route the
 *  map already accounted for became real this increment:
 *  /profile/miss-journal/card — named literally in the
 *  miss-journal entry's blurb throughout (R4) — was BUILT
 *  (Increment 08), so the blurb's claim is now true of this tree;
 *  no entry change was needed and none was made.
 */
export const MIRROR_GAP_UNMAPPED: readonly string[] = [
  "/start-here/kids-corner/** (22 routes) — old tree redirects to the absent /kids-corner canonical",
  "/profession/success/** (7 routes) — old tree redirects to the absent /profile/success/** canonical",
  "/lab/erg-walk — launch-hidden (LAUNCH_HIDDEN_LAB), awaiting the review chain's unhide",
  "/lab/incident-commander — launch-hidden (LAUNCH_HIDDEN_LAB), awaiting the review chain's unhide",
  "/lab/pump-panel — launch-hidden (LAUNCH_HIDDEN_LAB), awaiting the review chain's unhide",
  "/lab/rookie-hose — launch-hidden (LAUNCH_HIDDEN_LAB), awaiting the review chain's unhide",
  "/lab/rookie-scba — launch-hidden (LAUNCH_HIDDEN_LAB), awaiting the review chain's unhide",
  "/lab/technician-walk — launch-hidden (LAUNCH_HIDDEN_LAB), awaiting the review chain's unhide",
];

/** The map as retrieval candidates (CorpusChunk-shaped, but NEVER mixed
 *  into the study corpus — site-help retrieves over this set alone). */
export function siteMapText(entry: SiteMapEntry): string {
  return `${entry.name}\n${entry.blurb}\n${entry.keywords}\n${entry.path}`;
}
