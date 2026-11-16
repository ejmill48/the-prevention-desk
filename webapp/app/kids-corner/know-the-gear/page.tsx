import type { Metadata } from "next";
import Link from "next/link";

/**
 * Know the Gear — the Kids Corner equipment poster face (CD
 * placement build package, Nov 10, 2026; Secretary mobilization
 * pull, Entry 7400). A look-and-learn poster door in the corner's
 * lessons family, beside Meet the Crew and Station Tour: no quiz,
 * no score, no input, for every band.
 *
 * The poster is Chart 1's cropped generation (CD, ae6c9b01…) —
 * Eric's supplied chart as it stands after his deletion word
 * (Entry 7390) — seated byte-exact at /kids/know-the-gear-poster.png,
 * whole on the face, full-width on phone, never cropped further,
 * never stretched. The face's only copy is its title + one line
 * (Copy Standard). The shipped line carries no tap-to-hear promise:
 * no audio builds in this act (the audio form is a next-touch note
 * in CD's package).
 *
 * Riding flag (CD, Nov 10, 2026; inscribed, not a blocker): the
 * poster's "Halligan Bar" cell draws a pick-headed tool, not a
 * Halligan. Eric kept the chart standing for the corner with the
 * flag on the record; the cell conforms on his next word at the
 * face's next touch.
 *
 * 988 state: none on this face — an under-13 room; the lifeline
 * stands on the corner's parent-facing pages per the standing
 * ruling (Eric, Nov 5, 2026), untouched by this build.
 */
export const metadata: Metadata = {
  title: "Know the Gear — Kids Corner",
  alternates: { canonical: "/kids-corner/know-the-gear" },
  openGraph: {
    title: "Know the Gear — Kids Corner",
    description: "The tools and equipment firefighters use on the job — a picture poster for young learners. No account, and no information is collected from children.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Know the Gear — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Know the Gear — Kids Corner",
    description: "The tools and equipment firefighters use on the job — a picture poster for young learners. No account, and no information is collected from children.",
    images: ["/og-image.png"],
  },
  description:
    "The tools and equipment firefighters use on the job — a picture poster for young learners. No account, and no information is collected from children.",
};

export default function KnowTheGearPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Know the Gear</span>
      </nav>

      <header className="kids-subhead">
        <h1>Know the Gear</h1>
        <p className="kids-welcome">
          The tools and equipment firefighters use on the job.
        </p>
      </header>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/kids/know-the-gear-poster.png"
        alt="A picture chart of firefighter tools and equipment, each picture labeled with its name — helmet, coat, boots, gloves, axe, hose, ladder, and more."
        width={429}
        height={688}
        style={{ width: "100%", height: "auto", display: "block" }}
      />

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href="/kids-corner">
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
