#!/usr/bin/env python3
"""THE DAILY BOARD (NGR-01) — generator + ship gate (Gold Games W1, 2026-10-19).

    python3 ~/workspace/tmp-build/gen_dailyboard.py

Content source of truth lives HERE (authored boards per cert, drawn from each
cert's live-bank confusable families). Emits:
  - files/site/dailyboard-data.js        (const DAILYBOARD)
  - webapp/lib/dailyboard-data.ts        (export const DAILYBOARD_DATA)
  - files/app/data.js                    (DBM span, PD-KEYED, appended/replaced)
  - hidden_files/gold-games/daily-board-bank.md  (content appendix for audit)

Day law (own constants, mirroring the QOTD law's shape — never QOTD's):
  day     = floor(unix_seconds / 86400)            (UTC day number)
  pick    = BOARDS[ ((day - DB_EPOCH) * DB_STEP) mod 10 ]
  DB_EPOCH = 20746 (2026-10-20 UTC) · DB_STEP = 37 (coprime with 10, so the
  rotation cycles all 10 boards before repeating).

Ship gate (FAIL CLOSED): every board = 16 unique items, exact 4x4 partition,
a printed rule + citation per group, >=4 decoys whose item is on the board,
whose target is a DIFFERENT group on the same board, and whose fail-reason is
recorded. Every starter = 8 unique items, exact 2x4 partition, rule per group.
Any violation stops the build before a single byte is emitted.
"""
import json, os, sys

GOAL = os.path.expanduser('~/workspace/goals/side-business-red-tag-prep-exam-products')
DB_EPOCH = 20746   # UTC day number of 2026-10-20 — the Daily Board launch epoch
DB_STEP = 37       # coprime with the 10-board bank: full cycle before a repeat

CERTS = {
    'ff1': 'Firefighter I',
    'ff2': 'Firefighter II',
    'emt': 'NREMT EMT',
    'fi1': 'ICC Fire Inspector I',
    'fi2': 'ICC Fire Inspector II',
    'cfi': 'NFPA Certified Fire Inspector',
}
CERT_ORDER = ['ff1', 'ff2', 'emt', 'fi1', 'fi2', 'cfi']

def G(t, r, cite, items):
    return {'t': t, 'r': r, 'cite': cite, 'items': items}

def D(item, looks, why):
    return {'item': item, 'looks': looks, 'why': why}

def B(groups, decoys):
    return {'groups': groups, 'decoys': decoys}

BOARDS = {}
STARTERS = {}

# =====================================================================
# FF-I — Firefighter I (NFPA 1010 Ch. 6 / IFSTA Essentials families)
# =====================================================================
BOARDS['ff1'] = [
 # 1 — Classes of fire by fuel
 B([G('Class A fuels', 'Rule: Class A fires burn ordinary solid combustibles — the fuels that leave an ash.', 'NFPA 1010 / IFSTA Essentials — classes of fire',
      ['Wood pallets', 'Paper records', 'Cotton bedding', 'Upholstered furniture']),
    G('Class B fuels', 'Rule: Class B fires burn flammable or combustible liquids and gases.', 'NFPA 1010 / IFSTA Essentials — classes of fire',
      ['Gasoline', 'Kerosene', 'Propane', 'Paint thinner']),
    G('Class C situations', 'Rule: Class C fires involve energized electrical equipment — the equipment must still be powered.', 'NFPA 1010 / IFSTA Essentials — classes of fire',
      ['Energized electric motor', 'Live electrical panel', 'Energized transformer', 'Powered appliance still plugged in and on']),
    G('Class D metals', 'Rule: Class D fires burn combustible metals.', 'NFPA 1010 / IFSTA Essentials — classes of fire',
      ['Magnesium', 'Titanium', 'Sodium', 'Potassium'])],
   [D('Magnesium', 'Class A fuels', 'A pile of metal shavings looks like ordinary trash, but magnesium is a combustible metal — Class D.'),
    D('Sodium', 'Class B fuels', 'Sodium is stored under oil, but the burning fuel is the metal itself — Class D, not the oil.'),
    D('Live electrical panel', 'Class A fuels', 'The panel is ordinary hardware, but it is still energized — that makes the fire Class C.'),
    D('Paint thinner', 'Class A fuels', 'A can on a workbench looks like shop supplies; the fuel is a flammable liquid — Class B.')]),
 # 2 — Building construction types
 B([G('Type I — fire resistive', 'Rule: Type I structure is noncombustible and its structural members carry fire-resistive protection.', '2021 IBC Ch. 6 / IFSTA — building construction',
      ['Concrete-encased steel frame', 'Spray-fireproofed steel columns', 'Rated floor and roof assemblies', 'Cast-in-place concrete structure']),
    G('Type III — ordinary', 'Rule: Type III pairs noncombustible (masonry) exterior walls with a combustible wood interior structure.', '2021 IBC Ch. 6 / IFSTA — building construction',
      ['Masonry bearing walls', 'Wood floor joists inside masonry walls', 'Ordinary construction', 'Wood interior framing behind brick']),
    G('Type IV — heavy timber', 'Rule: Type IV uses large-dimension solid wood members, with concealed spaces eliminated.', '2021 IBC Ch. 6 / IFSTA — building construction',
      ['Large-dimension wood columns', 'Heavy plank floors', 'Exposed timber with no concealed spaces', 'Mass timber members']),
    G('Type V — wood frame', 'Rule: Type V structure is wood frame throughout — walls, floors, and roof may all be combustible.', '2021 IBC Ch. 6 / IFSTA — building construction',
      ['Wood stud exterior walls', 'Wood-frame garage', 'Balloon-frame house (older)', 'Platform wood-frame walls'])],
   [D('Wood floor joists inside masonry walls', 'Type V — wood frame', 'Wood inside does not make it Type V: the masonry exterior walls make this ordinary construction, Type III.'),
    D('Spray-fireproofed steel columns', 'Type III — ordinary', 'Steel columns appear in ordinary construction too, but spray-applied fireproofing is rated protection — the Type I signature.'),
    D('Masonry bearing walls', 'Type I — fire resistive', 'Masonry walls alone do not make a building fire resistive; in Type III they enclose a wood interior.'),
    D('Heavy plank floors', 'Type III — ordinary', 'Heavy timber members at mill-construction sizes are Type IV, not the light joists of ordinary construction.')]),
 # 3 — Ventilation by method
 B([G('Vertical ventilation', 'Rule: Vertical ventilation releases heat and smoke through openings at or near the top of the structure.', 'NFPA 1010 / IFSTA Essentials — ventilation',
      ['Cut a roof hole over the fire', 'Open the bulkhead door', 'Remove a skylight', 'Open the scuttle hatch']),
    G('Horizontal ventilation', 'Rule: Horizontal ventilation moves smoke out through openings on the same level as the fire, using natural air movement.', 'NFPA 1010 / IFSTA Essentials — ventilation',
      ['Open windows on the leeward side', 'Cross-ventilation through opposite windows', 'Open a vent-point window near the fire', 'Use natural wind through same-level openings']),
    G('Hydraulic ventilation', 'Rule: Hydraulic ventilation uses a fog stream directed out an opening to entrain and pull smoke with it.', 'NFPA 1010 / IFSTA Essentials — ventilation',
      ['Fog stream aimed out the window', 'Water stream entraining air (venturi effect)', 'Fog pattern clearing smoke from a doorway', 'Nozzle venting smoke from an opening']),
    G('Positive-pressure ventilation', 'Rule: PPV uses a fan to pressurize the structure and push smoke out a controlled exhaust opening.', 'NFPA 1010 / IFSTA Essentials — ventilation',
      ['Fan at the front door blowing in', 'Pressurizing the stairwell', 'Positive-pressure attack setup', 'Sealing the entry opening around the fan'])],
   [D('Fan at the front door blowing in', 'Horizontal ventilation', 'The fan sits in a same-level opening, but the method is mechanical pressurization — PPV, not natural horizontal flow.'),
    D('Fog stream aimed out the window', 'Horizontal ventilation', 'The smoke leaves through a window, but a water stream is doing the work — that is hydraulic ventilation.'),
    D('Cut a roof hole over the fire', 'Horizontal ventilation', 'A roof opening is at the top of the structure — vertical ventilation by definition.'),
    D('Pressurizing the stairwell', 'Vertical ventilation', 'The stairwell runs vertically, but a fan pressurizing it is PPV — the method, not the shaft, names the group.')]),
 # 4 — Search types
 B([G('Primary search', 'Rule: The primary search is the rapid first search for victims, done under fire conditions, before or during fire control.', 'NFPA 1010 / IFSTA Essentials — search & rescue',
      ['Rapid search under time pressure', 'Checking known victim locations first', 'Searching while the attack is underway', 'Quick sweep of the bedrooms']),
    G('Secondary search', 'Rule: The secondary search is the slow, thorough search after fire control, ideally by a different crew than the primary.', 'NFPA 1010 / IFSTA Essentials — search & rescue',
      ['Slow, thorough search after fire control', 'A different crew than the primary search', 'Checking closets and under beds again', 'Searching again as overhaul begins']),
    G('VEIS', 'Rule: Vent-Enter-Isolate-Search works one room: enter by a window, close the room door to isolate it, search that room, leave the way you came.', 'NFPA 1010 / IFSTA Essentials — VEIS',
      ['Enter through a window', 'Isolate the room by closing its door', 'Search that one room only', 'Exit through the same window']),
    G('Oriented (team) search', 'Rule: The oriented search keeps the team oriented on a wall, a partner, or a line while searching together.', 'NFPA 1010 / IFSTA Essentials — search & rescue',
      ['Staying oriented on the wall', 'Maintaining contact with your partner', 'Searching on a rope or webbing guide', 'Voice-contact checks with the team'])],
   [D('Isolate the room by closing its door', 'Primary search', 'Closing the door to cut off the room is the isolate step of VEIS — it defines that method, not a general primary search.'),
    D('Checking closets and under beds again', 'Primary search', 'The word is "again": re-checking covered ground thoroughly is the secondary search.'),
    D('Quick sweep of the bedrooms', 'Secondary search', 'A quick sweep under time pressure is primary-search work; the secondary is deliberately slow.'),
    D('Searching on a rope or webbing guide', 'VEIS', 'A guide line orients a team search; VEIS is a solo one-room method through a window.')]),
 # 5 — SCBA assemblies
 B([G('Facepiece assembly', 'Rule: These parts live on the facepiece the firefighter breathes through and sees through.', 'NFPA 1010 / IFSTA Essentials — SCBA',
      ['Facepiece lens', 'Exhalation valve', 'Head harness', 'Speaking diaphragm']),
    G('Regulator assembly', 'Rule: These parts deliver and control breathing air at the regulator.', 'NFPA 1010 / IFSTA Essentials — SCBA',
      ['Demand regulator', 'Bypass (purge) valve', 'First-stage pressure reducer', 'Regulator hose']),
    G('Harness & backframe', 'Rule: These parts carry the cylinder and hold the set on the firefighter\'s back.', 'NFPA 1010 / IFSTA Essentials — SCBA',
      ['Backplate', 'Shoulder straps', 'Waist belt', 'Cylinder retention band']),
    G('Alarms & gauges', 'Rule: These parts warn the firefighter or report how much air is left.', 'NFPA 1010 / IFSTA Essentials — SCBA',
      ['PASS device', 'Low-air warning alarm', 'Chest console gauge', 'Cylinder pressure gauge'])],
   [D('PASS device', 'Harness & backframe', 'The PASS rides on a strap, but its job is warning — it sounds when a firefighter stops moving.'),
    D('Exhalation valve', 'Regulator assembly', 'It handles breathing air, but it is part of the facepiece, not the regulator.'),
    D('Cylinder retention band', 'Regulator assembly', 'The band touches the cylinder, but it belongs to the harness that carries the set.'),
    D('Cylinder pressure gauge', 'Regulator assembly', 'The gauge reads cylinder pressure, but reading pressure is a gauge\'s job — it delivers no air.')]),
 # 6 — Fire behavior
 B([G('Heat transfer', 'Rule: Heat moves by conduction, convection, radiation — or direct flame contact.', 'NFPA 1010 / IFSTA Essentials — fire behavior',
      ['Conduction through a steel beam', 'Convection column rising above the fire', 'Radiation heating an exposure', 'Direct flame contact']),
    G('Fire development stages', 'Rule: A compartment fire develops incipient → growth → fully developed → decay.', 'NFPA 1010 / IFSTA Essentials — fire behavior',
      ['Fire still confined to the first object', 'Fire spreading to nearby fuel', 'All combustibles in the room involved', 'Fuel consumed and heat declining']),
    G('Smoke reading', 'Rule: Smoke volume, velocity, density, and color — and signs like the neutral plane — are read to judge conditions inside.', 'NFPA 1010 / IFSTA Essentials — fire behavior',
      ['Smoke pushing under pressure from cracks', 'Turbulent smoke in the layer', 'Neutral plane dropping', 'Smoke showing through the roof']),
    G('Rapid fire phenomena', 'Rule: Flashover, backdraft, rollover, and smoke explosion are sudden events, not stages every fire passes through.', 'NFPA 1010 / IFSTA Essentials — fire behavior',
      ['Flashover', 'Backdraft', 'Rollover', 'Smoke explosion'])],
   [D('Rollover', 'Smoke reading', 'Flames rolling in the smoke layer look like a smoke sign, but rollover is a rapid fire phenomenon.'),
    D('Neutral plane dropping', 'Fire development stages', 'A dropping neutral plane is something you read in the smoke — it is a sign, not a stage.'),
    D('All combustibles in the room involved', 'Rapid fire phenomena', 'That is the fully developed stage itself; flashover is the transition event that can take a room there.'),
    D('Conduction through a steel beam', 'Rapid fire phenomena', 'Heat traveling through a beam can ignite fuel far away, but conduction itself is a transfer mode, not a sudden event.'),]),
 # 7 — Hose, nozzles, streams
 B([G('Nozzles & applicators', 'Rule: These are the devices water leaves through — the hardware at the end of the line.', 'NFPA 1010 / IFSTA Essentials — hose & streams',
      ['Smooth-bore nozzle', 'Combination fog nozzle', 'Piercing nozzle', 'Bresnan cellar nozzle']),
    G('Stream patterns', 'Rule: These are shapes and reaches of water in the air — patterns, not hardware.', 'NFPA 1010 / IFSTA Essentials — fire streams',
      ['Solid stream', 'Straight stream', 'Fog pattern', 'Broken stream']),
    G('Hose lines by job', 'Rule: These lines are named by the job they do on the fireground.', 'NFPA 1010 / IFSTA Essentials — hose lays',
      ['Attack line', 'Supply line', 'Booster line', 'High-rise (standpipe) pack']),
    G('Adapters & appliances', 'Rule: These fittings change size, direction, or split of a hose line.', 'NFPA 1010 / IFSTA Essentials — adapters',
      ['Increaser', 'Reducer', 'Double-female adapter', 'Gated wye'])],
   [D('Gated wye', 'Nozzles & applicators', 'Water is controlled at a wye, but a wye splits a line — it is an appliance, not a nozzle.'),
    D('Fog pattern', 'Nozzles & applicators', 'A fog nozzle makes it, but the pattern is water in the air — a stream, not hardware.'),
    D('Smooth-bore nozzle', 'Stream patterns', 'It produces a solid stream, but the nozzle itself is hardware — the device, not the pattern.'),
    D('Supply line', 'Stream patterns', 'A supply line moves water like a stream does, but it is a hose line named by its job.')]),
 # 8 — Incident organization
 B([G('Command staff', 'Rule: The Command Staff report directly to the Incident Commander: safety, liaison, and information.', 'NFPA 1010 / NIMS — incident organization',
      ['Safety Officer', 'Liaison Officer', 'Public Information Officer', 'Incident Commander\'s direct staff']),
    G('General staff', 'Rule: The General Staff run the four major sections: Operations, Planning, Logistics, Finance/Administration.', 'NFPA 1010 / NIMS — incident organization',
      ['Operations Section Chief', 'Planning Section Chief', 'Logistics Section Chief', 'Finance/Administration Section Chief']),
    G('Companies by job', 'Rule: Companies are named for the work their apparatus and crew are built to do.', 'NFPA 1010 / IFSTA Essentials — company functions',
      ['Engine company', 'Truck (ladder) company', 'Rescue company', 'Tender (tanker) company']),
    G('Named radio reports', 'Rule: These are the standard named reports passed on the fireground radio.', 'NFPA 1010 / IFSTA Essentials — communications',
      ['Mayday', 'PAR (personnel accountability report)', 'CAN report (conditions, actions, needs)', 'Urgent traffic'])],
   [D('Safety Officer', 'General staff', 'The Safety Officer works beside the chiefs, but safety is Command Staff — it reports straight to the IC.'),
    D('Operations Section Chief', 'Command staff', 'Operations sounds like the commander\'s right hand, but it is a General Staff section chief.'),
    D('Liaison Officer', 'General staff', 'The Liaison coordinates with other agencies like a section would, but liaison is Command Staff.'),
    D('Planning Section Chief', 'Command staff', 'Planning advises the IC closely, but it is one of the four General Staff sections.')]),
 # 9 — Overhaul & salvage
 B([G('Overhaul actions', 'Rule: Overhaul is the search for hidden fire and extension after knockdown.', 'NFPA 1010 / IFSTA Essentials — overhaul',
      ['Opening walls to check for extension', 'Pulling ceilings', 'Checking void spaces', 'Scanning for hot spots with a thermal imager']),
    G('Salvage actions', 'Rule: Salvage protects property from fire, smoke, and water damage while the fire is fought and after.', 'NFPA 1010 / IFSTA Essentials — salvage',
      ['Spreading salvage covers over furniture', 'Grouping valuables under one cover', 'Elevating items off a wet floor', 'Laying a cover roll (runner) in the hallway']),
    G('Overhaul tools', 'Rule: These tools open up construction so hidden fire can be found.', 'NFPA 1010 / IFSTA Essentials — overhaul tools',
      ['Pike pole', 'Drywall hook', 'Thermal imaging camera', 'Plaster hook']),
    G('Water control', 'Rule: These actions stop water from adding to the loss after the fire is out.', 'NFPA 1010 / IFSTA Essentials — salvage & water control',
      ['Wedging a sprinkler head shut', 'Closing the sprinkler control valve', 'Diking runoff away from stock', 'Removing water with squeegees and a water vacuum'])],
   [D('Thermal imaging camera', 'Overhaul actions', 'The camera is used in an overhaul action, but the camera itself is a tool.'),
    D('Scanning for hot spots with a thermal imager', 'Overhaul tools', 'Scanning is an action performed with a tool — the action belongs with overhaul actions.'),
    D('Wedging a sprinkler head shut', 'Salvage actions', 'It protects property like salvage does, but the group it keys to is water control — the act stops water.'),
    D('Pike pole', 'Salvage actions', 'A pike pole is carried on salvage-heavy calls, but its job is opening construction — an overhaul tool.')]),
 # 10 — HazMat awareness interface (DOT classes)
 B([G('DOT Class 1 — explosives', 'Rule: Class 1 placards explosives and blasting agents.', 'DOT ERG / NFPA 470 awareness — hazard classes',
      ['Dynamite', 'Display fireworks', 'Small-arms ammunition', 'Blasting caps']),
    G('DOT Class 2 — gases', 'Rule: Class 2 placards gases — flammable, nonflammable, and toxic gases.', 'DOT ERG / NFPA 470 awareness — hazard classes',
      ['Propane (2.1)', 'Oxygen (2.2)', 'Acetylene (2.1)', 'Helium (2.2)']),
    G('DOT Class 3 — flammable liquids', 'Rule: Class 3 placards flammable and combustible liquids.', 'DOT ERG / NFPA 470 awareness — hazard classes',
      ['Gasoline', 'Diesel fuel', 'Acetone', 'Ethanol']),
    G('DOT Class 8 — corrosives', 'Rule: Class 8 placards corrosives — acids and bases that burn skin and metal.', 'DOT ERG / NFPA 470 awareness — hazard classes',
      ['Sulfuric acid', 'Sodium hydroxide (caustic soda)', 'Hydrochloric acid', 'Battery electrolyte'])],
   [D('Gasoline', 'DOT Class 2 — gases', 'Gasoline is a fuel like propane, but it ships as a liquid — Class 3, not a gas.'),
    D('Sulfuric acid', 'DOT Class 3 — flammable liquids', 'It is a liquid in a drum, but it does not burn — it corrodes. Class 8.'),
    D('Dynamite', 'DOT Class 8 — corrosives', 'Dynamite is a solid chemical load, but its hazard is explosion — Class 1.'),
    D('Acetone', 'DOT Class 8 — corrosives', 'Acetone is a harsh chemical liquid, but its placard hazard is flammability — Class 3.')]),
]
STARTERS['ff1'] = B(
  [G('Class A fuels', 'Rule: Class A fires burn ordinary solid combustibles — the fuels that leave an ash.', 'NFPA 1010 / IFSTA Essentials — classes of fire',
      ['Wood', 'Paper', 'Cotton clothing', 'Cardboard']),
   G('Class B fuels', 'Rule: Class B fires burn flammable or combustible liquids and gases.', 'NFPA 1010 / IFSTA Essentials — classes of fire',
      ['Gasoline', 'Diesel fuel', 'Propane', 'Paint thinner'])],
  [D('Gasoline', 'Class A fuels', 'Gasoline is a fuel that burns, but it is a liquid — Class A is ordinary solids.'),
   D('Wood', 'Class B fuels', 'Wood is a fuel load, but it is a solid ordinary combustible — Class A, not a liquid or gas.'),
   D('Propane', 'Class A fuels', 'A propane cylinder sits with stored goods, but its fuel is a flammable gas — Class B.'),
   D('Paper', 'Class B fuels', 'Paper burns fast like a flammable liquid, but it is an ordinary combustible solid — Class A.')])

