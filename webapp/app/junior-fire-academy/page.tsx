import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import ConsentFlow from "@/components/kids-consent/ConsentFlow";

// Cache Components: this route reads the manage credential from
// searchParams, so it renders at request time (blocking) — the
// estate's pattern for searchParams readers (cf. /products).
export const instant = false;

export const metadata: Metadata = {
  title: "Junior Fire Academy — Parent Consent — The Prevention Desk",
  description:
    "For grown-ups: consent to a Junior Fire Academy profile for your child. The profile lives only on your family's device; nothing about your child is ever sent to The Prevention Desk.",
  alternates: { canonical: "/junior-fire-academy" },
};

/**
 * The Academy's grown-up home (Stage 2, Oct 26, 2026): the consent
 * flow, the parent's own consent record, and this device's receipt
 * status.
 *
 * PLACEMENT, stated plainly: this page lives OUTSIDE the Kids
 * Corner route family on purpose. The Kids fences ban forms,
 * inputs, and network calls on every Kids surface — correctly,
 * because those surfaces are children's. Consent is a grown-up act
 * with grown-up machinery, so it stands on its own adult route,
 * doored from the room's two grown-up areas (the landing's
 * For Grown-ups section and the Parent & Teacher Library). No child
 * surface carries a consent word, a form, or a door that a child
 * could mistake for play.
 *
 * GATE POSTURE: no gate exemption — this page sits behind the
 * launch gate like the rest of the estate until the gate-off
 * sitting rules the Academy's public posture. Nothing here is
 * reachable by the public today, and publication of the profile
 * layer is a separate seat act after Stage 4 regardless.
 */
export default async function JuniorFireAcademyPage({
  searchParams,
}: {
  searchParams: Promise<{ manage?: string }>;
}) {
  await connection();
  const { manage } = await searchParams;
  return (
    <section>
      <p className="eyebrow">For grown-ups · Junior Fire Academy</p>
      <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Profiles for Kids Corner — parent consent</h1>
      <p className="lede" style={{ marginBottom: 18 }}>
        Kids Corner is free and open to every child with no account and no information collected. A Junior Fire
        Academy profile is the one optional extra: a child&apos;s name, band, and progress, kept on your own
        device. Only a parent can consent to one — this page is where that happens.
      </p>
      <Suspense fallback={<p>Loading…</p>}>
        <ConsentFlow manageToken={typeof manage === "string" && manage.length > 0 ? manage : null} />
      </Suspense>
    </section>
  );
}
