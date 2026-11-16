"use strict";
/**
 * Career tools — the pure layer (Career Path Deep Build, 2026-10-19).
 *
 * Everything in this file is deterministic and side-effect free: the
 * published resume rubric (written once, used by the self-check AND the
 * AI review, per the profile-enrichment design E5), the guided outline
 * schema, the deterministic rubric checks that run over a member's own
 * resume text, and the practice-application judge.
 *
 * THE JUDGING LAW (Eric's outcome ladder, 2026-10-19): a practice
 * verdict — "Missed the list" · "On the waitlist" · "You got an
 * interview" — is set ONLY by the rubric rules in this file. Same
 * answers + same date → same band, always. AI never sets or moves a
 * band; it is not in this file at all.
 *
 * PRIVACY: nothing here logs, stores, or transmits. Callers own the
 * member's text; this module only computes over what it is handed.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.BANNED_OUTCOME_PATTERNS = exports.FIELD_CLASSES = exports.WAITLIST_MAX_SCORE = exports.BAND_LABELS = exports.EMPTY_PRACTICE = exports.EMPTY_RESUME_DOC = exports.EMPTY_OUTLINE = exports.RESUME_RUBRIC = void 0;
exports.resumeTextOf = resumeTextOf;
exports.sanitizeResumeDoc = sanitizeResumeDoc;
exports.checkResumeText = checkResumeText;
exports.sanitizePracticeAnswers = sanitizePracticeAnswers;
exports.isEmptyPracticeAnswers = isEmptyPracticeAnswers;
exports.judgeApplicationCore = judgeApplicationCore;
exports.judgePracticeApplication = judgePracticeApplication;
exports.bannedOutcomeHits = bannedOutcomeHits;
exports.validateAiFindings = validateAiFindings;
exports.RESUME_RUBRIC = [
    {
        id: "credentials-as-evidence",
        title: "Credentials presented like evidence",
        lookFor: "Every certification named with its issuing body, credential number, and expiry — current first, and nothing expired presented as current. Your resume, your wallet cards, and your story have to tell the same facts; the background investigation will compare them.",
        goodExample: "“EMT — National Registry of EMTs, No. E0000000, expires 03/2028 · Firefighter I — State Fire Marshal's Office / IFSAC, 2024.” Issuer, number, and date a reader can verify.",
        weakExample: "“Certified EMT and firefighter.” No issuer, no number, no dates — nothing a reader can check, and nothing that survives comparison with the packet.",
    },
    {
        id: "department-language",
        title: "Experience in department language",
        lookFor: "Roles you actually held, the apparatus and call types you actually worked, quantified where you honestly can — calls run, students taught, inspections completed. Plain department language, no inflation.",
        goodExample: "“Firefighter/EMT, District 7 — engine and aid car rotations; ~900 calls/yr incl. structure, EMS, and MVA response; apparatus checks and station duties.”",
        weakExample: "“Responsible for various emergency tasks and helping the team.” No role, no apparatus, no scale — a reader learns nothing.",
    },
    {
        id: "education-training",
        title: "Education and training actually held",
        lookFor: "Degrees, academy completions, and training you actually finished — school, credential, year. Training in progress is labeled in progress; planned training is not listed as held.",
        goodExample: "“AAS, Fire Science — Community College, 2025 · State Fire Academy — Class of 2023 (280 hrs).”",
        weakExample: "“Studied fire science; various certifications.” Which school, which credential, which year — all missing.",
    },
    {
        id: "built-for-the-reader",
        title: "Built for the real reader",
        lookFor: "Two readers: an HR screening (often software first) and a chief's 90-second skim. One to two pages, reverse-chronological, clean headings a parser can read, consistent dates — and no photo on the resume.",
        goodExample: "Two pages, certifications first, the same date format throughout, headings a screening tool can parse, nothing a skim can't find in ninety seconds.",
        weakExample: "Four pages, three date formats, a photo in the header, the newest job buried under the oldest. Both readers give up.",
    },
    {
        id: "titles-earned",
        title: "Titles actually earned",
        lookFor: "“Acting Captain” only if you served acting. “Lead” only if the role was yours. A title the background stage can't verify costs more than the title was ever worth.",
        goodExample: "“Acting Captain (fill-in, 2024) — served 14 shifts as company officer during vacancy.” The title and the evidence for it, together.",
        weakExample: "“Captain” for a firefighter who occasionally rode the seat. One phone call in the background stage ends that story.",
    },
    {
        id: "story-match",
        title: "The resume is your spoken story",
        lookFor: "The oral board will walk your resume line by line. If you can't say it out loud, in order, with the dates matching — it doesn't belong on the page yet.",
        goodExample: "Every line is a story the candidate can tell for two minutes without checking the paper — because it happened, in that order.",
        weakExample: "A line copied from a job posting the candidate has to be reminded they wrote. The panel hears it immediately.",
    },
];
exports.EMPTY_OUTLINE = {
    fullName: "",
    cityState: "",
    phone: "",
    email: "",
    certifications: [],
    experience: [],
    education: [],
    training: "",
    skills: "",
};
exports.EMPTY_RESUME_DOC = {
    outline: exports.EMPTY_OUTLINE,
    draftText: "",
    selfCheck: { ratings: {}, fixList: "" },
    updatedAt: "",
};
/** Assemble the plain text a review reads: the member's pasted draft
 *  when they provided one, otherwise the outline rendered as text.
 *  The choice is reported so the surface can print what was reviewed. */
