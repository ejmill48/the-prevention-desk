/**
 * Station Store hub — the preview picks of record.
 *
 * This file is the ONE named place the hub's two preview rails
 * key to (seat relay, Oct 28, 2026, 23:59 EDT: "In the store
 * have some previews of the best ones"). A rail renders only
 * when its list is non-empty — an empty rail renders nothing
 * (no placeholder cards, no invented picks). Previews are
 * presentation only: name + cover/image, dooring onward like
 * their shelves do. NO price ever prints on the hub, previews
 * included, and no sales or rankings language attaches (no
 * sales exist to rank by).
 */

export type HubPick = {
  /** The pick's name, exactly as the naming chair filed it. */
  name: string;
  /** Cover/image path (served from /public) or, for gear, the
   *  byte-exact copy of the adopted art of record. */
  image: string;
  /** Where the preview doors onward — the shelf's own door. */
  href: string;
  /** Gear captions ride the struck concept; digital picks
   *  carry name + cover only (no caption was filed for them). */
  caption?: string;
};

/**
 * THE PREP SHELF — digital picks of record (Money via the seat,
 * Oct 29, 2026): ICC Fire Inspector II — Exam System ·
 * Firefighter I — Exam System · NREMT EMT — Exam System ·
 * All-Access Pass. Covers are the certs' covers of record from
 * the tree (components/CertCover.tsx COVERS; All-Access carries
 * the master emblem, as on the /products wall). Doors follow
 * the shelf's own rule (/products doorFor): a cert product
 * doors to its cert face; All-Access, carrying no cert, doors
 * to /pricing.
 *
 * FIFTH NAMED, NOT SEATED: Career Track — the rail mirrors the
 * Gear band's four-form; a fifth is not squeezed into a
 * four-form (named-not-seated, Money's terms via the seat).
 * HazMat carries NO pick (Money's disposition: the line is in
 * build and its faces carry no prices) — no HazMat preview.
 */
export const PREP_PICKS: HubPick[] = [
  {
    name: "ICC Fire Inspector II — Exam System",
    image: "/brand/icc-fi2-emblem.png",
    href: "/cert/fi2",
  },
  {
    name: "Firefighter I — Exam System",
    image: "/brand/ff1-curb.png",
    href: "/cert/ff1",
  },
  {
    name: "NREMT EMT — Exam System",
    image: "/brand/emt-cover.png",
    href: "/cert/emt",
  },
  {
    name: "All-Access Pass",
    image: "/brand/master-emblem.png",
    href: "/pricing",
  },
];

