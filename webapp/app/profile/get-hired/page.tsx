"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";

/**
 * Get Hired — the dashboard (Wave 2a). S0 door copy: what the game
 * is, the rubric DISCLOSED before play (design §3.3 S0 — the five
 * classes, the 55/45 weights, the 70 screen, the band cuts, the cap,
 * disclosure immunity, the integrity rule, "Strict but forgiving"
 * named), the economics as DATES (never a countdown), the wait
 * explained (verdicts are sealed until the letter), and the doors:
 * Start / Continue · the Desk inbox with its unread count · run
 * history with PRACTICE-labeled bands.
 * All scoring content is DRAFT — UNPASSED (batches GH-1/GH-2).
 */
interface TrendView {
  id: string; status: string; loopNumber: number; createdAt: string;
  screening: { outcome?: string; applicationScore?: number } | null;
  finalBand: { band?: number; bandLabel?: string; applicationScore?: number; resumeScore?: number; compositeScore?: number } | null;
  interview: { score?: { outcomeLabel?: string; totalScore?: number } | null } | null;
}
interface RestartInfo {
  reason: string;
  weakest: { dimension: string; label: string; strength: number; helpHref: string; helpLabel: string; blurb: string } | null;
}
interface DashData {
  ok: boolean;
  access: { eligible: boolean; via: string | null; isPlus: boolean; tokenCount: number; nextFreeDate: string | null; nextPlusDate: string | null; statement: string | null };
  profileTag?: { complete: boolean; missing: string[]; earned: boolean };
  activeRun: { view: TrendView; posting: { department: string; position: string } | null; restart: RestartInfo | null } | null;
  history: { view: TrendView; posting: { department: string; position: string } | null; restart: RestartInfo | null }[];
  inboxUnread: number;
}

