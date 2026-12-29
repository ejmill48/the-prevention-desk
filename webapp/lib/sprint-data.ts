/**
 * The Triage-Call Sprint — C-9's scenario form (the `sprint` family).
 * A timed street of structures under an approaching interface fire:
 * one triage call per structure in course/169's anatomy — commit
 * resources · preparatory defense · do not commit — the one deciding
 * feature named per call; conditions evolving; the round ends with
 * the structural planned debrief. Form of record: the Triage-Call
 * Sprint design spec (Tranche 5, adopted Nov 5, 2026), SME-PASSED
 * WHOLE by Eric. The six streets below are PLI-DISCHARGED WHOLE
 * (0 defects across the stock, PLI's six discharge records, Nov 6,
 * 2026) and PASSED AT THE SEAT under Eric's standing direction
 * (Secretary Entries 4957/4958). Class: C-9 (WUI Structure Triage).
 * Content is transcribed verbatim from the six authored street
 * files (Research, Innovation & Growth Division, Nov 6, 2026);
 * markdown emphasis markers are stripped, the words are the files'
 * own.
 *
 * The form serves also as the class's created assessment layer
 * while its bank stands at zero, and it names itself exactly that
 * on its face: a practice assessment of triage reasoning. The key
 * comparison is feature-first — a call matching the key for the
 * wrong stated feature is the right call on the wrong reason.
 *
 * ★ THE FENCES BIND THIS FILE WHOLE (the spec's §8): considerations
 * never doctrine (course/169's anatomy and considerations, taught
 * as considerations) · no real-incident material — all streets are
 * constructed, their names, structures, and fires authored wholes ·
 * no "saves" language and no outcome narration anywhere, in
 * streets, debriefs, and member records alike — structures are
 * triaged; what the fire did afterward is never narrated · NFPA
 * 1140 cited only through course/169's frame · no score, no
 * percentage, no readiness verdict, no pass/fail, no exam claim on
 * any Sprint surface · the record lives in the member's wall only;
 * nothing about a member's street record reports to any department
 * or employer surface.
 */

export type SprintCall = "commit" | "preparatory" | "do-not-commit";

export const SPRINT_CALLS: { key: SprintCall; label: string }[] = [
  { key: "commit", label: "commit resources" },
  { key: "preparatory", label: "preparatory defense" },
  { key: "do-not-commit", label: "do not commit" },
];

export interface SprintFeature {
  key: string;
  label: string;
}

export interface SprintStructure {
  n: number;
  name: string;
  position?: string;
  description: string;
  keyFeature: string;
  keyFeatureGloss: string;
  keyCall: SprintCall;
  debrief: string;
}

export interface SprintBeat {
  beforeStructure: number;
  text: string;
}

export interface SprintStreet {
  id: string;
  name: string;
  faceStatement: string;
  setting: string;
  openingConditions: string;
  clockLabel: string;
  clockMinutes: number;
  features: SprintFeature[];
  beats: SprintBeat[];
  structures: SprintStructure[];
  transferLine: string;
  recordFace: string;
}

export interface SprintSet {
  id: string;
  title: string;
  classLine: string;
  formLine: string;
  streets: SprintStreet[];
}

const SPRINT_FEATURES: SprintFeature[] = [
  { key: "defensible-space", label: "defensible space" },
  { key: "construction", label: "construction" },
  { key: "roof", label: "roof" },
  { key: "access", label: "access" },
  { key: "water", label: "water" },
  { key: "slope-position", label: "slope position" },
  { key: "fire-behavior", label: "fire behavior" },
];

const RECORD_FACE =
  "The record (in the member's wall only; nothing reports to any department or employer surface): the calls made · the features named · the debrief completed. Uncalled structures record as uncalled — the street's datum on time, without blame.";

