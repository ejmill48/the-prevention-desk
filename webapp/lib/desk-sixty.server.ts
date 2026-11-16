/**
 * Server-side presence check for the B-1 video's named inputs
 * (lib/desk-sixty.ts). The slot's render is gated on the VIDEO file
 * alone: `ready` only when public/media/desk-in-60.mp4 exists. The
 * composed poster is already placed at its path of record — poster
 * presence alone NEVER flips the slot or makes any video claim.
 * `captions` reads the captions file's presence alongside. The check
 * runs when the homepage renders its static shell (build/prerender
 * time in this Next build), so no code edit is needed when the video
 * drops in — the next build after it lands takes the slot. Its one
 * limitation, named: a file dropped into a RUNNING server's public/
 * directory does not flip the slot until the next build/deploy, even
 * though the file itself would already serve.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { DESK_SIXTY } from "@/lib/desk-sixty";

function publicFileExists(publicPath: string): boolean {
  return existsSync(join(process.cwd(), "public", publicPath.replace(/^\//, "")));
}

export function deskSixtyStatus(): { ready: boolean; captions: boolean } {
  return {
    /* Keyed on the VIDEO file alone, per the chair's conform: the
       poster stands placed at its path and never activates the
       treatment by itself. */
    ready: publicFileExists(DESK_SIXTY.video),
    captions: publicFileExists(DESK_SIXTY.captions),
  };
}
