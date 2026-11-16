/**
 * TrackBand — the Picture Plan Item 2 header band (More Pictures,
 * Less Book, adopted whole by Eric, CEO seat, Oct 30, 2026; treatment
 * of record: CD Treatment Supply Pack #1 §2). ONE component, every
 * instance: a 16:6 band at the head of each certification desk's
 * hero, the track title (the desk's own H1) over the band's
 * lower-left on the deepened hero-gradient, the track's signature
 * plate behind it.
 *
 * Plates, per the pack's assignments (§2), keyed by desk:
 *  - PHOTOGRAPHIC (cover-fit, face-safe object positions read at
 *    display size): ff1 → the DVIDS interior burn-building crew
 *    capture · ff2 → the Commons plume (the pack's FF-II alternate:
 *    fire behavior) · emt → the USFA box-ambulance supplies capture.
 *    Served as mechanical derivatives under /brand/track-bands/
 *    (masters of record stay CD-side in files/brand/merch/).
 *    CERT-FACE CONFORM (CD's ONE DOOR ruling + survivor schedule,
 *    Nov 14, 2026): fi1 → the riser inspection scene (the
 *    derivative of record, /brand/riser-inspection-head.jpg,
 *    seated on the inspector line's chooser Nov 13, 2026) · fi2 →
 *    the inspection-room scene (/lab/scenes/inspection-room.jpg,
 *    estate custody) · driver-operator → the gen-12 pump-panel
 *    plate · hazmat-operations → the gen-12 thermal plate (the
 *    two gen-12 plates are those desks' worlds, ruled their one
 *    hero; their masters of record are the gen-12 PNGs, CD-side).
 *    The four seats' track-band derivatives are mechanical exports
 *    of those masters, generated at this placement. Object
 *    positions on the four conformed seats are the build's
 *    mechanical defaults, named in the conform's build record for
 *    CD's served read; the inspector-at-work photograph (photo
 *    package G-1) supersedes the riser scene on fi1 when it lands.
 *  - ART OF RECORD (contain-fit, shown whole, never cropped — the
 *    square covers/emblems sit on the band's ink ground, anchored
 *    right, title on the ground at lower-left): cfi → the CFI cover
 *    (its own cert's cover of record) · hazmat-awareness → its
 *    adopted emblem cover (art-led is the HazMat track's standing
 *    state, not a placeholder). Driver/Operator + HazMat
 *    Operations left this class at the Nov 14, 2026 cert-face
 *    conform: their gen-12 plates carry their bands as
 *    photographic plates (above), and their covers' homes are the
 *    header mark + the product face.
 *  - NO PLATE (fire-officer-1): the pack assigns FO-I nothing and
 *    no art of record exists for the desk. FI-I + FI-II stood here
 *    briefly under the CFI-COVER STRIKE (seat ruling, Nov 14,
 *    2026 — the pack's Oct 30 assignment of the CFI cover to all
 *    three inspector desks struck for fi1/fi2, the wrong cert's
 *    cover serving as those desks' band nowhere, dashboards and
 *    practice set lists alike); the cert-face conform of the same
 *    day seated their ruled scenes (above), so the plateless state
 *    survives only as this branch's honest form for a desk with
 *    no plate of record. Never a substituted image.
 *
 * SET-LIST VARIANT (Picture Plan Item 5, Oct 31, 2026; the pack's
 * §5): the same band at the head of each track's practice set
 * list, carrying that face's own H1. `variant="setlist"` adds the
 * `tb-setlist` class so the phone title cure in globals.css can
 * key on the set-list instances alone (their full face titles are
 * far longer than the desk landings' track names); with the prop
 * unset the rendered markup is byte-identical to the Item 2 form.
 */
type PhotoPlate = { kind: "photo"; base: string; pos: string; alt: string };
type ArtPlate = { kind: "art"; png: string; webpBase: string; alt: string };
type BandPlate = PhotoPlate | ArtPlate;

