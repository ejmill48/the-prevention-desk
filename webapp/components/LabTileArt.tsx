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
 *    ground with the family name. (The "Tile art — still
 *    completing" note that once printed under the name struck
 *    Nov 12, 2026 under CD's ruling 4 — status is a chip, never
 *    a sentence.)
 *    Never a substituted image: the FF-II Command Board emblem
 *    and the Firefighter interior capture were both considered
 *    and refused — each names a different door.
 */
type PhotoTile = { kind: "photo"; dir: string; base: string; pos: string; alt: string };
type MarkTile = { kind: "mark"; png: string; webpBase: string; alt: string };
type NoneTile = { kind: "none"; label: string };
/** A seated plate under /lab/scenes/ (the face cure's scenario
 *  tiles, Nov 14, 2026): one file, cover-fit in the tile frame —
 *  the same seat form the plates themselves serve in the faces. */
type SceneTile = { kind: "scene"; file: string; pos: string; alt: string };
type Tile = PhotoTile | MarkTile | NoneTile | SceneTile;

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
  /* The face cure's scenario tiles (CD package + Addenda 1/2,
   * Nov 14, 2026): one tile per scenario door behind the two
   * studio family doors (lib/lab-door-dressing.ts carries the
   * doors + hooks). MAYDAY plates seat byte-identical from CD's
   * custody — S1 at its v2 BEACON LIFT plate, S4 at its v2
   * BEAT 1 plate; the v1s do not seat. The Size-Up tiles are
   * cuts from the scenarios' own seated Side A plates (the
   * hub-card cure of record), never the QA-failed pre-set cards. */
  "mayday-ranch": {
    kind: "scene",
    file: "mayday-s0-lost-in-the-ranch-tile.jpg",
    pos: "50% 50%",
    alt: "The nozzleman on the line as the smoke banks down and the far end blooms — Lost in the Ranch",
  },
  "mayday-low-air": {
    kind: "scene",
    file: "mayday-s1-low-air-tile.jpg",
    pos: "50% 50%",
    alt: "A pair moving for the stairs, the low-air beacon glowing red on the near pack — Low Air, Mid-Task",
  },
  "mayday-lost-orientation": {
    kind: "scene",
    file: "mayday-s2-lost-orientation-tile.jpg",
    pos: "50% 50%",
    alt: "The rope and the wall hand in zero visibility — Lost Orientation",
  },
  "mayday-entanglement": {
    kind: "scene",
    file: "mayday-s3-entanglement-tile.jpg",
    pos: "50% 50%",
    alt: "A wire curtain down in a basement utility room — Entanglement",
  },
  "mayday-conditions": {
    kind: "scene",
    file: "mayday-s4-conditions-deteriorate-tile.jpg",
    pos: "50% 50%",
    alt: "The imager's screen readable low and washed flat above, a gloved hand down on the floor — Conditions Deteriorate",
  },
  "sizeup-kitchen": {
    kind: "scene",
    file: "sizeup1-kitchen-tile-cut.jpg",
    pos: "50% 50%",
    alt: "The ranch from the front, smoke at the eaves over the kitchen end — cut from the Kitchen Side A plate",
  },
  "sizeup-garage": {
    kind: "scene",
    file: "sizeup2-garage-tile-cut.jpg",
    pos: "50% 50%",
    alt: "The ranch from the front, flames at the front window by the garage — cut from the Garage Side A plate",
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
          />
        </picture>
      </div>
    );
  }

  if (t.kind === "scene") {
    return (
      <div className={`${cls} lt-photo`}>
        <img
          src={`/lab/scenes/${t.file}`}
          alt={t.alt}
          style={{ objectPosition: t.pos }}
          loading="lazy"
        />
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
          <img src={t.png} alt={t.alt} loading="lazy" />
        </picture>
      </div>
    );
  }

  return (
    <div className={`${cls} lt-none`}>
      <p className="lt-family">{t.label}</p>
      {/* HUB CONFORM (CD ruling 4, Nov 12, 2026): "Status is a chip,
          never a sentence" — the "Tile art — still completing" note
          strikes from the tile. The no-art tile renders its frame
          and the family name only. */}
    </div>
  );
}
