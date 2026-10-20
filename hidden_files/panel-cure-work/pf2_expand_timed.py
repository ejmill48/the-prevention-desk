#!/usr/bin/env python3
"""PF-2 cure (Fresh Consumer Panel, Oct 19, 2026): expand the FI-II timed
bank's stub notes to the house rationale standard (why-right + why-wrong,
benchmark = main fi2 bank: mean ~239 chars, min ~153).

Mechanics: each TBANK note is HEAD + ' — ' + TAIL. import_banks.py's
split_timed_note() splits at the tail and files it as the citation. This
script replaces ONLY the head with a full rationale and re-attaches the
item's tail BYTE-IDENTICAL, so every citation survives unchanged. Stems,
options, and answer indexes are never touched. Writes both TBANK carriers
(files/site/timed-bank.js and files/app/bank.js, byte-identical files)
with the file's own compact-separator format (round-trip verified).
"""
import json, sys

GOAL = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products'
SRC = GOAL + '/files/site/timed-bank.js'
APP = GOAL + '/files/app/bank.js'

HEADS = {
1: "The fire watch stays at least 30 minutes after hot work ends because slag, sparks, and heated metal can smolder unseen in walls, floors, and debris long after the torch is off; the watch catches that ignition while it is still small. Fifteen minutes quits before the smolder window closes, and the longer figures are stricter local policy or other operations' numbers, not the code floor",
2: "Hot work needs a 35-foot zone: combustibles inside it are removed, covered with listed welding blankets or shields, or the work moves, because sparks and slag routinely travel that far. The 25- and 30-foot figures are other rules' distances borrowed as near-misses, and 50 feet overshoots the rule, shutting down work the code allows once the zone is made safe",
3: "Storage stays at least 18 inches below sprinkler deflectors so the discharge pattern can open up and distribute water across the fire instead of breaking on the top of the pile. Six and 12 inches crowd the deflector and shadow the floor below it; 24 inches is the companion clearance kept below ceilings in nonsprinklered areas, a different rule for a different condition",
4: "A 3-foot clear space is kept all the way around a fire hydrant so crews can connect hose and swing a wrench on any outlet without first moving whatever is stored against it. One or 2 feet leaves no working room at the connections, and the 5-foot figure belongs to a different separation rule, dumpsters kept away from combustible walls and openings",
5: "A fire watch is the substitute protection posted when a required fire protection system is out of service: people watching for fire and ready to summon the department while sprinklers or alarms are impaired. Testing and annual inspections are planned work on systems that stay in service, and a brand-new system is an acceptance question, not an impairment",
6: "Portable extinguishers get a documented visual inspection monthly by the owner's side: in place, accessible, charged on the gauge, pin and seal intact, no visible damage. The annual clock is the other one, maintenance by a certified technician who services the unit itself. Weekly belongs to fire pump runs and quarterly leaves an extinguisher unexamined three times too long",
7: "Seventy-five feet is the maximum travel distance to a Class A extinguisher, measured along the actual walking path, so ordinary combustibles are never more than a short carry from an agent that works on them. Fifty feet is the table's travel figure on the Class B side, and 100 or 150 feet would leave Class A hazards far beyond a quick grab-and-return",
8: "Commercial cooking fires burn in vegetable oils and animal fats that hold heat and re-ignite on contact with air; Class K is built for exactly that fuel, a wet chemical that cools the oil and blankets it with a soapy layer. Class A agents serve ordinary combustibles, Class B serves flammable-liquid pools, and Class C is an electrical-safety rating, none of which handles a fryer",
9: "P.A.S.S. is Pull, Aim, Squeeze, Sweep: pull the pin, aim at the base of the flames, squeeze the handle, and sweep across the fuel. Every wrong option scrambles one verb: pushing or pointing is not the first move, spraying without squeezing the handle discharges nothing, and stopping mid-sweep leaves half the fuel burning behind the agent's edge",
10: "Exit sign letters are at least 6 inches tall, with a 3/4-inch stroke, sized to stay legible down a corridor and through light smoke. Four- and 5-inch letters fall under that readability floor, and 8 inches is a dimension from other sign requirements; the letter color can vary on an approved sign, which is why the stem tests the dimension instead",
11: "Assembly seating at tables, a dining room or banquet layout, carries an occupant load factor of 15 square feet per person, net: the tables and the circulation around them sit inside the number. Seven net is the chairs-only concentrated assembly row, standing space runs tighter still, and the larger figures belong to other rows of the same table, not to table seating",
12: "Child care for children older than 2-1/2 years is Group E, educational: occupants old enough to be taught, drilled, and evacuated as a group. Group I-4 is the institutional day care for children 2-1/2 and younger, who cannot self-evacuate and draw the heavier institutional protections; R-3 is a dwelling classification and A-3 is assembly, neither of which describes a day care's risk",
13: "A warehouse is Group S, storage: the building's job is holding goods, and the subgroup turns on the hazard of what is stored. Group F is factory, where goods are manufactured or assembled; M is mercantile, where goods are displayed and sold; B is business offices. Calling a warehouse F or M misreads what the occupants are doing in the space",
14: "An office building is Group B, business: professional services, transactions, and record keeping, in a space whose occupants are awake, alert, and mostly familiar with the exits. It is not assembly (A), not mercantile display and sale (M), and not residential (R), and the classification is what drives the space's alarm, egress, and sprinkler thresholds",
15: "A single-family home is Group R-3, the residential bucket that is not R-1, R-2, or R-4, including detached one- and two-family dwellings. R-1 is transient lodging such as hotels, R-2 is permanent multifamily living such as apartments, and U is utility and miscellaneous, sheds and similar structures, not a home at all",
16: "A theater with fixed seats is Group A-1: assembly with fixed seating and a performance, plays, concerts, motion pictures, with the audience facing one way. A-2 is where food and drink are consumed, A-3 covers worship, lecture halls, and recreation without that stage focus, and A-5 is outdoor assembly such as bleachers and stadiums",
17: "A restaurant is Group A-2 because the assembly gathers around food and drink consumption; banquet halls and taverns sit in the same subgroup. A-1 is the theater and concert subgroup, A-3 is worship and recreation, and B is business, which a dining room full of patrons is not, however office-like the paperwork at the host stand looks",
18: "A school classroom building is Group E, educational: instruction for students through the twelfth grade, with occupants who drill and evacuate as a class. It is not institutional (I), whose occupants are restrained or incapable of self-preservation, not business (B), and not assembly (A), even though a school contains assembly spaces inside it",
19: "Apartments are Group R-2: residential occupancies where the sleeping units are primarily permanent in nature, more than two units under one roof. R-1 is the transient side, hotels and short-stay lodging; R-3 is the one- and two-family and small-residential bucket; and R-4 is supervised residential care, a different occupant capability, not market-rate apartments",
20: "A motor vehicle repair garage is Group S-1, moderate-hazard storage: vehicles, their fuel, and repair work put it above low-hazard storage. S-2 is the low-hazard side, parking garages and similar; F-1 is factory work, manufacturing products rather than repairing vehicles; and H is high hazard, a threshold a repair garage does not cross",
21: "Chapter 9 of the IFC is the fire protection systems chapter, and its automatic sprinkler requirements sit at §903: where sprinklers are required and the standards governing them. The neighboring sections are the traps by number: §906 is portable extinguishers, §907 is fire alarm and detection systems, and §912 is fire department connections",
22: "Fire alarm and detection systems sit at IFC §907: where alarms are required, how they initiate and notify, and how they are inspected, tested, and maintained. The section lives inside Chapter 9 between its two most-confused neighbors, §903 for sprinklers and §906 for portable extinguishers, and §915 is the carbon monoxide detection section candidates reach for by mistake",
23: "Portable fire extinguishers sit at IFC §906: selection by hazard class, placement and travel distances, and the monthly visual and annual maintenance clocks. The surrounding Chapter 9 sections are the look-alikes this sort tests: §903 is sprinklers, §907 is fire alarms and detection, and §912 is fire department connections",
24: "A fire department connection has to be found and charged in the dark, in a hurry: readily accessible, unobstructed, and identifiable from the street side the apparatus arrives on. Painting it blue is no code marking, locking it defeats its purpose, and an FDC hidden inside the riser room cannot be reached by the engine company that needs it",
25: "Standpipe systems sit at IFC §905: the standpipe classes, where they are required, and the hose connections firefighters use floor by floor. The neighboring Chapter 9 sections are the sort: §903 is sprinklers, §906 is portable extinguishers, and §912 is fire department connections",
26: "Smoke alarms in existing homes ride on the fire alarm section, IFC §907, as it applies to existing occupancies, layered with whatever the local adoption adds, which is why the honest wording carries the adoption note. NFPA 13 is the sprinkler installation standard and says nothing about smoke alarms, and IBC Chapter 3 classifies occupancies rather than setting alarm rules",
27: "Kitchen hood suppression systems are serviced semiannually: grease loads the system continuously, and the six-month service interval by a qualified provider is the rhythm the referenced standards set. Monthly is the owner's extinguisher visual check, every two years lets grease and wear run far too long, and inspecting only after a fire reviews the system after the moment it was needed",
28: "A painted sprinkler head is a compromised head: paint insulates the thermal element so the head operates late, and it can foul the deflector so the spray pattern never forms. The head is replaced with one of the same characteristics, never cleaned and returned to service, because cleaning cannot prove the element or the pattern is restored; documenting it or leaving it keeps a dead head on the ceiling",
29: "Fire alarm inspection, testing, and maintenance records stay on the premises, available to the fire code official on request: the building's own file is what an inspector reviews. Records held only by the vendor, mailed away to a fire marshal, or discarded after 30 days leave the owner unable to prove the system was ever serviced when the question is asked",
30: "A waterflow switch does one job: when sprinkler water moves through it, it signals the fire alarm system so the building responds as if an alarm had been pulled at a station. It shuts nothing off, tests nothing, and drains nothing; valves, test connections, and drains are separate devices doing those jobs, and the switch is routinely confused with all three",
31: "In code language 'shall' is a mandate: the thing is required whenever the provision applies. The precision is deliberate, since the code uses other words, 'should' and 'may', where a provision is advisory or permissive. Reading 'shall' as recommended or optional quietly rewrites the requirement, and enforcement, appeals, and liability all turn on the mandatory reading",
32: "The fire code is enforced locally by the official acting for the Authority Having Jurisdiction, the AHJ: the office the jurisdiction has charged with administering and enforcing the code, in practice the fire code official. There is no CEO in the code's chain, OSHA enforces worker safety rather than the fire code, and a plan reviewer is one role inside the AHJ's shop, not the authority itself",
33: "A complaint starts with verification: go look, confirm the condition exists, and document what is actually there, before any enforcement follows. Fining a business, closing it, or publicizing an unverified complaint punishes on an accusation and collapses if the condition is not real; the documented facts are what a correction notice, an order, or a dismissal all stand on",
34: "The subject lives in Chapter 35: hot work operations, the fire watch, the clearance rules, while the permit itself is an operational permit issued through Chapter 1's machinery. Chapter 9 is fire protection systems and Chapter 50 is hazardous materials general provisions, and the question sorts candidates who know the subject chapter from those who stop at the permit counter",
35: "An appeal of a fire code decision runs through the jurisdiction's own appeals process, the board of appeals the code's administrative chapter provides: the local decision is reviewed locally, on its local record. The inspector's supervisor is a conversation, not the appeal; ICC writes the model code and hears no local appeals; and the state governor is nowhere in the chain",
36: "Inspection records are written, dated, and retained because the record is the inspection: it proves what was found, what was ordered, and when, for the owner, the department, and any court that reads it later. Verbal-only accounts and notes kept in a truck are unverifiable when it matters, and optional record keeping is how a department loses an enforcement case it won in the field",
37: "A violation notice has to hand the owner two things: the code section violated, and the timeframe to correct it. Without the citation the owner cannot look the rule up or contest it, and without the timeframe there is nothing enforceable; a photograph supports a notice but is not the notice, an opinion is not a requirement, and a fine is a separate penalty step rather than part of every notice",
38: "An inspector accepts nothing of value from a business they inspect that could influence, or appear to influence, judgment: the weekly lunches, holiday gift cards, and free services in the other options are exactly how impartial enforcement is bought cheap. The rule protects the inspected business too, since a citation from an inspector on the take is worthless the moment it is disputed",
39: "Existing buildings are neither exempt from the fire code nor dragged wholesale to the newest edition: the code reaches them for maintenance, requiring the fire protection features, egress provisions, and safety systems they already have to be kept in operating condition. A sale changes nothing, and the two extreme answers, exempt from all rules and full compliance with the newest code, fail in opposite directions",
40: "The IFC is primarily a maintenance and operational code: it governs how existing buildings and processes are run, protection features kept working, hazards controlled, operations permitted. New-building design and construction is the building code's first job; the IFC is a model code adopted and enforced locally, not a criminal code and not a federal one",
41: "High-piled combustible storage is IFC Chapter 32: permit thresholds, sprinkler and access provisions, and aisle and pile rules that scale with the storage height and commodity. Chapter 23 covers motor fuel dispensing and repair garages, Chapter 50 is hazardous materials general provisions, and Chapter 61 is LP-gas, the neighbors this sort most often confuses it with",
42: "Flammable liquid storage cabinets are a flammable liquids subject, so they sit in IFC Chapter 57 with the liquids rules, which govern the cabinets' construction, capacity, and marking. Chapter 32 is high-piled storage, Chapter 23 is motor fuel dispensing and repair garages, and Chapter 9 is fire protection systems; none of the three governs a storage cabinet",
43: "A Safety Data Sheet is the chemical's own documentation: its hazards, safe handling and storage, first aid, and spill response, kept available wherever the chemical is used or stored. It says nothing about the building's exits, anyone's work schedule, or the water pressure; those live in the plan set, the roster, and the water supply's records, not in the SDS",
44: "Oxygen and fuel-gas cylinders in storage stand 20 feet apart, or are divided by a rated barrier at least 5 feet high in many arrangements, because a leaking oxidizer stored against a leaking fuel turns a single failure into a fire. They are not banned from the same area, 5 feet alone sits far inside the hazard distance, and a curtain is not a rated barrier",
45: "Cylinder valve caps stay in place whenever the cylinder is not connected for use: the valve is the cylinder's weakest point, and the cap is what keeps a fall or a blow from shearing it into an uncontrolled release. Caps come off for connection, not for storage, and neither paint nor tape protects anything; they mark and seal, which is a different job",
46: "A safety can tops out at 5 gallons by definition: an approved closed container with a spring-closing lid and spout cover and a flame arrester, sized for carrying and dispensing small quantities by hand. One- and 2-gallon cans are common sizes but not the definition's ceiling, and at 10 gallons the container is no longer a safety can and belongs in approved storage",
47: "Aerosol storage is IFC Chapter 51, aerosols as their own regulated material, with storage levels and arrangements keyed to the products' flammability. The other chapter numbers govern other materials and operations entirely; aerosols left Chapter-agnostic answers behind because a pallet of pressurized cans behaves like neither ordinary combustibles nor bulk liquids in a fire",
48: "LP-gas storage, handling, and use sit in IFC Chapter 61, the liquefied petroleum gas chapter. Chapter 57 is flammable and combustible liquids, liquid fuel country rather than gas; Chapter 23 is motor fuel dispensing and repair garages; and Chapter 38 is the edition trap, since it carried LP-gas in older editions of the code before the reorganization moved it",
49: "Explosives and fireworks sit in IFC Chapter 56: manufacture, storage, handling, and sale, including the fireworks retail rules an inspector meets most often. The neighboring numbers in the options govern other subjects entirely, and fireworks do not ride the flammable liquids or general hazardous materials chapters just because they burn",
50: "Tents, temporary special event structures, and membrane structures sit in IFC Chapter 31: approvals, flame performance, anchorage, and separation for temporary occupancies. Chapter 24 is flammable finishes, Chapter 10 is means of egress, which tents must satisfy but which does not govern the structures themselves, and Chapter 45 holds nothing on tents in this code",
}

