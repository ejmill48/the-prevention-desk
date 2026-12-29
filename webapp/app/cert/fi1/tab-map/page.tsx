import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import TabMapCapture from "@/components/TabMapCapture";
import { GATE_BRAND } from "@/lib/film";
import { TAB_MAP } from "@/lib/tab-map";

/**
 * The Tab Map — "How to Tab Your IFC for Exam 66" (Idea Run #2,
 * Oct 26, 2026): a ruled FREE DOOR in the diagnostic family. Its
 * home is the FI-1 desk (the Exam 66 wedge): the desk's practice
 * row doors here beside the Mini-Check and the Readiness Check it
 * feeds — the free book-craft step of the same family, no orphan
 * page, no new top-level surface.
 *
 * GATE POSTURE — matched to the Free Sample Pack precedent exactly:
 * the Pack's doors live on the cert desks behind the gate and the
 * gate face advertises them; this door does the same. It is NOT
 * added to GATE_PUBLIC_PATHS — the Mini-Check's signed-out
 * exemption was its own named ruling (Eric, Oct 26, 2026), and no
 * such ruling names the Tab Map; Eric's check-off on the finished
 * item is this door's posting gate. Indexing follows the
 * diagnostic family's posture (noindex) until the launch sitting
 * flips the family's posture as one decision.
 *
 * The page IS the artifact: the guide below prints as a compact
 * field guide under the estate's designed print rules (masthead +
 * @page footer in globals.css), with the door furniture marked
 * no-print. Content of record: lib/tab-map.ts — method only, no
 * reproduced code text, no pass claims, not an ICC product and the
 * artifact says so on its face.
 */
export const metadata: Metadata = {
  title: "How to Tab Your IFC for Exam 66 — The Tab Map — The Prevention Desk",
  description:
    "The Prevention Desk's free printable field guide to tabbing the 2021 IFC for Exam 66: tab the skeleton, tab the key tables, tab your own misses — about 30–40 permanent tabs, placed before exam day.",
  robots: { index: false, follow: false },
};

export default function TabMapPage() {
  return (
    <section>
      <p className="muted small no-print">
        <Link href="/cert/fi1">Fire Inspector I</Link> <span aria-hidden="true">›</span> The Tab Map
      </p>
      <p className="qotd-domain">ICC Fire Inspector I · Exam 66 · A free Desk field guide</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{TAB_MAP.title}</h1>
      <p className="lede no-print">
        Exam 66 is open-book, which makes your book a tool — and a tool is only
        fast if it was set up before the clock started. This is the Desk&apos;s
        tabbing method, free and in full below: three layers, about 30–40
        permanent tabs, and the night-before audit that keeps them legal in the
        room. No purchase, no card — the map is the whole promise.
      </p>

      <div className="card acc-fi1 no-print" style={{ marginTop: 16 }}>
        <h2 className="card-heading" style={{ marginTop: 0 }}>Take it with you</h2>
        <p>
          Join the Desk List and print this page — it comes out as a clean
          two-page field guide, masthead and all. The method is printed in full below either way; the list
          is how the Desk sends launch news and the next free study drops.
        </p>
        <TabMapCapture />
        <p style={{ marginTop: 12 }}>
          <PrintButton />
        </p>
      </div>

      <article className="card tabmap-sheet" style={{ marginTop: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Image
            src={GATE_BRAND.heroEmblem}
            alt="The Prevention Desk — GO TRAIN badge"
            width={72}
            height={72}
          />
          <div>
            <p style={{ margin: 0 }}>
              <strong>The Prevention Desk</strong>
            </p>
            <p className="muted small" style={{ margin: 0 }}>
              {TAB_MAP.examLine}
            </p>
          </div>
        </div>

        <h2>First, the rules that decide what survives the test center</h2>
        <p>
          Your tabs are only an advantage if they&apos;re still in the book when
          the exam starts. The exam-room materials rules, as taught in our
          diagnostic program from the official wording:
        </p>
        <ul>
          {TAB_MAP.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <blockquote>
          <p style={{ margin: 0 }}>{TAB_MAP.bulletinRider}</p>
        </blockquote>

        <h2>The map: three layers, about 30–40 tabs in the book</h2>
        <p>
          Tab for the way you actually search under a clock:{" "}
          <strong>book first → chapter → section → table.</strong> Three layers,
          in this order.
        </p>
        {TAB_MAP.layers.map((layer) => (
          <div key={layer.n} style={{ marginTop: 14 }}>
            <h3>
              Layer {layer.n} — {layer.name}
            </h3>
            <p>{layer.body}</p>
          </div>
        ))}

        <h2>Highlight like you&apos;ll search</h2>
        <p>{TAB_MAP.highlight}</p>

        <h2>What never goes in the book</h2>
        <ul>
          {TAB_MAP.never.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>

        <h2>The pre-exam book audit (the night before)</h2>
        <p>Run this audit before exam day — it is a safety check, not a ritual:</p>
        <ul>
          {TAB_MAP.audit.map((a) => (
            <li key={a}><span aria-hidden="true">☐</span> {a}</li>
          ))}
        </ul>

        <h2>Why this works — and what we won&apos;t claim</h2>
        <p>{TAB_MAP.whyItWorks}</p>
        <p>
          {TAB_MAP.miniLine}{" "}
          <Link href="/diagnostic/mini" className="no-print">
            Run the Mini-Check →
          </Link>
        </p>
        <p className="cite">{TAB_MAP.disclaimer}</p>
      </article>

      <p className="muted small no-print" style={{ marginTop: 16 }}>
        Pairs with the{" "}
        <Link href="/cert/fi1/first-read">First Read — the code-lookup method</Link>{" "}
        on this desk: the Tab Map sets up the book, the First Read works it.
      </p>
    </section>
  );
}
