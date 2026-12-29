import type { Metadata } from "next";
import Link from "next/link";

/**
 * Get Hired — the door (Phase 2, 2026-10-20; worklist FLOW-DE-04, the
 * estate sweep's worst path defect: the adopted Get Hired / Career
 * Passport run had no door, no link, and no route on any shipped
 * surface).
 *
 * Placement (team call under Eric's standing latitude + the Phase 2
 * directive, against the placement doctrine — things placed
 * intentionally, where the eyes go, flagship never buried): BOTH
 * doors the sweep's option set named — the Cadet hub (where the
 * pre-account candidate already walks) and My Career (the member's
 * record home) — plus this entry in the primary tab navigation and
 * on the homepage's candidate path. This page is the entry those
 * doors land on: the run's start, door by door.
 *
 * What the run is, in copy already on file on its own surfaces: the
 * practice application (judged and corrected field by field), the
 * Resume Builder, the Background Packet Builder, and the public
 * process guidance (The Road In, Interviews). Nothing on this page
 * adds a claim: no grading numbers, no band texts, no tag cadence
 * (all E-7 DRAFT, untouched), no pass or hiring promise — the door
 * sells the PATH, not outcomes.
 *
 * Port note (Get Hired Entrance port, 2026-10-22): the engine now
 * stands behind this door (app/profile/get-hired/**, lib/gethired*),
 * so the hero CTA lands on the actual run at /profile/get-hired and
 * the doorgrid leads with the run itself; the Practice Application
 * door stays in the grid — the run room contains the application
 * round. Copy discipline unchanged: E-7-gated claims stay gated.
 */
export const metadata: Metadata = {
  title: "Get Hired — The Hiring Run, Door by Door",
  alternates: { canonical: "/get-hired" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/get-hired",
    locale: "en_US",
    title: "Get Hired — The Hiring Run, Door by Door",
    description: "Get Hired: the Desk's hiring run — a full practice application judged and corrected field by field, the Resume Builder, the Background Packet Builder, and the road in, door by door. Practice for the real process; no hiring outcome is promised.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Get Hired — The Hiring Run, Door by Door" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Get Hired — The Hiring Run, Door by Door",
    description: "Get Hired: the Desk's hiring run — a full practice application judged and corrected field by field, the Resume Builder, the Background Packet Builder, and the road in, door by door. Practice for the real process; no hiring outcome is promised.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Get Hired — The Hiring Run, Door by Door" }],
  },
  description:
    "Get Hired: the Desk's hiring run — a full practice application judged and corrected field by field, the Resume Builder, the Background Packet Builder, and the road in, door by door. Practice for the real process; no hiring outcome is promised.",
};

