import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";

export const metadata: Metadata = {
  title: "Kit Check — Training Lab — The Prevention Desk",
  alternates: { canonical: "/lab/kit-check" },
  description:
    "Kit Check: identify the equipment and what it is used for, piece by piece across an open kit. An EMT-anchored Training Lab format.",
  openGraph: {
    title: "Kit Check — Training Lab — The Prevention Desk",
    description:
      "Identify the equipment and what it is used for, piece by piece across an open kit.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Kit Check — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kit Check — Training Lab — The Prevention Desk",
    description:
      "Identify the equipment and what it is used for, piece by piece across an open kit.",
    images: ["/og-image.png"],
  },
};

/**
 * Kit Check — filed in the New Training Formats lane, reshaped
 * by Eric's own words (identify the equipment and what it is
 * used for, piece by piece across an open kit), EMT-anchored,
 * ruled BUILD ALL; its home is the Lab room.
 *
 * STOCKED (Nov 13, 2026): the face stood as an honest presence
 * face (Door-Presence Reconciliation, Oct 29, 2026) until the
 * Division's Withheld Fifteen stock filing (pin 11586f22, PLI
 * sustained whole) supplied its authored kits. The four kits
 * below are loaded verbatim from that filing (§3): each kit is
 * its check items, and each carries one planted defect, keyed
 * behind the kit's expander — check the kit against its list
 * first, then open the key. This face never had machinery (no
 * component, no data file stands behind it); the opened face
 * is this page, in the estate's expander species.
 */
const KITS: { name: string; items: string[]; defect: string }[] = [
  {
    name: "Kit 1 — The SCBA",
    items: [
      "cylinder pressure in range",
      "straps and harness whole",
      "mask seal and lens",
      "PASS device armed",
      "regulator flow",
    ],
    defect: "the cylinder reads below the kit's floor — the kit fails on pressure.",
  },
  {
    name: "Kit 2 — The portable extinguisher",
    items: [
      "pin and seal",
      "gauge in the green",
      "hose and nozzle clear",
      "the label's class matches its station",
      "access unobstructed",
    ],
    defect: "the extinguisher's class does not match the hazard it stands beside.",
  },
  {
    name: "Kit 3 — The TIC (thermal imaging camera)",
    items: [
      "battery charge",
      "lens clean",
      "display live",
      "the carrying strap whole",
    ],
    defect: "the battery reads at the kit's floor — swap before the run, not during it.",
  },
  {
    name: "Kit 4 — The first-in bag",
    items: [
      "the assessment set in order (airway · breathing · circulation aids)",
      "gloves stocked",
      "the flashlight live",
    ],
    defect: "the gloves are absent — the kit's smallest item is its planted miss, by design.",
  },
];

export default function KitCheckPage() {
  return (
    <section>
      <p className="qotd-domain">Training Lab · New formats</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🧰 Kit Check</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        A kit = its check items; each kit below carries one planted defect, keyed.
        Check the kit against its list — then open the key.
      </p>
      {KITS.map((kit) => (
        <div key={kit.name} style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: "1.3rem", margin: "0 0 8px" }}>{kit.name}</h2>
          <ul style={{ margin: "0 0 10px", paddingLeft: 22, maxWidth: 680 }}>
            {kit.items.map((item) => (
              <li key={item} style={{ marginBottom: 4 }}>{item}</li>
            ))}
          </ul>
          <details style={{ maxWidth: 680 }}>
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>The keyed read</summary>
            <p style={{ marginTop: 8, color: "var(--slate)" }}>
              <strong>Planted defect:</strong> {kit.defect}
            </p>
          </details>
        </div>
      ))}
      <DoorRow
        label="From here"
        doors={[
          { href: "/lab", label: "Back to the Training Lab" },
          { href: "/lab/game-deposits", label: "Game deposits" },
        ]}
      />
      <p style={{ marginTop: 20 }}>
        <Link className="btn alt" href="/lab">
          Back to the Training Lab →
        </Link>
      </p>
    </section>
  );
}
