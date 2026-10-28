import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { LAB_CARDS, STUDIO_DATA, findActivity, labAllowed } from "@/lib/lab-lookup";
import StudioClient from "@/components/StudioClient";
import type { LabSizeup } from "@/lib/lab-data";

/**
 * The Size-Up Studio configurator (LAB-A, Wave L3). Server-gated like
 * every Lab surface: the configurator and its live preview ride the
 * member gate, and the bases handed to the client are only the Studio
 * scenarios this account is entitled to — PLUS scenario bytes never
 * serialize to an unentitled browser. The A-5c assigned-run exemption
 * (RUN FIRST, REVEAL FULLY, REGISTER TO SAVE) is implemented in full on
 * the website and app surfaces in this build; on the webapp the coded
 * link opens the website's assigned-run mount. Roster/assignment
 * collection remains the Bureau console's (O-3) reserved hook.
 *
 * O1-B (Oct 21, 2026): the F-4b deep-link loss is cured in the client.
 * This page stays a pure server gate — a URL fragment never reaches
 * the server — so StudioClient reads location.hash itself: a
 * #studio-<code> arrival decodes via studioDecode (lib/lab-core.ts)
 * against exactly the entitled bases handed down here and loads that
 * scenario's configuration in the configurator + live preview. A code
 * naming a base this account is not entitled to fails the decode's
 * bounds check, like any invalid code, and lands on the plain
 * configurator; the member gate above is unchanged.
 */
export const metadata = {
  title: "Size-Up Studio — Configurator — The Prevention Desk",
  alternates: { canonical: "/lab/studio" },
  openGraph: {
    title: "Size-Up Studio — Configurator — The Prevention Desk",
    description: "Build a size-up drill in four taps and hand the crew a scenario code: archetype, fire location, smoke preset, conditions.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Size-Up Studio — Configurator — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Size-Up Studio — Configurator — The Prevention Desk",
    description: "Build a size-up drill in four taps and hand the crew a scenario code: archetype, fire location, smoke preset, conditions.",
    images: ["/og-image.png"],
  },
  description: "Build a size-up drill in four taps and hand the crew a scenario code: archetype, fire location, smoke preset, conditions.",
};

export default function StudioPage() {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <StudioGate />
      </Suspense>
    </section>
  );
}

async function StudioGate() {
  await connection();
  const access = await getServerAccess();
  const bases: LabSizeup[] = [];
  for (const c of LAB_CARDS.filter((x) => x.kind === "sizeup")) {
    const found = findActivity(c.id);
    if (found && found.kind === "sizeup" && labAllowed(found, access)) bases.push(found.data);
  }
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/lab">Training Lab</Link> › <span aria-current="page">Size-Up Studio — Configurator</span>
        </p>
      </nav>
      <p className="qotd-domain">Training Lab — Officers &amp; Departments</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>🏠 The TO Configurator</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        The drill leader&apos;s half of the Size-Up Studio: build the scenario in four taps,
        hand the crew the code, and let every firefighter run it on their own phone.
      </p>
      {access.user ? (
        bases.length ? (
          <StudioClient studio={STUDIO_DATA} bases={bases} />
        ) : (
          <div className="locknote">
            🔒 The configurator opens with PLUS or a Firefighter packet — the member Studio
            scenario itself is in the Lab. <Link className="btn" href="/products">See PLUS and the packets</Link>{" "}
            <Link className="btn alt" href="/lab">Back to the Lab</Link>
          </div>
        )
      ) : (
        <div className="locknote">
          🔒 The configurator is member content — it opens with a free Desk account
          (email only, no card). Assigned scenario links from a training officer open
          in full on the website and in the app, no account needed to run them (A-5c).{" "}
          <Link className="btn" href="/login">Log in</Link>{" "}
          <Link className="btn alt" href="/lab">Back to the Lab</Link>
        </div>
      )}
    </>
  );
}
