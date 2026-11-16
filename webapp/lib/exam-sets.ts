/**
 * THE FOUR MIXED EXAM SETS — Exam Alpha · Bravo · Charlie · Delta
 * (Eric's ruling, Nov 7, 2026, 09:04 PST; released for building
 * Nov 7, 2026, 12:37 PST). GENERATED FILE — do not hand-edit.
 *
 * Source of record: files/Exam Systems - FOUR MIXED SETS (Alpha
 * Bravo Charlie Delta) - CONSTRUCTION RECORD - 2026-11-07.md §4
 * (Research & Content Authoring's construction; PLI-verified mix
 * + keys). The rosters below were transcribed from that record by
 * script and machine-verified at generation: per track the four
 * rosters are disjoint and their union is exactly the track's
 * SERVED set (bank - the construction's Appendix A exclusions:
 * the Annex #11 reserve + the never-load holds), so a held-out
 * item stands in no exam. IDs only — question content never
 * lives here; serving intersects a roster with the request-time
 * exclusion filter (the FI-I Form B limb rides that filter, per
 * the construction's §1.1) and the bank.
 *
 * FI-I RE-TRANSCRIPTION (Nov 10, 2026): the "fi1" rosters below
 * were re-transcribed by script from the Exam Roster Admission
 * construction (files/Exam Roster Admission - THE CONSTRUCTION
 * (FI-I Rosters over the Served 130, On Rulings RA-1 RA-2 RA-3)
 * - DRAFT - 2026-11-10.md, pin 4fdc91c5…; PLI-verified whole
 * with the §7 rider, verification pin 64c458ed…), under Eric's
 * rulings RA-1…RA-5: the four sets rebuilt over the whole
 * served set of 130 (33 · 32 · 33 · 32, disjoint, the Annex
 * #11 reserve excluded whole). One named deviation rides with
 * them, carried not cured: Exam Delta's key distribution
 * against the served pool's own mix runs C +5.9 · B −7.0 —
 * adjudicated NO REBALANCE at PLI, a disclosed, bounded
 * artifact of deterministic seating. The other tracks'
 * rosters still source from the Nov 7 record above;
 * EXAM_SETS_2024 stands untouched by this act.
 *
 * FI-I SEAT-THE-11 (Nov 10, 2026): on Eric's ruling at the seat
 * (13:38 PST — "Seat the 11 now"), the eleven reserve-held
 * Class B items passed under RA-4 take roster seats, appended
 * in bank order within each set (Alpha 35 · Bravo 35 · Charlie
 * 35 · Delta 36; union 141, disjoint), transcribed by script
 * from the Division's reserve re-derivation (files/Exam Roster
 * Admission - THE RESERVE RE-DERIVATION (The Eleven Released to
 * Roster Seats, On Eric's Ruling of Nov 10, 2026) - 2026-11-10.md,
 * pin 4530f91a…; PLI-verified, the transcription released).
 * BOUNDARY, printed not harmonized: this act moves the rosters
 * ONLY. The eleven stand inside the Annex #11 derived reserve,
 * and the serving paths that consume that reserve — practice
 * exclusions, the Gauge, the Sprint route — are untouched by
 * this act: the eleven remain excluded on those paths as the
 * machinery stands. Whether those paths should follow the
 * ruling is a separate seat word and its own build.
 *
 * Standing apart, by the ruling's flags: the FI-II TIMED set is
 * not folded in (its own variant); the EMT pilot draw is not
 * roster stock (it composes per exam at serving, unidentified);
 * the free samples are untouched; CFI's membership fence stands.
 * HazMat's two tracks carry constructed sets here; their system
 * surface is not the /practice/[cert] engine (their application
 * waits on the seat's HazMat-surface word).
 */

export const EXAM_IDS = ["alpha", "bravo", "charlie", "delta"] as const;
export type ExamId = (typeof EXAM_IDS)[number];

