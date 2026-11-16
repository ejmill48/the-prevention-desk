import Link from "next/link";

/**
 * The certification chooser (Organization Pass Lane 1, Oct 30, 2026 —
 * OWNER-RULED, Eric via Main: "Same thing with the others. Click
 * firefighter and it should take you to the page that lists the
 * certifications you can go to." · "Now go back and fix all these").
 *
 * Every multi-credential certification tab lands on a chooser: the
 * heading question and the credential doors — names, never slugs —
 * and nothing else. No card wall, no prices, no pitch (Presence-Law
 * form; a clean path: tab → chooser → credential). Single-credential
 * tabs (EMT) get no chooser: landing on the one desk is the path's
 * end.
 *
 * The Inspector chooser's doors print exactly as Eric's ruling
 * spells them: ICC Fire Inspector 1 · ICC Fire Inspector 2 · NFPA
 * Certified Fire Inspector.
 *
 * J-4 RIDER (settled at the seat on its recommendation under Eric's
 * do-your-recommendation rule, Oct 30, 2026, 22:57 PDT — the Every
 * Click map's chooser-enrichment question): the doors are ENRICHED.
 * Each door now carries (1) a one-line explanation of what stands
 * behind it, sourced from the destination desk's own face copy —
 * its blurb's first sentence or its lede, named per door in the
 * rider build record — and (2) its track's emblem art of record at
 * door measure (TrackCoin's door-duty measure; the 96px floor
 * stands). Art sources of record, per door: ff1 → "The Curb" ·
 * ff2 → "The Command Board" · fi1/fi2 → Eric's uploaded ICC emblems
 * (TrackCoin DOORS / CertCover COVERS) · cfi → the Candidate B
 * shield, the CFI emblem of record (G-14) · hazmat-awareness /
 * [Card Image Standard roll, Nov 7, 2026: the Firefighter family
 * swapped to treated card photos first; the Inspector family
 * followed on Eric's pass of CD's set the same day (fi1
 * 62a6e21c… · fi2 763a57bf… · cfi edb48d0e…, the CFI then
 * re-passed as CD's REMADE c3072d20… the same day, masters in
 * files/brand/card-image-standard-2026-11-07/roll-inspector/).
 * The emblems named above retire from these doors' card-photo
 * duty and stand on their own ruled surfaces. The HazMat pair
 * followed on Eric's pass the same day (awareness 64148fc1… ·
 * operations f7bd8335…, masters in …/roll-hazmat/); its emblems
 * retire from card-photo duty the same way. The staged
 * Technician door carried no art until its card was charged at
 * CD on Eric's word ("Make a tech one too") and passed the same
 * morning (086c0680…) — seated as the staged member's photo of
 * record; the door stays staged and unlinked, its desk owed.]
 * hazmat-operations / driver-operator → their adopted emblems
 * (CertCover COVERS — Eric's uploads / the approved D/O emblem) ·
 * fire-officer-1 → "The Bugle" (CD supply, Oct 30, 2026).
 * Fire Officer I's door carried the honest art slot until CD
 * supplied "The Bugle" — its emblem treatment of record (the
 * bugle plaque; master + supply record stand in files/brand/
 * merch/fo1-emblem-2026-10-30/) — which displaced the slot by
 * the one data line the rider record §3 named. The held fire
 * coin was never substituted: it is a placeholder mark, not the
 * track's emblem treatment. With the seating, every live door on
 * the three choosers carries its emblem art of record (9 of 9);
 * the tenth door, the staged Technician member, carried none at
 * the rider's seating (it carries its passed card photo now —
 * see the art field note) —
 * no desk and no emblem exist for it yet, by design.
 *
 * The HazMat chooser carries the ruled set of three (Eric, Oct 30,
 * 2026, 21:27 PDT: "Awareness, OPERATIONS, and i was going to add
 * in Technician as we got farther"): HazMat Technician stands as
 * the staged member — present in the grid in its honest state
 * (the homepage door's STAGED chip + the estate's "still
 * completing"), never a link: its desk does not exist yet, and a
 * door to nowhere would be a Presence-Law violation, not a door.
 *
 * TECHNICIAN DOOR OPEN (Nov 12, 2026): the paragraph above is the
 * record of the withheld years' end — Eric's accuracy pass landed,
 * the expansion banked (52 items, haztech-050 seated on his
 * disposition), and the completion execution deleted the withheld
 * entry; the Technician member below now stands as a door like its
 * siblings (href + a work line), and the staged idiom survives in
 * the type for any future member that must wait its turn.
 */
