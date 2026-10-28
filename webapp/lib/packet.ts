/**
 * Background Packet Builder — the pure layer (build record
 * 2026-10-19, §§1/3/4).
 *
 * Everything in this file is deterministic and side-effect free: the
 * section teaching copy, the guided packet schema, the sanitizer, the
 * completeness + internal-consistency checks, the cross-document
 * checks against the member's OWN resume and latest practice
 * application, and the preparation worksheet.
 *
 * THE SPINE (Background stage room, road-stages.ts): disclosure beats
 * discovery. A fact the candidate surfaces, with context, is a
 * conversation. The same fact found first by an investigator is a
 * credibility problem.
 *
 * THE FENCES: this is preparation, never a verdict. There is no
 * score, no band, and no prediction about any real process anywhere
 * in this file. It is not a background investigation and it is not
 * legal advice. Departments vary, and states set their own rules —
 * the guidance says so wherever a real-process claim is made.
 *
 * PRIVACY (build record §3, signed before build): the schema has NO
 * field for a Social Security number, a driver's-license number, or
 * any financial account number, and documents are never uploaded —
 * the checklist only tracks what the member has gathered. Nothing
 * here logs, stores, or transmits; callers own the member's text.
 */

import type { PracticeSubmissionRecord, ResumeDoc } from "./career";

/* ------------------------------------------------------------------ */
/* Schema.                                                             */
/* ------------------------------------------------------------------ */

export interface PacketIdentity {
  legalName: string;
  otherNames: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  dob: string;
}

export interface PacketResidence {
  address: string;
  city: string;
  state: string;
  /** YYYY-MM (YYYY-MM-DD also parses, by prefix). */
  from: string;
  /** YYYY-MM; blank when `current` is true. */
  to: string;
  current: boolean;
  note: string;
}

export interface PacketJob {
  employer: string;
  title: string;
  supervisor: string;
  /** YYYY-MM (YYYY-MM-DD also parses, by prefix). */
  start: string;
  /** YYYY-MM; blank when `current` is true. */
  end: string;
  current: boolean;
  reason: string;
}

export interface PacketEducation {
  school: string;
  credential: string;
  /** YYYY. */
  startYear: string;
  /** YYYY; the expected finish year when `completed` is false. */
  endYear: string;
  completed: boolean;
}

export interface PacketCert {
  name: string;
  issuer: string;
  number: string;
  /** YYYY-MM. */
  expiry: string;
}

export interface PacketReference {
  name: string;
  relationship: string;
  yearsKnown: string;
  phone: string;
  email: string;
}

export type DisclosureArea = "driving" | "financial" | "legal" | "substances" | "other";

export type DisclosureState = "unanswered" | "none" | "disclosed";

export interface PacketDisclosure {
  area: DisclosureArea;
  state: DisclosureState;
  summary: string;
  explanation: string;
}

export interface PacketDoc {
  identity: PacketIdentity;
  residences: PacketResidence[];
  jobs: PacketJob[];
  education: PacketEducation[];
  certsNone: boolean;
  certifications: PacketCert[];
  references: PacketReference[];
  disclosures: PacketDisclosure[];
  otherInfo: string;
  nothingFurther: boolean;
  /** Gather checklist state, keyed by PACKET_DOCUMENTS ids. The
   *  documents themselves are never uploaded (build record §3.3). */
  documents: Record<string, boolean>;
  updatedAt: string;
}

export interface BackgroundPacketRecord {
  userId: string;
  doc: PacketDoc;
}

/* ------------------------------------------------------------------ */
/* Sections + teaching guidance (Material Review batch BPB-1: this    */
/* file is the single home for every guidance string and finding      */
/* template). Worked examples are SYNTHETIC only — invented first     */
/* names, marked as examples in the text itself.                      */
/* ------------------------------------------------------------------ */

export interface PacketSectionDef {
  id: string;
  title: string;
  kicker: string;
  guidance: string[];
}

