import type { LabCard } from "@/lib/lab-lookup";

/**
 * LabTileArt — the Picture Plan Item 4 family tiles (More Pictures,
 * Less Book, adopted whole by Eric, CEO seat, Oct 30, 2026; treatment
 * of record: CD Treatment Supply Pack #1 §4). ONE tile system for the
 * Lab hub's family doors: a photographic or mark tile at the door's
 * head, 4:3 class, the family name and line under it in the hub's
 * standing card/section anatomy. Art names the door only — no
 * decoration tiles, no new art commissioned or generated.
 *
 * Tiles, per the pack's assignments (§4), keyed by tile name:
 *  - PHOTOGRAPHIC (cover-fit, face-safe object position read at
 *    display size): photo-id → the DVIDS doorway-entry keeper
 *    (classA-doorway-entry-msa-scba-dvids-7122483; a crew making
 *    entry, MSA SCBA — the Photo ID family's read-the-scene door).
 *    Served as mechanical derivatives under /brand/lab-tiles/
 *    (master of record stays CD-side in files/brand/merch/).
 *    read-the-imager → the PLUME KEEPER, the pack's interim form:
 *    the Imager's own scene art does not exist as a tile asset —
 *    its scenes are data-field SVG renders whose authored set
 *    stands EMPTY behind the Step 6 accuracy gate, and its fixture
 *    scenes are test data that never render as the product's face
 *    (the TIC record's own honesty lines). The interim keeper
 *    seats until real scene art lands; the tile claims nothing
 *    past the gate.
 *  - MARK (contain-fit, shown whole on the tile's ink ground):
 *    lab-room → the master emblem, the marks family's served
 *    display head (adjudication, named in the build record: the
 *    pack names the family, no single mark; the master emblem is
 *    the family's head of record, already served at tile
 *    resolutions). Heads the Lab room set's present doors (Word
 *    Games · The Casebook; Mark the Stem's door is launch-hidden
 *    and takes the same tile when it restores).
 *  - NO ART (command-sizeup): the pack assigns Command & Size-Up
 *    "GEN2-7 anchor art of record" — no asset under that name or
 *    created for GEN2-7 exists anywhere in the estate (census of
 *    files/brand + webapp/public, by name and by record reference,
 *    in the build record). The tile renders its 4:3 frame and
 *    ground with the Presence-Law honest state printed on it.
 *    Never a substituted image: the FF-II Command Board emblem
 *    and the Firefighter interior capture were both considered
 *    and refused — each names a different door.
 */
type PhotoTile = { kind: "photo"; dir: string; base: string; pos: string; alt: string };
type MarkTile = { kind: "mark"; png: string; webpBase: string; alt: string };
type NoneTile = { kind: "none"; label: string };
type Tile = PhotoTile | MarkTile | NoneTile;

const TILES: Record<string, Tile> = {
  "command-sizeup": { kind: "none", label: "Command & Size-Up" },
  "read-the-imager": {
    kind: "photo",
    dir: "track-bands",
    base: "ff2-plume",
    pos: "50% 50%",
    alt: "A rising smoke plume — Read the Imager, the thermal-imager lab",
  },
  "photo-id": {
    kind: "photo",
    dir: "lab-tiles",
    base: "doorway-entry",
    pos: "50% 0%",
    alt: "A crew making entry at a doorway, hose line in hand — the Photo ID Deck",
  },
  "lab-room": {
    kind: "mark",
    png: "/brand/master-emblem.png",
    webpBase: "/brand/master-emblem",
    alt: "The Prevention Desk master emblem — the Lab room set",
  },
};

const PHOTO_WIDTHS = [640, 1024, 1600];
const MARK_WIDTHS = [480, 768];

/** The hub card → tile map: only the pack's named families carry a
 *  tile. MAYDAY and every other card kind keep their standing face. */
export function labTileForCard(c: LabCard): string | null {
  if (c.kind === "sizeup") return "command-sizeup";
  if (c.kind === "tic") return "read-the-imager";
  return null;
}

export default function LabTileArt({
  tile,
  section = false,
}: {
  /** Tile key from the TILES record. */
  tile: string;
  /** Section-door form (Casebook · Photo ID): the tile heads a
   *  prose section rather than a card, at tile measure. */
  section?: boolean;
}) {
  const t = TILES[tile];
  if (!t) return null;
  const cls = `lab-tile${section ? " lt-section" : ""}`;

  if (t.kind === "photo") {
    const srcSet = (ext: string) =>
      PHOTO_WIDTHS.map((w) => `/brand/${t.dir}/${t.base}-${w}.${ext} ${w}w`).join(", ");
    const sizes = section ? "(max-width: 760px) 92vw, 430px" : "(max-width: 760px) 92vw, 380px";
    return (
      <div className={`${cls} lt-photo`}>
        <picture>
          <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
          <img
            src={`/brand/${t.dir}/${t.base}-1600.jpg`}
            srcSet={srcSet("jpg")}
            sizes={sizes}
            alt={t.alt}
            style={{ objectPosition: t.pos }}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>
    );
  }

  if (t.kind === "mark") {
    return (
      <div className={`${cls} lt-mark`}>
        <picture>
          <source
            type="image/webp"
            srcSet={`${MARK_WIDTHS.map((w) => `${t.webpBase}-${w}.webp ${w}w`).join(", ")}, ${t.webpBase}.webp 1124w`}
            sizes="(max-width: 760px) 92vw, 430px"
          />
          <img src={t.png} alt={t.alt} loading="lazy" decoding="async" />
        </picture>
      </div>
    );
  }

  return (
    <div className={`${cls} lt-none`}>
      <p className="lt-family">{t.label}</p>
      <p className="lt-note">Tile art — still completing</p>
    </div>
  );
}