# =====================================================================
# EMT — NREMT EMT (NHTSA / NREMT test-plan families)
# =====================================================================
BOARDS['emt'] = [
 # 1 — EMT medications: the fact belongs to the drug
 B([G('Aspirin', 'Rule: These facts belong to aspirin — the antiplatelet drug chewed for suspected heart attack.', 'NREMT EMT — medications (local protocol governs)',
      ['Blocks platelets from clumping', 'Given for suspected heart attack chest pain', 'Chewed, not swallowed whole', 'Not a pain-relief dose at 324 mg']),
    G('Nitroglycerin', 'Rule: These facts belong to nitroglycerin — the vasodilator for cardiac chest pain, with a blood-pressure gate.', 'NREMT EMT — medications (local protocol governs)',
      ['Vasodilator that drops preload', 'Taken under the tongue', 'Systolic blood pressure checked first', 'Kept away after recent erectile-dysfunction meds']),
    G('Epinephrine auto-injector', 'Rule: These facts belong to the epinephrine auto-injector — the first drug for anaphylaxis.', 'NREMT EMT — medications (local protocol governs)',
      ['First drug for anaphylaxis', 'Injected into the lateral thigh', 'Stimulates alpha and beta receptors', 'Adult dose 0.3 mg']),
    G('Oral glucose', 'Rule: These facts belong to oral glucose — sugar for the awake low-sugar patient who can swallow.', 'NREMT EMT — medications (local protocol governs)',
      ['For low blood sugar', 'Gel placed inside the cheek', 'Requires the patient to swallow safely', 'Raises blood glucose'])],
   [D('Systolic blood pressure checked first', 'Aspirin', 'A pressure check matters before several drugs, but the printed gate belongs to nitroglycerin.'),
    D('Injected into the lateral thigh', 'Oral glucose', 'Both are EMT-given meds, but nothing about glucose is injected — the thigh is the auto-injector site.'),
    D('Chewed, not swallowed whole', 'Oral glucose', 'Glucose gel is also given by mouth, but the chew instruction is aspirin\'s.'),
    D('First drug for anaphylaxis', 'Nitroglycerin', 'Anaphylaxis can cause chest symptoms, but the first drug is epinephrine — nitro has no place in that first move.')]),
 # 2 — Shock by mechanism
 B([G('Hypovolemic shock', 'Rule: Hypovolemic shock is lost volume — blood or fluid the body no longer has.', 'NREMT EMT — shock',
      ['Major blood loss', 'Severe dehydration', 'Plasma loss from major burns', 'Internal hemorrhage']),
    G('Cardiogenic shock', 'Rule: Cardiogenic shock is pump failure — the heart itself cannot move the blood it has.', 'NREMT EMT — shock',
      ['Heart muscle damaged by a heart attack', 'The pump fails despite enough volume', 'Fluid backing up into the lungs', 'A heart beating too slowly or too fast to fill']),
    G('Distributive shock', 'Rule: Distributive shock is lost vessel tone — the container gets too big for the blood in it.', 'NREMT EMT — shock',
      ['Anaphylaxis', 'Sepsis', 'Spinal cord injury (neurogenic)', 'Widespread vasodilation']),
    G('Obstructive shock', 'Rule: Obstructive shock is a physical blockage — blood cannot get into or out of the heart.', 'NREMT EMT — shock',
      ['Cardiac tamponade', 'Tension pneumothorax', 'Large pulmonary embolism', 'Pressure squeezing the heart from outside'])],
   [D('Tension pneumothorax', 'Cardiogenic shock', 'The heart fails to fill, but nothing is wrong with the pump — air pressure obstructs it.'),
    D('Anaphylaxis', 'Hypovolemic shock', 'Fluid does shift out of the vessels in anaphylaxis, but the primary failure is vessel tone — distributive.'),
    D('Plasma loss from major burns', 'Distributive shock', 'Burns do leak plasma into tissues, but that fluid is lost volume — hypovolemic.'),
    D('Large pulmonary embolism', 'Cardiogenic shock', 'The right heart strains against it, but the clot is a blockage — obstructive, not pump failure.')]),
 # 3 — Oxygen & ventilation devices
 B([G('Nonrebreather mask', 'Rule: The nonrebreather is a high-concentration mask for the patient who is breathing on their own.', 'NREMT EMT — oxygen delivery (local protocol governs)',
      ['Reservoir bag that must stay inflated', 'Flow set at 10–15 L/min', 'One-way valves keep room air out', 'High oxygen concentration']),
    G('Nasal cannula', 'Rule: The cannula is the low-flow, low-concentration device — two prongs, for the patient breathing adequately.', 'NREMT EMT — oxygen delivery (local protocol governs)',
      ['Flow set at 1–6 L/min', 'Two prongs in the nostrils', 'Low oxygen concentration', 'For the patient breathing adequately on their own']),
    G('Bag-valve mask', 'Rule: The BVM ventilates the patient who is not breathing adequately — it moves air for them.', 'NREMT EMT — ventilation (local protocol governs)',
      ['For inadequate or absent breathing', 'Two-rescuer seal preferred', 'Adult ventilations about every 6 seconds', 'Squeezed by hand, watching the chest rise']),
    G('CPAP', 'Rule: CPAP holds continuous pressure in the airway of an awake patient who is breathing but struggling.', 'NREMT EMT — CPAP (local protocol governs)',
      ['Continuous positive airway pressure', 'Only for an awake patient protecting their airway', 'Pushes fluid back out of the lungs in heart failure', 'Never for the patient who cannot protect their airway'])],
   [D('Flow set at 10–15 L/min', 'Nasal cannula', 'Both devices run on wall oxygen flow, but 10–15 L/min is the nonrebreather\'s range — the cannula tops out at 6.'),
    D('Two-rescuer seal preferred', 'CPAP', 'CPAP also seals a mask, but the two-rescuer seal-and-squeeze technique is the BVM\'s.'),
    D('Reservoir bag that must stay inflated', 'Bag-valve mask', 'The BVM has a bag too, but the bag that must stay inflated belongs to the nonrebreather reservoir.'),
    D('Only for an awake patient protecting their airway', 'Nasal cannula', 'A cannula patient is awake too, but the awake-and-protecting requirement is written for CPAP.')]),
 # 4 — Bleeding by vessel
 B([G('Arterial bleeding', 'Rule: Arterial blood is bright red and spurts with the pulse — the hardest bleeding to control.', 'NREMT EMT — bleeding control',
      ['Bright red blood', 'Spurting with each heartbeat', 'Pulses out under pressure', 'Hardest bleeding to control']),
    G('Venous bleeding', 'Rule: Venous blood is dark red and flows steadily.', 'NREMT EMT — bleeding control',
      ['Dark red blood', 'Steady, even flow', 'Flows rather than spurts', 'Often controlled with direct pressure']),
    G('Capillary bleeding', 'Rule: Capillary bleeding oozes slowly from a broad surface, like an abrasion.', 'NREMT EMT — bleeding control',
      ['Slow oozing', 'From a road-rash abrasion', 'Covers a broad shallow surface', 'Clots readily on its own']),
    G('Internal bleeding signs', 'Rule: Internal bleeding hides — you find it by signs, not by watching blood leave the body.', 'NREMT EMT — bleeding / shock',
      ['Rigid, tender abdomen', 'Bruising over the flank or abdomen', 'Shock signs with no external blood loss', 'Vomiting blood or coffee-ground material'])],
   [D('Bright red blood', 'Venous bleeding', 'Venous blood can look red in bright light, but the textbook venous color is dark red — bright red is arterial.'),
    D('Rigid, tender abdomen', 'Arterial bleeding', 'A rigid abdomen can mean arterial blood inside, but the finding itself is a sign of internal bleeding.'),
    D('Slow oozing', 'Venous bleeding', 'A steady ooze looks venous, but slow oozing from a shallow surface is capillary bleeding.'),
    D('Vomiting blood or coffee-ground material', 'Capillary bleeding', 'Coffee-ground vomit is digested blood from inside — an internal bleeding sign, not a surface ooze.')]),
 # 5 — Cardiac presentations
 B([G('Heart attack (MI) signs', 'Rule: These are the classic findings of a heart attack — a blocked coronary artery starving heart muscle.', 'NREMT EMT — cardiac emergencies',
      ['Crushing or squeezing chest pressure', 'Pain radiating to the jaw or arm', 'Cold, sweaty skin (diaphoresis)', 'Nausea with chest discomfort']),
    G('Stroke signs', 'Rule: These are focal brain findings — one part of the brain losing its blood supply.', 'NREMT EMT — stroke (BE-FAST)',
      ['Sudden facial droop', 'Arm drift on one side', 'Slurred or wrong speech', 'Sudden vision loss']),
    G('Heart failure signs', 'Rule: These findings are fluid backing up — the failing heart cannot keep up with the blood returning to it.', 'NREMT EMT — cardiac emergencies',
      ['Pink, frothy sputum', 'Swollen ankles (pedal edema)', 'Cannot lie flat (orthopnea)', 'Distended neck veins']),
    G('Angina — the temporary one', 'Rule: Angina is temporary chest pain from a narrowed artery: brought on by effort, relieved by rest, with no muscle death.', 'NREMT EMT — cardiac emergencies',
      ['Brought on by exertion', 'Relieved by rest', 'Short-lived — minutes, not an hour', 'No permanent heart-muscle death'])],
   [D('Cold, sweaty skin (diaphoresis)', 'Stroke signs', 'Sweating can accompany any emergency, but cold sweats with chest pressure key to the heart attack pattern.'),
    D('Distended neck veins', 'Heart attack (MI) signs', 'Neck veins can distend in several cardiac problems, but on this board they key to fluid backing up — heart failure.'),
    D('Sudden facial droop', 'Heart attack (MI) signs', 'Chest emergencies and stroke share risk factors, but a one-sided facial droop is a brain finding.'),
    D('Relieved by rest', 'Heart attack (MI) signs', 'Pain that rest relieves is angina\'s signature — heart-attack pain characteristically is not relieved by rest.')]),
 # 6 — Breathing emergencies by condition
 B([G('Asthma attack', 'Rule: Asthma is reversible bronchospasm — airways squeeze shut and air gets trapped on the way out.', 'NREMT EMT — respiratory emergencies',
      ['Wheezing', 'Prolonged exhalation', 'Triggered by allergens, cold, or exercise', 'A known inhaler at home']),
    G('COPD / emphysema', 'Rule: COPD is chronic: airways and air sacs damaged over years, worst in long-time smokers.', 'NREMT EMT — respiratory emergencies',
      ['Barrel-shaped chest', 'Pursed-lip breathing', 'Years of smoking history', 'Thin, wasted appearance (pink puffer pattern)']),
    G('Pneumonia', 'Rule: Pneumonia is an infection in the lung tissue — fever and a productive cough lead the picture.', 'NREMT EMT — respiratory emergencies',
      ['Fever and chills', 'Productive cough', 'Crackles over one area of lung', 'Shaking rigors']),
    G('Pulmonary embolism', 'Rule: A pulmonary embolism is a clot blocking lung circulation: sudden breathlessness with clear lungs.', 'NREMT EMT — respiratory emergencies',
      ['Sudden onset of breathlessness', 'Clear lung sounds', 'Sharp chest pain on breathing in', 'Recent surgery or a long trip sitting still'])],
   [D('Fever and chills', 'Asthma attack', 'An infection can trigger an asthma attack, but fever itself keys to the infection — pneumonia.'),
    D('Clear lung sounds', 'COPD / emphysema', 'Quiet lungs can occur in COPD, but sudden breathlessness with clear lungs is the embolism pattern.'),
    D('Barrel-shaped chest', 'Asthma attack', 'Asthma traps air too, but a barrel chest is built over years — chronic COPD change.'),
    D('Sharp chest pain on breathing in', 'Pneumonia', 'Pneumonia can cause pleuritic pain, but sudden pleuritic pain with clear lungs keys to the embolism.')]),
 # 7 — Sugar emergencies & insulin
 B([G('Low blood sugar signs', 'Rule: Low blood sugar comes on fast and looks like intoxication or stroke — cool, clammy, altered.', 'NREMT EMT — diabetic emergencies',
      ['Rapid onset', 'Cool, clammy skin', 'Altered mental status', 'Hunger and shakiness']),
    G('High blood sugar / DKA signs', 'Rule: High blood sugar builds over days: deep fast breathing, fruity breath, and constant thirst and urination.', 'NREMT EMT — diabetic emergencies',
      ['Gradual onset over days', 'Deep, rapid (Kussmaul) breathing', 'Fruity odor on the breath', 'Constant thirst and frequent urination']),
    G('Insulin — what it does', 'Rule: Insulin is the hormone that moves glucose out of the blood and into the cells.', 'NREMT EMT — diabetic emergencies',
      ['Moves glucose into the cells', 'Made by the pancreas', 'Lowers blood glucose', 'Missing entirely in type 1 diabetes']),
    G('Oral glucose — the rules', 'Rule: Oral glucose is given by mouth only to a patient who can protect their airway and swallow.', 'NREMT EMT — medications (local protocol governs)',
      ['Only if the patient can swallow', 'Never for the unconscious patient', 'Recheck the sugar after giving it', 'Gel placed inside the cheek'])],
   [D('Deep, rapid (Kussmaul) breathing', 'Low blood sugar signs', 'Both sugar emergencies alter breathing and mentation, but Kussmaul breathing is the body blowing off acid in DKA.'),
    D('Lowers blood glucose', 'Oral glucose — the rules', 'Glucose is sugar, but lowering blood glucose is insulin\'s job — oral glucose raises it.'),
    D('Cool, clammy skin', 'High blood sugar / DKA signs', 'DKA patients are dehydrated and warm-skinned; cool and clammy keys to low sugar.'),
    D('Only if the patient can swallow', 'Insulin — what it does', 'Insulin is injected, never swallowed — the swallow rule governs oral glucose.')]),
 # 8 — Pediatric assessment
 B([G('Pediatric assessment triangle', 'Rule: The PAT is the from-the-doorway first look: appearance, work of breathing, circulation to the skin.', 'NREMT EMT — pediatric assessment',
      ['Appearance', 'Work of breathing', 'Circulation to the skin', 'Assessed from the doorway, before hands-on']),
    G('Pediatric shock signs', 'Rule: Children compensate, then crash: these are the early shock signs to catch before the pressure falls.', 'NREMT EMT — pediatric emergencies',
      ['Delayed capillary refill', 'Weak peripheral pulses', 'Mottled skin', 'Fast heart rate as an early sign']),
    G('Pediatric airway differences', 'Rule: A child\'s airway is not a small adult airway — these anatomic differences drive the care.', 'NREMT EMT — pediatric emergencies',
      ['Tongue large for the mouth', 'Airway much narrower', 'Young infants breathe mostly through the nose', 'Small obstruction swells shut faster']),
    G('Febrile seizure facts', 'Rule: Febrile seizures are fever-triggered convulsions of young childhood — brief, and managed by protection and cooling care per protocol.', 'NREMT EMT — pediatric emergencies (local protocol governs)',
      ['Typical age: 6 months to 5 years', 'Triggered by a rapidly rising fever', 'Usually brief', 'Protect from injury; nothing in the mouth'])],
   [D('Work of breathing', 'Pediatric airway differences', 'Breathing effort is judged in the triangle; airway anatomy is a different group.'),
    D('Assessed from the doorway, before hands-on', 'Pediatric shock signs', 'A doorway look sounds like a shock check, but "from the doorway" is the PAT\'s defining move.'),
    D('Tongue large for the mouth', 'Pediatric assessment triangle', 'The tongue shows in appearance, but a proportionally large tongue is an anatomic airway difference.'),
    D('Triggered by a rapidly rising fever', 'Pediatric shock signs', 'Fever and shock travel together in sepsis, but this trigger defines the febrile seizure.')]),
 # 9 — Childbirth
 B([G('First stage of labor', 'Rule: The first stage runs from regular contractions to full dilation — the longest stage.', 'NREMT EMT — childbirth',
      ['Contractions becoming regular', 'The cervix dilates', 'The longest stage', 'The water may break']),
    G('Second stage of labor', 'Rule: The second stage is the delivery itself: full dilation to the baby born.', 'NREMT EMT — childbirth',
      ['Crowning', 'The urge to push', 'The baby is born', 'Contractions close together and intense']),
    G('Third stage of labor', 'Rule: The third stage is the placenta: it begins after the baby and ends when the placenta delivers.', 'NREMT EMT — childbirth',
      ['The placenta delivers', 'Begins after the baby is born', 'Mild contractions continue', 'Ends when the placenta is out']),
    G('Childbirth complications', 'Rule: These are the presentations that change the plan: deliver-in-place decisions and rapid transport.', 'NREMT EMT — childbirth complications',
      ['Prolapsed umbilical cord', 'Breech presentation', 'Limb presentation', 'Excessive bleeding before delivery'])],
   [D('Crowning', 'First stage of labor', 'Crowning feels like labor well underway, but the head at the opening is the second stage — delivery.'),
    D('The placenta delivers', 'Second stage of labor', 'The placenta follows the baby, but its delivery is its own stage — the third.'),
    D('Prolapsed umbilical cord', 'Third stage of labor', 'A cord problem sounds like a late event, but a prolapsed cord is a complication, not a stage.'),
    D('The water may break', 'Second stage of labor', 'Broken water can precede delivery by hours — it belongs to the first stage picture.')]),
 # 10 — Assessment structure
 B([G('Scene size-up', 'Rule: Size-up happens before patient contact: safety, precautions, patient count, and mechanism.', 'NREMT EMT — assessment',
      ['Standard precautions (PPE)', 'Scene safety', 'Number of patients', 'Mechanism of injury or nature of illness']),
    G('Primary assessment', 'Rule: The primary assessment finds and fixes life threats: impression, airway, breathing, circulation, responsiveness.', 'NREMT EMT — assessment',
      ['General impression', 'Airway and breathing check', 'Circulation and pulse check', 'AVPU responsiveness']),
    G('Secondary assessment — vitals', 'Rule: These measurements are taken in the secondary assessment, after life threats are handled.', 'NREMT EMT — assessment',
      ['Blood pressure', 'Pulse rate and quality', 'Respiratory rate and quality', 'Blood glucose reading']),
    G('SAMPLE history', 'Rule: SAMPLE is the history mnemonic: Signs/symptoms, Allergies, Medications, Past history, Last intake, Events.', 'NREMT EMT — assessment',
      ['Allergies', 'Medications', 'Last oral intake', 'Events leading up to the call'])],
   [D('Number of patients', 'Primary assessment', 'Counting patients feels like patient assessment, but it is decided in the size-up, before contact.'),
    D('AVPU responsiveness', 'Secondary assessment — vitals', 'AVPU is a quick scale, but responsiveness is checked in the primary assessment.'),
    D('Last oral intake', 'Secondary assessment — vitals', 'Intake sounds like a measurement, but it is the L in SAMPLE — history, not vitals.'),
    D('Blood glucose reading', 'Primary assessment', 'A glucose check can change care fast, but as a measurement it belongs to the secondary vitals set.')]),
]
STARTERS['emt'] = B(
  [G('Signs of inadequate breathing', 'Rule: These signs say breathing is failing — the patient is not moving enough air.', 'NREMT EMT — respiratory assessment',
      ['Cyanosis (blue-gray skin)', 'Retractions between the ribs', 'Nasal flaring', 'Tripod position']),
   G('Upper-airway obstruction sounds', 'Rule: These sounds are made in the upper airway — each one names a different blockage.', 'NREMT EMT — airway assessment',
      ['Snoring', 'Gurgling', 'Stridor', 'Crowing'])],
  [D('Stridor', 'Signs of inadequate breathing', 'Stridor accompanies bad breathing, but it is a sound from the upper airway, not a general sign.'),
   D('Retractions between the ribs', 'Upper-airway obstruction sounds', 'Retractions can come with obstruction, but a retraction is something you see, not a sound.'),
   D('Gurgling', 'Signs of inadequate breathing', 'Gurgling patients breathe poorly, but the sound itself names fluid in the upper airway.'),
   D('Tripod position', 'Upper-airway obstruction sounds', 'Tripoding patients may make sounds too, but the position is a visible sign of failing breathing.')])