export default function GetHiredDashboardPage() {
  const { user, ready } = useAuth();
  const [data, setData] = useState<DashData | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  // CX3b B1: load failure is its own face, never loading-forever.
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/gethired");
      if (res.ok) { setData((await res.json()) as DashData); setLoadError(false); }
      else setLoadError(true);
    } catch { setLoadError(true); }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async load: every setState runs after an awaited fetch, no synchronous cascading render (rule traces the call, not the await boundary)
  useEffect(() => { if (user) void load(); }, [user, load]);

  if (!ready) return (<section><h1>🎯 Get Hired — PRACTICE</h1><p className="lede">Stand by — loading your account…</p></section>);

  if (!user) {
    return (
      <section>
        <div className="form-card">
          <h1>🎯 Get Hired — PRACTICE</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            A full practice hiring process for fictional departments: draw a posting, submit a real
            application, wait for the letter, turn in your resume, and earn one of four bands.
            Members play — create a free account to start your first loop.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/signup">Create your free account</Link>{" "}
            <Link className="btn alt" href="/login">Log in</Link>
          </p>
        </div>
      </section>
    );
  }

  async function onDraw() {
    setBusy(true); setMsg(null);
    try {
      const res = await fetch("/api/gethired/draw", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const d = (await res.json()) as { ok?: boolean; runId?: string; error?: string };
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload after mutation: no stale router-cache state
      if (res.ok && d.runId) { window.location.href = `/profile/get-hired/${d.runId}`; return; }
      setMsg(d.error ?? "The draw didn't land — try again.");
    } catch { setMsg("The draw didn't land — try again."); }
    setBusy(false);
  }

  const a = data?.access;

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Get Hired</span></li>
        </ol>
      </nav>
      <section>
        <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>🎯 Get Hired — PRACTICE</h1>
        <p className="lede">
          The hiring process, practiced whole: a fictional posting, a real application judged
          field by field, a sealed wait, a letter, a resume round, and a final band.
          Every department here is fictional. Every rule is printed before you play.
        </p>
        <p style={{ color: "var(--slate)", maxWidth: 760 }}>
          <b>Strict but forgiving</b> is the standard. Strict, because the real road is: spelling,
          grammar, and layout cost points; a printed eligibility gate caps your band; fabrication
          fails a run outright. Forgiving, because the rubric is published, every deduction names
          its fix, and an honest next loop is always welcomed.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <span className="status">The rubric — disclosed before play (PRACTICE · DRAFT)</span>
          <ul style={{ marginLeft: 18, marginTop: 10 }}>
            <li><b>Five field classes:</b> A Completeness · B Eligibility facts · C Consistency · D Instruction-following · E Red-flag handling.</li>
            <li><b>Screening:</b> no blockers and an application score of 70 or better advances. The screen result is instant; the formal letter is sealed until it arrives.</li>
            <li><b>Final band:</b> application 55% + resume 45% → Band 4 at 88+ · Band 3 at 75–87 · Band 2 at 60–74 · Band 1 below 60.</li>
            <li><b>The cap:</b> failing a printed Class B eligibility gate caps the final band at Band 2, whatever the points say.</li>
            <li><b>Disclosure beats discovery:</b> a problem disclosed with its explanation can never fail you on integrity. Fabrication — claims that cannot all be true — can, and does.</li>
            <li><b>Deterministic:</b> the same answers always get the same result. Paying buys speed or content, never a better grade.</li>
          </ul>
        </div>

        <div className="card" style={{ marginTop: 18 }}>
          <span className="status">Your loops — dates, not countdowns</span>
          {a ? (
            <div style={{ marginTop: 8 }}>
              {a.eligible ? (
                <p>{a.statement ?? "A loop is open."} {a.tokenCount > 0 ? `You hold ${a.tokenCount} Run Pack token${a.tokenCount === 1 ? "" : "s"}.` : ""}</p>
              ) : (
                <p>
                  Your next free loop opens <b>{a.nextFreeDate ?? "soon"}</b> — the regular weekly
                  practice cycle, the same for every member.
                  {a.isPlus && a.nextPlusDate ? <> Your PLUS window opens <b>{a.nextPlusDate}</b>.</> : null}
                  {a.tokenCount > 0 ? <> You also hold {a.tokenCount} Run Pack token{a.tokenCount === 1 ? "" : "s"}.</> : ""}
                </p>
              )}
              <p style={{ color: "var(--slate)" }}>
                The wait: verdicts are graded at submit and sealed until the letter arrives in
                your Desk inbox — the next day at 08:00, or on your third visit to the run room,
                whichever comes first. The wait is never sold back to you; only a rerun is ever priced.
              </p>
            </div>
          ) : null}
          <p role="status" style={!a && !loadError ? { marginTop: 8 } : { margin: 0 }}>{!a && !loadError ? "Loading your loop status…" : ""}</p>
          <p role="alert" style={!a && loadError ? { marginTop: 8, color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{!a && loadError ? "Your loop status couldn't be loaded just now — that says nothing about your loops or eligibility." : ""}</p>
          {!a && loadError && (<p style={{ marginTop: 8 }}><button type="button" className="btn alt" onClick={() => { setLoadError(false); void load(); }}>Try loading your loop status again</button></p>)}
          <p role="alert" style={msg ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{msg ?? ""}</p>
          <p style={{ marginTop: 12 }}>
            {data?.activeRun ? (
              <Link className="btn" href={`/profile/get-hired/${data.activeRun.view.id}`}>
                Continue your run — {data.activeRun.posting?.department ?? "posting"} ({data.activeRun.view.status.replace(/_/g, " ")})
              </Link>
            ) : (
              <><button type="button" className="btn" disabled={busy || !a?.eligible} onClick={onDraw} aria-busy={busy}>
                {busy ? "Drawing…" : "Draw a posting — start a PRACTICE run"}
              </button><span role="status" className="sr-only">{busy ? "Drawing…" : ""}</span></>
            )}{" "}
            <Link className="btn alt" href="/profile/inbox">
              📬 Desk inbox{data && data.inboxUnread > 0 ? ` (${data.inboxUnread} unread)` : ""}
            </Link>
          </p>
        </div>
      </section>

      {data?.profileTag && (
        <section style={{ paddingTop: 0 }}>
          <div className="card">
            <span className="status">Profile completion — Passport Tag</span>
            {data.profileTag.earned ? (
              <p style={{ marginTop: 8 }}>
                <b>Earned.</b> You completed your profile, and your Passport Tag is banked —
                it never expires, and it is counted in your tokens above. It was earned once;
                later edits to your profile don&apos;t take it back.
              </p>
            ) : (
              <div style={{ marginTop: 8 }}>
                <p>
                  <b>Complete your profile — earn a Passport Tag.</b> One tag, once per
                  account, banked when you earn it. It costs no money — it costs a complete
                  profile, checked on our server.
                </p>
                {data.profileTag.missing.length > 0 && (
                  <ul style={{ marginLeft: 18, marginTop: 8 }}>
                    {data.profileTag.missing.map((m) => (
                      <li key={m}>Still needed: {m}</li>
                    ))}
                  </ul>
                )}
                <p style={{ marginTop: 10 }}>
                  <Link className="btn alt" href="/profile">My Career</Link>{" "}
                  <Link className="btn alt" href="/profile/resume">Resume Builder</Link>
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {data && (() => {
        const restartEntry = [...(data.activeRun ? [data.activeRun] : []), ...data.history].find((e) => e.restart);
        return restartEntry?.restart ? (
          <section style={{ paddingTop: 0 }}>
            <div className="card" style={{ borderWidth: 2 }}>
              <span className="status">Genuine feedback. Real support and help. — PRACTICE</span>
              <h2 style={{ marginTop: 8 }}>Your last loop, honestly read</h2>
              {restartEntry.restart.weakest ? (
                <>
                  <p style={{ marginTop: 8 }}>
                    Weakest scored dimension: <b>{restartEntry.restart.weakest.label}</b> — strength {restartEntry.restart.weakest.strength}/100.
                  </p>
                  <p style={{ marginTop: 6 }}>{restartEntry.restart.weakest.blurb}</p>
                  <p className="sample-cta" style={{ marginTop: 10 }}>
                    <Link href={restartEntry.restart.weakest.helpHref}>🚪 {restartEntry.restart.weakest.helpLabel} →</Link>
                  </p>
                </>
              ) : (
                <p style={{ marginTop: 8 }}>The run&apos;s findings name what to fix — open the run to read them, and work the doors they point at.</p>
              )}
              <p style={{ marginTop: 12 }}>
                The next loop is a fresh draw through the normal access check — your next weekly loop,
                PLUS window, or a Run Pack token, exactly like any run. No free immediate rerun;
                paying never buys a better grade.
              </p>
              <p style={{ marginTop: 10 }}>
                <Link className="btn alt" href={`/profile/get-hired/${restartEntry.view.id}`}>Read the full run →</Link>
              </p>
            </div>
          </section>
        ) : null;
      })()}

      {data && data.history.length > 0 && (
        <section style={{ paddingTop: 0 }}>
          <h2>Your rounds — the trend (PRACTICE)</h2>
          <p style={{ color: "var(--slate)", maxWidth: 720 }}>
            Every loop is kept. Scores print only after their letter has arrived — a sealed round
            shows its place in the trend, never its numbers early.
          </p>
          <ul style={{ marginLeft: 18 }}>
            {[...data.history].sort((x, y) => x.view.loopNumber - y.view.loopNumber).map((h) => {
              const fb = h.view.finalBand;
              const appScore = fb?.applicationScore ?? h.view.screening?.applicationScore;
              return (
                <li key={h.view.id} style={{ marginTop: 8 }}>
                  <Link href={`/profile/get-hired/${h.view.id}`}>
                    <b>Loop {h.view.loopNumber}</b> — {h.posting?.department ?? "Fictional department"} · {h.posting?.position ?? ""}
                  </Link>{" "}
                  — <time dateTime={h.view.createdAt}>{new Date(h.view.createdAt).toLocaleDateString()}</time> · {h.view.status.replace(/_/g, " ")}
                  {fb?.band ? <> · <b>PRACTICE Band {fb.band}</b></> : h.view.screening?.outcome === "does_not_advance" ? <> · <b>PRACTICE — did not advance</b></> : ""}
                  {appScore !== undefined ? <> · Application <b>{appScore}</b></> : ""}
                  {fb?.resumeScore !== undefined ? <> · Resume <b>{fb.resumeScore}</b></> : ""}
                  {fb?.compositeScore !== undefined ? <> · Composite <b>{fb.compositeScore}</b></> : ""}
                  {h.view.interview?.score?.outcomeLabel ? <> · Interview <b>{h.view.interview.score.outcomeLabel}</b>{h.view.interview.score.totalScore !== undefined ? ` (${h.view.interview.score.totalScore}/100)` : ""}</> : ""}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
