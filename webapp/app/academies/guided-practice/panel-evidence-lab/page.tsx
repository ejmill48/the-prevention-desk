import type { Metadata } from "next";
import Link from "next/link";
import pointsJson from "@/data/panel-evidence-lab/points.json";

/* Website Construction Increment 03 (Dec 19, 2026): the Panel
 * Evidence Lab guided-practice surface.
 *
 * What this is: the Batch 13 Frame 10 panel-evidence asset,
 * integrated as guided practice on the Cedar Hall pattern.
 * Custody: ~/workspace/frame10-custody-2026-12-19/ (ZIP sha256
 * 01411755…; internal MANIFEST.sha256 verified 6/6 at custody).
 * Assets are served byte-exact from public/panel-evidence-lab/.
 *
 * What this is NOT: the Panel Evidence Lab PACKAGE as such was
 * never found in custody (workspace scan + full Drive listing +
 * Drive-wide name searches, Increment 01) — nothing stands here in
 * its place; this surface is the Frame 10 asset, named as itself.
 *
 * Deltas recorded on the face, per the package's own HANDOFF:
 *  - Candidate curriculum destination FI1-M3-L04 (fire alarm /
 *    kitchen systems) — a CANDIDATE: the lesson binding is NOT made
 *    here, and FI1-M3-L04's media slot stands explicitly unbound
 *    (the Batch 09 kitchen-scene vs alarm-control-room collision is
 *    unresolved). This page links from guided practice only.
 *  - The source art is synthetic: it shows inconsistent
 *    trouble/normal messaging and repeated labels. It must not be
 *    used to teach panel operation or to assert an actual panel
 *    condition — the guided interaction teaches evidence reading:
 *    record what the frame shows, ask for the timestamped record.
 *  - Faculty/SME review still required; browser keyboard /
 *    screen-reader and Android interaction NOT TESTED. */
export const metadata: Metadata = {
  title: "Panel Evidence Lab — Guided Practice (Frame 10)",
  alternates: { canonical: "/academies/guided-practice/panel-evidence-lab" },
  description:
    "Guided practice in reading panel evidence: the Frame 10 supplemental Panel Evidence Lab asset, integrated byte-exact with its limits recorded on its face. Guided and unscored.",
};

interface PanelPoint {
  id: string;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  note: string;
}
const points = pointsJson as PanelPoint[];

export default function PanelEvidenceLabPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Panel Evidence Lab — guided practice</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Guided practice · Frame 10 panel evidence</p>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Panel Evidence Lab</h1>
        <p className="lede">
          A guided exercise in reading what a fire alarm panel frame does —
          and does not — establish. The frame is synthetic art: its display
          contradicts itself, and that is the lesson. Record both lines as
          shown; never identify an event from color alone; ask for the
          timestamped event record.
        </p>
        <p>
          <span className="chip">Guided — unscored</span>{" "}
          <span className="chip">Development only — unverified</span>{" "}
          <span className="chip">Candidate destination: FI1-M3-L04 (binding not made)</span>{" "}
          <span className="chip">SME review pending</span>
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Provenance: still extracted at 00:07 from the Flow room clip in
          custody (clip sha256 6801156b…); package manifest verified 6/6.
          The Panel Evidence Lab package as such was not found in custody —
          this surface is the Frame 10 supplemental asset, named as itself.
        </p>
      </section>

      <section aria-label="Panel Evidence Lab guided interaction">
        <iframe
          src="/panel-evidence-lab/frame10-guided.html"
          title="Panel Evidence Lab — guided interaction (Frame 10)"
          loading="lazy"
          referrerPolicy="same-origin"
          /* Inc150: static frame (no script/form/link) — empty
           * sandbox, everything blocked. */
          sandbox=""
          style={{
            width: "100%",
            minHeight: "640px",
            border: "1px solid var(--line, #ccc)",
            borderRadius: "8px",
          }}
        />
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          The guided interaction is self-contained and served byte-exact
          (sha256 c0fcfe26…). Still:{" "}
          <a href="/panel-evidence-lab/source-still.png">source-still.png</a>{" "}
          · annotated render:{" "}
          <a href="/panel-evidence-lab/annotated-render.png">annotated-render.png</a>{" "}
          · editable overlay:{" "}
          <a href="/panel-evidence-lab/frame10-overlay.svg">frame10-overlay.svg</a>.
        </p>
      </section>

      <section>
        <h2>The three evidence regions</h2>
        <div className="cards">
          {points.map((p) => (
            <article className="card" key={p.id}>
              <span className="status">
                Region {p.id} · x {p.x} · y {p.y} · {p.w}×{p.h} (1280×720 frame)
              </span>
              <h3>{p.title}</h3>
              <p>{p.note}</p>
            </article>
          ))}
        </div>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Do not practice operating controls on the basis of this image —
          it is not a manufacturer&apos;s panel diagram. Browser keyboard /
          screen-reader and Android interaction: NOT TESTED.
        </p>
      </section>
    </>
  );
}
