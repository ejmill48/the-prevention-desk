/**
 * THE 4 Ls — STAGED RECORDS (the audit-only file). This file is
 * imported by scripts/four-ls-audit.mjs ONLY. Nothing the player
 * serves imports it, at any access level — the staging
 * discipline of the games slate (the TIC Step-7 pattern).
 *
 * WHAT STANDS HERE NOW (after the Oct 31, 2026 passes):
 *  · THE TEACHING NOTES' RECORDS — both notes' items stand
 *    DISPOSED by adoption: item 4 (the teaching notes + the seam,
 *    adopted Oct 31, 2026, 16:15 PDT — the seam itself is of
 *    record in lib/four-ls-data.ts, printed with the framework)
 *    and item 6 (the wind-flag dissent, adopted as a STANDING
 *    READOUT RULE, Oct 31, 2026, 16:19 PDT). The note texts stand
 *    as written — the adoptions judged them in place. They stay
 *    in this audit-only file because no served surface prints
 *    the notes as a set; the seam is the one adopted sentence
 *    that prints, and it prints from the data source.
 *  · THE AUTHORING-FORM PROBE — one determination record
 *    authored in the adopted option-set form (the schema below
 *    carries it: options[] of { text · keyed · misreadClass ·
 *    feedback } + keyLetter), proving the staged schema can
 *    express the design the law requires. It is a form probe on
 *    an invented fixture — not rep content, never served.
 *
 * THE WORKED REP NO LONGER STANDS HERE: it PASSED AS WRITTEN
 * (Eric, ballot tap, Oct 31, 2026, 16:17 PDT) and loaded as the
 * model rep of record — its served home is lib/four-ls-rep.ts,
 * re-exported by the single data source. Its census flags stand
 * disposed by the pass as written (see that module's header).
 *
 * The LIFT definition is NOT restated in this file — it stands
 * of record in lib/four-ls-data.ts, the single place it prints.
 */
import type { FourLsAuthoredOption } from "./four-ls-data";

export const STAGED_STATUS = "GREY — authored content, awaiting Eric's accuracy pass; serves nowhere";

export interface StagedRepDetermination {
  line: "LIFE" | "LIFT" | "LAYOUT" | "LOCATION";
  question: string;
  filed: string;
  readout: "hit" | "missed" | "reported but read wrong";
  readoutNote: string;
  /** Topic 8 claims consumed BY REFERENCE on this line — IDs only;
   *  the claims' content lives in Topic 8 and is not restated. */
  claimRefs: string[];
  /** THE AUTHORING FORM (GATE 2's adopted design): the
   *  determination's option set, when the authoring act authors
   *  it — four options, exactly one keyed, each wrong option
   *  carrying its named misread class + feedback. Optional in
   *  the schema because records transcribed before the form
   *  existed (the passed rep's among them) carry none — the
   *  form is where NEW authored sets land, asserted by the
   *  audit on the probe below. */
  options?: FourLsAuthoredOption[];
  /** The keyed option's letter ("A"–"D"), carried as data so
   *  rotation across reps is assertable. Present exactly when
   *  `options` is. */
  keyLetter?: string;
}

/**
 * THE FORM PROBE — one determination authored whole in the
 * adopted form, on an invented fixture scene (a drill-yard
 * shed; its stated facts are the only truth its key rests on).
 * It proves the staged schema carries the form — 4 options ·
 * 1 keyed · 3 named misreads, one of each adopted class ·
 * feedback per wrong option · keyLetter as data. NOT rep
 * content; nothing serves it.
 */
export const FOUR_LS_STAGED_FORM_PROBE: StagedRepDetermination = {
  line: "LIFE",
  question: "What are the life hazards and survivability conditions?",
  filed: "Reported — unaccounted (form probe — the keyed filing).",
  readout: "hit",
  readoutNote:
    "Form probe — this note exists to carry the record's shape, not to teach. The probe's scene: a drill-yard shed dressed as a cottage flat; a role-player occupant reported inside by the drill card and not yet out.",
  claimRefs: [],
  options: [
    { text: "None reported — the drill card lists no occupant.", keyed: false, misreadClass: "contradicts-the-scene", feedback: "The drill card lists a role-player occupant. 'None reported' contradicts the probe scene's stated fact." },
    { text: "Reported — accounted for: the occupant is out and logged.", keyed: false, misreadClass: "overstates-the-evidence", feedback: "The drill card reports the occupant not yet out. 'Out and logged' prints a resolution the probe scene does not carry." },
    { text: "Reported — unaccounted: the occupant is reported inside and not yet out.", keyed: true, misreadClass: null, feedback: null },
    { text: "Reported — confirmed rescued by the first crew.", keyed: false, misreadClass: "omits-or-misinterprets-an-essential-part", feedback: "No crew has entered in the probe scene. The option skips the unaccounted state the report actually carries — the essential fact of the filing." },
  ],
  keyLetter: "C",
};

export const FOUR_LS_STAGED_NOTES = [
  {
    status:
      "ADOPTED — accuracy-pass item 4 DISPOSED (Eric, Oct 31, 2026, 16:15 PDT); the note stands as written and the distinction's statement of record is the seam (lib/four-ls-data.ts)",
    passItem: "Accuracy-pass item 4 (teaching notes)",
    id: "note-lift-vs-location",
    title: "The LIFT↔LOCATION distinction (Panel finding F-5)",
    text: "What LIFT does not file: a room. The column is evidence about the fire — its heat, and a pointer toward its location. The determination of the location is the fourth question, and it is answered from the openings, not the sky. (Stated in the worked rep as a GREY teaching note for Eric's pass — authored content, not a rewrite of the coinage.)",
  },
  {
    status:
      "ADOPTED AS A STANDING READOUT RULE — accuracy-pass item 6 DISPOSED (Eric, Oct 31, 2026, 16:19 PDT): whenever a scenario carries wind, the flag prints beside the LIFT determination readout, every time — a LIFT readout never prints clean over a wind-bent column",
    passItem: "Accuracy-pass item 6 (the LIFT readout's wind flag)",
    id: "note-wind-flag",
    title: "The wind-flag print rule — the simulated training officer's dissent, carried for Eric's verdict",
    text: "When a scenario carries wind, LIFT's readout should print that flag next to the determination, every time, so the student learns the read with its confound attached instead of learning a clean answer the street will not give him. Score the determination — but never let it print clean. (The instrument ships the mechanism — the derivation bends the keyed behavior on wind and the readout carries the flag line; whether it prints on passed content is Eric's call at this item.)",
  },
];
