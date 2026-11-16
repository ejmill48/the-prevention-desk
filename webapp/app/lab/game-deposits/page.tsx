import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import {
  GAME_DEPOSIT_GROUPS,
  GAME_DEPOSIT_PLACEMENTS,
  RESERVED_GAME_DEPOSIT_KILLS,
  SOURCE_GATED_GAME_DEPOSIT,
  TRIAL_KILLED_GAME_DEPOSIT,
} from "@/lib/game-deposits";

export const metadata: Metadata = {
  title: "Game Deposits — Placement Index — The Prevention Desk",
  alternates: { canonical: "/lab/game-deposits" },
  description:
    "The placement index for the Desk's deposited game ideas: every adopted placement names its Lab Room, desk shelf, or host surface and the state of the game itself.",
  openGraph: {
    title: "Game Deposits — Placement Index — The Prevention Desk",
    description:
      "Every deposited game idea has a named spot — Lab Room, a related desk shelf, or its named host — and an honest build state.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Game Deposits — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Game Deposits — Placement Index — The Prevention Desk",
    description:
      "Every deposited game idea has a named spot — Lab Room, a related desk shelf, or its named host — and an honest build state.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Game Deposits — The Prevention Desk" }],
  },
};

export default function GameDepositsPage() {
  /* LAUNCH STATE (Nov 11, 2026 — GATE IN THE FOLD, seat ruling
   * SIDE A over PLI's Claims Annex item 9): while "game-deposits"
   * stands in LAUNCH_HIDDEN_LAB (lib/launch-state.ts), this route
   * renders the withheld face below — the placement index is the
   * Desk's internal registry, process furniture end to end, and
   * no internal material serves inside the core at launch. The
   * registry itself stands whole behind this gate:
   * GameDepositsRegistry below and lib/game-deposits.ts are
   * byte-preserved, and deleting the launch-state entry restores
   * the index — that deletion is the whole un-gate act. */
  if (LAUNCH_HIDDEN_LAB.has("game-deposits")) {
    return <GameDepositsWithheldFace />;
  }
  return <GameDepositsRegistry />;
}

function GameDepositsWithheldFace() {
  return (
    <section>
      <p className="qotd-domain">Training Lab · Placement index</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🎲 Game deposits</h1>
      <p style={{ maxWidth: 720, color: "var(--slate)" }}>
        <strong>Still completing — held out of the launch core, and it returns when the registry has a ruled use.</strong>
      </p>
      <DoorRow
        label="From here"
        doors={[{ href: "/lab", label: "Back to the Training Lab" }]}
      />
      <p style={{ marginTop: 24 }}>
        <Link className="btn alt" href="/lab">
          Back to the Training Lab →
        </Link>
      </p>
    </section>
  );
}

function GameDepositsRegistry() {
  return (
    <section>
      <p className="qotd-domain">Training Lab · Placement index</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🎲 Game deposits</h1>
      <p className="lede" style={{ maxWidth: 720 }}>
        Every game idea the Desk deposited has a place to land. This index gives
        twenty-three deposits a named spot — the Lab Room, a related desk shelf,
        or the host they were designed to live inside — and states plainly
        whether the game itself is built, held, or still owed.
      </p>
      <p style={{ maxWidth: 720, color: "var(--slate)" }}>
        A spot is not a play button. Nothing on this page calls an unbuilt game
        playable, and a game under an accuracy or content hold keeps that hold
        here. The four panel-kill candidates stay reserved below with no spot
        built, Pass the Nozzle stays source-gated, and The Request Board
        stands below as killed at its trial — no spot built for it either.
      </p>

      <DoorRow
        label="Placement groups"
        doors={[
          { href: "#lab-room", label: "Lab Room" },
          { href: "#desk-shelves", label: "Related desk shelves" },
          { href: "#named-hosts", label: "Inside named hosts" },
          { href: "#reserved", label: "No spot built" },
          { href: "/lab", label: "Back to the Training Lab" },
        ]}
      />

      {GAME_DEPOSIT_GROUPS.map((group) => {
        const items = GAME_DEPOSIT_PLACEMENTS.filter((item) => item.group === group.id);
        return (
          <div key={group.id} id={group.id}>
            <h2>{group.title}</h2>
            <p style={{ maxWidth: 720, color: "var(--slate)" }}>{group.intro}</p>
            <div className="cards">
              {items.map((item) => (
                <article className="card" id={item.slug} key={item.slug}>
                  <span className="status">{item.status}</span>
                  <h3>{item.name}</h3>
                  <p className="pairline">
                    Deposit: {item.deposit}
                    <br />
                    Spot: {item.spot}
                  </p>
                  <p>{item.state}</p>
                  <p>
                    <b>Next gate:</b> {item.nextGate}
                  </p>
                  {item.hostHref && item.hostLabel && (
                    <p>
                      <Link className="doorlink" href={item.hostHref}>
                        {item.hostLabel} →
                      </Link>
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        );
      })}

      <div id="reserved">
        <h2>Reserved, killed, and source-gated — no spot built</h2>
        <div className="cards" style={{ maxWidth: 720 }}>
          <article className="card">
            <span className="status">Reserved — no spot built</span>
            <h3>Panel-kill candidates</h3>
            <p>
              {RESERVED_GAME_DEPOSIT_KILLS.join(" · ")}. These four names are
              accounted for so they are not lost, but no Lab spot is built for
              them until the seat confirms the kill or directs another
              disposition.
            </p>
          </article>
          <article className="card">
            <span className="status">Source-gated — no spot built</span>
            <h3>{SOURCE_GATED_GAME_DEPOSIT.name}</h3>
            <p>
              This deposit stays parked on {SOURCE_GATED_GAME_DEPOSIT.condition}.
              No spot is built until that source condition clears.
            </p>
          </article>
          <article className="card">
            <span className="status">Killed at trial — no spot built</span>
            <h3>
              {TRIAL_KILLED_GAME_DEPOSIT.name} ({TRIAL_KILLED_GAME_DEPOSIT.deposit})
            </h3>
            <p>
              This deposit was killed at its panel trial: its own data gate was
              the verdict — before launch there are no real requests, and an
              empty or seeded board would be fabricated proof. It stays dead
              until its revival condition exists:{" "}
              {TRIAL_KILLED_GAME_DEPOSIT.revival}. The requests channel keeps
              its mailbox face meanwhile.
            </p>
          </article>
        </div>
      </div>

      <p style={{ marginTop: 24 }}>
        <Link className="btn alt" href="/lab">
          Back to the Training Lab →
        </Link>
      </p>
    </section>
  );
}
