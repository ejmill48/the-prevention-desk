"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GH_POSTINGS = exports.FICTIONAL_LINE = void 0;
exports.postingById = postingById;
exports.postingPublic = postingPublic;
exports.evaluatePosting = evaluatePosting;
exports.FICTIONAL_LINE = "A fictional department created for practice — real departments vary, and no real department has seen this application.";
/** "2026-03" / "2026-03-15" → an absolute month number, or null. */
const monthNumberOf = (s) => {
    const m = /^(\d{4})-(\d{2})/.exec((s ?? "").trim());
    return m ? Number(m[1]) * 12 + (Number(m[2]) - 1) : null;
};
/* Gate currency (Fix 2, Oct 20, 2026 — panel E-2): a certification  */
/* gate is a CURRENCY fact, not a name-presence fact. Every cert     */
/* gate below prints "required by appointment date" (or "at          */
/* application") — a credential whose expiry is already past does    */
/* not meet that printed fact, and a credential with no parseable    */
/* expiry cannot be shown current either (the core separately fires  */
/* the missing-expiry completeness minor). Before this fix the gates */
/* tested only that a cert NAMED the credential existed, so a        */
/* disclosed-expired required EMT passed the gate and the engine's   */
/* Band-2 eligibility cap never engaged.                             */
const hasCurrentCert = (a, needle, today) => {
    const nowMonth = today.getFullYear() * 12 + today.getMonth();
    return a.certs.some((c) => {
        if (!(c.name ?? "").toLowerCase().includes(needle))
            return false;
        const exp = monthNumberOf(c.expiry ?? "");
        return exp !== null && exp >= nowMonth;
    });
};
const gate = (id, fact, evaluate, correction) => ({ id, fact, evaluate, correction });
const LICENSE_GATE = gate("valid-drivers-license", "Valid driver's license required by appointment date.", (a) => a.hasLicense === true, "This posting prints a plain gate: a valid driver's license is required by the appointment date. Your application answers No — or leaves the question blank. As answered, you don't meet a printed minimum. Resolve the license first, or answer accurately if the answer is a mistake; a printed gate is not a suggestion a screener can waive.");
const EMT_GATE = gate("emt-required", "EMT certification required by appointment date.", (a, today) => hasCurrentCert(a, "emt", today), "This posting prints a plain gate: EMT certification is required by the appointment date. Your application lists no EMT certification. As answered, you don't meet a printed minimum — if you hold the credential, list it with its issuer and expiry; if you don't hold it yet, this posting is measuring a candidacy that isn't ready for it.");
const FF1_GATE = gate("ff1-required", "Firefighter I certification (IFSAC or equivalent) required at application.", (a, today) => hasCurrentCert(a, "firefighter i", today) || hasCurrentCert(a, "firefighter 1", today), "This posting requires Firefighter I at application — it says so in print. Your application lists no Firefighter I certification. List it with issuer and expiry if you hold it; if you don't, the honest move is a posting whose printed gates you meet today.");
const PARAMEDIC_GATE = gate("paramedic-preferred-gate", "Paramedic certification required for the medic-unit assignment in this posting.", (a, today) => hasCurrentCert(a, "paramedic", today), "This posting's medic-unit assignment requires paramedic certification, printed as a gate. Your application lists no paramedic certification. A preferred-credential posting and a required-credential posting are different doors — read which one you are standing at before you apply.");
const AUTHORIZED_GATE = gate("work-authorized", "Applicants must be legally authorized to work in the United States.", (a) => a.authorizedToWork === true, "This posting prints the authorization gate, and your application answers No — or leaves it unanswered. As answered, the candidacy ends at this gate in any real process. If the answer is a mistake, fix it; if it is accurate, it has to be resolved before any application matters.");
const DIPLOMA_GATE = gate("diploma-or-ged", "High school diploma or GED required.", (a) => (a.educationLevel ?? "").trim().length > 0 && (a.school ?? "").trim().length > 0, "This posting requires a high school diploma or GED, in print. Your education section doesn't record a completed level and school. Complete the section with what you actually hold — “currently enrolled” or “GED in progress” is an answer; a blank section is not.");
const CDL_GATE = gate("cdl-b-endorsement", "Valid Class B commercial driver's license (or ability to obtain within 6 months of appointment) required.", (a) => a.hasLicense === true && /b|c/i.test(a.licenseClass ?? ""), "This posting prints a Class B license gate for its apparatus. Your application doesn't record a license class that meets it. Record the class you actually hold; if you don't hold it yet, the posting's own words give you the window — say so plainly rather than leaving the screener to guess.");
const BASE_INSTRUCTIONS = [
    "Complete every section. A blank section is read as a skipped section, and skipped sections end candidacies at screening.",
    "List certifications exactly as issued: name, issuing body, and expiry. Certifications are evidence — a reader must be able to verify every line.",
    "Account for your time: employment, school, or an explanation for every period. Gaps are not disqualifying; unexplained gaps are homework for a background investigator.",
    "Answer the disclosure questions directly. A problem disclosed with its explanation is weighed on its circumstances; the same problem found by a cross-check is weighed as a contradiction.",
    "Sign with your full legal name and date the application the day you sign it.",
];
exports.GH_POSTINGS = [
    {
        id: "gh-p01-alder-creek",
        department: "City of Alder Creek Fire Department",
        archetype: "suburban combination",
        position: "Entry Firefighter/EMT",
        location: "Alder Creek — a fictional suburb of 38,000",
        instructions: [
            ...BASE_INSTRUCTIONS,
        ],
        gates: [EMT_GATE, LICENSE_GATE],
    },
    {
        id: "gh-p02-port-hollis",
        department: "Port Hollis Fire & Rescue",
        archetype: "urban career",
        position: "Entry Firefighter",
        location: "Port Hollis — a fictional port city of 120,000",
        instructions: [
            ...BASE_INSTRUCTIONS,
            "This is a high-volume process: applications are screened exactly as submitted. Nothing can be added after the deadline, and the screen reads what is on the page — not what you meant to attach.",
        ],
        gates: [DIPLOMA_GATE, LICENSE_GATE],
    },
    {
        id: "gh-p03-juniper-ridge",
        department: "Juniper Ridge Fire District",
        archetype: "small rural volunteer-to-career",
        position: "Firefighter/EMT (volunteer-to-career pathway)",
        location: "Juniper Ridge — a fictional rural district of 6,500",
        instructions: [
            ...BASE_INSTRUCTIONS,
            "This district hires from its volunteer roster first. If your experience is volunteer, say so plainly and quantify it — calls run, trainings completed. Volunteer time honestly described outscores career time that isn't yours.",
        ],
        gates: [LICENSE_GATE],
    },
    {
        id: "gh-p04-cascade-field-arff",
        department: "Cascade Field Airport Fire Department (ARFF)",
        archetype: "airport ARFF",
        position: "Firefighter — Aircraft Rescue & Fire Fighting",
        location: "Cascade Field — a fictional regional airport",
        instructions: [
            ...BASE_INSTRUCTIONS,
            "ARFF assignments operate under airport security rules: the license gate below is checked before any other section is read.",
        ],
        gates: [LICENSE_GATE, FF1_GATE],
    },
    {
        id: "gh-p05-meridian-refining",
        department: "Meridian Refining Industrial Fire Brigade",
        archetype: "industrial brigade",
        position: "Industrial Firefighter/EMT",
        location: "Meridian Refining — a fictional industrial complex",
        instructions: [
            ...BASE_INSTRUCTIONS,
            "Brigade members rotate through plant operations. HazMat awareness or operations training, if you hold it, belongs in the certifications section with its issuer — brigade screeners read that section first.",
        ],
        gates: [EMT_GATE, LICENSE_GATE],
    },
    {
        id: "gh-p06-bay-shore",
        department: "Bay Shore Fire Department",
        archetype: "suburban combination",
        position: "Firefighter/Paramedic preferred",
        location: "Bay Shore — a fictional coastal suburb of 52,000",
        instructions: [
            ...BASE_INSTRUCTIONS,
            "Read the gates carefully: this posting runs a medic unit, and its paramedic gate is a requirement for that assignment — not a preference, whatever the position title's “preferred” suggests. The printed gate governs.",
        ],
        gates: [PARAMEDIC_GATE, LICENSE_GATE],
    },
    {
        id: "gh-p07-northgate-metro",
        department: "Northgate Metro Fire Department",
        archetype: "urban career",
        position: "Entry Firefighter/EMT",
        location: "Northgate — a fictional metro of 340,000",
        instructions: [
            ...BASE_INSTRUCTIONS,
            "Metro processes are deadline processes: the application in the system at the deadline is the application that is screened. There is no correction window.",
        ],
        gates: [EMT_GATE, AUTHORIZED_GATE],
    },
    {
        id: "gh-p08-dry-creek-wui",
        department: "Dry Creek Fire District",
        archetype: "small rural volunteer-to-career",
        position: "Firefighter — Wildland-Urban Interface",
        location: "Dry Creek — a fictional wildland-urban interface district",
        instructions: [
            ...BASE_INSTRUCTIONS,
            "This district's apparatus gate is printed below and checked as written: the district runs Class B apparatus on its interface engines.",
        ],
        gates: [CDL_GATE],
    },
    {
        id: "gh-p09-harborline-arff",
        department: "Harborline International Airport Rescue & Fire",
        archetype: "airport ARFF",
        position: "Firefighter/EMT — ARFF",
        location: "Harborline International — a fictional airport authority",
        instructions: [
            ...BASE_INSTRUCTIONS,
            "Airport postings read the certifications section against the gate list before the experience section is opened. Order your certifications current-first.",
        ],
        gates: [EMT_GATE, FF1_GATE, LICENSE_GATE],
    },
    {
        id: "gh-p10-twin-forks",
        department: "Twin Forks Fire & EMS District",
        archetype: "suburban combination",
        position: "Entry Firefighter",
        location: "Twin Forks — a fictional river-valley district of 21,000",
        instructions: [
            ...BASE_INSTRUCTIONS,
            "This district hires entry candidates without certifications and trains them — the “no certifications yet” box exists for exactly this posting. Checking it honestly costs nothing here; inventing a credential to fill the section costs everything.",
        ],
        gates: [DIPLOMA_GATE, AUTHORIZED_GATE],
    },
    {
        id: "gh-p11-kestrel-chemical",
        department: "Kestrel Chemical Plant Fire Brigade",
        archetype: "industrial brigade",
        position: "Firefighter — Industrial Brigade",
        location: "Kestrel Chemical — a fictional process plant",
        instructions: [
            ...BASE_INSTRUCTIONS,
            "Industrial brigades screen for the plant's own hazards: list HazMat training with issuer and expiry, and describe brigade, plant, or military fire experience in department language.",
        ],
        gates: [FF1_GATE, LICENSE_GATE],
    },
    {
        id: "gh-p12-capitol-heights",
        department: "Capitol Heights Fire Department",
        archetype: "urban career",
        position: "Firefighter/EMT",
        location: "Capitol Heights — a fictional capital-city suburb of 88,000",
        instructions: [
            ...BASE_INSTRUCTIONS,
        ],
        gates: [EMT_GATE, DIPLOMA_GATE],
    },
];
function postingById(id) {
    return exports.GH_POSTINGS.find((p) => p.id === id) ?? null;
}
function postingPublic(p) {
    return {
        id: p.id,
        department: p.department,
        fictionalLine: exports.FICTIONAL_LINE,
        archetype: p.archetype,
        position: p.position,
        location: p.location,
        instructions: [...p.instructions],
        gates: p.gates.map((g) => ({ id: g.id, fact: g.fact })),
    };
}
/**
 * Evaluate a drawn posting against a submitted application.
 * Gates → GhPostingGateInput for the engine (cap-only). There is no
 * second surface: the application has no attachments (Eric's ruling,
 * Oct 20, 2026 — see header). `today` defaults to the evaluation
 * moment; callers with a fixed clock (routes, tests) pass it.
 */
function evaluatePosting(answers, posting, today = new Date()) {
    const gateFindings = [];
    for (const g of posting.gates) {
        if (!g.evaluate(answers, today)) {
            gateFindings.push({ field: "eligibility", severity: "major", text: g.correction, fieldClass: "B" });
        }
    }
    return {
        gate: { failed: gateFindings.length > 0, findings: gateFindings },
    };
}
