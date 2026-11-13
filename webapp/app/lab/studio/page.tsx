import { permanentRedirect } from "next/navigation";

/**
 * The Size-Up Studio TO Configurator MOVED (Placement Batch 1,
 * Oct 28, 2026). Its face now lives in the Training Officer tab at
 * /bureau/training-officer/studio (placement census row 1: the
 * drill leader's officer tool re-homes to the tab; seat ruling
 * Q-A1 settled the access — the tab's law governs, existing member
 * holders grandfathered by grant). This route is the emptied old
 * home: it serves no face and holds no gate — it answers every
 * arrival with a permanent redirect (308) to the new home, so no
 * reference to the old home strands: the Lab hub's conformed door,
 * the sitemap's retired entry, and any link minted before the move
 * all land on the Configurator itself. A #studio-<code> fragment
 * rides the redirect (a Location without a fragment inherits the
 * arrival's, per RFC 7231 §7.1.2) and decodes at the new home
 * against the holder's entitled bases, exactly as the O1-B cure
 * built it here. The member Size-Up runs never lived on this
 * route — they stay in the Lab as activities, untouched.
 */
export default function StudioMovedPage() {
  permanentRedirect("/bureau/training-officer/studio");
}
