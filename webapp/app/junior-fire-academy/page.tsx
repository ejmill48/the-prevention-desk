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
      <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Create a Junior Fire Academy profile — for grown-ups</h1>
      <p className="lede" style={{ marginBottom: 18 }}>
        Kids Corner is free, and every child can play. A profile is the optional extra that makes it your
        child&apos;s — their name, band, and progress, kept only on your family&apos;s device, under your account
        and your consent. Only a parent can consent to one. This page is where that happens.
      </p>
      <ul style={{ marginBottom: 18 }}>
        <li>Ages 3–5 — Band A.</li>
        <li>Ages 6–8 — Band B.</li>
        <li>Ages 9–12 — Band C, the Safety Cadets.</li>
        <li>Ages 13–15 — not a Kids Corner band: teens hold their own account on the adult side of the Desk.</li>
      </ul>
      <Suspense fallback={<p>Loading…</p>}>
        <ConsentFlow manageToken={typeof manage === "string" && manage.length > 0 ? manage : null} />
      </Suspense>
      <p className="crisis-num" style={{ fontSize: "1.15rem" }}><b>988 Suicide &amp; Crisis Lifeline</b> — call or text <b><a href="tel:988">988</a></b>, or chat at 988lifeline.org. Free, confidential, 24/7.</p>
    </section>
  );
}