# =====================================================================
# FI-I — ICC Fire Inspector I (Exam 66; 2021 IFC/IBC families)
# =====================================================================
BOARDS['fi1'] = [
 # 1 — Occupancy classification: examples
 B([G('Assembly (A)', 'Rule: Assembly occupancies gather people for entertainment, worship, food, or drink.', '2021 IBC Ch. 3 — occupancy classification',
      ['Movie theater', 'Banquet hall', 'Nightclub', 'Church']),
    G('Business (B)', 'Rule: Business occupancies are offices and professional services.', '2021 IBC Ch. 3 — occupancy classification',
      ['Office building', 'Bank', 'Dental clinic', 'Barber shop']),
    G('Educational (E)', 'Rule: Educational occupancies school children through the 12th grade.', '2021 IBC Ch. 3 — occupancy classification',
      ['Elementary school', 'High school', 'Preschool classrooms', 'Child day care (over 2½ years)']),
    G('Mercantile (M)', 'Rule: Mercantile occupancies display and sell merchandise to the public.', '2021 IBC Ch. 3 — occupancy classification',
      ['Grocery store', 'Department store', 'Drug store', 'Motor-vehicle showroom'])],
   [D('Nightclub', 'Mercantile (M)', 'A nightclub is a business that sells drinks, but its people gather for entertainment — Assembly.'),
    D('Grocery store', 'Business (B)', 'A grocery is run like an office-backed business, but the public shops there — Mercantile.'),
    D('Bank', 'Mercantile (M)', 'Money changes hands at a bank, but no merchandise is displayed or sold — Business.'),
    D('Church', 'Business (B)', 'Churches have offices, but the building\'s use is gathering for worship — Assembly.')]),
 # 2 — R, S, F, I examples
 B([G('Residential (R)', 'Rule: Residential occupancies are where people sleep as a home — hotels, apartments, dwellings, care homes.', '2021 IBC Ch. 3 — occupancy classification',
      ['Hotel (R-1)', 'Apartment building (R-2)', 'One-family dwelling (R-3)', 'Residential care facility (R-4)']),
    G('Storage (S)', 'Rule: Storage occupancies hold goods, vehicles, and merchandise not for sale on the floor.', '2021 IBC Ch. 3 — occupancy classification',
      ['Moderate-hazard warehouse (S-1)', 'Low-hazard storage (S-2)', 'Open parking garage (S-2)', 'Self-storage facility (S-1)']),
    G('Factory (F)', 'Rule: Factory occupancies make, process, or assemble products.', '2021 IBC Ch. 3 — occupancy classification',
      ['Furniture factory (F-2)', 'Metal products plant (F-1)', 'Printing plant (F-1)', 'Food processing plant (F-1)']),
    G('Institutional (I)', 'Rule: Institutional occupancies house people who are cared for, detained, or incapable of self-preservation.', '2021 IBC Ch. 3 — occupancy classification',
      ['Hospital (I-2)', 'Nursing home (I-2)', 'Detention center (I-3)', 'Correctional center (I-3)'])],
   [D('Nursing home (I-2)', 'Residential (R)', 'Residents live there, but they receive care and many cannot self-evacuate — Institutional I-2.'),
    D('Moderate-hazard warehouse (S-1)', 'Factory (F)', 'Goods sit in a warehouse like a factory\'s output, but nothing is made there — Storage.'),
    D('Apartment building (R-2)', 'Institutional (I)', 'Many people sleep in both, but apartment residents are on their own — Residential.'),
    D('Printing plant (F-1)', 'Storage (S)', 'Paper is stored at a printing plant, but the use is making a product — Factory.')]),
 # 3 — Means of egress: the three parts
 B([G('Exit access', 'Rule: Exit access is the portion of the way out that leads to an exit — it is not yet protected as an exit.', '2021 IBC Ch. 10 — means of egress',
      ['Corridor serving classrooms', 'Aisle in a theater', 'Ramp from a mezzanine', 'Travel through an intervening room']),
    G('Exit', 'Rule: The exit is the protected portion: enclosed, rated construction separating occupants from the fire floor.', '2021 IBC Ch. 10 — means of egress',
      ['Interior exit stairway', 'Exit passageway', 'Horizontal exit', 'Exterior exit stairway']),
    G('Exit discharge', 'Rule: Exit discharge is the portion between the exit and the public way.', '2021 IBC Ch. 10 — means of egress',
      ['Door from the stair enclosure to outside', 'Path across a yard to the street', 'Safe dispersal area', 'Public sidewalk (the public way)']),
    G('Egress violations to write up', 'Rule: These are conditions an inspector cites — they break the egress rules instead of belonging to them.', '2021 IFC Ch. 10 / IBC Ch. 10 — egress maintenance',
      ['Dead-end corridor over the limit', 'Blocked exit door', 'Exit sign out', 'Corridor used for storage'])],
   [D('Exit passageway', 'Exit access', 'You walk through it like a corridor, but a passageway is rated, protected construction — an Exit.'),
    D('Horizontal exit', 'Exit discharge', 'A horizontal exit leads toward safety, but it is itself an Exit — a rated wall to another fire area.'),
    D('Blocked exit door', 'Exit discharge', 'The door is at the discharge, but a blocked door is not a part of egress — it is a violation of it.'),
    D('Corridor serving classrooms', 'Exit', 'A corridor can feel protected, but until the stair enclosure it is only exit access.')]),
 # 4 — Extinguisher classes by fuel (IFC §906 family)
 B([G('Class A — ordinary combustibles', 'Rule: Class A is the rating for ordinary solid fuels.', '2021 IFC §906 / NFPA 10 — extinguisher classes',
      ['Wood', 'Paper', 'Cloth', 'Rubber products']),
    G('Class B — liquids & gases', 'Rule: Class B is the rating for flammable liquids and gases (other than cooking media).', '2021 IFC §906 / NFPA 10 — extinguisher classes',
      ['Gasoline', 'Petroleum grease', 'Paint', 'Propane']),
    G('Class C — energized electrical', 'Rule: Class C is the rating for fires in energized electrical equipment.', '2021 IFC §906 / NFPA 10 — extinguisher classes',
      ['Energized server rack', 'Live electric motor', 'Energized panelboard', 'Powered equipment still on']),
    G('Class K — cooking media', 'Rule: Class K is the rating for commercial cooking oils and fats.', '2021 IFC §906 / NFPA 10 — extinguisher classes',
      ['Deep-fryer oil', 'Commercial cooking grease', 'Vegetable oil on a range', 'Animal fats in a commercial kitchen'])],
   [D('Commercial cooking grease', 'Class B — liquids & gases', 'Grease is a liquid fuel, but cooking grease in a commercial kitchen is Class K, not B.'),
    D('Energized panelboard', 'Class A — ordinary combustibles', 'A panelboard is solid hardware, but energized equipment is Class C.'),
    D('Propane', 'Class A — ordinary combustibles', 'Propane is stored with ordinary goods, but it is a flammable gas — Class B.'),
    D('Rubber products', 'Class B — liquids & gases', 'Rubber is a petroleum product, but as a solid ordinary combustible it is Class A.')]),
 # 5 — Fire alarm system parts
 B([G('Initiating devices', 'Rule: Initiating devices start the alarm: they sense fire or are pulled by a person.', '2021 IFC §907 / NFPA 72 — initiating devices',
      ['Manual pull station', 'Smoke detector', 'Heat detector', 'Duct detector']),
    G('Notification appliances', 'Rule: Notification appliances tell the occupants: audible and visible signals.', '2021 IFC §907 / NFPA 72 — notification',
      ['Horn', 'Strobe', 'Speaker', 'Chime']),
    G('Panel conditions', 'Rule: A panel reports four states of health: normal, alarm, trouble, and supervisory.', 'NFPA 72 — system conditions',
      ['Normal condition', 'Alarm condition', 'Trouble condition', 'Supervisory condition']),
    G('Panel actions', 'Rule: These are the things an operator does at the panel.', 'NFPA 72 — panel operation',
      ['Acknowledge the event', 'Silence the signals', 'Reset the system', 'Run a system test'])],
   [D('Smoke detector', 'Notification appliances', 'A detector sits on the ceiling like a strobe, but it starts the alarm — it does not announce it.'),
    D('Strobe', 'Initiating devices', 'A strobe responds when the alarm starts, but it notifies occupants — it initiates nothing.'),
    D('Reset the system', 'Panel conditions', 'Resetting returns the panel to a condition, but reset is an operator action, not a condition.'),
    D('Supervisory condition', 'Panel actions', 'Supervisory sounds like something staff do, but it is a state the panel reports.')]),
 # 6 — Sprinkler system types
 B([G('Wet-pipe system', 'Rule: A wet system keeps water in the pipes at all times — the fastest, simplest, most common system.', 'NFPA 13 — system types',
      ['Water in the piping at all times', 'The most common system type', 'Not for spaces that can freeze', 'A head opens and water flows at once']),
    G('Dry-pipe system', 'Rule: A dry system holds pressurized air in the pipes to keep water back where it could freeze.', 'NFPA 13 — system types',
      ['Air or nitrogen in the piping', 'For unheated and freezing spaces', 'A delay while air escapes before water arrives', 'A dry-pipe valve holds the water back']),
    G('Preaction system', 'Rule: A preaction system needs detection to admit water — built for water-sensitive spaces, with closed heads.', 'NFPA 13 — system types',
      ['Detection opens the valve first', 'For water-sensitive areas', 'Closed heads still open one at a time', 'Protects against accidental discharge']),
    G('Deluge system', 'Rule: A deluge system has open heads — when the valve trips, water flows from every head at once.', 'NFPA 13 — system types',
      ['All heads are open', 'Water flows from every head when the valve trips', 'For high-hazard areas', 'Detection system trips the valve'])],
   [D('Air or nitrogen in the piping', 'Wet-pipe system', 'Air-filled piping is the opposite of a wet system — that is the dry-pipe design.'),
    D('All heads are open', 'Preaction system', 'Preaction heads are closed; open heads throughout are the deluge signature.'),
    D('For unheated and freezing spaces', 'Wet-pipe system', 'A wet system is exactly the one that cannot go where pipes freeze — that is dry-pipe territory.'),
    D('Detection opens the valve first', 'Deluge system', 'Deluge also uses detection, but detection-first with closed heads is the preaction design.')]),
 # 7 — Hazardous materials: DOT classes again, inspector angle
 B([G('Class 1 — explosives', 'Rule: Class 1 covers explosives — the inspector verifies separation, magazines, and permits.', 'DOT classes / 2021 IFC Ch. 56',
      ['Dynamite', 'Fireworks', 'Ammunition', 'Blasting caps']),
    G('Class 2 — gases', 'Rule: Class 2 covers gases — flammable, nonflammable, and toxic — in cylinders and tanks.', 'DOT classes / 2021 IFC Ch. 53',
      ['Propane', 'Chlorine', 'Oxygen', 'Acetylene']),
    G('Class 3 — flammable liquids', 'Rule: Class 3 covers flammable liquids — cabinets, rooms, and dispensing rules follow.', 'DOT classes / 2021 IFC Ch. 57',
      ['Gasoline', 'Acetone', 'Diesel fuel', 'Denatured alcohol']),
    G('Class 8 — corrosives', 'Rule: Class 8 covers corrosives — acids and bases that attack skin, eyes, and metal.', 'DOT classes / 2021 IFC Ch. 54',
      ['Sulfuric acid', 'Caustic soda', 'Hydrochloric acid', 'Battery electrolyte'])],
   [D('Chlorine', 'Class 8 — corrosives', 'Chlorine gas is corrosive to lungs and metal, but its DOT class is 2.3 — a toxic gas, Class 2.'),
    D('Oxygen', 'Class 1 — explosives', 'Oxygen feeds explosions, but it does not explode itself — it is a Class 2 gas (oxidizer).'),
    D('Diesel fuel', 'Class 8 — corrosives', 'Diesel is a harsh chemical liquid, but its hazard is burning — Class 3.'),
    D('Ammunition', 'Class 3 — flammable liquids', 'Cartridges contain flammable propellant, but ammunition is classed with explosives — Class 1.')]),
 # 8 — Inspection administration
 B([G('Permits', 'Rule: Permits are the AHJ\'s advance permission for an operation, a system, or an event.', '2021 IFC Ch. 1 — permits',
      ['Operational permit', 'Construction permit', 'Special-event permit', 'Fireworks display permit']),
    G('Inspection types', 'Rule: Inspections are named by what triggers them.', '2021 IFC Ch. 1 / IFSTA — inspection types',
      ['Annual inspection', 'Complaint inspection', 'Acceptance inspection of a new system', 'Re-inspection']),
    G('Documents the inspector issues', 'Rule: These papers leave the inspector\'s hand and create the record of the visit.', '2021 IFC Ch. 1 — notices & records',
      ['Notice of violation', 'Inspection report', 'Certificate of occupancy', 'Stop-work order']),
    G('Inspector conduct', 'Rule: Professional conduct on site: identify yourself, state the purpose, stay impartial, write it down.', 'IFSTA Fire Inspection & Code Enforcement — inspector conduct',
      ['Identify yourself and your agency', 'State the purpose of the visit', 'Remain impartial', 'Document the findings'])],
   [D('Re-inspection', 'Documents the inspector issues', 'A re-inspection produces a report, but the re-inspection itself is a type of visit, not a document.'),
    D('Certificate of occupancy', 'Permits', 'A C of O permits occupancy in a loose sense, but it is a document the inspector issues, not a permit application.'),
    D('Notice of violation', 'Permits', 'A notice sounds like permission paperwork, but it is issued after a violation — a document, not a permit.'),
    D('Annual inspection', 'Inspector conduct', 'Doing annuals well is professional, but "annual" names what triggers the visit — an inspection type.')]),
 # 9 — Common hazards by family
 B([G('Electrical hazards', 'Rule: These hazards live in the electrical system and its clearances.', '2021 IFC §603 / §605 — electrical hazards',
      ['Daisy-chained power strips', 'Extension cord run through a doorway', 'Blocked electrical panel (clearance lost)', 'Missing cover on a junction box']),
    G('Storage hazards', 'Rule: These hazards are the stored material itself breaking the storage rules — kept in an equipment room where storage is prohibited, too close to sprinkler deflectors or ignition sources, or piled high without a permit.', '2021 IFC Ch. 31 / §315 — storage',
      ['Combustible storage kept in a boiler room', 'Storage within 18 inches of sprinkler deflectors', 'Combustibles stored next to ignition sources', 'High-piled storage without a permit']),
    G('Exit hazards', 'Rule: These hazards break the egress components themselves — a door locked or wedged open, a corridor choked with stock, a sign dark — so the way out fails where occupants must use it.', '2021 IFC Ch. 10 — egress hazards',
      ['Exit door locked during occupancy', 'Corridor blocked by stock', 'Exit sign dark', 'Fire door wedged open']),
    G('Cooking hazards', 'Rule: These hazards live at the commercial cooking line and its hood.', '2021 IFC §606 — commercial cooking',
      ['Grease buildup in the hood', 'Hood suppression service overdue (tag out of date)', 'No Class K extinguisher near the line', 'Portable heater beside the fryers'])],
   [D('Blocked electrical panel (clearance lost)', 'Exit hazards', 'A blocked panel blocks access like a blocked exit, but the hazard is electrical — the 36-inch working clearance.'),
    D('Fire door wedged open', 'Electrical hazards', 'A wedged door is a common write-up, but its hazard is the open fire door in the egress path.'),
    D('Combustible storage kept in a boiler room', 'Cooking hazards', 'A boiler room runs hot like a cooking line, but no cooking happens there — the hazard is combustible storage kept in an equipment room where storage is prohibited, a storage rule, not a cooking-line hazard.'),
    D('Grease buildup in the hood', 'Storage hazards', 'Grease accumulates like stored material, but hood grease is a cooking-line hazard.')]),
 # 10 — Fire department access & premises
 B([G('Access road rules', 'Rule: These rules put apparatus where it can work: reach, width, clearance, turnaround.', '2021 IFC §503 — fire apparatus access',
      ['Access within 150 feet of all exterior wall portions', 'Minimum 20-foot road width', '13 feet 6 inches of vertical clearance', 'Turnaround for a long dead-end']),
    G('Hydrants & FDC', 'Rule: These are the water connections the department makes on arrival.', '2021 IFC §507 / §912 — water supply connections',
      ['Hydrant clear space of 3 feet', 'Fire department connection kept visible and accessible', 'Hydrant in service and unobstructed', 'Caps and threads maintained']),
    G('Water supply duties', 'Rule: These keep the supply itself adequate and known.', '2021 IFC §507 — water supply',
      ['Required fire flow for the building', 'Hydrant flow testing', 'Private hydrants maintained by the owner', 'Water supply approved by the fire code official']),
    G('Premises identification', 'Rule: These rules make the building findable and its spaces identifiable from the street.', '2021 IFC §505 — premises identification',
      ['Address numbers visible from the street', 'Numbers at least 4 inches high (new construction)', 'Numbers contrasting with their background', 'Suite and tenant spaces identified'])],
   [D('Access within 150 feet of all exterior wall portions', 'Hydrants & FDC', 'The 150-foot reach sounds like a hydrant rule, but it measures apparatus access to the building.'),
    D('Fire department connection kept visible and accessible', 'Premises identification', 'An FDC must be findable like an address, but it is a water connection, not identification.'),
    D('Address numbers visible from the street', 'Access road rules', 'Numbers help apparatus arrive, but they are identification, not a road rule.'),
    D('Hydrant clear space of 3 feet', 'Access road rules', 'Clear space sounds like road clearance, but the 3-foot rule keeps the hydrant itself workable.')]),
]
STARTERS['fi1'] = B(
  [G('Assembly examples (A)', 'Rule: Assembly occupancies gather people for entertainment, worship, food, or drink.', '2021 IBC Ch. 3',
      ['Movie theater', 'Restaurant dining room', 'Church', 'Banquet hall']),
   G('Business examples (B)', 'Rule: Business occupancies are offices and professional services.', '2021 IBC Ch. 3',
      ['Office building', 'Bank', 'Dental clinic', 'Barber shop'])],
  [D('Bank', 'Assembly examples (A)', 'People gather at a bank, but they come for services — Business, not Assembly.'),
   D('Church', 'Business examples (B)', 'A church runs offices, but its use is gathering for worship — Assembly.'),
   D('Office building', 'Assembly examples (A)', 'Offices host meetings, but gathering workers is not the Assembly use — Business.'),
   D('Restaurant dining room', 'Business examples (B)', 'A restaurant is a business, but diners gather to eat — Assembly A-2.')])

