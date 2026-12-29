import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Prevention & Community Education — The Prevention Desk",
  alternates: { canonical: "/fire-education" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/fire-education",
    locale: "en_US",
    title: "Prevention & Community Education — The Prevention Desk",
    description:
      "Kids Corner lives here — plus the documents needed for Fire Prevention Week, print-and-go hand-outs, and the Desk's articles and tips for families and classrooms. Free, nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Prevention & Community Education — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Prevention & Community Education — The Prevention Desk",
    description:
      "Kids Corner lives here — plus the documents needed for Fire Prevention Week, print-and-go hand-outs, and the Desk's articles and tips for families and classrooms. Free, nothing collected.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Prevention & Community Education — The Prevention Desk" }],
  },
  description:
    "Kids Corner lives here — plus the documents needed for Fire Prevention Week, print-and-go hand-outs, and the Desk's articles and tips for families and classrooms. Free, nothing collected.",
};

/**
 * FIRE EDUCATION (Direction 8 — Eric's direct direction, Nov 2,
 * 2026, 08:27 PST, verbatim: "Another thing is having a Fire
 * education door. This is where the kids corner will live.
 * Documents needed for fire prevention week. Hand - outs.").
 *
 * This page is what the homepage's Prevention & Community
 * Education door opens onto (Door Standard §8: same device,
 * same title). It is a public education face — no prices, no
 * commerce, no claims.
 *
 * ONE HOME: Kids Corner lives behind this door. Its front-page
 * door folded into this door, and this page's
 * first section doors onward to the Corner, whose route and
 * whole junior ecosystem stand untouched (corner stand-downs
 * intact — nothing of the Corner's bright register is imported
 * here; this page wears the Desk's T1 Paper register).
 *
 * CONTENT, AS CENSUSED (Nov 2, 2026): all three of Eric's
 * named contents already stand built in the estate, so nothing
 * on this page stands as still-completing — Kids Corner
 * (/kids-corner, whole) · the Fire Prevention Week documents
 * (the Educator Toolkit's shelf, visit plan, tour sheet, and
 * presentation template at /kids-corner/educators, whose
 * sections carry anchor ids placed by this build) · the
 * hand-outs (the Parent & Teacher Library's printables at
 * /kids-corner/library/*). This page lays them out as doors;
 * it does not copy their content.
 *
 * RENAME + EXPANSION (Nov 3, 2026): the door is renamed
 * Prevention & Community Education (Eric's ruling; the
 * Lockdown §2 as conformed) and expanded — behind it now
 * also stand two shelves of this page itself: Educational
 * Articles and Tips & Tricks. Study Tips is NOT behind this
 * door: it homes with the career material in the My Career
 * family, by the same ruling. The route stands unchanged —
 * a rename is copy, not routing.
 *
 * STOCKED (Nov 13, 2026): the two shelves carried the
 * estate's honest presence form until the Division's
 * Withheld Fifteen stock filing (pin 11586f22, PLI
 * sustained whole) supplied the first articles (3) and the
 * first Community Tips (6); both shelves now stand stocked
 * with that authored stock, loaded verbatim at §§(c)–(d).
 */