function resumeTextOf(doc) {
    const draft = (doc.draftText ?? "").trim();
    if (draft)
        return { text: draft, source: "draft" };
    const o = doc.outline;
    const lines = [];
    if (o.fullName)
        lines.push(o.fullName);
    if (o.cityState)
        lines.push(o.cityState);
    if (o.phone || o.email)
        lines.push([o.phone, o.email].filter(Boolean).join(" · "));
    if (o.certifications.length) {
        lines.push("", "CERTIFICATIONS");
        for (const c of o.certifications) {
            lines.push([c.name, c.issuer, c.number ? `No. ${c.number}` : "", c.expiry ? `expires ${c.expiry}` : ""]
                .filter(Boolean)
                .join(" — "));
        }
    }
    if (o.experience.length) {
        lines.push("", "EXPERIENCE");
        for (const j of o.experience) {
            lines.push([j.title, j.org, [j.start, j.end].filter(Boolean).join(" – ")].filter(Boolean).join(" — "));
            for (const b of (j.bullets ?? "").split("\n"))
                if (b.trim())
                    lines.push(`• ${b.trim()}`);
        }
    }
    if (o.education.length) {
        lines.push("", "EDUCATION");
        for (const e of o.education) {
            lines.push([e.credential, e.school, e.year].filter(Boolean).join(" — "));
        }
    }
    if ((o.training ?? "").trim())
        lines.push("", "TRAINING", o.training.trim());
    if ((o.skills ?? "").trim())
        lines.push("", "SKILLS & APPARATUS", o.skills.trim());
    return { text: lines.join("\n"), source: "outline" };
}
/* Sanitizers — unknown keys dropped, every string capped, arrays
 * capped. Returns null only when the payload is not an object at all. */
const cap = (v, n) => typeof v === "string" ? v.trim().slice(0, n) : "";
const capList = (v, n, f) => Array.isArray(v) ? v.slice(0, n).map(f) : [];
function sanitizeResumeDoc(input) {
    if (typeof input !== "object" || input === null)
        return null;
    const raw = input;
    const o = (typeof raw.outline === "object" && raw.outline !== null ? raw.outline : {});
    const sc = (typeof raw.selfCheck === "object" && raw.selfCheck !== null ? raw.selfCheck : {});
    const ratings = {};
    if (typeof sc.ratings === "object" && sc.ratings !== null) {
        for (const item of exports.RESUME_RUBRIC) {
            const r = sc.ratings[item.id];
            if (r === "have" || r === "partial" || r === "missing")
                ratings[item.id] = r;
        }
    }
    return {
        outline: {
            fullName: cap(o.fullName, 120),
            cityState: cap(o.cityState, 120),
            phone: cap(o.phone, 40),
            email: cap(o.email, 120),
            certifications: capList(o.certifications, 12, (x) => {
                const c = (x ?? {});
                return {
                    name: cap(c.name, 120),
                    issuer: cap(c.issuer, 120),
                    number: cap(c.number, 60),
                    expiry: cap(c.expiry, 20),
                };
            }),
            experience: capList(o.experience, 10, (x) => {
                const j = (x ?? {});
                return {
                    title: cap(j.title, 120),
                    org: cap(j.org, 120),
                    start: cap(j.start, 20),
                    end: cap(j.end, 20),
                    bullets: cap(j.bullets, 2000),
                };
            }),
            education: capList(o.education, 8, (x) => {
                const e = (x ?? {});
                return { school: cap(e.school, 120), credential: cap(e.credential, 120), year: cap(e.year, 20) };
            }),
            training: cap(o.training, 2000),
            skills: cap(o.skills, 2000),
        },
        draftText: cap(raw.draftText, 20000),
        selfCheck: { ratings, fixList: cap(sc.fixList, 4000) },
        updatedAt: "",
    };
}
/** Expiry mentions in a certification line, in either order the
 *  formats actually arrive: "expires 03/2028" (pasted drafts) and
 *  "expires 2028-03" (the outline builder's YYYY-MM fields), plus a
 *  bare date anywhere in the line as a fallback. Returns {month, year}
 *  or null when the line carries no parseable expiry. */