export const PACKET_SECTIONS: PacketSectionDef[] = [
  {
    id: "identity",
    title: "Identity & contact",
    kicker: "The same name, spelled the same way, on every document.",
    guidance: [
      "Use your full legal name exactly as it appears on your government ID, and use that same spelling on every document in the process. Investigators compare documents line by line, and a name that shifts between forms starts questions that have simple answers.",
      "If you have never used another name, write “None” for other names used. A blank reads as skipped; an explicit none is an answer.",
      "This builder never asks for a Social Security number, a driver's-license number, or any account number, and it has no field for them. Those belong on the department's own form, and nowhere else.",
      "Departments vary in what they ask and when they ask it. The posting and the department's own packet are the source for your process.",
    ],
  },
  {
    id: "residences",
    title: "Residences",
    kicker: "One unbroken address timeline, built backwards from today.",
    guidance: [
      "Build the timeline backwards from where you live now, one address at a time. Departments vary in how many years of address history a packet asks for; their form sets the window.",
      "Leave no silent gaps. A short stay, a period living with family, or time in school housing still counts as an address — list it as its own row and use the note field to say what it was.",
      "Example: Maya (an invented example) lived in a dorm for one school year and listed the dorm as its own row with the note “school housing.” The row is short; the timeline stays whole.",
      "If two addresses overlap during a move, say so in the note. An explained overlap reads as a move; an unexplained one reads as a question.",
    ],
  },
  {
    id: "employment",
    title: "Employment",
    kicker: "Every job in the window, with the reason it ended in plain words.",
    guidance: [
      "List every job in the window the department's form asks for, including part-time, seasonal, and fire-service roles. Departments vary on the window; their form sets it.",
      "Use the employer name, title, and supervisor name as they were at the time. A supervisor who has since moved on is still the name to record, with a note in the row if you know it changed.",
      "For reason for leaving, one honest line in plain words: “Season ended,” “Moved,” “Resigned for a full-time role,” or what actually happened. The reason matters less than whether it matches what the employer has on record.",
      "A gap between jobs is a fact to account for, not a fact to hide. School, caregiving, training, and the job search itself are accounts — if no job row holds the account, write it in the Anything else section.",
    ],
  },
  {
    id: "education",
    title: "Education & training",
    kicker: "What you actually finished, and what is still in progress, labeled.",
    guidance: [
      "List schools and programs you actually attended, with the credential you earned or are earning. Training in progress is labeled in progress; planned training is not listed as held.",
      "Years are enough here: the year you started and the year you finished — or your expected finish year, with the row marked not completed, if you are still enrolled.",
      "Departments vary on whether transcripts or a diploma copy are due at this stage or later. The document checklist tracks what to gather; nothing is uploaded here.",
    ],
  },
  {
    id: "certifications",
    title: "Certifications",
    kicker: "Each certification presented like evidence.",
    guidance: [
      "Present each certification the way the resume rubric teaches: name, issuing body, credential number, and expiry. Your packet, your resume, and your wallet cards have to tell the same facts, because they get compared.",
      "If a certification has lapsed, record it as it stands. An expiry in the past presented as current is a credibility problem out of proportion to the credential.",
      "If you hold no certifications yet, check the “no certifications” box. That check is an answer; leaving the section blank is not.",
    ],
  },
  {
    id: "references",
    title: "References",
    kicker: "People who know your work, who agreed to be listed, who can be reached.",
    guidance: [
      "Choose people who know your work or your character over time — supervisors, instructors, coworkers, community references. Departments vary in who a packet allows as a reference and how many it asks for; the form's instructions govern, and three ready references cover the common pattern.",
      "Ask each reference before you list them, and confirm the phone and email you hold are current. An unreachable reference counts as none when a checker works down the list.",
      "Years known is useful only when the person can speak to that time. A supervisor of three years who watched your work closely is a stronger reference than a name who has known you longer and seen less.",
    ],
  },
  {
    id: "disclosures",
    title: "Disclosures",
    kicker: "Disclosure beats discovery — every area answered, every answer explained.",
    guidance: [
      "Disclosure beats discovery. A fact you surface, with its explanation, is a conversation. The same fact found first by an investigator is a credibility problem — and credibility problems are the ones that matter in this stage.",
      "Answer every area, even when the answer is “none.” A blank on a disclosure question reads as skipped, and skipped reads worse than almost any honest answer.",
      "Each disclosure follows the same shape: what happened (the summary), then what is true now and what changed (the explanation). Dates, the outcome, and round terms where money is involved belong in the summary.",
      "This builder never advises leaving something off a department's form. It teaches explaining, never concealing. Advice that tells a candidate to omit is advice to hand an investigator a discovery.",
    ],
  },
  {
    id: "other",
    title: "Anything else",
    kicker: "What an investigator should hear from you first.",
    guidance: [
      "This is the disclosure page: anything an investigator should hear from you first that had no other home above. If a fact has a section, it belongs in that section; this page is for the rest.",
      "Write it in the same shape as a disclosure: what happened, when, and what is true now. Short and factual reads better than long and emotional.",
      "If there is truly nothing else, check “nothing further.” That check is an answer; an empty page with no check is a blank.",
    ],
  },
  {
    id: "documents",
    title: "Document checklist",
    kicker: "Gathered in hand — never uploaded here.",
    guidance: [
      "Gather originals or copies for the department's own process. Departments vary in what they ask for and when they ask for it; this checklist only tracks that you have each item in hand.",
      "Nothing on this checklist is uploaded here, ever. The Desk never receives copies of your real documents — you present them to the department yourself.",
      "Start gathering early. Transcripts and driving records can take time to arrive, and a packet deadline does not move because a record is slow.",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Disclosure areas.                                                   */
/* ------------------------------------------------------------------ */

export interface DisclosureAreaDef {
  id: DisclosureArea;
  title: string;
  prompt: string;
  guidance: string;
}

export const DISCLOSURE_AREAS: DisclosureAreaDef[] = [
  {
    id: "driving",
    title: "Driving history",
    prompt:
      "Tickets, collisions, license suspensions or restrictions, and alcohol-related driving matters — anything in your driving record, in the window the department's form asks about.",
    guidance:
      "Departments and states set their own lookback windows and their own rules for what counts. List what your record shows in the window their form sets, in plain terms: what, when, and the outcome. A driving record you have read yourself holds no surprises — order yours early where your state allows it.",
  },
  {
    id: "financial",
    title: "Financial history",
    prompt:
      "Bankruptcy, debts in collections, repossessions, tax liens, or accounts not in good standing — past or present.",
    guidance:
      "Investigators read finances for pattern and responsibility, not for wealth. Organize by type, creditor class, and status — never account numbers, and this builder has no field for them. If a debt existed and is now resolved, say so with dates; resolved and explained is a complete answer.",
  },
  {
    id: "legal",
    title: "Legal & conduct",
    prompt:
      "Arrests, charges, citations outside driving, court orders, or discipline at work including any job that ended in termination — as the department's form asks about them.",
    guidance:
      "States set their own rules on what a process may ask and when it may ask it, and departments vary in their forms. Answer the question their form actually asks, honestly and completely, and draw no conclusion here about your own record. Questions about a specific record belong to a lawyer in your state — this builder gives organization, not legal advice.",
  },
  {
    id: "substances",
    title: "Substance history",
    prompt:
      "Use of illegal substances, misuse of prescription medication, or substance-related treatment or discipline — as the department's form asks about it.",
    guidance:
      "Departments set their own lookback windows, and those windows vary widely. The only safe answer on their form is the honest one for the window they set. This builder never advises what to omit — if a fact falls inside their window, the work here is the explanation: what happened, what changed, and what is true now.",
  },
  {
    id: "other",
    title: "Anything else",
    prompt:
      "Anything else in your history that an investigator may come across that does not fit the areas above.",
    guidance:
      "Use this test: would you rather the investigator read it here, in your words, or find it first somewhere else? Disclosure beats discovery. Put the fact and its explanation here, with dates and what is true now.",
  },
];

/* ------------------------------------------------------------------ */
/* Document checklist (gathered, never uploaded).                      */
/* ------------------------------------------------------------------ */

export interface PacketDocumentDef {
  id: string;
  label: string;
  note: string;
}

export const PACKET_DOCUMENTS: PacketDocumentDef[] = [
  {
    id: "photo-id",
    label: "Government photo ID",
    note: "The original goes to the department's own process. Never uploaded here.",
  },
  {
    id: "birth-certificate",
    label: "Birth certificate or equivalent proof of birth",
    note: "Gather the original or a certified copy where the form asks for one. Never uploaded here.",
  },
  {
    id: "diploma-ged",
    label: "Diploma or GED certificate",
    note: "The certificate itself, not a transcript of it.",
  },
  {
    id: "transcripts",
    label: "School transcripts",
    note: "Official copies can take time to arrive — order early.",
  },
  {
    id: "certification-cards",
    label: "Certification cards",
    note: "The wallet cards or certificates behind every certification the packet lists.",
  },
  {
    id: "driving-record",
    label: "Driving record",
    note: "Your state's motor-vehicle record for the window the form asks about. Read it before an investigator does.",
  },
  {
    id: "dd-214",
    label: "DD-214 (veterans, where applicable)",
    note: "Only where it applies to you. Never uploaded here.",
  },
  {
    id: "work-authorization",
    label: "Work-authorization documents",
    note: "The documents the department's own form names. Never uploaded here, and no document numbers are recorded in this builder.",
  },
  {
    id: "name-change-documents",
    label: "Name-change documents (where applicable)",
    note: "Court or marriage records behind any other name the identity section lists. Never uploaded here.",
  },
  {
    id: "professional-licenses",
    label: "Professional licenses",
    note: "State licenses the packet relies on, with their current status. Record state, class, and expiry only — never a license number in this builder.",
  },
];

/* ------------------------------------------------------------------ */
/* Empty doc + sanitizer (career.ts discipline: unknown keys dropped, */
/* every string capped, arrays capped, updatedAt server-stamped).     */
/* ------------------------------------------------------------------ */

const emptyDisclosures = (): PacketDisclosure[] =>
  DISCLOSURE_AREAS.map((a) => ({ area: a.id, state: "unanswered" as DisclosureState, summary: "", explanation: "" }));

export const EMPTY_PACKET: PacketDoc = {
  identity: { legalName: "", otherNames: "", email: "", phone: "", city: "", state: "", dob: "" },
  residences: [],
  jobs: [],
  education: [],
  certsNone: false,
  certifications: [],
  references: [],
  disclosures: emptyDisclosures(),
  otherInfo: "",
  nothingFurther: false,
  documents: {},
  updatedAt: "",
};

const cap = (v: unknown, n: number): string =>
  typeof v === "string" ? v.trim().slice(0, n) : "";
const capList = <T,>(v: unknown, n: number, f: (x: unknown) => T): T[] =>
  Array.isArray(v) ? v.slice(0, n).map(f) : [];
const asRecord = (v: unknown): Record<string, unknown> =>
  typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};

export function sanitizePacketDoc(input: unknown): PacketDoc | null {
  if (typeof input !== "object" || input === null) return null;
  const raw = input as Record<string, unknown>;
  const id = asRecord(raw.identity);

  const rawDisclosures = Array.isArray(raw.disclosures) ? raw.disclosures : [];
  const disclosures: PacketDisclosure[] = DISCLOSURE_AREAS.map((area) => {
    const found = rawDisclosures
      .map((d) => asRecord(d))
      .find((d) => d.area === area.id);
    if (!found) return { area: area.id, state: "unanswered" as DisclosureState, summary: "", explanation: "" };
    return {
      area: area.id,
      state:
        found.state === "none" || found.state === "disclosed"
          ? (found.state as DisclosureState)
          : ("unanswered" as DisclosureState),
      summary: cap(found.summary, 1500),
      explanation: cap(found.explanation, 2000),
    };
  });

  const rawDocuments = asRecord(raw.documents);
  const documents: Record<string, boolean> = {};
  for (const def of PACKET_DOCUMENTS) {
    const v = rawDocuments[def.id];
    if (typeof v === "boolean") documents[def.id] = v;
  }

  return {
    identity: {
      legalName: cap(id.legalName, 120),
      otherNames: cap(id.otherNames, 120),
      email: cap(id.email, 120),
      phone: cap(id.phone, 40),
      city: cap(id.city, 120),
      state: cap(id.state, 40),
      dob: cap(id.dob, 20),
    },
    residences: capList(raw.residences, 24, (x) => {
      const r = asRecord(x);
      return {
        address: cap(r.address, 120),
        city: cap(r.city, 120),
        state: cap(r.state, 40),
        from: cap(r.from, 20),
        to: cap(r.to, 20),
        current: r.current === true,
        note: cap(r.note, 300),
      };
    }),
    jobs: capList(raw.jobs, 20, (x) => {
      const j = asRecord(x);
      return {
        employer: cap(j.employer, 120),
        title: cap(j.title, 120),
        supervisor: cap(j.supervisor, 120),
        start: cap(j.start, 20),
        end: cap(j.end, 20),
        current: j.current === true,
        reason: cap(j.reason, 300),
      };
    }),
    education: capList(raw.education, 10, (x) => {
      const e = asRecord(x);
      return {
        school: cap(e.school, 120),
        credential: cap(e.credential, 120),
        startYear: cap(e.startYear, 20),
        endYear: cap(e.endYear, 20),
        completed: e.completed === true,
      };
    }),
    certsNone: raw.certsNone === true,
    certifications: capList(raw.certifications, 15, (x) => {
      const c = asRecord(x);
      return {
        name: cap(c.name, 120),
        issuer: cap(c.issuer, 120),
        number: cap(c.number, 60),
        expiry: cap(c.expiry, 20),
      };
    }),
    references: capList(raw.references, 8, (x) => {
      const p = asRecord(x);
      return {
        name: cap(p.name, 120),
        relationship: cap(p.relationship, 120),
        yearsKnown: cap(p.yearsKnown, 40),
        phone: cap(p.phone, 40),
        email: cap(p.email, 120),
      };
    }),
    disclosures,
    otherInfo: cap(raw.otherInfo, 4000),
    nothingFurther: raw.nothingFurther === true,
    documents,
    updatedAt: "",
  };
}

/* ------------------------------------------------------------------ */
/* Deterministic checks. Findings are preparation findings, never a   */
/* verdict: no total score, no band (build record §4). Emission       */
/* order is the fixed rule order below; the audit pins it.             */
/* ------------------------------------------------------------------ */

export type PacketFindingSeverity = "fix" | "explain" | "check";

export interface PacketFinding {
  ruleId: string;
  section: string;
  severity: PacketFindingSeverity;
  text: string;
  /** Verbatim from the member's own packet text, where it helps. */
  quote?: string;
}

export interface PacketSectionStatus {
  section: string;
  state: "complete" | "started" | "empty";
  missing: string[];
}

export interface PacketReport {
  sections: PacketSectionStatus[];
  findings: PacketFinding[];
  /** Content sections only: documents is listed in sections[] but
   *  excluded from this count, so total is always 8. */
  completeness: { complete: number; total: number };
}

/** YYYY-MM → year*12+(month-1), mirroring career.ts parseMonth;
 *  YYYY-MM-DD also parses, by its YYYY-MM prefix. */
const parseMonth = (s: string): number | null => {
  const m = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec((s ?? "").trim());
  if (!m) return null;
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  return Number(m[1]) * 12 + (month - 1);
};
/** Education years are YYYY: start year = January, end year =
 *  December, under the same month-index convention. */
const parseYear = (s: string): number | null => {
  const m = /^(\d{4})$/.exec((s ?? "").trim());
  return m ? Number(m[1]) : null;
};
/** Certification expiry, in the formats the member's documents
 *  actually carry: YYYY-MM (or YYYY-MM-DD), MM/YYYY, or a bare year
 *  (read as December of that year). */
const parseExpiryMonth = (s: string): number | null => {
  const ym = parseMonth(s);
  if (ym !== null) return ym;
  const my = /^(\d{1,2})\/(\d{4})$/.exec((s ?? "").trim());
  if (my) {
    const month = Number(my[1]);
    if (month >= 1 && month <= 12) return Number(my[2]) * 12 + (month - 1);
    return null;
  }
  const y = parseYear(s);
  return y !== null ? y * 12 + 11 : null;
};
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
/** Month index (year*12 + month-1) → "October 2026". */
const monthYearLabel = (idx: number): string =>
  `${MONTH_NAMES[((idx % 12) + 12) % 12]} ${Math.floor(idx / 12)}`;
const normName = (s: string) => (s ?? "").toLowerCase().replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
const normKey = (s: string) => (s ?? "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

const disclosureOf = (doc: PacketDoc, area: DisclosureArea): PacketDisclosure =>
  doc.disclosures.find((d) => d.area === area) ?? { area, state: "unanswered", summary: "", explanation: "" };

export function checkPacket(doc: PacketDoc, today: Date): PacketReport {
  const findings: PacketFinding[] = [];
  const todayMonth = today.getFullYear() * 12 + today.getMonth();
  const todayYear = today.getFullYear();
  const push = (
    ruleId: string,
    section: string,
    severity: PacketFindingSeverity,
    text: string,
    quote?: string,
  ) => findings.push({ ruleId, section, severity, text, quote });

  /* --- Completeness (C- rules, in rule order) --- */

  const identityFields: { key: keyof PacketIdentity; label: string }[] = [
    { key: "legalName", label: "legal name" },
    { key: "otherNames", label: "other names used (write “None” if there are none)" },
    { key: "email", label: "email" },
    { key: "phone", label: "phone" },
    { key: "city", label: "city" },
    { key: "state", label: "state" },
    { key: "dob", label: "date of birth" },
  ];
  const identityMissing = identityFields.filter((f) => !doc.identity[f.key].trim());
  if (identityMissing.length > 0) {
    push(
      "C-IDENTITY",
      "identity",
      "fix",
      `Identity is missing: ${identityMissing.map((f) => f.label).join(", ")}. Every field in this section is an answer on a real packet — a blank reads as skipped, not as none.`,
    );
  }

  if (doc.residences.length === 0) {
    push(
      "C-RESIDENCES-EMPTY",
      "residences",
      "fix",
      "No residences are listed. The address timeline is the map an investigator verifies — start from where you live now and work backwards.",
    );
  }
  doc.residences.forEach((r, i) => {
    const missing: string[] = [];
    if (!r.address.trim()) missing.push("address");
    if (!r.city.trim()) missing.push("city");
    if (!r.state.trim()) missing.push("state");
    if (!r.from.trim()) missing.push("from date");
    if (!r.current && !r.to.trim()) missing.push("to date (or mark the row current)");
    if (missing.length > 0) {
      push(
        "C-RESIDENCE-ROW",
        "residences",
        "fix",
        `Residence ${i + 1} is missing: ${missing.join(", ")}. Every row complete, or delete the row.`,
        r.address.trim() || undefined,
      );
    }
  });

  if (doc.jobs.length === 0) {
    push(
      "C-JOBS-EMPTY",
      "employment",
      "fix",
      "No jobs are listed. A real packet asks you to account for the whole window — work, school, or an explanation in the Anything else section. A blank employment history is the loudest thing on the page.",
    );
  }
  doc.jobs.forEach((j, i) => {
    const missing: string[] = [];
    if (!j.employer.trim()) missing.push("employer");
    if (!j.title.trim()) missing.push("title");
    if (!j.supervisor.trim()) missing.push("supervisor");
    if (!j.start.trim()) missing.push("start date");
    if (!j.current && !j.end.trim()) missing.push("end date (or mark the job current)");
    if (!j.current && !j.reason.trim()) missing.push("reason for leaving");
    if (missing.length > 0) {
      push(
        "C-JOB-ROW",
        "employment",
        "fix",
        `Job ${i + 1} is missing: ${missing.join(", ")}. Every row complete, or delete the row.`,
        j.employer.trim() || undefined,
      );
    }
  });

  if (doc.education.length === 0) {
    push(
      "C-EDUCATION-EMPTY",
      "education",
      "fix",
      "No education is listed. Name the schools and programs you actually attended — a blank section is not an answer.",
    );
  }
  doc.education.forEach((e, i) => {
    const missing: string[] = [];
    if (!e.school.trim()) missing.push("school");
    if (!e.credential.trim()) missing.push("credential");
    if (!e.startYear.trim()) missing.push("start year");
    if (e.completed && !e.endYear.trim()) missing.push("end year");
    if (missing.length > 0) {
      push(
        "C-EDUCATION-ROW",
        "education",
        "fix",
        `Education ${i + 1} is missing: ${missing.join(", ")}. Every row complete, or delete the row.`,
        e.school.trim() || undefined,
      );
    }
  });

  if (!doc.certsNone && doc.certifications.length === 0) {
    push(
      "C-CERTS-UNDECLARED",
      "certifications",
      "fix",
      "The certifications section is undeclared: no certifications are listed, and the “no certifications” box is unchecked. One or the other — a reader cannot guess which.",
    );
  } else if (doc.certsNone && doc.certifications.length > 0) {
    push(
      "C-CERTS-UNDECLARED",
      "certifications",
      "fix",
      "The certifications section contradicts itself: the “no certifications” box is checked, and certifications are listed below it. One or the other — uncheck the box, or remove the rows.",
    );
  }
  doc.certifications.forEach((c) => {
    const missing: string[] = [];
    if (!c.name.trim()) missing.push("name");
    if (!c.issuer.trim()) missing.push("issuing body");
    if (!c.number.trim()) missing.push("credential number");
    if (!c.expiry.trim()) missing.push("expiry");
    if (missing.length > 0) {
      push(
        "C-CERT-ROW",
        "certifications",
        "fix",
        `A certification row is missing: ${missing.join(", ")}. Certifications are evidence: name, issuer, number, expiry.`,
        c.name.trim() || undefined,
      );
    }
  });

  if (doc.references.length < 3) {
    push(
      "C-REFS-FEW",
      "references",
      "fix",
      `${doc.references.length} reference(s) are listed. Three people who know your work, with current contact details, cover the common packet pattern — have them ready before you need them.`,
    );
  }
  doc.references.forEach((r, i) => {
    const missing: string[] = [];
    if (!r.name.trim()) missing.push("name");
    if (!r.relationship.trim()) missing.push("relationship");
    if (!r.yearsKnown.trim()) missing.push("years known");
    if (!r.phone.trim()) missing.push("phone");
    if (!r.email.trim()) missing.push("email");
    if (missing.length > 0) {
      push(
        "C-REF-ROW",
        "references",
        "fix",
        `Reference ${i + 1} is missing: ${missing.join(", ")}. An unreachable reference counts as none.`,
        r.name.trim() || undefined,
      );
    }
  });

  for (const area of DISCLOSURE_AREAS) {
    const d = disclosureOf(doc, area.id);
    if (d.state === "unanswered") {
      push(
        "C-DISC-UNANSWERED",
        "disclosures",
        "fix",
        `The ${area.title.toLowerCase()} disclosure is unanswered. Every area gets an answer — “none” is an answer; a blank is not.`,
      );
    }
  }

  if (!doc.otherInfo.trim() && !doc.nothingFurther) {
    push(
      "C-OTHER-UNANSWERED",
      "other",
      "fix",
      "The Anything else section is unanswered: write what an investigator should hear from you first, or check “nothing further.” An empty page with no check is a blank.",
    );
  }

  /* --- Internal consistency (X- rules, in rule order) --- */

  doc.residences.forEach((r, i) => {
    const from = parseMonth(r.from);
    const to = r.current ? null : parseMonth(r.to);
    if (from !== null && to !== null && to < from) {
      push(
        "X-DATE-ORDER",
        "residences",
        "fix",
        `Residence ${i + 1} ends before it starts (${r.from.trim()} to ${r.to.trim()}). Impossible dates are the first thing an investigator circles — fix whichever date is wrong.`,
        r.address.trim() || undefined,
      );
    }
  });
  doc.jobs.forEach((j, i) => {
    const start = parseMonth(j.start);
    const end = j.current ? null : parseMonth(j.end);
    if (start !== null && end !== null && end < start) {
      push(
        "X-DATE-ORDER",
        "employment",
        "fix",
        `Job ${i + 1} ends before it starts (${j.start.trim()} to ${j.end.trim()}). Impossible dates are the first thing an investigator circles — fix whichever date is wrong.`,
        j.employer.trim() || undefined,
      );
    }
  });
  doc.education.forEach((e, i) => {
    const startYear = parseYear(e.startYear);
    const endYear = parseYear(e.endYear);
    if (startYear !== null && endYear !== null && endYear < startYear) {
      push(
        "X-DATE-ORDER",
        "education",
        "fix",
        `Education ${i + 1} ends before it starts (${e.startYear.trim()} to ${e.endYear.trim()}). Dates get cross-checked — make them agree.`,
        e.school.trim() || undefined,
      );
    }
  });

  const dobMonth = parseMonth(doc.identity.dob);
  if (dobMonth !== null && dobMonth > todayMonth) {
    push(
      "X-DATE-FUTURE",
      "identity",
      "fix",
      `The date of birth on file (${doc.identity.dob.trim()}) is in the future. Check it digit by digit against your ID.`,
      doc.identity.dob.trim(),
    );
  }
  doc.residences.forEach((r, i) => {
    const from = parseMonth(r.from);
    const to = r.current ? null : parseMonth(r.to);
    if ((from !== null && from > todayMonth) || (to !== null && to > todayMonth)) {
      push(
        "X-DATE-FUTURE",
        "residences",
        "fix",
        `Residence ${i + 1} carries a date in the future (${[r.from.trim(), r.current ? "" : r.to.trim()].filter(Boolean).join(" to ")}). A packet dated ahead of today reads as carelessness — fix the date.`,
        r.address.trim() || undefined,
      );
    }
  });
  doc.jobs.forEach((j, i) => {
    const start = parseMonth(j.start);
    const end = j.current ? null : parseMonth(j.end);
    if ((start !== null && start > todayMonth) || (end !== null && end > todayMonth)) {
      push(
        "X-DATE-FUTURE",
        "employment",
        "fix",
        `Job ${i + 1} carries a date in the future (${[j.start.trim(), j.current ? "" : j.end.trim()].filter(Boolean).join(" to ")}). A packet dated ahead of today reads as carelessness — fix the date.`,
        j.employer.trim() || undefined,
      );
    }
  });
  doc.education.forEach((e, i) => {
    const startYear = parseYear(e.startYear);
    const endYear = parseYear(e.endYear);
    if (
      (startYear !== null && startYear > todayYear) ||
      (e.completed && endYear !== null && endYear > todayYear)
    ) {
      push(
        "X-DATE-FUTURE",
        "education",
        "fix",
        `Education ${i + 1} carries a year in the future (${[e.startYear.trim(), e.endYear.trim()].filter(Boolean).join(" to ")}). An expected finish year belongs on a row marked not completed.`,
        e.school.trim() || undefined,
      );
    }
  });

  const sortedResidences = doc.residences
    .map((r) => ({ r, from: parseMonth(r.from), to: r.current ? todayMonth : parseMonth(r.to) }))
    .filter((x): x is { r: PacketResidence; from: number; to: number | null } => x.from !== null)
    .sort((a, b) => a.from - b.from);
  for (let i = 1; i < sortedResidences.length; i++) {
    const prev = sortedResidences[i - 1];
    const curr = sortedResidences[i];
    if (prev.to === null) continue;
    const uncovered = curr.from - prev.to - 1;
    if (uncovered > 3) {
      push(
        "X-RES-GAP",
        "residences",
        "explain",
        `There is a gap of about ${uncovered} months between residences with no address accounting for it. The packet's history is meant to be continuous — add the missing address, or account for the period in the Anything else section.`,
        curr.r.address.trim() || undefined,
      );
    }
  }
  if (sortedResidences.length > 0 && !doc.residences.some((r) => r.current)) {
    const last = sortedResidences[sortedResidences.length - 1];
    if (last.to !== null) {
      const uncovered = todayMonth - last.to - 1;
      if (uncovered > 3) {
        push(
          "X-RES-GAP",
          "residences",
          "explain",
          `The most recent residence on file ended about ${uncovered} months before today, and no current address follows it. Add where you live now, marked current, so the timeline reaches today.`,
          last.r.address.trim() || undefined,
        );
      }
    }
  }

  const sortedJobs = doc.jobs
    .map((j) => ({ j, start: parseMonth(j.start), end: j.current ? todayMonth : parseMonth(j.end) }))
    .filter((x): x is { j: PacketJob; start: number; end: number | null } => x.start !== null)
    .sort((a, b) => a.start - b.start);
  for (let i = 1; i < sortedJobs.length; i++) {
    const prev = sortedJobs[i - 1];
    const curr = sortedJobs[i];
    if (prev.j.current || prev.end === null) continue;
    const uncovered = curr.start - prev.end - 1;
    if (uncovered > 6) {
      push(
        "X-JOB-GAP",
        "employment",
        "explain",
        `There is a gap of about ${uncovered} months between jobs with no job accounting for it. Gaps are facts to account for — school, caregiving, training, the job search — in the Anything else section if no job row holds the account. Explain it here first.`,
        curr.j.employer.trim() || undefined,
      );
    }
  }
  /* Trailing branch (Coordinator cure, 2026-10-19): the same rule
   * covers the stretch from the most recent role's end to today when
   * no job is current. It fires regardless of the Anything else
   * section's state — the accounting's dedicated home is a row
   * covering the period, the same precedent as the practice judge's
   * trailing-gap finding in career.ts. C-JOBS-EMPTY owns the empty
   * case, so this branch requires at least one job. */
  if (doc.jobs.length > 0 && !doc.jobs.some((j) => j.current)) {
    const ends = doc.jobs
      .map((j) => ({ j, end: parseMonth(j.end) }))
      .filter((x): x is { j: PacketJob; end: number } => x.end !== null);
    if (ends.length > 0) {
      const latestEnd = Math.max(...ends.map((x) => x.end));
      const uncovered = todayMonth - latestEnd - 1;
      if (uncovered > 6) {
        const mostRecent = ends.find((x) => x.end === latestEnd);
        push(
          "X-JOB-GAP",
          "employment",
          "explain",
          `Your most recent role ended ${monthYearLabel(latestEnd)}, and no current role follows it — about ${uncovered} months since then carry no job row. The period still has to be accounted for: work, school, caregiving, and the job search itself all count, but the account has to be written down where an investigator will find it. If the period is covered in the Anything else section, make sure that text names the period, so a reader can connect it to this gap.`,
          mostRecent?.j.employer.trim() || undefined,
        );
      }
    }
  }

  for (let i = 1; i < sortedJobs.length; i++) {
    const prev = sortedJobs[i - 1];
    const curr = sortedJobs[i];
    if (prev.end === null) continue;
    const overlap = prev.end - curr.start + 1;
    if (overlap > 1) {
      push(
        "X-OVERLAP-JOB",
        "employment",
        "explain",
        `Two jobs overlap by about ${overlap} months. Overlapping roles happen — a part-time role beside a full-time one, a notice period — so name which it was in a job note or the Anything else section, before an investigator has to ask.`,
        curr.j.employer.trim() || undefined,
      );
    }
  }
  for (let i = 1; i < sortedResidences.length; i++) {
    const prev = sortedResidences[i - 1];
    const curr = sortedResidences[i];
    if (prev.to === null) continue;
    const overlap = prev.to - curr.from + 1;
    if (overlap > 1) {
      push(
        "X-OVERLAP-RES",
        "residences",
        "explain",
        `Two residences overlap by about ${overlap} months. A move explains a short overlap — say so in the later row's note, so the timeline reads as a move rather than a contradiction.`,
        curr.r.address.trim() || undefined,
      );
    }
  }

  for (const area of DISCLOSURE_AREAS) {
    const d = disclosureOf(doc, area.id);
    if (d.state === "disclosed" && !d.explanation.trim()) {
      push(
        "X-DISC-NOEXPL",
        "disclosures",
        "explain",
        `The ${area.title.toLowerCase()} disclosure is disclosed but not yet explained. The explanation is the part that matters: what happened, what changed, and what is true now.`,
        d.summary.trim() || undefined,
      );
    }
  }
  for (const area of DISCLOSURE_AREAS) {
    const d = disclosureOf(doc, area.id);
    if (d.state === "disclosed" && !d.summary.trim()) {
      push(
        "X-DISC-NOSUMMARY",
        "disclosures",
        "fix",
        `The ${area.title.toLowerCase()} disclosure has an explanation but no summary. Lead with the fact itself — what happened, when, and the outcome — then the explanation.`,
        d.explanation.trim() || undefined,
      );
    }
  }

  for (const c of doc.certifications) {
    const exp = parseExpiryMonth(c.expiry);
    if (c.name.trim() && exp !== null && exp < todayMonth) {
      push(
        "X-CERT-EXPIRED",
        "certifications",
        "fix",
        `“${c.name.trim()}” shows an expiry in the past (${c.expiry.trim()}). Renew it, or record it as lapsed — the background stage compares this page against your wallet cards.`,
        c.name.trim(),
      );
    }
  }

  /* --- Section status --- */

  const hasCompletenessFinding = (section: string) =>
    findings.some((f) => f.section === section && f.ruleId.startsWith("C-"));
  const status = (
    section: string,
    hasContent: boolean,
    isComplete: boolean,
    missing: string[],
  ): PacketSectionStatus => ({
    section,
    state: isComplete ? "complete" : hasContent ? "started" : "empty",
    missing: isComplete ? [] : missing,
  });

  const identityHasContent = identityFields.some((f) => doc.identity[f.key].trim());
  const sections: PacketSectionStatus[] = [
    status(
      "identity",
      identityHasContent,
      !hasCompletenessFinding("identity"),
      identityMissing.map((f) => f.label),
    ),
    status(
      "residences",
      doc.residences.length > 0,
      doc.residences.length > 0 && !hasCompletenessFinding("residences"),
      doc.residences.length === 0 ? ["at least one residence"] : ["a complete residence row"],
    ),
    status(
      "employment",
      doc.jobs.length > 0,
      doc.jobs.length > 0 && !hasCompletenessFinding("employment"),
      doc.jobs.length === 0 ? ["at least one job"] : ["a complete job row"],
    ),
    status(
      "education",
      doc.education.length > 0,
      doc.education.length > 0 && !hasCompletenessFinding("education"),
      doc.education.length === 0 ? ["at least one education row"] : ["a complete education row"],
    ),
    status(
      "certifications",
      doc.certsNone || doc.certifications.length > 0,
      !hasCompletenessFinding("certifications") &&
        (doc.certsNone || doc.certifications.length > 0),
      doc.certsNone ? ["a complete certification row"] : ["a certification row, or the “no certifications” declaration"],
    ),
    status(
      "references",
      doc.references.length > 0,
      !hasCompletenessFinding("references"),
      doc.references.length < 3 ? ["three complete references"] : ["a complete reference row"],
    ),
    status(
      "disclosures",
      DISCLOSURE_AREAS.some((a) => disclosureOf(doc, a.id).state !== "unanswered"),
      DISCLOSURE_AREAS.every((a) => disclosureOf(doc, a.id).state !== "unanswered"),
      DISCLOSURE_AREAS.filter((a) => disclosureOf(doc, a.id).state === "unanswered").map(
        (a) => `${a.title.toLowerCase()} answer`,
      ),
    ),
    status(
      "other",
      Boolean(doc.otherInfo.trim() || doc.nothingFurther),
      Boolean(doc.otherInfo.trim() || doc.nothingFurther),
      ["other information, or the “nothing further” check"],
    ),
    status(
      "documents",
      PACKET_DOCUMENTS.some((d) => doc.documents[d.id] === true),
      PACKET_DOCUMENTS.every((d) => doc.documents[d.id] === true),
      PACKET_DOCUMENTS.filter((d) => doc.documents[d.id] !== true).map((d) => d.label),
    ),
  ];

  const complete = sections.filter((s) => s.section !== "documents" && s.state === "complete").length;
  return { sections, findings, completeness: { complete, total: 8 } };
}

/* ------------------------------------------------------------------ */
/* Cross-document checks (member's explicit request only; build       */
/* record §3.5). Runs over the member's OWN resume outline and        */
/* latest practice application. Severity is always "check": the       */
/* finding names the disagreement and asks which document is right.   */
/* ------------------------------------------------------------------ */

const TERMINATION_RE = /terminat|fired|dismissed|asked to resign|let go/i;

export function crossCheckPacket(
  doc: PacketDoc,
  ctx: { resume: ResumeDoc | null; practice: PracticeSubmissionRecord | null },
  today: Date,
): PacketFinding[] {
  const findings: PacketFinding[] = [];
  const todayMonth = today.getFullYear() * 12 + today.getMonth();
  const push = (ruleId: string, section: string, text: string, quote?: string) =>
    findings.push({ ruleId, section, severity: "check", text, quote });
  const resume = ctx.resume;
  const practice = ctx.practice;

  /* K-NAME — legal name agreement, one finding per mismatched source. */
  const packetName = normName(doc.identity.legalName);
  if (packetName) {
    if (resume && resume.outline.fullName.trim() && normName(resume.outline.fullName) !== packetName) {
      push(
        "K-NAME",
        "identity",
        `The packet's legal name (“${doc.identity.legalName.trim()}”) and the resume's name (“${resume.outline.fullName.trim()}”) do not match. One spelling, the one on your ID, belongs on every document — check which one is wrong and fix it there.`,
        resume.outline.fullName.trim(),
      );
    }
    if (practice && practice.answers.legalName.trim() && normName(practice.answers.legalName) !== packetName) {
      push(
        "K-NAME",
        "identity",
        `The packet's legal name (“${doc.identity.legalName.trim()}”) and the practice application's legal name (“${practice.answers.legalName.trim()}”) do not match. One spelling, the one on your ID, belongs on every document — check which one is wrong and fix it there.`,
        practice.answers.legalName.trim(),
      );
    }
  }

  /* K-CERT-MISSING + K-CERT-EXPIRY — packet vs resume outline. */
  if (resume) {
    const resumeCerts = resume.outline.certifications.filter((c) => c.name.trim());
    const seenMissing = new Set<string>();
    for (const c of doc.certifications) {
      const key = normKey(c.name);
      if (!key || seenMissing.has(`packet:${key}`)) continue;
      if (!resumeCerts.some((r) => normKey(r.name) === key)) {
        seenMissing.add(`packet:${key}`);
        push(
          "K-CERT-MISSING",
          "certifications",
          `“${c.name.trim()}” is listed in the packet but not in the resume outline's certifications. The two documents get compared — add it to the resume, or remove it from the packet if it is recorded in error.`,
          c.name.trim(),
        );
      }
    }
    for (const c of resumeCerts) {
      const key = normKey(c.name);
      if (!key || seenMissing.has(`resume:${key}`)) continue;
      if (!doc.certifications.some((p) => normKey(p.name) === key)) {
        seenMissing.add(`resume:${key}`);
        push(
          "K-CERT-MISSING",
          "certifications",
          `“${c.name.trim()}” is listed in the resume outline's certifications but not in the packet. The two documents get compared — add it to the packet, or remove it from the resume if it is recorded in error.`,
          c.name.trim(),
        );
      }
    }
    for (const c of doc.certifications) {
      const key = normKey(c.name);
      if (!key) continue;
      const match = resumeCerts.find((r) => normKey(r.name) === key);
      if (!match) continue;
      const packetExp = parseExpiryMonth(c.expiry);
      const resumeExp = parseExpiryMonth(match.expiry);
      if (packetExp !== null && resumeExp !== null && packetExp !== resumeExp) {
        push(
          "K-CERT-EXPIRY",
          "certifications",
          `“${c.name.trim()}” carries different expiries: the packet says ${c.expiry.trim()}, the resume says ${match.expiry.trim()}. Check the card itself and make both documents match it.`,
          c.name.trim(),
        );
      }
    }
  }

  /* K-JOB-MISSING + K-JOB-DATES — packet vs practice application. */
  if (practice) {
    const practiceJobs = practice.answers.jobs.filter((j) => j.employer.trim());
    const seenMissing = new Set<string>();
    for (const j of doc.jobs) {
      const key = normKey(j.employer);
      if (!key || seenMissing.has(`packet:${key}`)) continue;
      if (!practiceJobs.some((p) => normKey(p.employer) === key)) {
        seenMissing.add(`packet:${key}`);
        push(
          "K-JOB-MISSING",
          "employment",
          `“${j.employer.trim()}” is listed in the packet's employment history but not in the practice application's jobs. Check which document is right — an employer present in one history and absent from the other is exactly the kind of mismatch a checker asks about.`,
          j.employer.trim(),
        );
      }
    }
    for (const j of practiceJobs) {
      const key = normKey(j.employer);
      if (!key || seenMissing.has(`practice:${key}`)) continue;
      if (!doc.jobs.some((p) => normKey(p.employer) === key)) {
        seenMissing.add(`practice:${key}`);
        push(
          "K-JOB-MISSING",
          "employment",
          `“${j.employer.trim()}” is listed in the practice application's jobs but not in the packet's employment history. Check which document is right — an employer present in one history and absent from the other is exactly the kind of mismatch a checker asks about.`,
          j.employer.trim(),
        );
      }
    }
    const seenDates = new Set<string>();
    for (const j of doc.jobs) {
      const key = normKey(j.employer);
      if (!key || seenDates.has(key)) continue;
      const match = practiceJobs.find((p) => normKey(p.employer) === key);
      if (!match) continue;
      seenDates.add(key);
      const packetStart = parseMonth(j.start);
      const practiceStart = parseMonth(match.start);
      const packetEnd = j.current ? todayMonth : parseMonth(j.end);
      const practiceEnd = match.current ? todayMonth : parseMonth(match.end);
      const startDiffers = packetStart !== null && practiceStart !== null && packetStart !== practiceStart;
      const endDiffers = packetEnd !== null && practiceEnd !== null && packetEnd !== practiceEnd;
      if (startDiffers || endDiffers) {
        push(
          "K-JOB-DATES",
          "employment",
          `“${j.employer.trim()}” carries different dates: the packet says ${[j.start.trim(), j.current ? "current" : j.end.trim()].filter(Boolean).join(" to ")}, the practice application says ${[match.start.trim(), match.current ? "current" : match.end.trim()].filter(Boolean).join(" to ")}. Check your own records and make both documents match them.`,
          j.employer.trim(),
        );
      }
    }

    /* K-TERM — the termination contradiction, in its two directions.
     * A termination disclosed in BOTH documents is no contradiction;
     * a termination recorded in one while the other answers the
     * disclosure question “no” — or carries no trace of it — is. */
    const packetTermJob = doc.jobs.find((j) => TERMINATION_RE.test(j.reason ?? ""));
    if (practice.answers.terminated === false && packetTermJob) {
      push(
        "K-TERM",
        "disclosures",
        `The packet records a job ending this way — “${packetTermJob.reason.trim()}” at “${packetTermJob.employer.trim()}” — while the practice application answers the termination question “No.” That contradiction, not the ending itself, is the problem. Disclosure beats discovery: fix the answer that is wrong.`,
        packetTermJob.reason.trim(),
      );
    } else {
      const practiceTermJob = practice.answers.jobs.find((j) => TERMINATION_RE.test(j.reason ?? ""));
      const legal = disclosureOf(doc, "legal");
      if (practiceTermJob && !packetTermJob && legal.state === "none") {
        push(
          "K-TERM",
          "disclosures",
          `The practice application records a job ending this way — “${practiceTermJob.reason.trim()}” at “${practiceTermJob.employer.trim()}” — while the packet's legal & conduct disclosure answers “none” and no packet job records that ending. That contradiction, not the ending itself, is the problem. Disclosure beats discovery: fix the document that is wrong.`,
          practiceTermJob.reason.trim(),
        );
      }
    }
  }

  return findings;
}

/* ------------------------------------------------------------------ */
/* The worksheet — the member's preparation output, assembled in      */
/* packet order. Plain text, no markdown; the member prints or       */
/* copies it from their own browser.                                  */
/* ------------------------------------------------------------------ */

const SEVERITY_LABELS: Record<PacketFindingSeverity, string> = {
  fix: "FIX",
  explain: "EXPLAIN",
  check: "CHECK",
};

export function packetWorksheet(
  doc: PacketDoc,
  report: PacketReport,
  cross: PacketFinding[],
  today: Date,
): string {
  const lines: string[] = [];
  const prepared = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const blank = (s: string) => (s.trim() ? s.trim() : "(blank)");
  const range = (from: string, to: string, current: boolean) =>
    `${blank(from)} to ${current ? "Present" : blank(to)}`;

  lines.push(doc.identity.legalName.trim() || "Unnamed packet");
  lines.push("Background packet worksheet");
  lines.push(`Prepared ${prepared}`);
  lines.push("Disclosure beats discovery: a fact you surface, with context, is a conversation.");
  lines.push("");

  lines.push("IDENTITY & CONTACT");
  lines.push(`Legal name: ${blank(doc.identity.legalName)}`);
  lines.push(`Other names used: ${blank(doc.identity.otherNames)}`);
  lines.push(`Email: ${blank(doc.identity.email)}`);
  lines.push(`Phone: ${blank(doc.identity.phone)}`);
  lines.push(`City: ${blank(doc.identity.city)}`);
  lines.push(`State: ${blank(doc.identity.state)}`);
  lines.push(`Date of birth: ${blank(doc.identity.dob)}`);
  lines.push("");

  lines.push("RESIDENCES");
  if (doc.residences.length === 0) lines.push("(none listed)");
  doc.residences.forEach((r, i) => {
    lines.push(
      `${i + 1}. ${blank(r.address)}, ${blank(r.city)}, ${blank(r.state)} — ${range(r.from, r.to, r.current)}${r.note.trim() ? ` — Note: ${r.note.trim()}` : ""}`,
    );
  });
  lines.push("");

  lines.push("EMPLOYMENT");
  if (doc.jobs.length === 0) lines.push("(none listed)");
  doc.jobs.forEach((j, i) => {
    lines.push(
      `${i + 1}. ${blank(j.title)} — ${blank(j.employer)} — ${range(j.start, j.end, j.current)} — Supervisor: ${blank(j.supervisor)}${j.current ? "" : ` — Reason for leaving: ${blank(j.reason)}`}`,
    );
  });
  lines.push("");

  lines.push("EDUCATION & TRAINING");
  if (doc.education.length === 0) lines.push("(none listed)");
  doc.education.forEach((e, i) => {
    lines.push(
      `${i + 1}. ${blank(e.credential)} — ${blank(e.school)} — ${blank(e.startYear)} to ${blank(e.endYear)} — ${e.completed ? "Completed" : "In progress"}`,
    );
  });
  lines.push("");

  lines.push("CERTIFICATIONS");
  if (doc.certsNone) lines.push("No certifications declared.");
  else if (doc.certifications.length === 0) lines.push("(none listed)");
  doc.certifications.forEach((c, i) => {
    lines.push(
      `${i + 1}. ${blank(c.name)} — ${blank(c.issuer)} — No. ${blank(c.number)} — expires ${blank(c.expiry)}`,
    );
  });
  lines.push("");

  lines.push("REFERENCES");
  if (doc.references.length === 0) lines.push("(none listed)");
  doc.references.forEach((r, i) => {
    lines.push(
      `${i + 1}. ${blank(r.name)} — ${blank(r.relationship)} — known ${blank(r.yearsKnown)} years — ${blank(r.phone)} — ${blank(r.email)}`,
    );
  });
  lines.push("");

  lines.push("DISCLOSURES");
  for (const area of DISCLOSURE_AREAS) {
    const d = disclosureOf(doc, area.id);
    if (d.state === "unanswered") lines.push(`${area.title}: Unanswered`);
    else if (d.state === "none") lines.push(`${area.title}: None`);
    else {
      lines.push(`${area.title}: Disclosed — ${blank(d.summary)}`);
      lines.push(`Explanation: ${blank(d.explanation)}`);
    }
  }
  lines.push("");

  lines.push("ANYTHING ELSE");
  if (doc.otherInfo.trim()) lines.push(doc.otherInfo.trim());
  else if (doc.nothingFurther) lines.push("Nothing further.");
  else lines.push("(blank)");
  lines.push("");

  lines.push("DOCUMENT CHECKLIST (gathered in hand — nothing is uploaded)");
  for (const def of PACKET_DOCUMENTS) {
    lines.push(`${doc.documents[def.id] === true ? "[x]" : "[ ]"} ${def.label}`);
  }
  lines.push("");

  lines.push("BEFORE YOU FILE — findings");
  const all = [...report.findings, ...cross];
  if (all.length === 0) {
    lines.push(
      "No findings from the checks. Read each answer once more against your own records before you file — the checks compare what is written here, and only you hold the records.",
    );
  } else {
    for (const f of all) {
      lines.push(`- [${SEVERITY_LABELS[f.severity]}] (${f.section}) ${f.text}`);
    }
  }
  lines.push("");
  lines.push(
    "This worksheet is preparation only. It is not a background investigation and it is not legal advice. Departments vary, and states set their own rules — the department's own form governs your process.",
  );
  return lines.join("\n");
}
