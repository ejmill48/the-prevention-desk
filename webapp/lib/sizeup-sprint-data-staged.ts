/**
 * Training Lab — "Size-Up Sprint" — the AUTHORED scene set, STAGED
 * behind Eric's accuracy pass (the TIC Step 6 pattern; the served
 * data lives in lib/sizeup-sprint-data.ts).
 *
 * ⚠ THIS FILE IS IMPORTED BY THE AUDIT ONLY. Nothing the player
 * serves imports it: while the gate in lib/sizeup-sprint-data.ts
 * stands open, these scenes render nothing and their strings
 * appear in NO served payload at any access level (the audit +
 * the rig reads prove it). On Eric's pass, a landing act points
 * the served set at these scenes and sets the gate state to
 * passed (the TIC Step 7 pattern); any scene struck at the pass
 * is removed, not edited around.
 *
 * THE GREY SET, NAMED WHOLE ON THE BUILD RECORD: five worked
 * scenes (one full sprint), composed at the App desk on FF-I/FF-II
 * size-up doctrine. Each scene's four keyed calls, its cue walk,
 * and its feedback are AUTHORED APPLICATION — they serve as scored
 * truth only after Eric's pass, in a batch, per scene. The worked
 * scenes take the drawn form the Red Tag conform admits
 * ("photograph or worked scene"): no verified photographic set of
 * five building scenes exists in the estate's well, and DVIDS
 * sourcing stands dropped by Eric's word (Oct 31, 2026). Every cue
 * below stands on a feature the scene's own drawing carries; the
 * pass judges the READS.
 */
import type { SuSceneDef } from "./sizeup-sprint-data";
import type { LabProvenance } from "./lab-data";

const AUTHORED_PROVENANCE: LabProvenance = {
  authority: "Authored worked scene (Size-Up Sprint staged set) — composed on FF-I/FF-II size-up doctrine; the scene's read is authored application.",
  source: "Scene composition, the four keyed calls, cue placement, and feedback authored at the App desk for the founder's accuracy pass (build record, 2026-10-31).",
  closers: "GREY until Eric's accuracy pass: this scene serves as scored truth only after the pass loads it (TIC Step 7 pattern).",
};

