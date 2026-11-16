"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import LoadingDoor from "@/components/LoadingDoor";

/**
 * Practice — the laid-out page behind the My Career Practice door
 * (Eric's My Career direction, Nov 2, 2026). Every desk's practice
 * stands here as a door, laid out by certification — the member's
 * target certifications first — each door onto the desk's practice
 * face, where the free 15-question sample and the full Exam System
 * live. The free shelf's companion doors (the code calculators and
 * the Daily Size-Up) stand at the foot, exactly where the struck
 * dashboard card's anchor used to land.
 */
export default function PracticePage() {
  const auth = useAuth();
  const { user, profile, ready } = auth;

  if (!ready) {
    return (
      <div className="mbr">
        <LoadingDoor
          title="✍️ Practice"
          lede="Every desk's practice, by certification."
          note="Stand by — loading practice…"
          shape="hub"
        />
      </div>
    );
  }

  if (user && auth.accountKind === "suspended") {
    return (
      <section className="mbr">
        <div className="form-card">
          <h1>✍️ Practice</h1>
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
      <section className="mbr">
        <div className="form-card">
          <h1>✍️ Practice</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            Practice is a member&apos;s room — every desk&apos;s free 15-question sample is
            yours with a free account, and the full Exam Systems open from your library.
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

  const targets = profile?.targetCerts ?? [];
  const ordered = [
    ...CERT_ORDER.filter((c) => targets.includes(c)),
    ...CERT_ORDER.filter((c) => !targets.includes(c)),
  ];

  return (
    <section className="mbr">
      <p>
        <Link href="/profile">← My Career</Link>
      </p>
      <h1 style={{ fontSize: "2.1rem", marginTop: 10 }}>✍️ Practice</h1>
      <p className="cite" style={{ maxWidth: 680 }}>
        Every desk&apos;s practice, laid out by certification — the free 15-question sample
        and the full Exam System, every question with the why, cited to the code. Samples
        are free; systems open from your library.
      </p>

      <div className="cards" style={{ marginTop: 16 }}>
        {ordered.map((c) => (
          <Link
            key={c}
            className="card linkcard"
            href={`/practice/${c}`}
            style={{ display: "block" }}
          >
            <span className="status">
              {targets.includes(c) ? "Your target" : CERTS[c].org}
            </span>
            <h3>{CERTS[c].short} — practice</h3>
            <p>
              The sample and the system for this desk — start the free 15, or go straight
              into the full set.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open {CERTS[c].short} practice →
            </p>
          </Link>
        ))}
      </div>

      <h2 style={{ marginTop: 26 }}>🧰 On the same bench</h2>
      <div className="cards" style={{ marginTop: 14 }}>
        <Link className="card linkcard" href="/calculators" style={{ display: "block" }}>
          <span className="status">Tools</span>
          <h3>🧮 Code Calculators</h3>
          <p>
            The code calculators — occupant load, egress width, and the rest of the bench,
            worked the way the code works them.
          </p>
          <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
            Open the calculators →
          </p>
        </Link>
        <Link className="card linkcard" href="/qotd" style={{ display: "block" }}>
          <span className="status">Daily</span>
          <h3>❓ Today&apos;s Daily Size-Up</h3>
          <p>
            One question a day — the answer, the why, and the citation. Two minutes, and
            the streak is yours.
          </p>
          <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
            Answer today&apos;s question →
          </p>
        </Link>
      </div>
    </section>
  );
}