# =====================================================================
# FI-II — ICC Fire Inspector II (Exam 67; senior inspector families)
# =====================================================================
BOARDS['fi2'] = [
 # 1 — Construction types, senior angle
 B([G('Type I — fire resistive', 'Rule: Type I gives the highest fire-resistance ratings — structure protected throughout.', '2021 IBC Ch. 6 / Table 601',
      ['Protected steel frame', 'Concrete structure', 'Highest hourly ratings in Table 601', 'Tallest heights and largest areas allowed']),
    G('Type II — noncombustible', 'Rule: Type II is noncombustible construction with lower (or no) ratings — II-B is unprotected.', '2021 IBC Ch. 6 / Table 601',
      ['Unprotected steel in II-B', 'Metal building systems', 'Noncombustible materials, reduced ratings', 'Smaller heights and areas than Type I']),
    G('Type III — ordinary', 'Rule: Type III: exterior walls noncombustible or limited FRTW; interior structure may be combustible.', '2021 IBC Ch. 6',
      ['Masonry exterior walls', 'Wood interior framing', 'Ordinary construction', 'Fire-retardant-treated wood allowed in exterior walls (limited)']),
    G('Type IV — heavy timber / mass timber', 'Rule: Type IV is mass timber: minimum member sizes, no concealed spaces, inherent char protection.', '2021 IBC Ch. 6',
      ['Mass timber panels', 'Minimum sizes for wood members', 'No concealed spaces', 'Exterior walls masonry or approved mass timber'])],
   [D('Unprotected steel in II-B', 'Type I — fire resistive', 'Steel frames suggest Type I, but unprotected steel is exactly what II-B allows and Type I forbids.'),
    D('Wood interior framing', 'Type IV — heavy timber / mass timber', 'Interior wood sounds like heavy timber, but light wood framing inside masonry walls is ordinary Type III.'),
    D('Masonry exterior walls', 'Type I — fire resistive', 'Masonry walls read as heavy construction, but masonry outside + wood inside is Type III, not fire resistive.'),
    D('Minimum sizes for wood members', 'Type III — ordinary', 'Type III uses wood too, but minimum member sizes are the heavy-timber rule — Type IV.')]),
 # 2 — Mixed, accessory, incidental, H
 B([G('Incidental uses', 'Rule: Incidental uses (IBC Table 509) are part of the main occupancy — separated or sprinklered, never a separate occupancy.', '2021 IBC §509 — incidental uses',
      ['Boiler / furnace room', 'Laundry room over 100 sq ft', 'Waste collection room', 'Paint shop that is not an H occupancy']),
    G('Accessory occupancies', 'Rule: An accessory occupancy is a smaller use (≤10% of the story) that rides with the main occupancy.', '2021 IBC §508.2 — accessory occupancies',
      ['Small assembly room inside a school', 'Office inside a warehouse', 'Café seating inside a large store (within the limit)', 'Accessory use capped at 10% of the story area']),
    G('Mixed-occupancy rules', 'Rule: Mixed occupancies are two or more distinct occupancies in one building — separated by rated barriers, or nonseparated under the most restrictive rules.', '2021 IBC §508 — mixed occupancies',
      ['Fire barriers separate the occupancies (separated approach)', 'Most restrictive provisions govern (nonseparated approach)', 'Two or more distinct occupancy groups in one building', 'Occupancy separations from Table 508.4']),
    G('H occupancies', 'Rule: H occupancies hold hazardous materials or processes above the control-area limits.', '2021 IBC §307 — high-hazard occupancies',
      ['Explosives storage (H-1)', 'Flammable-liquids dispensing at scale (H-2/H-3)', 'Paint manufacturing (H-2)', 'Semiconductor fabrication (H-5)'])],
   [D('Paint shop that is not an H occupancy', 'H occupancies', 'A paint shop sounds hazardous, but within Table 509 limits it is an incidental use, not H.'),
    D('Office inside a warehouse', 'Incidental uses', 'An office inside another occupancy can look incidental, but offices are the classic accessory occupancy.'),
    D('Boiler / furnace room', 'H occupancies', 'Fuel and heat suggest high hazard, but a boiler room is the textbook incidental use.'),
    D('Fire barriers separate the occupancies (separated approach)', 'Accessory occupancies', 'Barriers appear in accessory designs too, but rated separation is the mixed-occupancy approach.')]),
 # 3 — Control areas & MAQ
 B([G('Control areas', 'Rule: A control area is a bounded part of a building where hazardous-material quantities are capped per area.', '2021 IFC §5001 / IBC §414 — control areas',
      ['Quantities capped per control area', 'More control areas allowed at grade than above', 'Separated by fire barriers', 'The count shrinks on upper floors']),
    G('MAQ concepts', 'Rule: The MAQ is the maximum allowable quantity per control area — set by table, by material and condition.', '2021 IFC Ch. 50 — maximum allowable quantities',
      ['Maximum allowable quantity per control area', 'Table values differ for storage vs. use', 'Values differ by material class and form', 'Open use vs. closed use amounts differ']),
    G('Quantity increases', 'Rule: The code lets MAQs rise when extra protection is provided — sprinklers and approved cabinets are the classic increases.', '2021 IFC §5003 / Ch. 57 — MAQ increases',
      ['Increase for sprinkler protection', 'Increase for approved storage cabinets', 'Doubling for sprinklered storage in some classes', 'Cabinets do not raise every material class']),
    G('H-occupancy triggers', 'Rule: Cross the MAQ (or hit a listed hazard) and the space becomes an H occupancy.', '2021 IBC §307 / IFC §5001 — H triggers',
      ['Quantities above the MAQ', 'Detonation hazard (H-1)', 'Deflagration hazard (H-2)', 'Health hazard materials at scale (H-4)'])],
   [D('Quantities above the MAQ', 'MAQ concepts', 'The MAQ is a number in a table; exceeding it is not a concept — it is the trigger that makes the space H.'),
    D('Increase for approved storage cabinets', 'Control areas', 'Cabinets sit inside control areas, but the increase is a quantity rule, not the area itself.'),
    D('Separated by fire barriers', 'Quantity increases', 'Barriers separate control areas; they do not raise any quantity.'),
    D('Detonation hazard (H-1)', 'MAQ concepts', 'Detonation is measured against MAQs, but H-1 is a hazard class that triggers H occupancy.')]),
 # 4 — Hazard classifications & sprinkler scopes
 B([G('Light hazard occupancies', 'Rule: Light hazard: low quantity and combustibility of contents — offices, churches, schools (NFPA 13 classification).', 'NFPA 13 — occupancy hazard classification',
      ['Offices', 'Churches', 'Schools (classrooms)', 'Hotel guest rooms']),
    G('Ordinary hazard occupancies', 'Rule: Ordinary hazard: moderate contents — the garages, shops, and kitchens of everyday buildings.', 'NFPA 13 — occupancy hazard classification',
      ['Parking garages', 'Machine shops', 'Commercial kitchens', 'Laundries']),
    G('Extra hazard occupancies', 'Rule: Extra hazard: high quantities or fast-developing fires — flammable liquids, dust, and heavy processing.', 'NFPA 13 — occupancy hazard classification',
      ['Flammable-liquids handling areas', 'Die casting', 'Plastics processing', 'Sawmills']),
    G('Residential sprinkler scopes', 'Rule: NFPA 13R covers low-rise residential occupancies; NFPA 13D covers one- and two-family dwellings.', 'NFPA 13R / 13D — scope',
      ['13R: residential occupancies up to 4 stories', '13D: one- and two-family dwellings', '13R focuses on living areas and egress paths', '13D is a life-safety system for homes'])],
   [D('Parking garages', 'Light hazard occupancies', 'An open garage looks low-hazard, but vehicle fuel and tires put garages in Ordinary hazard.'),
    D('Churches', 'Ordinary hazard occupancies', 'A church holds many people like a shop does, but its contents are light hazard.'),
    D('Die casting', 'Ordinary hazard occupancies', 'Die casting is a shop process, but molten metal and hydraulics make it Extra hazard.'),
    D('13R: residential occupancies up to 4 stories', 'Light hazard occupancies', 'Hotels can be light hazard, but "13R" names a standard\'s scope, not a hazard class.')]),
 # 5 — Plan review
 B([G('Life-safety sheet shows', 'Rule: The life-safety plan states the egress story in numbers: loads, exits, widths, distances, ratings.', '2021 IBC Ch. 10 / plan review practice',
      ['Occupant load for each room', 'Exit locations and widths', 'Travel distances', 'Fire ratings of egress walls']),
    G('Sprinkler plan shows', 'Rule: The sprinkler submittal proves water: calculations, supply data, and the design basis.', 'NFPA 13 — plans & calculations',
      ['Hydraulic calculations', 'Water-supply flow test data', 'Design area and density', 'Pipe sizes and node diagram']),
    G('Alarm plan shows', 'Rule: The alarm submittal shows devices, audibility/visibility, power, and the sequence.', 'NFPA 72 — plans',
      ['Device layout on the floor plan', 'Strobe candela ratings', 'Battery (secondary power) calculations', 'Sequence of operations']),
    G('Review outcomes', 'Rule: These are the dispositions a reviewer stamps on a submittal.', 'Plan review practice / IBC Ch. 1',
      ['Approved as submitted', 'Corrections list issued', 'Deferred submittal noted', 'Phased approval granted'])],
   [D('Battery (secondary power) calculations', 'Sprinkler plan shows', 'Both trades submit calculations, but battery calculations belong to the alarm plan.'),
    D('Occupant load for each room', 'Alarm plan shows', 'Device counts follow occupant load, but the load itself is stated on the life-safety sheet.'),
    D('Corrections list issued', 'Life-safety sheet shows', 'A corrections list comments on the life-safety sheet, but the list is a review outcome, not plan content.'),
    D('Hydraulic calculations', 'Alarm plan shows', 'Hydraulics are calculations like battery calcs, but water math belongs to the sprinkler plan.')]),
 # 6 — Egress arrangement rules
 B([G('Exit number rules', 'Rule: Exits are counted by occupant load: two baseline, three over 500, four over 1,000.', '2021 IBC §1006 — number of exits',
      ['Two exits as the baseline', 'Three exits over 500 occupants', 'Four exits over 1,000 occupants', 'Single exit only in narrow, listed cases']),
    G('Exit separation rules', 'Rule: Exits must be remote: separated by half the diagonal (a third when sprinklered).', '2021 IBC §1007 — exit separation',
      ['Half the diagonal (unsprinklered)', 'One-third the diagonal (sprinklered)', 'Measured as a straight line between exits', 'Interlocking (scissor) stairs count as one exit']),
    G('Travel distance rules', 'Rule: Travel distance is measured along the natural path to an exit; sprinklers buy distance, and dead-ends and common paths have their own limits.', '2021 IBC §1017 — travel distance',
      ['Measured along the natural, unobstructed path', 'Limits rise in sprinklered buildings', 'Dead-end corridors have a separate limit', 'Common path is part of total travel']),
    G('Door rules', 'Rule: Egress doors must open for the people using them: swing, hardware, and no trapping locks.', '2021 IBC §1010 — doors',
      ['Panic hardware where required (A/E loads)', 'Swing in the direction of egress at higher loads', 'No lock may prevent egress', 'Balanced/electrified hardware must fail safe on alarm where required'])],
   [D('Four exits over 1,000 occupants', 'Exit separation rules', 'A thousand occupants spreads exits apart, but the number itself is a counting rule.'),
    D('Panic hardware where required (A/E loads)', 'Exit number rules', 'Panic hardware is about occupant load like the exit count, but it is a door rule.'),
    D('Common path is part of total travel', 'Exit separation rules', 'Common path concerns how paths divide, but it is measured as travel distance.'),
    D('Swing in the direction of egress at higher loads', 'Travel distance rules', 'Door swing is checked along the travel path, but swing is a door rule, not a distance.')]),
 # 7 — Impairment & ITM
 B([G('Impairment actions', 'Rule: When a system is out of service, the impairment program runs: notify, tag, coordinate, watch.', '2021 IFC §901.7 / NFPA 25 — impairments',
      ['Notify the AHJ and the insurer/carrier per policy', 'Tag the system as impaired', 'Assign an impairment coordinator', 'Provide a fire watch where required']),
    G('Recurring ITM checks', 'Rule: These checks repeat on a schedule for the life of the system.', 'NFPA 25 / NFPA 72 / NFPA 10 — ITM schedules',
      ['Annual sprinkler system inspection', 'Monthly extinguisher visual checks by the owner', 'Annual fire alarm testing', 'Exit-sign and emergency-light checks']),
    G('Acceptance testing', 'Rule: Acceptance tests happen once, at installation, before a new system is approved for service.', 'NFPA 13 / NFPA 72 — acceptance',
      ['Hydrostatic test of new sprinkler piping', 'Alarm acceptance test witnessed', 'Underground main flushed before connection', 'Contractor\'s material and test certificates filed']),
    G('Deficiency language', 'Rule: NFPA 25 grades findings: a deficiency is not yet an impairment until the system cannot perform.', 'NFPA 25 — deficiency categories',
      ['Impairment: the system cannot perform', 'Critical deficiency', 'Noncritical deficiency', 'A deficiency is not automatically an impairment'])],
   [D('Provide a fire watch where required', 'Recurring ITM checks', 'A fire watch recurs while it runs, but it is an impairment action, not a scheduled check.'),
    D('Hydrostatic test of new sprinkler piping', 'Recurring ITM checks', 'Piping is pressure-tested in ITM too, but the hydrostatic acceptance test is a one-time installation event.'),
    D('Monthly extinguisher visual checks by the owner', 'Acceptance testing', 'A monthly check is a test of condition, but it repeats for the system\'s life — recurring ITM.'),
    D('Tag the system as impaired', 'Deficiency language', 'The tag uses impairment language, but tagging is an action the coordinator takes.')]),
 # 8 — Regulated materials operations
 B([G('Flammable-liquids storage rules', 'Rule: Storage rules keep liquids in approved containers, cabinets, and rooms.', '2021 IFC Ch. 57 — storage',
      ['Approved safety cabinets', 'Self-closing cabinet doors', 'Cabinet capacity limits', 'Containers kept closed when not in use']),
    G('Dispensing rules', 'Rule: Dispensing rules govern the transfer itself: pumps, bonding, spill control, ventilation.', '2021 IFC Ch. 57 — dispensing',
      ['Bonding and grounding during transfer', 'Approved pumps for dispensing', 'Spill control at the transfer point', 'Ventilation where vapors can gather']),
    G('Compressed-gas rules', 'Rule: Cylinder rules: secure them, cap them, and separate oxygen from fuel gases.', '2021 IFC Ch. 53 — compressed gases',
      ['Cylinders secured upright', 'Valve caps on when not in use', 'Oxygen separated from fuel gas (distance or barrier)', 'Cylinder storage kept away from exits']),
    G('LPG rules', 'Rule: LPG rules govern tanks and exchange storage: separation, protection, ventilation.', '2021 IFC Ch. 61 — liquefied petroleum gases',
      ['Tank separation distances from buildings', 'Vehicle-impact protection for tanks', 'Ventilated exchange cabinets', 'No dispensing inside buildings (listed exceptions aside)'])],
   [D('Bonding and grounding during transfer', 'Flammable-liquids storage rules', 'Bonding happens beside the storage, but it governs the transfer — dispensing.'),
    D('Oxygen separated from fuel gas (distance or barrier)', 'LPG rules', 'Propane is a fuel gas, but the oxygen-separation rule is a compressed-gas cylinder rule.'),
    D('Cabinet capacity limits', 'Dispensing rules', 'Cabinets are used at dispensing benches, but capacity limits are storage rules.'),
    D('Valve caps on when not in use', 'LPG rules', 'LPG comes in cylinders too, but valve caps are the compressed-gas rule for cylinders generally.')]),
 # 9 — Alarm signaling, senior
 B([G('Signal types', 'Rule: The supervising station sorts signals: alarm, supervisory, trouble — each demands a different response.', 'NFPA 72 — signals',
      ['Alarm signal', 'Supervisory signal', 'Trouble signal', 'Pre-alarm (alert) signal']),
    G('Transmission & monitoring', 'Rule: These carry the signal off site and put a person on it.', 'NFPA 72 — supervising stations',
      ['Central-station monitoring', 'Digital communicator', 'Two transmission paths where required', 'Runner service on alarm']),
    G('Detection by location', 'Rule: Detection is placed by the hazard and the air movement of the space.', 'NFPA 72 — detection placement',
      ['Manual stations at exits', 'Duct detectors to shut down air handlers', 'Beam detectors across an atrium', 'Area smoke detection in sleeping rooms where required']),
    G('Evacuation signaling', 'Rule: These tell occupants how to move: patterns, voice, and staged evacuation.', 'NFPA 72 — evacuation signaling',
      ['Temporal-3 pattern', 'Voice evacuation in high-rises', 'Positive alarm sequence', 'Relocation instead of total evacuation (health care)'])],
   [D('Duct detectors to shut down air handlers', 'Signal types', 'A duct detector sends a supervisory-type signal, but the item is a detector placed by location.'),
    D('Temporal-3 pattern', 'Transmission & monitoring', 'The pattern travels the circuits, but temporal-3 is the evacuation signal itself.'),
    D('Supervisory signal', 'Evacuation signaling', 'Supervisory signals are announced at the panel, but they never evacuate anyone — a signal type.'),
    D('Central-station monitoring', 'Detection by location', 'Monitoring centers receive detector signals, but monitoring is transmission, not detection placement.')]),
 # 10 — Senior administration
 B([G('Enforcement tools', 'Rule: These are the AHJ\'s coercive instruments, escalating from notice to shutdown.', '2021 IFC Ch. 1 — enforcement',
      ['Notice of violation', 'Stop-work order', 'Order to vacate an unsafe building', 'Citation with a fine schedule']),
    G('Appeals & alternatives', 'Rule: These are the owner\'s lawful paths around a literal reading: appeal, modification, alternative methods, performance design.', '2021 IBC §104 / Ch. 1 — appeals & alternatives',
      ['Board of appeals', 'Modification request', 'Alternative materials and methods', 'Performance-based design']),
    G('Records', 'Rule: These are the files an office keeps so the next inspector can see the building\'s history.', '2021 IFC Ch. 1 — records',
      ['Inspection history file', 'Permit records', 'Approved plan archive', 'Complaint log']),
    G('Design-professional work', 'Rule: These belong to the registered design professional and the special-inspection program, not the inspector\'s notebook.', '2021 IBC Ch. 17 — special inspections',
      ['Plans stamped by a registered design professional', 'Special inspections by approved agencies', 'Statement of special inspections', 'Third-party plan review'])],
   [D('Alternative materials and methods', 'Enforcement tools', 'An alternative is decided by the AHJ like enforcement is, but it is an owner\'s appeal-path, not a tool against them.'),
    D('Special inspections by approved agencies', 'Records', 'Special inspections generate records, but the inspections themselves are design-program work.'),
    D('Stop-work order', 'Appeals & alternatives', 'Owners appeal stop-work orders, but the order itself is an enforcement tool.'),
    D('Approved plan archive', 'Enforcement tools', 'Plans are enforced from, but the archive is a record the office keeps.')]),
]
STARTERS['fi2'] = B(
  [G('Type I — fire resistive', 'Rule: Type I structure is noncombustible and protected — the highest ratings in the code.', '2021 IBC Ch. 6',
      ['Protected steel frame', 'Concrete structure', 'Rated assemblies throughout', 'Tallest buildings allowed']),
   G('Type V — wood frame', 'Rule: Type V structure is wood frame — combustible construction throughout.', '2021 IBC Ch. 6',
      ['Wood stud walls', 'Wood trusses', 'Wood siding on a frame house', 'Light-frame construction'])],
  [D('Protected steel frame', 'Type V — wood frame', 'Steel is the opposite of wood frame — and protection is what makes it Type I.'),
   D('Wood stud walls', 'Type I — fire resistive', 'Stud walls are structure, but combustible framing can never be fire resistive.'),
   D('Rated assemblies throughout', 'Type V — wood frame', 'Wood buildings have some rated assemblies, but "throughout" is the Type I signature.'),
   D('Light-frame construction', 'Type I — fire resistive', 'Light frame is still construction, but it is the lightest form of Type V.')])

