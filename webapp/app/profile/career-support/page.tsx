"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import LoadingDoor from "@/components/LoadingDoor";

/**
 * Career Support — the laid-out page behind the My Career Career
 * Support door (Eric's direction completed Nov 2, 2026: "Your
 * resume and application support and anything to do with that
 * should be behind a door"). The whole career-support cluster
 * stands in this one room, in doors and groups: resume help ·
 * application support · the cluster's one PRODUCT, named as the
 * product it is (the Background Packet Builder is a catalog tool —
 * it is linked as a product, not hidden as support content) · and
 * a door across to the member's professional record, where the
 * resume vault and the interview recordings live as record tools.
 * The faces themselves are untouched; only their loose standing
 * on My Career is conformed behind this door.
 */
function Door({
  href,
  status,
  title,
  cue,
  children,
}: {
  href: string;
  status: string;
  title: string;
  cue: string;
  children: ReactNode;
}) {
  return (
    <Link className="card linkcard" href={href} style={{ display: "block" }}>
      <span className="status">{status}</span>
      <h3>{title}</h3>
      <p>{children}</p>
      <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
        {cue}
      </p>
    </Link>
  );
}

export default function CareerSupportPage() {
  const auth = useAuth();
  const { user, ready } = auth;

  if (!ready) {
    return (
      <LoadingDoor
        title="📄 Career Support"
        lede="Resume help and application support, in one room."
        note="Stand by — loading career support…"
        shape="hub"
      />
    );
  }

  if (user && auth.accountKind === "suspended") {
    return (
      <section>
        <div className="form-card">
          <h1>📄 Career Support</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            This account is closed. A closed teen account stays closed — a new account can be
            opened with a fresh signup. Write us at HereToHelp@thepreventiondesk.com and
            we&apos;ll help.
          </p>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section>
        <div className="form-card">
          <h1>📄 Career Support</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            Resume help and application support live in this hub for members — a free
            account opens them: build your resume on the published rubric, run a full
            practice application and get it judged and corrected. The guidance pages
            themselves are public, on the faces behind this door.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/signup">
              Create your free account
            </Link>{" "}
            <Link className="btn alt" href="/login">
              Log in
            </Link>
          </p>
        </div>
      </section>
    );
  }

  return (
    <section>
      <p>
        <Link href="/profile">← My Career</Link>
      </p>
      <h1 style={{ fontSize: "2.1rem", marginTop: 10 }}>📄 Career Support</h1>
      <p className="cite" style={{ maxWidth: 680 }}>
        Resume help and application support — anything of that kind at the Desk — in one
        room, each piece behind its own door.
      </p>

      <h2 style={{ marginTop: 26 }}>📄 Resume help</h2>
      <div className="cards" style={{ marginTop: 14 }}>
        <Door
          href="/profile/resume"
          status="Free for members — live"
          title="📄 Resume Builder"
          cue="Open the Resume Builder →"
        >
          Build your fire-service resume on the Desk&apos;s published rubric — a guided
          outline, turned in to your own private account space — then work the structured
          self-check and ask for a review: tips and advice grounded in the rubric and
          your own words, never a hiring prediction. Export the finished resume when
          it&apos;s ready.
        </Door>
        <Door
          href="/profile/success/resume"
          status="Guidance — public"
          title="📄 Resume &amp; the Application Packet"
          cue="Read the guidance →"
        >
          How the resume and the application packet are actually read — what a panel is
          looking for, and how to put yours together.
        </Door>
      </div>

      <h2 style={{ marginTop: 26 }}>🎤 Application support</h2>
      <div className="cards" style={{ marginTop: 14 }}>
        <Door
          href="/profile/practice-application"
          status="Free for members — live"
          title="📝 Practice application — judged &amp; corrected"
          cue="Run the practice application →"
        >
          A full fire-service application, judged and corrected field by field, with a
          practice verdict — missed the list, on the waitlist, or you got an interview.
        </Door>
        <Door
          href="/profile/success/interviews"
          status="Guidance — public"
          title="🎤 Interviews — the Oral Board"
          cue="Read the guidance →"
        >
          How oral boards actually score, and how to walk in ready for the questions
          panels ask.
        </Door>
        <Door
          href="/profile/success/hiring-road"
          status="Guidance — public"
          title="🛣️ The Road In"
          cue="Walk the Road In →"
        >
          The whole road into the job, stage by stage — application, testing, background,
          the board, and the long middle.
        </Door>
        <Door
          href="/get-hired"
          status="The hiring run"
          title="🚪 Get Hired — the whole hiring run, door by door"
          cue="Enter Get Hired →"
        >
          The flagship run: a full practice hiring process — application, resume, the
          sealed wait, the letter — walked stage by stage on practice postings, in your
          own private account.
        </Door>
      </div>

      <h2 style={{ marginTop: 26 }}>🗂️ The packet tool</h2>
      <div className="cards" style={{ marginTop: 14 }}>
        <Door
          href="/profile/background-packet"
          status="A Desk product — a catalog tool"
          title="🗂️ Background Packet Builder"
          cue="Open the Background Packet Builder →"
        >
          The Background Packet Builder is a product — the Desk&apos;s catalog tool that
          organizes the real background packet. It stands here as the product it is,
          beside the support it serves.
        </Door>
      </div>

      <h2 style={{ marginTop: 26 }}>💼 Your record</h2>
      <div className="cards" style={{ marginTop: 14 }}>
        <Door
          href="/profile#professional-record"
          status="In your professional record"
          title="💼 Resume vault &amp; interview recordings"
          cue="Go to your professional record →"
        >
          The finished papers live in your record, not in the help room: store the
          finished resume file — PDF or DOCX — with your cover letters and certificate
          copies in the resume vault, held privately, and find your oral-board
          recordings on the same shelf.
        </Door>
      </div>
    </section>
  );
}
