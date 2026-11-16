"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { CERTS } from "@/lib/certs";
import { doorStatesByCert, type DoorState } from "@/lib/door-state";
import type { AttemptRecord, CertSlug, MemberDateEntry } from "@/lib/types";
import DoorStateGlyph from "@/components/DoorStateGlyph";
import {
  activeEntitlements,
  isPlus,
  ownsProduct,
} from "@/lib/entitlements";
import { productBySlug } from "@/lib/products";
import { studyLinksFor } from "@/lib/library";
import LoadingDoor from "@/components/LoadingDoor";

/**
 * What you own & study — the laid-out page behind the My Career
 * door of the same name (Eric's My Career direction, Nov 2, 2026:
 * the door takes you to a page with it all laid out). The member's
 * working shelf: the certifications they are aiming at, and
 * everything they own — each packet with ALL of its study doors
 * (the dashboard card used to print only the first). The member's
 * library as a library — shelved, searchable, with favorites —
 * stands on /library behind the My Library door; this page is the
 * study-facing shelf, and the record names the near-duplicate
 * rather than merging the two.
 */
export default function OwnStudyPage() {
  const auth = useAuth();
  const { user, profile, entitlements, ready } = auth;

  // LC-β (Pathway Simplification, Item 9, Nov 4, 2026): the state
  // glyph rides the member's own cert doors here too — the same
  // derivation (lib/door-state) and the same evidence reads as the
  // Study Topics doors, so a cert's state reads identically on
  // every My Career door that carries it. No glyph until the
  // reads land.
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
          title="🎖️ What you own & study"
          lede="Your working shelf at the Desk."
          note="Stand by — loading your shelf…"
          shape="hub"
        />
      </div>
    );
  }

  if (user && auth.accountKind === "suspended") {
    return (
      <section className="mbr">
        <div className="form-card">
          <h1>🎖️ What you own &amp; study</h1>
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
          <h1>🎖️ What you own &amp; study</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            This shelf is a member&apos;s own — the certifications you&apos;re aiming at and
            everything you own, each with its study doors. A free account starts it: the
            starter library and every desk&apos;s free sample are yours from day one.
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
  const owned = activeEntitlements(entitlements);
  const plus = isPlus(entitlements);

  return (
    <section className="mbr">
      <p>
        <Link href="/profile">← My Career</Link>
      </p>
      <h1 style={{ fontSize: "2.1rem", marginTop: 10 }}>🎖️ What you own &amp; study</h1>
      <p className="cite" style={{ maxWidth: 680 }}>
        Your working shelf — the certifications you&apos;re aiming at, and everything you
        own, each with its study doors. Everything here opens only in your account, for
        your study alone.
      </p>

      {targets.length > 0 && (
        <>
          <h2 style={{ marginTop: 26 }}>🎯 Working toward</h2>
          <div className="cards" style={{ marginTop: 14 }}>
            {targets.map((c) => (
              <Link
                key={c}
                className="card linkcard"
                href={`/cert/${c}`}
                style={{ display: "block" }}
              >
                <span className="status">{CERTS[c].org}</span>
                {doorStates?.get(c) && (
                  <span style={{ display: "block", marginTop: 8 }}>
                    <DoorStateGlyph state={doorStates.get(c)!} />
                  </span>
                )}
                <h3>{CERTS[c].short}</h3>
                <p>
                  The desk for this certification — its topics, its guide home, and the
                  doors into study.
                </p>
                <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
                  Open the {CERTS[c].short} desk →
                </p>
              </Link>
            ))}
          </div>
        </>
      )}

      <h2 style={{ marginTop: 26 }}>📚 What you own</h2>
      {owned.length === 0 ? (
        <div className="card" style={{ marginTop: 14 }}>
          <p>
            Nothing purchased yet — and that&apos;s fine. Your free shelf is already yours:
            every desk&apos;s 15-question sample, playable now. Anything you buy lands here —
            packets permanently, PLUS for its term — with its study doors straight into it.
          </p>
          <p className="sample-cta">
            <Link href="/profile/practice">Start with the free samples →</Link>
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
          {owned.map((e) => {
            const p = productBySlug(e.productSlug);
            const links = studyLinksFor(e.productSlug);
            return (
              <div className="card" key={e.id} style={{ maxWidth: 680 }}>
                <h3 style={{ marginTop: 0 }}>{p?.name ?? e.productSlug}</h3>
                <p className="cite">
                  {`Granted ${new Date(e.startsAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · `}
                  {e.expiresAt
                    ? `Active through ${new Date(e.expiresAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`
                    : "Owned — never expires"}
                  {e.source === "promo" && " · granted in dev mode"}
                  {e.source === "admin" &&
                    (auth.comp
                      ? " · reviewer grant — comp ($0, no charge)"
                      : " · owner grant — comp ($0, no charge)")}
                </p>
                {links.length > 0 ? (
                  <ul className="includes" style={{ marginLeft: 18, marginTop: 8 }}>
                    {links.map((l) => (
                      <li key={l.href + l.label}>
                        <Link href={l.href}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ marginTop: 8 }}>
                    Its doors stand in your library, shelved with the rest of your account.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {(plus || ownsProduct(owned, "all-access")) && (
        <div className="card" style={{ marginTop: 16, maxWidth: 680 }}>
          <span className="status">PLUS Bay</span>
          <h3>⭐ Your PLUS Bay</h3>
          <p>
            The paid practice layer that rides with PLUS:{" "}
            <Link href="/practice/fi2/sim">Timed Run</Link> ·{" "}
            <Link href="/qotd/archive">Daily Size-Up archive</Link>
          </p>
        </div>
      )}

      <div className="cards" style={{ marginTop: 24 }}>
        <Link className="card linkcard" href="/library" style={{ display: "block" }}>
          <span className="status">My Library</span>
          <h3>📚 My Library</h3>
          <p>
            The whole library, shelved as a library — everything your account holds,
            searchable by certification and topic, with your favorites pinned your way.
          </p>
          <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
            Open My Library →
          </p>
        </Link>
      </div>
    </section>
  );
}