export interface ChooserDoor {
  href?: string;
  label: string;
  /** The one-line explanation of what stands behind the door
   *  (for the staged member: what WILL stand behind it). */
  line: string;
  /** The door's card art. Since the Card Image Standard
   *  roll (Nov 7, 2026) this is the treated CARD PHOTO of
   *  record (3:2, cover presentation in the uniform box);
   *  emblem art stood here before the roll and retires from
   *  card-photo duty family by family as each set swaps.
   *  Absent where no art exists in tree — the door then
   *  carries the honest art slot (live doors). A staged member
   *  may carry its passed card photo of record (the HazMat
   *  Technician card, passed Nov 7, 2026) while its desk does
   *  not exist yet: the photo seats, the door stays quiet and
   *  unlinked, the staged honesty unchanged.
   *  `asis` marks an asset used AS IS on Eric's word (the
   *  Driver/Operator pump-panel photograph — his own, the
   *  firefighter erased by his hand): no crop, no grade, no
   *  reframing; the layout accommodates its own shape. */
  art?: { src: string; alt: string; w: number; h: number; asis?: boolean };
  /** The staged member: present in the grid in its honest state,
   *  rendered as a quiet door, never a link. */
  staged?: boolean;
}

export const CHOOSERS: Record<
  string,
  { family: string; doors: ChooserDoor[] }