# =====================================================================
# FF-II — Firefighter II (NFPA 1010 Ch. 7 / company-officer families)
# =====================================================================
BOARDS['ff2'] = [
 # 1 — Incident management at the company level
 B([G('Incident priorities', 'Rule: The priorities, in order: life safety, incident stabilization, property conservation.', 'NFPA 1010 Ch. 7 / ICS — incident priorities',
      ['Life safety first', 'Incident stabilization second', 'Property conservation third', 'Responder safety inside every priority']),
    G('Size-up elements', 'Rule: Size-up reads the incident before acting: construction, fire, life hazard, resources.', 'NFPA 1010 Ch. 7 — size-up',
      ['Building construction and layout', 'Fire location and extent', 'Occupancy and life hazard', 'Resources on scene and responding']),
    G('Command functions', 'Rule: These are the functions of command once the officer takes or receives it.', 'NFPA 1010 Ch. 7 / ICS — command functions',
      ['Establish and announce command', 'Develop the incident action plan', 'Assign divisions and groups', 'Evaluate progress and revise the plan']),
    G('Accountability', 'Rule: Accountability always knows who is where: PARs, passports, entry control, and a crew for rescue.', 'NFPA 1010 Ch. 7 / NFPA 1561 — accountability',
      ['PAR (personnel accountability report)', 'Passport / crew tracking system', 'Entry control at the door', 'Rapid intervention crew designated'])],
   [D('Rapid intervention crew designated', 'Command functions', 'Designating the RIC is a command decision, but the RIC exists for accountability and rescue of crews.'),
    D('Develop the incident action plan', 'Size-up elements', 'The plan grows out of size-up, but writing it is a command function.'),
    D('Life safety first', 'Size-up elements', 'Life hazard is sized up, but life safety itself is the first priority, not an element.'),
    D('PAR (personnel accountability report)', 'Size-up elements', 'A PAR reports crew status like size-up reports conditions, but PAR is the accountability system.')]),
 # 2 — Foam operations
 B([G('Class A foam', 'Rule: Class A foam is for ordinary combustibles: a wetting agent that soaks in and clings.', 'NFPA 1010 Ch. 7 / IFSTA — foam',
      ['For ordinary combustibles', 'Low-expansion wetting agent', 'Soaks into Class A fuels', 'Used on structure and wildland fuels']),
    G('Class B foam', 'Rule: Class B foam blankets flammable liquids: a film or foam layer that suppresses vapor.', 'NFPA 1010 Ch. 7 / IFSTA — foam',
      ['For flammable-liquid fires', 'Film-forming blanket (AFFF family)', 'Suppresses vapor from the fuel surface', 'Water-soluble fuels need alcohol-resistant foam']),
    G('Proportioning methods', 'Rule: Proportioning is how foam concentrate gets mixed into the water stream.', 'NFPA 1010 Ch. 7 — foam proportioning',
      ['In-line eductor', 'Around-the-pump proportioner', 'Direct (injection) proportioning', 'Batch mixing in the tank']),
    G('Application methods', 'Rule: Application is how finished foam is put on the fuel — gently, so the blanket survives.', 'NFPA 1010 Ch. 7 — foam application',
      ['Rain-down method', 'Bank-down (deflect off an object)', 'Roll-on method', 'Subsurface injection for tank fires'])],
   [D('In-line eductor', 'Application methods', 'An eductor sits in the line like application hardware, but it proportions concentrate — it applies nothing.'),
    D('Film-forming blanket (AFFF family)', 'Class A foam', 'A blanket covers fuel like Class A foam clings, but film-forming is the Class B mechanism.'),
    D('Bank-down (deflect off an object)', 'Proportioning methods', 'Banking foam off a wall happens at the end of the line like proportioning gear, but it is an application method.'),
    D('Water-soluble fuels need alcohol-resistant foam', 'Class A foam', 'Alcohol-resistant is about foam surviving fuel — a Class B fuel caveat, not a Class A use.')]),
 # 3 — Vehicle extrication
 B([G('Stabilization', 'Rule: Stabilization stops the vehicle from moving before anyone reaches in or lifts.', 'NFPA 1010 Ch. 7 — vehicle extrication',
      ['Cribbing', 'Rescue struts', 'Step chocks', 'Controlled tire deflation']),
    G('Vehicle hazards', 'Rule: These are the stored-energy and fuel hazards that injure rescuers who skip the survey.', 'NFPA 1010 Ch. 7 — extrication hazards',
      ['Undeployed airbags', 'Hybrid / EV high-voltage cables', 'Seat-belt pretensioners', 'Fuel leaking from a ruptured tank']),
    G('Rescue tools by action', 'Rule: Each tool is keyed by what it does to the metal and glass.', 'NFPA 1010 Ch. 7 — rescue tools',
      ['Hydraulic spreaders — pry and separate', 'Hydraulic cutters — sever posts and pedals', 'Rams — push metal away (dash roll)', 'Glass punch / saw — manage the glass']),
    G('Extrication sequence & roles', 'Rule: These steps and protections run the rescue around the patient.', 'NFPA 1010 Ch. 7 — extrication sequence',
      ['Inner and outer circle survey', 'Hard and soft patient protection', 'Glass managed before cutting starts', 'Coordinating each move with EMS'])],
   [D('Cribbing', 'Rescue tools by action', 'Cribbing is rescue hardware, but its job is stabilization, not acting on the metal.'),
    D('Undeployed airbags', 'Stabilization', 'An airbag can move a rescuer like a shifting car can, but it is a stored-energy hazard.'),
    D('Hydraulic spreaders — pry and separate', 'Vehicle hazards', 'Spreaders are dangerous in untrained hands, but they are tools keyed by their action.'),
    D('Hard and soft patient protection', 'Rescue tools by action', 'Protection uses boards and blankets like tools, but it is a step in the sequence around the patient.')]),
 # 4 — Pre-incident planning
 B([G('Survey data', 'Rule: The survey records what the building is and what is in it.', 'NFPA 1010 Ch. 7 — pre-incident surveys',
      ['Construction type', 'Occupancy and hours of operation', 'Hazards present in the building', 'Life hazard (occupants, including at night)']),
    G('Access & utility information', 'Rule: The plan tells crews where the building\'s connections and shutoffs are.', 'NFPA 1010 Ch. 7 — pre-incident surveys',
      ['Fire department connection location', 'Sprinkler and standpipe riser locations', 'Utility shutoffs', 'Key box (Knox) location']),
    G('Drawing elements', 'Rule: These are drawn on the plan sketch so a crew can read the building at 3 AM.', 'NFPA 1010 Ch. 7 — preplan drawings',
      ['Floor-plan sketch', 'North arrow / orientation', 'Hydrants plotted on the drawing', 'Exposure buildings plotted']),
    G('Follow-through', 'Rule: A preplan lives only if it is updated, shared, trained on, and filed where crews reach it.', 'NFPA 1010 Ch. 7 — pre-incident planning',
      ['Updating the plan after building changes', 'Sharing the plan with mutual-aid companies', 'Using the plan in company training', 'Filing the plan by address'])],
   [D('Key box (Knox) location', 'Drawing elements', 'The key box appears on drawings, but knowing where it is is access information.'),
    D('Hydrants plotted on the drawing', 'Access & utility information', 'Hydrants serve water supply like a utility, but "plotted" makes this a drawing element.'),
    D('Construction type', 'Drawing elements', 'Construction shows in the sketch, but as recorded data it is survey information.'),
    D('Sharing the plan with mutual-aid companies', 'Survey data', 'Sharing spreads survey data, but sharing is what you do with a finished plan — follow-through.')]),
 # 5 — Cause & origin awareness (company level)
 B([G('Fire pattern indicators', 'Rule: Burn patterns are evidence the company reads — and protects — without interpreting them into a cause.', 'NFPA 1010 Ch. 7 / NFPA 921 awareness — fire patterns',
      ['V-patterns on walls', 'Lowest point of burning', 'Protected areas on surfaces', 'Depth of calcination in concrete']),
    G('Protecting the origin', 'Rule: The company\'s job at the origin is preservation: limit overhaul, control the area, note what moved.', 'NFPA 1010 Ch. 7 — origin protection',
      ['Limiting overhaul at the suspected origin', 'Flagging and securing the area', 'Minimizing walking through the area', 'Noting anything that was moved']),
    G('Witness work', 'Rule: The company gathers witness basics: separate, ask open questions, write it down verbatim.', 'NFPA 1010 Ch. 7 — witness information',
      ['Separating witnesses', 'Asking open-ended questions', 'Recording statements in the witness\'s words', 'Identifying the reporting party']),
    G('The investigator\'s job — not the company\'s', 'Rule: These determinations belong to the assigned investigator, never to the suppression company.', 'NFPA 1010 Ch. 7 / NFPA 1033 — investigator duties',
      ['Determining the official cause', 'Collecting evidence for prosecution', 'Interviewing suspects', 'Submitting samples to the lab'])],
   [D('V-patterns on walls', 'Protecting the origin', 'Crews protect the patterns they see, but a V-pattern itself is an indicator.'),
    D('Recording statements in the witness\'s words', 'The investigator\'s job — not the company\'s', 'Verbatim statements feed the investigation, but taking them is company witness work.'),
    D('Flagging and securing the area', 'Fire pattern indicators', 'Flagging marks an indicator\'s location, but the act is protection of the origin.'),
    D('Determining the official cause', 'Witness work', 'Witnesses help determine cause, but the determination itself is the investigator\'s alone.')]),
 # 6 — Hose testing & records
 B([G('Service test facts', 'Rule: The service test proves hose annually at pressure, under NFPA 1962 discipline.', 'NFPA 1962 — hose service testing',
      ['Annual service testing', 'Test pressure per hose type and age', 'Hose that fails is removed from service', 'The test layout is secured before pressurizing']),
    G('Hose records', 'Rule: Every length carries a number and a paper trail.', 'NFPA 1962 — hose records',
      ['Inventory number on each length', 'Test dates logged', 'Failure records kept', 'Length and diameter in the inventory']),
    G('Inspection gates', 'Rule: These checks pass or fail a length before it ever sees the test table.', 'NFPA 1962 — hose inspection',
      ['Couplings checked for damage and threads', 'Jacket checked for cuts and mildew', 'Gaskets present and seated', 'Liner and cover condition noted']),
    G('Test-day safety', 'Rule: A charged test line stores energy: these rules keep people out of its way.', 'NFPA 1962 — test safety',
      ['Never straddle a charged line', 'Pressurize gradually', 'Secure every coupling', 'Bleed air before full pressure'])],
   [D('Test pressure per hose type and age', 'Hose records', 'Pressures get recorded, but the pressure itself is a service-test fact.'),
    D('Gaskets present and seated', 'Service test facts', 'A missing gasket fails the test, but checking it is an inspection gate.'),
    D('Pressurize gradually', 'Hose records', 'Gradual pressurization gets logged, but doing it is a test-day safety rule.'),
    D('Failure records kept', 'Test-day safety', 'Failures are safety information, but keeping the record is records work.')]),
 # 7 — Water supply & hydraulics
 B([G('Hydraulics rules of thumb', 'Rule: The working rules: nozzle pressures, elevation loss, and friction loss behavior.', 'NFPA 1010 Ch. 7 / IFSTA — hydraulics rules of thumb',
      ['Smooth-bore handline: about 50 psi at the nozzle', 'Fog handline: about 100 psi at the nozzle (typical)', 'Elevation: about 5 psi per 10 feet of height', 'Friction loss climbs fast as flow increases']),
    G('Supply testing', 'Rule: Flow testing a hydrant measures what the main can actually give.', 'NFPA 291 — hydrant flow testing',
      ['Static pressure reading', 'Residual pressure while flowing', 'Pitot reading at the flowing hydrant', 'Computed available flow']),
    G('Pump behavior', 'Rule: These are the pump panel\'s behaviors and warnings under demand.', 'NFPA 1010 Ch. 7 — pump operations awareness',
      ['Cavitation when demand outruns supply', 'Intake pressure drops as you flow more', 'Relay pumping for long distances', 'Drafting from a static source']),
    G('Friction-loss factors', 'Rule: Friction loss is set by the hose and the flow: diameter, length, GPM, appliances.', 'NFPA 1010 Ch. 7 — friction loss',
      ['Hose diameter', 'Hose length', 'Flow rate in GPM', 'Appliances added to the line'])],
   [D('Pitot reading at the flowing hydrant', 'Hydraulics rules of thumb', 'A pitot number feels like a rule of thumb, but taking the reading is supply testing.'),
    D('Cavitation when demand outruns supply', 'Friction-loss factors', 'Cavitation involves loss in the line, but it is pump behavior, not a friction factor.'),
    D('Hose diameter', 'Hydraulics rules of thumb', 'Diameter drives the rules, but as an item it is a friction-loss factor.'),
    D('Drafting from a static source', 'Supply testing', 'Drafting tests a water source, but at the pump it is pump behavior.')]),
 # 8 — Flammable liquids & gases fire control
 B([G('Liquid-fire tactics', 'Rule: For pooled liquid fires: blanket it with foam, protect exposures, and control the fuel.', 'NFPA 1010 Ch. 7 — flammable liquids control',
      ['Foam blanket over the pool', 'Protecting exposures first', 'Shutting off the fuel flow', 'Letting a controlled burn continue when safer']),
    G('Gas-fire tactics', 'Rule: For leaking gas: stop the flow first — a gas flame put out without shutoff rebuilds an explosive cloud.', 'NFPA 1010 Ch. 7 — fuel gases control',
      ['Stop the leak before anything else', 'Do not extinguish the flame before shutoff', 'Cooling exposed cylinders', 'Approaching from upwind']),
    G('BLEVE warning signs', 'Rule: These signs say a pressure vessel is failing toward a BLEVE.', 'NFPA 1010 Ch. 7 / ERG — BLEVE signs',
      ['Relief valve sound rising in pitch', 'Tank shell discoloration', 'Flame impinging on the vapor space', 'Venting increasing, not settling']),
    G('Defensive decisions', 'Rule: These are the calls that pull crews back to a defensive posture.', 'NFPA 1010 Ch. 7 — defensive operations',
      ['Withdrawing to defensive positions', 'Evacuating the hazard area', 'Switching to unmanned streams', 'Protecting exposures only'])],
   [D('Do not extinguish the flame before shutoff', 'Liquid-fire tactics', 'It sounds like a liquid-fire caution, but the unburned-gas cloud is the gas-fire rule.'),
    D('Foam blanket over the pool', 'Gas-fire tactics', 'Foam is used around gas incidents, but blanketing a pool is the liquid tactic.'),
    D('Relief valve sound rising in pitch', 'Defensive decisions', 'A rising pitch triggers the defensive call, but the sound itself is a BLEVE warning sign.'),
    D('Cooling exposed cylinders', 'BLEVE warning signs', 'Cooling answers BLEVE risk, but cooling is a gas-fire tactic, not a sign.')]),
 # 9 — Company inspections & public education
 B([G('Company inspection targets', 'Rule: Companies know their first-due by walking it: these occupancies get company-level visits.', 'NFPA 1010 Ch. 7 — company inspections',
      ['Restaurants in the first-due', 'Small mercantile occupancies', 'Schools (familiarization)', 'Day-care occupancies']),
    G('Public-education topics', 'Rule: These are the messages companies teach the public.', 'NFPA 1010 Ch. 7 — public education',
      ['Smoke alarm installation and testing', 'Home escape planning (EDITH)', 'Stop, drop, and roll', 'Kitchen fire safety']),
    G('Drill support', 'Rule: Companies support school drills by observing, timing, and reporting what blocked the way out.', 'NFPA 1010 Ch. 7 — fire drills',
      ['Observing school fire drills', 'Noting evacuation times', 'Reporting blocked exits found in drills', 'Documenting each drill']),
    G('Referrals to prevention', 'Rule: What exceeds company scope goes to the prevention bureau — in writing.', 'NFPA 1010 Ch. 7 — referrals',
      ['Hazards beyond company scope referred to prevention', 'Violations documented for follow-up', 'Repeat violations escalated', 'Occupancy changes reported'])],
   [D('Home escape planning (EDITH)', 'Drill support', 'EDITH is about drills at home, but teaching it is public education.'),
    D('Reporting blocked exits found in drills', 'Public-education topics', 'A blocked exit is a teaching moment, but reporting it is drill support work.'),
    D('Hazards beyond company scope referred to prevention', 'Company inspection targets', 'Companies find hazards on their target visits, but the referral itself is the follow-through act.'),
    D('Smoke alarm installation and testing', 'Drill support', 'Alarm tests sound like drills, but installing and teaching alarms is public education.')]),
 # 10 — Communications, reports, benchmarks
 B([G('Incident report elements', 'Rule: The report fixes the run on paper: times, conditions, actions, people.', 'NFPA 1010 Ch. 7 — incident reports',
      ['Dispatch and arrival times', 'Conditions found on arrival', 'Actions taken', 'Personnel assigned']),
    G('Radio discipline', 'Rule: Plain speech and closed loops keep the net usable under stress.', 'NFPA 1010 Ch. 7 — communications',
      ['Clear text — no 10-codes', 'Repeat-back of orders', 'CAN reports', 'Mayday declared by the parameters']),
    G('Post-incident documentation', 'Rule: These records follow the run home and protect the crew later.', 'NFPA 1010 Ch. 7 — documentation',
      ['Incident (NFIRS-style) report filed', 'Exposure records', 'Injury reports', 'Equipment failure notes']),
    G('Benchmarks', 'Rule: Benchmarks are the announced milestones that mark the incident turning.', 'NFPA 1010 Ch. 7 / ICS — benchmarks',
      ['Primary search complete', 'Fire under control', 'Loss stopped', 'PAR called after benchmarks'])],
   [D('CAN reports', 'Incident report elements', 'A CAN report reads like a report element, but it is radio discipline — conditions, actions, needs, on the air.'),
    D('Loss stopped', 'Radio discipline', 'Benchmarks are announced on the radio, but "loss stopped" is the milestone itself.'),
    D('Incident (NFIRS-style) report filed', 'Radio discipline', 'Reports go out after runs, but filing is documentation, not radio work.'),
    D('Repeat-back of orders', 'Post-incident documentation', 'Repeating back documents understanding, but it happens live on the net — radio discipline.')]),
]
STARTERS['ff2'] = B(
  [G('Engine company jobs', 'Rule: The engine company\'s work is water: get it, move it, put it on the fire.', 'NFPA 1010 / IFSTA — company functions',
      ['Advancing the attack line', 'Establishing the water supply', 'Operating the pump', 'Deploying the backup line']),
   G('Truck company jobs', 'Rule: The truck company\'s work is access and rescue support: ladders, ventilation, search, utilities.', 'NFPA 1010 / IFSTA — company functions',
      ['Raising ladders', 'Ventilating the structure', 'Searching for victims', 'Controlling the utilities'])],
  [D('Ventilating the structure', 'Engine company jobs', 'Engines work beside ventilation, but venting is truck work.'),
   D('Operating the pump', 'Truck company jobs', 'Trucks carry pumps too sometimes, but pump operation is the engine\'s defining job.'),
   D('Searching for victims', 'Engine company jobs', 'Engine crews search, but search is a truck company function.'),
   D('Establishing the water supply', 'Truck company jobs', 'Trucks park near hydrants, but the supply line is engine work.')])

