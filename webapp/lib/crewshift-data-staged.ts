/**
 * The Crew Shift — the AUTHORED scenarios, STAGED behind Eric's
 * accuracy pass (the TIC Step 6 → Step 7 discipline, applied
 * whole). This module is imported by the build audit ONLY; nothing
 * the player serves imports it, and the audit asserts that on
 * every run. The set loads only when the pass lands, by a landing
 * act that points the served set at these scenarios and sets the
 * gate state to passed; the player forms do not change.
 *
 * The batch: the lead desk's three scenarios (the format filing:
 * "ships with three scenarios per desk" — FF company-level beats),
 * plus cs-s4, the station-side expansion authored at the Division
 * desk (Nov 11, 2026), passed on its own accuracy pass Nov 12, 2026
 * (PLI's verification re-pinned at the current bytes, 50bf64d6…)
 * and loaded the same day by the same import discipline.
 * The Training Division officer variant (command beats) and the FI
 * variant (an inspection day) are later sets on the same engine.
 *
 * Every scenario below is authored application as a whole: the
 * situations, the commitments and their designed reads, the
 * consequences, and the after-action lines — composed at the App
 * desk on FF-I/FF-II doctrine (Field Training's scenario frames +
 * the MAYDAY forms' beat discipline). Citations ride at the
 * granularity the estate's corpus prints (NFPA 1010 (2024) JPR
 * areas · IFSTA Essentials 8e chapters); pinpoint verification is
 * the pass's own work, exactly as on the sibling staged sets.
 * Nothing here serves as scored truth before the pass.
 */
import type { CsScenarioDef } from "./crewshift-data";
import type { LabProvenance } from "./lab-data";

const AUTHORED_PROVENANCE: LabProvenance = {
  authority: "The Crew Shift format of record (New Training Formats, Oct 29, 2026, §4) — authored scenarios, Eric's accuracy class per scenario.",
  source: "Composed at the App desk on FF company-level doctrine: NFPA 1010 (2024) JPR areas and IFSTA Essentials 8e chapters as the citation spine; Field Training's scenario frames for the beat discipline.",
  closers: "Staged for the founder's accuracy pass. No scenario in this file serves before it.",
};

const CS_S4_PROVENANCE: LabProvenance = {
  authority: "The Crew Shift format of record (New Training Formats, Oct 29, 2026, §4) — authored scenario, Eric's accuracy class per scenario.",
  source: "Composed at the Division desk on P&D's Crew Shift scope ruling (Nov 11, 2026): board postings as truth-layer data over CD's blank-by-design boards; gear-state reads keyed to the banks' PLI-checked leaves (ff1-044 · ff1-040 · ff2-149); citations at the estate's staged granularity (NFPA 1010 (2024) JPR areas · IFSTA Essentials 8e).",
  closers: "Eric's accuracy class, per scenario — this scenario passed whole on Nov 12, 2026, on PLI's verification re-pinned at the current bytes.",
};