> = {
  firefighter: {
    family: "Firefighter",
    doors: [
      {
        href: "/cert/ff1",
        label: "Firefighter I",
        line: "The academy core, drilled like a class — the foundation credential of the fire service.",
        art: {
          src: "/brand/cards/ff1.jpg",
          alt: "Firefighter in turnouts and SCBA advancing a hose line at a training burn, dusk",
          w: 180,
          h: 120,
        },
      },
      {
        href: "/cert/ff2",
        label: "Firefighter II",
        line: "The step up to senior firefighter — lead, size up, and solve: foam, extrication, pre-incident planning.",
        art: {
          src: "/brand/cards/ff2.jpg",
          alt: "Vehicle extrication — a hydraulic tool at the door, a second firefighter stabilizing",
          w: 180,
          h: 120,
        },
      },
      {
        href: "/cert/fire-officer-1",
        label: "Fire Officer I",
        line: "The first officer credential — leading the crew and running the first five minutes. Its question bank is banked, behind the accuracy pass.",
        art: {
          src: "/brand/cards/fo1.jpg",
          alt: "Company officer, radio raised, directing a crew at a working structure fire",
          w: 180,
          h: 120,
        },
      },
      {
        href: "/cert/driver-operator",
        label: "Driver/Operator",
        line: "The apparatus-operator desk — checking the rig, driving it, positioning it, and flowing water from it. Built Pumper-first.",
        art: {
          src: "/brand/cards/do-eric-photo.jpg",
          alt: "The pump panel — Eric's own photograph, used as is",
          w: 180,
          h: 240,
          asis: true,
        },
      },
    ],
  },
  "fire-inspector": {
    family: "Fire Inspector",
    doors: [
      {
        href: "/cert/fi1",
        label: "ICC Fire Inspector 1",
        line: "The first rung of the prevention ladder — and the required prerequisite for Inspector II.",
        art: {
          src: "/brand/cards/fi1.jpg",
          alt: "Fire inspector testing an illuminated exit sign above a fire door in a commercial kitchen, clipboard in hand",
          w: 180,
          h: 120,
        },
      },
      {
        href: "/cert/fi2",
        label: "ICC Fire Inspector 2",
        line: "The senior ICC inspector exam — plan review, hazardous materials, and the IFC/IBC provisions from real inspections.",
        art: {
          src: "/brand/cards/fi2.jpg",
          alt: "Two inspectors reviewing building plans spread on a desk, measuring a drawing",
          w: 180,
          h: 120,
        },
      },
      {
        href: "/cert/cfi",
        label: "NFPA Certified Fire Inspector",
        line: "The NFPA track — prep for the Certified Fire Inspector credential under NFPA 1030 (2024).",
        art: {
          src: "/brand/cards/cfi.jpg",
          alt: "Certified fire inspector in a duty shirt examining an open fire alarm control panel in a high-rise lobby, radio in hand",
          w: 180,
          h: 120,
        },
      },
    ],
  },
  hazmat: {
    family: "HazMat",
    doors: [
      {
        href: "/cert/hazmat-awareness",
        label: "HazMat Awareness",
        line: "The first HazMat rung — recognize the problem, protect yourself and the public, secure the scene, and get help coming.",
        art: {
          src: "/brand/cards/hazmat-awareness.jpg",
          alt: "Firefighter at a distance studying a placarded tanker truck through binoculars, ERG in hand",
          w: 180,
          h: 120,
        },
      },
      {
        href: "/cert/hazmat-operations",
        label: "HazMat Operations",
        line: "The next rung after Awareness — respond to releases and control them defensively, plus the mission-specific work built on top.",
        art: {
          src: "/brand/cards/hazmat-operations.jpg",
          alt: "Two responders in chemical suits and SCBA diking a spill from an overturned drum",
          w: 180,
          h: 120,
        },
      },
      {
        href: "/cert/hazmat-technician",
        label: "HazMat Technician",
        line: "The third HazMat level on the NFPA 470 track — the offensive rung: enter the release, identify it, and stop it at its source.",
        art: {
          src: "/brand/cards/hazmat-technician.jpg",
          alt: "Two hazmat technicians in fully encapsulating suits clamping a leaking pipe flange, tool kit open beside them",
          w: 180,
          h: 120,
        },
      },
    ],
  },
};

export default function CertChooser({ chooserKey }: { chooserKey: string }) {
  const chooser = CHOOSERS[chooserKey];
  return (
    <section>
      <p className="qotd-domain">{chooser.family}</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
        Which certification are you looking for?
      </h1>
      <nav aria-label={`${chooser.family} certifications`}>
        <div className="doorgrid">
          {chooser.doors.map((d) =>
            d.staged ? (
              <div
                key={d.label}
                className="door quiet"
                aria-label={`${d.label} — still completing`}
              >
                {d.art ? (
                  /* eslint-disable-next-line @next/next/no-img-element -- the staged member's passed card photo of record (see the art field note) */
                  <img
                    src={d.art.src}
                    alt={d.art.alt}
                    className={d.art.asis ? "door-art asis" : "door-art"}
                    width={d.art.w}
                    height={d.art.h}
                    loading="lazy"
                  />
                ) : null}
                <b>
                  {d.label} <span className="staged-chip">Staged</span>
                </b>
                <span>{d.line}</span>
              </div>
            ) : (
              <Link key={d.href} href={d.href!} className="door">
                {d.art ? (
                  /* eslint-disable-next-line @next/next/no-img-element -- adopted emblem masters of record, door duty only (TrackCoin precedent) */
                  <img
                    src={d.art.src}
                    alt={d.art.alt}
                    className={d.art.asis ? "door-art asis" : "door-art"}
                    width={d.art.w}
                    height={d.art.h}
                    loading="lazy"
                  />
                ) : (
                  <span className="door-art-slot">Emblem still completing</span>
                )}
                <b>{d.label}</b>
                <span>{d.line}</span>
              </Link>
            ),
          )}
        </div>
      </nav>
    </section>
  );
}
