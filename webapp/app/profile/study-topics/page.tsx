"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import { STUDY_PLAN_LIVE } from "@/lib/launch-state";
import { doorStatesByCert, type DoorState } from "@/lib/door-state";
import type { AttemptRecord, CertSlug, MemberDateEntry } from "@/lib/types";
import DoorStateGlyph from "@/components/DoorStateGlyph";
import LoadingDoor from "@/components/LoadingDoor";

/**
 * Study Topics — the laid-out page behind the My Career Study
 * Topics door (Eric's My Career direction, Nov 2, 2026). The topics
 * live on the desks (the Every Click map's finding — a surfacing
 * gap, not a content gap), so this page lines the desks up: one
 * door per certification onto its desk, the member's targets
 * first, and a study-plan door only where a plan is LIVE — the
 * estate's own STUDY_PLAN_LIVE discipline, exactly as the desks
 * print it (no plan promise where no plan stands; no door that
 * 404s). Today's Mission, which works today's topic, is doored at
 * the foot to its standing home on My Career.
 */
export default function StudyTopicsPage() {
  const auth = useAuth();
  const { user, profile, ready } = auth;

  // LC-β (Pathway Simplification, Item 9, Nov 4, 2026): each cert
  // door carries the member's state glyph — not started · in
  // progress · complete, no figure of any kind (lib/door-state).
  // The evidence is the member's own two reads (graded attempts +
  // the Cert Wallet dates), fetched on the profile page's standing
  // pattern. Until the reads land, no glyph renders: an absent
  // mark over a wrong one.
  const [doorStates, setDoorStates] = useState<Map<CertSlug, DoorState> | null>(null);
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void (async () => {
      let attempts: AttemptRecord[] = [];
      let dates: MemberDateEntry[] = [];
      try {
        const res = await fetch("/api/attempts");
        if (res.ok) {
          const data = (await res.json()) as { attempts: AttemptRecord[] };
          attempts = data.attempts;
        }
      } catch {
        // no graded history readable — the glyph derives without it
      }
      try {
        const res = await fetch("/api/member/dates");
        if (res.ok) {
          const data = (await res.json()) as { dates: MemberDateEntry[] };
          dates = data.dates;
        }
      } catch {
        // no wallet readable — the glyph derives without it
      }
      if (!cancelled) setDoorStates(doorStatesByCert(attempts, dates));
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!ready) {
    return (
      <div className="mbr">
        <LoadingDoor
          title="📖 Study Topics"
          lede="Your desks, lined up by certification."
          note="Stand by — loading study topics…"
          shape="hub"
        />
      </div>
    );
  }

  if (user && auth.accountKind === "suspended") {
    return (
      <section className="mbr">
        <div className="form-card">
          <h1>📖 Study Topics</h1>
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
          <h1>📖 Study Topics</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            The topics live on the certification desks — every chapter and drill for your
            exam, organized by the blueprint. A free account lines your desks up here.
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
  const livePlans = ordered.filter((c) => STUDY_PLAN_LIVE.has(c));

  return (
    <section className="mbr">
      <p>
        <Link href="/profile">← My Career</Link>
      </p>
      <h1 style={{ fontSize: "2.1rem", marginTop: 10 }}>📖 Study Topics</h1>
      <p className="cite" style={{ maxWidth: 680 }}>
        The topics live on your desks — every chapter and drill for your exam, organized
        by the blueprint. Your target certifications stand first.
      </p>

      <div className="cards" style={{ marginTop: 16 }}>
        {ordered.map((c) => (
          <Link
            key={c}
            className="card linkcard"
            href={`/cert/${c}`}
            style={{ display: "block" }}
          >
            <span className="status">
              {targets.includes(c) ? "Your target" : CERTS[c].org}
            </span>
            {doorStates?.get(c) && (
              <span style={{ display: "block", marginTop: 8 }}>
                <DoorStateGlyph state={doorStates.get(c)!} />
              </span>
            )}
            <h3>{CERTS[c].short} — topics on the desk</h3>
            <p>
              Every chapter and drill for this exam, organized by the blueprint, on the
              desk that teaches it.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open the {CERTS[c].short} desk →
            </p>
          </Link>
        ))}
      </div>

      {livePlans.length > 0 && (
        <>
          <h2 style={{ marginTop: 26 }}>🗺️ Study plans</h2>
          <div className="cards" style={{ marginTop: 14 }}>
            {livePlans.map((c) => (
              <Link
                key={c}
                className="card linkcard"
                href={`/practice/${c}/study-plan`}
                style={{ display: "block" }}
              >
                <span className="status">Study plan — live</span>
                <h3>{CERTS[c].short} — the study plan</h3>
                <p>
                  The paced plan for this desk — what to work, in what order, day by day.
                </p>
                <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
                  Open the {CERTS[c].short} study plan →
                </p>
              </Link>
            ))}
          </div>
        </>
      )}

      <h2 style={{ marginTop: 26 }}>🎯 Today</h2>
      <div className="cards" style={{ marginTop: 14 }}>
        <Link className="card linkcard" href="/profile#todays-mission" style={{ display: "block" }}>
          <span className="status">Today&apos;s Mission</span>
          <h3>🎯 Today&apos;s Mission</h3>
          <p>
            Today&apos;s Mission works today&apos;s topic, off your own record — it stands
            on your My Career page.
          </p>
          <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
            Go to Today&apos;s Mission →
          </p>
        </Link>
      </div>
    </section>
  );
}