# =====================================================================
# CFI — NFPA Certified Fire Inspector (NFPA 1030 / legacy 1031 families)
# =====================================================================
BOARDS['cfi'] = [
 # 1 — Riser-room recognition
 B([G('Sprinkler components', 'Rule: These parts belong to the sprinkler system at and above the riser.', 'NFPA 13 / CFI blueprint — sprinkler systems',
      ['Riser', 'OS&Y control valve', 'Waterflow switch', 'Sprinkler pressure gauges']),
    G('Alarm components', 'Rule: These parts belong to the fire alarm system.', 'NFPA 72 / CFI blueprint — alarm systems',
      ['Fire alarm control panel', 'Manual pull station', 'Duct detector', 'Remote annunciator']),
    G('Extinguisher agents', 'Rule: These agents are matched to the fuel they are rated for.', 'NFPA 10 / CFI blueprint — extinguishers',
      ['Water (Class A)', 'ABC dry chemical', 'Carbon dioxide (B/C)', 'Wet chemical (Class K)']),
    G('Standpipe hardware', 'Rule: These fittings serve the standpipe system and the department connection to it.', 'NFPA 14 / CFI blueprint — standpipes',
      ['Fire department connection', 'Pressure-reducing valve', 'Hose valve (2½-inch outlet)', 'Test header'])],
   [D('Waterflow switch', 'Alarm components', 'The switch sends an alarm signal, but the switch itself is a sprinkler component on the riser.'),
    D('Remote annunciator', 'Sprinkler components', 'Annunciators sit in riser rooms, but they belong to the alarm system.'),
    D('Pressure-reducing valve', 'Alarm components', 'A PRV can report to the panel, but it is standpipe hardware.'),
    D('Carbon dioxide (B/C)', 'Sprinkler components', 'CO2 is a suppression agent like water, but it is an extinguisher agent, not a sprinkler part.')]),
 # 2 — Occupancy-specific duties
 B([G('Assembly duties', 'Rule: Assembly inspections protect crowds: exits lit, aisles clear, flames controlled, crowd managed.', 'NFPA 101 Ch. 12/13 / CFI — assembly occupancies',
      ['Exit illumination verified', 'Crowd managers for large venues', 'Open-flame rules on stage enforced', 'Aisles kept clear during events']),
    G('Educational duties', 'Rule: School inspections turn on drills and on keeping corridors from becoming storage and display hazards.', 'NFPA 101 Ch. 14/15 / CFI — educational occupancies',
      ['Fire drills on schedule', 'Drills documented', 'Corridor artwork and displays limited', 'Classroom doors and hardware checked']),
    G('Health care duties', 'Rule: Health care defends in place: smoke compartments, staff action, and horizontal movement — not total evacuation.', 'NFPA 101 Ch. 18/19 / CFI — health care',
      ['Defend-in-place strategy', 'Horizontal evacuation to the next compartment', 'Staff fire-plan training', 'Smoke compartment integrity']),
    G('Mercantile duties', 'Rule: Mercantile inspections watch stock, aisles, and seasonal displays as fuel and egress change.', 'NFPA 101 Ch. 36/37 / CFI — mercantile occupancies',
      ['Stock heights checked', 'Aisle widths maintained', 'Covered-mall building rules', 'Seasonal display hazards'])],
   [D('Crowd managers for large venues', 'Health care duties', 'Crowds need managing in hospitals too, but credentialed crowd managers are an assembly requirement.'),
    D('Horizontal evacuation to the next compartment', 'Assembly duties', 'Moving people sideways happens in theaters rarely; horizontal evacuation is the health-care defend-in-place move.'),
    D('Fire drills on schedule', 'Mercantile duties', 'Stores drill staff too, but the scheduled, documented school drill is an educational duty.'),
    D('Aisle widths maintained', 'Educational duties', 'School corridors have width rules, but aisle width in stock areas is a mercantile check.')]),
 # 3 — The inspection visit
 B([G('Pre-inspection preparation', 'Rule: Preparation happens before arrival: records, permits, plans, and references.', 'NFPA 1031 / CFI — inspection preparation',
      ['Reviewing past inspection reports', 'Checking permits issued for the address', 'Bringing the adopted code references', 'Reviewing the approved plans on file']),
    G('On-site conduct', 'Rule: Conduct on site: announce, explain, walk, and record as you go.', 'NFPA 1031 / CFI — inspection conduct',
      ['Meeting the owner or representative', 'Explaining the scope of the inspection', 'Walking the exterior as part of the visit', 'Taking notes and photos per policy']),
    G('Post-inspection work', 'Rule: After the walk: write it, cite it, schedule the return, file it.', 'NFPA 1031 / CFI — reporting',
      ['Writing the report promptly', 'Citing the code section for each finding', 'Setting the re-inspection date', 'Filing the documentation']),
    G('Legal foundations', 'Rule: The inspector\'s power is legal: entry, consent, due process, and appeal rights bound every visit.', 'NFPA 1031 / CFI — legal foundations',
      ['Right of entry', 'Consent or an administrative warrant', 'Due process in notices', 'The owner\'s right to appeal'])],
   [D('Citing the code section for each finding', 'Pre-inspection preparation', 'Citations are prepared knowledge, but citing findings is post-inspection report work.'),
    D('Right of entry', 'On-site conduct', 'Entry is exercised on site, but the right itself is a legal foundation.'),
    D('Reviewing past inspection reports', 'Post-inspection work', 'Past reports are read after visits too, but reviewing them is preparation for the next one.'),
    D('Setting the re-inspection date', 'Legal foundations', 'Dates carry legal weight, but setting the date is post-inspection work.')]),
 # 4 — Hazardous materials classes (CFI angle)
 B([G('Flammable liquids', 'Rule: These burn as liquids — storage, cabinets, and dispensing rules follow the class.', 'CFI blueprint / IFC Ch. 57 — flammable liquids',
      ['Gasoline', 'Acetone', 'Toluene', 'Methanol']),
    G('Corrosives', 'Rule: These attack skin, eyes, and metal on contact.', 'CFI blueprint / IFC Ch. 54 — corrosives',
      ['Sulfuric acid', 'Sodium hydroxide', 'Hydrochloric acid', 'Ammonium hydroxide']),
    G('Oxidizers', 'Rule: Oxidizers feed fire with their own oxygen — they make other things burn faster.', 'CFI blueprint / IFC Ch. 63 — oxidizers',
      ['Ammonium nitrate', 'Hydrogen peroxide (concentrated)', 'Calcium hypochlorite (pool chlorine)', 'Sodium chlorate']),
    G('Toxics', 'Rule: These injure by poison — inhaled, ingested, or through the skin.', 'CFI blueprint / IFC Ch. 60s — toxic materials',
      ['Pesticides', 'Cyanide salts', 'Mercury', 'Arsenic compounds'])],
   [D('Calcium hypochlorite (pool chlorine)', 'Corrosives', 'Pool chlorine burns skin like a corrosive, but its defining hazard is that it oxidizes — it feeds fire.'),
    D('Methanol', 'Toxics', 'Methanol is genuinely poisonous, but its primary class for storage rules is flammable liquid.'),
    D('Sodium hydroxide', 'Toxics', 'Caustic soda can poison, but its injury mechanism is corrosion.'),
    D('Pesticides', 'Corrosives', 'Many pesticides are harsh chemicals, but their class is toxic — they poison.')]),
 # 5 — Means of egress (NFPA 101 language)
 B([G('Exit access (101)', 'Rule: Exit access is the path to an exit — corridors, aisles, and travel inside the space.', 'NFPA 101 Ch. 7 — exit access',
      ['Corridor to the stair door', 'Aisle accessway in a theater', 'Travel within a tenant space', 'Ramp portion before the exit door']),
    G('Exit (101)', 'Rule: The exit is the separated, protected portion of the way out.', 'NFPA 101 Ch. 7 — exits',
      ['Enclosed exit stair', 'Exit passageway', 'Horizontal exit', 'Enclosed exterior stair']),
    G('Exit discharge (101)', 'Rule: Exit discharge runs from the exit to a public way or an approved safe area.', 'NFPA 101 Ch. 7 — exit discharge',
      ['Stair door opening to the outside', 'Exit yard', 'Public way', 'Approved safe dispersal area']),
    G('Egress checks', 'Rule: These are the standing checks that keep the egress system real between inspections of record.', 'NFPA 101 Ch. 7 / CFI — egress maintenance',
      ['Emergency lighting tested', 'Exit signs illuminated', 'No storage in exit enclosures', 'Doors unlockable from the inside without a key'])],
   [D('Horizontal exit', 'Exit access (101)', 'A horizontal exit is reached through access, but the rated wall itself is an Exit.'),
    D('Public way', 'Exit (101)', 'The public way ends the exit, but it belongs to the discharge portion.'),
    D('Emergency lighting tested', 'Exit access (101)', 'Emergency lights serve the access path, but testing them is a standing egress check.'),
    D('Corridor to the stair door', 'Exit (101)', 'The corridor leads to the exit, but until the stair door it is access, not exit.')]),
 # 6 — Sprinkler ITM (NFPA 25)
 B([G('Inspections (visual)', 'Rule: NFPA 25 inspections are visual: gauges, valves, clearances, and signs, on schedule.', 'NFPA 25 — inspection',
      ['Gauges reading in the normal range', 'Control valves open and sealed/supervised', 'Clearance kept below deflectors', 'Hydraulic information sign in place']),
    G('Tests', 'Rule: NFPA 25 tests operate the system or its alarms and measure what happens.', 'NFPA 25 — testing',
      ['Main drain test', 'Waterflow alarm test', 'Dry-valve trip test', 'Fire pump churn (no-flow) test']),
    G('Maintenance', 'Rule: Maintenance is the corrective work that keeps components serviceable.', 'NFPA 25 — maintenance',
      ['Replacing painted or corroded heads', 'Resetting a dry system after a trip', 'Repairing leaking piping', 'Replacing damaged gauges']),
    G('ITM records', 'Rule: The record proves the work: tags, reports, notices, and retention on the premises.', 'NFPA 25 — records',
      ['Tags on the valves and riser', 'Written reports to the owner', 'Deficiency notices issued', 'Records retained on the premises'])],
   [D('Main drain test', 'Inspections (visual)', 'The main drain is at the inspected riser, but flowing it is a test, not a look.'),
    D('Replacing painted or corroded heads', 'Tests', 'Bad heads are found by tests and inspections, but replacing them is maintenance.'),
    D('Hydraulic information sign in place', 'ITM records', 'The sign is a record posted on the system, but checking it is a visual inspection item.'),
    D('Deficiency notices issued', 'Maintenance', 'Notices drive maintenance, but the notice itself is part of the record.')]),
 # 7 — Alarm ITM (NFPA 72)
 B([G('Initiating devices (72)', 'Rule: These devices start signals: by sensing, by waterflow, or by hand.', 'NFPA 72 — initiating devices',
      ['Manual pull stations', 'Smoke detectors', 'Heat detectors', 'Waterflow switches']),
    G('Notification appliances (72)', 'Rule: These appliances warn the occupants — sound, light, and voice.', 'NFPA 72 — notification',
      ['Horns', 'Strobes', 'Speakers', 'Chimes']),
    G('Control & power', 'Rule: These run the system and keep it alive when building power dies.', 'NFPA 72 — control & secondary power',
      ['Fire alarm control unit', 'Batteries (secondary power)', 'Remote annunciator panel', 'Circuit supervision']),
    G('Signals & monitoring', 'Rule: These are what the system says and who hears it off site.', 'NFPA 72 — signals & supervising stations',
      ['Central-station monitoring', 'Supervisory signals', 'Trouble signals', 'Alarm verification feature'])],
   [D('Waterflow switches', 'Notification appliances (72)', 'A waterflow switch leads to notification, but the switch initiates the signal.'),
    D('Batteries (secondary power)', 'Initiating devices (72)', 'Dead batteries start trouble signals, but batteries are power, not an initiating device.'),
    D('Trouble signals', 'Initiating devices (72)', 'Trouble is initiated by faults, but the signal type belongs with signals and monitoring.'),
    D('Speakers', 'Control & power', 'Speakers are wired to the control unit, but their job is notifying occupants.')]),
 # 8 — Storage (NFPA 13 / IFC storage families)
 B([G('High-piled storage concepts', 'Rule: High-piled rules turn on commodity, height, encapsulation, and aisles.', 'NFPA 13 / IFC Ch. 32 — high-piled storage',
      ['Commodity classes I through IV', 'Encapsulated vs. nonencapsulated loads', 'Pile height thresholds', 'Aisle requirements between piles']),
    G('Rack storage', 'Rule: Rack storage has its own geometry: flue spaces, in-rack protection, and upright protection.', 'NFPA 13 — rack storage',
      ['Longitudinal flue spaces', 'In-rack sprinklers', 'Rack upright (column) protection', 'Commodity stored on racks']),
    G('Storage hazards to cite', 'Rule: These storage conditions are written up wherever they are found.', 'IFC Ch. 31 / §807 — storage violations',
      ['Storage inside exit enclosures', 'Storage tight to the ceiling in unsprinklered areas', 'Idle pallets stored inside', 'Storage blocking the FDC or panels']),
    G('Special storage commodities', 'Rule: These commodities carry their own chapters and designs — never the general rules alone.', 'NFPA 13 — special commodities',
      ['Aerosol products', 'Tire storage', 'Rolled paper', 'Hanging garments'])],
   [D('Longitudinal flue spaces', 'Storage hazards to cite', 'Missing flue space is cited, but the flue space itself is a rack-storage requirement.'),
    D('Idle pallets stored inside', 'High-piled storage concepts', 'Pallets are part of high-piled storage, but idle pallets inside are a cited hazard.'),
    D('In-rack sprinklers', 'High-piled storage concepts', 'In-rack heads serve high piles, but they belong to the rack-storage design.'),
    D('Aerosol products', 'Storage hazards to cite', 'Aerosols are hazardous to store, but as a commodity they carry their own special rules.')]),
 # 9 — Emergency planning & drills
 B([G('Plan elements', 'Rule: The written plan states routes, the assembly point, duties on the alarm, and accounting.', 'NFPA 101 / IFC §404 — emergency plans',
      ['Evacuation routes posted', 'Designated assembly point', 'Employee duties on the alarm', 'Accounting for occupants after evacuation']),
    G('Drill rules', 'Rule: Drills are run like the real thing: varied, unannounced to occupants, documented.', 'IFC §405 — fire drills',
      ['Drills at varied times', 'Occupants not told in advance (typical rule)', 'Each drill documented', 'Full participation — no blocking exits as a shortcut']),
    G('Plan roles', 'Rule: Named people carry the plan: director, wardens, sweepers, and operators.', 'IFC §404 / high-rise plans — roles',
      ['Fire safety director', 'Floor wardens', 'Searchers (sweep team)', 'Elevator operator duties in the plan']),
    G('Building systems in the plan', 'Rule: The plan uses the building\'s systems: voice, recall, pressurization, command center.', 'NFPA 101 / IFC — building systems in plans',
      ['Voice communication system', 'Elevator recall', 'Stair pressurization', 'Fire command center'])],
   [D('Floor wardens', 'Plan elements', 'Wardens are written into the plan, but a warden is a role a person fills.'),
    D('Fire command center', 'Plan roles', 'People staff the command center, but the center itself is a building system.'),
    D('Drills at varied times', 'Plan roles', 'Wardens run drills at varied times, but varying the time is a drill rule.'),
    D('Designated assembly point', 'Building systems in the plan', 'The assembly point is announced over building systems, but the point is a plan element.')]),
 # 10 — The standards shelf: what each book governs
 B([G('NFPA 101 — Life Safety Code', 'Rule: NFPA 101 governs the egress story: occupancy chapters, new vs. existing, means of egress.', 'NFPA 101 — scope',
      ['Means of egress requirements', 'Occupancy chapters (new and existing)', 'Health care occupancy rules', 'Egress capacity and arrangement']),
    G('NFPA 1 — Fire Code', 'Rule: NFPA 1 is the broad fire-prevention code: access, permits, and hazard frameworks.', 'NFPA 1 — scope',
      ['Fire department access', 'Permit framework', 'General fire-safety provisions', 'Hazardous materials framework']),
    G('NFPA 13 — Sprinklers', 'Rule: NFPA 13 governs sprinkler design and installation: commodities, water, and layout.', 'NFPA 13 — scope',
      ['Sprinkler system design', 'Commodity protection criteria', 'Installation rules', 'Water supplies for sprinklers']),
    G('NFPA 72 — Alarm Code', 'Rule: NFPA 72 governs fire alarm and signaling: detection, notification, and monitoring.', 'NFPA 72 — scope',
      ['Alarm signaling requirements', 'Detection placement', 'Notification appliance rules', 'Supervising-station monitoring'])],
   [D('Occupancy chapters (new and existing)', 'NFPA 1 — Fire Code', 'NFPA 1 references occupancies, but the new/existing occupancy chapters are the Life Safety Code\'s structure.'),
    D('Commodity protection criteria', 'NFPA 1 — Fire Code', 'Commodities are a fire-code concern, but protection criteria are designed under NFPA 13.'),
    D('Detection placement', 'NFPA 13 — Sprinklers', 'Detectors and sprinklers share ceilings, but placement of detection is NFPA 72.'),
    D('Permit framework', 'NFPA 101 — Life Safety Code', 'Life-safety features are permitted work, but the permit framework is NFPA 1\'s.')]),
]
STARTERS['cfi'] = B(
  [G('Sprinkler parts', 'Rule: These parts belong to the sprinkler system.', 'NFPA 13 / CFI blueprint — sprinklers',
      ['Riser', 'Control valve', 'Waterflow switch', 'Fire department connection']),
   G('Alarm parts', 'Rule: These parts belong to the fire alarm system.', 'NFPA 72 / CFI blueprint — alarms',
      ['Manual pull station', 'Smoke detector', 'Horn/strobe', 'Fire alarm control panel'])],
  [D('Fire department connection', 'Alarm parts', 'The FDC is found by alarm-location memory (by the entrance), but it connects hose to the sprinkler/standpipe — a water part.'),
   D('Manual pull station', 'Sprinkler parts', 'A pull station is a red device on the wall like sprinkler hardware, but it belongs to the alarm system.'),
   D('Waterflow switch', 'Alarm parts', 'The switch sends an alarm, but it is mounted on and belongs to the sprinkler system.'),
   D('Horn/strobe', 'Sprinkler parts', 'Strobes sit near sprinkler signage, but a horn/strobe is an alarm notification appliance.')])

