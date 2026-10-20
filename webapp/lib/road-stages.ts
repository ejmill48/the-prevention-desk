/**
 * The stage rooms (Career Path Deep Build, 2026-10-19).
 *
 * Every Hiring Road stage card is a DOOR into one of these rooms. The
 * content rule is Eric's accuracy discipline applied to the record:
 * each room expands ONLY the already-verified material on file — the
 * live stage copy (files/site/hiring-road.html + the webapp hiring
 * road), the Career & Wellbeing content design (2026-10-17, blocks
 * S2/S3/S4/S5/S7), and the section's live pages. No new claims about
 * real hiring processes are invented here: the common pattern is
 * stated as a pattern, variation is stated as variation, and anything
 * the record doesn't carry is simply not claimed.
 *
 * X1 (one home per topic): the Oral board room covers the stage in the
 * process and doors into the Interviews page, which is the prep home
 * (structure, question families, practice set, self-scoring rubric).
 * The Background and Physical rooms are the first deep pages for their
 * stages and carry the S5/S7 stage material.
 */

export interface RoadStageDoor {
  href: string;
  label: string;
}

export interface RoadStage {
  slug: string;
  name: string;
  /** The stage-card line — what this stage is for, in one breath. */
  kicker: string;
  intro: string[];
  happens: { title: string; body: string }[];
  loseGround: string[];
  prepare: string[];
  doors: RoadStageDoor[];
}