export const SPRINT_SET: SprintSet = {
  id: "triage-call-sprint",
  title: "The Triage-Call Sprint",
  classLine:
    "C-9 (WUI Structure Triage) — the Sprint serves also as the class's created assessment layer while its bank stands at zero.",
  formLine:
    "A timed street of structures under an approaching interface fire; one triage call per structure in course/169's anatomy (commit resources · preparatory defense · do not commit); the one deciding feature named per call; conditions evolving; the round ends with the structural planned debrief. A practice assessment of triage reasoning, and it names itself exactly that, on its face. Considerations never doctrine; NFPA 1140 cited only through course/169's frame.",
  streets: [
    {
      id: "street-1",
      name: "Alder Creek Lane",
      faceStatement:
        "What this is, on its face: a practice assessment of triage reasoning on a class whose bank is zero. It names itself exactly that. No score, no percentage, no readiness verdict, no pass/fail — the record is your calls, the features you named, and the debrief, and it lives in your wall only.\n\nThe street is constructed. Alder Creek Lane does not exist. Its structures, conditions, and fire are authored wholes — no real incident, no real address, no real structure's story. Considerations, never doctrine: every call here is a resource consideration read off a structure's features, in course/169's anatomy — this street issues no department policy, no evacuation direction, and no command decision for anyone's incident.",
      setting:
        "Alder Creek Lane — a two-way residential street climbing a brush-covered ridge shoulder, eight constructed structures presented in street order, odd numbers on the uphill side.",
      openingConditions:
        "Opening conditions (the street's authored facts). A wildfire is working in the brush below the ridge, about a mile out and moving with the wind: northwest wind at about 15 miles per hour, pushing the fire toward the street's lower end. The slope under the street rises steadily toward its upper end, where a brush-filled drainage crosses behind the last two structures. The street is two-way with a turnaround at the top, except where a single-lane spur serves the last uphill house. Water: hydrants at the street's mouth and at its mid-point corner. The neighborhood's evacuation state is read as a condition, as the class teaches it: the evacuation is underway on the AHJ's own direction — it is a fact this street prices, never a decision this street makes.",
      clockLabel: "8 structures · about 12 minutes",
      clockMinutes: 12,
      features: SPRINT_FEATURES,
      beats: [
        {
          beforeStructure: 5,
          text: "Wind shifting southwest — the fire's flank now bears on the upper half of the street. Structures 5 through 8 are called against the street as it now stands; no call already made is changed by this.",
        },
        {
          beforeStructure: 8,
          text: "Spot fire reported in the brush lot behind the street's end — the last structure's exposure now comes from two sides. Structure 8 is called against the street as it now stands.",
        },
      ],
      structures: [
        {
          n: 1,
          name: "the fence-line house",
          position: "lower street",
          description:
            "Tile roof in good order, enclosed eaves, screened vents, gutters clear. Stucco walls. The parcel is cleared around the house — except behind it: a wooden fence runs unbroken from the brush at the wildland edge, along the parcel line, straight to a combustible deck built against the rear wall, with stored material beneath the deck.",
          keyFeature: "defensible-space",
          keyFeatureGloss:
            "the fence-and-deck fuel bridge from the wildland edge to the rear wall",
          keyCall: "preparatory",
          debrief:
            "On this structure the roof, vents, and walls all read resistant — and none of them decides it. The fence is the parcel's fuse: an unbroken combustible line conducting flame from the wildland edge to a deck against the wall, with stored material completing the bridge. That is a preparable defect — the bridge can be broken, the under-deck storage moved, the rear face staged for defense — which is what preparatory defense exists for. The opening conditions decide the rest: a mile of distance is time, and time is what preparation spends.",
        },
        {
          n: 2,
          name: "the shake-roof house",
          position: "lower street",
          description:
            "Weathered wood shake roof, its valleys holding seasons of needle litter; open eaves. The parcel around it is cleared, the street frontage is wide, and a hydrant stands at the street's mouth below it. Walls are wood siding, windows intact.",
          keyFeature: "roof",
          keyFeatureGloss:
            "the weathered shake covering and its littered valleys, the ember landing field",
          keyCall: "do-not-commit",
          debrief:
            "The cleared parcel and the near hydrant argue for this structure, and the debrief names them honestly — considerations are weighed, not ignored. They are outweighed by the landing field above them: a weathered shake roof with littered valleys receives the ember storm across its whole surface at once, and no crew assignment in the street's window re-makes a roof. Resources held here are resources spent where they can change a read. The call is a statement about resources and conditions at this moment — not a prediction about this structure, and the debrief makes none.",
        },
        {
          n: 3,
          name: "the vent house",
          position: "lower street",
          description:
            "Tile roof, tight and clean; enclosed eaves. But the gable vent facing the brush is unscreened, and both gutters along the brush side are choked with leaves and needles. The parcel is cleared; access is two-way and easy.",
          keyFeature: "construction",
          keyFeatureGloss:
            "the unscreened gable vent, an open door into the attic void (its choked gutters ride with it)",
          keyCall: "preparatory",
          debrief:
            "The clean tile roof invites a quick commit, and the gutters argue the vent's case for it: brands collect in the choked gutter line at the eave, and the unscreened gable vent is the attic's open door — an exterior ember exposure converted into an interior fire without flame touching the building. Both defects are detail-sized and fixable inside the window: gutters cleared, the vent covered, the defense staged. Preparatory defense is the call that prices receptive details at what they cost to mitigate.",
        },
        {
          n: 4,
          name: "the spur house",
          position: "mid-street, uphill side",
          description:
            "The street's best construction so far: tile roof, screened vents, stucco, cleared parcel, clear gutters. It stands at the end of the street's single-lane spur, whose only route back crosses the ground the fire is moving toward; against the fire's authored timeline, the spur's egress window is short and closing.",
          keyFeature: "access",
          keyFeatureGloss: "the single-lane spur and its closing egress window",
          keyCall: "do-not-commit",
          debrief:
            "The street's best construction, and the street's clearest refusal — the pair teaches the lesson. A commitment whose single route out crosses the fire's path, on a closing window, is a trap wearing a plan's clothes: access and egress price every call, ahead of the structure's own features. The evacuation state read at the street's opening is part of this price — it is a condition the call reads, set by the authority whose decision it is, and this street's call changes nothing about it.",
        },
        {
          n: 5,
          name: "the slope house",
          position: "upper street",
          description:
            "Mid-slope above the brush-filled drainage. Construction is mixed: a composition roof in fair order, screened vents, wood siding; a deck on the downhill side holds furniture and stored material; the parcel's uphill side is cleared, its downhill edge runs to brush. Egress is the two-way street, still open.",
          keyFeature: "slope-position",
          keyFeatureGloss:
            "mid-slope above the brush drainage, the flank now bearing on the upper street",
          keyCall: "preparatory",
          debrief:
            "The wind shift is this structure's debrief subject: the flank bearing on the upper street re-prices a mid-slope position above a brush drainage — fire runs uphill, and the drainage is its road. The structure's own read is mixed, settled in neither direction: fair roof, screened vents, an open two-way egress, and a set of mitigable items (the deck's furniture and stored material, the downhill edge). Preparatory defense spends the window on those items and stages the defense; the position is why the call stops short of commitment, and why it does not fall to refusal either.",
        },
        {
          n: 6,
          name: "the corner house",
          position: "upper street",
          description:
            "Stucco and tile, screened vents, enclosed eaves, gutters clear, parcel cleared on all sides, wide separation from both neighbors. The mid-street hydrant stands at its corner. Two-way access, turnaround above it.",
          keyFeature: "water",
          keyFeatureGloss:
            "the corner hydrant at a cleared, resistant, well-separated structure",
          keyCall: "commit",
          debrief:
            "Every station of the walk reads in this structure's favor — resistant assembly, cleared parcel, wide separation — and the corner hydrant is the consideration that turns a good structure into a workable commitment: water at the corner is what a committed crew actually defends with. Commit resources is the street's affirmative call, and it is made here on the whole read, with water named because water is the input the commitment consumes first.",
        },
        {
          n: 7,
          name: "the tight-pair house",
          position: "upper street",
          description:
            "The street's one tight pair: this house stands about fifteen feet from its downhill neighbor, the pair's downwind member under the shifted wind. Its brush-side windows are older single glazing facing that neighbor across the gap. Its own roof, vents, and parcel are in good order — but its neighbor's parcel carries heavy fuels against the shared line, and the neighbor's construction is the street's most receptive.",
          keyFeature: "fire-behavior",
          keyFeatureGloss:
            "the tight pair: structure-to-structure spread across a fifteen-foot gap from a receptive, heavily fueled neighbor",
          keyCall: "commit",
          debrief:
            "This structure's own features are in good order, and its call is decided off its own parcel entirely: at about fifteen feet, with a receptive and heavily fueled neighbor on the pair's other side and the shifted wind across the gap, the exposure is structure-to-structure — radiant heat and the neighbor's own ember production priced at the distance Lesson 6 teaches. Defending this structure is defending the street's pattern at its weak link: the pair is where the street's fire problem lives, and commitment is priced accordingly.",
        },
        {
          n: 8,
          name: "the last house",
          position: "street's end, below the turnaround",
          description:
            "Composition roof in good order, screened vents, siding sound, front parcel cleared, two-way access with the turnaround at its door. Behind it, the brush lot where the spot fire is now reported; its rear deck is clear of stored material, but the rear parcel edge runs unbroken to the lot's brush.",
          keyFeature: "fire-behavior",
          keyFeatureGloss: "the spot fire: the exposure now arrives from two sides",
          keyCall: "commit",
          debrief:
            "The spot fire is the read: the last house was the street's sound final structure on its front facts — roof, vents, access, turnaround — and the announced spot fire in the brush lot behind it makes its exposure two-sided, with an unbroken rear parcel edge running to that lot's brush. The call commits resources because the structure is defensible and now genuinely pressed; the rear edge is named in the debrief as the first preparation item inside the commitment. The evolution changed the read, as evolution is authored to do — it falsified no call already made, because it landed before this structure was called.",
        },
      ],
      transferLine:
        "Alder Creek Lane most exercised one consideration across its eight calls: the detail that conducts — fence, gutter, vent, parcel edge — the receptive detail, readable from the street in seconds, decided more calls here than any roof or wall did. Carry that eye to the next street: walk the details first.",
      recordFace: RECORD_FACE,
    },
    {
      id: "street-2",
      name: "Juniper Wash Court",
      faceStatement:
        "What this is, on its face: a practice assessment of triage reasoning on a class whose bank is zero. It names itself exactly that. No score, no percentage, no readiness verdict, no pass/fail — the record is your calls, the features you named, and the debrief, and it lives in your wall only.\n\nThe street is constructed. Juniper Wash Court does not exist. Its structures, conditions, and fire are authored wholes — no real incident, no real address, no real structure's story. Considerations, never doctrine: every call here is a resource consideration read off a structure's features, in course/169's anatomy — this street issues no department policy, no evacuation direction, and no command decision for anyone's incident.",
      setting:
        "Juniper Wash Court — a short court on open flats at the scrub edge: a loop with a turnaround at its head, seven constructed structures presented in the order a crew works the court. A dry wash crosses the court's north arm under a single timber bridge, and a shallow draw — the wash's upper course — comes down through the scrub behind the court's head, aligned with the prevailing wind.",
      openingConditions:
        "Opening conditions (the street's authored facts). A wildfire is working in the grass-and-scrub flats west of the court, about two miles out, moving with a west wind at about 20 miles per hour — light, flashy fuels and a steady wind, which is the flats' way of saying the street's timeline is short. Water: one hydrant, at the court's entrance — the court's whole length is the distance every other structure stands from it. The neighborhood's evacuation state is read as a condition, as the class teaches it: the evacuation is underway on the AHJ's own direction — it is a fact this street prices, never a decision this street makes.",
      clockLabel: "7 structures · about 10 minutes",
      clockMinutes: 10,
      features: SPRINT_FEATURES,
      beats: [
        {
          beforeStructure: 4,
          text: "The ember cast is now reaching the court — brands are landing on roofs and parcels ahead of the front. Structures 4 through 7 are called against the street as it now stands; no call already made is changed by this.",
        },
        {
          beforeStructure: 6,
          text: "First structure ignitions are reported on the adjoining street — the fire's second engine, structures igniting structures, is running in the neighborhood. Structures 6 and 7 are called against the street as it now stands; no call already made is changed by this.",
        },
      ],
      structures: [
        {
          n: 1,
          name: "the entrance house",
          position: "the court's mouth",
          description:
            "Tile roof in good order, enclosed eaves, screened vents, gutters clear; stucco walls. What the parcel adds: clearance deep on every side — the court's widest fuel-free ground, wide separation from both neighbors, nothing stored or planted against the walls. The entrance hydrant stands across the court from its drive.",
          keyFeature: "defensible-space",
          keyFeatureGloss:
            "clearance deep on every side: the fuel-free ground a committed crew works inside of",
          keyCall: "commit",
          debrief:
            "Every station of the walk reads in this structure's favor, and the debrief names the supporting facts honestly — the resistant assembly, the hydrant across the court. What decides the call is the ground: clearance deep on every side is the working room a commitment consumes — the fuel-free zone inside which a crew's defense is a plan rather than a hope. Commit resources is the street's first affirmative call, and it is made on the space, with the assembly and the water as its supports.",
        },
        {
          n: 2,
          name: "the buried-roof house",
          position: "west side",
          description:
            "Composition roof, its covering sound where it can be seen — but the low-slope surface carries a seasons-deep bed of juniper needles and leaves across it, banked around the roof units and along the valley, and a mature juniper overhangs the roof's west half, still shedding into it. The gutters carry the same bed at the eave line. Parcel cleared, vents screened, access easy, separation fair.",
          keyFeature: "roof",
          keyFeatureGloss:
            "the seasons-deep needle-and-leaf bed across a sound covering: the landing field is debris, not material",
          keyCall: "preparatory",
          debrief:
            "The covering is sound, and that is exactly the read this structure teaches: the landing field here is not the roof's material but what seasons have laid on it — a needle-and-leaf bed banked around the units and down the valley, fed from above by the overhanging juniper, with the gutter line carrying the same bed at the eave. An ember storm does not test the composition; it tests the bed. The bed is also the window's work: it can be cleared, the gutter line with it, inside the street's timeline — which is what preparatory defense exists for. The call stops short of commitment for the overhang's sake: the shed continues while anyone works, and the debrief names that as the honest limit of the preparation.",
        },
        {
          n: 3,
          name: "the bridge house",
          position: "the north arm, across the wash",
          description:
            "Tile roof, screened vents, stucco walls, cleared parcel — the court's strongest features so far. It is reached one way: across the court's timber bridge over the dry wash, a narrow single-lane span, its deck weathered, the only crossing in or out for anything on wheels — apparatus, crews, and the structure's own occupants' route all priced across the same boards.",
          keyFeature: "access",
          keyFeatureGloss:
            "the timber bridge: the only crossing, priced before any structure feature",
          keyCall: "do-not-commit",
          debrief:
            "The court's strongest features, and the street's clearest refusal — the pair teaches the lesson, as it is meant to. Every commitment to this structure crosses one narrow timber span: in, while working, and out — apparatus, crews, and egress all priced across the same weathered boards, against a timeline the flats have made short. Lesson 7's read governs: a crossing is an access fact, and access prices every call ahead of the structure's own features. The call is a statement about resources and conditions at this moment — not a prediction about this structure, and the debrief makes none.",
        },
        {
          n: 4,
          name: "the crawlspace house",
          position: "the loop's east side",
          description:
            "Composition roof in good order, gutters clear, parcel cleared, siding sound. But at the wall's base on the scrub side, the crawlspace vents stand unscreened — openings into the void under the floor, set in the collection zone where brands and litter gather against the siding, and litter is banked along that base now, while the ember cast arrives.",
          keyFeature: "construction",
          keyFeatureGloss:
            "the unscreened crawlspace vents at the wall's base, in the brands' collection zone",
          keyCall: "preparatory",
          debrief:
            "The ember cast is this structure's debrief subject: it landed before this structure was called, and it converts the read from theory to weather — brands are arriving, and they collect where brands collect, at the base of the wall, in the litter banked there. The crawlspace vents stand unscreened in exactly that zone: an opening into the void under the floor, the under-structure's version of the attic's open door. Both defects are detail-sized and fixable inside the window — the vents covered, the base cleared, the defense staged — and preparatory defense is the call that prices receptive details at what they cost to mitigate.",
        },
        {
          n: 5,
          name: "the draw house",
          position: "the court's head, below the turnaround",
          description:
            "The draw comes down through the scrub behind this parcel, aligned with the west wind — the terrain's own road, aimed at this lot. Composition roof in fair order, screened vents, wood siding; a deck on the draw side holds furniture and stored material; the parcel's draw edge runs to brush standing in the draw itself. Egress is the court's loop and the turnaround at its door, both open.",
          keyFeature: "slope-position",
          keyFeatureGloss:
            "the draw aligned with the wind: terrain's road, aimed at this parcel",
          keyCall: "preparatory",
          debrief:
            "Nothing on this structure's walk is decisive in either direction — fair roof, screened vents, an open loop for egress — and that is the point: the call is decided off the structure entirely, by where it stands. The draw behind the parcel is terrain doing what terrain does: a channel aligned with the wind, brush standing in it, aimed at this lot — fire runs the ground's roads before it tests anyone's walls. The position is why the call stops short of commitment. It does not fall to refusal because the window's work is real: the deck's load moved, the draw edge at the parcel line cut back, the defense staged against the run the draw delivers — and the turnaround at the door keeps the crew's way out as open as the court's geography allows.",
        },
        {
          n: 6,
          name: "the source house",
          position: "the court's center",
          description:
            "The court's most receptive structure, standing between two resistant ones at the court's tightest spacing — about twenty feet of gap on each side. Wood siding, a combustible deck wrapping two sides with stored material beneath it, fence lines running from its parcel to both neighbors' lines. Its neighbors read tile and stucco, screened and cleared: the gaps around this structure are the pattern's short bridges, and this structure is their common end.",
          keyFeature: "fire-behavior",
          keyFeatureGloss:
            "the pattern's source: the receptive structure whose ignition exposes both resistant neighbors across their gaps",
          keyCall: "commit",
          debrief:
            "The second evolution beat is this structure's read: with ignitions reported on the adjoining street, the neighborhood's fire problem is no longer only the front's — it is the pattern's, structures igniting structures, and this structure is where the court's pattern is weakest. Not because it is threatened: because it is the threat's address. The receptive member of the court's tightest spacing, fenced to both neighbors, decked and stored — if the pattern takes a bridge across this court, this structure is the bridge. Defending it is defending both resistant neighbors at the one point where their own features cannot defend themselves: their gaps end at this parcel. Commit resources prices the weak link at what the weak link carries — the street on either side of it.",
        },
        {
          n: 7,
          name: "the far house",
          position: "the loop's last lot",
          description:
            "Composition roof sound, vents screened, eaves enclosed, parcel cleared, separation fair, the loop open both ways past its door. Read station by station, nothing on this structure is receptive and nothing is outstanding — and the court's only hydrant stands at its entrance, the full length of the court away, against a timeline the flats have already made short.",
          keyFeature: "water",
          keyFeatureGloss:
            "the court's only hydrant at its full length, against the street's short timeline",
          keyCall: "do-not-commit",
          debrief:
            "Read station by station, this structure gives the walk nothing to refuse: sound roof, screened vents, cleared parcel, open egress. The refusal is priced off the parcel, in the street's scarcest input. Water is what a commitment consumes first, and this structure stands at the far end of the court's only supply — the hydrant at the entrance, the court's full length away — against a timeline already short and shortening. Nor does preparatory defense fit it: preparation mitigates receptive details, and this structure has none worth a crew's window; a defense staged where it cannot be watered is a gesture, not a call. Resources held here are resources kept where water and features meet. The call is a statement about resources and conditions at this moment — not a prediction about this structure, and the debrief makes none.",
        },
      ],
      transferLine:
        "Juniper Wash Court most exercised one consideration across its seven calls: distance, priced — the length of a court between a hydrant and the structure that would consume its water, the width of one timber span between a crew and its work, the run of a draw between the scrub and a parcel's edge. More calls here were decided by how far things were than by any wall or roof. Carry that pricing to the next street: measure the distances first — the water, the way in and out, the ground's own roads — and let the structure's features speak second.",
      recordFace: RECORD_FACE,
    },
    {
      id: "street-3",
      name: "Tamarack Bench Road",
      faceStatement:
        "What this is, on its face: a practice assessment of triage reasoning on a class whose bank is zero. It names itself exactly that. No score, no percentage, no readiness verdict, no pass/fail — the record is your calls, the features you named, and the debrief, and it lives in your wall only.\n\nThe street is constructed. Tamarack Bench Road does not exist. Its structures, conditions, and fire are authored wholes — no real incident, no real address, no real structure's story. Considerations, never doctrine: every call here is a resource consideration read off a structure's features, in course/169's anatomy — this street issues no department policy, no evacuation direction, and no command decision for anyone's incident.",
      setting:
        "Tamarack Bench Road — a bench road cut across a steep, brush-covered canyon slope: one way in from its lower east end, a turnaround at its far west end, eight constructed structures presented in street order, alternating the uphill and downhill sides of the bench. A narrow, steep drainage — the bench's chimney draw — climbs the slope in line with the prevailing wind and crosses the road at its middle, running on up behind the uphill structures there.",
      openingConditions:
        "Opening conditions (the street's authored facts). A wildfire is working in the canyon brush below the bench, about a mile and a half out, moving with a south wind at about 12 miles per hour — a moderate wind on its own, and a different fact where the slope and the draw give it a road uphill. The fuels below and between the structures are cured brush and grass. Water: hydrants at the road's east entrance and at its west end, fed from a bench tank above the road's far end — the west hydrant is the far and high end of that supply. The neighborhood's evacuation state is read as a condition, as the class teaches it: the evacuation is underway on the AHJ's own direction — it is a fact this street prices, never a decision this street makes.",
      clockLabel: "8 structures · about 12 minutes",
      clockMinutes: 12,
      features: SPRINT_FEATURES,
      beats: [
        {
          beforeStructure: 4,
          text: "The fire has reached the base of the main slope and is making an uphill run — its distance to the street has closed to about half a mile, faster than the opening read, and the window on the road's upper half is now short. Structures 4 through 8 are called against the street as it now stands; no call already made is changed by this.",
        },
        {
          beforeStructure: 7,
          text: "The bench tank is draining under the neighborhood's demand and the west hydrant's pressure is falling — water at the road's far end is now limited, and still falling. Structures 7 and 8 are called against the street as it now stands; no call already made is changed by this.",
        },
      ],
      structures: [
        {
          n: 1,
          name: "the tank-corner house",
          position: "east end, downhill side",
          description:
            "Metal roof in good order, enclosed eaves, screened vents, gutters clear; stucco walls. The parcel is cleared, separation from its one neighbor is wide, and the road past its door is the bench's full width. The east hydrant stands at its corner, at the head of the tank's supply line — the strongest water position on the road.",
          keyFeature: "water",
          keyFeatureGloss:
            "the entrance hydrant at the head of the tank's supply, at a resistant, cleared, well-separated structure",
          keyCall: "commit",
          debrief:
            "The assembly, the clearance, and the separation all read in this structure's favor, and the debrief names them as supports. What decides the call is the corner: water is the input a commitment consumes first, and this structure stands where the street's water is strongest — the entrance hydrant at the head of the tank's line, before distance and elevation have taken anything from it. The street's later water facts are this call's contrast, and they are priced when they land; at the moment this call is made, the read is a resistant structure with the road's best water at its corner, and commit resources is the call that read supports.",
        },
        {
          n: 2,
          name: "the pergola house",
          position: "east half, uphill side",
          description:
            "Tile roof, tight and clean; screened vents; stucco walls; parcel cleared and gutters clear. Against the rear wall stands a wooden pergola over a combustible deck, its posts at the siding, the shaded void beneath the deck holding stored cushions, a stacked woodpile, and seasons of leaf litter banked against the wall's base.",
          keyFeature: "defensible-space",
          keyFeatureGloss:
            "the pergola-and-deck fuel bridge at the rear wall, its void loaded with stored fuel against the siding",
          keyCall: "preparatory",
          debrief:
            "On this structure the roof, vents, and walls all read resistant — and none of them decides it. The pergola is the parcel's bridge: a combustible structure standing on the wall, sheltering a loaded void — cushions, a woodpile, banked litter — against the siding, so that what lands in that void has fuel, shelter, and a wall in one place. That is a preparable defect at every point: the void cleared, the pile moved, the bridge's load taken off the wall, the rear face staged. Preparatory defense is the call that prices a fuel bridge at what it costs to unload, and the opening distance is the time that work spends.",
        },
        {
          n: 3,
          name: "the chimney house",
          position: "mid-road, uphill side, at the draw's head",
          description:
            "Composition roof in fair order, vents screened, siding sound, the parcel's flat ground cleared. Behind it the chimney draw tops out at this lot: a narrow, steep brush channel, aligned with the south wind, its fuels continuous from the slope below to the parcel's rear edge, the house set in the shallow saddle where the draw arrives. There is no turnaround at this lot; the bench road is its only way back.",
          keyFeature: "slope-position",
          keyFeatureGloss:
            "the saddle at the chimney draw's head: slope and wind in line, brush continuous to the rear edge",
          keyCall: "do-not-commit",
          debrief:
            "This structure's own read is fair in every particular, and the call is decided off its walls entirely — by where it stands. The draw behind it is the slope's own road: narrow, steep, brush-filled, aligned with the wind, and aimed at this lot, which sits in the saddle where the draw arrives. Fire runs ground like that at run speed, with the least warning on the street, and it arrives at the rear edge where the fuels run continuous to the parcel. A position that delivers the fire first and fastest, against a structure with no turnaround at its lot, prices the call before the structure's features are heard. The call is a statement about resources and conditions at this moment — not a prediction about this structure, and the debrief makes none. The slope run announced after this call confirmed the read's direction; it changed no call already made, and the debrief claims nothing from it beyond that.",
        },
        {
          n: 4,
          name: "the shutter house",
          position: "mid-road, downhill side",
          description:
            "Metal roof, screened vents, enclosed eaves, parcel cleared, gutters clear. Its canyon-facing wall is largely glass: broad older single-pane windows looking straight down the slope the fire is climbing, interior furnishings and drapes close behind the glass. The windows carry solid exterior metal shutters, standing open, sound on their tracks, closable from outside at ground level. Brush stands across the road below the parcel at about forty feet.",
          keyFeature: "construction",
          keyFeatureGloss:
            "the broad single-pane glazing facing the run, with sound exterior shutters standing open",
          keyCall: "preparatory",
          debrief:
            "The slope run is this structure's debrief subject: it landed before this structure was called, and it repriced the glass. A broad single-pane wall facing the run at about forty feet from the brush below is the interior's thin wall under radiant exposure — glazing failure there admits the outside fire to the furnishings and drapes standing close behind it. What keeps the call at preparation rather than refusal is printed on the same wall: sound exterior shutters, standing open, closable from the ground — the window's own mitigation, built in and waiting. Closing them, clearing what stands behind the glass, and staging the face is window-sized work inside the shortened window, and preparatory defense is the call that prices a receptive detail at what it costs to mitigate.",
        },
        {
          n: 5,
          name: "the shake house",
          position: "upper road, uphill side",
          description:
            "Weathered wood shake roof, its valleys holding seasons of needle litter; open eaves; wood siding. The parcel around it is cleared, the bench here is at its widest, and the west hydrant is two lots above it. Windows intact, vents as the open eaves leave them.",
          keyFeature: "roof",
          keyFeatureGloss:
            "the weathered shake covering and its littered valleys, the ember landing field",
          keyCall: "do-not-commit",
          debrief:
            "The cleared parcel and the near hydrant argue for this structure, and the debrief names them honestly — considerations are weighed, not ignored. They are outweighed by the landing field above them: a weathered shake roof with littered valleys receives the ember storm across its whole surface at once, and no crew assignment in the street's shortened window re-makes a roof. The uphill run shortened the window; it did not decide this call — the roof decided it at the opening read, and the run only removed the time in which a different argument could have been built. Resources held here are resources kept where they can change a read.",
        },
        {
          n: 6,
          name: "the pinch house",
          position: "upper road, downhill side, beyond the road's pinch",
          description:
            "The road's best construction: tile roof, screened vents, stucco, cleared parcel, clear gutters, wide separation. It stands beyond the bench road's one pinch — a single-lane narrows where the road crosses above the canyon on a retaining edge — and that pinch is its only route back east, on the segment the slope run reaches first. Against the street as it now stands, the pinch's egress window is short and closing.",
          keyFeature: "access",
          keyFeatureGloss:
            "the retaining-edge pinch: the only route back, on the segment the run reaches first, its window closing",
          keyCall: "do-not-commit",
          debrief:
            "The road's best construction, and the street's clearest refusal — the pair teaches the lesson. Every commitment to this structure returns through one single-lane pinch on a retaining edge, on the segment the slope run reaches first, with its window short and closing: a commitment whose only way back crosses the fire's earliest ground is a trap wearing a plan's clothes. Access and egress price every call, ahead of the structure's own features. The evacuation state read at the street's opening is part of this price — it is a condition the call reads, set by the authority whose decision it is, and this street's call changes nothing about it.",
        },
        {
          n: 7,
          name: "the pair house",
          position: "west end, uphill side",
          description:
            "Stucco and tile, screened vents, enclosed eaves, gutters clear, parcel cleared, the turnaround at its door. It is the resistant member of the road's one tight pair: about eighteen feet separate it from its downhill neighbor, the pair's receptive member, whose parcel carries fuels against the shared line. The west hydrant stands at this pair's corner, delivering at reduced pressure as announced.",
          keyFeature: "fire-behavior",
          keyFeatureGloss:
            "the tight pair: structure-to-structure spread across an eighteen-foot gap, this structure the pattern's resistant side",
          keyCall: "commit",
          debrief:
            "This structure's own features are in good order, and its call is decided at its side property line: at about eighteen feet, with a receptive and fueled neighbor on the pair's other side, the exposure is structure-to-structure — the pattern's spread priced at the distance Lesson 6 teaches. The falling pressure is this call's second fact, and the debrief prices it plainly: it is why a commitment here is made at this corner, while the corner hydrant still delivers, and not deferred to a street that will have less water later. Defending the pair's resistant member is defending the gap the pattern would otherwise cross; commit resources prices the weak link's bridge from its strong end.",
        },
        {
          n: 8,
          name: "the hedge house",
          position: "west end, downhill side, the pair's other member",
          description:
            "Metal roof in good order, screened vents, enclosed eaves, stucco walls — the assembly reads resistant at every station. Its parcel does not: a mature ornamental hedge runs unbroken along the wall's full length and touches the siding, a woodpile is stacked against the wall beside it, and a combustible shed stands between the hedge's end and the shared line with its uphill neighbor, completing a fuel line along the whole parcel face. The turnaround is at its door and the road back east is open.",
          keyFeature: "defensible-space",
          keyFeatureGloss:
            "the parcel's own fuel line: hedge at the siding, woodpile at the wall, shed completing the run to the shared line",
          keyCall: "preparatory",
          debrief:
            "The last house reads resistant at every station of the walk — and its parcel carries the street's most complete fuel line: a hedge touching the siding along its whole length, a woodpile stacked at the wall, a shed completing the run to the shared line, so that the pair's exposure and the wildland's both have a furnished road to this wall. None of that is the building, and all of it is movable: the pile relocated, the hedge cut back off the siding, the shed's end of the line broken, the face staged. That is preparatory defense's exact shape — hand work on parcel fuels, which the falling hydrant pressure does not price the way it prices a water commitment. The call stops short of commitment because the fuel line, until the work is done, is the structure's real face to the fire; it does not fall to refusal because the work is inside the window and the assembly behind it is sound.",
        },
      ],
      transferLine:
        "Tamarack Bench Road most exercised one consideration across its eight calls: alignment — the draw aligned with the wind at the chimney house, the glass aligned with the run at the shutter house, the only way back aligned with the fire's earliest ground at the pinch house. More calls here were decided by what pointed at the structure than by what the structure was made of. Carry that read to the next street: trace the alignments first — slope, wind, road, and gap — and let the structure's features speak second.",
      recordFace: RECORD_FACE,
    },
    {
      id: "street-4",
      name: "Briar Hollow Drive",
      faceStatement:
        "What this is, on its face: a practice assessment of triage reasoning on a class whose bank is zero. It names itself exactly that. No score, no percentage, no readiness verdict, no pass/fail — the record is your calls, the features you named, and the debrief, and it lives in your wall only.\n\nThe street is constructed. Briar Hollow Drive does not exist. Its structures, conditions, and fire are authored wholes — no real incident, no real address, no real structure's story. Considerations, never doctrine: every call here is a resource consideration read off a structure's features, in course/169's anatomy — this street issues no department policy, no evacuation direction, and no command decision for anyone's incident.",
      setting:
        "Briar Hollow Drive — a loop drive around a brush-filled hollow on a foothill shoulder: in at its west mouth from the county road below, the drive splits into a north arm and a south arm around the hollow's rim, and the arms rejoin at the drive's east end, where a turnaround closes the loop. Nine constructed structures presented in the order a crew works the loop: the mouth first, the south arm eastward, the east end, then the north arm westward back to the mouth.",
      openingConditions:
        "Opening conditions (the street's authored facts). A wildfire is working in the brush on the high ground west of the hollow, about three-quarters of a mile out, moving with a west wind at about 10 miles per hour — the wind carries the fire toward the hollow's west rim and across the hollow toward its east end. The hollow's own fuels are cured grass and brush standing in the bowl and on its inner slopes, continuous with the plantings and parcel fuels of the structures around the rim. Water: hydrants at the drive's mouth, at the north arm's mid-point, and at the east end, read working at the street's opening. The neighborhood's evacuation state is read as a condition, as the class teaches it: the evacuation is underway on the AHJ's own direction — it is a fact this street prices, never a decision this street makes.",
      clockLabel: "9 structures · about 13 minutes",
      clockMinutes: 13,
      features: SPRINT_FEATURES,
      beats: [
        {
          beforeStructure: 4,
          text: "A wind-thrown snag has fallen across the north arm at its mid-point — the arm is blocked to anything on wheels. The north arm's structures east of the fall are now reached from the east end only, in and out on the same segment; the south arm, the east end, and the mouth are unaffected. Structures 4 through 9 are called against the street as it now stands; no call already made is changed by this.",
        },
        {
          beforeStructure: 7,
          text: "The north arm's mid-point hydrant is found out of service on a crew's check — its barrel is dry. The north arm's water is now the east hydrant's length away, or a parcel's own supply. Structures 7 through 9 are called against the street as it now stands; no call already made is changed by this.",
        },
      ],
      structures: [
        {
          n: 1,
          name: "the junction house",
          position: "the mouth",
          description:
            "Composition roof in fair order, wood siding, screened vents, parcel cleared on three sides, the mouth hydrant down at the county road below it. What the parcel adds is ground and ways: the house stands at the loop's junction, where the county road, the north arm, and the south arm all meet at its door, with a wide turnaround apron in front of it and working room around it on every side.",
          keyFeature: "access",
          keyFeatureGloss:
            "the loop's junction: three routes at the door, a turnaround apron, working room on every side",
          keyCall: "commit",
          debrief:
            "This structure's own read is fair and no better — a fair composition roof, wood siding — and the debrief does not promote it. What decides the call is where the structure stands in the street's working geometry: at the junction, a committed crew can be reached, supplied, and pulled back by more than one route, on an apron with room to work, while the street's conditions are still moving. Access is usually priced as a refusal's reason; this structure teaches its other face — access at its best is an affirmative consideration, the ground a commitment stands on. The tree fall announced later in the street is this call's quiet confirmation and nothing more: it landed after the call, it changed no call already made, and the junction's routes never depended on the north arm alone — which was the read at the moment the call was made.",
        },
        {
          n: 2,
          name: "the ring house",
          position: "south arm, west half",
          description:
            "Tile roof in good order, enclosed eaves, screened vents, stucco walls — the assembly reads resistant at every station. The parcel reads the opposite way at every station: mature ornamental plantings stand against every wall along the parcel's whole perimeter — junipers and arborvitae at the siding, mulch beds at the base — wood fence lines run from both side walls out to the brush, and the rear parcel edge runs unbroken into the hollow's brush. There is no cleared ground anywhere on the parcel.",
          keyFeature: "defensible-space",
          keyFeatureGloss:
            "the complete fuel ring: plantings at every wall, fences to the brush, no cleared ground anywhere on the parcel",
          keyCall: "do-not-commit",
          debrief:
            "The assembly argues for this structure at every station, and the debrief names that honestly — tile, stucco, screened, enclosed. The parcel answers every station the other way, completely: there is no cleared ground on this lot at all, the fuel stands against every wall, and the fence lines and rear edge conduct the hollow's brush to the siding from three directions. Preparation is sized work — a void cleared, a pile moved — and this parcel's fuel ring is past that size: it is the whole perimeter, planted and standing, with no ground cleared to stage a defense from while the work went on. A commitment here begins by defending fuel. The call is a statement about resources and conditions at this moment — not a prediction about this structure, and the debrief makes none.",
        },
        {
          n: 3,
          name: "the carport house",
          position: "south arm, mid-west",
          description:
            "Tile roof, tight and clean; screened vents; stucco walls; gutters clear; the parcel's open ground cleared. Against the hollow-side wall stands an open carport: its low-slope roof meets the wall holding a seasons-deep bed of needles and leaves banked along the wall line, its posts at the siding, and the sheltered space beneath it holds stored material and a parked vehicle against the wall.",
          keyFeature: "roof",
          keyFeatureGloss:
            "the carport roof's seasons-deep needle bed banked at the wall line: the landing field, at the wall",
          keyCall: "preparatory",
          debrief:
            "The house's own roof is tight and clean, and that is exactly the read this structure teaches: the landing field here is not the house's covering but the attached one — the carport's low-slope roof meeting the wall, holding seasons of needles and leaves banked at the wall line, over a sheltered space loaded against the siding. An ember storm does not test the tile; it tests the bed at the wall. The bed is also the window's work: it can be cleared, the space beneath emptied, the wall face staged, inside the street's timeline — which is what preparatory defense exists for.",
        },
        {
          n: 4,
          name: "the shoulder house",
          position: "south arm, east half, on the hollow's shoulder",
          description:
            "Composition roof in fair order, screened vents, wood siding. The parcel's uphill side is cleared; its hollow side is not finished: a deck on that side holds furniture and stored material, and the parcel's downhill edge runs to the brush standing on the slope's face below it, about thirty feet out from and below the rear wall. This lot sits on the shoulder above the hollow — the slope's face between the brush and this parcel is the ground a fire in the bowl climbs to arrive here. Egress is the south arm, open both ways past its door.",
          keyFeature: "slope-position",
          keyFeatureGloss:
            "the shoulder above the hollow: the slope's face is the fire's road to this parcel",
          keyCall: "preparatory",
          debrief:
            "The tree fall is not this structure's debrief subject — the south arm never depended on the north — and the debrief says so plainly, because evolution priced where it landed and nowhere else. This call is decided by where the lot sits: on the shoulder above the hollow, with the slope's brush-covered face below its rear edge — the ground a fire in the bowl climbs, at run speed, to arrive at this parcel. The structure's own read settles in neither direction: fair roof, screened vents, an open two-way egress, and a set of mitigable items on the hollow side (the deck's furniture and stored material, the downhill edge). Preparatory defense spends the window on those items and stages the defense against the climb; the position is why the call stops short of commitment, and why it does not fall to refusal either.",
        },
        {
          n: 5,
          name: "the last cabin",
          position: "the east end, the row's downwind end",
          description:
            "The east end carries a row of three small cabins at about ten feet of gap between each pair, and this is the row's last cabin — its downwind end, under the west wind. Its own read is fair: composition roof in fair order, vents screened, siding sound, its small parcel cleared. Both cabins upwind of it read receptive: weathered shake roofs, woodpiles and stored gear against their walls, brush standing at their rear lines. Past this cabin the row ends in open ground at the turnaround.",
          keyFeature: "fire-behavior",
          keyFeatureGloss:
            "the row's downwind end: two receptive cabins upwind at ten-foot gaps; this cabin is the row's receiver, not its bridge",
          keyCall: "do-not-commit",
          debrief:
            "Read alone, this cabin gives the walk little to refuse — fair roof, screened vents, a cleared parcel. Its call is decided by the row it ends. At about ten feet of gap, with two receptive cabins upwind of it under the west wind, this cabin's exposure is not the wildland front's: it is two structure fires' radiant heat and ember production, arriving from the two lots it stands downwind of. The pattern's arithmetic is what prices it — and the arithmetic runs against the bridge logic of earlier streets: this cabin is not the weak link whose defense defends its neighbors, because past it the row ends in open ground; its involvement would carry the pattern nowhere. Defending the row's receiver defends no gap. Resources held here are resources kept where they can change a read. The call is a statement about resources and conditions at this moment — not a prediction about this structure, and the debrief makes none.",
        },
        {
          n: 6,
          name: "the hydrant house",
          position: "the east end",
          description:
            "Stucco and tile, screened vents, enclosed eaves, gutters clear, parcel cleared on all sides, wide separation from the cabin row's end. The east-end hydrant stands at its corner. The turnaround is at its door, and both arms of the loop run from it.",
          keyFeature: "water",
          keyFeatureGloss:
            "the east-end hydrant at the corner of a resistant, cleared, well-separated structure",
          keyCall: "commit",
          debrief:
            "Every station of the walk reads in this structure's favor — resistant assembly, cleared parcel, wide separation — and the corner hydrant is the consideration that turns a good structure into a workable commitment: water at the corner is what a committed crew actually defends with. Commit resources is the street's second affirmative call, and it is made here on the whole read, with water named because water is the input the commitment consumes first. The hydrant fact announced after this call — a different hydrant, on the other arm — changed no call already made, and this corner's read stands as it was made.",
        },
        {
          n: 7,
          name: "the soffit house",
          position: "north arm, east half",
          description:
            "Composition roof in fair order, siding sound, parcel cleared, gutters clear on the street side. Along the hollow side the eaves stand open, their soffit vents unscreened — a row of openings into the roof void along the side that faces the hollow — and the gutter on that side is choked with needles and leaves at the eave line below them. It is reached, since the fall, from the east end only.",
          keyFeature: "construction",
          keyFeatureGloss:
            "the open eaves and unscreened soffit vents along the hollow side, over a choked gutter line",
          keyCall: "preparatory",
          debrief:
            "The unscreened vent is this class's oldest detail, and this structure carries it in a row: open eaves along the hollow side, soffit vents unscreened above a choked gutter line — brands collect in the gutter bed at the eave, and the openings into the roof void stand in the same line, on the side the hollow faces. Both defects are detail-sized and fixable inside the window — the vents covered, the gutter cleared, the hollow face staged — and preparatory defense is the call that prices receptive details at what they cost to mitigate. Two second facts are priced and named as second: the single-segment access since the fall, and the dry hydrant — neither decides, because the window's work here is hand work on details, and the details are the read.",
        },
        {
          n: 8,
          name: "the weathered-roof house",
          position: "north arm, mid-point, east of the fall",
          description:
            "Weathered wood shake roof, its valleys holding seasons of needle litter; open eaves; wood siding. The parcel around it is cleared, the drive past its door is the arm's full width, and the north arm's hydrant — now read out of service — stands two lots below it. Windows intact, vents as the open eaves leave them. It is reached, since the fall, from the east end only.",
          keyFeature: "roof",
          keyFeatureGloss:
            "the weathered shake covering and its littered valleys, the ember landing field",
          keyCall: "do-not-commit",
          debrief:
            "The cleared parcel argues for this structure, and the debrief names it honestly — considerations are weighed, not ignored. It is outweighed by the landing field above it: a weathered shake roof with littered valleys receives the ember storm across its whole surface at once, and no crew assignment in the street's window re-makes a roof. The dry hydrant is priced as what it is — a second fact: it removed the supporting argument a commitment never had here; the roof decided this call at the opening read, before either evolution beat landed. Resources held here are resources kept where they can change a read.",
        },
        {
          n: 9,
          name: "the tank house",
          position: "north arm, west half, west of the fall",
          description:
            "Metal roof in good order, enclosed eaves, screened vents, stucco walls, parcel cleared, separation fair. Beside its drive stands a parcel water tank, plumbed with a fire connection at the drive's edge — the parcel's own water supply, on the structure's ground. Its route to the mouth is the north arm's west segment, which the fall never touched. The street's hydrant read for this lot is the out-of-service barrel at the arm's mid-point.",
          keyFeature: "water",
          keyFeatureGloss:
            "the parcel's own tank at the drive: with the street's hydrant out of service, water decides, and the tank is why it decides toward commitment",
          keyCall: "commit",
          debrief:
            "The last structure's read turns on the street's scarcest input, repriced by announcement: with the north arm's hydrant read out of service, water is the consideration this call is made on — and the parcel answers it from its own ground. A water tank plumbed for fire use at the drive's edge is water at the structure, independent of the street's barrel: the commitment consumes water first, and here the water stands beside the drive, in front of a resistant, cleared, fairly separated structure whose route back to the mouth the fall never touched. Commit resources prices the supply that exists over the supply the street no longer has. The debrief names the discrimination this structure exists to teach: the same announced fact — a dry hydrant — is a second fact on Structure 7, a removed support on Structure 8, and the deciding consideration here, because here the parcel carries its own answer to it.",
        },
      ],
      transferLine:
        "Briar Hollow Drive most exercised one consideration across its nine calls: the outward read — the route in and out at the junction house, the row's pattern at the last cabin, the water points, working and dry, at the hydrant house and the tank house. More calls here were decided by the street around the structure than by the structure's own stations. Carry that eye to the next street: walk the structure's stations first, as the course orders them — then read the street it stands in, and let the second read price the call.",
      recordFace: RECORD_FACE,
    },
    {
      id: "street-5",
      name: "Sugar Pine Lane",
      faceStatement:
        "What this is, on its face: a practice assessment of triage reasoning on a class whose bank is zero. It names itself exactly that. No score, no percentage, no readiness verdict, no pass/fail — the record is your calls, the features you named, and the debrief, and it lives in your wall only.\n\nThe street is constructed. Sugar Pine Lane does not exist. Its structures, conditions, and fire are authored wholes — no real incident, no real address, no real structure's story. Considerations, never doctrine: every call here is a resource consideration read off a structure's features, in course/169's anatomy — this street issues no department policy, no evacuation direction, and no command decision for anyone's incident.",
      setting:
        "Sugar Pine Lane — a dead-end lane running north through an open pine flat: in at its south mouth from the county road, seven constructed structures presented in the order a crew works the lane, and a turnaround closing the lane at its north end. The flat is open ponderosa and sugar pine over grass and pine litter; a shallow, dry, grass-lined swale crosses the lane at its middle, the flat's only break in its level ground. The lane is single-width in places with passing pockets, two-way along its whole length.",
      openingConditions:
        "Opening conditions (the street's authored facts). A wildfire is working in the grass and pine litter south of the flat, about a mile and a quarter out, moving with a southwest wind at about 14 miles per hour — the wind carries the fire across the flat toward the lane's mouth and up its length. South of the lane, between the fire and the lane's mouth, lies a broad band of irrigated pasture, green and grazed short, crossing the fire's whole approach to this street. Water: municipal hydrants at the lane's entrance and at mid-lane where the swale crosses — the lane's north end stands beyond their reach except by a lay back along the lane. Parcels at the lane's north end draw their own water from wells. The neighborhood's evacuation state is read as a condition, as the class teaches it: the evacuation is underway on the AHJ's own direction — it is a fact this street prices, never a decision this street makes.",
      clockLabel: "7 structures · about 10 minutes",
      clockMinutes: 10,
      features: SPRINT_FEATURES,
      beats: [
        {
          beforeStructure: 4,
          text: "The utility has cut power to the lane under its own shutoff plan — parcel wells and electric pumps along the lane are stopped. Municipal hydrant pressure is unaffected. Structures 4 through 7 are called against the street as it now stands; no call already made is changed by this.",
        },
        {
          beforeStructure: 6,
          text: "The front has reached the irrigated pasture band south of the lane and checked there — its rate on this street's sector has slowed on the green ground, and the window on the lane's north end is now longer than the opening read. Structures 6 and 7 are called against the street as it now stands; no call already made is changed by this.",
        },
      ],
      structures: [
        {
          n: 1,
          name: "the meadow house",
          position: "the lane's mouth, east side",
          description:
            "Composition roof in fair order, screened vents, wood siding, gutters clear, the parcel cleared around the house, and the entrance hydrant a short distance back at the mouth. What the parcel adds is ground of a particular kind: the house stands in the lane's broad irrigated meadow flat, and every approach to it crosses that flat — level, green, watered ground with no slope in it anywhere. The fire reaches this parcel the slow way, at the pace flat ground sets, with the pasture band behind it.",
          keyFeature: "slope-position",
          keyFeatureGloss:
            "the irrigated meadow flat: no slope anywhere in the approach, so the fire arrives at flat-ground pace and the commitment's window is the long one",
          keyCall: "commit",
          debrief:
            "Slope position is usually priced as a warning — the draw, the shoulder, the slope's face — and this structure teaches the same consideration read from its other end. There is no slope in this parcel's approach at all: the fire crosses level, irrigated, green ground to arrive, at the pace flat ground sets, behind a pasture band that is already working on its rate. The structure's own read is fair and the debrief does not promote it — fair roof, wood siding — and the entrance hydrant is a second fact, priced and named as second. What decides the call is the time the terrain hands the commitment: on this street's first structure, the ground itself is the crew's margin. Commit resources prices the window the flat provides.",
        },
        {
          n: 2,
          name: "the shake-wall house",
          position: "south half, west side",
          description:
            "Tile roof in good order, enclosed eaves, gutters clear, the parcel cleared on all sides, separation fair, the lane past its door at full width. The walls are the read: untreated cedar shake siding, course over course, from the eaves to the foundation line on every side, weathered dry, with pine litter banked along the base course where the wall meets the ground.",
          keyFeature: "construction",
          keyFeatureGloss:
            "the untreated cedar shake siding on every wall, course over course to the foundation: the wall surface itself is the receptive field",
          keyCall: "do-not-commit",
          debrief:
            "The walk argues for this structure at station after station — tile roof, enclosed eaves, clear gutters, a cleared parcel — and the debrief names that honestly, because considerations are weighed, not ignored. The wall answers all of it. Untreated cedar shake siding on every wall, course over course down to the foundation line, is not a detail on the structure; it is the structure's whole vertical surface, receptive everywhere at once, with litter banked at the base course where brands collect. Preparation is sized work — a bed cleared, a vent covered — and no crew assignment in the street's window re-makes four walls. Earlier streets priced the shake covering as a roof read; this is the same material read at the wall station, and it decides for the same reason at a larger surface. The call is a statement about resources and conditions at this moment — not a prediction about this structure, and the debrief makes none.",
        },
        {
          n: 3,
          name: "the array house",
          position: "mid-lane, east side, below the swale",
          description:
            "Tile roof, its covering sound where it shows; screened vents; stucco walls; parcel cleared; gutters clear. Across the roof's south half stands a rooftop solar array, raised on its frame above the tile — and in the sheltered pocket beneath the array, hidden from the ground except where the array's edge lifts, seasons of pine needles lie banked deep against the frame and the tile, in the one place on the roof where brands settle and stay.",
          keyFeature: "roof",
          keyFeatureGloss:
            "the seasons-deep needle pocket banked beneath the rooftop array: the landing field is the sheltered accumulation, not the sound tile under it",
          keyCall: "preparatory",
          debrief:
            "The tile under the array is sound, and that is the read this structure teaches: the landing field here is not the covering but what the covering's furniture collects. A raised array makes a sheltered pocket on a roof — out of the wind that scours the open tile, exactly where brands settle and stay — and the pocket here holds seasons of needles banked against the frame. Earlier streets priced debris lying open on a covering and debris banked on an attached roof at a wall; this pocket is the third geometry of the same lesson: the accumulation a structure's own equipment shelters. It is also roof-sized work — a crew on the roof clears the pocket inside the window — and preparatory defense is the call that prices receptive accumulations at what they cost to remove.",
        },
        {
          n: 4,
          name: "the drive house",
          position: "north half, west side, beyond the swale",
          description:
            "Metal roof in good order, enclosed eaves, screened vents, stucco walls, parcel cleared, separation wide — the assembly argues for this structure at every station. It is reached by its own long single-width drive off the lane: no turnaround at the drive's end, no passing place along its length, and the ground at the house is a narrow apron with the parcel's slope falling away on two sides. Anything that drives in drives back out the same single width, past whatever is coming the other way.",
          keyFeature: "access",
          keyFeatureGloss:
            "the long single-width drive: no turnaround, no passing place, the same single width out that brought the crew in",
          keyCall: "do-not-commit",
          debrief:
            "The power cut announced before this structure is priced first, and priced as what it is here: nothing — this parcel's read never rested on its own water, and the municipal hydrants the street works from stand unaffected. The call is decided by the drive. Access is read in three parts in the class — in, working space, out — and this structure fails the read on the second and third: a single-width drive with no turnaround and no passing place delivers a crew to a narrow apron with falling ground on two sides, and the way back is the same single width, against whatever the lane sends down it. Earlier streets priced access as a route the fire closes — a spur, a bridge, a pinch. This drive is open, and stays open; what it lacks is not passage but room — room to work, room to turn, room to leave in order. A commitment here parks its crew at the end of a corridor. The call is a statement about resources and conditions at this moment — not a prediction about this structure, and the debrief makes none.",
        },
        {
          n: 5,
          name: "the gap house",
          position: "north half, east side",
          description:
            "Tile roof, stucco walls, screened vents, enclosed eaves, gutters clear, parcel cleared — a resistant read at every station of its own walk. Its west neighbor stands about twenty-five feet away, across the lane's narrowest gap, and that neighbor is the lane's most receptive structure: weathered shake roof, wood siding, fuels standing against its walls. This house's lane-facing side carries a wood deck, cleared of stored material, its furniture still on it — the face this house turns toward its neighbor across the gap. The wind that carries the front also carries across that gap.",
          keyFeature: "fire-behavior",
          keyFeatureGloss:
            "the gap: structure-to-structure exposure from the lane's most receptive structure, twenty-five feet upwind, arriving on this house's deck face",
          keyCall: "preparatory",
          debrief:
            "This house's own walk is resistant at every station, and its call is decided across the lane. At about twenty-five feet, with the lane's most receptive structure upwind of it and the wind carrying across the gap, this house's first exposure is not the wildland front's — it is its neighbor's: radiant heat and ember production from a structure fire, arriving on the one face this house turns toward the gap, the deck face. The debrief names the discriminations this structure exists to teach, against the stock's other pair reads. Where the defended structure is the pattern's gap — the bridge whose holding keeps two sides apart — the pair prices a commitment; this house bridges nothing, standing beside the pattern, not across it. Where a receiver stands at a row's end below two receptive structures at ten feet, the arithmetic prices a refusal; here there is one neighbor, at twenty-five feet, and the receiving face is a single mitigable surface. Preparation is the sized answer between those two: the deck's furniture moved, the face cleared and staged, a crew's window spent on the one surface the exposure can land on.",
        },
        {
          n: 6,
          name: "the far-end house",
          position: "the lane's north end, east side",
          description:
            "Tile roof, screened vents, stucco walls, enclosed eaves, parcel cleared on all sides, wide separation — the lane's strongest assembly, at its far end. Its water is the street's question: the mid-lane hydrant is the nearest, a long lay back along the lane and across the swale, and the parcel's own well stands stopped with the power cut. A supply lay placed along the lane is the one way water reaches this structure, and laying it is work measured against the street's window — the window the checked front has just lengthened.",
          keyFeature: "water",
          keyFeatureGloss:
            "the long lay from the mid-lane hydrant: the only water this structure can have, and workable only inside the window the checked front lengthened",
          keyCall: "commit",
          debrief:
            "Water decides this call twice over, and the debrief separates the two pricings. The power cut is the first: it stopped the parcel's well, and it changed nothing about the street's municipal supply — the mid-lane hydrant stands at pressure, and any read that prices the cut against this structure's water has confused the parcel's system with the street's. The lay is the second pricing, and it is the call. A long lay back along the lane and across the swale is real work measured against a real window; at the street's opening read, that work stood against the short timeline of a front moving at flat-ground speed, and water priced at that length, against that clock, has priced a refusal on another street in this stock. What changed is announced on the street's face: the front checked at the pasture band, and the window on the lane's north end lengthened. Inside the lengthened window the lay fits — placed as the commitment's first work, charged, and worked from — in front of the lane's strongest assembly, on a cleared parcel at wide separation. Commit resources prices the supply that can be built inside the time the ground now gives. Evolution bore on this call exactly as the form allows: it landed before the call, it was announced, and it changed the read of a structure not yet called — it touched no call already made.",
        },
        {
          n: 7,
          name: "the greenbelt house",
          position: "the lane's north end, west side, the last",
          description:
            "Composition roof in fair order, screened vents, wood siding, gutters clear — an ordinary read at its own stations, with ordinary clearance on three sides. Its south side, the side the fire approaches, is another matter: a wide irrigated greenbelt — mowed, green, watered ground — runs across the parcel's whole south face and out to the lane, maintained there as the parcel's standing answer to the flat's fire season. The greenbelt is fed by the parcel's well, and the well's pump stands stopped since the power cut; the ground itself was watered that morning and stands green and wet in the soil.",
          keyFeature: "defensible-space",
          keyFeatureGloss:
            "the irrigated greenbelt across the whole approach side: green, wet ground exactly where the fire arrives",
          keyCall: "commit",
          debrief:
            "The last structure's own stations read ordinary — fair composition roof, wood siding — and the debrief does not promote them. The call is decided on the ground the fire crosses to arrive: a wide irrigated greenbelt across the parcel's whole south face, mowed, green, and wet in the soil — clearance that is not bare ground but living, watered ground, standing exactly on the approach side. An earlier street in this stock priced clearance deep on every side; this structure teaches the directional form of the same consideration — the cleared ground that prices a call is the ground between the fire and the wall, and here that ground is the best on the street. The power cut is priced honestly as the read's second fact: the well's pump stands stopped, and no refill is coming while the cut lasts — and the greenbelt's fact inside this street's window is the water already in the ground from the morning's irrigation, which the cut does not take back. A commitment here works behind green, wet ground, in a window the checked front has already lengthened. Commit resources prices the approach as it stands.",
        },
      ],
      transferLine:
        "Sugar Pine Lane most exercised one consideration across its seven calls: the ground's clock — the flat that sets the fire's pace at the meadow house, the pasture band that checks the front and hands the north end its longer window, the lay that fits inside that window and no shorter one, the greenbelt whose water is already in the ground. More calls here were decided by how much time the terrain was giving than by any station on any structure. Carry that read to the next street: before the stations, ask how much time the ground is giving you — then walk the stations inside that answer, and re-ask the question every time the street announces a change, because the ground's clock does not hold still while you walk.",
      recordFace: RECORD_FACE,
    },
    {
      id: "street-6",
      name: "Willow Slough Road",
      faceStatement:
        "What this is, on its face: a practice assessment of triage reasoning on a class whose bank is zero. It names itself exactly that. No score, no percentage, no readiness verdict, no pass/fail — the record is your calls, the features you named, and the debrief, and it lives in your wall only.\n\nThe street is constructed. Willow Slough Road does not exist. Its structures, conditions, and fire are authored wholes — no real incident, no real address, no real structure's story. Considerations, never doctrine: every call here is a resource consideration read off a structure's features, in course/169's anatomy — this street issues no department policy, no evacuation direction, and no command decision for anyone's incident.",
      setting:
        "Willow Slough Road — a two-way road running south to north along the east shore of a slow slough, eight constructed structures presented in the order a crew works the road. The road's east side backs onto a broad bench of cured grass rising gently away from the road; its west side is the shore side, parcels running down to the slough's reed edge and open water. The slough lies behind the shore-side houses — the fire does not come from that side; it comes over the bench, and every structure on the road turns its fire side east, toward the grass.",
      openingConditions:
        "Opening conditions (the street's authored facts). A wildfire is working in the cured grass on the bench east of the road, about a mile and a half out, moving with a southeast wind at about 12 miles per hour — the wind carries the fire down off the bench toward the road and along it. Water: municipal hydrants at the road's south end and at mid-road — the road's north half stands beyond their reach except by a lay along the road. One shore parcel carries its own answer: a dry hydrant drafting point on the slough, at the road's edge. The neighborhood's evacuation state is read as a condition, as the class teaches it: the evacuation is underway on the AHJ's own direction — it is a fact this street prices, never a decision this street makes.",
      clockLabel: "8 structures · about 12 minutes",
      clockMinutes: 12,
      features: SPRINT_FEATURES,
      beats: [
        {
          beforeStructure: 4,
          text: "The AHJ reports the road's evacuation complete — every resident is out, and the road's remaining exposure is its structures. The evacuation was the AHJ's decision and its work; this street reads its completion as a condition, the way it read its progress. Structures 4 through 8 are called against the street as it now stands; no call already made is changed by this.",
        },
        {
          beforeStructure: 6,
          text: "A mutual-aid engine and a water tender, called earlier by the incident, have arrived at the road's south end and are coming up the road — the incident's resources on this street are now two crews and a tender's water beyond what the street opened with. Structures 6 through 8 are called against the street as it now stands; no call already made is changed by this.",
        },
      ],
      structures: [
        {
          n: 1,
          name: "the vent house",
          position: "the road's south end, east side",
          description:
            "Tile roof in good order, stucco walls, enclosed eaves, the parcel cleared around the house, the south hydrant a short distance back. The roof system's openings and edges tell another story: the gable vent at the bench-facing end stands unscreened — a designed opening between the ember stream and the attic void — and the gutters along the bench side hang choked with cured grass seed and leaf litter, a fuel tray at the eave line on the side the brands arrive.",
          keyFeature: "roof",
          keyFeatureGloss:
            "the unscreened gable vent and the choked gutters on the fire side: the roof system's open door and its fuel tray, on an otherwise sound covering",
          keyCall: "preparatory",
          debrief:
            "The covering is sound tile, and the debrief starts there because the walk does: the roof system is the station, and a system is its covering, its edges, and its openings together. Here the openings and edges carry the risk the covering refuses — an unscreened gable vent is a designed opening between the ember stream and the attic void, and a choked gutter is a fuel tray hung at the eave on the side the brands arrive. Both are sized work: the vent covered, the gutter line cleared, a crew's window spent on the two details and done. Preparatory defense is the call that prices receptive details at what they cost to close — and this structure's details are exactly that size.",
        },
        {
          n: 2,
          name: "the woodpile house",
          position: "south half, west side",
          description:
            "Composition roof in good order, screened vents, wood siding in sound order, separation fair, its shore side open to the slough. What stands against the house is the read: a winter's firewood stacked tight against the bench-facing wall, a boat on a trailer stored in the side yard within the ignition zone, and the side strip's grass standing cured and un-mowed between them. Every piece of it is movable — the pile restacked away from the wall, the boat towed clear, the strip cut — and none of it has been moved.",
          keyFeature: "defensible-space",
          keyFeatureGloss:
            "the parcel's own fuels standing in the ignition zone (firewood at the wall · the stored boat · the cured side strip), every piece of it movable in the window",
          keyCall: "preparatory",
          debrief:
            "The structure's own stations argue well, and the debrief says so. What decides the call stands in the parcel: defensible space is not only the ground already cleared — it is what stands inside the ignition zone when the fire arrives, and here the zone holds a winter's firewood against the wall itself, a stored boat, and a cured strip joining them. The degree that prices the call is movability: every piece of it can be out of the zone inside the window — the pile restacked, the boat towed, the strip cut — which is precisely the line between this structure and the stock's fuel-bridge and fuel-ring reads, where the conducting fuel was fixed or past a crew's size. Preparation is the sized answer to a movable fuel bed.",
        },
        {
          n: 3,
          name: "the renovation house",
          position: "mid-road, east side",
          description:
            "A house mid-renovation. Its bench-facing wall is stripped to sheathing and building paper, the siding off and stacked on sawhorses beside the scaffold that stands against the open wall; lumber, offcuts, and a material dumpster crowd the yard on that side. The roof is new and sound, the far walls finished and resistant, the parcel's other sides in fair order — and the side the fire faces is a wall whose resistance is temporarily not there, behind a yard full of the work that removed it.",
          keyFeature: "construction",
          keyFeatureGloss:
            "the bench-facing wall stripped to sheathing and building paper: the wall's resistance temporarily absent over its whole fire-side face",
          keyCall: "do-not-commit",
          debrief:
            "The finished sides of this house are resistant, the roof is new, and none of that is the read: construction is judged on the wall the fire faces, and that wall's resistance is temporarily not there — sheathing and building paper where siding stood, behind a scaffold and a yard of stacked material. Preparation is sized work against receptive details; re-siding a wall is not a detail, and no crew assignment in the street's window gives this face back its covering. The call is a statement about resources and conditions at this moment — not a prediction about this structure, and the debrief makes none. What the renovation teaches is timing's place in the walk: the same house, a month either way, reads as a different structure, and triage prices the structure that stands there now.",
        },
        {
          n: 4,
          name: "the draft house",
          position: "mid-road, west side",
          description:
            "Tile roof, screened vents, stucco walls, enclosed eaves, parcel cleared on all sides, wide separation — a strong assembly standing in the road's dry half, far north of the mid-road hydrant, with no municipal water at its door. At the road's edge by its drive stands the parcel's own answer: a dry hydrant drafting point on the slough, its standpipe sound, its approach a hard apron at the road where an engine sets and drafts. The water beside this structure is not a lay away; it is at the curb, in a source that does not run down.",
          keyFeature: "water",
          keyFeatureGloss:
            "the dry hydrant at the curb: drafting water at the structure, in a source that does not run down, where no municipal water reaches",
          keyCall: "commit",
          debrief:
            "The evacuation's completion is priced first, as a condition and at its true weight: it changed what this street owes the incident — the road's exposure is structures now — and it decided nothing about this house; the call is decided by water. This structure stands in the road's dry half, where the stock's other water reads priced distance from a hydrant — a length of court, a long lay against a short clock. Here the geometry is reversed: a dry hydrant stands at the curb by its drive, an engine sets on the apron and drafts from the slough, and the supply is at the structure and does not run down while the drafting holds. In front of the street's strongest assembly, on a cleared parcel at wide separation, commit resources prices water that is present at the structure rather than promised along a road. Evolution bore on this call only as the form allows: the beat landed before the call and was announced; it is recorded here as context, not as the decider.",
        },
        {
          n: 5,
          name: "the footpath house",
          position: "north half, west side",
          description:
            "Composition roof in fair order, wood siding, vents screened, a small parcel cleared around the house — and no drive at all. The parcel is reached by a footpath from the road, through a gate in its shore fence: a crew walks in, and everything a crew uses walks in with it. No apparatus leaves the road for this structure; no line is laid to it from a hydrant. Its receptive details are few and small — a vent cover, a cleared base course, a wood rack by the door — all of them reachable on foot, none of them reachable by anything on wheels.",
          keyFeature: "access",
          keyFeatureGloss:
            "the footpath: a crew walks in and works; nothing on wheels reaches this structure, and no water stands at it",
          keyCall: "preparatory",
          debrief:
            "Access is read in three parts in the class — in, working space, out — and this structure splits the read. In, on foot: open. Working space: a small cleared parcel, workable by a crew standing on it. Out, and everything heavier: closed — no apparatus reaches this house, and no water stands at it. What that prices is exact: a commitment is refused, because a commitment is crews and water assigned to a defense, and this structure can receive only the crew; and preparation is priced, because the structure's receptive details — a vent to cover, a base course to clear, a wood rack to move — are few, small, and reachable by the crew that can walk in, with its defense staged at the road. Earlier streets priced access as routes the fire or the ground closes; this path is open, and stays open, and what it lacks is capacity — the same consideration, read at the degree of a footpath.",
        },
        {
          n: 6,
          name: "the bridge house",
          position: "north half, east side",
          description:
            "The center house of a tight trio on the bench side: its two neighbors stand about fifteen feet off, one on each side, and both neighbors are receptive — weathered coverings, wood siding, fuels at their walls. This house is the trio's resistant member: tile roof, stucco walls, screened vents, enclosed eaves, parcel cleared. It stands between the two structures likeliest to carry the run, at the run's narrowest crossing, and its own walk argues for it at every station.",
          keyFeature: "fire-behavior",
          keyFeatureGloss:
            "the trio's bridge: the resistant center between two receptive neighbors at fifteen feet, at the pattern's narrowest crossing",
          keyCall: "commit",
          debrief:
            "The walk of this house alone argues well at every station, and the call is not decided by its walk — it is decided by its seat. Separation is read at two scales in the class, the pair and the pattern; this house is the pattern's bridge at its narrowest crossing: the resistant center of a tight trio, fifteen feet from a receptive neighbor on each side, the structure whose holding keeps the run from crossing at its cheapest point. Earlier streets priced the pair from its two ends — the threatened member, the source; this is the third seat, the bridge between, and the call prices the pattern, not the parcel. The mutual-aid arrival is priced honestly as the call's second fact: it changed the incident's capacity — two crews now stand on this street — and a bridge commitment is sized by the crew it holds with; the pattern named the call, the arrival priced its staffing. Neither fact is the other, and the debrief keeps them separate. Commit resources prices the crossing.",
        },
        {
          n: 7,
          name: "the slope-strip house",
          position: "north half, east side",
          description:
            "Metal roof in good order, screened vents, stucco walls, parcel cleared around the house itself. The parcel runs on down the bench's face below the house, and on that slope strip — the parcel's own ground, between the house and the bench's grass — stands a band of brush, cured and continuous, climbing the face to the parcel's cleared edge. The strip is the slope's fuel arranged as a ramp: it is also a strip a crew can work — within the parcel, reachable from the road, and sized to cut and clear inside the street's window.",
          keyFeature: "slope-position",
          keyFeatureGloss:
            "the brush strip on the parcel's own slope face: the fire's ramp to this house, and a strip sized to cut inside the window",
          keyCall: "preparatory",
          debrief:
            "Slope position is usually priced as ground a crew cannot change — the draw's alignment, the face's steepness — and this structure teaches the consideration at the degree where the slope's threat is the parcel's own strip of it. The brush band on the face below this house is a ramp: continuous cured fuel climbing the slope to the cleared edge, the fire's fastest road to the wall. It is also, by its authored degree, a strip inside one parcel, reachable from the road, sized to cut and clear inside the window — and preparation is the call that prices a threat at exactly a crew's size of work. The second crew's arrival is this call's second fact, priced as such: it widens the crew-hours the strip's work can draw on, and it does not change what the strip is. Where the strip stood past a crew's size — a face of brush, a slope of it — the same consideration prices a refusal; the line between the two is the strip's size against the window, and the debrief draws it in those words.",
        },
        {
          n: 8,
          name: "the skirt house",
          position: "the road's north end, west side, the last",
          description:
            "A manufactured home on a raised foundation. Its roof is in fair order and its shore side is open ground, but its bench-facing side carries the read: the foundation's vinyl skirt stands torn open along the fire side, the underfloor void behind it exposed — a dark, sheltered collection space under the whole footprint, with stored items visible inside it and litter banked at the opening where brands will gather. The void runs the length of the structure, and it is open on exactly the side the fire arrives.",
          keyFeature: "construction",
          keyFeatureGloss:
            "the torn skirt and the open underfloor void: a sheltered collection space under the whole footprint, open on the fire side",
          keyCall: "do-not-commit",
          debrief:
            "The last house's roof is fair and its shore side is open ground, and the call is decided underneath it. A manufactured home's skirt is its underfloor's wall; torn open along the fire side, it leaves a sheltered void under the whole footprint — the collection space the class teaches crews to look for at deck undersides and crawlspace mouths, here at the scale of the entire structure — with stored items inside it and litter banked at the opening where brands gather. Closing it is not sized work: the void runs the footprint's length, its contents are not a crew's window of moving, and a skirt patched in haste over a loaded void is a gesture, not a mitigation. The mutual-aid arrival is priced and refused as a decider here, in the open: added crews change what can be attempted on a street, and they do not change what this structure is — the arrival is recorded as a second fact that moves nothing, which is the discipline this street's second beat exists to teach. The call is a statement about resources and conditions at this moment — not a prediction about this structure, and the debrief makes none.",
        },
      ],
      transferLine:
        "Willow Slough Road most exercised one consideration across its eight calls: the hand, re-read — the evacuation completing between the third and fourth structures and changing what the street owed, a second crew and a tender arriving between the fifth and sixth and changing what the street could hold, a draft point standing at one curb and a footpath at another: more calls here turned on the incident's own facts, arriving and standing, than on any covering or wall. Carry that discipline to every street after this one: a call is priced on the hand as it stands when the call is made — the structure, the street, the resources, the conditions — and every time the street announces a change, the hand is dealt again, and the reads downstream of it are made from the new hand, never from the opening one.",
      recordFace: RECORD_FACE,
    },
  ],
};
