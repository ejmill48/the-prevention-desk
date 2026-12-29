import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import Calculators from "@/components/Calculators";
import { getServerAccess } from "@/lib/entitlements.server";
import { accessUnverified, EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import GateResolutionAnnouncer, { GateResolution } from "@/components/GateResolutionAnnouncer";

export const metadata: Metadata = {
  title: "Code Calculators — The Prevention Desk",
  alternates: { canonical: "/calculators" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/calculators",
    locale: "en_US",
    title: "Code Calculators — The Prevention Desk",
    description: "Occupant load & exits, extinguisher sizing, and sprinkler coverage — the code math the exams love, worked step by step with citations. A study tool: verify against the current code.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Code Calculators — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Code Calculators — The Prevention Desk",
    description: "Occupant load & exits, extinguisher sizing, and sprinkler coverage — the code math the exams love, worked step by step with citations. A study tool: verify against the current code.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Code Calculators — The Prevention Desk" }],
  },
  description:
    "Occupant load & exits, extinguisher sizing, and sprinkler coverage — the code math the exams love, worked step by step with citations. A study tool: verify against the current code.",
};

/**
 * The code calculators are free-MEMBER proof material (Tier Funnel Check
 * B1, Oct 18, 2026): the gate runs on the SERVER through the one access
 * seam, mirroring the static bake's data-lock="member" presentation.
 * Signed-out visitors get the lock note + the account ask — proof
 * material that needs no account proves nothing about membership. The
 * component (and its calculation data) is never sent to a signed-out
 * response.
 */
export default function CalculatorsPage() {
  return (
    <section>
      <p className="eyebrow">Member tools</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>🧮 Run the Numbers</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        Three of the most-tested calculations in the fire codes, worked the way the exam wants
        them — pick the occupancy or hazard, enter the area, and get the answer with its code
        section attached. Save any result as a worksheet. Study tool: always verify against the
        currently adopted code.
      </p>
      <GateResolutionAnnouncer gateId="calculators" />
      <Suspense fallback={<p role="status" className="lede">Hold on — checking your access…</p>}>
        <CalculatorsGate />
      </Suspense>
    </section>
  );
}

async function CalculatorsGate() {
  await connection();
  const access = await getServerAccess();

  // CX3h H1: an unverified check renders the degraded face instead
  // of the members-only ask — never both, and no calculator data.
  if (accessUnverified(access)) {
    return (
      <>
        <GateResolution gateId="calculators" message="Access check finished — we can't verify your account right now." />
        <EntitlementsDegradedNotice access={access} retryHref="/calculators" />
      </>
    );
  }
  if (!access.user) {
    return (
      <>
        <GateResolution gateId="calculators" message="Access check finished — sign-in is needed for the calculators." />
      <div className="locknote">
        🔒 Members only — the code calculators are part of the free member library. Become a
        member (free, just your email) to unlock them, along with the limited games, the
        flashcard decks, and a library for your free 15-question packs.
        <br />
        <Link className="btn" href="/signup" style={{ marginTop: 12 }}>
          Join free
        </Link>{" "}
        <Link className="btn alt" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>
      </div>
      </>
    );
  }

  return (
    <>
      <GateResolution gateId="calculators" message="Access check finished — the calculators are open." />
      <Calculators />
    </>
  );
}
