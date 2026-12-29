/**
 * Judge + review fixtures (Career Path Deep Build, 2026-10-19).
 *
 * These pin the practice judge's behavior: every fixture is a full
 * practice application with the band the rubric MUST return, including
 * the two boundary fixtures that sit exactly on the waitlist ceiling
 * (score 6 → waitlist, score 7 → missed). The audit runs each fixture
 * repeatedly — same answers + same date → same band, every time.
 * All people named here are synthetic practice candidates.
 */
import type { PracticeAnswers, PracticeBand } from "./career";
import { EMPTY_PRACTICE } from "./career";

/** Fixture "today" — every date expectation below is computed from it. */
export const FIXTURE_TODAY = new Date(Date.UTC(2026, 9, 19)); // Oct 19, 2026

export function cleanApplication(): PracticeAnswers {
  return {
    ...EMPTY_PRACTICE,
    legalName: "Alex Rivera",
    email: "alex.rivera@example.com",
    phone: "(206) 555-0142",
    city: "Marysville",
    state: "WA",
    dob: "1998-04-02",
    licenseState: "WA",
    licenseClass: "D",
    authorizedToWork: true,
    over18: true,
    hasLicense: true,
    educationLevel: "Associate degree",
    school: "Everett Community College",
    gradYear: "2020",
    noCerts: false,
    certs: [
      { name: "EMT", issuer: "National Registry of EMTs", expiry: "2028-03" },
      { name: "Firefighter I", issuer: "WA State Fire Marshal / IFSAC", expiry: "2030-05" },
    ],
    jobs: [
      { employer: "Snohomish County Fire District 7", title: "Firefighter/EMT (part-time)", start: "2023-06", end: "", current: true, reason: "" },
      { employer: "Cascade Ambulance", title: "EMT", start: "2021-03", end: "2023-05", current: false, reason: "Moved to fire service role" },
    ],
    gapExplanation: "",
    terminated: false,
    terminatedExplanation: "",
    violations: "None.",
    references: [
      { name: "Sam Ortiz", relationship: "Shift captain", contact: "sam.ortiz@example.com" },
      { name: "Jamie Lee", relationship: "FTO", contact: "(425) 555-0117" },
      { name: "Pat Nguyen", relationship: "Academy instructor", contact: "pat.nguyen@example.com" },
    ],
    attested: true,
    signatureName: "Alex Rivera",
    signedDate: "2026-10-19",
  };
}

export interface JudgeFixture {
  name: string;
  expectBand: PracticeBand;
  /** Rule fields expected to appear among blockers/corrections. */
  expectFields?: string[];
  make: () => PracticeAnswers;
}

const mut = (fn: (a: PracticeAnswers) => void) => () => {
  const a = cleanApplication();
  fn(a);
  return a;
};

