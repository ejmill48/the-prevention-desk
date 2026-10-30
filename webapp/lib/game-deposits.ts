/**
 * Game-deposit placement index (Placement Program Lane 1, Oct 29, 2026).
 *
 * Source map: Secretary & Master List, Master List §11 Entry 343 —
 * NOT-WORKED-IN consolidated report, cluster 1 (Game deposits — 29).
 *
 * This module records placement only. A named spot is not a claim that
 * the game is built, passed, or playable. The four panel-KILL candidates
 * are deliberately not placement entries: their spots stay reserved
 * until the seat confirms the kill or directs another disposition.
 * GEN2-8 (The Request Board) is likewise not a placement entry: it was
 * KILLED at its panel trial on its data gate (Grand Consensus Audit,
 * Oct 17, 2026) and stays dead until its revival condition is met.
 */

export type GameDepositGroupId = "lab-room" | "desk-shelves" | "named-hosts";

export interface GameDepositPlacement {
  slug: string;
  name: string;
  deposit: string;
  group: GameDepositGroupId;
  spot: string;
  status: string;
  state: string;
  nextGate: string;
  hostLabel?: string;
  hostHref?: string;
}

export const GAME_DEPOSIT_GROUPS: {
  id: GameDepositGroupId;
  title: string;
  intro: string;
}[] = [
  {
    id: "lab-room",
    title: "Lab Room",
    intro:
      "Standalone game deposits whose home is the Lab Room. The Lab hub doors here once; each card names the deposit's own state instead of multiplying unfinished doors across the estate.",
  },
  {
    id: "desk-shelves",
    title: "Related desk shelves",
    intro:
      "Deposits that belong beside a pathway or crew surface rather than in the cross-track room alone. Their parent shelf is named on every card.",
  },
  {
    id: "named-hosts",
    title: "Inside their named hosts",
    intro:
      "These deposits were proposed as modes or folds inside another game or drill surface. The host is the spot; the deposit does not become a standalone door unless a later ruling says so.",
  },
];