export const EXAM_LABELS: Record<ExamId, string> = {
  alpha: "Exam Alpha",
  bravo: "Exam Bravo",
  charlie: "Exam Charlie",
  delta: "Exam Delta",
};

export function isExamId(v: string): v is ExamId {
  return (EXAM_IDS as readonly string[]).includes(v);
}

export const EXAM_SETS: Record<string, Record<ExamId, readonly string[]>> = {
  "ff1": {
    alpha: [
    "ff1-003", "ff1-005", "ff1-014", "ff1-017", "ff1-027", "ff1-032", "ff1-033", "ff1-049",
    "ff1-051", "ff1-053", "ff1-059", "ff1-060", "ff1-068", "ff1-075", "ff1-081", "ff1-084",
    "ff1-089", "ff1-092", "ff1-107", "ff1-121", "ff1-130", "ff1-133", "ff1-142", "ff1-144",
    "ff1-fe-004", "ff1-fe-006", "ff1-fe-010",
    ],
    bravo: [
    "ff1-001", "ff1-002", "ff1-007", "ff1-015", "ff1-020", "ff1-021", "ff1-029", "ff1-037",
    "ff1-038", "ff1-047", "ff1-055", "ff1-058", "ff1-065", "ff1-071", "ff1-072", "ff1-091",
    "ff1-097", "ff1-100", "ff1-102", "ff1-112", "ff1-115", "ff1-116", "ff1-122", "ff1-126",
    "ff1-140", "ff1-149", "ff1-fe-007",
    ],
    charlie: [
    "ff1-004", "ff1-008", "ff1-012", "ff1-025", "ff1-026", "ff1-036", "ff1-039", "ff1-046",
    "ff1-048", "ff1-064", "ff1-066", "ff1-073", "ff1-079", "ff1-080", "ff1-086", "ff1-098",
    "ff1-103", "ff1-104", "ff1-106", "ff1-109", "ff1-123", "ff1-124", "ff1-128", "ff1-138",
    "ff1-147", "ff1-150", "ff1-fe-001",
    ],
    delta: [
    "ff1-013", "ff1-016", "ff1-019", "ff1-028", "ff1-040", "ff1-045", "ff1-052", "ff1-062",
    "ff1-063", "ff1-069", "ff1-077", "ff1-078", "ff1-082", "ff1-088", "ff1-094", "ff1-096",
    "ff1-105", "ff1-114", "ff1-118", "ff1-120", "ff1-125", "ff1-129", "ff1-132", "ff1-134",
    "ff1-137", "ff1-139", "ff1-145",
    ],
  },
  "ff2": {
    alpha: [
    "ff2-003", "ff2-008", "ff2-011", "ff2-024", "ff2-044", "ff2-046", "ff2-048", "ff2-051",
    "ff2-065", "ff2-075", "ff2-081", "ff2-085", "ff2-099",
    ],
    bravo: [
    "ff2-001", "ff2-006", "ff2-012", "ff2-019", "ff2-021", "ff2-028", "ff2-045", "ff2-047",
    "ff2-059", "ff2-079", "ff2-083", "ff2-088", "ff2-089",
    ],
    charlie: [
    "ff2-002", "ff2-015", "ff2-018", "ff2-022", "ff2-035", "ff2-036", "ff2-057", "ff2-061",
    "ff2-069", "ff2-076", "ff2-084", "ff2-091",
    ],
    delta: [
    "ff2-004", "ff2-009", "ff2-013", "ff2-016", "ff2-023", "ff2-026", "ff2-031", "ff2-041",
    "ff2-049", "ff2-072", "ff2-086", "ff2-093",
    ],
  },
  "fi1": {
    alpha: [
    "fi1-001", "fi1-007", "fi1-008", "fi1-010", "fi1-016", "fi1-021", "fi1-025", "fi1-030",
    "fi1-034", "fi1-036", "fi1-041", "fi1-044", "fi1-046", "fi1-050", "fi1-053", "fi1-060",
    "fi1-065", "fi1-075", "fi1-081", "fi1-095", "fi1-ibc-005", "fi1-ibc-012", "fi1-ibc-014", "fi1-ibc-017",
    "fi1-ibc-026", "fi1-ibc-030", "fi1-ibc-036", "fi1-ibc-041", "fi1-142", "fi1-143", "fi1-157", "fi1-163",
    "fi1-draft-159", "fi1-151", "fi1-ibc-draft-004",
    ],
    bravo: [
    "fi1-003", "fi1-015", "fi1-018", "fi1-023", "fi1-028", "fi1-032", "fi1-040", "fi1-048",
    "fi1-052", "fi1-057", "fi1-062", "fi1-071", "fi1-080", "fi1-086", "fi1-092", "fi1-093",
    "fi1-ibc-004", "fi1-ibc-009", "fi1-ibc-016", "fi1-ibc-024", "fi1-ibc-029", "fi1-ibc-035", "fi1-ibc-038", "fi1-140",
    "fi1-146", "fi1-154", "fi1-162", "fi1-draft-161", "fi1-ibc-draft-001", "fi1-ibc-draft-005", "fi1-ibc-draft-007", "fi1-draft-005",
    "fi1-144", "fi1-160", "fi1-draft-007",
    ],
    charlie: [
    "fi1-002", "fi1-009", "fi1-012", "fi1-017", "fi1-022", "fi1-026", "fi1-031", "fi1-037",
    "fi1-042", "fi1-043", "fi1-049", "fi1-054", "fi1-059", "fi1-061", "fi1-066", "fi1-067",
    "fi1-077", "fi1-083", "fi1-ibc-001", "fi1-ibc-006", "fi1-ibc-013", "fi1-ibc-018", "fi1-ibc-025", "fi1-ibc-031",
    "fi1-ibc-040", "fi1-145", "fi1-150", "fi1-152", "fi1-155", "fi1-156", "fi1-164", "fi1-draft-160",
    "fi1-draft-008", "fi1-158", "fi1-ibc-draft-002",
    ],
    delta: [
    "fi1-004", "fi1-013", "fi1-020", "fi1-024", "fi1-027", "fi1-033", "fi1-038", "fi1-047",
    "fi1-051", "fi1-058", "fi1-064", "fi1-074", "fi1-079", "fi1-084", "fi1-091", "fi1-094",
    "fi1-ibc-002", "fi1-ibc-007", "fi1-ibc-015", "fi1-ibc-019", "fi1-ibc-027", "fi1-ibc-034", "fi1-ibc-037", "fi1-ibc-043",
    "fi1-141", "fi1-149", "fi1-153", "fi1-159", "fi1-ibc-draft-003", "fi1-ibc-draft-006", "fi1-ibc-draft-008", "fi1-draft-019",
    "fi1-147", "fi1-148", "fi1-161", "fi1-draft-158",
    ],
  },
  "fi2": {
    alpha: [
    "fi2-005", "fi2-007", "fi2-015", "fi2-016", "fi2-018", "fi2-021", "fi2-024", "fi2-026",
    "fi2-030", "fi2-031", "fi2-043", "fi2-046", "fi2-draft-001",
    ],
    bravo: [
    "fi2-001", "fi2-003", "fi2-006", "fi2-014", "fi2-019", "fi2-028", "fi2-029", "fi2-032",
    "fi2-036", "fi2-044", "fi2-048", "fi2-draft-003", "fi2-draft-006",
    ],
    charlie: [
    "fi2-002", "fi2-009", "fi2-010", "fi2-020", "fi2-022", "fi2-038", "fi2-039", "fi2-040",
    "fi2-041", "fi2-049", "fi2-050", "fi2-draft-004",
    ],
    delta: [
    "fi2-004", "fi2-011", "fi2-012", "fi2-017", "fi2-025", "fi2-027", "fi2-033", "fi2-035",
    "fi2-037", "fi2-045", "fi2-047", "fi2-draft-005",
    ],
  },
  "cfi": {
    alpha: [
    "cfi-007", "cfi-012", "cfi-013", "cfi-015", "cfi-020", "cfi-027", "cfi-028", "cfi-033",
    "cfi-034", "cfi-037", "cfi-041", "cfi-047", "cfi-049", "cfi-102", "cfi-106", "cfi-110",
    "cfi-113", "cfi-115", "cfi-117", "cfi-122", "cfi-126", "cfi-130", "cfi-132", "cfi-136",
    "cfi-145", "cfi-147", "cfi-151", "cfi-155", "cfi-157", "cfi-164", "cfi-166", "cfi-175",
    "cfi-179", "cfi-181", "cfi-184", "cfi-186", "cfi-189", "cfi-199", "cfi-203", "cfi-204",
    "cfi-208", "cfi-209", "cfi-211", "cfi-218", "cfi-220", "cfi-223", "cfi-227", "cfi-231",
    "cfi-238", "cfi-243", "cfi-247", "cfi-254", "cfi-256", "cfi-257", "cfi-265", "cfi-267",
    "cfi-271", "cfi-275", "cfi-279", "cfi-285", "cfi-288", "cfi-293", "cfi-297", "cfi-299",
    "cfi-303", "cfi-308", "cfi-313", "cfi-317", "cfi-321", "cfi-323", "cfi-327", "cfi-331",
    "cfi-335", "cfi-341", "cfi-347", "cfi-351", "cfi-352", "cfi-359", "cfi-363", "cfi-367",
    "cfi-371", "cfi-375", "cfi-379", "cfi-383", "cfi-387",
    ],
    bravo: [
    "cfi-002", "cfi-004", "cfi-006", "cfi-009", "cfi-014", "cfi-017", "cfi-022", "cfi-025",
    "cfi-026", "cfi-038", "cfi-039", "cfi-042", "cfi-046", "cfi-103", "cfi-107", "cfi-116",
    "cfi-119", "cfi-127", "cfi-131", "cfi-133", "cfi-137", "cfi-139", "cfi-143", "cfi-144",
    "cfi-146", "cfi-152", "cfi-158", "cfi-161", "cfi-165", "cfi-169", "cfi-172", "cfi-176",
    "cfi-182", "cfi-185", "cfi-187", "cfi-190", "cfi-195", "cfi-200", "cfi-205", "cfi-210",
    "cfi-212", "cfi-213", "cfi-219", "cfi-224", "cfi-228", "cfi-232", "cfi-236", "cfi-241",
    "cfi-244", "cfi-248", "cfi-251", "cfi-258", "cfi-259", "cfi-260", "cfi-266", "cfi-268",
    "cfi-272", "cfi-276", "cfi-280", "cfi-286", "cfi-290", "cfi-294", "cfi-298", "cfi-300",
    "cfi-304", "cfi-309", "cfi-314", "cfi-318", "cfi-322", "cfi-324", "cfi-328", "cfi-332",
    "cfi-336", "cfi-342", "cfi-348", "cfi-353", "cfi-355", "cfi-360", "cfi-364", "cfi-368",
    "cfi-372", "cfi-376", "cfi-380", "cfi-384", "cfi-388",
    ],
    charlie: [
    "cfi-001", "cfi-010", "cfi-011", "cfi-019", "cfi-024", "cfi-029", "cfi-032", "cfi-035",
    "cfi-040", "cfi-044", "cfi-045", "cfi-050", "cfi-101", "cfi-104", "cfi-108", "cfi-109",
    "cfi-111", "cfi-118", "cfi-121", "cfi-124", "cfi-128", "cfi-134", "cfi-138", "cfi-140",
    "cfi-148", "cfi-149", "cfi-153", "cfi-159", "cfi-162", "cfi-167", "cfi-171", "cfi-173",
    "cfi-177", "cfi-183", "cfi-191", "cfi-193", "cfi-197", "cfi-201", "cfi-206", "cfi-214",
    "cfi-215", "cfi-221", "cfi-225", "cfi-229", "cfi-233", "cfi-234", "cfi-239", "cfi-242",
    "cfi-245", "cfi-249", "cfi-252", "cfi-261", "cfi-262", "cfi-269", "cfi-273", "cfi-277",
    "cfi-281", "cfi-283", "cfi-287", "cfi-291", "cfi-295", "cfi-301", "cfi-305", "cfi-306",
    "cfi-310", "cfi-315", "cfi-319", "cfi-325", "cfi-329", "cfi-333", "cfi-337", "cfi-339",
    "cfi-343", "cfi-345", "cfi-349", "cfi-354", "cfi-357", "cfi-361", "cfi-365", "cfi-369",
    "cfi-373", "cfi-377", "cfi-381", "cfi-385", "cfi-389",
    ],
    delta: [
    "cfi-003", "cfi-005", "cfi-008", "cfi-016", "cfi-018", "cfi-021", "cfi-023", "cfi-030",
    "cfi-031", "cfi-036", "cfi-043", "cfi-048", "cfi-105", "cfi-112", "cfi-114", "cfi-120",
    "cfi-123", "cfi-125", "cfi-129", "cfi-135", "cfi-141", "cfi-142", "cfi-150", "cfi-154",
    "cfi-156", "cfi-160", "cfi-163", "cfi-168", "cfi-170", "cfi-174", "cfi-178", "cfi-180",
    "cfi-188", "cfi-192", "cfi-194", "cfi-196", "cfi-198", "cfi-202", "cfi-207", "cfi-216",
    "cfi-217", "cfi-222", "cfi-226", "cfi-230", "cfi-235", "cfi-237", "cfi-240", "cfi-246",
    "cfi-250", "cfi-253", "cfi-255", "cfi-263", "cfi-264", "cfi-270", "cfi-274", "cfi-278",
    "cfi-282", "cfi-284", "cfi-289", "cfi-292", "cfi-296", "cfi-302", "cfi-307", "cfi-311",
    "cfi-312", "cfi-316", "cfi-320", "cfi-326", "cfi-330", "cfi-334", "cfi-338", "cfi-340",
    "cfi-344", "cfi-346", "cfi-350", "cfi-356", "cfi-358", "cfi-362", "cfi-366", "cfi-370",
    "cfi-374", "cfi-378", "cfi-382", "cfi-386", "cfi-390",
    ],
  },
  "emt": {
    alpha: [
    "emt-010", "emt-019", "emt-020", "emt-029", "emt-049", "emt-051", "emt-052", "emt-056",
    "emt-065", "emt-067", "emt-068", "emt-071", "emt-081", "emt-082", "emt-089", "emt-092",
    "emt-100", "emt-102", "emt-106", "emt-129", "emt-131", "emt-136", "emt-143", "emt-145",
    "emt-147",
    ],
    bravo: [
    "emt-002", "emt-003", "emt-005", "emt-013", "emt-017", "emt-028", "emt-039", "emt-040",
    "emt-046", "emt-061", "emt-080", "emt-084", "emt-091", "emt-095", "emt-098", "emt-105",
    "emt-109", "emt-111", "emt-125", "emt-130", "emt-133", "emt-135", "emt-138", "emt-141",
    "emt-146",
    ],
    charlie: [
    "emt-007", "emt-009", "emt-014", "emt-016", "emt-024", "emt-027", "emt-033", "emt-047",
    "emt-055", "emt-057", "emt-059", "emt-072", "emt-073", "emt-079", "emt-086", "emt-099",
    "emt-103", "emt-116", "emt-117", "emt-128", "emt-132", "emt-134", "emt-137", "emt-140",
    "emt-148",
    ],
    delta: [
    "emt-001", "emt-004", "emt-006", "emt-011", "emt-018", "emt-023", "emt-035", "emt-036",
    "emt-037", "emt-042", "emt-050", "emt-053", "emt-066", "emt-074", "emt-087", "emt-088",
    "emt-104", "emt-115", "emt-119", "emt-120", "emt-139", "emt-142", "emt-144", "emt-149",
    "emt-150",
    ],
  },
  "hazmat-awareness": {
    alpha: [
    "hazaw-002", "hazaw-003", "hazaw-005", "hazaw-012", "hazaw-017", "hazaw-025", "hazaw-028",
    "hazaw-032", "hazaw-033", "hazaw-040", "hazaw-041", "hazaware-001", "hazaware-003",
    "hazaware-011", "hazaware-012", "hazaware-014", "hazaware-016",
    ],
    bravo: [
    "hazaw-001", "hazaw-004", "hazaw-006", "hazaw-007", "hazaw-009", "hazaw-031", "hazaw-034",
    "hazaw-035", "hazaw-036", "hazaw-039", "hazaw-043", "hazaware-007", "hazaware-008",
    "hazaware-010", "hazaware-015", "hazaware-019", "hazaware-020",
    ],
    charlie: [
    "hazaw-008", "hazaw-011", "hazaw-013", "hazaw-016", "hazaw-019", "hazaw-022", "hazaw-024",
    "hazaw-026", "hazaw-027", "hazaw-038", "hazaw-044", "hazaw-048", "hazaw-049", "hazaware-002",
    "hazaware-006", "hazaware-018",
    ],
    delta: [
    "hazaw-010", "hazaw-014", "hazaw-015", "hazaw-018", "hazaw-020", "hazaw-021", "hazaw-023",
    "hazaw-029", "hazaw-030", "hazaw-042", "hazaw-045", "hazaw-050", "hazaware-004",
    "hazaware-005", "hazaware-013", "hazaware-017",
    ],
  },
  "hazmat-operations": {
    alpha: [
    "hazops-008", "hazops-012", "hazops-014", "hazops-019", "hazops-033", "hazops-035",
    "hazops-036", "hazops-040", "hazops-042", "hazops-047", "hazops-048", "hazops-050",
    ],
    bravo: [
    "hazops-001", "hazops-002", "hazops-004", "hazops-009", "hazops-017", "hazops-018",
    "hazops-024", "hazops-025", "hazops-026", "hazops-032", "hazops-038", "hazops-045",
    "hazops-049",
    ],
    charlie: [
    "hazops-007", "hazops-011", "hazops-013", "hazops-015", "hazops-016", "hazops-027",
    "hazops-029", "hazops-037", "hazops-039", "hazops-041", "hazops-044", "hazops-046",
    ],
    delta: [
    "hazops-003", "hazops-005", "hazops-006", "hazops-010", "hazops-020", "hazops-021",
    "hazops-022", "hazops-023", "hazops-028", "hazops-030", "hazops-031", "hazops-034",
    "hazops-043",
    ],
  },
};