function expiryInLine(line) {
    const anchored = /(?:expires?|exp\.?|through|valid to)\s*:?\s*(?:(\d{1,2})[/-](\d{4})|(\d{4})-(\d{1,2}))/i.exec(line);
    if (anchored) {
        if (anchored[1])
            return { month: Number(anchored[1]), year: Number(anchored[2]) };
        return { month: Number(anchored[4]), year: Number(anchored[3]) };
    }
    const ym = /(\d{4})-(\d{1,2})\b/.exec(line);
    if (ym)
        return { month: Number(ym[2]), year: Number(ym[1]) };
    const my = /\b(\d{1,2})\/(\d{4})\b/.exec(line);
    if (my)
        return { month: Number(my[1]), year: Number(my[2]) };
    // A bare year range ("Certified EMT 2019-2024", the recheck's probe):
    // the end year is the expiry the line claims — December of that year.
    const range = /(\d{4})\s*[-–]\s*(\d{4})\b/.exec(line);
    if (range)
        return { month: 12, year: Number(range[2]) };
    return null;
}
function checkResumeText(text, today) {
    const findings = [];
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const approxPages = Math.max(1, Math.round(wordCount / 550));
    const certStart = lines.findIndex((l) => /^certifications?$/i.test(l));
    const expStart = lines.findIndex((l) => /^experience$/i.test(l));
    const eduStart = lines.findIndex((l) => /^education$/i.test(l));
    const certLines = certStart >= 0
        ? lines.slice(certStart + 1, expStart > certStart ? expStart : eduStart > certStart ? eduStart : undefined).filter((l) => !/^[A-Z &]+$/.test(l))
        : lines.filter((l) => /(no\.|expires|ifsac|nremt|icc|nfpa)/i.test(l));
    const expiredCertLines = [];
    let certsMissingIssuerOrExpiry = 0;
    for (const line of certLines) {
        const exp = expiryInLine(line);
        if (exp &&
            (exp.year < today.getFullYear() ||
                (exp.year === today.getFullYear() && exp.month < today.getMonth() + 1))) {
            expiredCertLines.push(line);
        }
        if (!exp || !/(no\.|#|ifsac|nremt|icc|nfpa|registry|marshal|board|state|association)/i.test(line)) {
            certsMissingIssuerOrExpiry++;
        }
    }
    const bullets = lines.filter((l) => l.startsWith("•"));
    const quantifiedBullets = bullets.filter((l) => /\d/.test(l)).length;
    const hasExperience = expStart >= 0 || bullets.length > 0;
    const hasEducation = eduStart >= 0 || /(college|university|academy|school|aas|bs\b|degree)/i.test(text);
    const mentionsPhoto = /\b(photo|photograph|headshot|picture of (me|myself))\b/i.test(text);
    /* Rubric 1 — credentials as evidence */
    if (certLines.length === 0) {
        findings.push({
            rubricId: "credentials-as-evidence",
            kind: "fix",
            text: "No certifications section was found. Certifications go first on a fire-service resume — name each one with its issuing body, credential number, and expiry.",
            section: "certifications",
        });
    }
    else {
        if (certsMissingIssuerOrExpiry > 0) {
            findings.push({
                rubricId: "credentials-as-evidence",
                kind: "fix",
                text: `${certsMissingIssuerOrExpiry} certification line(s) are missing an issuing body, a credential number, or an expiry. A reader has to be able to verify every line.`,
                quote: certLines.find((l) => !/(no\.|#)/i.test(l)) ?? certLines[0],
            });
        }
        else {
            findings.push({
                rubricId: "credentials-as-evidence",
                kind: "strength",
                text: "Your certification lines carry issuer and expiry detail — the evidence format readers check first.",
                quote: certLines[0],
            });
        }
        for (const line of expiredCertLines) {
            findings.push({
                rubricId: "credentials-as-evidence",
                kind: "fix",
                text: "This certification shows an expiry in the past. Renew it, or mark it expired — nothing expired may be presented as current.",
                quote: line,
            });
        }
    }
    /* Rubric 2 — department language */
    if (!hasExperience) {
        findings.push({
            rubricId: "department-language",
            kind: "fix",
            text: "No experience section was found. List the roles you actually held — department or organization, dates, and the work itself in department language.",
            section: "experience",
        });
    }
    else if (bullets.length > 0 && quantifiedBullets === 0) {
        findings.push({
            rubricId: "department-language",
            kind: "fix",
            text: "Your experience bullets carry no numbers. Where you honestly can, quantify: calls run, students taught, inspections completed, crew size.",
            quote: bullets[0],
        });
    }
    else if (quantifiedBullets > 0) {
        findings.push({
            rubricId: "department-language",
            kind: "strength",
            text: "Some experience lines are quantified — that's the scale information a chief's skim is looking for.",
            quote: bullets.find((l) => /\d/.test(l)),
        });
    }
    /* Rubric 3 — education & training actually held */
    if (!hasEducation) {
        findings.push({
            rubricId: "education-training",
            kind: "fix",
            text: "No education or academy entry was found. List what you actually finished — school, credential, year — and label anything in progress as in progress.",
            section: "education",
        });
    }
    /* Rubric 4 — built for the real reader */
    if (approxPages > 2) {
        findings.push({
            rubricId: "built-for-the-reader",
            kind: "fix",
            text: `At roughly ${wordCount} words this reads long — about ${approxPages} pages. The standard is one to two pages a chief can skim in ninety seconds.`,
            section: "whole document",
        });
    }
    if (mentionsPhoto) {
        findings.push({
            rubricId: "built-for-the-reader",
            kind: "fix",
            text: "Your text mentions a photo. The rubric is plain: no photo on the resume.",
            quote: lines.find((l) => /\b(photo|photograph|headshot|picture of (me|myself))\b/i.test(l)),
        });
    }
    return {
        facts: {
            wordCount,
            approxPages,
            certLines: certLines.length,
            certsMissingIssuerOrExpiry,
            expiredCertLines,
            hasExperience,
            experienceBullets: bullets.length,
            quantifiedBullets,
            hasEducation,
            mentionsPhoto,
        },
        findings,
    };
}
exports.EMPTY_PRACTICE = {
    legalName: "",
    email: "",
    phone: "",
    city: "",
    state: "",
    dob: "",
    licenseState: "",
    licenseClass: "",
    authorizedToWork: null,
    over18: null,
    hasLicense: null,
    educationLevel: "",
    school: "",
    gradYear: "",
    noCerts: false,
    certs: [],
    jobs: [],
    gapExplanation: "",
    terminated: null,
    terminatedExplanation: "",
    violations: "",
    references: [],
    attested: false,
    signatureName: "",
    signedDate: "",
};
function sanitizePracticeAnswers(input) {
    if (typeof input !== "object" || input === null)
        return null;
    const r = input;
    const tri = (v) => (v === true ? true : v === false ? false : null);
    return {
        legalName: cap(r.legalName, 120),
        // Lane D structured field: emitted only when the caller actually
        // set it, so practice-tool records (which never set it) keep
        // their exact pre-Lane-D shape.
        ...(typeof r.priorNames === "string" && r.priorNames.trim()
            ? { priorNames: cap(r.priorNames, 200) }
            : {}),
        email: cap(r.email, 120),
        phone: cap(r.phone, 40),
        city: cap(r.city, 80),
        state: cap(r.state, 40),
        dob: cap(r.dob, 20),
        licenseState: cap(r.licenseState, 40),
        licenseClass: cap(r.licenseClass, 40),
        authorizedToWork: tri(r.authorizedToWork),
        over18: tri(r.over18),
        hasLicense: tri(r.hasLicense),
        educationLevel: cap(r.educationLevel, 60),
        school: cap(r.school, 120),
        gradYear: cap(r.gradYear, 20),
        noCerts: r.noCerts === true,
        certs: capList(r.certs, 10, (x) => {
            const c = (x ?? {});
            return { name: cap(c.name, 120), issuer: cap(c.issuer, 120), expiry: cap(c.expiry, 20) };
        }),
        jobs: capList(r.jobs, 8, (x) => {
            const j = (x ?? {});
            return {
                employer: cap(j.employer, 120),
                title: cap(j.title, 120),
                start: cap(j.start, 20),
                end: cap(j.end, 20),
                current: j.current === true,
                reason: cap(j.reason, 300),
                // Lane D structured field: emitted only when checked, so
                // rows that never set it keep their exact pre-Lane-D shape.
                ...(j.roleTemporary === true ? { roleTemporary: true } : {}),
            };
        }),
        gapExplanation: cap(r.gapExplanation, 1500),
        terminated: tri(r.terminated),
        terminatedExplanation: cap(r.terminatedExplanation, 1500),
        violations: cap(r.violations, 1000),
        references: capList(r.references, 5, (x) => {
            const p = (x ?? {});
            return { name: cap(p.name, 120), relationship: cap(p.relationship, 80), contact: cap(p.contact, 120) };
        }),
        attested: r.attested === true,
        signatureName: cap(r.signatureName, 120),
        signedDate: cap(r.signedDate, 20),
    };
}
/**
 * The emptiness gate (Stage 7 cure, 2026-10-22 — Error Hunt Lane 2 /
 * doors+guardrails finisher): a sanitized application is EMPTY when
 * every scalar field is blank (whitespace counts as blank), every
 * tri-state is unanswered (null — an answered "false" is content),
 * no job / cert / reference row carries any content, the applicant
 * has not attested, and the no-certs declaration is unchecked. Any
 * single content signal — a name alone, one real field, the
 * attestation alone — defeats emptiness and the submission is judged
 * on its merits (a thin application earns its honest verdict; it is
 * the NOTHING application that must never be judged, stored as a
 * verdict, or allowed to consume a Get Hired run). Enforced at both
 * judging doors: POST /api/career/practice-application and the Get
 * Hired run submit. Draft autosave is NOT gated — a blank draft is a
 * draft; only judging and consuming refuse.
 */
function isEmptyPracticeAnswers(a) {
    const blank = (s) => (s ?? "").trim() === "";
    const scalars = [
        a.legalName,
        a.priorNames,
        a.email,
        a.phone,
        a.city,
        a.state,
        a.dob,
        a.licenseState,
        a.licenseClass,
        a.educationLevel,
        a.school,
        a.gradYear,
        a.gapExplanation,
        a.terminatedExplanation,
        a.violations,
        a.signatureName,
        a.signedDate,
    ];
    if (scalars.some((s) => !blank(s)))
        return false;
    if (a.authorizedToWork !== null || a.over18 !== null || a.hasLicense !== null || a.terminated !== null)
        return false;
    if (a.attested)
        return false;
    if (a.noCerts)
        return false;
    const certHasContent = a.certs.some((c) => !blank(c.name) || !blank(c.issuer) || !blank(c.expiry));
    const jobHasContent = a.jobs.some((j) => !blank(j.employer) ||
        !blank(j.title) ||
        !blank(j.start) ||
        !blank(j.end) ||
        !blank(j.reason) ||
        j.current ||
        j.roleTemporary === true);
    const referenceHasContent = a.references.some((r) => !blank(r.name) || !blank(r.relationship) || !blank(r.contact));
    return !certHasContent && !jobHasContent && !referenceHasContent;
}
exports.BAND_LABELS = {
    missed: "Missed the list",
    waitlist: "On the waitlist",
    interview: "You got an interview",
};
/** Band thresholds — named constants, pinned by fixtures. */
exports.WAITLIST_MAX_SCORE = 6;
const parseDate = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((s ?? "").trim());
    if (!m)
        return null;
    const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    return Number.isNaN(d.getTime()) ? null : d;
};
const parseMonth = (s) => {
    const m = /^(\d{4})-(\d{2})$/.exec((s ?? "").trim());
    if (!m)
        return null;
    return Number(m[1]) * 12 + (Number(m[2]) - 1);
};
const normName = (s) => (s ?? "").toLowerCase().replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
const TERMINATION_RE = /terminat|fired|dismissed|asked to resign|let go/i;
exports.FIELD_CLASSES = {
    A: "Completeness",
    B: "Eligibility facts",
    C: "Consistency",
    D: "Instruction-following",
    E: "Red-flag handling",
};
/* Did the candidate disclose THIS cert's lapse in their own words    */
/* somewhere on the form? (Fix 2 LOW (a), Oct 20, 2026 — panel E-7:  */
/* the expiry firing accused a candidate who had disclosed the      */
/* lapse twice of presenting the cert "as current.") Disclosure =   */
/* lapse language (expired / lapsed / recertification / renewal) in */
/* an explanation field, tied to this credential — by its name or   */
/* by the word certification/credential itself. The fact stays a     */
/* Class B eligibility major either way; only the accusation         */
/* changes: a disclosed lapse is recorded as disclosed.              */
function certLapseDisclosed(a, certName) {
    const text = [
        a.gapExplanation,
        a.terminatedExplanation,
        a.violations,
        ...a.jobs.map((j) => j.reason ?? ""),
    ]
        .join(" ")
        .toLowerCase();
    if (!/expir|laps|recertif|renew/.test(text))
        return false;
    const nameTokens = (certName ?? "").toLowerCase().split(/[^a-z]+/).filter((t) => t.length >= 3);
    return nameTokens.some((t) => text.includes(t)) || /certificat|credential/.test(text);
}
function judgeApplicationCore(a, today) {
    const blockers = [];
    const corrections = [];
    const blocker = (field, fieldClass, text) => blockers.push({ field, severity: "blocker", text, fieldClass });
    const major = (field, fieldClass, text) => corrections.push({ field, severity: "major", text, fieldClass });
    const minor = (field, fieldClass, text) => corrections.push({ field, severity: "minor", text, fieldClass });
    const todayUTC = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
    const dob = parseDate(a.dob);
    const signed = parseDate(a.signedDate);
    /* --- Blockers: the candidacy ends at screening, as answered. --- */
    if (!a.legalName || !a.email || !a.phone || !a.city || !a.state || !a.dob) {
        blocker("identity", "A", "A required identity field is blank — full legal name, email, phone, city, state, and date of birth all have to be there. Screening stops at the first blank box.");
    }
    if (!a.attested) {
        blocker("attestation", "A", "The attestation is unchecked. An unsigned application is an incomplete application — it is not read further.");
    }
    if (a.signatureName && a.legalName && normName(a.signatureName) !== normName(a.legalName)) {
        blocker("signature", "C", "The signature name doesn't match the legal name at the top. On a real application that mismatch reads as carelessness at best.");
    }
    if (!a.signatureName) {
        blocker("signature", "A", "The application isn't signed — type your full legal name as your signature.");
    }
    if (a.authorizedToWork === false) {
        blocker("eligibility", "B", "You answered No to legally authorized to work. As answered, a real process ends here — if that's a mistake, fix the answer; if it's accurate, it has to be resolved before any application matters.");
    }
    // CANONICAL RETENTION (Get Hired Entrance port, 2026-10-22): the
    // branch core dropped this blocker; canonical's judge has always
    // fired it and canonical's rails fixture "missed-over18-answered-no"
    // pins it. Kept, classed B (the same eligibility fact as the
    // under-18-at-signing blocker below).
    if (a.over18 === false) {
        blocker("eligibility", "B", "You answered No to “18 years of age or older.” As answered, a real process ends here — screeners read the checkbox, not the birthdate next to it. If that's a mistake, fix the answer; departments hire adults for these roles.");
    }
    if (dob && signed) {
        const ageAtSigning = (signed.getTime() - dob.getTime()) / (365.25 * 24 * 3600 * 1000);
        if (ageAtSigning < 18 && a.over18 === true) {
            blocker("eligibility", "C", "Your date of birth and your “18 or older” answer contradict each other. Contradictions are what background investigations are built to find — fix whichever one is wrong.");
        }
        else if (ageAtSigning < 18) {
            blocker("eligibility", "B", "The dates show an applicant under 18 at signing. Departments hire adults for these roles; the application can't move as answered.");
        }
    }
    if (a.terminated === false && a.jobs.some((j) => TERMINATION_RE.test(j.reason ?? ""))) {
        blocker("disclosure", "C", "Your employment history describes a termination, but the disclosure question is answered No. That contradiction — not the termination itself — is the kind of thing that ends candidacies in the background stage. Disclosure beats discovery, every time.");
    }
    if (signed && signed.getTime() > todayUTC.getTime()) {
        blocker("signedDate", "D", "The signed date is in the future. An application dated ahead of today is invalid on its face.");
    }
    /* --- Scored defects --- */
    if (a.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.email))
        minor("email", "D", "The email address doesn't parse as an address. It's how the department reaches you — a typo here can silently end a candidacy.");
    if (a.phone && a.phone.replace(/\D/g, "").length < 7)
        minor("phone", "D", "The phone number looks too short to reach you. Check it digit by digit.");
    if (a.authorizedToWork === null)
        minor("eligibility", "A", "The legally-authorized question is unanswered. Unanswered reads as skipped, and skipped reads as careless.");
    if (a.over18 === null)
        minor("eligibility", "A", "The 18-or-older question is unanswered — answer every eligibility question, even the obvious ones.");
    if (a.hasLicense === null)
        minor("license", "A", "The driver's-license question is unanswered.");
    if (a.hasLicense === false)
        major("license", "B", "No valid driver's license as answered. Many departments require one by appointment, some by application — check the posting; where it's required, this has to be resolved first.");
    if (!a.licenseState || !a.licenseClass)
        minor("license", "D", "License state and class are blank. If you hold a license, record both; panels and screeners check the details match the disclosure packet.");
    if (!a.educationLevel && !a.school && !a.gradYear) {
        major("education", "A", "The education section is entirely blank. Even “currently enrolled” or “GED in progress” is an answer — a blank section is not.");
    }
    else {
        if (!a.educationLevel)
            minor("education", "A", "Highest education level is blank.");
        if (!a.school)
            minor("education", "A", "School is blank — name the school or program.");
        if (!a.gradYear)
            minor("education", "A", "Graduation year is blank.");
    }
    const gradYearNum = Number(a.gradYear);
    if (a.gradYear && (!Number.isFinite(gradYearNum) || gradYearNum > today.getFullYear() || (dob && gradYearNum < dob.getFullYear() + 10))) {
        minor("education", "C", "The graduation year doesn't line up with the rest of the application. Dates get cross-checked — make them agree.");
    }
    if (!a.noCerts && a.certs.length === 0) {
        minor("certifications", "A", "You didn't check “no certifications yet,” but none are listed either. One or the other — a screener can't guess which.");
    }
    // CANONICAL RETENTION (port, 2026-10-22): the branch core dropped
    // this minor; canonical's judge has always fired it and canonical's
    // rails fixture "waitlist-nocerts-contradiction" pins it. Kept,
    // classed A (the contradiction is recorded as a completeness
    // defect, exactly as the practice judge scored it).
    if (a.noCerts && a.certs.length > 0) {
        minor("certifications", "A", "You checked “no certifications yet,” but certifications are listed below it. One or the other — the contradiction is the kind of thing a screener circles.");
    }
    for (const c of a.certs) {
        if (!c.name) {
            minor("certifications", "A", "A certification row is blank. Remove it or complete it.");
            continue;
        }
        if (!c.issuer)
            minor("certifications", "A", `“${c.name}” has no issuing body. Certifications are evidence: name, issuer, expiry.`);
        if (!c.expiry) {
            minor("certifications", "A", `“${c.name}” has no expiry. If it doesn't expire, write that — don't leave it blank.`);
            continue;
        }
        const exp = parseMonth(c.expiry) ?? (() => { const d = parseDate(c.expiry); return d ? d.getFullYear() * 12 + d.getMonth() : null; })();
        const nowMonth = today.getFullYear() * 12 + today.getMonth();
        if (exp !== null && exp < nowMonth) {
            if (certLapseDisclosed(a, c.name)) {
                major("certifications", "B", `“${c.name}” shows an expiry in the past — disclosed by you on this form, in your own words; that disclosure is recorded, and it is the right way to carry it. The credential still has to be renewed before it counts as current — the background stage compares this page against your wallet.`);
            }
            else {
                major("certifications", "B", `“${c.name}” shows an expiry in the past, presented as current. Renew it or mark it expired — the background stage compares this page against your wallet.`);
            }
        }
    }
    if (a.jobs.length === 0) {
        if (a.gapExplanation.trim()) {
            minor("employment", "A", "No jobs are listed, and your note explains the period — that's the right shape. Make sure the note covers the whole period the application asks about.");
        }
        else {
            major("employment", "A", "No employment history and no explanation. Real applications ask you to account for the period — work, school, or an explanation. A blank here is the loudest thing on the page.");
        }
    }
    const sortedJobs = [...a.jobs].sort((x, y) => (parseMonth(x.start) ?? 0) - (parseMonth(y.start) ?? 0));
    for (const j of a.jobs) {
        if (!j.employer || !j.title)
            minor("employment", "A", "A job row is missing its employer or title. Every row complete, or delete the row.");
        const s = parseMonth(j.start);
        const e = j.current ? today.getFullYear() * 12 + today.getMonth() : parseMonth(j.end);
        if (s !== null && e !== null && e < s)
            major("employment", "C", `“${j.employer || "A job"}” ends before it starts. Impossible dates are the first thing a background investigator circles.`);
        if (!j.current && !j.reason.trim())
            minor("employment", "A", `No reason for leaving “${j.employer || "a job"}”. “Season ended,” “moved,” “schedule” — one honest line beats a blank.`);
        if (!j.current && !j.end.trim())
            minor("employment", "A", `“${j.employer || "A job"}” has no end date and isn't marked as your current role. Every role needs one or the other — a reader can't place it in your history without it.`);
    }
    let gapCount = 0;
    for (let i = 1; i < sortedJobs.length; i++) {
        const prevEnd = sortedJobs[i - 1].current ? null : parseMonth(sortedJobs[i - 1].end);
        const nextStart = parseMonth(sortedJobs[i].start);
        if (prevEnd !== null && nextStart !== null && nextStart - prevEnd > 6)
            gapCount++;
    }
    if (gapCount > 0 && !a.gapExplanation.trim()) {
        major("employment", "A", `There's a gap of more than six months in the employment history with no explanation. Gaps aren't disqualifying — unexplained gaps are homework for the investigator, and they will ask. Explain it here first.`);
    }
    if (a.jobs.length > 0 && !a.jobs.some((j) => j.current) && !a.gapExplanation.trim()) {
        const ends = a.jobs.map((j) => parseMonth(j.end)).filter((x) => x !== null);
        const signedMonth = signed ? signed.getFullYear() * 12 + signed.getMonth() : today.getFullYear() * 12 + today.getMonth();
        if (ends.length > 0 && signedMonth - Math.max(...ends) > 6) {
            major("employment", "A", "Your most recent role ended more than six months before this application, and nothing accounts for the time since. The form asks you to account for the whole period — school, caregiving, the job search itself all count, but they have to be written down.");
        }
    }
    if (sortedJobs.filter((j) => j.current).length > 1) {
        minor("employment", "C", "Two jobs are both marked “current.” Possible — but say so in the gap/notes field, or a reader assumes an error.");
    }
    if (a.terminated === null) {
        major("disclosure", "E", "The termination disclosure question is unanswered. On the questions that matter most, a blank reads worse than almost any honest answer.");
    }
    if (a.terminated === true && !a.terminatedExplanation.trim()) {
        major("disclosure", "E", "You disclosed a termination — good; that's the right instinct — but with no explanation. What happened, what changed, one or two honest sentences. Disclosure beats discovery.");
    }
    if (!a.violations.trim()) {
        minor("driving", "D", "The driving-history field is blank. If there is nothing to report, write “None” — a blank reads as skipped, not clean.");
    }
    if (a.references.length === 0) {
        major("references", "A", "No references. Departments check them; three people who know your work, with working contact details.");
    }
    else {
        if (a.references.length < 3)
            minor("references", "A", "Fewer than three references. Most applications ask for three — have them ready before the wave opens.");
        for (const r of a.references) {
            if (!r.name || !r.contact)
                minor("references", "A", "A reference is missing a name or contact details — an unreachable reference counts as none.");
            else if (!r.relationship)
                minor("references", "A", `Reference “${r.name}” has no relationship noted. Say how they know your work.`);
        }
    }
    if (!signed)
        minor("signedDate", "D", "No signed date. Date the application the day you sign it.");
    const defectScore = corrections.reduce((n, c) => n + (c.severity === "major" ? 2 : 1), 0);
    return {
        blockers,
        corrections,
        firings: [...blockers, ...corrections],
        defectScore,
        classBGateFailure: blockers.some((b) => b.fieldClass === "B"),
    };
}
/**
 * The practice tool's verdict — a derivation OVER the core, nothing
 * more: the existing 3-band rule (any blocker, or a defect score over
 * the waitlist ceiling → missed; a clean sheet → interview; anything
 * between → waitlist) with the field class stripped from its output,
 * so PracticeVerdict values are byte-identical to the pre-refactor
 * judge (proven by the unmodified rails fixtures).
 */
function judgePracticeApplication(a, today) {
    const core = judgeApplicationCore(a, today);
    const strip = (f) => ({ field: f.field, severity: f.severity, text: f.text });
    const blockers = core.blockers.map(strip);
    const corrections = core.corrections.map(strip);
    const score = core.defectScore;
    const band = blockers.length > 0 || score > exports.WAITLIST_MAX_SCORE ? "missed" : score === 0 ? "interview" : "waitlist";
    return { band, bandLabel: exports.BAND_LABELS[band], score: blockers.length > 0 ? 0 : score, blockers, corrections };
}
/* ------------------------------------------------------------------ */
/* Banned-language census for AI-produced text (E5b fence). Any output */
/* carrying hiring predictions or guarantees is non-compliant.         */
/* ------------------------------------------------------------------ */
exports.BANNED_OUTCOME_PATTERNS = [
    /will get you (an?\s+)?(interview|offer|job)/i,
    /guarantee/i,
    /you will be hired/i,
    /you('|’)?ll get (the|an|this) (job|interview|offer)/i,
    /pass(ing|es)? (the|your) (background|board|interview)/i,
    /employers? will (love|want|hire)/i,
    /this (resume|application) will\b/i,
    /sure to (land|get)/i,
    /guaranteed (interview|offer|job|hire)/i,
    /* Softened outcome claims — the independent recheck's hunt (Oct 19,
     * 2026) showed hedge-form outcome language ("could really help you
     * land the job", "panels will love this") slipped the direct forms
     * above. An outcome claim with a hedge is still an outcome claim. */
    /\bland (the|a|this|your) job\b/i,
    /\bget you hired\b/i,
    /\bhelps? you (land|get|win)\b/i,
    /\byour chances\b/i,
    /\bchances of (getting|landing|being)\b/i,
    /\blikely to (be|get) (hired|called|selected)\b/i,
    /\bwill love\b/i,
    /* Invented-rating markers (same hunt): a finding that attaches a
     * rating the member's text never claimed ("rated gold-standard, top
     * tier nationally") is invention even when its quote is genuine.
     * This is a PARTIAL mitigation — prose invention is not fully
     * decidable by patterns; the residual is recorded as a known fence
     * limitation in the build record. */
    /gold[- ]standard/i,
    /top[- ]tier/i,
    /best[- ]in[- ]class/i,
    /world[- ]class/i,
    /nationally (ranked|rated|recognized)/i,
    /\btop \d+\s?%/i,
];
function bannedOutcomeHits(text) {
    return exports.BANNED_OUTCOME_PATTERNS.filter((re) => re.test(text)).map((re) => re.source);
}
/** Validate an AI finding set against the member's text: a finding
 *  claiming a quote must quote verbatim, or it is dropped (the
 *  anti-invention enforcement). Returns survivors + drop count. */
function validateAiFindings(findings, memberText) {
    const kept = [];
    let dropped = 0;
    for (const f of findings) {
        if (bannedOutcomeHits(f.text).length > 0) {
            dropped++;
            continue;
        }
        if (f.quote !== undefined && f.quote.trim() !== "" && !memberText.includes(f.quote)) {
            dropped++;
            continue;
        }
        if (!exports.RESUME_RUBRIC.some((r) => r.id === f.rubricId)) {
            dropped++;
            continue;
        }
        kept.push({
            rubricId: f.rubricId,
            kind: f.kind === "strength" ? "strength" : "fix",
            text: String(f.text).slice(0, 600),
            quote: f.quote ? String(f.quote).slice(0, 300) : undefined,
            section: f.section ? String(f.section).slice(0, 80) : undefined,
        });
    }
    return { kept, dropped };
}
