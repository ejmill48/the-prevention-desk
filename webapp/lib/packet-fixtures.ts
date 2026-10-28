/**
 * Background Packet Builder — pinned fixtures (build record
 * 2026-10-19, §4).
 *
 * Every fixture doc is a full plain-object literal, hand-traced
 * against checkPacket / crossCheckPacket in ./packet. All names are
 * synthetic examples ("Example" surnames, example.com addresses,
 * 555 numbers) — no real member data. All fixture dates are relative
 * to PACKET_FIXTURE_TODAY, the same fixed today the audit uses.
 *
 * `expectRuleIds` on PACKET_FIXTURES is the exact SORTED multiset of
 * ruleIds checkPacket must emit for that doc. `expectComplete` is
 * PacketReport.completeness.complete (content sections only;
 * documents never counts). CROSS_FIXTURES expectRuleIds are the exact
 * sorted ruleIds crossCheckPacket must emit.
 */

import type { PacketDoc } from "./packet";
import type { PracticeSubmissionRecord, ResumeDoc } from "./career";

/** Oct 19, 2026 (UTC) — the fixed "today" for every fixture below. */
export const PACKET_FIXTURE_TODAY = new Date(Date.UTC(2026, 9, 19));

/** "YYYY-MM" n months from a base date (UTC). For fixture dates that
 * must stay a fixed distance from the pinned today (see the
 * "impossible" fixture) instead of naming a hard-coded month that a
 * future re-pin of PACKET_FIXTURE_TODAY would silently re-trace. */
