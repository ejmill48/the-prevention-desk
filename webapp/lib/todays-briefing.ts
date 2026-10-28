/**
 * Today's Briefing — the rotating education library (Mental Health
 * Briefing, Stage 1, D-4). Content module in the estate's
 * metadata-in-data pattern: every briefing carries the Phase 13
 * review metadata in data, not in prose memory.
 *
 * SCOPE (fork Option B, ruled Oct 22, 2026 — LIVE): Stage 1 publishes
 * only no-treatment-claim content. Every briefing below is education,
 * framing, or navigation. Briefing topics from the master prompt's
 * Phase 3 list that carry clinical character (trauma responses,
 * burnout warning signs, post-incident stress management, sleep
 * recovery, when to seek professional support, recognizing cumulative
 * stress) are NOT in this library. Their disposition is SETTLED, not
 * pending: the clinician-review route was closed NO-PAY by Eric's
 * ruling of Oct 23, 2026 (19:51–19:57 PDT, via the seat — "We aren't
 * paying for someone for this"), and the held set was dispositioned
 * in files/Mental Health Briefing - Reframe or Drop Report -
 * 2026-10-23.md — the six topics reframed as peer-support Today's
 * Briefings, their clinical halves dropped. The reframed set PASSED
 * Eric's accuracy pass Oct 25, 2026 (9/9 with the Critical Incident
 * navigation card, the leadership piece, and W7 block 3 navigation-
 * only — packet: files/Accuracy Packet - MHB Survivors -
 * 2026-10-25.md) and stages for build behind the gate. No fork A/C
 * route is open; do not re-derive one.
 *
 * REVIEW STATE: these items are built in the TEST ENVIRONMENT under
 * Eric's Stage 1 approval. Status in data says so. Publication still
 * requires Eric's Gate 1 pass like all Briefing copy, and nothing in
 * this module claims clinical review or validation.
 *
 * ROTATION: deterministic by UTC date (day count mod library size).
 * No storage, no personalization, no server writes — the same date
 * shows every reader the same briefing, and the full library is
 * always browsable. Nothing is inferred about any reader.
 *
 * BATCH 2 (Stage 2, Oct 23, 2026): four more briefings in the same
 * B-scope — education, framing, navigation only (EAP navigation ·
 * the first-year load · the calendar · what a chaplain does). The
 * held Phase 3 topic list above is unchanged: none of the six
 * clinical-character topics is in this batch, and each batch-2 item
 * carries the same no-clinical-review Phase 13 metadata, in data.
 */

export interface BriefingSource {
  label: string;
  url?: string;
}

export interface Briefing {
  slug: string;
  title: string;
  topic: string;
  audience: string;
  readMinutes: number;
  /** Short standfirst shown on the hub card and the article head. */
  standfirst: string;
  takeaways: readonly string[];
  /** Body paragraphs, in order. Plain educational prose. */
  body: readonly string[];
  sources: readonly BriefingSource[];
  related: readonly { label: string; href: string }[];
  // Phase 13 metadata spine.
  author: string;
  reviewer: string;
  clinicalReview: string;
  lastReviewed: string;
  nextReviewDate: string;
  status: string;
  version: string;
}

const META = {
  author: "The Prevention Desk",
  reviewer: "Fire-service subject-matter review (Gate 1)",
  clinicalReview:
    "Not applicable — published within the program's no-treatment-claims scope (fork Option B); no clinical review is claimed for this item.",
  lastReviewed: "2026-10-22",
  nextReviewDate: "2027-04-22",
  status: "TEST BUILD — NOT PUBLISHED",
  version: "1.0 (test build)",
} as const;

/** Batch 2 (Stage 2) carries its own review dates; scope is identical. */
const META2 = {
  ...META,
  lastReviewed: "2026-10-23",
  nextReviewDate: "2027-04-23",
} as const;

