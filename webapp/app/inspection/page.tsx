import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { allScenarios, allScenes } from "@/lib/inspection.server";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the sim page sets). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * Walk the Inspection — the door (Inspection Simulator v1, Oct 27,
 * 2026). Scenario 1 is the signature demo: free to members (Eric's
 * accuracy pass, Oct 27, 2026 — the tier is labeled here, on the
 * door's face, per the estate's tier-labeling law). Further scenarios
 * ride the PLUS / packet-owner tier and are labeled the same way when
 * they exist.
 */
export default function InspectionDoorPage() {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense
        fallback={
          <p className="lede">Hold on — you are being dispatched. Checking your access; the door opens next.</p>
        }
      >
        <InspectionDoor />
      </Suspense>
    </section>
  );
}

async function InspectionDoor() {
  await connection();
  const access = await getServerAccess();
  const scenarios = allScenarios();
  const scenes = allScenes();
  return (
    <>
      <p className="qotd-domain">Walk the Inspection · Inspection Simulator</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Walk the Inspection</h1>
      <p className="lede">
        A building, walked the way an inspector walks it. Find what you would write up, cite it
        correctly, and leave the compliant items alone — restraint is scored too. The report
        grades on the spot: findings found, citations right, false alarms counted.
      </p>
      {!access.user && (
        <div className="locknote">
          🔒 Scenario 1 is <strong>free to members</strong> — membership is free; join or log in
          and the walk is yours.{" "}
          <Link className="btn" href="/signup">
            Join free
          </Link>{" "}
          <Link className="btn alt" href="/login">
            Log in
          </Link>
        </div>
      )}
      <ul style={{ listStyle: "none", padding: 0, margin: "20px 0" }}>
        {scenarios.map((s) => {
          const tierLabel =
            s.accessTier === "member" ? "Free to members" : "PLUS / packet-owner";
          const held = access.user ? access.canInspection(s.accessTier) : s.accessTier === "member";
          return (
            <li
              key={s.id}
              style={{
                border: "1px solid var(--line, #d8d2c4)",
                borderRadius: 12,
                padding: "16px 18px",
                marginBottom: 12,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <strong style={{ fontSize: "1.1rem" }}>
                  Scenario 1 — {s.title}
                </strong>
                <span>{tierLabel}</span>
              </div>
              <p style={{ margin: "6px 0 12px" }}>
                {s.occupancy} · {s.level} · 4 areas · 10 findings planted, compliant items mixed in.
              </p>
              {access.user && held ? (
                <Link className="btn" href={`/inspection/${s.id}`}>
                  Start the walk
                </Link>
              ) : access.user ? (
                <Link className="btn alt" href="/products">
                  See PLUS + packets
                </Link>
              ) : (
                <span>Join free above to walk it.</span>
              )}
            </li>
          );
        })}
      </ul>
      <h2 style={{ fontSize: "1.5rem", margin: "26px 0 6px" }}>Scene reads — the photographic rooms</h2>
      <p className="lede">
        Five rooms, photographed. Study the frame and call each read — in the frame, or not in
        the frame. Every key was written from its frame itself; nothing is keyed past what the
        frame shows.
      </p>
      <ul style={{ listStyle: "none", padding: 0, margin: "20px 0" }}>
        {scenes.map((s) => {
          const tierLabel =
            s.accessTier === "member" ? "Free to members" : "PLUS / packet-owner";
          const held = access.user ? access.canInspection(s.accessTier) : s.accessTier === "member";
          return (
            <li
              key={s.id}
              style={{
                border: "1px solid var(--line, #d8d2c4)",
                borderRadius: 12,
                padding: "16px 18px",
                marginBottom: 12,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.image}
                alt={s.imageAlt}
                style={{
                  width: "100%",
                  borderRadius: 8,
                  border: "1px solid var(--line, #d8d2c4)",
                  marginBottom: 10,
                }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <strong style={{ fontSize: "1.1rem" }}>{s.title}</strong>
                <span>{tierLabel}</span>
              </div>
              <p style={{ margin: "6px 0 4px" }}>
                {s.occupancy} · {s.level} · {s.reads.length} reads keyed to the frame.
              </p>
              <p style={{ margin: "0 0 12px" }}>
                Generated training scene — a generated room, seated for training. Read what the
                frame shows; the key is built from the frame itself.
              </p>
              {access.user && held ? (
                <Link className="btn" href={`/inspection/${s.id}`}>
                  Read the room
                </Link>
              ) : access.user ? (
                <Link className="btn alt" href="/products">
                  See PLUS + packets
                </Link>
              ) : (
                <span>Join free above, then PLUS or an inspector packet opens the room.</span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