export const JUDGE_FIXTURES: JudgeFixture[] = [
  { name: "clean-complete", expectBand: "interview", make: cleanApplication },
  {
    name: "waitlist-minor-defects",
    expectBand: "waitlist",
    expectFields: ["references", "driving", "certifications"],
    make: mut((a) => {
      a.references = a.references.slice(0, 1); // minor: fewer than three
      a.violations = ""; // minor: blank driving field
      a.certs[0].issuer = ""; // minor: missing issuer
    }),
  },
  {
    name: "waitlist-boundary-score-6",
    expectBand: "waitlist",
    expectFields: ["certifications", "employment", "disclosure"],
    make: mut((a) => {
      a.certs[0].expiry = "2024-03"; // major: expired presented as current (2)
      a.jobs[1].end = "2022-01"; // creates a >6mo gap before the 2023-06 start…
      a.jobs[0].start = "2023-06"; // …gap unexplained (2)
      a.terminated = null; // major: disclosure unanswered (2) → total 6
    }),
  },
  {
    name: "missed-boundary-score-7",
    expectBand: "missed",
    expectFields: ["certifications", "employment", "disclosure", "driving"],
    make: mut((a) => {
      a.certs[0].expiry = "2024-03"; // major (2)
      a.jobs[1].end = "2022-01"; // gap unexplained (2)
      a.terminated = null; // major (2)
      a.violations = ""; // minor (1) → total 7, over the ceiling
    }),
  },
  {
    name: "missed-no-attestation",
    expectBand: "missed",
    expectFields: ["attestation"],
    make: mut((a) => { a.attested = false; }),
  },
  {
    name: "missed-signature-mismatch",
    expectBand: "missed",
    expectFields: ["signature"],
    make: mut((a) => { a.signatureName = "A. Rivera"; }),
  },
  {
    name: "missed-termination-contradiction",
    expectBand: "missed",
    expectFields: ["disclosure"],
    make: mut((a) => {
      a.jobs[1].reason = "Terminated for attendance";
      a.terminated = false;
    }),
  },
  {
    name: "missed-underage-contradiction",
    expectBand: "missed",
    expectFields: ["eligibility"],
    make: mut((a) => { a.dob = "2010-05-01"; a.over18 = true; }),
  },
  {
    name: "missed-not-authorized",
    expectBand: "missed",
    expectFields: ["eligibility"],
    make: mut((a) => { a.authorizedToWork = false; }),
  },
  {
    name: "missed-over18-answered-no",
    expectBand: "missed",
    expectFields: ["eligibility"],
    // Recheck cure (Oct 19): an adult who answers No to the 18+
    // question was previously unjudged — the verdict never moved.
    // As answered, the candidacy ends at the checkbox.
    make: mut((a) => { a.over18 = false; }),
  },
  {
    name: "waitlist-nocerts-contradiction",
    expectBand: "waitlist",
    expectFields: ["certifications"],
    // Recheck cure (Oct 19): "no certifications yet" checked WHILE
    // certifications are listed was previously unflagged (only the
    // reverse direction was judged).
    make: mut((a) => { a.noCerts = true; }),
  },
  {
    name: "missed-future-signed-date",
    expectBand: "missed",
    expectFields: ["signedDate"],
    make: mut((a) => { a.signedDate = "2027-01-15"; }),
  },
  {
    name: "missed-blank-identity",
    expectBand: "missed",
    expectFields: ["identity"],
    make: mut((a) => { a.email = ""; }),
  },
  {
    name: "interview-disclosed-termination-explained",
    expectBand: "interview",
    expectFields: [],
    make: mut((a) => {
      // Honest disclosure WITH an explanation must not cost the band:
      // disclosure beats discovery is the taught standard.
      a.terminated = true;
      a.terminatedExplanation = "Let go from a warehouse job in 2019 over schedule conflicts during academy. No issues since; references can confirm.";
      a.jobs[1].reason = "Seasonal position ended";
    }),
  },
  {
    name: "waitlist-trailing-gap-unexplained",
    expectBand: "waitlist",
    expectFields: ["employment"],
    make: mut((a) => {
      // Most recent role ended long before signing, nothing since,
      // no explanation: the period is unaccounted for (major, 2).
      a.jobs[0].current = false;
      a.jobs[0].end = "2024-01";
      a.jobs[0].reason = "Left to prepare for the academy";
    }),
  },
  {
    name: "waitlist-missing-end-date",
    expectBand: "waitlist",
    expectFields: ["employment"],
    make: mut((a) => {
      // A role neither current nor ended (minor) — and with no current
      // role, the trailing period is also unaccounted (major).
      a.jobs[0].current = false;
      a.jobs[0].end = "";
      a.jobs[0].reason = "Still in the role part-time";
    }),
  },
  {
    name: "interview-no-certs-yet-honest",
    expectBand: "interview",
    expectFields: [],
    make: mut((a) => {
      // A candidate with no certifications yet, honestly declared, is
      // not a defect — the application is complete as answered.
      a.noCerts = true;
      a.certs = [];
    }),
  },
];

/** Resume texts for the deterministic-check + groundedness fixtures. */
export const GAP_RESUME_TEXT = [
  "Jordan Ellis",
  "Everett, WA · (425) 555-0109 · jordan.ellis@example.com",
  "",
  "CERTIFICATIONS",
  "EMT — National Registry of EMTs, No. E1111111, expires 03/2024",
  "CPR — American Heart Association",
  "",
  "EXPERIENCE",
  "Firefighter (volunteer) — County Fire District 12 — 2022-01 – present",
  "• Responded to calls and helped the crew with tasks",
  "• Did station duties and checks",
  "",
  "SKILLS & APPARATUS",
  "Engines, ladders. Photo available on request.",
].join("\n");

/** A certification claimed as a bare year range — the recheck's
 *  probe: "Certified EMT 2019-2024" must read as expired (the range's
 *  end year is the expiry the line claims). */
export const YEAR_RANGE_RESUME_TEXT = [
  "Sam Whitaker",
  "Tacoma, WA · (253) 555-0173 · sam.whitaker@example.com",
  "",
  "CERTIFICATIONS",
  "Certified EMT 2019-2024",
  "Firefighter I — WA State Fire Marshal / IFSAC, No. FF-900, expires 05/2030",
  "",
  "EXPERIENCE",
  "Firefighter/EMT — Pierce County Fire District 5 — 2024-02 – present",
  "• Aid car rotations; about 700 calls a year",
  "",
  "EDUCATION",
  "AAS, Fire Science — Tacoma Community College — 2023",
].join("\n");

export const CLEAN_RESUME_TEXT = [
  "Alex Rivera",
  "Marysville, WA · (206) 555-0142 · alex.rivera@example.com",
  "",
  "CERTIFICATIONS",
  "EMT — National Registry of EMTs, No. E2222222, expires 03/2028",
  "Firefighter I — WA State Fire Marshal / IFSAC, No. FF-100200, expires 05/2030",
  "",
  "EXPERIENCE",
  "Firefighter/EMT — Snohomish County Fire District 7 — 2023-06 – present",
  "• Engine and aid car rotations; about 900 calls a year including structure, EMS, and MVA response",
  "• Taught 2 CPR classes for community members",
  "",
  "EDUCATION",
  "AAS, Fire Science — Everett Community College — 2020",
].join("\n");
