"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";

/**
 * The conditional PRACTICE offer + the celebration (Wave 2b, §3.7).
 * Selling-free census surfaces (§5 of the Placement Map): no price,
 * no buy button, no countdown, no discount, no "limited" language —
 * on either beat, ever. The letter is an in-app keepsake:
 * non-downloadable, no print affordance, watermarked PRACTICE.
 * Two beats, never collapsed: (1) the letter, (2) one beat later,
 * the celebration whose only actions are re-reading the letter and
 * continuing to the path choice.
 */
interface OfferData { letterId: string; subject: string; letterhead: string; body: string }

export default function OfferClient({ runId }: { runId: string }) {
  const { user, ready } = useAuth();
  const [offer, setOffer] = useState<OfferData | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [beat, setBeat] = useState<"letter" | "celebration">("letter");

  useEffect(() => {
    if (!user || !runId) return;
    void (async () => {
      try {
        const res = await fetch(`/api/gethired/interview?runId=${encodeURIComponent(runId)}`);
        const data = (await res.json()) as { offer?: OfferData | null };
        setOffer(data.offer ?? null);
      } finally { setLoaded(true); }
    })();
  }, [user, runId]);

  if (!ready) return <section><h1>Conditional Practice Offer</h1><p role="status" className="lede">Stand by…</p></section>;
  if (!user) return (<section><div className="form-card"><h1>Conditional Practice Offer</h1><p className="lede">Sign in to read letters in your Desk inbox.</p><p style={{ marginTop: 18 }}><Link className="btn" href="/login">Log in</Link></p></div></section>);
  if (!loaded) return <section><h1>Conditional Practice Offer</h1><p role="status" className="lede">Loading your letter…</p></section>;
  if (!offer) {
    return (<section><div className="form-card"><h1>No offer on file</h1><p>There is no practice offer letter for this run. An offer is created only when a scored interview outcome is Advance — and it lives here, in your Desk inbox, when it exists.</p><p style={{ marginTop: 18 }}><Link className="btn alt" href="/profile/get-hired">Back to Get Hired</Link></p></div></section>);
  }

  if (beat === "celebration") {
    return (
      <section>
        <div className="form-card" style={{ textAlign: "center" }}>
          <h1>🎉 You advanced — in practice, and it counts as practice</h1>
          <p className="lede">You worked a full practice process — application, resume, panel — and the panel advanced you. That is the whole celebration, and it is honestly earned within the game that printed it.</p>
          <p>This is a practice result in The Prevention Desk&apos;s Get Hired game. It is not a job offer, not an academy seat, and no department has seen your answers.</p>
          <p style={{ marginTop: 20, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" className="btn alt" onClick={() => setBeat("letter")}>Read the letter again</button>
            <Link className="btn" href={`/profile/get-hired/${runId}/path`}>Continue to the path choice →</Link>
          </p>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h1>Conditional Practice Offer</h1>
      <p className="lede">Letter 3 in your Desk inbox. It lives here — it is not downloadable, by design.</p>
      <div
        className="form-card"
        style={{ position: "relative", overflow: "hidden", marginTop: 16, userSelect: "text" }}
        role="group"
        aria-label="Practice offer letter"
      >
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <span style={{ transform: "rotate(-24deg)", fontSize: "4.2rem", fontWeight: 800, opacity: 0.08, letterSpacing: ".2em" }}>PRACTICE</span>
        </div>
        <p><b>{offer.letterhead}</b></p>
        <p style={{ marginTop: 8 }}><b>{offer.subject}</b></p>
        <div style={{ whiteSpace: "pre-wrap", marginTop: 16, position: "relative" }}>{offer.body}</div>
      </div>
      <p style={{ marginTop: 18 }}>
        <button type="button" className="btn" onClick={() => setBeat("celebration")}>Continue →</button>
      </p>
    </section>
  );
}