export default function GetHiredPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/cadet">Fire/EMS Cadets</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Get Hired</span></li>
        </ol>
      </nav>
      <section>
        {/* Portrait header (Picture Plan Item 6, Oct 30, 2026; CD
            Treatment Supply Pack #1 §6): a firefighter at the
            doorway heads the Career Passport's cover face. Served
            as mechanical derivatives under /brand/career-header/.
            FRESH PAIR (Nov 7, 2026 — the Career Passport fresh
            set, passed whole at the seat): the master is CD's
            "Bay Door" firefighter-uniform build (sha 3d00309b…)
            — dawn at the open bay door — swapped into this seat
            in pipeline order; the entry-clean photograph it
            succeeds stands retired in brand custody. Art only:
            this face's copy, doors, and order stand as they
            stood. */}
        <div className="career-header">
          <picture>
            <source
              type="image/webp"
              srcSet="/brand/career-header/entry-clean-640.webp 640w, /brand/career-header/entry-clean-1024.webp 1024w, /brand/career-header/entry-clean-1600.webp 1600w"
              sizes="(max-width: 900px) 92vw, 1180px"
            />
            <img src="/brand/career-header/entry-clean-1600.jpg" alt="A young firefighter in a dark uniform standing in the open bay door at dawn, an engine in the bay behind him and his duffel on the wet apron" width={1600} height={1067} loading="eager" fetchPriority="high" decoding="async" />
          </picture>
        </div>
        <p className="cite">The hiring run — practice the process before it counts</p>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🚪 Get Hired</h1>
        {/* Cover visual (Emblem placement P06, Placement Design
            §4 — AS CLOSED Nov 7, 2026): the fresh set passed
            whole at the seat closes D-14 into itself — the
            production treatment is the fresh cover + mark, not
            a typeset lockup. The cover is CD's "Hallway"
            (sha 1b7ac41b…): a candidate with a duffel walks a
            hallway of doors toward the light — the Passport's
            own line made literal. The old emblem retires from
            this seat (brand custody). */}
        <div className="passport-art">
          <picture>
            <source
              type="image/webp"
              srcSet="/brand/career-passport-cover-480.webp 480w, /brand/career-passport-cover-768.webp 768w, /brand/career-passport-cover-1024.webp 1024w, /brand/career-passport-cover.webp 1920w"
              sizes="(max-width: 900px) 92vw, 560px"
            />
            {/* the passed Hallway cover with generated WebP derivatives */}
            <img src="/brand/career-passport-cover.jpg" alt="A candidate with a duffel walks a hallway of doors toward the light" width={1920} height={1280} loading="lazy" decoding="async" />
          </picture>
        </div>
        <p style={{ maxWidth: 680, marginTop: 12 }}>
          Career Passport: the Desk&apos;s name for the whole road from ready to
          hired — resume, application, oral board, offer — each stage with its own
          door.
        </p>
        <p className="lede">
          This is the door for the whole hiring run: a full practice fire-service
          application, judged and corrected field by field — with a practice verdict on
          the ladder that matters: missed the list, on the waitlist, or you got an
          interview. Around it, the tools that prepare each stage: the resume, the
          background packet, and the road in, walked in order.
        </p>
        <p style={{ maxWidth: 680, marginTop: 12 }}>
          It is a <b>practice</b> run on practice artifacts, labeled as such on its face,
          and never a promise about any real process. Your work stays in your own private
          account space. The process guidance is public today; the run itself is free for
          members.
        </p>
      </section>

      <section>
        <h2>The run, door by door</h2>
        <div className="doorgrid" style={{ marginTop: 14 }}>
          <Link className="door" href="/profile/get-hired">
            <b>🚪 THE RUN — Get Hired</b>
            <span>
              The run itself, in your account: draw a posting, submit the
              application, and walk the stages the run room lays out — the
              application round lives inside it.
            </span>
          </Link>
          <Link className="door" href="/profile/practice-application">
            <b>📝 ENTRY LEVEL APPLICATION</b>
            <span>
              A full practice application, judged and corrected field by field — the
              run&apos;s application round, also open on its own as a practice tool.
            </span>
          </Link>
          <Link className="door" href="/profile/resume">
            <b>📄 Resume Builder</b>
            <span>
              Build your fire-service resume on the Desk&apos;s published rubric, in your
              own private account space — reviewed against the rubric and your own words,
              never a hiring prediction.
            </span>
          </Link>
          <Link className="door" href="/profile/background-packet">
            <b>🗂️ Background Packet Builder</b>
            <span>
              A private organizer inside your own account: the real packet, organized —
              stored only in your private career record, never shared, never scored.
            </span>
          </Link>
          <Link className="door" href="/profile/success/hiring-road">
            <b>🛣️ The Road In</b>
            <span>
              How hiring actually works — the lists, the stages, and what each one is
              really for, including the long waits between them.
            </span>
          </Link>
          <Link className="door" href="/profile/success/interviews">
            <b>🎤 Interviews — the Oral Board</b>
            <span>What the board is scoring, and how to answer like it.</span>
          </Link>
          <Link className="door" href="/profile">
            <b>👤 My Career — your record home</b>
            <span>
              The run lives in My Career, beside My Library: your applications, your
              resume, your packet — your record, kept in one place.
            </span>
          </Link>
        </div>
        {/* The account ask stands AFTER the door-by-door demonstration —
            the email-wall doctrine (proof first, Oct 24, 2026): the hero
            describes, the doors demonstrate, then the page asks. */}
        <p style={{ marginTop: 18 }}>
          <Link className="btn" href="/profile/get-hired">
            🚪 Start the run — Get Hired →
          </Link>{" "}
          <Link className="btn alt" href="/signup">Create your free account</Link>
        </p>
      </section>

      <section>
        <div className="card">
          <h3>New to the road?</h3>
          <p style={{ marginTop: 6 }}>
            Start before the start at the <Link href="/cadet">Fire/EMS Cadets hub</Link> — what the
            academy asks of you, what an EMT class demands, and the free first steps. When
            the goal is the job itself, this door is the run;{" "}
            <Link href="/profile/success">Set Yourself Up for Success</Link> is the map
            it walks.
          </p>
        </div>
      </section>
    </>
  );
}
