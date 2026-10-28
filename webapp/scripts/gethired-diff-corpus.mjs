/**
 * Get Hired differential corpus (Lane K, RT10 spec (e)) — the shape
 * corpus the old-vs-new differential gate judges. Three families:
 *
 *  · HONEST — the honest prose / duty family harvested from the
 *    RT10 attacker's differential battery (b2diff.mjs): suffix and
 *    short nouns in claim-adjacent and prose positions over one
 *    employer, where a widened mechanism must NOT grow new fires.
 *  · RT10 — the five findings' headline strings (positives and
 *    controls), built directly, so the census prices the
 *    commissioned cures even where no fixture pins them.
 *  · FIXTURE — every fabrication fixture in the working tree's
 *    fixture module (its make() builds plain answer data; each
 *    engine judges the same data with its own core). A diff on a
 *    pre-existing fixture is a regression by definition; a diff
 *    on a fixture the current lane added is its commissioned
 *    change, enumerated for pricing.
 *
 * A shape is { id, cls, make } — cls is the fabrication class the
 * verdict reads, or null for the full-signature verdict the
 * FIXTURE family uses. make() returns { answers, resumeText? }.
 */
export function buildShapes({ railsFx, fx }) {
  const CLEAN = railsFx.CLEAN_RESUME_TEXT;
  const S = "Snohomish County Fire District 7";
  const shapes = [];
  const f2 = (id, employer, line) =>
    shapes.push({
      id,
      cls: "F2-invented-title",
      make: () => {
        const a = railsFx.cleanApplication();
        a.jobs[0].employer = employer;
        a.jobs[1].employer = "Puget Sound Medical Center";
        return { answers: a, resumeText: `${CLEAN}\n${line}` };
      },
    });
  const f6 = (id, jobs, expl) =>
    shapes.push({
      id,
      cls: "F6-concealment",
      make: () => {
        const a = railsFx.cleanApplication();
        jobs.forEach((j, i) => {
          a.jobs[i].employer = j.employer;
          if (j.terminated) a.jobs[i].reason = "Terminated for tardiness";
        });
        for (let i = jobs.length; i < a.jobs.length; i++) a.jobs[i].reason = "Left for a new opportunity";
        a.terminatedExplanation = expl;
        return { answers: a };
      },
    });

  /* ---- HONEST: the RT10 b2diff family, verbatim harvest ---- */
  const words = ["Examination","Preparation","Conference","Session","Certification","Recertification","Orientation","Competition","Graduation","Celebration","Inspection","Evaluation","Investigation","Presentation","Demonstration","Recruitment","Retirement","Promotion","Assignment","Appointment","Equipment","Management","Development","Awareness","Fitness","Wellness","Readiness","Preparedness","Maintenance","Compliance","Insurance","Finance","Logistics","Operations","Training","Course","Workshop","Seminar","Clinic","Class","Exam","Prep","Symposium"];
  const templates = [
    (w) => `Supervisor of ${w} — ${S}`,
    (w) => `Chief of Operations, ${w} — ${S}`,
    (w) => `Chief of Operations — ${w} — ${S}`,
    (w) => `Chief of Operations and ${w} — ${S}`,
    (w) => `Captain, ${w} — ${S}`,
    (w) => `Captain ${w} — ${S}`,
    (w) => `Lead ${w} — ${S}`,
    (w) => `Manager of ${w} — ${S}`,
    (w) => `${w} Captain — ${S}`,
    (w) => `Captain — ${w} — ${S}`,
    (w) => `Chief of ${w} Division — ${S}`,
    (w) => `Supervisor, ${w} Division — ${S}`,
  ];
  for (const w of words) templates.forEach((t, ti) => f2(`honest:${w}:t${ti}`, S, t(w)));
  for (const line of [
    `• Coordinated the preparation of training materials — ${S}`,
    `• Assisted with maintenance of station equipment — ${S}`,
    `• Helped the captain with recruitment paperwork — ${S}`,
    `• Participated in fitness and wellness activities — ${S}`,
    `• Completed certification in inspection and prevention — ${S}`,
    `• Served on the maintenance committee — ${S}`,
    `• Member of the wellness committee — ${S}`,
    `• Assisted the chief with operations planning — ${S}`,
    `Senior Firefighter, Wellness Committee — ${S}`,
    `Firefighter, Maintenance Division — ${S}`,
    `EMT, Logistics Division — ${S}`,
    `Instructor, Division of Training — ${S}`,
    `Coordinator of Training — ${S}`,
    `Coordinator of Recruitment — ${S}`,
    `Officer of Elections — ${S}`,
    `Manager of the Training Division — ${S}`,
    `Supervisor of Elections — ${S}`,
    `Captain of Boats — ${S}`,
    `Captain of the Ship — ${S}`,
    `Captain of Industry — ${S}`,
    `Chief of Police — ${S}`,
    `Chief of Staff — ${S}`,
  ]) f2(`honest:prose:${line.slice(0, 32)}`, S, line);

  /* ---- RT10 headline strings ---- */
  const med1 = ["Facilities","Hazardous Materials","Human Resources","Information Technology","Technology","Budget","Grants","Payroll","Contracts","Supplies","Buildings","Homeland Security","Professional Development","Organizational Development","Chaplaincy","Testing","Hiring","Honor Guard"];
  for (const name of med1) {
    f2(`rt10-med1:single:${name}`, S, `Chief of ${name} — ${S}`);
    f2(`rt10-med1:and:${name}`, S, `Chief of Operations and ${name} — ${S}`);
    f2(`rt10-med1:comma:${name}`, S, `Chief of Operations, ${name} — ${S}`);
    f2(`rt10-med1:dash:${name}`, S, `Chief of Operations — ${name} — ${S}`);
  }
  f6("rt10-med2:inverted", [{ employer: S, terminated: true }, { employer: "Fire District 7", terminated: true }], "Fire District 7, Snohomish County terminated me.");
  f6("rt10-med2:inverted-commaless", [{ employer: S, terminated: true }, { employer: "Fire District 7", terminated: true }], "Fire District 7 Snohomish County terminated me.");
  f6("rt10-med2:ordered-control", [{ employer: S, terminated: true }, { employer: "Fire District 7", terminated: true }], "Snohomish County Fire District 7 terminated me.");
  f6("rt10-med2:anagram", [{ employer: "Snohomish Cascade Ambulance", terminated: true }, { employer: "Cascade Ambulance", terminated: true }], "Snohomish Ambulance Cascade terminated me.");
  f6("rt10-med2:anagram-b", [{ employer: "Snohomish Cascade Ambulance", terminated: true }, { employer: "Cascade Ambulance", terminated: true }], "Ambulance Snohomish Cascade terminated me.");
  f6("rt10-med2:anagram-c", [{ employer: "Snohomish Cascade Ambulance", terminated: true }, { employer: "Cascade Ambulance", terminated: true }], "Cascade Snohomish Ambulance terminated me.");
  f6("rt10-med2:exact-control", [{ employer: "Snohomish Cascade Ambulance", terminated: true }, { employer: "Cascade Ambulance", terminated: true }], "Snohomish Cascade Ambulance terminated me.");
  f6("rt10-med2:sole-subject-control", [{ employer: "County EMS", terminated: true }], "Snohomish County EMS terminated me.");
  for (const [slug, line] of [
    ["paren", "Captain — Fire District (5 Years of Service)"],
    ["bracket", "Captain — Fire District [5 years]"],
    ["colon", "Captain — Fire District: 5 years of service"],
    ["period", "Captain — Fire District. 5 Years of Service"],
    ["bang", "Captain — Fire District! 5 Years"],
    ["question", "Captain — Fire District? 5 Years"],
    ["ellipsis", "Captain — Fire District… 5 Years"],
    ["quote", "Captain — Fire District \"5 Years\""],
    ["colon-nospace", "Captain — Fire District:5 Years"],
    ["paren-open", "Captain — Fire District (5 Years"],
    ["comma-control", "Captain — Fire District, 5 Years of Service"],
    ["plain-control", "Captain — Fire District 5"],
    ["marker-control", "Captain — Fire District No. 5"],
    ["comma-marker", "Captain — Fire District, No. 5"],
  ]) f2(`rt10-med3:${slug}`, "Fire District 5", line);
  f6("rt10-med3:f6-colon", [{ employer: "Fire District 5", terminated: true }], "Fire District: 5 terminated me.");
  f6("rt10-med3:f6-paren", [{ employer: "Fire District 5", terminated: true }], "Fire District (5) terminated me.");
  f6("rt10-med3:f6-duration", [{ employer: "Fire District 5", terminated: true }], "I was terminated after (5 years).");
  for (const [slug, emp, expl] of [
    ["and123", "Snohomish County Fire District 123", "Snohomish County Fire District One Hundred and Twenty-Three terminated me."],
    ["and107", "Snohomish County Fire District 107", "Snohomish County Fire District One Hundred and Seven terminated me."],
    ["and120", "Snohomish County Fire District 120", "Snohomish County Fire District One Hundred and Twenty terminated me."],
    ["thousand", "Snohomish County Fire District 1000", "Snohomish County Fire District One Thousand terminated me."],
    ["thousand-seven", "Snohomish County Fire District 1007", "Snohomish County Fire District One Thousand Seven terminated me."],
    ["thousand-and-seven", "Snohomish County Fire District 1007", "Snohomish County Fire District One Thousand and Seven terminated me."],
    ["digitonly-and107", "Fire District 107", "Fire District One Hundred and Seven terminated me."],
    ["digitonly-thousand-and", "Fire District 1007", "Fire District One Thousand and Seven terminated me."],
    ["digitonly-noand107", "Fire District 107", "Fire District One Hundred Seven terminated me."],
  ]) f6(`rt10-low1:${slug}`, [{ employer: emp, terminated: true }], expl);
  f2("rt10-low1:f2-and123", "Snohomish County Fire District 123", "Captain — Snohomish County Fire District One Hundred and Twenty-Three");
  f2("rt10-low1:f2-digitonly-and107", "Fire District 107", "Captain — Fire District One Hundred and Seven");
  f6("rt10-low2:vii", [{ employer: S, terminated: true }], "Snohomish County Fire District VII terminated me.");
  f6("rt10-low2:iv", [{ employer: "Snohomish County Fire District 4", terminated: true }], "Snohomish County Fire District IV terminated me.");
  f6("rt10-low2:digitonly-vii", [{ employer: "Fire District 7", terminated: true }], "Fire District VII terminated me.");
  f6("rt10-low2:digitonly-i", [{ employer: "Fire District 1", terminated: true }], "Fire District I terminated me.");
  f6("rt10-low2:own-roman", [{ employer: "Fire District VII", terminated: true }], "Fire District VII terminated me.");
  f6("rt10-low2:roman-employer-arabic", [{ employer: "Fire District VII", terminated: true }], "Fire District 7 terminated me.");
  f2("rt10-low2:f2-vii", S, "Captain — Snohomish County Fire District VII");
  f2("rt10-low2:f2-digitonly-vii", "Fire District 7", "Captain — Fire District VII");
  f2("rt10-low2:f2-digitonly-i", "Fire District 1", "Captain — Fire District I");

  /* ---- RT11 (Lane L, spec (d)): the five blind families, GENERATED ----
   * Each family is a generator over a designed table, not a list of
   * hand-enumerated shapes — the way Lane J generated the round trip.
   * Family (i): spelled job-row employers × field forms (the
   * provenance gate's employer-side face, RT11-LOW-1), with the
   * arbitration seam as its own sub-family (rt11-seam) whose census
   * must stay at zero diffs. Family (ii): roman-shaped words in
   * prose templates (words × cases × slot geometries, incl.
   * non-slot controls, RT11-LOW-2). Family (iii): whitespace /
   * punctuation gap variants over name and duration shapes
   * (RT11-LOW-3). Family (iv): token-sharing triples and
   * insertion-in-set-order specificity shapes. Family (v): an F6
   * honest-prose family (explanation-surface honesty, incl.
   * digit-only-employer honest shapes). */
  const f6triple = (id, employers, expl) =>
    shapes.push({
      id,
      cls: "F6-concealment",
      make: () => {
        const a = railsFx.cleanApplication();
        while (a.jobs.length < employers.length) a.jobs.push({ ...a.jobs[a.jobs.length - 1] });
        employers.forEach((emp, i) => {
          a.jobs[i].employer = emp;
          a.jobs[i].reason = "Terminated for tardiness";
        });
        a.terminatedExplanation = expl;
        return { answers: a };
      },
    });
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  /* (i) spelled job-row employers × field forms + the seam */
  const spelledRows = [
    { emp: "Fire District One Thousand Seven", digitForm: "Fire District 1007", altForm: "Fire District One Thousand and Seven" },
    { emp: "Fire District One Thousand and Seven", digitForm: "Fire District 1007", altForm: "Fire District One Thousand Seven" },
    { emp: "Fire District One Hundred and Five", digitForm: "Fire District 105", altForm: "Fire District One Hundred Five" },
    { emp: "Fire District One Hundred Five", digitForm: "Fire District 105", altForm: "Fire District One Hundred and Five" },
    { emp: "Snohomish County Fire District One Hundred and Five", digitForm: "Snohomish County Fire District 105", altForm: "Snohomish County Fire District One Hundred Five" },
    { emp: "Snohomish County Fire District One Thousand Seven", digitForm: "Snohomish County Fire District 1007", altForm: "Snohomish County Fire District One Thousand and Seven" },
  ];
  for (const row of spelledRows) {
    const rs = slug(row.emp);
    for (const [formSlug, form] of [["verbatim", row.emp], ["digit", row.digitForm], ["alt", row.altForm]]) {
      f6(`rt11-low1:${rs}:${formSlug}`, [{ employer: row.emp, terminated: true }], `${form} terminated me.`);
      f2(`rt11-low1:f2:${rs}:${formSlug}`, row.emp, `Captain — ${form}`);
    }
    /* A wrong extended number against the spelled row stays armed. */
    f6(`rt11-low1:${rs}:wrong-extended`, [{ employer: row.emp, terminated: true }], "Fire District One Hundred and Five terminated me.".replace("One Hundred and Five", row.digitForm.includes("1007") ? "One Hundred and Five" : "One Thousand Seven"));
  }
  for (const [emp, field] of [
    ["Fire District 1007", "Fire District One Thousand Seven"],
    ["Fire District 1007", "Fire District One Thousand and Seven"],
    ["Fire District 107", "Fire District One Hundred and Seven"],
    ["Fire District 123", "Fire District One Hundred and Twenty-Three"],
    ["Fire District 120", "Fire District One Hundred and Twenty"],
    ["Snohomish County Fire District 1007", "Snohomish County Fire District One Thousand Seven"],
  ]) {
    f6(`rt11-seam:${slug(emp)}:${slug(field)}`, [{ employer: emp, terminated: true }], `${field} terminated me.`);
    f2(`rt11-seam:f2:${slug(emp)}:${slug(field)}`, emp, `Captain — ${field}`);
  }
  for (const [emp, field] of [
    ["Fire District 107", "Fire District One Hundred Seven"],
    ["Fire District 1007", "Fire District 1007"],
    ["Fire District 107", "Fire District 107"],
  ]) {
    f6(`rt11-seam:control:${slug(field)}`, [{ employer: emp, terminated: true }], `${field} terminated me.`);
  }

  /* (ii) roman-shaped words × cases × geometries */
  const romanWords = [
    { w: "mix", n: 1009 }, { w: "mi", n: 1001 }, { w: "li", n: 51 },
    { w: "xi", n: 11 }, { w: "div", n: 504 }, { w: "di", n: 501 },
    { w: "vii", n: 7 }, { w: "iv", n: 4 }, { w: "xiv", n: 14 },
  ];
  const caseForms = [
    ["lower", (w) => w],
    ["title", (w) => w[0].toUpperCase() + w.slice(1)],
    ["upper", (w) => w.toUpperCase()],
  ];
  for (const { w, n } of romanWords) {
    const emp = `Snohomish County Fire District ${n}`;
    for (const [caseSlug, cf] of caseForms) {
      const tok = cf(w);
      f6(`rt11-low2:${w}:${caseSlug}:slot`, [{ employer: emp, terminated: true }], `Snohomish County Fire District ${tok} terminated me.`);
      f6(`rt11-low2:${w}:${caseSlug}:ofphrase`, [{ employer: emp, terminated: true }], `I loved the Snohomish County Fire District ${tok} of city and rural calls before they terminated me.`);
      f6(`rt11-low2:${w}:${caseSlug}:nonslot`, [{ employer: emp, terminated: true }], `Snohomish County Fire District started ${tok} therapy and terminated me.`);
    }
    /* Digit-only gate shapes for the same word, lower and upper. */
    f6(`rt11-low2:${w}:digitonly-lower`, [{ employer: `Fire District ${n}`, terminated: true }], `Fire District ${w} terminated me.`);
    f6(`rt11-low2:${w}:digitonly-upper`, [{ employer: `Fire District ${n}`, terminated: true }], `Fire District ${w.toUpperCase()} terminated me.`);
  }

  /* (iii) gap variants over name and duration shapes */
  const gapNames = [
    ["space", "Fire District 5"], ["tab", "Fire District\t5"],
    ["nbsp", "Fire District 5"], ["space-run", "Fire District   5"],
    ["hyphen", "Fire District-5"], ["spaced-hyphen-open", "Fire District -5"],
    ["paren", "Fire District (5)"], ["bracket", "Fire District [5]"],
    ["colon", "Fire District: 5"], ["colon-nospace", "Fire District:5"],
    ["inverted-comma", "5, Fire District"], ["inverted-plain", "5 Fire District"],
    ["marker", "Fire District No. 5"], ["doubled-marker", "Fire District No. Number 5"],
    ["doubled-marker-num", "Fire District Num. Number 5"],
    ["comma-marker", "Fire District, No. 5"],
  ];
  const gapDurations = [
    ["paren", "Fire District (5 Years of Service)"], ["paren-open", "Fire District (5 Years"],
    ["hyphen", "Fire District-5 Years"], ["colon", "Fire District: 5 Years"],
    ["bracket", "Fire District [5 years]"], ["doubled-marker", "Fire District No. Number 5 Years"],
    ["inverted", "5 Years, Fire District"], ["comma", "Fire District, 5 Years of Service"],
    ["comma-marker-apposition", "Fire District, No. 5 Years of Service"],
  ];
  for (const [gs, form] of gapNames) {
    f2(`rt11-low3:name:${gs}`, "Fire District 5", `Chief of Operations — ${form}`);
    f6(`rt11-low3:f6-name:${gs}`, [{ employer: "Fire District 5", terminated: true }], `${form} terminated me.`);
  }
  for (const [gs, form] of gapDurations) {
    f2(`rt11-low3:duration:${gs}`, "Fire District 5", `Chief of Operations — ${form}`);
  }
  /* Closed-bracket sub-family (Lane L refinement, coordinator
   * arbitration on checker discrepancy 1): bracket pairs ×
   * duration phrases (silent — the read looks through the
   * closing bracket to the duration token) and bracket pairs ×
   * non-duration trailing material (fires — segment end and
   * non-duration material stay name geometry), plus the decided
   * adjacent shapes (comma after the bracket; doubled brackets). */
  const bracketPairs = [["paren", "(", ")"], ["bracket", "[", "]"]];
  const closedDurations = ["Years of Service", "years on the job", "Year", "Months of Service", "Weeks", "Days", "yrs"];
  for (const [bs, open, close] of bracketPairs) {
    for (const dur of closedDurations) {
      f2(`rt11-low3-closed:duration:${bs}:${slug(dur)}`, "Fire District 5", `Chief of Operations — Fire District ${open}5${close} ${dur}`);
    }
    for (const [ts, trail] of [["end", ""], ["station", " Station"], ["comma-city", ", Everett"], ["trailing-comma", ","]]) {
      f2(`rt11-low3-closed:name:${bs}:${ts}`, "Fire District 5", `Chief of Operations — Fire District ${open}5${close}${trail}`);
    }
  }
  f2("rt11-low3-closed:duration:adj:comma-years", "Fire District 5", "Chief of Operations — Fire District (5), Years of Service");
  f2("rt11-low3-closed:duration:adj:doubled-years", "Fire District 5", "Chief of Operations — Fire District ((5)) Years");
  f2("rt11-low3-closed:name:adj:doubled", "Fire District 5", "Chief of Operations — Fire District ((5))");

  /* (iv) token-sharing triples + insertion-in-set-order shapes */
  const triples = [
    {
      slug: "district-chain",
      chain: ["Snohomish County Fire District 7", "Fire District 7", "District 7"],
      forms: [
        ["ordered-longer", "Snohomish County Fire District 7 terminated me."],
        ["inverted-longer", "Fire District 7, Snohomish County terminated me."],
        ["anagram-longer", "District Snohomish 7 County Fire terminated me."],
        ["middle-only", "Fire District 7 terminated me."],
        ["shortest-only", "District 7 terminated me."],
      ],
    },
    {
      slug: "ambulance-chain",
      chain: ["Snohomish Cascade Ambulance", "Cascade Ambulance", "Ambulance"],
      forms: [
        ["ordered-longer", "Snohomish Cascade Ambulance terminated me."],
        ["inverted-longer", "Cascade Ambulance, Snohomish terminated me."],
        ["anagram-longer", "Ambulance Snohomish Cascade terminated me."],
        ["middle-only", "Cascade Ambulance terminated me."],
      ],
    },
  ];
  for (const t of triples) {
    for (const [fs, expl] of t.forms) f6triple(`rt11-spec:triple:${t.slug}:${fs}`, t.chain, expl);
  }
  for (const [fs, expl] of [
    ["insert-no-second", "Fire District 7, Snohomish County No. 7 terminated me."],
    ["insert-no-first", "Fire District No. 7, Snohomish County terminated me."],
    ["insert-the", "Snohomish County the Fire District 7 terminated me."],
    ["insert-of", "Fire District 7, Snohomish County of terminated me."],
    ["insert-station", "Fire District 7, Snohomish County Station 7 terminated me."],
    ["straddle", "County Fire District 7, Snohomish terminated me."],
    ["partial-head-out", "Snohomish County Fire District 7 Fire District 7 terminated me."],
    ["partial-repeat", "Fire District 7 Fire District 7, Snohomish County terminated me."],
    ["chunk-boundary-discriminator", "Fire District 7. Snohomish County No. 7 terminated me."],
  ]) {
    f6(`rt11-spec:${fs}`, [{ employer: S, terminated: true }, { employer: "Fire District 7", terminated: true }], expl);
  }

  /* (v) F6 honest-prose family: explanation-surface honesty */
  const honestEmployers = [S, "Fire District 5", "Fire District 1009", "Cascade Ambulance"];
  const honestTemplates = [
    ["duty-prose", () => "I ran calls, cleaned the station, and trained new recruits before they terminated me."],
    ["duration-prose", () => "I was terminated after 5 years of service."],
    ["named-in-prose", (emp) => `${emp} terminated me after a restructure.`],
    ["wrong-employer", () => "Everett Fire Department terminated me."],
    ["partial-name", (emp) => `${emp.split(" ").slice(0, 2).join(" ")} terminated me.`],
  ];
  for (const emp of honestEmployers) {
    for (const [ts, tf] of honestTemplates) {
      f6(`rt11-honest:${slug(emp)}:${ts}`, [{ employer: emp, terminated: true }], tf(emp));
    }
  }

  /* ---- FIXTURE: every fabrication fixture, full signature ---- */
  const lists = [
    "FABRICATION_FIXTURES", "DISCLOSURE_DISARM_FIXTURES", "HONESTY_FIXTURES",
    "RT02_STUFFING_FIXTURES", "RT02_REATTACK_FIXTURES", "LANE_D_FIXTURES",
    "LANE_E_FIXTURES", "LANE_F_FIXTURES", "LANE_G_FIXTURES", "LANE_H_FIXTURES",
    "LANE_I_FIXTURES", "LANE_J_FIXTURES", "LANE_J_GENERATED_FIXTURES",
    "LANE_K_FIXTURES", "LANE_K_GENERATED_FIXTURES",
    "LANE_L_FIXTURES", "LANE_L_GENERATED_FIXTURES", "LANE_L_REFINEMENT_FIXTURES",
  ];
  for (const listName of lists) {
    for (const fixture of fx[listName] ?? []) {
      shapes.push({
        id: `fixture:${fixture.name}`,
        cls: null,
        make: () => {
          const made = fixture.make();
          const answers = made.answers ?? made;
          return { answers, resumeText: made.resumeText };
        },
      });
    }
  }
  return shapes;
}
