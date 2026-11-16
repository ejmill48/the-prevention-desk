"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { isPlus, memberLabel } from "@/lib/entitlements";
import type { LifetimeArcPiece } from "@/lib/lifetime-arc";
import LoadingDoor from "@/components/LoadingDoor";

/**
 * The face behind one Lifetime Arc door (Lifetime Arc Doors Cure,
 * Oct 30, 2026; Secretary Entry 1438's defect, Entry 1429(22)'s
 * whole-card adoption).
 *
 * Each face renders the piece's named content in its honest state:
 * the four completing pieces render their still-completing face, and
 * Mentor Loop renders its held face — the hold named, the loop not
 * running — never a faked open state. The faces are member surfaces:
 * they key on the signed-in member's own account exactly as the
 * /profile shelf they door from does, and a signed-out reader gets
 * the sign-in door with none of the piece's copy.
 */
export default function LifetimeArcFace({ piece }: { piece: LifetimeArcPiece }) {
  const { user, entitlements, ready, ownerComp } = useAuth();

  if (!ready) {
    return (
      <LoadingDoor
        title={`🧭 ${piece.name}`}
        lede="Your record home at the Desk."
        note="Stand by — loading your account…"
        shape="cards"
      />
    );
  }

  if (!user) {
    return (
      <section>
        <div className="form-card">
          <h1>🧭 {piece.name}</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            This Lifetime Arc face lives in My Career, behind the member account it
            belongs to. Sign in to open it from the Lifetime Arc shelf.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/signup">
              Create your free account
            </Link>{" "}
            <Link className="btn alt" href="/login">
              Log in
            </Link>
          </p>
          <p style={{ marginTop: 14 }}>
            <Link href="/profile">← Back to My Career</Link>
          </p>
        </div>
      </section>
    );
  }

  const label = memberLabel(entitlements, new Date(), { ownerComp });
  const plus = isPlus(entitlements);

  return (
    <section>
      <p className="cite" style={{ marginBottom: 10 }}>
        <Link href="/profile">My Career</Link> ·{" "}
        <Link href="/profile#lifetime-arc">The Lifetime Arc</Link> · {piece.name}
      </p>
      <h1>🧭 {piece.name}</h1>
      <p className="tierline">
        {plus ? (
          <>
            ⭐ Member status: <b>{label} — PLUS</b>
          </>
        ) : (
          <>
            🔓 Member status: <b>{label}</b>
          </>
        )}{" "}
        · Signed in as {user.email}
      </p>

      <div className="card" style={{ maxWidth: 680, marginTop: 18 }}>
        <span className="status">{piece.held ? "Held" : "Still completing"}</span>
        <h3 style={{ marginTop: 8 }}>{piece.name}</h3>
        <p style={{ color: "var(--slate)" }}>{piece.description}</p>
        {piece.held ? (
          <p style={{ marginBottom: 0 }}>
            <b>Held.</b> The loop isn&apos;t running yet — it opens here when its hold clears.
          </p>
        ) : (
          <p style={{ marginBottom: 0 }}>
            <b>Still completing</b> — this piece opens here when it is finished.
          </p>
        )}
      </div>

      <p style={{ marginTop: 18 }}>
        <Link className="btn alt" href="/profile#lifetime-arc">
          ← Back to the Lifetime Arc shelf
        </Link>
      </p>
    </section>
  );
}
