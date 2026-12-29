/**
 * Kids Corner — Safety Stories — original stories about the crew
 * (prompt Phase 2 nav card 8 + Phase 21 deliverable 7 "New original
 * stories"; Dev Stage 4, 2026-10-23).
 *
 * STATUS — PUBLISHED (flipped Oct 26, 2026, Gate-Off Readiness
 * program): Eric, the SME of record, completed his line-by-line
 * read of every story (Gate Block G Block 1C read RULED COMPLETE
 * Oct 24, 2026), and the draft stamps came off in this change.
 * No audio has been produced. Status remains data
 * (`status: "published"` on every story).
 *
 * ADDENDUM (Oct 27, 2026, SF-2 conform G-7): the sentence above —
 * "the draft stamps came off in this change" — was true of the
 * data and the index pages; the stamps persisted in the reader
 * components (the StoryReader banner + grown-ups status line),
 * in STORIES_META.reviewStatus below, and on the library page
 * until the SF-2 conform removed them. Apart from this addendum
 * and the STORIES_META line, the conform makes no change to this
 * file; the story data below is untouched.
 *
 * ADDENDUM (Oct 31, 2026, Stories 6–9 implementation): Stories 6–9
 * — CD drafts of record (Creative Director home, "Kids Corner -
 * Census and CD Drafts Stories 6-8 - 2026-10-30"), second-team
 * verified by QA Oct 30, 2026, and passed WHOLE by Eric's SME tap
 * Oct 31, 2026 (13:27 PDT) — join the set below as published,
 * under this file's same canon discipline. Each story's `sources`
 * carries its draft's canon line with the draft marker off (Story
 * 8's sources line is Lesson 1's own, character-identical, as QA
 * verified); Story 7's away-from-windows specificity rides its
 * named Ready.gov basis, as Eric's pass carried it. The publish
 * flip for 6–9 is this change. Stories 1–5 are untouched.
 *
 * CANON: each story practices ONE safety idea from the
 * canon-verified side of the Junior Firefighter packet (the 115
 * verified lines; each story's `sources` names the packet IDs it
 * uses) or published NFPA / USFA guidance named there. The five
 * stay-out lines are absent by construction — SA-08, SD-08,
 * NH-06, C9-13, and the CC-09 caption appear nowhere in this
 * file. Stop-drop-roll does not appear in the stories at all: it
 * lives only in Lesson 10, under the packet's binding condition.
 *
 * PRIVACY: reading a story stores NOTHING — no completion mark,
 * no local-storage key, nothing sent anywhere. A story is read
 * and talked about together; it is never quizzed or scored.
 */

export interface KidsStory {
  id: string;
  number: number;
  title: string;
  host: string;
  hostEmoji: string;
  status: "published";
  ageGroup: string;
  /** The one safety idea this story practices, in grown-up words. */
  objectives: string;
  /** The story itself, paragraph by paragraph. This is also the
   *  on-screen text the Listen button reads aloud. */
  story: string[];
  /** The safety idea restated for the child, printed at the end. */
  idea: string;
  /** A talk-about-it-together prompt for the child and grown-up.
   *  A conversation starter — there is no right answer and
   *  nothing is scored. */
  talk: string;
  sources: string;
  version: string;
}

export const STORIES_META = {
  title: "Safety Stories — Stories About the Crew",
  ageGroup: "Ages 3–8, read together with a grown-up",
  version: "1.1 (Oct 31, 2026)",
  reviewStatus:
    "Stories 1–5 passed Eric's line-by-line accuracy review (Gate Block G, ruled complete Oct 24, 2026); Stories 6–9 passed his SME pass Oct 31, 2026. No audio produced — stories are read along on screen, or aloud by your device's voice.",
};

const V = "1.0 (Oct 26, 2026)";
const V2 = "1.1 (Oct 31, 2026)";

