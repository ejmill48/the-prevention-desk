/**
 * Kids Corner — Fire Safety Academy — the ten narrated lessons
 * (prompt Phase 8; Dev Tranche 3, 2026-10-23).
 *
 * STATUS — PUBLISHED (flipped Oct 26, 2026, Gate-Off Readiness
 * program): Eric, the SME of record, completed his line-by-line
 * read of every lesson (Gate Block G Block 1C read RULED COMPLETE
 * Oct 24, 2026), and the draft stamps came off in this change.
 * No audio has been produced: the narration script is the on-screen
 * read-along text, and the Listen buttons speak it with the device's
 * voice — that disclosure prints on the lessons surface itself.
 * Status remains data (`status: "published"` on every lesson).
 *
 * ADDENDUM (Oct 27, 2026, SF-2 conform G-7): the sentence above —
 * "the draft stamps came off in this change" — was true of the
 * data and the index pages; the stamps persisted in the reader
 * components (the LessonReader banner + grown-ups fineprint) and
 * on the library page until the SF-2 conform removed them. This
 * addendum is the only change the conform makes to this file;
 * the lesson data below is untouched.
 *
 * CANON: every teaching line is drawn from the canon-verified side
 * of the Junior Firefighter packet (the 115 verified lines; each
 * lesson's `sources` names the packet IDs it uses) and published
 * NFPA / USFA guidance named there. The five stay-out lines are
 * absent by construction — SA-08, SD-08, NH-06, C9-13, and the
 * CC-09 caption appear nowhere in this file. Stop-drop-roll appears
 * only in Lesson 10's review, under the packet's binding condition
 * (the condition — your own clothes on fire — prints with the
 * action, always; SD-01…SD-07).
 *
 * PRIVACY: finishing a lesson leaves only the lesson's id in this
 * browser's local storage (kids-lessons-v1) so the Passport can
 * stamp it. No answers, no names, nothing sent anywhere.
 */

export interface LessonChoice {
  label: string;
  correct: boolean;
  feedback: string;
}

export interface LessonQuestion {
  prompt: string;
  choices: LessonChoice[];
}

export interface KidsLesson {
  id: string;
  number: number;
  title: string;
  host: string;
  hostEmoji: string;
  status: "published";
  ageGroup: string;
  objectives: string;
  /** The narration script, paragraph by paragraph. This is also the
   *  on-screen transcript/captions text (Phase 8: captions and a
   *  written transcript ride with every lesson). */
  script: string[];
  /** Lesson 5 only: the script-bound call rehearsal (Gate Block G
   *  D-6 posture — a read-along script, never a live or simulated
   *  dial; practice happens on a toy phone, per C9-05). */
  rehearsal?: { speaker: string; line: string }[];
  questions: LessonQuestion[];
  activity: string;
  sources: string;
  version: string;
}

export const LESSONS_META = {
  title: "Fire Safety Academy — 10 Lessons",
  ageGroup: "Ages 4–8, with a grown-up nearby (the Lesson 5 speaking script is for ages 6+)",
  version: "1.0 (Oct 26, 2026)",
  reviewStatus:
    "Narration scripts passed Eric's line-by-line accuracy review (Gate Block G, ruled complete Oct 24, 2026). No audio produced — lessons are read along on screen, or aloud by your device's voice.",
};

const V = "1.0 (Oct 26, 2026)";