export const GAME_DEPOSIT_PLACEMENTS: GameDepositPlacement[] = [
  // Lab Room — New Game Ideas deposits.
  {
    slug: "trace-the-fault",
    name: "Trace the Fault",
    deposit: "NGR-05",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state: "Placed on the Lab Room shelf. No game build is claimed.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  {
    slug: "read-the-heat",
    name: "Read the Heat",
    deposit: "NGR-10",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state: "Placed on the Lab Room shelf. No game build is claimed.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  {
    slug: "under-load",
    name: "Under Load",
    deposit: "NGR-13",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state: "Placed on the Lab Room shelf. No game build is claimed.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  {
    slug: "teach-the-probie",
    name: "Teach the Probie",
    deposit: "NGR-14",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state: "Placed on the Lab Room shelf. No game build is claimed.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  {
    slug: "clear-path",
    name: "Clear Path",
    deposit: "NGR-06",
    group: "lab-room",
    spot: "Lab Room",
    status: "Accuracy hold",
    state:
      "The game is built, but its route stays launch-hidden while its content awaits the accuracy pass. This index does not restore its door early.",
    nextGate: "Eric's accuracy pass; the existing route restores when that pass lands.",
  },
  {
    slug: "one-true-cause",
    name: "One True Cause",
    deposit: "NGR-07",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state: "Placed on the Lab Room shelf. No game build is claimed.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  {
    slug: "fix-the-work",
    name: "Fix the Work / Break the Chain",
    deposit: "NGR-02",
    group: "lab-room",
    spot: "Lab Room",
    status: "Content hold",
    state:
      "Fix the Work is built, but its route stays launch-hidden behind its content and access gates. Break the Chain is carried as the deposit's paired name, not as a separate playable game.",
    nextGate: "The content hold and gate must clear before its existing door restores.",
  },
  // Lab Room — Generation 2 deposits.
  {
    slug: "write-the-notice",
    name: "Write the Notice",
    deposit: "GEN2-2",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state: "Placed on the Lab Room shelf. No game build is claimed.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  {
    slug: "the-pass-card",
    name: "The Pass Card",
    deposit: "GEN2-3",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state: "Placed on the Lab Room shelf. No game build is claimed.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  {
    slug: "chart-it",
    name: "Chart It",
    deposit: "GEN2-4",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state:
      "Placed on the Lab Room shelf and named as the future host for The Refusal. Neither the host nor the fold is built.",
    nextGate: "The game-deposit class disposition, then a host build charge.",
  },
  {
    slug: "the-drill-brief",
    name: "The Drill Brief",
    deposit: "GEN2-5",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state: "Placed on the Lab Room shelf. No game build is claimed.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  {
    slug: "three-zones",
    name: "Three Zones",
    deposit: "GEN2-6",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state: "Placed on the Lab Room shelf. No game build is claimed.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  {
    slug: "command-post",
    name: "Command Post",
    deposit: "GEN2-7",
    group: "lab-room",
    spot: "Lab Room",
    status: "Build owed",
    state: "Placed on the Lab Room shelf. No game build is claimed.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  // Related desk shelves.
  {
    slug: "right-hospital-first-time",
    name: "Right Hospital, First Time",
    deposit: "NGR-09",
    group: "desk-shelves",
    spot: "EMT desk lab shelf",
    status: "Accuracy hold",
    state:
      "The game is built, but its route stays launch-hidden while its first sets await the accuracy pass. This index does not restore its door early.",
    nextGate: "Eric's accuracy pass; the existing route restores when that pass lands.",
    hostLabel: "Open the EMT desk's Lab section",
    hostHref: "/cert/emt#lab",
  },
  {
    slug: "talk-them-through-it",
    name: "Talk Them Through It",
    deposit: "NGR-08",
    group: "desk-shelves",
    spot: "Dispatch-adjacent lab shelf",
    status: "Build owed",
    state:
      "Placed on the Dispatch-adjacent lab shelf. This deposit is distinct from Talk to Dispatch, and no part of the tutor is presented as this game.",
    nextGate: "The game-deposit class disposition, then a build charge.",
  },
  {
    slug: "same-scenario-crew-run",
    name: "Same-Scenario Crew Run",
    deposit: "NGR-12",
    group: "desk-shelves",
    spot: "Crew Training / Training Division shelf",
    status: "Build owed",
    state:
      "Placed on the Crew Training shelf inside Training Division. No crew session or run is claimed.",
    nextGate: "The game-deposit class disposition, then a Training Division build charge.",
    hostLabel: "Open Crew Training in Training Division",
    hostHref: "/bureau/training-officer#crew-training",
  },

  // Inside named hosts.
  {
    slug: "call-your-shot",
    name: "Call Your Shot / Price Your Certainty",
    deposit: "New Game Ideas merge deposit",
    group: "named-hosts",
    spot: "Inside The Ledger",
    status: "Host owed",
    state:
      "A same-named confidence mark appears in some practice flows, but that is not this deposit's adoption into The Ledger. The named host is not built as a standalone surface.",
    nextGate: "A host ruling and build charge for The Ledger.",
  },
  {
    slug: "fit-the-building",
    name: "Fit the Building",
    deposit: "New Game Ideas merge deposit",
    group: "named-hosts",
    spot: "Inside Clear Path",
    status: "Held with host",
    state:
      "Fit the Building already stands as Clear Path's closing phase in the built game. It inherits Clear Path's accuracy hold and has no separate door.",
    nextGate: "Clear Path's accuracy pass restores the host and this phase together.",
    hostLabel: "Read Clear Path's placement state",
    hostHref: "#clear-path",
  },
  {
    slug: "the-refusal",
    name: "The Refusal",
    deposit: "New Game Ideas merge deposit",
    group: "named-hosts",
    spot: "Inside Chart It (GEN2-4), in the Lab Room",
    status: "Host owed",
    state: "Placed as a fold inside Chart It. Neither the host nor the fold is built.",
    nextGate: "Chart It's class disposition and host build charge.",
    hostLabel: "Read Chart It's placement state",
    hostHref: "#chart-it",
  },
  {
    slug: "beyond-the-orange-book",
    name: "Beyond the Orange Book",
    deposit: "New Game Ideas merge deposit",
    group: "named-hosts",
    spot: "Inside FG-54",
    status: "Host owed",
    state: "Placed inside FG-54. That host has no surface in the current webapp.",
    nextGate: "FG-54 must be built or ruled before this deposit can be exercised.",
  },
  {
    slug: "the-isolator",
    name: "The Isolator",
    deposit: "New Game Ideas merge deposit",
    group: "named-hosts",
    spot: "Inside part-task drill mode",
    status: "Host mode owed",
    state: "Placed as a part-task drill mode, not as a standalone game door. The mode is not built.",
    nextGate: "A part-task drill-mode build charge.",
  },
  {
    slug: "two-cases-one-rule",
    name: "Two Cases, One Rule",
    deposit: "New Game Ideas merge deposit",
    group: "named-hosts",
    spot: "Inside FG-38",
    status: "Host owed",
    state: "Placed inside FG-38. That host has no surface in the current webapp.",
    nextGate: "FG-38 must be built or ruled before this deposit can be exercised.",
  },
  {
    slug: "call-it-clear",
    name: "Call It Clear",
    deposit: "New Game Ideas merge deposit",
    group: "named-hosts",
    spot: "Inside Spot the Violation — Apply mode",
    status: "Host mode owed",
    state:
      "Spot the Violation already stands as job-skills practice on the inspector desks. Its Apply mode — this deposit's spot — is not built.",
    nextGate: "An Apply-mode build charge on the existing host.",
    hostLabel: "Open Spot the Violation's desk section",
    hostHref: "/cert/fi1#practicals",
  },
];

/** Panel-KILL candidates: accounted for, but no spot is built. */
export const RESERVED_GAME_DEPOSIT_KILLS = [
  "After the Alarm",
  "The Locked Floor",
  "Make It Work (Inspector form)",
  "Four Action Points (standalone)",
] as const;

/** A source-gated deposit: accounted for, but no spot is built. */
export const SOURCE_GATED_GAME_DEPOSIT = {
  name: "Pass the Nozzle",
  condition: "Its source's A6 condition",
} as const;

/**
 * A trial-killed deposit: accounted for, but no spot is built.
 * GEN2-8 was KILLED at its L15 panel trial — its own data gate was the
 * verdict (Grand Consensus Audit results, Oct 17, 2026): pre-launch
 * there are no real requests, and an empty or seeded board would be
 * fabricated proof. Killed stays dead; the revival condition is the
 * concept's own: real requests in the ledger, shipped entries visible.
 */
export const TRIAL_KILLED_GAME_DEPOSIT = {
  name: "The Request Board",
  deposit: "GEN2-8",
  revival:
    "real member requests in the requests ledger, with shipped entries visible on the first screen",
} as const;