const monthStr = (base: Date, offset: number): string => {
  const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + offset, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

export interface PacketFixture {
  name: string;
  doc: PacketDoc;
  expectComplete: number;
  expectRuleIds: string[];
}

export interface CrossFixture {
  name: string;
  doc: PacketDoc;
  resume: ResumeDoc | null;
  practice: PracticeSubmissionRecord | null;
  expectRuleIds: string[];
}

export const PACKET_FIXTURES: PacketFixture[] = [
  {
    name: "clean-complete",
    doc: {
      identity: {
        legalName: "Alex Example",
        otherNames: "None",
        email: "alex.example@example.com",
        phone: "555-010-1234",
        city: "Everett",
        state: "WA",
        dob: "1992-04-12",
      },
      residences: [
        {
          address: "120 Example Street",
          city: "Everett",
          state: "WA",
          from: "2019-01",
          to: "2022-06",
          current: false,
          note: "Rental house.",
        },
        {
          address: "45 Sample Avenue",
          city: "Everett",
          state: "WA",
          from: "2022-07",
          to: "",
          current: true,
          note: "",
        },
      ],
      jobs: [
        {
          employer: "Example Fire District",
          title: "Firefighter/EMT",
          supervisor: "Captain Example",
          start: "2019-02",
          end: "2023-05",
          current: false,
          reason: "Moved to a full-time role.",
        },
        {
          employer: "Sample Ambulance Service",
          title: "EMT",
          supervisor: "Sam Example",
          start: "2023-06",
          end: "",
          current: true,
          reason: "",
        },
      ],
      education: [
        {
          school: "Example Community College",
          credential: "AAS, Fire Science",
          startYear: "2017",
          endYear: "2019",
          completed: true,
        },
      ],
      certsNone: false,
      certifications: [
        { name: "EMT", issuer: "National Registry of EMTs", number: "E0000000", expiry: "2028-03" },
      ],
      references: [
        {
          name: "Robin Example",
          relationship: "Former supervisor",
          yearsKnown: "6",
          phone: "555-010-2233",
          email: "robin.example@example.com",
        },
        {
          name: "Jordan Example",
          relationship: "Instructor",
          yearsKnown: "4",
          phone: "555-010-3344",
          email: "jordan.example@example.com",
        },
        {
          name: "Casey Example",
          relationship: "Coworker",
          yearsKnown: "5",
          phone: "555-010-4455",
          email: "casey.example@example.com",
        },
      ],
      disclosures: [
        { area: "driving", state: "none", summary: "", explanation: "" },
        { area: "financial", state: "none", summary: "", explanation: "" },
        { area: "legal", state: "none", summary: "", explanation: "" },
        { area: "substances", state: "none", summary: "", explanation: "" },
        {
          area: "other",
          state: "disclosed",
          summary: "Example summary: a parking citation in 2021.",
          explanation: "Example explanation: the citation was paid in 2021 and nothing has followed it.",
        },
      ],
      otherInfo: "Example: nothing in my history sits outside the sections above except the item disclosed in the disclosures section.",
      nothingFurther: false,
      documents: {
        "photo-id": true,
        "birth-certificate": true,
        "diploma-ged": true,
        transcripts: true,
        "certification-cards": true,
        "driving-record": true,
        "dd-214": true,
        "work-authorization": true,
        "name-change-documents": true,
        "professional-licenses": true,
      },
      updatedAt: "",
    },
    expectComplete: 8,
    expectRuleIds: [],
  },
  {
    name: "empty-packet",
    doc: {
      identity: {
        legalName: "",
        otherNames: "",
        email: "",
        phone: "",
        city: "",
        state: "",
        dob: "",
      },
      residences: [],
      jobs: [],
      education: [],
      certsNone: false,
      certifications: [],
      references: [],
      disclosures: [
        { area: "driving", state: "unanswered", summary: "", explanation: "" },
        { area: "financial", state: "unanswered", summary: "", explanation: "" },
        { area: "legal", state: "unanswered", summary: "", explanation: "" },
        { area: "substances", state: "unanswered", summary: "", explanation: "" },
        { area: "other", state: "unanswered", summary: "", explanation: "" },
      ],
      otherInfo: "",
      nothingFurther: false,
      documents: {},
      updatedAt: "",
    },
    expectComplete: 0,
    expectRuleIds: [
      "C-CERTS-UNDECLARED",
      "C-DISC-UNANSWERED",
      "C-DISC-UNANSWERED",
      "C-DISC-UNANSWERED",
      "C-DISC-UNANSWERED",
      "C-DISC-UNANSWERED",
      "C-EDUCATION-EMPTY",
      "C-IDENTITY",
      "C-JOBS-EMPTY",
      "C-OTHER-UNANSWERED",
      "C-REFS-FEW",
      "C-RESIDENCES-EMPTY",
    ],
  },
  {
    name: "gaps",
    doc: {
      identity: {
        legalName: "Alex Example",
        otherNames: "None",
        email: "alex.example@example.com",
        phone: "555-010-1234",
        city: "Everett",
        state: "WA",
        dob: "1992-04-12",
      },
      residences: [
        {
          address: "120 Example Street",
          city: "Everett",
          state: "WA",
          from: "2018-01",
          to: "2020-01",
          current: false,
          note: "Rental house.",
        },
        {
          address: "45 Sample Avenue",
          city: "Everett",
          state: "WA",
          from: "2021-01",
          to: "",
          current: true,
          note: "",
        },
      ],
      jobs: [
        {
          employer: "Example Fire District",
          title: "Firefighter/EMT",
          supervisor: "Captain Example",
          start: "2018-02",
          end: "2019-01",
          current: false,
          reason: "Moved.",
        },
        {
          employer: "Sample Ambulance Service",
          title: "EMT",
          supervisor: "Sam Example",
          start: "2020-06",
          end: "",
          current: true,
          reason: "",
        },
      ],
      education: [
        {
          school: "Example Community College",
          credential: "AAS, Fire Science",
          startYear: "2017",
          endYear: "2019",
          completed: true,
        },
      ],
      certsNone: false,
      certifications: [
        { name: "EMT", issuer: "National Registry of EMTs", number: "E0000000", expiry: "2028-03" },
      ],
      references: [
        {
          name: "Robin Example",
          relationship: "Former supervisor",
          yearsKnown: "6",
          phone: "555-010-2233",
          email: "robin.example@example.com",
        },
        {
          name: "Jordan Example",
          relationship: "Instructor",
          yearsKnown: "4",
          phone: "555-010-3344",
          email: "jordan.example@example.com",
        },
        {
          name: "Casey Example",
          relationship: "Coworker",
          yearsKnown: "5",
          phone: "555-010-4455",
          email: "casey.example@example.com",
        },
      ],
      disclosures: [
        { area: "driving", state: "none", summary: "", explanation: "" },
        { area: "financial", state: "none", summary: "", explanation: "" },
        { area: "legal", state: "none", summary: "", explanation: "" },
        { area: "substances", state: "none", summary: "", explanation: "" },
        {
          area: "other",
          state: "disclosed",
          summary: "Example summary: a parking citation in 2021.",
          explanation: "Example explanation: the citation was paid in 2021 and nothing has followed it.",
        },
      ],
      otherInfo: "Example: nothing in my history sits outside the sections above except the item disclosed in the disclosures section.",
      nothingFurther: false,
      documents: {
        "photo-id": true,
        "birth-certificate": true,
        "diploma-ged": true,
        transcripts: true,
        "certification-cards": true,
        "driving-record": true,
        "dd-214": true,
        "work-authorization": true,
        "name-change-documents": true,
        "professional-licenses": true,
      },
      updatedAt: "",
    },
    expectComplete: 8,
    expectRuleIds: ["X-JOB-GAP", "X-RES-GAP"],
  },
  {
    // The two date defects, and ONLY the two date defects:
    // X-DATE-FUTURE (residence starts 3 months after the pinned today)
    // and X-DATE-ORDER (the job ends before it starts). The job and
    // residence months are computed from PACKET_FIXTURE_TODAY so the
    // pair stays exact if the pinned today is ever re-set — and so the
    // job's end stays INSIDE the 6-month trailing-gap window. (The
    // original literals — job end 2023-04 — also tripped the trailing
    // branch of X-JOB-GAP, 41 uncovered months before the pinned
    // today; the hand-trace missed it and the battery failed on the
    // extra finding, Discount Integrity Audit side catch, 2026-10-20.)
    name: "impossible",
    doc: {
      identity: {
        legalName: "Alex Example",
        otherNames: "None",
        email: "alex.example@example.com",
        phone: "555-010-1234",
        city: "Everett",
        state: "WA",
        dob: "1992-04-12",
      },
      residences: [
        {
          address: "45 Sample Avenue",
          city: "Everett",
          state: "WA",
          from: monthStr(PACKET_FIXTURE_TODAY, 3),
          to: "",
          current: true,
          note: "",
        },
      ],
      jobs: [
        {
          employer: "Example Fire District",
          title: "Firefighter/EMT",
          supervisor: "Captain Example",
          start: monthStr(PACKET_FIXTURE_TODAY, -1),
          end: monthStr(PACKET_FIXTURE_TODAY, -3),
          current: false,
          reason: "Season ended.",
        },
      ],
      education: [
        {
          school: "Example Community College",
          credential: "AAS, Fire Science",
          startYear: "2017",
          endYear: "2019",
          completed: true,
        },
      ],
      certsNone: false,
      certifications: [
        { name: "EMT", issuer: "National Registry of EMTs", number: "E0000000", expiry: "2028-03" },
      ],
      references: [
        {
          name: "Robin Example",
          relationship: "Former supervisor",
          yearsKnown: "6",
          phone: "555-010-2233",
          email: "robin.example@example.com",
        },
        {
          name: "Jordan Example",
          relationship: "Instructor",
          yearsKnown: "4",
          phone: "555-010-3344",
          email: "jordan.example@example.com",
        },
        {
          name: "Casey Example",
          relationship: "Coworker",
          yearsKnown: "5",
          phone: "555-010-4455",
          email: "casey.example@example.com",
        },
      ],
      disclosures: [
        { area: "driving", state: "none", summary: "", explanation: "" },
        { area: "financial", state: "none", summary: "", explanation: "" },
        { area: "legal", state: "none", summary: "", explanation: "" },
        { area: "substances", state: "none", summary: "", explanation: "" },
        {
          area: "other",
          state: "disclosed",
          summary: "Example summary: a parking citation in 2021.",
          explanation: "Example explanation: the citation was paid in 2021 and nothing has followed it.",
        },
      ],
      otherInfo: "Example: nothing in my history sits outside the sections above except the item disclosed in the disclosures section.",
      nothingFurther: false,
      documents: {
        "photo-id": true,
        "birth-certificate": true,
        "diploma-ged": true,
        transcripts: true,
        "certification-cards": true,
        "driving-record": true,
        "dd-214": true,
        "work-authorization": true,
        "name-change-documents": true,
        "professional-licenses": true,
      },
      updatedAt: "",
    },
    expectComplete: 8,
    expectRuleIds: ["X-DATE-FUTURE", "X-DATE-ORDER"],
  },
  {
    name: "disclosure-unexplained",
    doc: {
      identity: {
        legalName: "Alex Example",
        otherNames: "None",
        email: "alex.example@example.com",
        phone: "555-010-1234",
        city: "Everett",
        state: "WA",
        dob: "1992-04-12",
      },
      residences: [
        {
          address: "120 Example Street",
          city: "Everett",
          state: "WA",
          from: "2019-01",
          to: "2022-06",
          current: false,
          note: "Rental house.",
        },
        {
          address: "45 Sample Avenue",
          city: "Everett",
          state: "WA",
          from: "2022-07",
          to: "",
          current: true,
          note: "",
        },
      ],
      jobs: [
        {
          employer: "Example Fire District",
          title: "Firefighter/EMT",
          supervisor: "Captain Example",
          start: "2019-02",
          end: "2023-05",
          current: false,
          reason: "Moved to a full-time role.",
        },
        {
          employer: "Sample Ambulance Service",
          title: "EMT",
          supervisor: "Sam Example",
          start: "2023-06",
          end: "",
          current: true,
          reason: "",
        },
      ],
      education: [
        {
          school: "Example Community College",
          credential: "AAS, Fire Science",
          startYear: "2017",
          endYear: "2019",
          completed: true,
        },
      ],
      certsNone: false,
      certifications: [
        { name: "EMT", issuer: "National Registry of EMTs", number: "E0000000", expiry: "2028-03" },
      ],
      references: [
        {
          name: "Robin Example",
          relationship: "Former supervisor",
          yearsKnown: "6",
          phone: "555-010-2233",
          email: "robin.example@example.com",
        },
        {
          name: "Jordan Example",
          relationship: "Instructor",
          yearsKnown: "4",
          phone: "555-010-3344",
          email: "jordan.example@example.com",
        },
        {
          name: "Casey Example",
          relationship: "Coworker",
          yearsKnown: "5",
          phone: "555-010-4455",
          email: "casey.example@example.com",
        },
      ],
      disclosures: [
        { area: "driving", state: "none", summary: "", explanation: "" },
        { area: "financial", state: "none", summary: "", explanation: "" },
        { area: "legal", state: "none", summary: "", explanation: "" },
        { area: "substances", state: "none", summary: "", explanation: "" },
        { area: "other", state: "disclosed", summary: "", explanation: "" },
      ],
      otherInfo: "Example: nothing in my history sits outside the sections above except the item disclosed in the disclosures section.",
      nothingFurther: false,
      documents: {
        "photo-id": true,
        "birth-certificate": true,
        "diploma-ged": true,
        transcripts: true,
        "certification-cards": true,
        "driving-record": true,
        "dd-214": true,
        "work-authorization": true,
        "name-change-documents": true,
        "professional-licenses": true,
      },
      updatedAt: "",
    },
    expectComplete: 8,
    expectRuleIds: ["X-DISC-NOEXPL", "X-DISC-NOSUMMARY"],
  },
  {
    name: "overlap",
    doc: {
      identity: {
        legalName: "Alex Example",
        otherNames: "None",
        email: "alex.example@example.com",
        phone: "555-010-1234",
        city: "Everett",
        state: "WA",
        dob: "1992-04-12",
      },
      residences: [
        {
          address: "120 Example Street",
          city: "Everett",
          state: "WA",
          from: "2019-01",
          to: "2022-06",
          current: false,
          note: "Rental house.",
        },
        {
          address: "45 Sample Avenue",
          city: "Everett",
          state: "WA",
          from: "2022-07",
          to: "",
          current: true,
          note: "",
        },
      ],
      jobs: [
        {
          employer: "Example Fire District",
          title: "Firefighter/EMT",
          supervisor: "Captain Example",
          start: "2020-01",
          end: "2023-12",
          current: false,
          reason: "Moved to a full-time role.",
        },
        {
          employer: "Sample Ambulance Service",
          title: "EMT",
          supervisor: "Sam Example",
          start: "2023-06",
          end: "",
          current: true,
          reason: "",
        },
      ],
      education: [
        {
          school: "Example Community College",
          credential: "AAS, Fire Science",
          startYear: "2017",
          endYear: "2019",
          completed: true,
        },
      ],
      certsNone: false,
      certifications: [
        { name: "EMT", issuer: "National Registry of EMTs", number: "E0000000", expiry: "2028-03" },
      ],
      references: [
        {
          name: "Robin Example",
          relationship: "Former supervisor",
          yearsKnown: "6",
          phone: "555-010-2233",
          email: "robin.example@example.com",
        },
        {
          name: "Jordan Example",
          relationship: "Instructor",
          yearsKnown: "4",
          phone: "555-010-3344",
          email: "jordan.example@example.com",
        },
        {
          name: "Casey Example",
          relationship: "Coworker",
          yearsKnown: "5",
          phone: "555-010-4455",
          email: "casey.example@example.com",
        },
      ],
      disclosures: [
        { area: "driving", state: "none", summary: "", explanation: "" },
        { area: "financial", state: "none", summary: "", explanation: "" },
        { area: "legal", state: "none", summary: "", explanation: "" },
        { area: "substances", state: "none", summary: "", explanation: "" },
        {
          area: "other",
          state: "disclosed",
          summary: "Example summary: a parking citation in 2021.",
          explanation: "Example explanation: the citation was paid in 2021 and nothing has followed it.",
        },
      ],
      otherInfo: "Example: nothing in my history sits outside the sections above except the item disclosed in the disclosures section.",
      nothingFurther: false,
      documents: {
        "photo-id": true,
        "birth-certificate": true,
        "diploma-ged": true,
        transcripts: true,
        "certification-cards": true,
        "driving-record": true,
        "dd-214": true,
        "work-authorization": true,
        "name-change-documents": true,
        "professional-licenses": true,
      },
      updatedAt: "",
    },
    expectComplete: 8,
    expectRuleIds: ["X-OVERLAP-JOB"],
  },
  {
    name: "trailing-gap",
    doc: {
      identity: {
        legalName: "Alex Example",
        otherNames: "None",
        email: "alex.example@example.com",
        phone: "555-010-1234",
        city: "Everett",
        state: "WA",
        dob: "1992-04-12",
      },
      residences: [
        {
          address: "120 Example Street",
          city: "Everett",
          state: "WA",
          from: "2019-01",
          to: "2022-06",
          current: false,
          note: "Rental house.",
        },
        {
          address: "45 Sample Avenue",
          city: "Everett",
          state: "WA",
          from: "2022-07",
          to: "",
          current: true,
          note: "",
        },
      ],
      jobs: [
        {
          employer: "Example Fire District",
          title: "Firefighter/EMT",
          supervisor: "Captain Example",
          start: "2020-03",
          end: "2025-12",
          current: false,
          reason: "Resigned to relocate.",
        },
      ],
      education: [
        {
          school: "Example Community College",
          credential: "AAS, Fire Science",
          startYear: "2017",
          endYear: "2019",
          completed: true,
        },
      ],
      certsNone: false,
      certifications: [
        { name: "EMT", issuer: "National Registry of EMTs", number: "E0000000", expiry: "2028-03" },
      ],
      references: [
        {
          name: "Robin Example",
          relationship: "Former supervisor",
          yearsKnown: "6",
          phone: "555-010-2233",
          email: "robin.example@example.com",
        },
        {
          name: "Jordan Example",
          relationship: "Instructor",
          yearsKnown: "4",
          phone: "555-010-3344",
          email: "jordan.example@example.com",
        },
        {
          name: "Casey Example",
          relationship: "Coworker",
          yearsKnown: "5",
          phone: "555-010-4455",
          email: "casey.example@example.com",
        },
      ],
      disclosures: [
        { area: "driving", state: "none", summary: "", explanation: "" },
        { area: "financial", state: "none", summary: "", explanation: "" },
        { area: "legal", state: "none", summary: "", explanation: "" },
        { area: "substances", state: "none", summary: "", explanation: "" },
        {
          area: "other",
          state: "disclosed",
          summary: "Example summary: a parking citation in 2021.",
          explanation: "Example explanation: the citation was paid in 2021 and nothing has followed it.",
        },
      ],
      otherInfo: "Example: nothing in my history sits outside the sections above except the item disclosed in the disclosures section.",
      nothingFurther: false,
      documents: {
        "photo-id": true,
        "birth-certificate": true,
        "diploma-ged": true,
        transcripts: true,
        "certification-cards": true,
        "driving-record": true,
        "dd-214": true,
        "work-authorization": true,
        "name-change-documents": true,
        "professional-licenses": true,
      },
      updatedAt: "",
    },
    expectComplete: 8,
    expectRuleIds: ["X-JOB-GAP"],
  },
];

export const CROSS_FIXTURES: CrossFixture[] = [
  {
    name: "cross-clean",
    doc: {
      identity: {
        legalName: "Alex Example",
        otherNames: "None",
        email: "alex.example@example.com",
        phone: "555-010-1234",
        city: "Everett",
        state: "WA",
        dob: "1992-04-12",
      },
      residences: [],
      jobs: [
        {
          employer: "Example Fire District",
          title: "EMT",
          supervisor: "Captain Example",
          start: "2023-06",
          end: "",
          current: true,
          reason: "",
        },
      ],
      education: [],
      certsNone: false,
      certifications: [
        { name: "EMT", issuer: "National Registry of EMTs", number: "E0000000", expiry: "2028-03" },
      ],
      references: [],
      disclosures: [
        { area: "driving", state: "none", summary: "", explanation: "" },
        { area: "financial", state: "none", summary: "", explanation: "" },
        { area: "legal", state: "none", summary: "", explanation: "" },
        { area: "substances", state: "none", summary: "", explanation: "" },
        { area: "other", state: "none", summary: "", explanation: "" },
      ],
      otherInfo: "",
      nothingFurther: true,
      documents: {},
      updatedAt: "",
    },
    resume: {
      outline: {
        fullName: "Alex Example",
        cityState: "Everett, WA",
        phone: "555-010-1234",
        email: "alex.example@example.com",
        certifications: [
          { name: "EMT", issuer: "National Registry of EMTs", number: "E0000000", expiry: "2028-03" },
        ],
        experience: [
          { title: "EMT", org: "Example Fire District", start: "2023-06", end: "", bullets: "" },
        ],
        education: [
          { school: "Example Community College", credential: "AAS, Fire Science", year: "2019" },
        ],
        training: "",
        skills: "",
      },
      draftText: "",
      selfCheck: { ratings: {}, fixList: "" },
      updatedAt: "",
    },
    practice: {
      id: "fixture-cross-clean",
      userId: "fixture-user",
      createdAt: "2026-10-19T00:00:00.000Z",
      answers: {
        legalName: "Alex Example",
        email: "alex.example@example.com",
        phone: "555-010-1234",
        city: "Everett",
        state: "WA",
        dob: "1992-04-12",
        licenseState: "WA",
        licenseClass: "C",
        authorizedToWork: true,
        over18: true,
        hasLicense: true,
        educationLevel: "Associate degree",
        school: "Example Community College",
        gradYear: "2019",
        noCerts: false,
        certs: [{ name: "EMT", issuer: "National Registry of EMTs", expiry: "2028-03" }],
        jobs: [
          {
            employer: "Example Fire District",
            title: "EMT",
            start: "2023-06",
            end: "",
            current: true,
            reason: "",
          },
        ],
        gapExplanation: "",
        terminated: false,
        terminatedExplanation: "",
        violations: "None",
        references: [
          { name: "Robin Example", relationship: "Former supervisor", contact: "555-010-2233" },
        ],
        attested: true,
        signatureName: "Alex Example",
        signedDate: "2026-10-19",
      },
      verdict: { band: "interview", bandLabel: "You got an interview", score: 0, blockers: [], corrections: [] },
    },
    expectRuleIds: [],
  },
  {
    name: "cross-contradictions",
    doc: {
      identity: {
        legalName: "Alex Example",
        otherNames: "None",
        email: "alex.example@example.com",
        phone: "555-010-1234",
        city: "Everett",
        state: "WA",
        dob: "1992-04-12",
      },
      residences: [],
      jobs: [
        {
          employer: "Example Fire District",
          title: "EMT",
          supervisor: "Captain Example",
          start: "2023-06",
          end: "",
          current: true,
          reason: "",
        },
        {
          employer: "County Ambulance Example",
          title: "EMT",
          supervisor: "Pat Example",
          start: "2020-01",
          end: "2022-12",
          current: false,
          reason: "Terminated for attendance.",
        },
      ],
      education: [],
      certsNone: false,
      certifications: [
        { name: "EMT", issuer: "National Registry of EMTs", number: "E0000000", expiry: "2028-03" },
      ],
      references: [],
      disclosures: [
        { area: "driving", state: "none", summary: "", explanation: "" },
        { area: "financial", state: "none", summary: "", explanation: "" },
        { area: "legal", state: "none", summary: "", explanation: "" },
        { area: "substances", state: "none", summary: "", explanation: "" },
        { area: "other", state: "none", summary: "", explanation: "" },
      ],
      otherInfo: "",
      nothingFurther: true,
      documents: {},
      updatedAt: "",
    },
    resume: {
      outline: {
        fullName: "Alexandra Example",
        cityState: "Everett, WA",
        phone: "555-010-1234",
        email: "alex.example@example.com",
        certifications: [
          { name: "EMT", issuer: "National Registry of EMTs", number: "E0000000", expiry: "2027-03" },
        ],
        experience: [
          { title: "EMT", org: "Example Fire District", start: "2023-06", end: "", bullets: "" },
        ],
        education: [
          { school: "Example Community College", credential: "AAS, Fire Science", year: "2019" },
        ],
        training: "",
        skills: "",
      },
      draftText: "",
      selfCheck: { ratings: {}, fixList: "" },
      updatedAt: "",
    },
    practice: {
      id: "fixture-cross-contradictions",
      userId: "fixture-user",
      createdAt: "2026-10-19T00:00:00.000Z",
      answers: {
        legalName: "Alex Example",
        email: "alex.example@example.com",
        phone: "555-010-1234",
        city: "Everett",
        state: "WA",
        dob: "1992-04-12",
        licenseState: "WA",
        licenseClass: "C",
        authorizedToWork: true,
        over18: true,
        hasLicense: true,
        educationLevel: "Associate degree",
        school: "Example Community College",
        gradYear: "2019",
        noCerts: false,
        certs: [{ name: "EMT", issuer: "National Registry of EMTs", expiry: "2028-03" }],
        jobs: [
          {
            employer: "Example Fire District",
            title: "EMT",
            start: "2023-06",
            end: "",
            current: true,
            reason: "",
          },
        ],
        gapExplanation: "",
        terminated: false,
        terminatedExplanation: "",
        violations: "None",
        references: [
          { name: "Robin Example", relationship: "Former supervisor", contact: "555-010-2233" },
        ],
        attested: true,
        signatureName: "Alex Example",
        signedDate: "2026-10-19",
      },
      verdict: { band: "interview", bandLabel: "You got an interview", score: 0, blockers: [], corrections: [] },
    },
    expectRuleIds: ["K-CERT-EXPIRY", "K-JOB-MISSING", "K-NAME", "K-TERM"],
  },
];