export const ROAD_STAGES: RoadStage[] = [
  {
    slug: "application",
    name: "Application",
    kicker: "A completeness and honesty test before it is anything else.",
    intro: [
      "More candidacies end on sloppy or inconsistent applications than on any exam. Before any test is scored, someone — often a screening process, sometimes software first — checks whether the application is complete, consistent, and believable. That check is this stage's whole job.",
      "Treat the application as an evidence document, because that is how it will be read: everything on it will be compared later against your background packet, your resume, and what you say out loud at the board.",
    ],
    happens: [
      {
        title: "The announcement is the spec",
        body: "The job announcement lists what a complete application includes for that department — documents, certifications, deadlines. Requirements vary by department and posting; the posting in front of you is the one that counts, and missing a listed item is the most preventable way to be screened out.",
      },
      {
        title: "Two packets, two jobs",
        body: "The application itself is a screening document: complete, consistent, every box answered. Later, if you advance, comes the background packet — a much deeper personal-history document. Candidates confuse the two and either under-fill the first or panic at the second. They are different instruments at different stages.",
      },
      {
        title: "Consistency is the test",
        body: "Dates, titles, and certifications have to agree across every document you submit — application, resume, background packet. A single mismatch doesn't read as a typo; it reads as a question the investigator will ask.",
      },
    ],
    loseGround: [
      "Blank boxes and missing attachments — the screening stops there.",
      "Dates that disagree between the application and the resume.",
      "Listing a certification you don't currently hold (see the Resume room's rubric: nothing expired presented as current).",
      "Submitting in the last hour of the wave and discovering a document you don't have.",
    ],
    prepare: [
      "Build your packet before the wave opens: certification copies, transcripts, driving record, and a work history with dates, supervisors, and phone numbers.",
      "Make one facts sheet — every date, title, and credential exactly as it should appear — and copy from it onto every document.",
      "Keep the Resume Builder's outline as that facts sheet: the same facts, in the same order, everywhere.",
    ],
    doors: [
      { href: "/profile/practice-application", label: "📝 Practice application — get judged & corrected →" },
      { href: "/profession/success/resume", label: "📄 Resume & the Application Packet →" },
      { href: "/profession/success/watch-outs", label: "⚠️ Watch-Outs →" },
    ],
  },
  {
    slug: "written-testing",
    name: "Written testing",
    kicker: "It builds the list; it does not pick the firefighter.",
    intro: [
      "The written stage ranks you. Candidates who pass are placed on an eligibility list, and the department works down the list as openings occur. A strong score buys you position — not the job. The stages after this one decide who gets hired.",
      "The content surprises people: the written stage tests aptitude for learning the job — reading, basic math, mechanical and spatial reasoning, and judgment — not firefighting knowledge. Nobody expects a candidate off the street to know the fire code; they expect you to be teachable, careful, and honest.",
    ],
    happens: [
      {
        title: "Lists and waves",
        body: "Most career departments hire from an eligibility list built in an application wave: a window opens, applications are taken, testing runs, a list is certified — then the window closes, sometimes for a year or more. Missing a wave is the most common way candidates lose a year.",
      },
      {
        title: "How testing is delivered varies",
        body: "Some departments write their own exam or use a civil-service exam; many hire through testing services — the National Testing Network's FireTEAM exam is a common one — where you test once and your score goes to the departments you select. The posting tells you which pattern applies.",
      },
      {
        title: "What the score does",
        body: "Your score sets your rank on the list. Departments then move down the list through the remaining stages, so a high rank means the later stages see you sooner and more often — it never skips them.",
      },
    ],
    loseGround: [
      "Preparing firefighting content for a test that measures aptitude.",
      "Missing the application wave entirely — the list forms without you.",
      "Treating a top score as a job offer and coasting through the stages that actually select.",
    ],
    prepare: [
      "Prepare like it's a test — because it is one: timed practice on reading, basic math, and reasoning, the same skills the exam measures.",
      "Watch department postings and jobs boards so a wave never opens and closes without you.",
      "Where a testing service is used, test once and send your score to every department you're serious about.",
    ],
    doors: [
      { href: "/profession/success/hiring-road/physical", label: "Next stage: Physical (CPAT/PAT) →" },
      { href: "/profession/success/hiring-road", label: "🛣️ Back to The Road In →" },
    ],
  },
  {
    slug: "physical",
    name: "Physical (CPAT/PAT)",
    kicker: "Pass/fail, trainable, and announced well ahead — train for the actual events.",
    intro: [
      "The physical stage proves you can do the physical work of the job under a standard course. It is pass/fail: there is no style score and no partial credit for almost. It is also the most trainable stage on the road — it rewards specific preparation more honestly than any other gate.",
      "The details vary: many departments use the CPAT; others run their own physical ability test (PAT). Either way, the events simulate the work — and the announcement tells you which test, and usually where to learn its events.",
    ],
    happens: [
      {
        title: "What the CPAT is",
        body: "The Candidate Physical Ability Test is a standardized, timed, pass/fail course of fireground-task simulations, run under a published preparation and orientation program — candidates get the chance to learn the course and practice before the scored attempt. It is the same course everywhere it is used, which is the point: one standard, no surprises about what the events are.",
      },
      {
        title: "CPAT, PAT, and academy fitness are three different things",
        body: "A department PAT is its own course with its own events — read its announcement, not CPAT material. And passing either test is not the end of physical evaluation: the academy's daily PT and skills work continues the proof for months. Candidates who train only to pass the test meet the academy unprepared.",
      },
      {
        title: "When it sits in the process varies",
        body: "Some processes test physical ability early, some after the written stage, some near the offer. The posting's sequence is the one to plan against.",
      },
    ],
    loseGround: [
      "Training generic fitness instead of the actual events of the actual test.",
      "Assuming “I'm in shape” covers a timed course of job tasks in gear.",
      "Waiting for the announcement to start — the preparation window is measured in months, and it opens before the wave does.",
    ],
    prepare: [
      "Learn the published events of your test and train those movements: the course is known, so train the course.",
      "Build progressively over months, not weeks — strength and work capacity for repeated efforts, practised at the test's pace.",
      "Keep training after you pass: the academy is the next physical gate, and it is longer.",
    ],
    doors: [
      { href: "/cadet/academy", label: "🎓 Going to the Academy? →" },
      { href: "/profession/success/hiring-road/background-investigation", label: "Next stage: Background investigation →" },
    ],
  },
  {
    slug: "background-investigation",
    name: "Background investigation",
    kicker: "The standard is not perfection; it is honesty and a pattern of responsibility.",
    intro: [
      "An investigator verifies your life: employment, education, driving, finances, references, and your own disclosure packet — checked against what you wrote. Candidates imagine this stage hunts for a spotless past. It doesn't. It hunts for the difference between the life you disclosed and the life they find.",
      "The operating rule of the whole stage: disclosure beats discovery. A fact you surface, with context, is a conversation. The same fact found first by an investigator is a credibility problem — and credibility problems end candidacies that the underlying facts never would have.",
    ],
    happens: [
      {
        title: "What gets checked",
        body: "Employment and education verified against records; driving history; criminal history; finances and credit, read for pattern and responsibility rather than wealth; references and associates interviewed; and your own packet compared line by line against all of it. The exact scope varies by department and jurisdiction.",
      },
      {
        title: "The personal-history packet",
        body: "Before the interviews start, you complete a deep disclosure packet — addresses, jobs, supervisors, references, history — typically with documents to attach. It is long because it is the map the investigator verifies. Assemble your history before you're asked: dates, addresses, supervisors, phone numbers.",
      },
      {
        title: "Screening instruments, where used",
        body: "Some processes include a polygraph or voice-stress examination, and a psychological screening usually near the conditional offer. Where they're used, they're one input among many — the packet and the interviews carry the story. (Nothing here is legal advice; questions about a specific record belong to a lawyer in your jurisdiction.)",
      },
    ],
    loseGround: [
      "Omitting something the investigator then finds — the omission, not the fact.",
      "Dates and facts that contradict the application and resume you already submitted.",
      "A messy waiting period: the investigator reads the time between stages too.",
    ],
    prepare: [
      "Build your history file now — every job, address, and credential with dates — so the packet is transcription, not archaeology.",
      "Decide your disclosures early, with context: what happened, what's different now, who can confirm it.",
      "Keep your record clean and your certifications current through the whole process — this stage covers the waiting time as well.",
    ],
    doors: [
      { href: "/profile/practice-application", label: "📝 Practice application — the disclosure questions, judged →" },
      { href: "/profession/success/resume", label: "📄 Resume & the Application Packet →" },
      { href: "/profession/success/hiring-road/oral-board", label: "Next stage: Oral board →" },
      { href: "/profile/background-packet", label: "🗂️ Background Packet Builder ($39) — organize the real packet in your private record →" },
    ],
  },
  {
    slug: "oral-board",
    name: "Oral board",
    kicker: "The stage where the department meets the person.",
    intro: [
      "Everything before this stage was paper and scores. The oral board is a panel interview — usually several raters scoring against set criteria — and it is where a department decides whether the candidate on the list is someone they want beside them at 3 a.m.",
      "This room covers the board's place in the process. The preparation itself — what panels score, an answer structure that works, the question families, a full practice set with a self-scoring rubric — lives on the Interviews page, which is this stage's prep home.",
    ],
    happens: [
      {
        title: "What the panel is doing",
        body: "Raters typically score communication, judgment, motivation and fit, ethics, and composure — each against the department's criteria, usually from the same set of questions asked of every candidate. Your answers are compared against the criteria and against everyone else the panel hears.",
      },
      {
        title: "Where it moves you",
        body: "Board scores commonly re-rank candidates or form the ranking the chief interviews from — the exact mechanics vary by department. A strong written rank gets you heard early; the board decides how far you go from there.",
      },
      {
        title: "After the board",
        body: "Results feed the list order, and the process continues: background investigation (before or after the board, depending on the department), then conditional offers as openings occur. Silence after a board usually means the list is moving at its own pace — the long middle is part of the process, not a verdict.",
      },
    ],
    loseGround: [
      "Generic answers — “I like helping people” scores at the floor everywhere.",
      "Rambling past the question, or one-word answers that give raters nothing to score.",
      "Knowing nothing specific about the department you're asking to join.",
    ],
    prepare: [
      "Work the Interviews page: the answer structure, the question families, and the timed practice set with its self-scoring rubric.",
      "Practice out loud, to the clock — two minutes is longer than it feels.",
      "Research this department specifically: its stations, its call mix, its community.",
    ],
    doors: [
      { href: "/profession/success/interviews", label: "🎤 Interviews — the Oral Board (prep home) →" },
      { href: "/profession/success/hiring-road/conditional-offer", label: "Next stage: Conditional offer → academy → probation →" },
    ],
  },
  {
    slug: "conditional-offer",
    name: "Conditional offer → academy → probation",
    kicker: "The road does not end at the offer; it changes.",
    intro: [
      "An offer in this service is usually conditional: the job is yours if the final checks clear. Then the academy proves your certifications and fitness daily, and then probation — typically about a year of being evaluated on every shift. Candidates who treat the offer as the finish line meet three more gates unprepared.",
    ],
    happens: [
      {
        title: "The conditions",
        body: "Offers are commonly conditional on a medical examination and, where used, psychological screening, alongside final background clearance. These are pass/fail checks against the role's requirements, administered late because they are perishable and specific.",
      },
      {
        title: "The academy",
        body: "Whether it's a department academy or an approved program, the academy is where the paper version of you gets proven in person: academics, skills, and physical training, evaluated continuously. Arriving fit and current is not an advantage — it is the expectation.",
      },
      {
        title: "Probation",
        body: "Typically around a year, probation is an extended working interview: every shift is observed, documented, and evaluated. The habits that carry a probationary firefighter are unglamorous — preparation, reliability, coachability, and steady conduct under correction.",
      },
    ],
    loseGround: [
      "Letting fitness or certifications lapse between the offer and the academy.",
      "Reading “conditional” as “guaranteed” and making life decisions the conditions don't yet support.",
      "Coasting in probation — it is an evaluation with a long memory, not a victory lap.",
    ],
    prepare: [
      "Hold your training and your paperwork current through the entire wait — the offer can arrive at any point on the list's life.",
      "Use the Cadet rooms: the Academy room for what the academy expects, the EMT Class room if your process runs through one.",
      "Arrive at probation ready to be coached in public — it's the skill the year is testing.",
    ],
    doors: [
      { href: "/cadet/academy", label: "🎓 Going to the Academy? →" },
      { href: "/cadet/emt-class", label: "🚑 EMT Class Coming Up? →" },
      { href: "/profession/success/hiring-road/long-middle", label: "Next: The long middle →" },
    ],
  },
  {
    slug: "long-middle",
    name: "The long middle",
    kicker: "Waiting time is usable time — and it is read, too.",
    intro: [
      "Between stages, and sometimes between lists, there are long quiet stretches: weeks of nothing, then a letter. Lists expire — often after a year or two — and a candidacy can end by calendar as easily as by score. The candidates who get hired treat the middle as part of the process, because it is: the background investigation will read this period along with everything else.",
    ],
    happens: [
      {
        title: "How lists live and die",
        body: "A certified list is worked as openings occur; some lists are extended, many simply expire and are rebuilt by a new wave. If your list expires, the next wave is a new application and a new test — which is why serious candidates ride more than one process at a time.",
      },
      {
        title: "What the middle is for",
        body: "Departments expect the wait. What they notice — later, in the background stage — is what the wait contained: certifications kept current, skills built, conduct steady. The middle is evidence you generate slowly.",
      },
      {
        title: "Veterans' preference, briefly",
        body: "Many jurisdictions add preference points or credit for qualifying military service at some stage of the process. The mechanics vary widely by jurisdiction — the posting and the jurisdiction's rules are the source, and a DD-214 belongs in your packet if you have one.",
      },
    ],
    loseGround: [
      "Going dormant: expired certifications and cold skills when the call finally comes.",
      "Riding exactly one list and starting over from zero when it expires.",
      "A careless waiting period that becomes the hardest part of your background packet to explain.",
    ],
    prepare: [
      "Keep every certification current and keep training — the study systems on this site are built for exactly this stretch.",
      "Ride along where departments allow it, and keep learning the departments you're applying to.",
      "Run the practice application again each wave: each real application should be cleaner than the last.",
    ],
    doors: [
      { href: "/profile/practice-application", label: "📝 Practice application — run it again →" },
      { href: "/profession/success", label: "Set Yourself Up for Success — home →" },
    ],
  },
];

export function findRoadStage(slug: string): RoadStage | null {
  return ROAD_STAGES.find((s) => s.slug === slug) ?? null;
}