const BANDS: Record<string, BandPlate> = {
  ff1: {
    kind: "photo",
    base: "ff-interior",
    pos: "50% 35%",
    alt: "Firefighters on air inside a burn building — the Firefighter track at work",
  },
  ff2: {
    kind: "photo",
    base: "ff2-plume",
    pos: "50% 50%",
    alt: "Fire behavior — a rising smoke plume — the Firefighter II track",
  },
  emt: {
    kind: "photo",
    base: "emt-box",
    pos: "50% 15%",
    alt: "Two EMTs checking supplies in a box ambulance — the EMT track at work",
  },
  fi1: {
    kind: "photo",
    base: "riser-inspection-head",
    pos: "50% 35%",
    alt: "An inspector in navy station wear reading the lower of two gauges on a red sprinkler riser in a concrete mechanical room, a clipboard in his other hand",
  },
  fi2: {
    kind: "photo",
    base: "inspection-room",
    pos: "50% 35%",
    alt: "A back-of-house storage room as found: a wedged fire door in the foreground, a green exit door, loaded shelving, an electrical panel, and a heater among cartons.",
  },
  cfi: {
    kind: "art",
    png: "/brand/cfi-cover.png",
    webpBase: "/brand/cfi-cover",
    alt: "The CFI cover — NFPA Certified Fire Inspector, The Prevention Desk",
  },
  "hazmat-awareness": {
    kind: "art",
    png: "/brand/hazmat-awareness-cover.png",
    webpBase: "/brand/hazmat-awareness-cover",
    alt: "HazMat Awareness emblem — The Prevention Desk",
  },
  "hazmat-operations": {
    kind: "photo",
    base: "g12-06-thermal",
    pos: "50% 50%",
    alt: "A thermal imaging view: a doorway blooming white and amber with heat, and a firefighter in turnout gear and SCBA kneeling at the threshold, seen from behind.",
  },
  "driver-operator": {
    kind: "photo",
    base: "g12-01-pump-panel",
    pos: "50% 50%",
    alt: "Close-up of a fire engine pump panel: three round pressure gauges with chrome bezels and cream faces, brass valve bodies, and a deep-red valve wheel, wet with droplets in warm work light.",
  },
};

const PHOTO_WIDTHS = [640, 1024, 1600];
const ART_WIDTHS = [480, 768, 1024];

export default function TrackBand({
  desk,
  children,
  variant,
}: {
  /** The desk key (cert slug or standalone desk name). */
  desk: string;
  /** The desk's H1 — the track title the band carries. */
  children: React.ReactNode;
  /** "setlist" = the §5 practice set-list instance (Item 5). */
  variant?: "setlist";
}) {
  const plate = BANDS[desk] ?? null;
  const vClass = variant === "setlist" ? " tb-setlist" : "";

  if (plate?.kind === "photo") {
    const srcSet = (ext: string) =>
      PHOTO_WIDTHS.map((w) => `/brand/track-bands/${plate.base}-${w}.${ext} ${w}w`).join(", ");
    return (
      <div className={`track-band tb-photo${vClass}`}>
        <picture>
          <source type="image/webp" srcSet={srcSet("webp")} sizes="(max-width: 760px) 94vw, 1180px" />
          <img
            className="tb-plate"
            src={`/brand/track-bands/${plate.base}-1600.jpg`}
            srcSet={srcSet("jpg")}
            sizes="(max-width: 760px) 94vw, 1180px"
            alt={plate.alt}
            style={{ objectPosition: plate.pos }}
            loading="lazy"
          />
        </picture>
        <div className="tb-shade" aria-hidden="true" />
        <div className="tb-title">{children}</div>
      </div>
    );
  }

  if (plate?.kind === "art") {
    return (
      <div className={`track-band tb-art${vClass}`}>
        <picture>
          <source
            type="image/webp"
            srcSet={`${ART_WIDTHS.map((w) => `${plate.webpBase}-${w}.webp ${w}w`).join(", ")}, ${plate.webpBase}.webp 1600w`}
            sizes="(max-width: 760px) 40vw, 480px"
          />
          <img className="tb-artimg" src={plate.png} alt={plate.alt} loading="lazy" />
        </picture>
        <div className="tb-shade tb-shade-art" aria-hidden="true" />
        <div className="tb-title">{children}</div>
      </div>
    );
  }

  return (
    <div className={`track-band tb-none${vClass}`}>
      <div className="tb-shade tb-shade-art" aria-hidden="true" />
      <div className="tb-title">{children}</div>
      <p className="tb-note">Photographic band — still completing</p>
    </div>
  );
}
