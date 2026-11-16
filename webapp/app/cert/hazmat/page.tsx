import type { Metadata } from "next";
import CertChooser from "@/components/CertChooser";

/**
 * The HazMat chooser (Organization Pass Lane 1, Oct 30, 2026 —
 * OWNER-RULED: every multi-credential tab lands on the page that
 * lists the certifications you can go to). The HazMat tab lands
 * here; the ruled set of three stands on the chooser (Eric, Oct 30,
 * 2026, 21:27 PDT): HazMat Awareness and HazMat Operations as
 * doors, HazMat Technician as the staged member in its honest
 * state (J-4 Rider enrichment, Oct 30, 2026 — the component
 * carries the forms).
 *
 * TECHNICIAN CONFORM (the completion build, Nov 11, 2026): the
 * Technician member's state copy conformed to the truth in the
 * component's staged idiom — the desk is BUILT whole (loader +
 * route + face) and stands withheld behind the Desk's
 * verification gate (lib/launch-state.ts —
 * LAUNCH_WITHHELD_CERT_DESKS); the member stays a quiet staged
 * door (no href — a withheld desk takes no door on its hub) and
 * its line now says built-and-gated, not "still completing." No
 * new promise is made: the door opens when the verification
 * lands and the held item resolves.
 *
 * DOOR OPEN (Nov 12, 2026): the verification landed and the held
 * item resolved — Eric's accuracy pass, the expansion banked at
 * 52, haztech-050 seated, the withheld entry deleted by the
 * completion execution. The Technician member is a door now; the
 * metadata below no longer carries the gated parenthetical.
 */
export const metadata: Metadata = {
  title: "HazMat — Which certification are you looking for? — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat" },
  openGraph: {
    title: "HazMat — Which certification are you looking for? — The Prevention Desk",
    description: "HazMat Awareness, HazMat Operations, or HazMat Technician — pick your certification.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "HazMat — Which certification are you looking for? — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HazMat — Which certification are you looking for? — The Prevention Desk",
    description: "HazMat Awareness, HazMat Operations, or HazMat Technician — pick your certification.",
    images: ["/og-image.png"],
  },
  description: "HazMat Awareness, HazMat Operations, or HazMat Technician — pick your certification.",
};

export default function HazMatChooserPage() {
  return <CertChooser chooserKey="hazmat" />;
}