/**
 * THE 2024 EXAM ROSTERS — FI-I + FI-II (Inspector Year-Pick
 * sales-form rider, Nov 7, 2026: the exam pick follows the
 * purchased edition, so the rosters key per track × year).
 * Transcribed by script from the Division's construction of
 * record (files/Inspector Banks - 2024 BANKS BUILD RECORD -
 * DIVISION RETURN - 2026-11-07.md §7.1/§7.2 — constructed on
 * the 2024 banks by the estate's own reserve machinery,
 * seed 20261107; PLI wave-1 verified the roster arithmetic —
 * pins, tallies, disjointness and exhaustiveness over the
 * served sets reconcile at first-hand measure). The rosters'
 * own verification limb (the cite wave's execution-required
 * replication read) is PLI's wave-2 work and does not hold
 * this transcription: the ID lists are the record's, verbatim.
 * IDs only, like EXAM_SETS — serving intersects a roster with
 * the EDITION bank (lib/questions.ts bankForYear) and the
 * request-time exclusion filter. No face resolves a 2024
 * roster until the sales wiring lands; EXAM_SETS (2021)
 * remains every caller's default.
 */
export const EXAM_SETS_2024: Record<string, Record<ExamId, readonly string[]>> = {
  "fi1": {
    alpha: [
    "fi1-008", "fi1-016", "fi1-024", "fi1-027", "fi1-033", "fi1-049", "fi1-053", "fi1-055",
    "fi1-071", "fi1-073", "fi1-083", "fi1-086", "fi1-090", "fi1-ibc-004", "fi1-ibc-006", "fi1-ibc-007",
    "fi1-ibc-012", "fi1-ibc-025", "fi1-ibc-027", "fi1-ibc-028", "fi1-ibc-032", "fi1-ibc-036",
    ],
    bravo: [
    "fi1-002", "fi1-004", "fi1-010", "fi1-011", "fi1-026", "fi1-029", "fi1-032", "fi1-036",
    "fi1-037", "fi1-040", "fi1-041", "fi1-045", "fi1-058", "fi1-066", "fi1-075", "fi1-084",
    "fi1-087", "fi1-089", "fi1-ibc-015", "fi1-ibc-023", "fi1-ibc-034", "fi1-ibc-041", "fi1-ibc-044",
    ],
    charlie: [
    "fi1-005", "fi1-009", "fi1-014", "fi1-015", "fi1-019", "fi1-020", "fi1-025", "fi1-028",
    "fi1-031", "fi1-034", "fi1-038", "fi1-050", "fi1-056", "fi1-063", "fi1-068", "fi1-081",
    "fi1-092", "fi1-ibc-001", "fi1-ibc-002", "fi1-ibc-016", "fi1-ibc-035", "fi1-ibc-043",
    ],
    delta: [
    "fi1-001", "fi1-003", "fi1-007", "fi1-013", "fi1-021", "fi1-023", "fi1-030", "fi1-042",
    "fi1-043", "fi1-046", "fi1-047", "fi1-060", "fi1-061", "fi1-074", "fi1-080", "fi1-093",
    "fi1-ibc-005", "fi1-ibc-013", "fi1-ibc-017", "fi1-ibc-018", "fi1-ibc-033", "fi1-ibc-037",
    ],
  },
  "fi2": {
    alpha: [
    "fi2-006", "fi2-012", "fi2-013", "fi2-018", "fi2-020", "fi2-022", "fi2-029", "fi2-030",
    "fi2-038", "fi2-041", "fi2-048", "fi2-050", "fi2-draft-006",
    ],
    bravo: [
    "fi2-001", "fi2-004", "fi2-005", "fi2-010", "fi2-015", "fi2-026", "fi2-027", "fi2-035",
    "fi2-039", "fi2-043", "fi2-044", "fi2-049", "fi2-draft-001",
    ],
    charlie: [
    "fi2-003", "fi2-009", "fi2-011", "fi2-014", "fi2-019", "fi2-021", "fi2-028", "fi2-032",
    "fi2-033", "fi2-047", "fi2-draft-004", "fi2-draft-005",
    ],
    delta: [
    "fi2-002", "fi2-007", "fi2-016", "fi2-017", "fi2-024", "fi2-025", "fi2-031", "fi2-036",
    "fi2-040", "fi2-045", "fi2-046", "fi2-draft-003",
    ],
  },
};

/** The roster for one exam of one track (empty for an unknown pair).
 *  With year 2024, the track's 2024 roster when one stands (FI-I ·
 *  FI-II), else the standing roster. No year = the standing roster. */
export function examRoster(cert: string, exam: ExamId, year?: 2021 | 2024): readonly string[] {
  if (year === 2024) {
    const variant = EXAM_SETS_2024[cert]?.[exam];
    if (variant) return variant;
  }
  return EXAM_SETS[cert]?.[exam] ?? [];
}