export const BRIEFINGS: readonly Briefing[] = [
  {
    slug: "supporting-a-coworker",
    title: "Supporting a Coworker: The First Conversation",
    topic: "Peer support · How to help",
    audience: "Anyone on the job who has noticed a coworker struggling",
    readMinutes: 4,
    standfirst:
      "You don't need training, a title, or the perfect words. The published guidance from 988 and AFSP comes down to a private moment, a plain observation, and listening more than you talk.",
    takeaways: [
      "Start private, start with care: name what you've noticed, in ordinary words.",
      "Listen more than you talk. Don't debate, minimize, or guilt — AFSP's guidance is explicit about all three.",
      "If you're worried about suicide, ask directly. AFSP's published guidance: asking does not put the idea in someone's head — most people are relieved someone asked.",
      "Your job is to connect, not to evaluate. Peer support, 988, and the Help Now page are the next doors — offer to walk to one of them together.",
      "Check back in afterward. One conversation opens a door; it isn't the whole fix.",
    ],
    body: [
      "Most people who get help from a coworker got it because somebody noticed a change and said something small. The 988 Lifeline publishes a page for exactly this situation — helping someone else — and its first point is that you can be the difference in getting them connected, without being a counselor and without having answers.",
      "Pick a private moment, not the apparatus floor in front of the crew. Open with care plus an observation: what you've actually seen, stated plainly. \"You've seemed different the last few shifts, and I wanted to ask how you're actually doing\" is a complete opener. Then listen. AFSP's conversation guidance is specific about what helps and what doesn't: listen to their story and let them know it's okay to struggle; don't debate the value of life, don't minimize what they're carrying, and don't use guilt — \"think of your family\" closes more doors than it opens.",
      "If what you're hearing worries you — if suicide is anywhere in the picture — ask the direct question: \"Are you thinking about suicide?\" People hesitate because they fear planting the idea. AFSP's published guidance, drawn from the research, is that asking directly will not put the idea in someone's head or push them toward action; often the person is relieved that someone cared enough to say the word first. Ask it plainly, without judgment built into the wording — not \"you're not thinking of doing something stupid, are you?\"",
      "Know the limit of your role before you start: you connect, you don't evaluate. You are not assessing how much risk someone is in, and this page will never ask you to. The connecting moves are concrete: offer to sit with them while they call your peer support team, your EAP, or 988 — and know that 988 takes calls from people worried about someone else, not only from people in crisis themselves. If you believe someone is in immediate danger, call 911. That is stated plainly because it is the plain rule.",
      "Afterward, check back in — the next shift, the next week. And take the last piece of 988's guidance seriously: supporting someone through a hard stretch can bring up difficult emotions of your own, and reaching out for support yourself is part of the same move, not a separate weakness. The Support Systems page maps the doors that exist for you, too.",
    ],
    sources: [
      { label: "988 Suicide & Crisis Lifeline — Help Someone Else", url: "https://988lifeline.org/help-someone-else/" },
      { label: "American Foundation for Suicide Prevention — #RealConvo conversation guidance", url: "https://afsp.org" },
      { label: "IAFF Behavioral Health", url: "https://www.iaff.org/behavioral-health" },
    ],
    related: [
      { label: "When a Brother or Sister Is Struggling — the full bystander page", href: "/profession/wellbeing/helping-a-brother" },
      { label: "Support Systems — peer support, CISM, EAP, chaplains", href: "/profession/wellbeing/support-systems" },
      { label: "Help Now — the crisis lines, full-size", href: "/profession/wellbeing/help-now" },
    ],
    ...META,
  },
  {
    slug: "the-drive-home",
    title: "The Drive Home: Switching From the Job to the House",
    topic: "Family & transitions",
    audience: "Responders coming off shift — and the households they come home to",
    readMinutes: 3,
    standfirst:
      "The shift ends at the station; the day doesn't. The stretch between the two — the drive, the doorway, the first half hour — is a real part of this job, and it works better when it's deliberate instead of accidental.",
    takeaways: [
      "The transition home is part of the job's load, not a personal failing — crews have managed a version of it forever.",
      "A small, repeatable ritual beats a big plan: the same few minutes, in the same order, every shift.",
      "Tell your household what your first half hour home looks like. A named pattern stops being a mysterious one.",
      "If the drive home stops working as a reset — if you arrive as wound up as you left — that's information, and the Support Systems page is the next door, not a verdict.",
    ],
    body: [
      "Ask around any station and you'll hear versions of the same thing: the call that comes home with you isn't always the worst one — it's the one still running in your head during dinner. Households feel it as the after-shift quiet: the responder is physically present and somewhere else entirely. Naming that pattern is most of the work. It is a known feature of this job's shape — long stretches of vigilance ending at a front door — and the fire service's family resources, like the NVFC's Share the Load program, exist for responders and their families together, precisely because the job's weight doesn't clock out.",
      "What experienced crews describe is rarely a system; it's a ritual small enough to survive a bad night. The drive itself used deliberately — a route, a playlist, one phone call. Changing out of the uniform before walking in, where that's possible. A defined first half hour: shower, food, then people. The content matters less than the repetition — a ritual is a signal you give yourself and your household that the mode is switching, and signals work because they're the same every time.",
      "The household half of this is communication, and it goes both directions. A partner who knows \"the first half hour he's quiet, then he's back\" reads the quiet correctly; a partner who doesn't know reads it as distance. Say the pattern out loud once, on a good day, and it stops needing to be guessed at. Families carry this job too — the Families page in this section is written for them directly, and it's worth knowing it's there.",
      "One honest limit: a ritual is logistics, not treatment, and this briefing doesn't pretend otherwise. If the transition keeps failing — if home stops feeling like the other place at all — that's not a ritual problem, and the answer isn't a better playlist. It's one of the doors on the Support Systems page, which exist for exactly that. Using them early is what the strong version of this job looks like.",
    ],
    sources: [
      { label: "NVFC — Share the Load program (resources for responders and their families)", url: "https://www.nvfc.org/help" },
      { label: "First Responder Center for Excellence", url: "https://www.firstrespondercenter.org" },
    ],
    related: [
      { label: "For Families — the page written for your household", href: "/profession/wellbeing/families" },
      { label: "Support Systems — peer support, CISM, EAP, chaplains", href: "/profession/wellbeing/support-systems" },
      { label: "Resource Directory — the verified shelf", href: "/profession/wellbeing/resources" },
    ],
    ...META,
  },
  {
    slug: "routines-that-survive-shift-work",
    title: "Building Routines That Survive Shift Work",
    topic: "Daily life on the job",
    audience: "Anyone whose calendar is built around a rotation",
    readMinutes: 3,
    standfirst:
      "Clock-based routines are designed for people who work banker's hours. On a 24-hour rotation, the routine that survives is the one anchored to the shift instead of the clock — and small enough to survive a bad night.",
    takeaways: [
      "Anchor to the shift, not the clock: \"after shift\" and \"the morning of a workday\" survive rotations; \"at 7 a.m. daily\" doesn't.",
      "Keep the count low: two or three anchors you actually keep beat a page of intentions.",
      "Protect the inputs you control — food in the house, gear ready, the standing plan with your people — so a rough shift doesn't cascade.",
      "Expect off-day drift and plan for it instead of treating it as failure; the rotation is the terrain, not an excuse.",
    ],
    body: [
      "Most routine advice assumes a life that repeats daily. Shift work doesn't repeat daily — it repeats every three days, or four, or on a Kelly cycle, with nights that range from quiet to wall-to-wall. A routine pinned to clock times (\"run at 6, read at 9, lights out at 10:30\") gets demolished by the first busy 24, and the demolition gets misread as a discipline problem. It isn't one. The routine was built for a different job.",
      "The version that survives is anchored to the shift itself. \"After a shift, before anything else: eat something real and get horizontal if the night was long.\" \"On the morning of a workday: bag packed, food handled, one thing at home taken care of.\" Anchors attach to events that always happen — shift start, shift end, the first full day off — instead of hours that mean something different every day of the rotation. Two or three anchors, kept almost always, do more than a comprehensive system kept until the first bad week.",
      "The other half is inputs: the things a rough shift destroys first are the ones that were never staged. Food in the house before the rotation starts. The workout that fits in twenty minutes at the station or the garage, because the ninety-minute version silently requires a good night that may not come. The standing arrangements with your people — who handles what on shift days — made explicit on a calm day instead of renegotiated at midnight. None of this is complicated; all of it is load-bearing precisely because it's boring.",
      "A limit, stated plainly: this is practical education about organizing a working life, drawn from how the fire service's own organizations talk to their members about sustainable routines — it is not health treatment, and it doesn't diagnose anything. When the problem stops being logistics — when sleep, mood, or the job itself stops recovering between shifts no matter how the routine is built — that's the territory of the Support Systems page and the directory, and those doors are the right next step.",
    ],
    sources: [
      { label: "NVFC — Share the Load program", url: "https://www.nvfc.org/help" },
      { label: "First Responder Center for Excellence", url: "https://www.firstrespondercenter.org" },
      { label: "IAFF Behavioral Health", url: "https://www.iaff.org/behavioral-health" },
    ],
    related: [
      { label: "The Job and Your Mind — the normalizing explainer", href: "/profession/wellbeing/job-and-mind" },
      { label: "Support Systems — peer support, CISM, EAP, chaplains", href: "/profession/wellbeing/support-systems" },
      { label: "Resource Directory — the verified shelf", href: "/profession/wellbeing/resources" },
    ],
    ...META,
  },
  {
    slug: "how-this-directory-works",
    title: "How This Directory Works: Verified, Not Endorsed",
    topic: "Using this section",
    audience: "Anyone using the Resource Directory",
    readMinutes: 2,
    standfirst:
      "The directory in this section is short on purpose. Every entry was checked against the organization's own page before it was listed, and a listing means the information checked out — not that anyone is endorsing anyone.",
    takeaways: [
      "Every entry was verified against the organization's own published page — what it is, who it's for, how to reach it.",
      "\"Listed\" means the facts were accurate when checked. It is not an endorsement, and the Desk has no affiliation with the organizations listed.",
      "Entries are re-verified on a regular cadence. A listing that can't be re-verified comes down rather than lingering as a maybe.",
      "Found something out of date? A note to HereToHelp@thepreventiondesk.com is the fastest fix there is — corrections go to the front of the line.",
    ],
    body: [
      "A directory of mental-health resources has one job: when somebody finally decides to use it — often not on their best day — the number has to be right and the description has to be honest. So the rule for this shelf is strict: an entry gets listed only after its details are checked against the organization's own page, and any entry that fails verification at checking time is cut, not carried as a maybe. A shorter directory of real entries beats a longer one of guesses, every time.",
      "The second rule is about what a listing means. It means the facts checked out on the day they were checked. It does not mean the Desk endorses the organization, works with it, or receives anything from it — the standing line on the directory page says it in full: listing is information, not endorsement, and the Desk has no affiliation with these organizations unless stated, and none is stated. If that ever changes for any entry, the entry will say so on its face.",
      "Directories rot quietly — numbers change, programs move, pages disappear. So entries here are re-verified on a regular cadence, and a listing that can't be re-verified is removed until it can. If you find something wrong before a re-check does — a dead link, a changed number, a program that's moved — writing to HereToHelp@thepreventiondesk.com is genuinely the fastest fix; corrections to this shelf go to the front of the line.",
    ],
    sources: [
      { label: "The Prevention Desk — Resource Directory (this section)", url: "/profession/wellbeing/resources" },
    ],
    related: [
      { label: "Resource Directory — the verified shelf", href: "/profession/wellbeing/resources" },
      { label: "Help Now — the crisis lines, full-size", href: "/profession/wellbeing/help-now" },
    ],
    ...META,
  },
  {
    slug: "your-eap-explained",
    title: "Your EAP, Explained: The Benefit Nobody Briefs",
    topic: "Support systems · Navigation",
    audience: "Anyone whose department or employer offers an Employee Assistance Program — which is most of the job",
    readMinutes: 3,
    standfirst:
      "Most responders already have an EAP and have never been told what it actually is. Programs describe themselves the same way almost everywhere: a free, confidential benefit — for you and your household — that starts with one phone call and needs nobody's permission.",
    takeaways: [
      "An EAP is a benefit you already have, not a program you get sent to. Nobody refers you and nobody approves you — you call, that's the whole process.",
      "EAPs describe their sessions as free to the employee — a set number per issue, typically — and the coverage usually extends to members of your household, not just you.",
      "Confidentiality, as the programs publish it: what you say is not reported to your employer with your name on it. The stated limits are the ones every program prints — safety emergencies and what the law requires.",
      "The number lives in ordinary places: the back of an insurance card, the HR or intranet page, a poster in the station, your union hall. Finding it on a calm day is the whole trick.",
      "An EAP is a door, not a destination — it connects you onward to longer-term help when that's what's needed, and the first call commits you to nothing.",
    ],
    body: [
      "Ask a room of firefighters what their EAP covers and the honest answer is usually a shrug. That is not the room's failure. EAPs — Employee Assistance Programs — are the least-briefed benefit in the fire service: they arrive in a new-hire packet, get a line in a handbook, and are rarely mentioned again until somebody is already in trouble. So here is the briefing that should have happened, drawn from how the programs describe themselves.",
      "An EAP is a benefit purchased by your employer and offered to you at no cost. Its published shape is consistent across departments and employers: a phone number, staffed around the clock, where a first conversation assesses what you need and connects you to it — commonly a set number of counseling sessions with a licensed professional near you, at no charge, with the option to continue through your insurance afterward. The household point matters and households miss it: EAPs typically extend to the people who live with you. The spouse carrying the shifts' weight at home is usually inside this benefit already.",
      "The question everyone actually asks is whether the department finds out. What the programs publish — and the Support Systems page in this section states the same discipline — is that your employer receives usage in aggregate: how many people called, in general terms. Not names, not topics, not session content. The limits are printed by every program and are the ones you would expect: if someone is in immediate danger, safety comes first, and disclosures the law requires are made. A program that will not state its confidentiality terms in writing is a program to ask harder questions of — yours will state them; read them on a calm day and you will know exactly where the walls are before you ever need the room.",
      "Using it requires no chain of command. You do not ask your officer, notify your battalion, or explain yourself to anyone — in the programs' own descriptions, self-referral is the normal front door. The practical problem is only ever finding the number at the moment you want it, which is why the last move in this briefing is a calm-day one: find yours now — insurance card, HR page, station poster, union hall — and put it in your phone, and in your support plan if you keep one. People do not rise to the occasion of a bad night; they use the number they can find.",
    ],
    sources: [
      { label: "IAFF Behavioral Health", url: "https://www.iaff.org/behavioral-health" },
      { label: "Support Systems — how this section describes EAPs (this section)", url: "/profession/wellbeing/support-systems" },
    ],
    related: [
      { label: "Support Systems — peer support, CISM, EAP, chaplains", href: "/profession/wellbeing/support-systems" },
      { label: "Your Support Plan — put the number where future-you can find it", href: "/profession/wellbeing/support-plan" },
      { label: "Resource Directory — the verified shelf", href: "/profession/wellbeing/resources" },
    ],
    ...META2,
  },
  {
    slug: "the-first-year",
    title: "The First Year: Carrying the Process and the Probation",
    topic: "Getting started · The process",
    audience: "Candidates, recruits, and probationary members — and the people waiting at home with them",
    readMinutes: 4,
    standfirst:
      "The first year of this job is a load of its own kind — testing cycles, the academy, probation, money, and a household reorganizing around all of it. The load is structural, not a verdict on you, and every door in this section opens for you before you have a crew of your own.",
    takeaways: [
      "The early load is structural: applications, tests, the academy, probation, new finances, a new schedule — it lands on everyone who makes it, not just on people who struggle.",
      "You do not need a badge number to use what's in this section. The crisis lines, the directory, and the national programs answer the person who calls — nobody checks a credential at this door.",
      "Probation feels like surveillance because evaluation is literally the job that year. Being watched is the structure, not evidence that you are failing it.",
      "Your household is in the process too. The Families page and its companion were written for the people reorganizing their lives around your first year, and the EAP typically covers them already.",
      "Build the calm-day habits early: know your EAP number, know your station's peer support contact, and keep one person outside the process who you talk to plainly.",
    ],
    body: [
      "Nobody briefs you on the weight of getting this job, because the process is built out of pieces that each look manageable: an application, a written test, a physical, an interview, a list, a wait. Stacked, they are a year or more of structured uncertainty — income spent on tests and travel, birthdays missed for academy dates that move, a life organized around a ranking that can stall without explanation. Then the academy. Then probation, where every shift is an evaluation and everyone senior is watching on purpose. People who thrive in this year and people who barely hang on describe the same load; the difference is rarely toughness.",
      "Two things are worth knowing before the hard stretch, not during it. The first is that the support systems of this job do not start at your swearing-in. The crisis lines answer candidates. The national programs in the Resource Directory — the NVFC's Share the Load, the First Responder Center for Excellence, the IAFF's behavioral health pages — are published for the fire service community and the people standing next to it, and the Help Now page in this section carries the full set with no door check at all. Struggling during the process is not a disqualification anyone is scoring; it is the most predictable part of the process.",
      "The second is that evaluation is the structure of a probationary year, not a message about you. Probation exists to watch; instructors watch because that is the assignment, and a quiet, watched shift is usually a successful one. The candidates and rookies who wear the year best treat it like weather — real, worth dressing for, not personal. What is personal, and worth doing deliberately, is the small architecture around the year: one person outside the process who hears the unfiltered version, your EAP number in your phone (most departments extend it from day one, and it typically covers your household), and a plan at home that was made on a calm day.",
      "Your household is carrying a version of this year too — the reorganized holidays, the tight money, the partner answering 'so when will we know?' at every family gathering. The Families pages in this section were written for them, including the companion page on schedules and seasons, and the drive-home briefing in this library is the one experienced crews pass to rookies first. The first year ends. What you build during it — the numbers in your phone, the person you talk to, the household plan — is the kit you will hand to somebody else in a few years, exactly the way it should have been handed to you.",
    ],
    sources: [
      { label: "NVFC — Share the Load program", url: "https://www.nvfc.org/help" },
      { label: "First Responder Center for Excellence", url: "https://www.firstrespondercenter.org" },
      { label: "IAFF Behavioral Health", url: "https://www.iaff.org/behavioral-health" },
    ],
    related: [
      { label: "For Families — the page written for your household", href: "/profession/wellbeing/families" },
      { label: "The Drive Home — the briefing crews pass to rookies first", href: "/profession/wellbeing/todays-briefing/the-drive-home" },
      { label: "Help Now — the crisis lines, full-size", href: "/profession/wellbeing/help-now" },
    ],
    ...META2,
  },
  {
    slug: "hard-dates",
    title: "Hard Dates: Anniversaries, Holidays, and the Calendar Nobody Chooses",
    topic: "Family & the calendar",
    audience: "Responders and their households, planning a year that includes some hard squares on it",
    readMinutes: 3,
    standfirst:
      "Some dates on a responder's calendar are heavy before they arrive — holidays spent on shift, the anniversary of a bad call, the season that always runs hard. Heavy dates go better when the household plans for them in advance instead of meeting them at the door.",
    takeaways: [
      "Hard dates are predictable, and predictable things can be planned: the work is done on a calm day, weeks out, not in the moment.",
      "Move the observance, don't cancel it. A holiday dinner on the 27th is still the holiday dinner — households that name the alternate day early argue about it less.",
      "Name the date out loud in the household. A day everyone knows is coming carries less charge than a day one person is silently dreading.",
      "At the station, the same dates are known quantities: swaps, coverage, and a quiet word with your officer or peer supporter all happen more easily before the week arrives.",
      "Planning is logistics, not armor. If a date stops being heavy and starts being too much, that's not a planning failure — the Support Systems doors exist for exactly that, and using them early is the strong move.",
    ],
    body: [
      "Every responder household keeps two calendars. One is the printed kind: shifts, trades, bid days, the rotation. The other is unwritten and just as reliable — the holiday that always falls on shift, the anniversary of the call that changed things, the stretch of the year that runs hot and leaves everyone thin. Nobody chose the second calendar, but it keeps its appointments. The households and crews that handle it best share one habit: they plan for the unwritten calendar with the same matter-of-factness as the written one.",
      "The core move is deciding early. A family that picks its alternate Christmas in October — the dinner moved, the relatives told, the kids briefed — spends December executing a plan. A family that decides on the 24th spends it negotiating, and the negotiation itself becomes the memory. The responder version of the same rule runs through the station: shift swaps and coverage requests for a known hard date are routine asks, and they are easiest weeks out, when the board is still loose. Waiting until the week of is how a manageable date becomes a standoff.",
      "Saying the date out loud is the part people skip, because it feels like inviting the heaviness in. It works the other way. An anniversary that the household has named — this is the week, here's the plan, here's what's different this year — is a week with a shape. The unspoken version leaves one person braced and everyone else guessing at the weather. Kids, especially, do better with a plain sentence than with a quiet house; the Families page in this section covers how households talk about the job at the level the asker is ready for.",
      "One limit, stated plainly, because it is the difference between this briefing and a promise: a plan manages logistics. It does not process anything, and no arrangement of calendars makes a genuinely hard date easy — nor should it have to. The National Fallen Firefighters Foundation and the NVFC's Share the Load program both keep their family resources pointed at exactly these seasons of the job, and the Support Systems page maps the doors that stand behind the plan. If a date arrives heavier than the plan can hold, that is information, not failure, and the doors are the next step.",
    ],
    sources: [
      { label: "National Fallen Firefighters Foundation (firehero.org)", url: "https://www.firehero.org" },
      { label: "NVFC — Share the Load program", url: "https://www.nvfc.org/help" },
    ],
    related: [
      { label: "Family Rhythms — schedules, seasons, and the long haul", href: "/profession/wellbeing/family-rhythms" },
      { label: "For Families — the page written for your household", href: "/profession/wellbeing/families" },
      { label: "Support Systems — peer support, CISM, EAP, chaplains", href: "/profession/wellbeing/support-systems" },
    ],
    ...META2,
  },
  {
    slug: "what-a-chaplain-does",
    title: "What a Chaplain Does (and Doesn't)",
    topic: "Support systems · Navigation",
    audience: "Anyone who has nodded at the chaplain in the hallway without knowing what the knock on that door is for",
    readMinutes: 3,
    standfirst:
      "Fire chaplains serve people of every faith and of none — that sentence is in the programs' own descriptions, and it is the part nobody hears. What a chaplain is for, what one is not for, and how a conversation with one actually starts.",
    takeaways: [
      "Chaplains serve the whole department, as their programs describe it: every faith tradition and no faith tradition. You do not need to share — or have — a faith to knock.",
      "What chaplains do: be present — at incidents, at hospitals, at the station on an ordinary Tuesday — and hold a confidential conversation outside the chain of command, with the limits their program states.",
      "What a chaplain is not: not a counselor or therapist, not a member of the chain of command, not a religious test, and not only for the worst days. Most chaplain conversations are about ordinary weight, not tragedy.",
      "Starting is deliberately small: a hallway hello, a ride-along introduction, or a direct ask. Chaplains expect to be approached and build their rounds around being findable.",
      "If what you need is clinical care, a good chaplain will say so and help you connect to it — that referral instinct is part of the role as the programs describe it.",
    ],
    body: [
      "Of all the doors on the Support Systems page, the chaplain's is the one most often walked past for the wrong reason: the assumption that it belongs to somebody else. Somebody religious. Somebody in a worse week. The programs' own descriptions say otherwise, in nearly the same words wherever you read them — the Federation of Fire Chaplains and department chaplain programs alike describe the role as serving all members of the department and their families, of every faith and of none. The chaplain is a department resource with a particular kind of training, not a congregation with a pager.",
      "What the work looks like from the outside is mostly presence. Chaplains ride along, appear at hospitals, support families through notifications, sit in kitchens after hard calls, and keep a standing invitation that is the actual product: a conversation, held in confidence, with someone who knows the job's terrain and sits outside its chain of command. The confidentiality discipline is the programs' to state and they state it — a chaplain conversation is not a report, and its limits are the ones every support system in this section names: safety emergencies and what the law requires. Ask any chaplain how their confidence works and you will get the program's answer, plainly. They are used to the question; it is part of the job.",
      "The limits deserve their own paragraph, because they are what make the door trustworthy. A chaplain is not a therapist and does not do treatment. A chaplain is not an investigator, a fitness evaluator, or a shortcut around your chain of command — and reporting lines do not run through the chaplain's office in either direction. And while chaplains are unavoidably part of the worst days — notifications, line-of-duty funerals, the hospital corridors — the role as described is mostly built for the ordinary ones: the divorce, the money, the kid, the accumulation. Waiting for a catastrophe to qualify is a misunderstanding of the resource.",
      "Finding yours is the same calm-day move as every other briefing in this library ends with: chaplains are listed through your department, your union, or your peer support team, and most make rounds precisely so the first conversation does not have to be a cold call in a crisis. The Support Systems page carries the chaplain block alongside peer support, CISM, and the EAP — four different doors, four different kinds of conversation. The right one is whichever you will actually walk through.",
    ],
    sources: [
      { label: "Federation of Fire Chaplains", url: "https://www.firechaplains.org" },
      { label: "Support Systems — the chaplain block in context (this section)", url: "/profession/wellbeing/support-systems" },
    ],
    related: [
      { label: "Support Systems — peer support, CISM, EAP, chaplains", href: "/profession/wellbeing/support-systems" },
      { label: "Your EAP, Explained — the other least-briefed benefit", href: "/profession/wellbeing/todays-briefing/your-eap-explained" },
      { label: "Resource Directory — the verified shelf", href: "/profession/wellbeing/resources" },
    ],
    ...META2,
  },
];

export function getBriefing(slug: string): Briefing | undefined {
  return BRIEFINGS.find((b) => b.slug === slug);
}

/**
 * The deterministic rotation: whole UTC days since the epoch, modulo
 * the library size. Same day → same briefing for every reader; no
 * storage, no inference, no server state.
 */
export function todaysBriefing(now: Date = new Date()): Briefing {
  const days = Math.floor(now.getTime() / 86_400_000);
  const idx = ((days % BRIEFINGS.length) + BRIEFINGS.length) % BRIEFINGS.length;
  return BRIEFINGS[idx];
}
