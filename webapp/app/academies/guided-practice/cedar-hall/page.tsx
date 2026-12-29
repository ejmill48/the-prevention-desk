import type { Metadata } from "next";
import Link from "next/link";
import hotspotsJson from "@/data/cedar-hall/hotspots.json";

/* Website Construction increment 01 — Batch 16 extension (Dec 19,
 * 2026): Cedar Hall guided practice, integrated AS guided-practice
 * content under Eric's order, with its known deltas against the
 * canonical Frame 08 recorded on its face — NOT silently fixed, and
 * NOT presented as the Frame 08 plate or its replacement.
 *
 * Custody: ~/workspace/cedar-hall-frame08-custody-2026-12-19/
 * (ZIP sha256 02f252e8…, internal SHA256SUMS 9/9 verified; demo
 * harness test-demo.cjs PASS on re-run in the custody lane).
 * Assets are served byte-exact from public/cedar-hall/. */
export const metadata: Metadata = {
  title: "Cedar Hall — Guided Practice (Frame 08 Concept Study)",
  alternates: { canonical: "/academies/guided-practice/cedar-hall" },
  description:
    "Guided-practice concept study for the assembly-occupancy frame, with its deltas against the canonical Frame 08 recorded on its face.",
};

interface Hotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  observation: string;
}
const hotspots = hotspotsJson as Hotspot[];

export default function CedarHallPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Cedar Hall — guided practice</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Guided practice · Frame 08 concept study</p>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Cedar Hall</h1>
        <p className="lede">
          A guided-practice study of an assembly-occupancy hall: walk the
          room, open each hotspot, and read what the view does — and does
          not — establish. Cedar Hall is a fictional venue; its
          observations are deliberately non-committal, the way a first
          walk-through should be.
        </p>
        <p>
          <span className="chip">Concept study — candidate</span>{" "}
          <span className="chip">Not the Frame 08 plate</span>{" "}
          <span className="chip">SME verification pending</span>
        </p>
      </section>

      <section aria-label="Cedar Hall interactive demo">
        <iframe
          src="/cedar-hall/cedar-hall-demo.html"
          title="Cedar Hall — interactive guided-practice demo"
          loading="lazy"
          referrerPolicy="same-origin"
          /* Inc150: scripted demo, one preventDefault form, no storage
           * — opaque origin, forms allowed, rest blocked. */
          sandbox="allow-scripts allow-forms"
          style={{
            width: "100%",
            minHeight: "640px",
            border: "1px solid var(--line, #ccc)",
            borderRadius: "8px",
          }}
        />
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          The demo is self-contained (illustration and script embedded; no
          login, keys, or network calls). Illustration:{" "}
          <a href="/cedar-hall/cedar-hall-render.png">cedar-hall-render.png</a>{" "}
          · editable source: <a href="/cedar-hall/cedar-hall.svg">cedar-hall.svg</a>.
        </p>
      </section>

      <section>
        <h2>The four hotspots</h2>
        <div className="cards">
          {hotspots.map((h) => (
            <article className="card" key={h.id}>
              <span className="status">Hotspot {h.id}</span>
              <h3>{h.label}</h3>
              <p>{h.observation}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Deltas against the canonical Frame 08">
        <h2>Recorded deltas — canonical Frame 08 vs this candidate</h2>
        <p>
          These differences are recorded, not repaired. The candidate does
          not replace Frame 08 and does not count as a finished plate.
        </p>
        <ul>
          <li>
            <strong>Hotspot coverage: 4 vs 6.</strong> Candidate A (West
            exit) ≈ canonical 1 (Main exit); C (East exit) ≈ canonical 2
            (Secondary exit); D (Seating banks) ≈ canonical 5 (Aisle &amp;
            seating layout). Candidate B (Service corridor) has{" "}
            <em>no</em> canonical counterpart. Canonical 3 (Exit sign &amp;
            emergency lighting), 4 (Occupant load posting), and 6 (Panic
            hardware) have <em>no</em> candidate counterpart.
          </li>
          <li>
            <strong>Geometry:</strong> candidate render is 1200×850; the
            canonical frame is 1200×800. Hotspot coordinates are in the
            candidate&apos;s own SVG user space.
          </li>
          <li>
            <strong>Governing basis:</strong> the candidate cites OSHA
            workplace exit-route rules. Frame 08 serves Fire Inspector I
            egress content; the Desk&apos;s egress pin (2021 IBC vs IFC
            Ch. 10) is still owed, so the candidate&apos;s basis is a
            different governing basis from the frame it studies.
          </li>
          <li>
            <strong>Verification state:</strong> SME status unverified;
            device and screen-reader checks open. The demo&apos;s script
            harness passed in custody (test-demo.cjs, exit 0); that is a
            script check, not a device or accessibility pass.
          </li>
        </ul>
      </section>
    </>
  );
}