# =====================================================================
# SHIP GATE — validate everything, fail closed, then emit.
# =====================================================================
def validate():
    errs = []
    if set(BOARDS) != set(CERT_ORDER) or set(STARTERS) != set(CERT_ORDER):
        errs.append('cert set mismatch between BOARDS/STARTERS and CERT_ORDER')
    for cert in CERT_ORDER:
        boards = BOARDS.get(cert, [])
        if len(boards) != 10:
            errs.append(f'{cert}: {len(boards)} boards, need exactly 10')
        for bi, board in enumerate(boards + [STARTERS[cert]]):
            label = f'{cert} starter' if bi == 10 else f'{cert} board {bi + 1}'
            groups = board['groups']
            want_groups = 2 if bi == 10 else 4
            if len(groups) != want_groups:
                errs.append(f'{label}: {len(groups)} groups, need {want_groups}')
            items, titles = [], []
            for g in groups:
                if len(g['items']) != 4:
                    errs.append(f'{label} / {g["t"]}: {len(g["items"])} items, need 4')
                if not g['r'].strip() or not g['r'].startswith('Rule:'):
                    errs.append(f'{label} / {g["t"]}: printed rule missing or not a rule statement')
                if not g['cite'].strip():
                    errs.append(f'{label} / {g["t"]}: citation missing')
                if g['t'] in titles:
                    errs.append(f'{label}: duplicate group title {g["t"]}')
                titles.append(g['t'])
                items += g['items']
            want_items = 8 if bi == 10 else 16
            if len(items) != want_items:
                errs.append(f'{label}: {len(items)} items, need {want_items}')
            if len(set(items)) != len(items):
                dup = [x for x in set(items) if items.count(x) > 1]
                errs.append(f'{label}: duplicate items {dup} — partition is not exact')
            item_group = {it: g['t'] for g in groups for it in g['items']}
            decoys = board['decoys']
            if len(decoys) < 4:
                errs.append(f'{label}: {len(decoys)} decoys, need >= 4')
            seen_decoy = set()
            for d in decoys:
                if d['item'] not in item_group:
                    errs.append(f'{label}: decoy item not on board: {d["item"]}')
                    continue
                if d['looks'] not in titles:
                    errs.append(f'{label}: decoy target not a group on this board: {d["looks"]}')
                elif d['looks'] == item_group[d['item']]:
                    errs.append(f'{label}: decoy {d["item"]} targets its own group')
                if not d['why'].strip():
                    errs.append(f'{label}: decoy {d["item"]} has no fail-reason')
                if d['item'] in seen_decoy:
                    errs.append(f'{label}: duplicate decoy {d["item"]}')
                seen_decoy.add(d['item'])
    return errs