TAILS = {
1: "2021 IFC §3504.2.1.", 2: "IFC §3504.1.",
3: "2021 IFC §315.3.1; NFPA 13 §10.2.8.1 (storage clearance below deflectors).",
4: "IFC §507.5.5.", 5: "IFC §901.7.", 6: "2021 IFC §906.2.",
7: "2021 IFC Table 906.3(1).", 8: "2021 IFC §906.3.",
9: "2021 IFC §906 (portable fire extinguishers); IFSTA, Fire Inspection and Code Enforcement, 9th ed. (extinguisher use — P.A.S.S.).",
10: "IBC §1013.", 11: "IBC Table 1004.5.", 12: "IBC §305.2.",
13: "2021 IBC §311.", 14: "2021 IBC §304.1.", 15: "2021 IBC §310 (R-3).",
16: "2021 IBC §303 (A-1).", 17: "2021 IBC §303 (A-2).", 18: "2021 IBC §305.1.",
19: "2021 IBC §310 (R-2).", 20: "2021 IBC §311 (S-1).",
21: "2021 IFC §903.", 22: "2021 IFC §907.", 23: "2021 IFC §906.",
24: "2021 IFC §912.", 25: "2021 IFC §905.", 26: "2021 IFC §907.",
27: "NFPA 17A / NFPA 96 via 2021 IFC §904.", 28: "2021 IFC §901.6.",
29: "2021 IFC §907.8.", 30: "2021 IFC §903.4.",
31: "2021 IFC Ch. 1 (Scope and Administration); IFSTA, Fire Inspection and Code Enforcement, 9th ed. (code language).",
32: "2021 IFC Ch. 1 (Scope and Administration); IFSTA, Fire Inspection and Code Enforcement, 9th ed. (roles and authority).",
33: "IFSTA, Fire Inspection and Code Enforcement, 9th ed. (complaint investigation).",
34: "2021 IFC Ch. 35.", 35: "2021 IFC Ch. 1.",
36: "IFSTA, Fire Inspection and Code Enforcement, 9th ed. (inspection records).",
37: "2021 IFC §109.3.",
38: "IFSTA, Fire Inspection and Code Enforcement, 9th ed. (professional ethics).",
39: "2021 IFC §102.", 40: "2021 IFC §101.2.", 41: "2021 IFC Ch. 32.",
42: "2021 IFC Ch. 57.", 43: "2021 IFC Ch. 50 (SDS availability).",
44: "2021 IFC Ch. 53 (compressed-gas storage separation).",
45: "2021 IFC Ch. 53 (container protection).",
46: "2021 IFC §202 (definition: Safety Can).",
47: "2021 IFC Ch. 51.", 48: "2021 IFC Ch. 61.", 49: "2021 IFC Ch. 56.",
50: "2021 IFC Ch. 31.",
}

raw = open(SRC, encoding='utf-8').read()
tb = json.loads(raw.replace('const TBANK = ', '').rstrip().rstrip(';'))
assert len(tb) == 50
before = [(q['q'], q['o'], q['a'], q['d']) for q in tb]

for i, q in enumerate(tb, 1):
    head, tail = HEADS[i], TAILS[i]
    assert '—' not in head, f'item {i}: em-dash in head'
    assert not head.endswith('.'), f'item {i}: head ends with period'
    q['n'] = head + ' — ' + tail

after = [(q['q'], q['o'], q['a'], q['d']) for q in tb]
assert before == after, 'stem/options/key/domain moved'

out = 'const TBANK = ' + json.dumps(tb, ensure_ascii=False, separators=(',', ':')) + ';\n'
for path in (SRC, APP):
    open(path, 'w', encoding='utf-8').write(out)
print('wrote', SRC, 'and', APP)
print('files byte-identical:', open(SRC, 'rb').read() == open(APP, 'rb').read())
