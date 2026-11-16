import type { Metadata } from "next";
import CertChooser from "@/components/CertChooser";

/**
 * The Fire Inspector chooser (Organization Pass Lane 1, Oct 30, 2026 —
 * OWNER-RULED, Eric verbatim: "I press the inspector tab at the top
 * and it take me to nfpa cfi. It should take you to a page showing
 * which Certification are you looking for? ICC FIRE INSPECTOR 1 · ICC
 * FIRE INSPECTOR 2 · NFPA CERTIFIED FIRE INSPECTOR"). The Inspector
 * tab lands here; the three credentials stand as three doors, never
 * conflated, and no tab routes into one of them directly.
 */
export const metadata: Metadata = {
  title: "Fire Inspector — Which certification are you looking for? — The Prevention Desk",
  alternates: { canonical: "/cert/fire-inspector" },
  openGraph: {
    title: "Fire Inspector — Which certification are you looking for? — The Prevention Desk",
    description: "ICC Fire Inspector 1, ICC Fire Inspector 2, or NFPA Certified Fire Inspector — pick your certification.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Fire Inspector — Which certification are you looking for? — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fire Inspector — Which certification are you looking for? — The Prevention Desk",
    description: "ICC Fire Inspector 1, ICC Fire Inspector 2, or NFPA Certified Fire Inspector — pick your certification.",
    images: ["/og-image.png"],
  },
  description: "ICC Fire Inspector 1, ICC Fire Inspector 2, or NFPA Certified Fire Inspector — pick your certification.",
};

export default function FireInspectorChooserPage() {
  return (
    <>
      {/* Head band (Riser Inspection Still seating, Nov 13, 2026; CD
          GATE PASS Nov 13, 2026 — files/brand/Riser Inspection Still -
          CD GATE READ, SEATING SHAPE + FIGURE CONTINUITY (CD) -
          2026-11-13.md): the seat of record is the inspector course
          line, and this chooser is the line's lead face — the
          Inspector tab lands here, ahead of the three desks. The
          still seats in the inspector-bay band form: full width,
          1536×984 (≈1.56:1), trim off the bottom, subjects verified
          whole at the build (inspector, gauge pair, riser assembly,
          OS&Y wheel, clipboard). The crop's final naming is CD's at
          its post-build read, per the filing. Class: illustrative
          brand face only — never evidence, a documentary record, a
          named real person, or an assessment/recognition face. The
          full frame stands as stock in brand custody beside the
          seat. */}
      <figure style={{ margin: "26px 0 6px", padding: "0 5vw" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/riser-inspection-head.jpg"
          alt="An inspector in navy station wear reading the lower of two gauges on a red sprinkler riser in a concrete mechanical room, a clipboard in his other hand"
          width={1536}
          height={984}
          style={{ display: "block", width: "100%", maxWidth: 1180, margin: "0 auto", height: "auto", borderRadius: 12, border: "1px solid var(--line, #d8d2c4)" }}
        />
      </figure>
      <CertChooser chooserKey="fire-inspector" />
    </>
  );
}