/**
 * THE GEAR RACK — THE WEAR (concept v5, sha 3503dc87…; seat
 * relays, Oct 29, 2026, 00:03–00:12 EDT). The rail carries
 * CLOTHING WEAR ONLY — previews of what can be bought;
 * designs ON GARMENTS count, bare marks and plates do not.
 * Lineage, in one line: v2 four (FIRST DUE · THE CONGRATS
 * COIN · KNOW THE WHY · NO WORDS) → v3 newer-work four
 * (TURNOUT STILL LIFE · THE STANDARD · PD MONOGRAM SEAL ·
 * CROSSED TOOLS ROUNDEL) → the wear-only conform (Turnout
 * deleted rail-only, both bare marks off) → v5 three
 * garments (FIRST DUE · THE STANDARD — FLEECE · THE
 * STANDARD — TEE).
 *
 * SEATED (two of the v5 three):
 * · FIRST DUE — the crewneck mockup of record
 *   (files/brand/merch/step4-flagships-2026-10-27/
 *   CD3-05-first-due-crewneck-mockup.png, copied byte-exact,
 *   sha256 a8032414…, to /public/brand/station-store/
 *   first-due-crewneck.png; verified by eye against the v5
 *   tile). Caption as struck in v5.
 * · THE STANDARD — FLEECE — the embroidered-mark fleece
 *   proposal art (same folder,
 *   standard-embroidered-mark-fleece-proposal.png, copied
 *   byte-exact, sha256 56420907…, to /public/brand/
 *   station-store/the-standard.png). Its status, in the
 *   seat's words: "the pair passed as design proposals; the
 *   direction's adoption still rides R-6." It seats as CD's
 *   named pick of record; NO adoption claim prints for it —
 *   its caption is the struck one.
 *
 * FAR-RIGHT TILE — CONFLICT SETTLED (seat correction,
 * Oct 29, 2026): the tile is WEE WOO.
 * · SIDE A — WEE WOO tee (seat relay, Eric, Oct 29, 2026,
 *   00:12 EDT): the WEE WOO tee (D2-11 · EMS · "IT MEANS
 *   MOVE."), sent by Eric from the Design Bank Scan Book,
 *   replacing THE STANDARD — TEE. Grounding of record:
 *   "WEE WOO — Tee" in the Desk store, Shopify 8154607419568,
 *   DRAFT, BC3001 Athletic Heather + White, 16 variants.
 *   → RULED the seating pick by the seat's correction.
 * · SIDE B — EMT-1 (Creative Director filing, Oct 29, 2026,
 *   00:15 EDT; concept v7, sha ad1c60d8…): EMT-1, the EMT
 *   line's navy crewneck — PRESERVED on the record as a
 *   SUPERSEDED lane pick (it crossed with Eric's 00:12
 *   naming); it is NOT the seating input and does not seat.
 * CLOSURE SEQUENCE OF RECORD (CD reconciliation, Oct 29,
 * 2026): (1) v7 (EMT-1) was struck from the seat's earlier
 * charge; (2) Eric then named WEE WOO himself (00:12 EDT);
 * (3) the seat corrected its own relay in the same minutes —
 * the owner's named picture governs; EMT-1's conform stands
 * preserved as the lane's pick, superseded; (4) CD verified
 * (design from his upload ✓ · product 8154607419568
 * standing ✓ · placed-size flag named) and seated WEE WOO
 * as concept v8 (sha 74de0ee8…). No Eric ruling is
 * outstanding — his naming IS the ruling.
 *
 * SEATED (concept v8): WEE WOO from the owner-upload crop —
 * files/brand/merch/homepage-imagery-2026-10-28/WEE WOO Tee
 * - D2-11 - Owner Upload Crop - 2026-10-29.png (167,621 B,
 * sha256 fd634de5…), copied byte-exact to /public/brand/
 * station-store/wee-woo-tee.png. FIT RULE for this tile:
 * the tee shows WHOLE — contain-fit on its white field,
 * never cover-cropped (the rail's contain-fit form already
 * carries this).
 * ART SUPERSEDED — v10 (seat, Oct 29, 2026; DECIDED UNDER
 * MANDATE at the seat, logged there, reversible on Eric's
 * word): the PHOTOGRAPHIC mockup seats; the flat Scan Book
 * illustration (the owner-upload crop above) stands down
 * from the rail — preserved in this record, not erased (its
 * webapp copy was removed at the swap; the source of record
 * stands in the brand files). Tile art of record now:
 * files/brand/merch/homepage-imagery-2026-10-28/
 * media-generation-wee-woo-tee-photographic-mocku-0-….webp
 * (337,750 B, sha256 5e8953b1…; CD's generation,
 * letter-verified against the design of record at CD/seat),
 * copied byte-exact to /public/brand/station-store/
 * wee-woo-tee.webp (the raw generation filename does not
 * ship). FIT as served under v10: garment whole,
 * contain-fit on the photographic field (v10's framing
 * governs over the crop's white-field framing). The tile
 * itself is unchanged: still WEE WOO, D2-11, Eric's naming. CD's verification chain: design of record
 * from Eric's upload + the Scan Book (D2-11) · product
 * standing, Shopify 8154607419568, priced + draft-built per
 * the lane manifest (Eric's own "★ ERIC PICK — 'Love.'") ·
 * higher-fidelity source also on disk at files/brand/merch/
 * new-designs-2026-10-24/lane-d2/d2-11-wee-woo-on-light.svg
 * (the tile seats the crop, per CD). INPUT CLOSED.
 * ⚠ FLAG RIDING THE TILE (named, not smoothed; a store-side
 * audit item at CD/Brand, NOT a hub defect and NOT a hold):
 * the store audit's placed-size verification for this
 * product is OPEN — the editor auto-placed the art at
 * 15.00″ × 7.77″ off embedded 240-DPI metadata vs the
 * composed size, uncured on disk; the audit verifies placed
 * ink width against the BC3001 front print area.
 * THE STANDARD — TEE's proposal art was sourced during the
 * v5 read (standard-woven-label-tee-proposal.png, sha256
 * 9e08087a…) but is NOT copied into the webapp and NOT
 * seated — the tee stands down from the rail only.
 * THE RAIL OF RECORD: FIRST DUE · THE STANDARD — FLEECE ·
 * WEE WOO — three garments, all seated.
 */
export const GEAR_PICKS: HubPick[] = [
  {
    name: "FIRST DUE",
    image: "/brand/station-store/first-due-crewneck.png",
    href: "https://shop.thepreventiondesk.com",
    caption: "The flagship, on its crewneck.",
  },
  {
    name: "THE STANDARD — FLEECE",
    image: "/brand/station-store/the-standard.png",
    href: "https://shop.thepreventiondesk.com",
    caption: "The embroidered fleece of the passed pair.",
  },
  {
    name: "WEE WOO",
    image: "/brand/station-store/wee-woo-tee.webp",
    href: "https://shop.thepreventiondesk.com",
    caption: "\"IT MEANS MOVE.\" D2-11, EMS.",
  },
];

export type HubBundle = {
  /** The bundle's ruled consumer name (the seat's proposal of
   *  record, Oct 28, 2026, 23:59 EDT — named, never priced). */
  name: string;
  /** Figure-free scope line, from the catalog entry's own name. */
  scope: string;
  /** Where the strip doors onward — /pricing, by doorFor. */
  href: string;
};

/**
 * THE BUNDLES STRIP — the ruled consumer bundles by name
 * (Eric's ruling via the seat, Oct 29, 2026, 01:40 EDT:
 * "Approve" — ADD BOTH, the gift door and this strip; CD's
 * composition of record seats the strip below the wear rail,
 * after the gift door, before FIND THE STORES).
 *
 * Names of record: Guides Bundle · Systems Bundle · Career
 * Track (the seat's Oct 28 proposal, ruled in Oct 29). Scope
 * lines are the catalog entries' own figure-free descriptors
 * (lib/products.ts) — NO price ever prints on the hub, the
 * strip included.
 *
 * DOOR TARGETS — the estate's door grammar of record
 * (/products doorFor): a product carrying a cert doors to its
 * cert face; a product carrying NO cert doors to /pricing.
 * All three bundles carry no cert, so each doors to /pricing
 * — the same door the All-Access preview above takes.
 *
 * Crew/department bundles and packs are NOT on this strip:
 * crew ordering routes through Training Division (the struck
 * limb stays struck).
 */
export const BUNDLES: HubBundle[] = [
  { name: "Guides Bundle", scope: "Inspector I + II Study Guides", href: "/pricing" },
  { name: "Systems Bundle", scope: "Inspector I + II Exam Systems", href: "/pricing" },
  {
    name: "Career Track",
    scope: "Inspector I + II — Guides + Systems, the whole path",
    href: "/pricing",
  },
];
