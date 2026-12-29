"use client";

/**
 * PlayerFrame — the Lab Player window's fixed frame for the Hub rooms
 * (CD's design + addendum, Nov 16, 2026): one slim Ink Slate head bar
 * fixed at the top and never scrolling — the room's name, the state
 * seat, and Close, always visible at the right. The state seat carries
 * only state the room's engine actually holds (CD Family 2 condition
 * 1): where an engine exposes none to the frame, the seat stands
 * empty — no standing text dressed as state. Close is the Return:
 * back to the room's page, which keeps the door.
 *
 * Inc226 recovery: absent from the isolated tree with the whole
 * /play subtree; restored verbatim from the Nov 16, 2026 build
 * source map in Catalog custody (1sBcKOv4AyqPfy72g2wB9X1XzSmKjwvcQ).
 */
import type { ReactNode } from "react";
import { closePlayer } from "@/lib/player-return.client";

export default function PlayerFrame({
  title,
  state,
  returnHref,
  children,
}: {
  title: string;
  state?: string;
  returnHref: string;
  children: ReactNode;
}) {
  return (
    <div className="ply">
      <div className="ply-bar">
        <span className="ply-room">{title}</span>
        {state ? <span className="ply-phase">{state}</span> : null}
        <button type="button" className="ply-close" onClick={() => closePlayer(returnHref)}>
          Close ✕
        </button>
      </div>
      <div className="ply-main">{children}</div>
    </div>
  );
}