export const LESSONS: KidsLesson[] = [
  {
    id: "lesson-1",
    number: 1,
    title: "Meet Your Firefighters",
    host: "Captain Blaze",
    hostEmoji: "👨‍🚒",
    status: "published",
    ageGroup: "Ages 4–8, with a grown-up nearby",
    objectives: "Know who firefighters are, why their gear looks different, and why you never hide from them.",
    script: [
      "Hello, Junior Firefighter! I am Captain Blaze. Firefighters are helpers whose job is to keep people safe. We put out fires, we rescue people and pets, and we teach families how to stop fires before they start.",
      "When we go into a smoky place, we wear special gear. A helmet protects our heads. A thick coat and pants guard against heat. A mask seals tight to our faces, and an air pack on our backs gives us clean air to breathe in smoke.",
      "All that gear can make a firefighter look big and different. The mask and air pack can make our voices sound strange. But under all that gear is a helper. Firefighters come to get you out safely.",
      "So remember: never hide in a fire. Do not hide under a bed. Do not hide in a closet. Hiding does not keep you safe — getting out keeps you safe. And if you see a firefighter, you can go to them. We are here to help you.",
    ],
    questions: [
      {
        prompt: "A firefighter in full gear may look big and their voice may sound strange. Who is under all that gear?",
        choices: [
          { label: "A helper who came to get you out safely", correct: true, feedback: "Right! Under all that gear is a helper." },
          { label: "Someone to hide from", correct: false, feedback: "Firefighters are helpers. You never need to hide from them — go to them." },
        ],
      },
      {
        prompt: "What does a firefighter's air pack do?",
        choices: [
          { label: "It gives the firefighter clean air to breathe in smoke", correct: true, feedback: "Right! The mask seals tight, so only clean air gets in." },
          { label: "It carries water for the hose", correct: false, feedback: "Water travels through the hose. The air pack is for breathing clean air." },
        ],
      },
    ],
    activity: "Draw a firefighter. Point to the helmet, the mask, and the air pack — and say what each one does.",
    sources: "Packet §9 NH-01…NH-05 · §6 CC-06 / CC-07 / CC-17 — NAEYC Play Safe! Be Safe! (USFA) gear and helper guidance; NFPA 1971/1981 ensemble components.",
    version: V,
  },
  {
    id: "lesson-2",
    number: 2,
    title: "Smoke Alarms Save Lives",
    host: "Captain Blaze",
    hostEmoji: "👨‍🚒",
    status: "published",
    ageGroup: "Ages 4–8, with a grown-up nearby",
    objectives: "Know what a smoke alarm does, where alarms belong, and what to do when one beeps or chirps.",
    script: [
      "A smoke alarm is a little round guard on the ceiling. It sniffs the air all day and all night. Smoke alarms warn you early, so you can get outside fast.",
      "When a smoke alarm smells smoke, it shouts: BEEP! BEEP! BEEP! That sound means one thing: get out and stay out.",
      "Every home needs alarms in the right places. Every bedroom needs a smoke alarm. Your home needs one outside every sleeping area, and one on every floor.",
      "Once a month, test the alarm with a grown-up. The grown-up pushes the test button and everyone listens. That is how we know the guard is awake.",
      "Sometimes an alarm makes a little chirp, again and again. A chirp means the alarm needs help. That is a job for a grown-up — your job is to tell one.",
      "If the alarm beeps at night, get up and go right out. And here is a fact to remember: a closed door can slow down smoke, heat, and fire. Doors are strong helpers in a home.",
    ],
    questions: [
      {
        prompt: "The smoke alarm goes BEEP! BEEP! BEEP! What does that sound mean?",
        choices: [
          { label: "Get out and stay out", correct: true, feedback: "Right! That sound is your early warning." },
          { label: "Time to hide somewhere safe", correct: false, feedback: "Hiding never keeps you safe. The beep means get out and stay out." },
        ],
      },
      {
        prompt: "The alarm is chirping, again and again. What is your job?",
        choices: [
          { label: "Tell a grown-up — the alarm needs help", correct: true, feedback: "Right! Grown-ups fix alarms; kids tell." },
          { label: "Take the alarm down yourself", correct: false, feedback: "Alarms are a grown-up job. Your job is to tell a grown-up." },
        ],
      },
    ],
    activity: "Walk through your home with a grown-up and count the smoke alarms together. Can you find one in every bedroom?",
    sources: "Packet §3 SA-01…SA-07 + SA-09 — NFPA smoke alarm safety tips.",
    version: V,
  },
  {
    id: "lesson-3",
    number: 3,
    title: "Get Outside, Stay Outside",
    host: "The Rookie",
    hostEmoji: "🧑‍🚒",
    status: "published",
    ageGroup: "Ages 4–8, with a grown-up nearby",
    objectives: "Practice the one big rule of a fire: get outside fast, and never go back in.",
    script: [
      "Hi! I am The Rookie, and I am learning right along with you. Today is the biggest rule of all. When a smoke alarm sounds, or you see or smell smoke: get outside, and stay outside.",
      "Do not stop for toys or bags. Go right out. Toys can be replaced. You cannot be.",
      "Never hide in a fire. Do not hide under a bed, and do not hide in a closet. Hiding does not keep you safe. Getting out keeps you safe.",
      "When you get out, go to your family's meeting place — a spot outside, in front of your home. Stay at the meeting place. That is how your grown-ups know you are out and safe.",
      "And the last part is just as important: never go back inside. Not for toys, not for pets, not for anything. Firefighters will come, and helping everyone safely is their job. Get out, and stay out. Say it with me: get out, and stay out!",
    ],
    questions: [
      {
        prompt: "You are outside and safe, but your favorite toy is inside. What do you do?",
        choices: [
          { label: "Stay outside — never go back in for anything", correct: true, feedback: "Right! Not for toys, not for pets, not for anything." },
          { label: "Run in quickly and grab it", correct: false, feedback: "Never go back inside. Toys can be replaced — you cannot be." },
        ],
      },
      {
        prompt: "Where do you go when you get outside?",
        choices: [
          { label: "To the family meeting place, and stay there", correct: true, feedback: "Right! Staying there is how grown-ups know you are safe." },
          { label: "Hide behind a bush until it is quiet", correct: false, feedback: "Hiding never keeps you safe. Go to the meeting place and stay where grown-ups can find you." },
        ],
      },
    ],
    activity: "Practice with your family: walk — no running needed — from your bedroom door all the way to your meeting place outside.",
    sources: "Packet §3 SA-02 · §1 EP-16 / EP-17 · §9 NH-01 / NH-02 · §2 WS-03 / WS-04 — NFPA and USFA escape guidance.",
    version: V,
  },
  {
    id: "lesson-4",
    number: 4,
    title: "Two Ways Out",
    host: "Captain Blaze",
    hostEmoji: "👨‍🚒",
    status: "published",
    ageGroup: "Ages 4–8, with a grown-up nearby",
    objectives: "Know that every room needs two ways out, and how families practice using them.",
    script: [
      "Every room in your home needs two ways out. One way out is the door. A window can be your second way out.",
      "Why two? If smoke or fire blocks one way out, you use the second way out. Two ways out means you always have a plan.",
      "Windows only help if they can open. Make sure your windows can open. Practice opening yours with a grown-up — grown-ups check that doors and windows open easily.",
      "Your family can draw all of this on your escape plan: every door, every window, arrows from every room to outside, and a star where your family meets.",
      "A good meeting place is a spot outside, in front of your home: a big tree, a mailbox, a light pole, or a neighbor's house. When we get out, everyone goes to the meeting place — and stays there.",
    ],
    questions: [
      {
        prompt: "How many ways out should every room have?",
        choices: [
          { label: "Two — the door, and a window can be the second", correct: true, feedback: "Right! If one way is blocked, use the second way out." },
          { label: "One is plenty", correct: false, feedback: "One way can be blocked by smoke or fire. Every room needs two ways out." },
        ],
      },
      {
        prompt: "Which of these is a good family meeting place?",
        choices: [
          { label: "A big tree in front of your home", correct: true, feedback: "Right! A meeting place is outside, in front, where everyone can be found." },
          { label: "The kitchen table", correct: false, feedback: "The meeting place is outside. A big tree, a mailbox, or a neighbor's house all work." },
        ],
      },
    ],
    activity: "Pick one room. Stand in it with a grown-up and point to way out number one — then way out number two.",
    sources: "Packet §1 EP-03 / EP-04 / EP-05 / EP-09 · §2 WS-01 / WS-02 / WS-03 — NFPA escape planning tips; USFA Pictographs: Fire Escape Plans.",
    version: V,
  },
  {
    id: "lesson-5",
    number: 5,
    title: "Call 911",
    host: "Inspector Ember",
    hostEmoji: "🕵️",
    status: "published",
    ageGroup: "Ages 6–11 for the speaking script (younger kids learn: get out first, tell a grown-up)",
    objectives: "Know when to call 9-1-1, in what order, and the words to say — practiced as a script, never on a real call.",
    script: [
      "I am Inspector Ember. My job is prevention — and part of prevention is knowing how to get help fast. The number for real emergencies is 9-1-1.",
      "9-1-1 is only for real emergencies — a fire, or someone who is hurt and needs help fast. Never call 9-1-1 to practice or to play.",
      "For a fire, the order matters. Get out first. Then call 9-1-1 — from outside, or from a neighbor's home.",
      "How do you practice, then? Practice the words with a toy phone. Never practice on a real call. Below is the script to practice — read it out loud with a grown-up.",
      "On a real call, speak slowly and clearly. It is okay to be scared. Helping you is the helper's job. If you ever call by mistake, stay on the line and say so — you will not be in trouble. And if you cannot talk, stay on the line and make a noise, so the helper knows you are there.",
    ],
    rehearsal: [
      { speaker: "Helper on the phone", line: "9-1-1, what is your emergency?" },
      { speaker: "You say", line: "There is a fire at my house." },
      { speaker: "Helper on the phone", line: "What is your name?" },
      { speaker: "You say", line: "My name is ____________." },
      { speaker: "Helper on the phone", line: "What is your address?" },
      { speaker: "You say", line: "My address is ____________." },
      { speaker: "Helper on the phone", line: "Stay on the line with me. Help is on the way." },
      { speaker: "Remember", line: "Stay on the line. Do not hang up until the helper on the phone says you can." },
    ],
    questions: [
      {
        prompt: "There is a fire in your home. What is the right order?",
        choices: [
          { label: "Get out first, then call 9-1-1 from outside", correct: true, feedback: "Right! Out first — then call from outside or a neighbor's home." },
          { label: "Call 9-1-1 first, then think about getting out", correct: false, feedback: "Getting out comes first. Call once you are safely outside." },
        ],
      },
      {
        prompt: "How should you practice calling 9-1-1?",
        choices: [
          { label: "Practice the words with a toy phone — never on a real call", correct: true, feedback: "Right! Real 9-1-1 is only for real emergencies." },
          { label: "Call the real number once to try it", correct: false, feedback: "Never call 9-1-1 to practice or play. Practice the script with a toy phone." },
        ],
      },
    ],
    activity: "Say the rehearsal script out loud with a grown-up, using a toy phone or a pretend phone made of your hands. Learn your whole home address by heart.",
    sources: "Packet §8 C9-01…C9-12 (C9-13 excluded — stay-out) — Ready Kids / Ready PA; Riverside County Sheriff 911 for Kids; NFPA Home Fire Escape Plan sheet. Sequence law per packet §8: get out first, call from outside, never a live practice dial.",
    version: V,
  },
  {
    id: "lesson-6",
    number: 6,
    title: "Kitchen Fire Safety",
    host: "Captain Blaze",
    hostEmoji: "👨‍🚒",
    status: "published",
    ageGroup: "Ages 4–8, with a grown-up nearby",
    objectives: "Know the kitchen's hot things, the kid-free zone around the stove, and the tell-a-grown-up rule for kitchen hazards.",
    script: [
      "The kitchen is where good food happens — and it is full of hot things. The stove, the oven, and hot drinks can all burn. Hot things are grown-up territory.",
      "Families keep a kid-free zone around the stove: at least 3 feet — about three big grown-up steps. Inside that zone is only for the grown-up who is cooking.",
      "Things that can burn must stay away from the stove. A towel, a paper, or a wooden spoon resting on the stove could catch fire. The stove top is not a shelf.",
      "Grown-ups do the cooking. Kids can be great kitchen helpers with cold jobs — washing vegetables or setting the table — away from the stove.",
      "And if you spot a kitchen hazard — a towel on the stove, a torn and broken cord — you already know the rule: do not touch it. Tell a trusted adult. Grown-ups fix hazards; kids spot them.",
    ],
    questions: [
      {
        prompt: "How big is the kid-free zone around the stove?",
        choices: [
          { label: "At least 3 feet — three big grown-up steps", correct: true, feedback: "Right! Inside that zone is only for the grown-up cooking." },
          { label: "Right up close, so you can watch the pot", correct: false, feedback: "The stove is hot. Stay at least 3 feet back — the kid-free zone." },
        ],
      },
      {
        prompt: "You see a towel resting on the stove. What do you do?",
        choices: [
          { label: "Tell a trusted adult", correct: true, feedback: "Right! Kids spot hazards; grown-ups fix them." },
          { label: "Pull it off yourself", correct: false, feedback: "The stove might be hot. Do not touch — tell a grown-up." },
        ],
      },
    ],
    activity: "Stand with a grown-up and count three big steps back from the stove together. That is your kid-free zone line.",
    sources: "NFPA cooking safety tips (kid-free zone of at least 3 feet around the stove; keep anything that can burn away from the stovetop) · packet Tranche 1 kitchen hazard canon (NFPA electrical: damaged cords are replaced).",
    version: V,
  },
  {
    id: "lesson-7",
    number: 7,
    title: "Matches, Lighters & Candles",
    host: "Inspector Ember",
    hostEmoji: "🕵️",
    status: "published",
    ageGroup: "Ages 4–8, with a grown-up nearby",
    objectives: "Know that matches and lighters are grown-up tools, the never-touch rule, and how grown-ups use candles safely.",
    script: [
      "Some tools in a home are only for grown-ups. Matches and lighters are grown-up tools. They are not toys.",
      "The rule is simple: never touch a match or a lighter. If you see a match or a lighter, do not pick it up.",
      "Instead, tell a grown-up right away: “I found a lighter.” The grown-up will move it to a safe place, out of reach. That is a safety hero's move — you spotted it, and you told.",
      "Candles are grown-up tools too. A candle flame can catch things that burn, so candles stay at least a foot away from anything that can burn — curtains, paper, blankets. And grown-ups blow candles out when they leave the room.",
      "Remember: tools are not bad, and you are not in trouble for finding one. Telling a grown-up is always the right move.",
    ],
    questions: [
      {
        prompt: "You find a lighter on the floor. What do you do?",
        choices: [
          { label: "Do not pick it up — tell a grown-up right away", correct: true, feedback: "Right! “I found a lighter” is exactly the thing to say." },
          { label: "Pick it up and try it once", correct: false, feedback: "Never touch a match or a lighter. They are grown-up tools — tell a grown-up." },
        ],
      },
      {
        prompt: "Where should a candle sit while it burns?",
        choices: [
          { label: "At least a foot away from anything that can burn, with a grown-up nearby", correct: true, feedback: "Right! And grown-ups blow candles out when they leave the room." },
          { label: "Right beside the curtains", correct: false, feedback: "A candle flame can catch a curtain. Candles stay far from things that burn." },
        ],
      },
    ],
    activity: "Take a grown-up-led walk and point — without touching — to any grown-up tools you can spot. Practice saying: “I found a lighter.”",
    sources: "Packet §7 ML-01…ML-05 — USFA / Sesame Street Fire Safety Educator Guide; MA OSFM/USFA · NFPA candle safety (12 inches from anything that can burn; blow out when you leave the room).",
    version: V,
  },
  {
    id: "lesson-8",
    number: 8,
    title: "Meet the EMTs",
    host: "Medic Max",
    hostEmoji: "🧑‍⚕️",
    status: "published",
    ageGroup: "Ages 4–8, with a grown-up nearby",
    objectives: "Know what EMTs do, what an ambulance carries, and when grown-ups call 9-1-1 for medical help.",
    script: [
      "Hello! I am Medic Max. I am an EMT — that stands for Emergency Medical Technician. My job is helping people who are hurt or feel very sick.",
      "EMTs ride in an ambulance. The ambulance carries EMTs and their medical gear: bandages, tools that help people breathe, and a rolling bed called a stretcher for carrying someone gently and safely.",
      "When we arrive, we check how a person is doing — breathing, heartbeat, and hurts we can see. We bandage, we help, and we take people to the hospital, where more helpers are waiting. The wavy line on my bag is a heartbeat line: caring for people is at the heart of our job.",
      "When does an ambulance come? When someone is hurt or sick and needs help fast, a grown-up calls 9-1-1, and dispatchers send us. You never need to be scared of EMTs. We are helpers — and telling a grown-up right away when someone is hurt is the bravest, best help of all.",
    ],
    questions: [
      {
        prompt: "What is an EMT's job?",
        choices: [
          { label: "Helping people who are hurt or feel very sick", correct: true, feedback: "Right! EMTs help, bandage, and take people safely to the hospital." },
          { label: "Putting out house fires", correct: false, feedback: "That is the firefighters' job. EMTs help people who are hurt or sick." },
        ],
      },
      {
        prompt: "Someone is hurt and needs help fast. Who calls 9-1-1?",
        choices: [
          { label: "A grown-up calls, and dispatchers send the EMTs", correct: true, feedback: "Right! And telling a grown-up right away is real help." },
          { label: "Nobody — wait and see", correct: false, feedback: "Help delayed is help missed. Tell a grown-up right away so they can call." },
        ],
      },
    ],
    activity: "Tell a grown-up one thing an EMT does — then one thing a firefighter does. Two kinds of helpers, two important jobs.",
    sources: "Descriptive facts per the room's adopted EMS copy (packet §6 apparatus/role descriptions; coloring library items 10–11) · packet §8 C9-03 (9-1-1 is for a fire, or someone hurt and needing help fast) — Ready Kids.",
    version: V,
  },
  {
    id: "lesson-9",
    number: 9,
    title: "Weather & Emergency Preparedness",
    host: "Medic Max",
    hostEmoji: "🧑‍⚕️",
    status: "published",
    ageGroup: "Ages 4–8, with a grown-up nearby",
    objectives: "Know that families prepare together: supplies gathered ahead, a meeting place, and grown-ups who watch the weather news.",
    script: [
      "Emergencies are not only fires. Big storms can knock out lights, flood streets, and shake houses. Being ready is a family job — and every family member can help.",
      "Grown-ups watch the weather news so the family knows what is coming. When a big storm is on its way, the family goes inside and stays inside, away from windows, until grown-ups say the storm has passed.",
      "Smart families keep an emergency kit ready: drinking water, snacks that keep, warm blankets, a battery-powered light for dark rooms, and a first-aid kit. Keeping it ready is a job kids can help check.",
      "Your fire escape plan helps here too. Your family meeting place works for any emergency — everyone knows where to find each other.",
      "Prepared is not scared. Prepared means your family thought ahead, together. That is what safety heroes do.",
    ],
    questions: [
      {
        prompt: "A big storm is coming. What does the family do?",
        choices: [
          { label: "Go inside, stay inside, and stay away from windows until it passes", correct: true, feedback: "Right! And grown-ups watch the weather news so everyone knows." },
          { label: "Go outside to watch the clouds", correct: false, feedback: "Storms are for watching from inside, away from windows." },
        ],
      },
      {
        prompt: "Which of these belongs in a family emergency kit?",
        choices: [
          { label: "Drinking water, blankets, and a battery-powered light", correct: true, feedback: "Right! A kit helps the whole family until helpers arrive or the lights return." },
          { label: "Video games and a swimming suit", correct: false, feedback: "A kit holds what a family needs: water, food that keeps, warmth, and light." },
        ],
      },
    ],
    activity: "Help a grown-up check your family's emergency kit. Count the water, find the blankets, and test the light together.",
    sources: "Ready Kids / Ready.gov family emergency preparedness guidance (family supplies kit; know your meeting place) — descriptive preparedness content, no medical or evacuation instruction beyond go-inside/stay-inside storm basics.",
    version: V,
  },
  {
    id: "lesson-10",
    number: 10,
    title: "Become a Fire Safety Hero",
    host: "The whole crew",
    hostEmoji: "⭐",
    status: "published",
    ageGroup: "Ages 4–8, with a grown-up nearby",
    objectives: "Review the Academy's safety habits and celebrate — then carry the habits home to the whole family.",
    script: [
      "You made it to the last lesson, Junior Firefighter! Let us remember the big ideas together — the whole crew is here.",
      "From Captain Blaze: when a smoke alarm sounds — BEEP! BEEP! BEEP! — get out and stay out. Never go back in, not for toys, not for pets, not for anything. Go to your meeting place and stay there.",
      "From The Rookie: every room needs two ways out — the door, and a window can be the second. And if you must go through smoke, get low and go under the smoke to your way out. Low is how you go — all the way outside.",
      "From Inspector Ember: matches and lighters are grown-up tools. Never touch them. If you find one, tell a grown-up right away. And for a real emergency: get out first, then a grown-up calls 9-1-1 from outside.",
      "One last safety skill, taught exactly the way firefighters teach it. This is only for one thing: if your own clothes catch fire. If your clothes catch fire — STOP. Stop right where you are. Do not run; running makes the flames grow. DROP. Drop to the ground. Cover your face with your hands. ROLL. Roll over and over, back and forth, until the fire is out. Then get help from a grown-up right away.",
      "From Medic Max: helpers are everywhere — firefighters, EMTs, dispatchers, and you. A fire safety hero spots hazards, tells grown-ups, practices the plan, and stays calm. That is you now. Little Learners. Big Safety Skills!",
    ],
    questions: [
      {
        prompt: "The alarm sounds. What are the four steps, in order?",
        choices: [
          { label: "Get out — stay out — go to the meeting place — stay there", correct: true, feedback: "Right! That is the whole rule, in order." },
          { label: "Hide — wait — grab your toys — then go out", correct: false, feedback: "Never hide, never stop for toys. Get out, stay out, meeting place, stay there." },
        ],
      },
      {
        prompt: "Stop, Drop, and Roll is for exactly one thing. What is it?",
        choices: [
          { label: "Only if your own clothes catch fire", correct: true, feedback: "Right — the condition and the action always travel together. Stop, drop, cover your face, and roll until the fire is out." },
          { label: "Any time you see a candle", correct: false, feedback: "Candles are a tell-a-grown-up moment. Stop, Drop, and Roll is only for clothes on fire." },
        ],
      },
    ],
    activity: "Teach-back: tell a grown-up three safety rules you learned in the Academy. Then visit your Passport — and print your certificate together!",
    sources: "Review of the Academy canon — packet §3 SA-02 · §1 EP-16 · §4 SL-03 / SL-04 / SL-05 · §7 ML-01…ML-05 · §8 C9-01 / C9-02 · §5 SD-01…SD-07 (condition prints with the action, per the packet's binding rule).",
    version: V,
  },
];