export const SU_STAGED_SCENES: SuSceneDef[] = [
  {
    id: "su-s1",
    title: "The bowstring warehouse",
    brief: "Size-up — wholesale building supply, fire reported in the building. Sixty seconds, four calls, in order.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><path d=\"M40 150 Q200 58 360 150\" fill=\"none\" stroke=\"#0D0E11\" stroke-width=\"3.5\"/><path d=\"M40 150 H360\" stroke=\"#0D0E11\" stroke-width=\"1.5\" stroke-dasharray=\"6 4\"/><rect x=\"40\" y=\"150\" width=\"320\" height=\"100\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><rect x=\"130\" y=\"162\" width=\"140\" height=\"18\" fill=\"#0D0E11\"/><text x=\"200\" y=\"176\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"10\" fill=\"#F7F4EE\">BUILDING SUPPLY — WHOLESALE</text><rect x=\"168\" y=\"196\" width=\"64\" height=\"54\" fill=\"none\" stroke=\"#5A6570\" stroke-width=\"2\"/><path d=\"M176 244 V204 M190 244 V204 M204 244 V204 M218 244 V204 M176 204 H224 M176 224 H224\" stroke=\"#5A6570\" stroke-width=\"1.5\"/><rect x=\"52\" y=\"206\" width=\"30\" height=\"34\" fill=\"none\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"62\" cy=\"222\" r=\"6\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"1.5\"/><circle cx=\"73\" cy=\"222\" r=\"6\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"1.5\"/><path d=\"M318 118 q6 -10 0 -20 q-6 -10 0 -18\" fill=\"none\" stroke=\"#9BA0A3\" stroke-width=\"3\"/><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    calls: [
      { id: "construction", key: 1, options: [
        "Ordinary — masonry walls under a wood-joist roof",
        "Wood bowstring truss — a curved top chord over one long clear span",
        "Steel bar-joist — light steel over block walls",
        "Tilt-up concrete panels",
      ] },
      { id: "occupancy", key: 2, options: [
        "Multifamily residential",
        "Assembly — a hall that gathers crowds",
        "Wholesale building supply — storage and sales under one roof",
        "Light-hazard manufacturing",
      ] },
      { id: "hazard", key: 0, options: [
        "The bowstring truss itself — fire working in that span can drop the roof early, and without much warning",
        "The LP-gas cage standing off the left wall",
        "The rack stock silhouetted in the open doorway",
        "The vent smoke at the right end of the roof",
      ] },
      { id: "action", key: 3, options: [
        "Commit two crews to the interior, under the span",
        "Vent the roof directly over the fire",
        "Start a primary search down the rack aisles",
        "Pull back to a collapse posture — water from outside the span, nobody working under the bowstring",
      ] },
    ],
    cues: [
      { id: "s1-c1", callId: "construction", x: 200, y: 92, text: "The cue was the roofline itself — one long curve, eave to eave: a bowstring profile, not a peak and not a flat line." },
      { id: "s1-c2", callId: "construction", x: 200, y: 150, text: "Here — the straight chord drawn under the curve: the tie that takes the bowstring's push. Curve plus chord is the truss." },
      { id: "s1-c3", callId: "occupancy", x: 200, y: 171, text: "The cue was the sign band and the rack silhouettes in the open doorway: wholesale supply — goods stored and sold under the same roof." },
      { id: "s1-c4", callId: "hazard", x: 200, y: 118, text: "The cue was the span — one clear span with nothing standing under its middle. When fire works a bowstring, the roof can come down as a single piece." },
      { id: "s1-c5", callId: "action", x: 200, y: 266, text: "The cue for the call was the apron in front of the span: the posture is set from out here — water from outside the span, nobody under the truss." },
    ],
    sprintSec: 60,
    readLine: "The read: wood bowstring truss over one clear span · wholesale supply storage and sales · the truss is the hazard · collapse posture, water from outside the span.",
    feedback: "The bowstring is the whole size-up. The curved top chord and its straight tie chord name the truss; a bowstring under fire load can fail early and across the whole span at once, which is why the LP cage and the rack stock — real hazards on another day — are not the hazard that matters most here, and why the first action keeps every crew out from under the span. The smoke at the right vent says fire is already in the building the truss carries.",
    sourceLine: "Authored worked scene — staged for the founder's accuracy pass; serves nothing until the pass loads it.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "su-s2",
    title: "The garden apartments",
    brief: "Size-up — garden apartment building, smoke showing, 2 a.m. Sixty seconds, four calls, in order.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><rect x=\"70\" y=\"70\" width=\"230\" height=\"180\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><path d=\"M70 130 H300 M70 190 H300\" stroke=\"#0D0E11\" stroke-width=\"1.5\"/><path d=\"M88 92 h22 M128 92 h22 M168 92 h22 M208 92 h22 M248 92 h22 M88 152 h22 M128 152 h22 M168 152 h22 M208 152 h22 M248 152 h22 M88 212 h22 M128 212 h22 M168 212 h22 M208 212 h22 M248 212 h22\" stroke=\"#5A6570\" stroke-width=\"2\"/><path d=\"M120 152 h36 v14 h-36 z M240 152 h36 v14 h-36 z M120 212 h36 v14 h-36 z M240 212 h36 v14 h-36 z\" fill=\"none\" stroke=\"#5A6570\" stroke-width=\"1.5\"/><path d=\"M96 84 q-8 -14 2 -22 q12 -8 20 2 q10 12 -2 20 q-12 8 -20 0\" fill=\"#9BA0A3\" opacity=\"0.75\"/><rect x=\"306\" y=\"96\" width=\"24\" height=\"154\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/><text x=\"76\" y=\"64\" font-family=\"sans-serif\" font-size=\"11\" fill=\"#0D0E11\">214</text><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    calls: [
      { id: "construction", key: 0, options: [
        "Type V wood frame — stud walls under siding",
        "Ordinary — masonry walls, wood-joist roof",
        "Noncombustible — steel and concrete",
        "Heavy timber mill construction",
      ] },
      { id: "occupancy", key: 1, options: [
        "A motel — guests by the night",
        "Garden apartments — families living here, sleeping here",
        "An office building — desks and files",
        "A school — classes by day",
      ] },
      { id: "hazard", key: 2, options: [
        "The parked cars along the curb",
        "The balcony line across the second floor",
        "Fire on the top floor at 2 a.m. — people asleep on the fire floor and beside it; the life read drives everything",
        "The stair tower standing at the right end",
      ] },
      { id: "action", key: 1, options: [
        "Take the first line to the floor below and hold there",
        "Ladder the top floor and start the primary search while the first line moves in under it",
        "Vent the roof before any crew goes inside",
        "Set up a defensive stand at the curb",
      ] },
    ],
    cues: [
      { id: "s2-c1", callId: "construction", x: 130, y: 100, text: "The cue was the rhythm of the face — windows close together in studs' spacing, siding over frame: a wood-frame box wearing a residential skin." },
      { id: "s2-c2", callId: "occupancy", x: 258, y: 159, text: "The cue was the balconies — chairs, a grill, plants: this building is lived in, at night, by families. The address numerals say one building, many homes." },
      { id: "s2-c3", callId: "hazard", x: 105, y: 76, text: "The cue was the smoke pushing from a top-floor window at 2 a.m. — the fire floor is the top floor, and the top floor is where people are asleep." },
      { id: "s2-c4", callId: "action", x: 318, y: 170, text: "The cue for the call was the stair tower at the right end — the search rides the tower and the ladders together, over the floor that is burning." },
    ],
    sprintSec: 60,
    readLine: "The read: Type V wood frame · garden apartments, occupied at night · life on the top floor is the hazard · ladder and search the top floor while the line moves in under it.",
    feedback: "At 2 a.m. the occupancy call is the size-up: families asleep on the fire floor outrank every property fact in the scene. The frame is ordinary wood — it will not forgive a slow search — so the first action pairs the two things that save the top floor: ladders and a primary search going at once, with the first line advancing underneath the search to cut the fire off from the stairs.",
    sourceLine: "Authored worked scene — staged for the founder's accuracy pass; serves nothing until the pass loads it.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "su-s3",
    title: "The taxpayer row",
    brief: "Size-up — a row of shops, smoke from the deli's rear door. Sixty seconds, four calls, in order.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><rect x=\"40\" y=\"118\" width=\"320\" height=\"12\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><path d=\"M40 138 H360\" stroke=\"#B3271E\" stroke-width=\"1.5\" stroke-dasharray=\"7 5\"/><rect x=\"40\" y=\"130\" width=\"320\" height=\"120\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><path d=\"M120 130 V250 M200 130 V250 M280 130 V250\" stroke=\"#0D0E11\" stroke-width=\"1.5\"/><text x=\"80\" y=\"156\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"10\" fill=\"#0D0E11\">LAUNDRY</text><text x=\"160\" y=\"156\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"10\" fill=\"#0D0E11\">DELI</text><text x=\"240\" y=\"156\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"10\" fill=\"#0D0E11\">NAILS</text><text x=\"320\" y=\"156\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"10\" fill=\"#0D0E11\">TAXES</text><rect x=\"142\" y=\"206\" width=\"30\" height=\"44\" fill=\"none\" stroke=\"#5A6570\" stroke-width=\"2\"/><path d=\"M186 200 q6 -10 0 -18 q-5 -9 1 -16\" fill=\"none\" stroke=\"#9BA0A3\" stroke-width=\"3\"/><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    calls: [
      { id: "construction", key: 1, options: [
        "Type V wood frame throughout",
        "Ordinary — masonry walls carrying a wood-joist roof over one shared void",
        "Fire-resistive concrete frame",
        "Unprotected steel throughout",
      ] },
      { id: "occupancy", key: 2, options: [
        "Townhouses — homes standing in a row",
        "One big-box store under one roof",
        "A row of separate shops sharing one building — and one roof void",
        "A self-storage yard",
      ] },
      { id: "hazard", key: 1, options: [
        "The four signs over the storefronts",
        "The shared cockloft — fire over one shop is already traveling over all of them",
        "The cars parked along the curb",
        "The deli's rear door standing open",
      ] },
      { id: "action", key: 0, options: [
        "Pull the deli's ceiling and check the void — and open up over the shops on both sides of it",
        "Take a line into the deli and stop there",
        "Vent the roof at the far end first",
        "Hold everything until the second alarm arrives",
      ] },
    ],
    cues: [
      { id: "s3-c1", callId: "construction", x: 200, y: 124, text: "The cue was the build of the row: masonry walls, a wood-joist roof — and the dashed line under the slab, one void running the whole width." },
      { id: "s3-c2", callId: "occupancy", x: 80, y: 200, text: "The cue was the storefront rhythm — four signs, four shops, four separate tenants standing in one building." },
      { id: "s3-c3", callId: "hazard", x: 300, y: 138, text: "The cue was the void itself, drawn unbroken over every shop: the deli's fire does not have to break through a wall to reach the tax office — it is already over it." },
      { id: "s3-c4", callId: "action", x: 157, y: 228, text: "The cue for the call was the deli's own ceiling line: the first opening is over the fire shop, and the checks run both ways along the row from there." },
    ],
    sprintSec: 60,
    readLine: "The read: ordinary construction, one shared cockloft · a row of separate shops · the void is the hazard · pull ceilings over the fire shop and both neighbors.",
    feedback: "A taxpayer's party walls stop at the ceiling and its cockloft does not — that single void is the building's real floor plan in a fire. The smoke at the deli's rear door locates today's fire; the void decides tomorrow's, which is why the first action opens ceilings over the fire shop and both adjoining shops before the fire announces itself there.",
    sourceLine: "Authored worked scene — staged for the founder's accuracy pass; serves nothing until the pass loads it.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "su-s4",
    title: "The ranch house — fire at the rear",
    brief: "Size-up — single-family ranch, smoke from the rear eaves, just after midnight. Sixty seconds, four calls, in order.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><path d=\"M80 160 L200 105 L320 160\" fill=\"none\" stroke=\"#0D0E11\" stroke-width=\"3.5\"/><rect x=\"80\" y=\"160\" width=\"240\" height=\"90\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><rect x=\"30\" y=\"176\" width=\"50\" height=\"74\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/><path d=\"M34 196 H76 M34 216 H76\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"190\" y=\"204\" width=\"22\" height=\"46\" fill=\"none\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"118\" y=\"182\" width=\"36\" height=\"30\" fill=\"none\" stroke=\"#5A6570\" stroke-width=\"2\"/><path d=\"M124 188 v18 M148 188 v18\" stroke=\"#5A6570\" stroke-width=\"1.5\"/><path d=\"M306 148 q7 -9 1 -18 q-5 -9 1 -16\" fill=\"none\" stroke=\"#9BA0A3\" stroke-width=\"3\"/><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    calls: [
      { id: "construction", key: 0, options: [
        "Wood frame — a platform-frame house",
        "Ordinary — masonry walls, joisted roof",
        "Heavy timber",
        "Steel frame",
      ] },
      { id: "occupancy", key: 3, options: [
        "A duplex — two households",
        "A small apartment house",
        "A rooming house",
        "A single-family house — one household, likely asleep",
      ] },
      { id: "hazard", key: 0, options: [
        "The attached garage and what sleeps in it — fuel, a vehicle, storage against the house wall",
        "The front door standing shut",
        "The curtains in the front window",
        "The slope of the driveway",
      ] },
      { id: "action", key: 2, options: [
        "Go through the garage to reach it",
        "Start on the roof — cut over the rear room",
        "Take the first line in the front door and attack from the unburned side, toward the rear",
        "Set up outside and wait for it to show itself",
      ] },
    ],
    cues: [
      { id: "s4-c1", callId: "construction", x: 140, y: 132, text: "The cue was the light pitched roof over a single story of sided walls — a platform-frame house, the commonest frame there is." },
      { id: "s4-c2", callId: "occupancy", x: 136, y: 197, text: "The cue was the curtained front window and the one front door: one household's home, and just after midnight that household is asleep in it." },
      { id: "s4-c3", callId: "hazard", x: 55, y: 206, text: "The cue was the garage riding the house's left wall — a vehicle, fuel, and storage sit against the wall the fire will test first from the rear." },
      { id: "s4-c4", callId: "action", x: 201, y: 227, text: "The cue for the call was the front door standing in the unburned front of the house: the line goes in there and pushes the fire out the back it came from." },
    ],
    sprintSec: 60,
    readLine: "The read: platform wood frame · one household, asleep · the attached garage is the hazard · first line in the front door, attacking from the unburned side toward the rear.",
    feedback: "The smoke at the rear eaves locates the fire; the garage decides what the fire eats next. Going through the garage takes the crew past the fuel load to reach a rear room — the front door is the unburned side, and attacking from it pushes fire and heat out the rear instead of driving them through the bedrooms the search still has to clear.",
    sourceLine: "Authored worked scene — staged for the founder's accuracy pass; serves nothing until the pass loads it.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "su-s5",
    title: "The church on the hill",
    brief: "Size-up — house of worship, evening service letting out, smoke reported in the roof. Sixty seconds, four calls, in order.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><path d=\"M110 150 L200 58 L290 150\" fill=\"none\" stroke=\"#0D0E11\" stroke-width=\"3.5\"/><path d=\"M138 150 Q200 84 262 150\" fill=\"none\" stroke=\"#B3271E\" stroke-width=\"2.5\"/><rect x=\"110\" y=\"150\" width=\"180\" height=\"100\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><path d=\"M200 44 v18 M191 53 h18\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/><path d=\"M132 176 h14 v44 h-14 z M254 176 h14 v44 h-14 z\" fill=\"#E8D9A0\" stroke=\"#5A6570\" stroke-width=\"1.5\"/><rect x=\"186\" y=\"208\" width=\"28\" height=\"42\" fill=\"none\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"168\" cy=\"238\" r=\"5\" fill=\"#0D0E11\"/><circle cx=\"238\" cy=\"238\" r=\"5\" fill=\"#0D0E11\"/><circle cx=\"252\" cy=\"242\" r=\"5\" fill=\"#0D0E11\"/><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    calls: [
      { id: "construction", key: 1, options: [
        "Lightweight wood trusses over the hall",
        "Laminated wood arches — long spans carrying a steep roof",
        "Ordinary — joisted masonry",
        "A concrete frame",
      ] },
      { id: "occupancy", key: 2, options: [
        "A school gymnasium",
        "A theater with a stage",
        "A house of worship — an assembly crowd in one open room",
        "A converted warehouse — storage",
      ] },
      { id: "hazard", key: 1, options: [
        "The steep pitch itself — footing for roof work",
        "The long-span arches — fire in the roof void threatens the whole span at once",
        "The tall windows along the sides",
        "The cars parked along the street",
      ] },
      { id: "action", key: 2, options: [
        "Put crews on the steep roof to vent early",
        "Commit crews inside, under the arches, while the fire is small",
        "Read the roof void first — if fire owns the void, go defensive outside the walls",
        "Start the search from the balcony",
      ] },
    ],
    cues: [
      { id: "s5-c1", callId: "construction", x: 200, y: 112, text: "The cue was drawn inside the gable: a laminated arch springing from the walls and carrying the steep roof in one span — no posts, no trusses, one long curve of wood." },
      { id: "s5-c2", callId: "occupancy", x: 200, y: 229, text: "The cue was the doors standing open on a crowd coming out, under the cross: one open room, an assembly inside it, now emptying into the street." },
      { id: "s5-c3", callId: "hazard", x: 200, y: 76, text: "The cue was the void the steep roof makes over that span — a big, hidden space the arches carry; fire loose in it is fire over the whole room at once." },
      { id: "s5-c4", callId: "action", x: 200, y: 266, text: "The cue for the call was the street in front of the walls: until the void reads clean, the working position is out here — nobody's first move is under the span." },
    ],
    sprintSec: 60,
    readLine: "The read: laminated-arch long span under a steep roof · an assembly crowd in one open room · the roof void over the span is the hazard · read the void first — defensive outside the walls if fire owns it.",
    feedback: "A long-span roof is a promise the building makes about how it fails: all at once, over the whole room. The crowd is out or going — the life call is nearly closed — so the size-up turns on the one unseen space, the void above the arches. Crews on a steep pitch or under the span are bets placed before that read; the first action buys the read first.",
    sourceLine: "Authored worked scene — staged for the founder's accuracy pass; serves nothing until the pass loads it.",
    provenance: AUTHORED_PROVENANCE,
  },
];