def payload():
    return {
        'epoch': DB_EPOCH, 'step': DB_STEP,
        'certs': {c: {'name': CERTS[c], 'boards': BOARDS[c], 'starter': STARTERS[c]}
                  for c in CERT_ORDER},
        'order': CERT_ORDER,
    }

def emit_site(data):
    p = os.path.join(GOAL, 'files/site/dailyboard-data.js')
    with open(p, 'w', encoding='utf-8') as f:
        f.write('/* GENERATED by gen_dailyboard.py — do not hand-edit. The Daily Board\n'
                '   (NGR-01) content source of truth: ~/workspace/tmp-build/gen_dailyboard.py\n'
                '   (Gold Games W1, Oct 19, 2026). Day law: pick = boards[((day - epoch) * step) mod 10],\n'
                '   day = UTC day number. Own constants — never QOTD\'s. */\n')
        f.write('const DAILYBOARD = ' + json.dumps(data, ensure_ascii=False) + ';\n')
    return p

def emit_webapp(data):
    p = os.path.join(GOAL, 'webapp/lib/dailyboard-data.ts')
    with open(p, 'w', encoding='utf-8') as f:
        f.write('/** GENERATED by gen_dailyboard.py — do not hand-edit.\n'
                ' * The Daily Board (NGR-01) content. Source of truth:\n'
                ' * ~/workspace/tmp-build/gen_dailyboard.py (Gold Games W1, Oct 19, 2026).\n'
                ' * Day law lives in lib/dailyboard.ts and must match the static and app\n'
                ' * engines byte-for-byte in result: pick = boards[((day - epoch) * step) mod 10]. */\n')
        f.write('export interface DailyBoardGroup { t: string; r: string; cite: string; items: string[] }\n')
        f.write('export interface DailyBoardDecoy { item: string; looks: string; why: string }\n')
        f.write('export interface DailyBoard { groups: DailyBoardGroup[]; decoys: DailyBoardDecoy[] }\n')
        f.write('export interface DailyBoardData {\n  epoch: number; step: number; order: string[];\n'
                '  certs: Record<string, { name: string; boards: DailyBoard[]; starter: DailyBoard }>;\n}\n')
        f.write('export const DAILYBOARD_DATA: DailyBoardData = ' +
                json.dumps(data, ensure_ascii=False, indent=1) + ';\n')
    return p

SPAN_BEGIN = '/*PD-KEYED-BEGIN:DBM*/'
SPAN_END = '/*PD-KEYED-END:DBM*/'
def emit_app(data):
    p = os.path.join(GOAL, 'files/app/data.js')
    src = open(p, encoding='utf-8').read()
    span = (SPAN_BEGIN + '\nconst DBM = ' + json.dumps(data, ensure_ascii=False) +
            ';\n' + SPAN_END + '\n')
    if SPAN_BEGIN in src:
        a = src.index(SPAN_BEGIN); b = src.index(SPAN_END) + len(SPAN_END) + 1
        src = src[:a] + span + src[b:]
    else:
        if not src.endswith('\n'):
            src += '\n'
        src += '\n' + span
    open(p, 'w', encoding='utf-8').write(src)
    return p

def emit_appendix():
    p = os.path.join(GOAL, 'hidden_files/gold-games/daily-board-bank.md')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    lines = ['# The Daily Board — content bank appendix (NGR-01, Gold Games W1)',
             '',
             'Generated by `gen_dailyboard.py` from the authored content in that file — do not hand-edit;',
             'regenerate. Every board: 16 items, 4 groups of 4, a printed rule per group, and the decoy',
             'items with the group each one plausibly fits on the surface and why it fails that group\'s',
             'rule as written. The independent play-tester audits group correctness from this file.',
             '',
             f'Day law: epoch {DB_EPOCH} (2026-10-20 UTC), step {DB_STEP}, 10 boards per cert in rotation.',
             '']
    for cert in CERT_ORDER:
        lines.append(f'## {CERTS[cert]} (`{cert}`)')
        lines.append('')
        lines.append('### Starter board (8 items, 2 groups of 4)')
        lines.append('')
        _appendix_board(lines, STARTERS[cert])
        for i, board in enumerate(BOARDS[cert], 1):
            lines.append(f'### Board {i}')
            lines.append('')
            _appendix_board(lines, board)
    open(p, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    return p

def _appendix_board(lines, board):
    for gi, g in enumerate(board['groups'], 1):
        lines.append(f'- **Group {gi} — {g["t"]}**')
        lines.append(f'  - {g["r"]}')
        lines.append(f'  - Source: {g["cite"]}')
        for it in g['items']:
            lines.append(f'  - {it}')
    lines.append('- **Decoys (surface fit → why it fails that group\'s rule):**')
    for d in board['decoys']:
        lines.append(f'  - "{d["item"]}" plausibly fits "{d["looks"]}" — {d["why"]}')
    lines.append('')

def main():
    errs = validate()
    if errs:
        print('*** DAILY BOARD SHIP GATE FAILED — nothing emitted ***')
        for e in errs:
            print('  -', e)
        sys.exit(1)
    data = payload()
    total_boards = sum(len(BOARDS[c]) for c in CERT_ORDER)
    total_items = sum(len(g['items']) for c in CERT_ORDER for b in BOARDS[c] for g in b['groups'])
    for path in (emit_site(data), emit_webapp(data), emit_app(data), emit_appendix()):
        print('  wrote', path)
    print(f'DAILY BOARD GATE GREEN: {len(CERT_ORDER)} certs · {total_boards} boards · '
          f'{len(CERT_ORDER)} starters · {total_items} board items · '
          f'decoys per board >= 4 · epoch {DB_EPOCH} · step {DB_STEP}')

if __name__ == '__main__':
    main()