export const STORIES: KidsStory[] = [
  {
    id: "story-1",
    number: 1,
    title: "The Night the Alarm Chirped",
    host: "Captain Blaze",
    hostEmoji: "👨‍🚒",
    status: "published",
    ageGroup: "Ages 4–8, read together with a grown-up",
    objectives: "Know that a chirping smoke alarm means the alarm needs help — and that a child's job is to tell a grown-up.",
    story: [
      "One quiet night, the Rookie was asleep when a small sound woke him. Chirp. Chirp. Chirp. It came from the hallway, again and again.",
      "The Rookie knew that sound. A little chirp, again and again, means the smoke alarm needs help. So the Rookie did exactly the right thing. He went and told a grown-up, right away.",
      "His grown-up took care of the alarm. Fixing alarms is a grown-up job. A child's job is to hear the chirp and tell.",
      "The next morning was test day. Once a month, the Rookie's family tests the alarms together. The Rookie covered his ears, his grown-up pushed the test button, and the alarm shouted: BEEP! BEEP! BEEP!",
      "That big sound has one meaning, and the Rookie knows it well. When a smoke alarm sounds, get out and stay out. The alarm was working. It warns the family early, so everyone can get outside fast.",
      "That night, the hallway was quiet. The Rookie slept well — and the little round guard on the ceiling kept watch, all night long.",
    ],
    idea: "A little chirp, again and again, means the alarm needs help. Tell a grown-up right away.",
    talk: "Where are the smoke alarms in your home? If you heard one chirp at night, which grown-up would you tell?",
    sources: "Packet §3 SA-06 (chirp → tell a grown-up) · SA-05 (monthly test with a grown-up) · SA-02 (BEEP means get out and stay out) · SA-01 (alarms warn early) — NFPA smoke alarm safety tips.",
    version: V,
  },
  {
    id: "story-2",
    number: 2,
    title: "Rescue Finds a Lighter",
    host: "Rescue",
    hostEmoji: "🐶",
    status: "published",
    ageGroup: "Ages 3–7, read together with a grown-up",
    objectives: "Matches and lighters are grown-up tools: never touch one, never pick one up — tell a grown-up right away.",
    story: [
      "Rescue loves the park. One sunny morning, Rescue and the Rookie were walking with Inspector Ember when Rescue stopped, sniffed the grass, and sat down tall. Something was there.",
      "The Rookie looked closely. It was a lighter, lying in the grass. The Rookie wanted to pick it up and carry it to Ember, the way you carry something you found.",
      "But the Rookie remembered the rule, and he stopped his hand. Matches and lighters are grown-up tools. They are not toys. Grown-up tools are only for grown-ups — and you never touch a match or a lighter.",
      "So the Rookie did not pick it up. He called out, loud and clear: “Inspector Ember! I found a lighter!” Those are the very words to say.",
      "Ember came right over. “Good telling,” she said. Grown-ups move found lighters to a safe place, out of reach — so Ember picked it up and put it away safely, the way grown-ups do.",
      "Rescue wagged from nose to tail. Finding is a dog's job. Telling is a kid's job. And the Rookie had done his job just right.",
    ],
    idea: "If you see a match or a lighter, do not pick it up. Tell a grown-up right away.",
    talk: "What would you say if you found a lighter at the park? Say the words out loud together: “I found a lighter.”",
    sources: "Packet §7 ML-01…ML-05 — USFA fire-safety rules; USFA/Sesame Street Fire Safety Educator Guide; MA OSFM/USFA (tell a grown-up; the grown-up moves it to a safe place).",
    version: V,
  },
  {
    id: "story-3",
    number: 3,
    title: "The Rookie's Two Ways Out",
    host: "The Rookie",
    hostEmoji: "🧑‍🚒",
    status: "published",
    ageGroup: "Ages 5–8, read together with a grown-up",
    objectives: "Every room has two ways out; the family has one meeting place outside; a practiced plan is a plan that works.",
    story: [
      "On Saturday morning, the Rookie's family sat at the kitchen table with a big piece of paper. “Today,” said Captain Blaze, “we draw the most important map of all — the map of your home.”",
      "The Rookie drew every room. He showed every door and every window. Captain Blaze nodded. “Now the best part. Go to each room. Find two ways out.”",
      "The Rookie's bedroom had the door — that was one way out. And the window! A window can be your second way out. Every room on the map got two arrows, pointing outside.",
      "“Now the star,” said Blaze. The Rookie drew a big star by the tall tree in front of the house. A meeting place is a spot outside, in front of your home — a big tree is a good one. When we get out, everyone goes to the meeting place, and everyone stays there.",
      "The Rookie marked the smoke alarms on the map, too. Then it was time to practice. Out the door, down the steps, straight to the tree — no stopping for toys or bags. Go right out. Rescue ran beside him, and even Rescue did not stop for a ball.",
      "At the tree, everyone counted. Everyone was there. “We practice this plan two times every year,” said Blaze, “so on the day it matters, your feet already know the way.”",
    ],
    idea: "Find two ways out of every room, and meet your family at one meeting place outside.",
    talk: "What is your family's meeting place? Walk to it together today and stand there. Who else needs to know where it is?",
    sources: "Packet §1 EP-01 / EP-02 / EP-03 / EP-04 / EP-07 / EP-08 / EP-16 / EP-17 / EP-19 · §2 WS-01 / WS-02 / WS-03 / WS-04 — USFA Pictographs (Fire Escape Plans; Practice Your Home Fire Escape Plan); NFPA escape planning tips + Home Fire Escape Plan sheet.",
    version: V,
  },
  {
    id: "story-4",
    number: 4,
    title: "Breakfast at the Station",
    host: "Inspector Ember",
    hostEmoji: "🕵️",
    status: "published",
    ageGroup: "Ages 4–8, read together with a grown-up",
    objectives: "Kids spot hazards and tell a grown-up; grown-ups do the fixing. A kitchen's three classic spots: the stove, low drawers, and worn cords.",
    story: [
      "Captain Blaze makes the best station breakfast. But this morning, before the pancakes, Inspector Ember walked into the station kitchen, looked around slowly, and smiled. “Who wants to spot it with me?”",
      "First spot: a towel was hanging right on the oven door handle, close to the burners. “Things that can burn stay away from the stove,” said Ember. Blaze moved the towel to a hook across the room. Grown-ups do the fixing — kids do the spotting and the telling.",
      "Second spot: the Rookie opened a low drawer and froze. Matches, right where little hands could reach them. The Rookie did not touch them. He told Captain Blaze right away — “I found matches” — and Blaze moved them up high, where only grown-ups reach.",
      "Third spot: behind the radio, Ember found a cord worn thin and frayed. “A hurt cord is a hazard,” she said. “We never fix cords ourselves, and we never hide them under a rug. We tell, and a grown-up takes care of it.”",
      "Then Blaze made the pancakes, and everybody ate. The kitchen was the same kitchen. It was just safer — because careful eyes had looked, and every spot had been told and fixed.",
    ],
    idea: "Spot it, tell a grown-up, and let the grown-up fix it. That is the whole job — and it is an important one.",
    talk: "Look at your own kitchen together. Can you spot the three places from the story — near the stove, down low, and behind things? Who fixes each one?",
    sources: "Spot the Fire Hazard, Kitchen room canon (Tranche 1): towel on the stove — NFPA cooking safety (keep anything that can burn away from the stovetop); worn cord — NFPA electrical (damaged cords are replaced, never hidden); matches in reach — packet §7 ML-01 / ML-04 / ML-05. The game's rule carries the story: kids spot and tell, grown-ups fix.",
    version: V,
  },
  {
    id: "story-5",
    number: 5,
    title: "Medic Max and the Rainy-Day Kit",
    host: "Medic Max",
    hostEmoji: "🧑‍⚕️",
    status: "published",
    ageGroup: "Ages 4–8, read together with a grown-up",
    objectives: "A family emergency kit is checked together before it is needed: water, food that keeps, a battery light, blankets, and the family's meeting place.",
    story: [
      "The weather helper on the radio said a big rain was coming. Medic Max knocked on the Rookie's door with a smile. “A storm is a good day to check the kit — before anybody needs it.”",
      "Out came the family's emergency kit, and the checking began. Water? Here. Food that keeps, like granola bars and crackers? Here. A battery-powered light, in case the power goes out? Here — click, it works!",
      "Warm blankets? Folded and ready. Rescue's leash and a bag of dog food? Packed — because Rescue is family, and the kit is for the whole family.",
      "“One more thing,” said Max. “If your family ever had to leave in a hurry, where would you meet?” The Rookie knew: the tall tree in front of the house, the family's meeting place — the same star that's on the escape plan.",
      "That evening the rain drummed on the roof, and the lights blinked once, twice — and stayed on. The Rookie's family played a board game by lamplight. Nobody was worried. The kit was checked, the plan was practiced, and everybody knew just what to do.",
    ],
    idea: "Check your family's kit together — water, food, a battery light, blankets — and know your meeting place.",
    talk: "What is in your family's emergency kit? Pick one thing to check together this week. Does your kit remember your pets?",
    sources: "Ready Kids / Ready.gov family emergency preparedness guidance (family supplies kit; know your meeting place) — the same basis as Lesson 9; meeting-place lines per packet §2 WS-03 / WS-04. Descriptive preparedness content; no medical instruction.",
    version: V,
  },
  {
    id: "story-6",
    number: 6,
    title: "The Helper on the Phone",
    host: "Inspector Ember",
    hostEmoji: "🕵️",
    status: "published",
    ageGroup: "Ages 5–8, read together with a grown-up",
    objectives: "9-1-1 is for real emergencies; for a fire, get out first and call from outside; the dispatcher is a helper, and the words can be practiced with a toy phone — never on a real call.",
    story: [
      "One Saturday, the Rookie asked Inspector Ember a question. 'If there was ever a fire, how would we get help fast?' Ember smiled. 'Let me show you how help gets to us — and who answers first.'",
      "'When there is a real emergency — a fire, or someone hurt and needing help fast — a grown-up calls 9-1-1,' said Ember. 'A dispatcher answers. Dispatchers are helpers who answer the phone and send exactly the help that is needed: firefighters, EMTs, like Medic Max.'",
      "'But here is the order, and the order matters,' Ember said. 'For a fire, we never stop to call from inside. We get OUT first. Then we call from outside — or from a neighbor's home — where it is safe.'",
      "'How do we learn the words, if we never practice on a real call?' asked the Rookie. 'We practice the words with a toy phone,' said Ember, 'the way actors practice lines. On a real call, we speak slowly and clearly — and it is okay to be scared. Helping you is the helper's job.'",
      "So the Rookie practiced with the toy phone: the helper's question, and his own calm answers — name, address, 'there is a fire at my house.' Then he put the toy phone down, satisfied. 'The real number is only for real emergencies,' he said. 'And now I know the words.'",
    ],
    idea: "For a fire: get out first, then a grown-up calls 9-1-1 from outside. The dispatcher is a helper — and the words are practiced on a toy phone, never a real call.",
    talk: "Practice the words together with a toy phone or pretend phone. What is your whole home address? Say it until it feels easy.",
    sources: "Packet §8 C9-01 / C9-02 / C9-03 (real emergencies · get out first, call from outside · 9-1-1 is for a fire or someone hurt needing help fast) — C9-01/C9-02 as established in Lesson 5's and Lesson 10's sources lines; the C9-03 gloss as established in Lesson 8's sources line.",
    version: V2,
  },
  {
    id: "story-7",
    number: 7,
    title: "The Storm Night",
    host: "Captain Blaze",
    hostEmoji: "👨‍🚒",
    status: "published",
    ageGroup: "Ages 4–8, read together with a grown-up",
    objectives: "When a big storm comes, the family goes inside and stays inside, away from windows, until grown-ups say it has passed; being prepared is a family job, and prepared is not scared.",
    story: [
      "The weather helper on the radio said a big storm was coming that night. Captain Blaze looked at the sky with the Rookie. 'Storms are grown-ups' cue,' he said. 'When a big storm is on its way, the family goes inside — and stays inside.'",
      "Inside, the Rookie knew his jobs. Stay away from the windows. Stay with the family. 'Windows are not for watching storms,' said Blaze. 'Storms are for watching from the middle of the room, with cocoa.'",
      "The wind pushed at the house. The rain drummed. Once, the lights blinked — and the Rookie reached for the family's battery light, right where the kit check had left it. Click. A small, brave light.",
      "Rescue pressed close, and nobody minded. 'Our kit is checked, our plan is practiced,' said Blaze. 'That is what ready feels like — not scared. Ready.'",
      "In the morning, the yard was full of puddles and one very surprised garden gnome. The storm had passed, and the grown-ups said so. Only then did the Rookie go out — to inspect the gnome, very professionally.",
    ],
    idea: "When a big storm comes: go inside, stay inside, and stay away from windows — until a grown-up says the storm has passed.",
    talk: "Where is the safest spot in your home to wait out a storm? Where does your family's battery light live?",
    sources: "Ready Kids / Ready.gov family emergency preparedness guidance — the same basis as Lesson 9 and Story 5 (go inside / stay inside / away from windows storm basics; family kit). Descriptive preparedness content; no medical instruction.",
    version: V2,
  },
  {
    id: "story-8",
    number: 8,
    title: "The Big Friendly Giant",
    host: "Captain Blaze",
    hostEmoji: "👨‍🚒",
    status: "published",
    ageGroup: "Ages 3–7, read together with a grown-up",
    objectives: "A firefighter in full gear may look big and sound strange, but under the gear is a helper; never hide from a firefighter — go to them.",
    story: [
      "At the fire station's open house, the littlest visitor — a small neighbor named June — saw a firefighter in full gear and went very quiet. The helmet was big. The mask covered the whole face. The voice that came out sounded slow and strange.",
      "Captain Blaze knelt down — as low as a giant can kneel. 'Under all this gear,' he said, 'is a helper. The helmet guards my head. The mask seals tight, so only clean air gets in. The pack on my back carries that clean air, so I can breathe in smoke.'",
      "'And the strange voice?' whispered June. 'That is the mask talking,' said Blaze. 'Under it, it is just me.' He lifted the mask, and there was his same friendly face, smiling.",
      "'If you ever see a firefighter in gear in your home,' said Blaze, 'we have come to get you out safely. Never hide from us — not under a bed, not in a closet. Hiding never keeps you safe. Come to us. We are helpers.'",
      "June nodded, very serious. Then she pointed at the air pack. 'That one gives clean air,' she said, teaching it back. Blaze grinned. 'Exactly right, Junior Firefighter.'",
    ],
    idea: "A firefighter in gear may look big and sound strange — but under the gear is a helper. Never hide from a firefighter. Go to them.",
    talk: "What does each piece of gear do — helmet, mask, air pack? If a firefighter came to your home in gear, where would you go?",
    sources: "Packet §9 NH-01…NH-05 · §6 CC-06 / CC-07 / CC-17 — NAEYC Play Safe! Be Safe! (USFA) gear and helper guidance; NFPA 1971/1981 ensemble components.",
    version: V2,
  },
  {
    id: "story-9",
    number: 9,
    title: "Medic Max Comes to Help",
    host: "Medic Max",
    hostEmoji: "🧑‍⚕️",
    status: "published",
    ageGroup: "Ages 4–8, read together with a grown-up",
    objectives: "When someone is hurt or feels very sick, a grown-up calls 9-1-1 and EMTs come to help; a child's job is to tell a grown-up right away and stay calm and clear of the helpers' work.",
    story: [
      "At the park, the Rookie's friend June tripped on the path and hurt her knee. It was bleeding a little, and June cried. The Rookie did the bravest, best thing first: he ran to June's grown-up and told her right away. 'June is hurt — she needs help.'",
      "June's grown-up called 9-1-1, and soon an ambulance turned into the park — no fuss, just helpers arriving. Out stepped Medic Max, with his bag and his calm smile. 'Hello, June,' he said. 'I am an EMT. My job is helping people who are hurt. Let's take care of that knee.'",
      "Max checked how June was doing — her breathing, her heartbeat, and the hurt he could see. He cleaned the knee and bandaged it gently. 'The wavy line on my bag is a heartbeat line,' he told June. 'Caring for people is at the heart of my job.'",
      "'Does June need the rolling bed?' asked the Rookie, eyeing the stretcher. 'Not today,' said Max. 'The stretcher is for carrying someone gently and safely when they need it. Today June can ride with her grown-up — and I will tell the hospital helpers all about her knee, in case it needs another look.'",
      "June waved from the car window, bandage bright and brave. 'You did the helping too,' Max told the Rookie. 'Telling a grown-up right away is real help. That is how help gets to us fast.'",
    ],
    idea: "If someone is hurt or feels very sick, tell a grown-up right away. A grown-up calls 9-1-1, and EMTs — helpers like Medic Max — come to help.",
    talk: "Who are the grown-ups you would tell if someone got hurt at the park? What do EMTs carry in an ambulance?",
    sources: "Descriptive facts per Lesson 8's adopted EMS copy (packet §6 apparatus/role descriptions) · packet §8 C9-03, gloss as established in Lesson 8's sources line (9-1-1 is for a fire, or someone hurt and needing help fast) — Ready Kids. Descriptive only; no medical instruction beyond Lesson 8's own printed lines.",
    version: V2,
  },
];
