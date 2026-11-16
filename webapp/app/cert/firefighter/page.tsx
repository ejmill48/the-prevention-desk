import type { Metadata } from "next";
import Link from "next/link";
import CertChooser from "@/components/CertChooser";

/**
 * The Firefighter chooser (Organization Pass Lane 1, Oct 30, 2026 —
 * OWNER-RULED, Eric verbatim: "Click firefighter and it should take
 * you to the page that lists the certifications you can go to"). The
 * Firefighter tab lands here; its family's desks — Firefighter I,
 * Firefighter II, Fire Officer I, Driver/Operator — stand as doors.
 */
export const metadata: Metadata = {
  title: "Firefighter — Which certification are you looking for? — The Prevention Desk",
  alternates: { canonical: "/cert/firefighter" },
  openGraph: {
    title: "Firefighter — Which certification are you looking for? — The Prevention Desk",
    description: "Firefighter I, Firefighter II, Fire Officer I, or Driver/Operator — pick your certification.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Firefighter — Which certification are you looking for? — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Firefighter — Which certification are you looking for? — The Prevention Desk",
    description: "Firefighter I, Firefighter II, Fire Officer I, or Driver/Operator — pick your certification.",
    images: ["/og-image.png"],
  },
  description: "Firefighter I, Firefighter II, Fire Officer I, or Driver/Operator — pick your certification.",
};

export default function FirefighterChooserPage() {
  return (
    <>
      <CertChooser chooserKey="firefighter" />
      {/* The contextual store door at the foot (F-S12-1 conform,
          Nov 3, 2026): the desk template carries this line at the
          foot of every product desk it serves (app/cert/[slug]/
          page.tsx — "Shopping beyond this desk?" → /store); the
          picker page carried no such line anywhere. The same
          sentence, in the same section form, stands here at this
          page's foot — after the chooser, as the template's
          stands after the desk's content. */}
      <section style={{ paddingTop: 0 }}>
        <p style={{ maxWidth: 680 }}>
          Shopping beyond this desk? <Link href="/store">The Digital Store</Link>{" "}
          organizes the whole shelf by certification — every desk a door,
          everything for it behind that door.
        </p>
      </section>
    </>
  );
}
