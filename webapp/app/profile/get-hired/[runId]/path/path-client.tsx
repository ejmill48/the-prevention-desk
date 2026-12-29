"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

/**
 * The path choice (Wave 2b, §3.7) — a selling-free census surface:
 * NO prices anywhere on this page. Free content is first on each
 * door; the catalog lives on the destination rooms. The PRACTICE
 * career label sits IN THE SAME visual block as the headline, so
 * the claim cannot be screenshotted out of context. Choosing a path
 * chooses what to study next — the Desk teaches toward credentials,
 * it does not issue them. Banned on these doors: enroll, admission,
 * placement. "Not yet" carries equal visual dignity.
 */
export default function PathClient({ runId }: { runId: string }) {
  const { user, ready } = useAuth();
  const [chosen, setChosen] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const choose = async (choice: "firefighter" | "emt" | "not_yet") => {
    setBusy(true);
    try {
      const res = await fetch(`/api/gethired/interview/path`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ runId, choice }) });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) setChosen(choice);
      else setMsg(data.error ?? "That choice did not save — try again.");
    } finally { setBusy(false); }
  };

  if (!ready) return <section><h1>Choose your path</h1><p role="status" className="lede">Stand by…</p></section>;
  if (!user) return (<section><div className="form-card"><h1>Choose your path</h1><p className="lede">Sign in to record your path choice.</p><p style={{ marginTop: 18 }}><Link className="btn" href="/login">Log in</Link></p></div></section>);

  return (
    <section>
      {/* Headline + PRACTICE label: one visual block, by law. */}
      <div className="form-card">
        <span className="status">PRACTICE career — Get Hired practice result</span>
        <h1>Congratulations — time for academy or EMT: choose your path</h1>
        <p>This is a practice result in The Prevention Desk&apos;s Get Hired game. It is not a job offer, not an academy seat, and no department has seen your answers.</p>
        <p>Choosing a path chooses <b>what to study next</b> — the Desk teaches toward credentials, it does not issue them.</p>
      </div>

      {chosen ? (
        <div className="card" style={{ marginTop: 18 }}>
          <h3>Recorded — PRACTICE</h3>
          <p>Your choice is saved on this run&apos;s record{chosen === "not_yet" ? ". The path doors stay available from your career record — no cost, no re-earning." : "."}</p>
          <p style={{ marginTop: 12 }}>
            {chosen === "firefighter" && <Link className="btn" href="/cert/ff1">Open the Firefighter door →</Link>}
            {chosen === "emt" && <Link className="btn" href="/cert/emt">Open the EMT door →</Link>}
            {chosen === "not_yet" && <Link className="btn" href="/profile/get-hired">Back to the Get Hired dashboard →</Link>}
          </p>
        </div>
      ) : (
        <>
          <div className="cards" style={{ marginTop: 18 }}>
            <article className="card">
              <span className="status">Free first</span>
              <h3>🔥 Firefighter — Academy Path</h3>
              <p>Free first: the pathway map, academy readiness, and the practicals.</p>
              <p><Link href="/profile/success/hiring-road">🛣️ Pathway map — The Road In →</Link></p>
              <p><Link href="/cadet/academy">🎓 Academy readiness →</Link></p>
              <p><Link href="/practicals">🧰 Practicals hub →</Link></p>
              <p><Link href="/cert/ff1">Firefighter I desk →</Link></p>
              <p style={{ marginTop: 14 }}><button type="button" className="btn" disabled={busy} aria-busy={busy} onClick={() => choose("firefighter")}>Choose the Firefighter path</button></p>
            </article>
            <article className="card">
              <span className="status">Free first</span>
              <h3>🚑 EMT — Certification Path</h3>
              <p>Free first: the EMT pathway and the free EMT materials.</p>
              <p><Link href="/profile/success/hiring-road">🛣️ Pathway map — The Road In →</Link></p>
              <p><Link href="/cadet/emt-class">🚑 EMT class readiness →</Link></p>
              <p><Link href="/cert/emt">EMT desk + free materials →</Link></p>
              <p style={{ marginTop: 14 }}><button type="button" className="btn" disabled={busy} aria-busy={busy} onClick={() => choose("emt")}>Choose the EMT path</button></p>
            </article>
            <article className="card">
              <span className="status">Equal door</span>
              <h3>⏸️ Not yet — keep practicing</h3>
              <p>The loop closes gracefully. Your record is saved, and the path doors stay available from your career record — at no cost and with no re-earning.</p>
              <p style={{ marginTop: 14 }}><button type="button" className="btn" disabled={busy} aria-busy={busy} onClick={() => choose("not_yet")}>Not yet — keep practicing</button></p>
              <p style={{ marginTop: 10 }}><Link href="/profile/get-hired">Back to the Get Hired dashboard →</Link></p>
            </article>
          </div>
          {msg && <p style={{ marginTop: 12 }}>{msg}</p>}
        </>
      )}
    </section>
  );
}