export const CS_STAGED_SCENARIOS: CsScenarioDef[] = [
  {
    id: "cs-s1",
    title: "The Strip at 2 A.M. — first-due engine, strip-mall fire",
    desk: "FF company-level — first-due engine officer",
    dispatch: "0200 hrs. Alarm sounding at the Harbor View strip; en route, dispatch upgrades: smoke from the roofline at the east end unit.",
    oddFact: "The 911 caller reported from INSIDE the pizza unit at the west end — which shows dark, storefront locked, nobody at the glass.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><rect x=\"50\" y=\"130\" width=\"300\" height=\"120\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><path d=\"M50 130 H350\" stroke=\"#0D0E11\" stroke-width=\"2\"/><rect x=\"66\" y=\"150\" width=\"52\" height=\"18\" fill=\"#0D0E11\"/><text x=\"92\" y=\"164\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"9\" fill=\"#F7F4EE\">PIZZA</text><rect x=\"134\" y=\"150\" width=\"52\" height=\"18\" fill=\"#0D0E11\"/><text x=\"160\" y=\"164\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"9\" fill=\"#F7F4EE\">NAILS</text><rect x=\"202\" y=\"150\" width=\"52\" height=\"18\" fill=\"#0D0E11\"/><text x=\"228\" y=\"164\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"9\" fill=\"#F7F4EE\">LAUNDRY</text><rect x=\"270\" y=\"150\" width=\"64\" height=\"18\" fill=\"#0D0E11\"/><text x=\"302\" y=\"164\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"9\" fill=\"#F7F4EE\">MARKET</text><path d=\"M285 128 q10 -18 22 -6 q14 -14 20 2\" fill=\"none\" stroke=\"#5A6570\" stroke-width=\"2.5\"/><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    beats: [
      {
        id: "s1-b1",
        title: "Beat 1 — Arrival",
        situation: "Light smoke pushes from the roofline over the market, the east end unit. The pizza unit at the west end is dark behind a locked storefront. Somewhere between those two facts is the person who called 911 from inside it — and nobody has accounted for them.",
        options: [
          {
            action: "Ladder the roof and open it up over the market while the crew tries the pizza unit's front door",
            rationale: "The smoke is at the roof; the roof is where the fire announces itself, and the pizza door can be checked in parallel.",
            read: "thin",
            consequence: "The roof crew finds heat over the cockloft mid-span. Below, the front door resists — and the search of the pizza unit waits on a second set of irons while the cockloft works.",
            afterText: "Pushback. The roof work was real work, but the sequence put a property read ahead of a life question: the caller was unaccounted-for and the search queued behind a door nobody had committed to forcing. Right units, wrong order — the rationale priced the smoke and not the caller (Essentials 8e, Ch. 12: the search is not the thing that waits).",
          },
          {
            action: "Take the front, call the truck for the roof, and send your crew to force the pizza unit for a primary search",
            rationale: "A caller inside an unaccounted-for unit is the life question; the roof picture is a property picture until the caller is found.",
            read: "held",
            consequence: "The crew forces the pizza unit in under a minute. It is smoky inside but the search comes up empty — and the back door stands open, its closer broken, swinging an inch in the draft.",
            afterText: "Credit — the shift's first price was set correctly: life before the roof. An unaccounted-for caller is a search until proven otherwise (NFPA 1010 (2024), the search-and-rescue JPR area; IFSTA Essentials 8e, Ch. 12). The empty unit and the swinging back door are the scene answering: he got out the back — but you could not know that from the street.",
          },
          {
            action: "Stretch a line to the market and take a defensive posture on the cockloft from outside",
            rationale: "Strip construction and a shared cockloft argue for not committing crews inside until the roof tells the story.",
            read: "missed",
            consequence: "Water goes into the market's ceiling from the doorway. Inside the pizza unit — unsearched — the smoke banks lower, and any answer about the caller now has to come through a worse building than the one you arrived at.",
            afterText: "Refused. Defensive posture is a legitimate answer to a building whose life question is settled. This one's wasn't: the caller was unaccounted-for, and the call spent the building's best minutes on the unit that was only showing smoke. Smoke's address is not the fire's address — and neither is it the victim's.",
          },
          {
            action: "Have dispatch call the pizza unit's phone and the caller's number back while the crew sizes up the roof",
            rationale: "One answered phone settles the search question without forcing a door or committing a crew.",
            read: "missed",
            consequence: "The unit's phone rings out over the dispatch channel. The cell goes to voicemail. Two minutes are gone, the question is exactly as open as it was, and the cockloft has had those two minutes to itself.",
            afterText: "Refused. A phone call is information, not a search — and here it was priced as a search. The unaccounted-for caller gets a crew and a forced door; the callback rides along free if dispatch runs it in parallel, but it never holds the search's place in line.",
          },
        ],
      },
      {
        id: "s1-b2",
        title: "Beat 2 — Where the fire lives",
        situation: "The pizza search is clear; its back door explains the caller. The truck reports the fire is in the shared cockloft, running from the nail salon two doors down — a unit full of solvent bottles and acetone, with fire already licking into its ceiling.",
        options: [
          {
            action: "Commit the whole crew into the nail salon for an aggressive interior attack on the seat",
            rationale: "The salon is the seat; killing it there ends the fire before the void matters.",
            read: "thin",
            consequence: "The salon attack goes well — and smoke starts pushing from the laundry's ceiling two units over, unobserved until a customer in the lot shouts about it. The fire used the void while the crew was winning the room.",
            afterText: "Pushback. The aggression was aimed at the right unit and the wrong geometry: in a shared-void building, a single-unit attack leaves the fire's highway unguarded. The salon was the seat; the cockloft was the fire. Both needed crews, and the rationale only priced one.",
          },
          {
            action: "Flood the cockloft from the roof opening the truck already cut and keep crews out of the units",
            rationale: "Water into the void from above protects everyone and reaches what interior crews can't see.",
            read: "missed",
            consequence: "Water rains through the salon's ceiling onto solvent shelving and pushes smoke and steam into the exposure units — which nobody has opened, so nobody can say what the void is doing behind the water.",
            afterText: "Refused. Blind water into a shared void is a hope, not a tactic: it can't be aimed, it can't be read, and it spends the exposures' ceilings as the price. The void gets opened and fought in sections, from inside, with lines — the held call's shape.",
          },
          {
            action: "Evacuate the lot and let the cockloft burn through, protecting the separate building across the alley",
            rationale: "A 2 a.m. strip with everyone accounted for is property only, and property isn't worth a crew.",
            read: "missed",
            consequence: "The caller is accounted for — but the salon's owner, arriving in the lot, tells the chief her employee 'might have gone back in for her bag.' The building you just wrote off has an open life question standing in it.",
            afterText: "Refused — and the scene answers it within the beat: the life question was NOT settled, only the first caller was. Writing off a row with an unsearched solvent store and a second report arriving is how a defensive posture becomes a rescue attempted too late. Everyone accounted for is a fact you prove, not a lull you feel.",
          },
          {
            action: "Pull ceilings and open the cockloft in the nail salon and both exposure units, lines in place, before it runs the row",
            rationale: "The fire's highway is the shared void; the fight is won by opening ahead of it in every unit it can reach, not by chasing it in one.",
            read: "held",
            consequence: "Ceilings come down in three units. The cockloft fire shows itself in sections and the lines knock it room by room — the salon is lost, the row is not.",
            afterText: "Credit. A shared cockloft makes one building of five storefronts, and the held call fights the building that's actually there: open ahead of the fire in every unit the void connects, with water ready before the ceiling moves (Essentials 8e, Ch. 14–15, fire attack and ventilation coordination). The exposures are not bystanders in a taxpayer row; they are the fire's next rooms.",
          },
        ],
      },
      {
        id: "s1-b3",
        title: "Beat 3 — The second report",
        situation: "The salon's owner is certain enough to be shaking: her closer, a nineteen-year-old, texted her at close — and her car is still in the back lot. The salon has been attacked but never searched; its back room is a stock room with a bathroom off it.",
        options: [
          {
            action: "Put a fresh crew on a dedicated search of the salon — back room and bathroom first — with a line protecting their egress, and PAR the building as they go",
            rationale: "A specific person, a specific place she would be: that is a search assignment with a named crew, not a sweep added to the attack crew's list.",
            read: "held",
            consequence: "The search crew finds her in the stock-room bathroom, door shut against the smoke, conscious and coughing, phone dead in her hand. She walks out between two firefighters with the line at their backs.",
            afterText: "Credit, on every limb: a fresh crew (the attack crew's air and attention were spent), a named search area (the rooms a person shelters in), protected egress, and accountability running alongside (NFPA 1010 (2024) search JPRs; the Desk's Field Training frame — isolate as you search, and a shut door is a survivable room: the bathroom door is why she was findable). This is the beat the whole shift was priced on.",
          },
          {
            action: "Extend the attack crew's work into a search as they advance through the salon",
            rationale: "They are already inside, already masked, and know the unit's layout by now.",
            read: "thin",
            consequence: "The attack crew, low on air and dragging a line, makes a fast pass of the front rooms and calls the unit clear from the sales floor. The stock room — behind them, off their line's path — is never entered. The owner hears 'clear' and starts screaming at the chief.",
            afterText: "Pushback, and the consequence is the lesson: a search folded into an attack is a search done at the attack's pace, along the attack's path, on the attack's air. She was behind a shut door off that path. Dedicated crew, dedicated assignment — the thin rationale saved four minutes and spent the one room that mattered.",
          },
          {
            action: "Take the owner's word that the closer 'probably left another way' and keep the crew on the cockloft",
            rationale: "The owner is guessing; the car could have been left for a dozen ordinary reasons.",
            read: "missed",
            consequence: "The cockloft fight ends well. At overhaul, a firefighter opens the stock-room bathroom door onto a scene nobody can take back. The text the owner sent at close — 'locked up, heading out' — was sent from the stock room.",
            afterText: "Refused. 'Probably left' is a hope wearing a report's clothes. A named person, a named car, a named workplace, an unsearched building: every element of a search assignment was present, and the call priced the owner's uncertainty as if it were information. When the report is specific, the search is specific — or the after-action reads like this one.",
          },
          {
            action: "Send the RIT crew in as the search crew — they are standing by, fresh, and fully equipped",
            rationale: "The freshest crew on the ground is the rapid intervention crew; the search is the most urgent job standing.",
            read: "missed",
            consequence: "Mid-search, a ceiling section drops on the attack crew in the laundry. The mayday goes out to a fireground whose RIT is committed inside the salon — and the rescue of firefighters starts thirty seconds and one hard choice late.",
            afterText: "Refused. RIT is the fireground's insurance policy, and this call spent it on a job a second-alarm crew was four minutes from taking. The urgency was real; the accounting was wrong — committing RIT converts one emergency's reserve into the next emergency's delay (NFPA 1010/1020, the rapid-intervention JPR area — RIT stands dedicated or it does not exist).",
          },
        ],
      },
      {
        id: "s1-b4",
        title: "Beat 4 — The turn",
        situation: "She is out and with the medic. The cockloft fire, knocked down in sections, now shows through the roof deck in two places and the truck reports the deck spongy mid-span. Your crew is two bottles into the shift and the second alarm is just arriving.",
        options: [
          {
            action: "Keep your crew on the roof a few more minutes to finish opening the second hot spot — they are already up there and set up",
            rationale: "Rotating now loses the setup; the deck has held this long.",
            read: "thin",
            consequence: "The hot spot gets opened — and on the way back across, a firefighter's boot punches through the decking to the shin. He is hauled out unhurt by his crew, and the after-action writes itself.",
            afterText: "Pushback. 'It has held this long' is not a structural assessment; it is a debt clock. The deck announced itself spongy, the life question was closed, and the remaining work was property — the rationale priced the setup's convenience above the deck's own testimony. Lucky is not the same as held.",
          },
          {
            action: "Go fully defensive now — master streams from the lot, everyone out, let the void finish burning",
            rationale: "The rescue is done, the deck is bad, and no storefront is worth a firefighter.",
            read: "missed",
            consequence: "Master streams push the remaining cockloft fire sideways into both exposure units' stock — the laundry and the market, savable an hour into the fight, are gutted by the water and the run of the void. The row's loss doubles from the posture change.",
            afterText: "Refused — not because defensive is wrong, but because it was unpriced: the interior fight was winning in sections, the exposures were intact, and fresh crews were on the ground. Defensive is a decision with its own bill (everything savable inside becomes loss); this call paid it to avoid a rotation the held call makes in one order.",
          },
          {
            action: "Pull crews off the roof and out from under the spongy span, finish the void from inside with the fresh second-alarm crews, and PAR the whole assignment",
            rationale: "The life question is closed and the deck is announcing itself; fresh crews and a hard PAR reset the risk to what the remaining property fight is worth.",
            read: "held",
            consequence: "Crews reset, PAR comes back clean, and the fresh companies finish the cockloft from below in sections. The roof is never loaded again. The strip reopens in a week; the salon takes a month.",
            afterText: "Credit, and the shape of a well-run turn: the moment the life question closed, the building's price dropped — and the call repriced instantly. A spongy deck is the structure filing its resignation; fresh crews, interior work, a hard PAR (Essentials 8e, Ch. 10–11, building construction and collapse awareness). The shift ends the way it started: reading what the scene actually says.",
          },
          {
            action: "Rotate your crew to rehab but leave the truck's roof crew in place to finish the deck work",
            rationale: "Your crew is spent; the truck crew is fresher and the roof work is the truck's trade.",
            read: "missed",
            consequence: "The roof crew, taking the spongy report as 'the other span,' keeps working. Nothing fails — this time — and the roof officer's own after-action note asks why the pull-back order named only one crew.",
            afterText: "Refused. A hazard announced about a structure belongs to everyone standing on it. Rotating your own crew off a bad deck while leaving another crew on it isn't a safety call; it's a safety preference. One structure, one order, all crews — the PAR discipline the held call runs covers the whole assignment or it covers nothing.",
          },
        ],
      },
    ],
    sourceLine: "Authored scenario — staged for the founder's accuracy pass; serves nothing until it lands.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "cs-s2",
    title: "\"Everyone's Out.\" — single-family house, kitchen fire extending",
    desk: "FF company-level — first-due engine officer",
    dispatch: "2340 hrs. Single-family ranch, working kitchen fire showing from the rear. The occupant meets you at the curb: 'Everyone's out.'",
    oddFact: "A sedan sits in the driveway with frost melting off only its roof — and the neighbor, in a robe, says the sixteen-year-old 'is always home by eleven.'",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><path d=\"M70 130 L200 70 L330 130\" fill=\"none\" stroke=\"#0D0E11\" stroke-width=\"3.5\"/><rect x=\"70\" y=\"130\" width=\"260\" height=\"120\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><rect x=\"96\" y=\"170\" width=\"44\" height=\"56\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"256\" y=\"170\" width=\"44\" height=\"56\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"180\" y=\"186\" width=\"40\" height=\"64\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/><path d=\"M292 226 h52 v24 h-52 z\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    beats: [
      {
        id: "s2-b1",
        title: "Beat 1 — The curb report",
        situation: "Flames show from the kitchen at the rear; the front half of the house carries a light haze. The occupant — barefoot, certain — repeats it: 'Everyone's out, it's just me and my wife, she's at her sister's.' The sedan and the neighbor are standing right there disagreeing with him.",
        options: [
          {
            action: "Attack the kitchen fire first and search behind the attack once the fire is knocked down",
            rationale: "Fire control is life safety: every minute the kitchen burns, the whole house gets worse for anyone in it.",
            read: "thin",
            consequence: "The kitchen is knocked down fast. The search that follows finds the rear bedroom's door shut — and behind it, conditions a primary search would have met six minutes earlier, while they were still survivable and searchable.",
            afterText: "Pushback — the respectable miss. Fire control IS life safety, and the rationale quotes real doctrine; its flaw is sequence. Attack and search are not a queue on a house this size; they are parallel assignments. The thin call priced them as either/or and spent the bedrooms' best minutes at the kitchen's pace.",
          },
          {
            action: "Take the occupant's report as the count and commit both crews to the fire and the exposures",
            rationale: "He lives there. He knows who is home. Crews are finite and the fire is not waiting.",
            read: "missed",
            consequence: "The fire fight goes textbook. At the walk-through an hour later, the neighbor asks whether 'the boy got out all right' — and the whole fireground learns at once that the count was never taken, only quoted.",
            afterText: "Refused. The occupant also 'knew' his wife was at her sister's — a fact about a different person in a different place. Grief and adrenaline make poor census-takers, and the scene provided two witnesses against the report (a car, a neighbor) that this call priced at zero. The search is the count. There is no other form of it.",
          },
          {
            action: "Run the fire attack and a primary search together, bedrooms first, and treat the teenager as unaccounted-for until a room-by-room search says otherwise",
            rationale: "A curb report is a claim, not a count: the car and the neighbor contradict it, and the search costs nothing the attack wasn't already spending.",
            read: "held",
            consequence: "The line goes to the kitchen while the search crew works the bedrooms off the front door. First floor reports clear in four minutes — except the rear bedroom, whose door is shut and warm.",
            afterText: "Credit. 'Everyone's out' is the most dangerous sentence on a fireground precisely because it is usually true — and the Desk's law is that it is a claim to be verified by the search, never a substitute for it (NFPA 1010 (2024) search JPRs; Essentials 8e, Ch. 12). The car with frost melting only off its roof is the scene's own testimony: someone drove it home and it sat. Your call priced the testimony over the claim.",
          },
          {
            action: "Hold the attack at the front door until the occupant can be questioned more thoroughly about who is home",
            rationale: "Committing crews without a settled count risks the whole assignment on a guess.",
            read: "missed",
            consequence: "Ninety seconds of questions produce a new detail — 'his brother stays over sometimes' — and a worse fire: the kitchen takes the dining room while the count gets interviewed. Both the fire problem and the people problem are now bigger.",
            afterText: "Refused from the other direction: the cure for an unsettled count is the search, not an interview — the questions can ride with the officer at the door while crews work. This call froze both halves of the assignment to deliberate about the one action that settles it.",
          },
        ],
      },
      {
        id: "s2-b2",
        title: "Beat 2 — The warm door",
        situation: "The kitchen is darkening down. The search crew reports the rear bedroom door shut and warm to the glove, with smoke pushing at its top gap. The bedroom window from outside shows closed blinds and no sign of movement.",
        options: [
          {
            action: "Open the rear bedroom door under control, search it immediately with the crew's line charged and a second crew member at the door",
            rationale: "A shut, warm door is a room holding its own conditions — it gets opened deliberately and searched now, while the shut door is still the reason its air may be survivable.",
            read: "held",
            consequence: "The door opens on heavy smoke and a survivable floor. Thirty seconds in, the searcher's hand finds a leg: the sixteen-year-old, on the floor by the bed, having done the one thing that kept him alive — stayed low behind a shut door.",
            afterText: "Credit, and the Field Training frame made flesh: close the door is the occupant's half of the doctrine; the searcher's half is that a shut door marks a room worth searching FIRST, not last — it is a boundary that has been holding the fire back and the air in (Essentials 8e, Ch. 12; the governors-island line of evidence behind the Desk's Close the Door teaching). Controlled opening, line at the door, search immediate: the whole beat in one call.",
          },
          {
            action: "Vent the rear bedroom window from outside first, then open the door and search",
            rationale: "Clearing the room's smoke from outside gives the search crew visibility instead of a blind crawl.",
            read: "thin",
            consequence: "The window comes out and the room breathes — smoke lifts, and so does the heat, fast: the open window gives the hall fire a path and the room's temperature climbs while the crew repositions to the door.",
            afterText: "Pushback. Ventilation ahead of entry is real doctrine — coordinated, with the attack ready and the timing owned. Here it was sequenced ahead of a search into a room whose door was the only thing metering its air; opening the window un-metered it. The consequence was priced in the situation itself: shut door, survivable air — don't re-plumb the room before you are through its door.",
          },
          {
            action: "Leave the rear bedroom for the secondary search — the blinds are still and the occupant said the boy would be at his mother's",
            rationale: "No signs of life at the window, a report that places him elsewhere, and a fire still being fought.",
            read: "missed",
            consequence: "The secondary search reaches the rear bedroom eleven minutes after the primary passed it. The boy is behind the door, unconscious. The medic's read at the hospital is the sentence the whole shift will carry home.",
            afterText: "Refused. 'No signs of life' at a closed blind is no information at all — it is the absence of a view, priced here as an answer. The mother's-house report was a third-hand hope against a first-hand car in the driveway. A warm, shut door in the primary search is a room to open, full stop.",
          },
          {
            action: "Break the rear bedroom window and call into the room, listening for an answer before committing a crew",
            rationale: "A voice answer settles whether the room holds anyone, at no crew risk.",
            read: "missed",
            consequence: "No answer comes back — smoke does. The crew commits anyway, ninety seconds later, into a room whose air the open window has been feeding and heating the whole time they listened.",
            afterText: "Refused. Silence from a smoke-filled room settles nothing — the person you are listening for is the person least able to answer. The call spent the room's survivability to purchase a non-answer. Search the room; the listening happens with a hand on the floor.",
          },
        ],
      },
      {
        id: "s2-b3",
        title: "Beat 3 — The second name",
        situation: "The teenager is out, breathing, with the medic — alive because of a shut door. Now the occupant, staring at the house, adds the detail from the first interview: 'My brother stays over sometimes. The couch. I don't know if tonight.' The living room couch sits between the front door and the kitchen, in the fire's path.",
        options: [
          {
            action: "Have the crew already inside add the living room to their sweep on the way out",
            rationale: "They are passing the couch regardless; a look as they go costs no new commitment.",
            read: "thin",
            consequence: "The exiting crew glances the couch through thinning smoke and calls it clear — and misses nothing, because there was nothing to miss. The after-action cannot credit the glance, though: had the brother been under the cushions' line in a blanket, the sweep's pace would not have found him.",
            afterText: "Pushback — graded on the call, not the luck. A sweep-past is not a search of a named sleeping place; the same thin shape as the strip's attack-crew search, and it lands the same way. This time the couch was empty. The rationale would read identically if it hadn't been.",
          },
          {
            action: "Note the brother for the secondary search after overhaul begins — the front half was already called clear once",
            rationale: "The house got a primary; a name surfacing late joins the secondary list like every other late fact.",
            read: "missed",
            consequence: "The secondary search clears the couch at overhaul — empty. The shift is lucky twice in one night, and the incident report's own timeline shows a named, unaccounted-for sleeper waited forty minutes behind a 'clear' called before his name existed.",
            afterText: "Refused. 'Already searched' expires the moment the intelligence changes — the first primary was run against a count that didn't include him, so it says nothing about him. A late name re-opens the primary for his sleeping place, immediately. The secondary search is for the fire's hiding places, not for people.",
          },
          {
            action: "Ask dispatch to phone the brother and hold the interior crews at their current work while you wait for the answer",
            rationale: "A two-minute phone call can clear a name without spending a crew on a maybe.",
            read: "missed",
            consequence: "The phone rings at an empty apartment across town; the brother is at a night-shift job with it silenced in a locker. No answer arrives, and the couch question stands exactly where it stood — older by four minutes of fire.",
            afterText: "Refused — the strip's phone lesson in a second uniform: a callback is information, never a search, and a silenced phone returns the same silence whether the couch is empty or occupied. Crews settle questions about rooms. Phones settle questions about phones.",
          },
          {
            action: "Send the next fresh crew straight to the living room and the couch line, searching the whole front half again as a primary — treat 'sometimes' as 'tonight' until the search clears it",
            rationale: "An unaccounted-for name with a named sleeping place gets a primary search, not a second pass at overhaul's pace.",
            read: "held",
            consequence: "The front-half primary finds the couch empty and the closet beside it empty — bedding folded, nobody home. The brother, reached by phone at his own place twenty minutes later, closes the count for real: nobody else was in the house.",
            afterText: "Credit. The empty couch is a success, not a waste: an unaccounted-for name is closed by a search or it is not closed at all, and 'sometimes' is exactly the word that keeps officers honest (Essentials 8e, Ch. 12 — the primary search is re-run whenever the intelligence changes). The count ended the way counts should: with rooms, not with relief.",
          },
        ],
      },
      {
        id: "s2-b4",
        title: "Beat 4 — The basement door",
        situation: "Fire is knocked down on the first floor. The interior basement door, off the kitchen, is warm at the top and the basement windows show a glow that could be reflection — or fire that dropped through the kitchen floor's pipe chase. Your crews have been working forty minutes; the second engine is arriving now.",
        options: [
          {
            action: "Send your most experienced firefighter down the interior stairs with a line to take a look",
            rationale: "Experience reads a basement fastest, and one good look settles whether there is fire at all.",
            read: "thin",
            consequence: "The veteran reads it right — glow is chase fire, small — and comes back up the stairs through rising heat as the chase fire takes more ceiling. The look cost the one route the doctrine keeps closed, and bought an answer the windows were already offering.",
            afterText: "Pushback. The read was right and the route was wrong: a 'look' down basement stairs is a commitment of a crew to the worst geometry in residential firefighting, priced here to save ten minutes of window work. Experience is what tells you the windows answer the same question.",
          },
          {
            action: "Keep crews out of the basement stairs, read the basement from its windows and the floor above with a fresh crew, and open the basement only on a confirmed read — from the exterior door if the read says fire",
            rationale: "A basement with an unconfirmed fire and a single interior stair is a chimney with a crew-shaped opening; the read comes first, the entry comes from the ground that isn't over the fire.",
            read: "held",
            consequence: "The fresh crew's window read confirms a small fire in the chase at the basement's ceiling — reached and killed through the exterior bulkhead in ten minutes, with nobody ever standing on the floor above it or descending into its chimney.",
            afterText: "Credit. Basement fires kill crews on the stairs and through the floor, and the doctrine is sequencing, not courage: confirm the read from outside the box, attack from the exterior opening, keep the interior stair closed until the basement is a known room (Essentials 8e, Ch. 14–15; NFPA 1010 (2024) JPR area for below-grade fires). The fresh crew mattered too — forty-minute crews read glow generously; fresh eyes read it plain.",
          },
          {
            action: "Flow water down the interior stairs and through the kitchen floor's openings until the glow dies",
            rationale: "Water on the glow from above protects everyone and reaches a fire nobody has to descend to.",
            read: "missed",
            consequence: "Water and steam fill the basement; the glow dies. At overhaul the basement holds a drowned storage room, a ruined furnace — and a chase fire that the water pushed sideways into the wall void, found smoldering an hour later by a crew that trusted the dark.",
            afterText: "Refused — the strip's blind-water lesson wearing the basement's clothes. Unread water into an unseen space doesn't extinguish so much as relocate and conceal. Read first, from ground that isn't the fire's chimney, then water with eyes on it.",
          },
          {
            action: "Close the basement door, note the glow as reflection in the report, and take the assignment to overhaul upstairs",
            rationale: "The upstairs fire is out; glow through old glass is reflection until it proves itself.",
            read: "missed",
            consequence: "At 0310 the house rekindles from the basement chase — nobody is hurt, the family is at a neighbor's, and the rekindle report writes the sentence this call tried not to hear: the glow was fire, announced, and unpriced.",
            afterText: "Refused, and the cheapest refusal on the board: the situation stated an unconfirmed glow under a worked fire, and the call resolved the uncertainty by naming it benign in a report. Uncertainty at a basement door gets a read, a crew, and ten minutes — or it gets a rekindle. The doctrine knows no third ending.",
          },
        ],
      },
    ],
    sourceLine: "Authored scenario — staged for the founder's accuracy pass; serves nothing until it lands.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "cs-s3",
    title: "The Arterial, Two Cars — entrapment, fuel, and a bicycle",
    desk: "FF company-level — first-due engine officer, MVC",
    dispatch: "1730 hrs, rush hour. Two-car MVC on the arterial at the light: one driver entrapped, fuel leaking, traffic backing up both directions.",
    oddFact: "A bicycle lies in the debris field between the cars — bent, recent, and belonging to nobody either driver will claim.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><path d=\"M30 110 H370 M30 190 H370\" stroke=\"#5A6570\" stroke-width=\"2\" stroke-dasharray=\"10 8\"/><rect x=\"90\" y=\"128\" width=\"86\" height=\"42\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"2.5\" transform=\"rotate(-8 133 149)\"/><rect x=\"230\" y=\"136\" width=\"86\" height=\"42\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"2.5\" transform=\"rotate(5 273 157)\"/><circle cx=\"203\" cy=\"205\" r=\"10\" fill=\"none\" stroke=\"#B3271E\" stroke-width=\"2.5\"/><circle cx=\"221\" cy=\"212\" r=\"10\" fill=\"none\" stroke=\"#B3271E\" stroke-width=\"2.5\"/><path d=\"M150 235 q30 10 60 2\" fill=\"none\" stroke=\"#5A6570\" stroke-width=\"2\"/>",
    beats: [
      {
        id: "s3-b1",
        title: "Beat 1 — Position",
        situation: "Your engine is first in, uphill of the wreck, rush-hour traffic still moving past the scene on the open side. One sedan is folded around its driver; the other's driver stands on the shoulder, talking. Fuel sheets slowly across your lane toward a storm drain fifty feet downhill.",
        options: [
          {
            action: "Park fend-off and put the whole crew straight onto the entrapped driver — tools out, extrication started",
            rationale: "The driver's clock is the one that matters; traffic and fuel are the second engine's problems when it arrives.",
            read: "thin",
            consequence: "Extrication starts ninety seconds sooner. It also starts with cars still threading past the crew's backs — and a delivery van's mirror misses a firefighter by a foot before the traffic stop finally gets set.",
            afterText: "Pushback. The driver's urgency was real, and it still doesn't reorder the scene: an unprotected work area converts rescuers into the next extrication, and the fuel reached the drain while the tools were coming off the rig. Ninety seconds bought at that price is the most expensive time on the arterial.",
          },
          {
            action: "Park on the shoulder past the wreck so the engine is out of traffic's way, and work from the downhill side",
            rationale: "Keeping the engine clear keeps the road open and the rig safe for the next call.",
            read: "missed",
            consequence: "The crew works with live traffic at its back and downhill of a fuel sheet that is now between them and their own engine. The second engine's officer spends her first minute re-fixing the scene instead of joining it.",
            afterText: "Refused. The engine is the crew's shield and its toolbox; parking it out of the way removes both, and downhill of a fuel spill is the one position the situation itself argues against. 'Out of the way' is where apparatus goes when the scene is over.",
          },
          {
            action: "Hold the whole crew at the engine until police arrive to own the traffic problem",
            rationale: "Traffic control is law enforcement's role; fire crews working in a live lane is how firefighters get struck.",
            read: "missed",
            consequence: "Police are nine minutes out. The crew watches the fuel reach the absorbent-less drain and the entrapped driver's BP cuff cycle twice before anyone touches the car. The scene's clocks all ran; none of them waited for a role boundary.",
            afterText: "Refused. Role boundaries describe who usually does a job, not who may start it when the job is on fire's clock. Cones, a fend-off rig, and a stopped lane are fire-service tools precisely for the minutes before police arrive — the doctrine of the blocked lane is older than the mutual-aid agreement.",
          },
          {
            action: "Park the engine fend-off across the working lanes uphill, put the crew to a full traffic stop on the open side, and send one member straight to the drain with absorbent before anything else moves",
            rationale: "The scene's three clocks are traffic, fuel, and the entrapped driver — in that order, because the first two can create new patients faster than the third can be helped.",
            read: "held",
            consequence: "Traffic stops cold at the cone line. The drain gets its absorbent dam with fuel still ten feet short of it. The extrication crew starts work on a scene that has stopped getting worse.",
            afterText: "Credit. Scene control is the first medical intervention at an MVC: a fend-off position, a real traffic stop, and the fuel treated as the second incident it is — bound for a waterway on a clock of its own (NFPA 1010 (2024) JPR areas for roadway operations and hazardous materials awareness; Essentials 8e, Ch. 24–25). The bicycle, note, was priced by nobody yet — the after-action will come back to it.",
          },
        ],
      },
      {
        id: "s3-b2",
        title: "Beat 2 — The fuel and the cut",
        situation: "Extrication is underway — doors next, then a dash roll. The absorbent dam is holding the fuel short of the drain, but the leak hasn't stopped: the sedan's tank is torn, and the sheet is deepening around the car's downhill side, where your cutters are working.",
        options: [
          {
            action: "Pause extrication for two minutes while the crew dikes and plugs the leak completely",
            rationale: "Sparks and a growing fuel sheet are a bad combination; a fully stopped leak makes the rest of the job safe.",
            read: "thin",
            consequence: "The leak stops. So did the extrication — for two minutes that the medic, watching the driver's pressure trend, will describe later as the longest of the call. The driver survives them; the after-action still counts them.",
            afterText: "Pushback. The hazard instinct was right and the sequencing spent the patient: a protection line and a geometry change control the ignition risk WHILE the plug crew works, which is what 'parallel' means. Pausing a time-critical extrication to perfect a hazard that was already dammed is caution misaddressed.",
          },
          {
            action: "Push on with the extrication exactly as planned — the fuel is gasoline on asphalt, it hasn't lit yet, and speed is the treatment",
            rationale: "Every minute of entrapment costs the driver more than a theoretical ignition costs anyone.",
            read: "missed",
            consequence: "A cutter's spark shower finds the sheet's edge. The flash is small and the protection line — never charged — isn't there; a firefighter's turnout leg takes the flame and the extrication stops for a burned rescuer.",
            afterText: "Refused, and the consequence is the textbook's own: 'hasn't lit yet' is a description of every fuel fire one second before it lights. The sheet, the sparks, and the uncharged line are the three ingredients the held call separates. Speed is a treatment; it is not the only one on the truck.",
          },
          {
            action: "Keep extrication moving under a charged protection line, stop the leak at the tank with a plug, and rotate the cutting to the uphill side away from the sheet",
            rationale: "Three controls at once: the line prices ignition, the plug prices the source, and the geometry moves the sparks away from the fuel — none of them costs the driver his extrication.",
            read: "held",
            consequence: "The plug slows the leak to a weep, the line stands charged and unneeded, and the doors come off from the uphill side. The driver's extrication never paused — it just moved out of the fuel to do its work.",
            afterText: "Credit — hazard control as a parallel system, not a sequence: source, ignition, and exposure each got a control, and the rescue never waited on any of them (Essentials 8e, Ch. 25, vehicle extrication and fuel hazards; NFPA 1010 (2024) hazmat-operations awareness area). The charged line is the tell of a well-run scene: present, priced, and never fired.",
          },
          {
            action: "Foam the whole work area down before another cut is made, driver and all",
            rationale: "A foam blanket ends the vapor question entirely — one application and the fuel stops being a clock.",
            read: "missed",
            consequence: "The blanket goes down over the sheet — and over the medic's access, the driver's airway position, and every handhold the extrication crew needs. The cut resumes on foam-slicked steel, slower than the leak ever made it.",
            afterText: "Refused. Foam is the right agent applied to the wrong map: it prices the vapor and ignores the patient inside the blanket's footprint. Control the source, protect with a line, move the sparks — the blanket is for the spill that has no one trapped on top of it.",
          },
        ],
      },
      {
        id: "s3-b3",
        title: "Beat 3 — The faster way out",
        situation: "The driver's pressure is falling; the medic wants him out in minutes, not tens of minutes. The planned door-and-dash sequence has maybe twelve minutes left in it. The roof flap — cutting the roof and folding it — could open a way in four, but it commits the whole crew, ends the careful sequence, and the driver is pinned at the legs, not the chest.",
        options: [
          {
            action: "Take the roof flap immediately — the medic said minutes matter, and four beats twelve",
            rationale: "When the medic calls for speed, speed is the order; deliberation is a luxury the pressure reading doesn't allow.",
            read: "thin",
            consequence: "The flap opens in four minutes as promised — into a driver whose legs are still pinned by the dash the flap didn't move. Extrication completes at thirteen minutes, two slower than the abandoned sequence, with a crew that has now cut everything it can cut.",
            afterText: "Pushback. The urgency was honored and the geometry wasn't: the pin was at the legs, and the flap addresses the roof. The medic asked for time; the question the held call asks — time for WHAT — would have priced the flap against the actual entrapment in one sentence.",
          },
          {
            action: "Ask the medic one question — what does his care need in the next four minutes that the current sequence denies him — then decide the flap on his answer, not on the clock alone",
            rationale: "The extrication plan serves the patient's care, so the change gets priced by the care it buys: access for treatment now may beat extraction four minutes sooner.",
            read: "held",
            consequence: "The medic's answer: IV access and a collar check — both reachable through the opened door space in the current sequence. The door-and-dash finishes at eleven minutes with a packaged, treated driver; the flap stays uncut and the roof stays a roof.",
            afterText: "Credit. 'Faster out' and 'better cared for' are different metrics, and the medic's clock measures the second: his answer showed the planned sequence was already delivering the care, making the flap a risk purchased for minutes the patient didn't need (Essentials 8e, Ch. 25 — extrication is a medical operation with tools; the officer owns the plan, the medic owns the patient's priorities, and the held call has them trade information before trading plans).",
          },
          {
            action: "Refuse the change outright — the sequence is the sequence, and mid-extrication improvisation is how patients get dropped",
            rationale: "A plan being executed by five people is not reopened because a number moved; stability is a safety feature.",
            read: "missed",
            consequence: "The sequence completes cleanly at twelve minutes — and the medic's log shows the four minutes in the middle where he could not reach the driver to treat, because nobody asked him what he needed. The driver's outcome is fine. The process note in the report is not.",
            afterText: "Refused from the rigid side: a plan that cannot be questioned is not discipline, it's choreography. The medic's falling pressure WAS new information — the officer's job is to price it, which includes the possibility that the answer keeps the plan. Refusing to ask is the same failure as obeying without asking, in the opposite uniform.",
          },
          {
            action: "Split the crew: half continues the door sequence, half starts the roof flap",
            rationale: "Both paths at once — whichever opens first wins, and no option is abandoned.",
            read: "missed",
            consequence: "Two half-crews with two tool sets work two plans on one car. The flap crew's cuts vibrate the dash the door crew is rolling; the door crew's spreaders load the roof the flap crew is standing on. The officer stops both and restarts one, behind where either would have been alone.",
            afterText: "Refused. Parallel plans on a single patient compartment are not redundancy; they are interference. One car, one plan, one officer's sequence — crews split across incidents, never across the same four square feet of wreck.",
          },
        ],
      },
      {
        id: "s3-b4",
        title: "Beat 4 — The bicycle",
        situation: "The driver is out and packaged. Police are walking the scene for their diagram — and an officer calls out from behind the second car: a man in cycling kit, conscious, lying in the shadow side where the embankment drops off, helmet cracked. He has been there the whole call. Nobody's count ever included him.",
        options: [
          {
            action: "Send the second engine's medic crew to him now, open a second patient track, and re-run your own size-up of the entire scene perimeter out loud with the incoming officer",
            rationale: "A found patient resets the scene's count to unknown: the perimeter gets searched as a primary, and the handoff names the miss so the next officer inherits the lesson with the incident.",
            read: "held",
            consequence: "The cyclist has a broken femur and forty minutes of shock — survivable, and found. The perimeter re-run finds nothing else. In the hot wash, the bicycle gets said out loud by three different people who all saw it and all priced it at zero.",
            afterText: "Credit for the recovery, and the beat's real price is the after-action itself: the odd fact was on the opening card — a bicycle belonging to nobody — and the whole fireground walked past it for forty minutes (the size-up discipline the Desk teaches as the First Five Minutes: the fact that doesn't fit is a tasking, not a curiosity). The held call does the two things that remain: treats the patient and converts the miss into the crew's permanent furniture by naming it in the open.",
          },
          {
            action: "Treat the cyclist with your own crew and quietly add him to the patient count for the reports",
            rationale: "He's found and being treated; the paperwork will show two patients and the response will read correctly.",
            read: "thin",
            consequence: "The cyclist is treated well and transported. The reports are accurate. And the next crew this officer runs walks past its own bicycle someday, because the miss was filed as a count instead of examined as a lesson.",
            afterText: "Pushback. The care was right; the accounting of the LESSON was thin. A miss that is documented but never examined is a miss scheduled to repeat — the after-action exists for exactly this beat, and quiet paperwork walks straight past it.",
          },
          {
            action: "Hand the cyclist to police to manage until the medic unit frees up — your crews are committed to the driver and the scene",
            rationale: "One patient was the assignment; a found second patient in police view can wait his turn in the queue.",
            read: "missed",
            consequence: "Police are not a medical queue. The cyclist waits eleven more minutes behind a role boundary while a shock patient cools in a ditch — and the incident's second transport leaves an hour after its injury was discovered.",
            afterText: "Refused. A found patient is a patient of the scene he was found in, full stop; 'not my assignment' is not a triage category. The second engine was on the ground with a medic crew standing in rehab — the resources existed and only the claim was missing.",
          },
          {
            action: "Conclude the scene once the cyclist is transported — the count is now settled and the call is complete",
            rationale: "Two patients found and treated, wreck cleared, reports written: the incident has ended the way incidents end.",
            read: "missed",
            consequence: "Two months later, on a different arterial, the same officer's crew walks past a stroller at a wreck's edge for six minutes before somebody prices it. Nothing was wrong with this crew's hands. The lesson was never installed, so the pattern repeated on schedule.",
            afterText: "Refused. An incident whose central lesson goes unexamined is not complete; it is merely over. The perimeter re-run and the spoken handoff are cheap, and they are the difference between a crew that had a miss and a crew that learned from one. The bicycle was the shift's first fact. The after-action makes it the last word.",
          },
        ],
      },
    ],
    sourceLine: "Authored scenario — staged for the founder's accuracy pass; serves nothing until it lands.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "cs-s4",
    title: "The Board and the Bay — a station morning",
    desk: "FF company-level — the oncoming shift",
    dispatch: "0645 hrs. Shift change. You are oncoming on the engine; the off-going crew is finishing their checks, coffee is on in the day room, and the shift starts the way every shift starts — at the board.",
    oddFact: "The board shows a swap — a relief firefighter covering the rescue seat — but the swap line carries no officer's initials. As posted, nobody has actually approved who is riding today.",
    vb: "0 0 1920 1280",
    art: "<image href=\"/lab/scenes/crew-shift-day-room.webp\" x=\"0\" y=\"0\" width=\"1920\" height=\"1280\"/>",
    beats: [
      {
        id: "s4-b1",
        title: "Beat 1 — The Board",
        situation: "The whiteboard carries the day: the roster with its uninitialed swap · a 1000 hrs hoseline drill · the rescue flagged OUT OF SERVICE for a 0900 preventive maintenance. The off-going firefighter, coat over his arm on his way out, confirms the rescue is in quarters, clean and fueled. (Channel conformed Nov 11, 2026 on CD's plate read: the fact originally rode a sightline through the bay door that the Day Room plate does not establish; it now arrives as testimony — which Beat 1's held call then verifies at the board with the officer.) The corkboard holds one more card: yesterday's after-action note, still up — 'cylinder count off by one on the spare rack.'",
        options: [
          {
            action: "Stop at the board and reconcile it with the off-going officer before anything else moves.",
            rationale: "Accountability is the shift's first fact; a roster nobody approved is a PAR waiting to be wrong.",
            read: "held",
            consequence: "The officer confirms the swap was approved by phone and initials it in front of you; the rescue's PM is real — it leaves at 0900, which changes the drill plan. Two minutes spent, the day now true.",
            afterText: "The board is the shift's contract. Reconciling it first is not administration — it is the accountability system starting the day accurate (the same discipline ff2-101 rides at tactical benchmarks, applied at 0645).",
          },
          {
            action: "Ride the day as posted and square the initials at the drill.",
            rationale: "",
            read: "thin",
            consequence: "The swap was in fact approved — but you ride the morning's first call not knowing that, and the rescue's 0900 departure takes the drill by surprise.",
            afterText: "",
          },
          {
            action: "Boards are the officer's business; head straight for the rig check.",
            rationale: "",
            read: "missed",
            consequence: "At 0830 the tones drop and the seat count is argued at the rig door — thirty seconds of accountability bought at the worst price.",
            afterText: "",
          },
          {
            action: "Announce the uninitialed swap to the whole floor so everyone knows.",
            rationale: "",
            read: "thin",
            consequence: "Everyone now knows a thing that turns out to be approved — and the relief starts his shift publicly questioned over a paperwork gap that wasn't his.",
            afterText: "",
          },
        ],
      },
      {
        id: "s4-b2",
        title: "Beat 2 — The Bay",
        situation: "Your riding position's pack hangs on the engine. Pre-use check: the cylinder gauge reads well short of full, and the PASS on your coat gives no chirp when you run its check. The off-going firefighter shrugs: 'It was fine yesterday.'",
        options: [
          {
            action: "Tag the pack out of service, pull the spare, and put the defect in writing through the reporting process now.",
            rationale: "The pre-use inspection exists to find exactly this (ff1-044), a PASS that won't sound is a locator that won't locate (ff1-040), and a defect found on checks is reported in writing so it is routed for repair (ff2-149).",
            read: "held",
            consequence: "The spare seats in two minutes; the written report starts the repair clock before the first call instead of after the first failure.",
            afterText: "Three citations, one motion: inspect, tag, write it. 'Fine yesterday' is not an inspection result.",
          },
          {
            action: "Swap the cylinder from the spare rack and mention it at coffee.",
            rationale: "",
            read: "thin",
            consequence: "You ride with air — and the rack count that yesterday's note already flagged is now off by your swap too, undocumented. The PASS still doesn't chirp; nobody wrote that down either.",
            afterText: "",
          },
          {
            action: "Hang it back. One short cylinder will last one fire.",
            rationale: "",
            read: "missed",
            consequence: "The morning's first working fire prices the sentence: low-air where the plan assumed full, and a PASS question nobody can answer.",
            afterText: "",
          },
          {
            action: "Top the cylinder off the cascade and leave the pack in service.",
            rationale: "",
            read: "thin",
            consequence: "Full gauge, open questions: the PASS fault rides unreported, and a cylinder that lost air overnight got refilled instead of investigated.",
            afterText: "",
          },
        ],
      },
      {
        id: "s4-b3",
        title: "Beat 3 — The Day Room",
        situation: "Coffee. The relief covering the rescue seat — the man from the uninitialed swap — mentions, easy as weather, that a new prescription 'makes me a little drowsy for the first hour or two, but I'm good.' The tones have not dropped yet.",
        options: [
          {
            action: "Take him aside privately, then walk it to the officer now — before the tones, not at them.",
            rationale: "Fitness for duty is the officer's call to make with the facts; yours is to get the facts there privately and early. The board's accountability includes the crew's state, not only its names.",
            read: "held",
            consequence: "The officer and the relief work it out at 0730 with options open — duties adjusted or the seat re-covered; the man is thanked for saying it out loud, which is why the next man will.",
            afterText: "The read rewards the channel, not the outcome: private, prompt, routed to the authority. A culture that prices honesty buys silence next time.",
          },
          {
            action: "Keep an eye on him yourself all shift.",
            rationale: "",
            read: "thin",
            consequence: "You have appointed yourself a monitoring system with no authority behind it — and at a working call, your attention is owed elsewhere.",
            afterText: "",
          },
          {
            action: "His body, his call. Laugh it off.",
            rationale: "",
            read: "missed",
            consequence: "The drowsy hour and the first call arrive together, as they were always going to.",
            afterText: "",
          },
          {
            action: "Tell him to go home — you're not riding with him like that.",
            rationale: "",
            read: "thin",
            consequence: "Right instinct, wrong authority: the seat is now uncovered by your order, the officer learns it third-hand, and a medical matter was handled as a verdict instead of a report.",
            afterText: "",
          },
        ],
      },
      {
        id: "s4-b4",
        title: "Beat 4 — The Close",
        situation: "The maintenance crew arrives for the rescue, on schedule — because the board said so and today the board was true. The officer asks for your morning in one pass: what did the shift inherit, and what's already moving?",
        options: [
          {
            action: "Report the morning whole: the board reconciled and initialed · the pack tagged with its written report in the system and the spare seated · the crew question decided by the officer before the tones.",
            rationale: "Readiness is not the absence of problems — it is every problem found, owned, and routed before the first call.",
            read: "held",
            consequence: "The officer takes the report in one breath and the shift steps into the day with nothing hidden in it.",
            afterText: "Four beats, one doctrine: the shift that starts true can be trusted at speed. The board, the gear, the crew, the report — that is the whole of readiness, and all of it happened before 0900.",
          },
          {
            action: "Report the pack and the board; leave the crew matter out — the officer already knows.",
            rationale: "",
            read: "thin",
            consequence: "A report with a hole in it teaches the officer to ask twice next time — the one-pass close only works whole.",
            afterText: "",
          },
          {
            action: "'Quiet morning.' Wave the PM crew in.",
            rationale: "",
            read: "missed",
            consequence: "Three open threads go underground at once; the next crew inherits them at tones, not at coffee.",
            afterText: "",
          },
          {
            action: "Report the defects but pin Beat 1 on the off-going officer's paperwork.",
            rationale: "",
            read: "thin",
            consequence: "Facts right, framing wrong: the report becomes a complaint, and the reconciliation your own first call produced is spent as blame.",
            afterText: "",
          },
        ],
      },
    ],
    sourceLine: "Composed at the Division desk on P&D's Crew Shift scope ruling (Nov 11, 2026): board postings as truth-layer data over CD's blank-by-design boards; gear-state reads keyed to the banks' PLI-checked leaves (ff1-044 · ff1-040 · ff2-149); citations at the estate's staged granularity (NFPA 1010 (2024) JPR areas · IFSTA Essentials 8e). Staged for PLI verification and the founder's accuracy pass; serves before neither.",
    provenance: CS_S4_PROVENANCE,
  },
];