export default function FireEducationPage() {
  return (
    <div className="cnt">
      {/* §8 — the destination opens with the door's own art
          and title (Door Standard correspondence): the band
          photograph from the door itself, gold keyline as on
          the cards. The drawn book-and-flame device stood here
          until the door's promotion (Nov 7, 2026), when it
          retired in favor of the band art per CD's ruling. */}
      <section
        style={{
          background: "#0b0c0e",
          borderRadius: 12,
          padding: "34px 28px",
          display: "flex",
          gap: 24,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized brand WebP at explicit 216x144, eager/async; next/image optimizer would rewrite URL and re-encode, not rendering-identical */}
        <img
          decoding="async"
          loading="eager"
          src="/brand/every-click/card-community-1024.webp"
          alt="A firefighter kneeling at eye level with schoolchildren, holding up a smoke alarm."
          width={216}
          height={144}
          style={{ flex: "none", borderRadius: 10, border: "2px solid #FFBE55", objectFit: "cover" }}
        />
        <div style={{ minWidth: 260, flex: 1 }}>
          <p className="eyebrow" style={{ color: "#e8641e" }}>Prevention &amp; Community Education</p>
          <h1 style={{ fontSize: "2.4rem", margin: "0 0 8px", color: "#f7f4ee" }}>Prevention &amp; Community Education</h1>
          <p className="lede" style={{ color: "#c9d2db", margin: 0 }}>
            Fire safety, taught — Kids Corner for the kids, the documents for Fire
            Prevention Week, hand-outs to send home, and articles and tips for the
            home. Free for every family, classroom, and prevention division.
          </p>
        </div>
      </section>

      {/* (a) KIDS CORNER — its one home is behind this door. */}
      <h2 className="cnt-band" style={{ fontSize: "1.35rem", margin: "30px 0 8px" }}>Kids Corner</h2>
      <p style={{ marginBottom: 14 }}>
        This is where Kids Corner lives. Games, lessons, stories, coloring, and the
        Junior Firefighter Passport — free and open to every child, with a grown-up
        gate and nothing collected.
      </p>
      <div className="cards" style={{ marginBottom: 26 }}>
        <Link className="card linkcard" href="/kids-corner" style={{ display: "block" }}>
          <span className="status">Kids Corner</span>
          <h3 style={{ marginTop: 8 }}>Enter Kids Corner</h3>
          <p>
            The Junior Fire Academy: playable fire-safety games, narrated lessons,
            stories, coloring sheets, a family escape-plan builder, and the station
            tour — one room, built for kids.
          </p>
        </Link>
        <Link className="card linkcard" href="/kids-corner/educators" style={{ display: "block" }}>
          <span className="status">For grown-ups</span>
          <h3 style={{ marginTop: 8 }}>The Educator Toolkit</h3>
          <p>
            The adult side of the Corner: school-visit plans, station-tour
            materials, and the Fire Prevention Week shelf — free for prevention
            divisions and public educators.
          </p>
        </Link>
      </div>

      {/* (b) FIRE PREVENTION WEEK DOCUMENTS — the toolkit's own
          sections, doored one by one. */}
      <h2 className="cnt-band" style={{ fontSize: "1.35rem", margin: "26px 0 8px" }}>Fire Prevention Week documents</h2>
      <p style={{ marginBottom: 14 }}>
        Fire Prevention Week runs each October (NFPA). The documents a department
        needs for the week stand in the Educator Toolkit — each door below opens
        the piece it names.
      </p>
      <div className="cards" style={{ marginBottom: 26 }}>
        <Link className="card linkcard" href="/kids-corner/educators#fire-prevention-week" style={{ display: "block" }}>
          <span className="status">Fire Prevention Week</span>
          <h3 style={{ marginTop: 8 }}>The Fire Prevention Week shelf</h3>
          <p>
            The week&apos;s work in the order a department runs it: book the visits,
            teach the lessons, run bingo at the table, send the take-homes, finish
            with certificates at the open house.
          </p>
        </Link>
        <Link className="card linkcard" href="/kids-corner/educators#school-visit" style={{ display: "block" }}>
          <span className="status">Document</span>
          <h3 style={{ marginTop: 8 }}>School visit lesson plan</h3>
          <p>The 50-minute visit, step by step — the gear parade, the kit check, and the handout stack.</p>
        </Link>
        <Link className="card linkcard" href="/kids-corner/educators/tour-activity-sheet" style={{ display: "block" }}>
          <span className="status">Document — printable</span>
          <h3 style={{ marginTop: 8 }}>Station tour activity sheet</h3>
          <p>Seven areas, one find-it prompt each. Print it for the clipboard, or run the on-screen tour first.</p>
        </Link>
        <Link className="card linkcard" href="/kids-corner/educators#presentation" style={{ display: "block" }}>
          <span className="status">Document</span>
          <h3 style={{ marginTop: 8 }}>Safety presentation template</h3>
          <p>A classroom talk in seven slides, each with its talk track — one safety idea per slide.</p>
        </Link>
        <Link className="card linkcard" href="/kids-corner/educators#station-tours" style={{ display: "block" }}>
          <span className="status">Documents</span>
          <h3 style={{ marginTop: 8 }}>Station tours &amp; open houses</h3>
          <p>The open-house materials list — what to set out, what to staff, and what families take home.</p>
        </Link>
      </div>

      {/* (c) EDUCATIONAL ARTICLES — a shelf of this door itself
          (Nov 3, 2026 expansion). Stocked Nov 13, 2026: the
          first three articles, authored by the Division in the
          Withheld Fifteen stock filing (pin 11586f22, PLI
          sustained whole) and loaded verbatim — title + the
          article's own account, as filed. */}
      <h2 className="cnt-band" style={{ fontSize: "1.35rem", margin: "26px 0 8px" }}>Educational Articles</h2>
      <p style={{ marginBottom: 14 }}>
        Short reads from the Desk for families, classrooms, and prevention
        divisions — the why behind the checklist, in plain language.
      </p>
      <div className="cards" style={{ marginBottom: 26 }}>
        <div className="card" style={{ display: "block" }}>
          <span className="status">Article</span>
          <h3 style={{ marginTop: 8 }}>Why the inspector measures the hallway</h3>
          <p>
            An exit path is a promise: that everyone inside can get out. The article
            walks a corridor the way an inspector reads it — width kept clear, doors
            swinging the way people run, nothing stored in the promise — and closes
            with the reader&apos;s own hallway at home or work.
          </p>
        </div>
        <div className="card" style={{ display: "block" }}>
          <span className="status">Article</span>
          <h3 style={{ marginTop: 8 }}>The alarm is not the nuisance</h3>
          <p>
            Most &quot;false alarms&quot; are real smoke from real cooking; the article separates
            the nuisance response (silence and forget) from the inspector&apos;s (the alarm
            did its job — the cooking gets the adjustment, never the alarm), with the
            battery and the ten-year life stated plain.
          </p>
        </div>
        <div className="card" style={{ display: "block" }}>
          <span className="status">Article</span>
          <h3 style={{ marginTop: 8 }}>What a fire door is doing when nobody is watching</h3>
          <p>
            The closer, the latch, the seal — a propped fire door is a hole in the
            building&apos;s one passive defense; the article gives the reader three things
            to check on any door with a closer, anywhere.
          </p>
        </div>
      </div>

      {/* (d) TIPS & TRICKS — stocked Nov 13, 2026 with the
          first six Community Tips from the same filing, each
          loaded verbatim in its filed form: one check, one
          habit, one reason. (Study Tips is not here — it
          homes with My Career, by the Nov 3, 2026 ruling.) */}
      <h2 className="cnt-band" style={{ fontSize: "1.35rem", margin: "26px 0 8px" }}>Tips &amp; Tricks</h2>
      <p style={{ marginBottom: 14 }}>
        Small, practical fire-safety moves for the home — the five-minute checks
        and habits that carry the lesson between visits.
      </p>
      <div className="cards" style={{ marginBottom: 26 }}>
        <div className="card" style={{ display: "block" }}>
          <span className="status">Tip</span>
          <p style={{ marginTop: 8 }}><b>Check:</b> the hallway to your front door, tonight.</p>
          <p><b>Habit:</b> shoes and coats live somewhere else.</p>
          <p><b>Reason:</b> in smoke you will crawl that path from memory, and memory trips.</p>
        </div>
        <div className="card" style={{ display: "block" }}>
          <span className="status">Tip</span>
          <p style={{ marginTop: 8 }}><b>Check:</b> your alarm&apos;s date sticker.</p>
          <p><b>Habit:</b> press the test button on the first of the month.</p>
          <p><b>Reason:</b> an alarm past ten years can beep and still be half-deaf to smoke.</p>
        </div>
        <div className="card" style={{ display: "block" }}>
          <span className="status">Tip</span>
          <p style={{ marginTop: 8 }}><b>Check:</b> the stove&apos;s back burners&apos; handles, turned in.</p>
          <p><b>Habit:</b> handles in, every time, without thinking.</p>
          <p><b>Reason:</b> the turned-out handle is the one a sleeve, a child, or a hip finds.</p>
        </div>
        <div className="card" style={{ display: "block" }}>
          <span className="status">Tip</span>
          <p style={{ marginTop: 8 }}><b>Check:</b> the dryer vent&apos;s outside flap, moving air.</p>
          <p><b>Habit:</b> lint trap every load, vent run every year.</p>
          <p><b>Reason:</b> the vent is a chimney laid sideways, and lint is its fuel.</p>
        </div>
        <div className="card" style={{ display: "block" }}>
          <span className="status">Tip</span>
          <p style={{ marginTop: 8 }}><b>Check:</b> the space heater&apos;s three feet, all around.</p>
          <p><b>Habit:</b> nothing drapes, ever, within the circle.</p>
          <p><b>Reason:</b> most heater fires are not the heater failing — they are the room feeding it.</p>
        </div>
        <div className="card" style={{ display: "block" }}>
          <span className="status">Tip</span>
          <p style={{ marginTop: 8 }}><b>Check:</b> your meeting place, named out loud to everyone sleeping over.</p>
          <p><b>Habit:</b> guests hear it with the Wi-Fi password.</p>
          <p><b>Reason:</b> a count at the tree is how firefighters learn in seconds whether to go back in.</p>
        </div>
      </div>

      {/* (e) HAND-OUTS — the Parent & Teacher Library's
          printables, each one a door. */}
      <h2 className="cnt-band" style={{ fontSize: "1.35rem", margin: "26px 0 8px" }}>Hand-outs</h2>
      <p style={{ marginBottom: 14 }}>
        Print-and-go hand-outs from the Parent &amp; Teacher Library — the take-home
        pieces that carry the lesson to the family.
      </p>
      <div className="cards" style={{ marginBottom: 26 }}>
        <Link className="card linkcard" href="/kids-corner/library/meeting-place-worksheet" style={{ display: "block" }}>
          <span className="status">Hand-out — printable</span>
          <h3 style={{ marginTop: 8 }}>Family meeting-place worksheet</h3>
          <p>Pick the meeting place, draw the map, practice the walk — the week&apos;s take-home assignment.</p>
        </Link>
        <Link className="card linkcard" href="/kids-corner/library/home-safety-checklist" style={{ display: "block" }}>
          <span className="status">Hand-out — printable</span>
          <h3 style={{ marginTop: 8 }}>Home fire safety checklist</h3>
          <p>The room-by-room check a family runs at the kitchen table.</p>
        </Link>
        <Link className="card linkcard" href="/kids-corner/library/vocabulary" style={{ display: "block" }}>
          <span className="status">Hand-out — printable</span>
          <h3 style={{ marginTop: 8 }}>Firefighter vocabulary sheet</h3>
          <p>The gear and the words for it — the handout that goes with the gear parade.</p>
        </Link>
        <Link className="card linkcard" href="/kids-corner/library/bingo" style={{ display: "block" }}>
          <span className="status">Hand-out — printable</span>
          <h3 style={{ marginTop: 8 }}>Safety bingo</h3>
          <p>A bingo round for the classroom table, printed straight from the Library.</p>
        </Link>
        <Link className="card linkcard" href="/kids-corner/library/word-search" style={{ display: "block" }}>
          <span className="status">Hand-out — printable</span>
          <h3 style={{ marginTop: 8 }}>Word searches</h3>
          <p>Fire-safety word searches to print and hand out.</p>
        </Link>
        <Link className="card linkcard" href="/kids-corner/library" style={{ display: "block" }}>
          <span className="status">The Library</span>
          <h3 style={{ marginTop: 8 }}>The Parent &amp; Teacher Library</h3>
          <p>Every hand-out, lesson plan by time band, and take-home assignment in one room.</p>
        </Link>
      </div>

      {/* (f) MENTAL HEALTH DEBRIEFING — the adults' door at the
          end of this home's rooms (Eric's word, given with his
          988 ruling: "But also put a door in the Prevention and
          community." — CD's placement ruling + Wellbeing Door
          Inside PCE Plate, Nov 8, 2026): a closing room carrying
          ONE door card to the wellbeing corner. The children's
          rooms are untouched. The 988 limb: this page is the
          parent-facing seat his standing 988 law names for the
          under-13 rooms, so the crisis dressing stands here --
          conformed VERBATIM from the wellbeing face's own text
          (its crisis block), no new crisis copy. */}
      <h2 className="cnt-band" style={{ fontSize: "1.35rem", margin: "26px 0 8px" }}>Mental Health Debriefing</h2>
      <div className="cards" style={{ marginBottom: 14 }}>
        <Link className="card linkcard" href="/profession/wellbeing" style={{ display: "block" }}>
          <span style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
            {/* THE MARK AT THE THIRD SEAT (seat settle, Nov 8,
                2026, 09:42 PST — ONE CONSISTENT FACE): Eric's
                head mark leads EVERY Debriefing door; the green
                heart this card was built with (CD's addendum
                plate, formed before the mark ruling) retires
                as the corner's door face estate-wide. The mark
                stands here at the heart's seat, as-is. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- hand-tuned 340w/680w WebP srcSet + sizes 64px, lazy/async; next/image optimizer would rewrite URLs and re-encode, not rendering-identical */}
            <img
              decoding="async"
              loading="lazy"
              src="/brand/corner-head-mark-340.webp"
              srcSet="/brand/corner-head-mark-340.webp 340w, /brand/corner-head-mark-680.webp 680w"
              sizes="64px"
              width={340}
              height={340}
              alt=""
              style={{ width: 64, height: 64, borderRadius: 10, flex: "none", marginTop: 2 }}
            />
            <span>
              <h3 style={{ marginTop: 2 }}>Mental Health Debriefing</h3>
              <p>Peer support, debriefing after hard calls, and the crisis lines — a quiet corner.</p>
              <span style={{ color: "var(--ember-lit)", fontWeight: 700 }}>
                Open the corner{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true" focusable="false">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
          </span>
        </Link>
      </div>
      <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b>Crisis Text Line</b> — text <b><a href="sms:741741">HOME to 741741</a></b> to reach a live, trained counselor. Free, confidential, 24/7.</p>
      <p className="crisis-num" style={{ fontSize: "1.15rem", marginBottom: 22 }}><b>Veterans Crisis Line</b> — dial <b><a href="tel:988">988</a> then press 1</b>, text <b><a href="sms:838255">838255</a></b>, or chat at veteranscrisisline.net. You don&apos;t need to be enrolled in VA care.</p>

      <p style={{ color: "var(--slate)", marginBottom: 8 }}>
        Everything behind this door is free to print, teach from, and hand out — and nothing is collected from you or from any child.
      </p>
    </div>
  );
}
