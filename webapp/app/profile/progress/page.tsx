"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import ExamScoreLines from "@/components/ExamScoreLines";
import { isPlus } from "@/lib/entitlements";
import type { AttemptRecord, CertSlug } from "@/lib/types";
import MissDeck from "@/components/MissDeck";
import ProfessionalRecord from "@/components/ProfessionalRecord";
import ResumeVault from "@/components/ResumeVault";
import InterviewHistory from "@/components/InterviewHistory";
import DeskMarks from "@/components/DeskMarks";
import LoadingDoor, { LoadingShape } from "@/components/LoadingDoor";
import { LIFETIME_ARC_PIECES, lifetimeArcHref } from "@/lib/lifetime-arc";
import { formatDuration, practiceTimeSummary } from "@/lib/memberdata";

const MODE_LABEL: Record<AttemptRecord["mode"], string> = {
  sample: "Sample",
  system: "Exam System",
  sim: "Timed Run",
  simtaste: "Timed Run — taste (10 of 50)",
  cite: "Code-Lookup Timed Run",
  inspection: "Walk the Inspection",
};

function weakestDomain(a: AttemptRecord): string | null {
  let worst: { domain: string; pct: number } | null = null;
  for (const d of a.domainScores) {
    if (d.total <= 0) continue;
    if (!worst || d.pct < worst.pct) worst = { domain: d.domain, pct: d.pct };
  }
  // A perfect run has no weakest domain (F-GAME S2-1) — never name one.
  if (worst && worst.pct >= 100) return null;
  return worst?.domain ?? null;
}

interface LocalDiag {
  cert: CertSlug;
  score: number;
  total: number;
  weak: string;
  date: string;
}

/**
 * My Progress — the laid-out page behind the My Career My Progress
 * door (Eric's My Career direction, Nov 2, 2026). The member's
 * measured record, all laid out in one room: the diagnostics
 * (Tool Roll history, read from the same server attempts store +
 * device sample reports My Career reads), Desk Marks, the
 * MissDeck, the professional record, and the Lifetime Arc — the
 * same components and the same stores, composed as the section's
 * own page. Construction named in the build record: My Career's
 * standing sections (#my-study · #professional-record ·
 * #lifetime-arc) keep their place on /profile under the charge's
 * standing-content rule; this page is the door's laid-out
 * destination, and both read the one record — there is no second
 * set of numbers.
 */
export default function ProgressPage() {
  const auth = useAuth();
  const { user, entitlements, ready } = auth;
  const [attempts, setAttempts] = useState<AttemptRecord[] | null>(null);
  const [localDiags, setLocalDiags] = useState<LocalDiag[]>([]);

  // The diagnostics' two sources, read exactly as My Career reads
  // them: the server-side attempts store (graded system/sim runs)
  // plus the sample reports the practice engine saved on this
  // device (pd_diag_<cert>).
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/attempts");
        if (res.ok) {
          const data = (await res.json()) as { attempts: AttemptRecord[] };
          if (!cancelled) setAttempts(data.attempts);
        } else if (!cancelled) {
          setAttempts([]);
        }
      } catch {
        if (!cancelled) setAttempts([]);
      }
      try {
        const found: LocalDiag[] = [];
        for (const cert of CERT_ORDER) {
          const raw = localStorage.getItem(`pd_diag_${cert}`);
          if (!raw) continue;
          const parsed = JSON.parse(raw) as Partial<LocalDiag>;
          if (typeof parsed.score === "number" && typeof parsed.total === "number") {
            found.push({
              cert,
              score: parsed.score,
              total: parsed.total,
              weak: parsed.weak ?? "",
              date: parsed.date ?? "",
            });
          }
        }
        if (!cancelled) setLocalDiags(found);
      } catch {
        // storage unavailable — the server history still renders
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (!ready) {
    return (
      <div className="mbr">
        <LoadingDoor
          title="📈 My Progress"
          lede="Your measured record at the Desk."
          note="Stand by — loading your progress…"
          shape="hub"
        />
      </div>
    );
  }

  if (user && auth.accountKind === "suspended") {
    return (
      <section className="mbr">
        <div className="form-card">
          <h1>📈 My Progress</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            This account is closed. A closed teen account stays closed — a new account can be
            opened with a fresh signup. Write us at HereToHelp@thepreventiondesk.com and
            we&apos;ll help.
          </p>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mbr">
        <div className="form-card">
          <h1>📈 My Progress</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            Your progress is your own record — diagnostics, marks, and the professional
            record you&apos;re building. A free account starts it: finish any free sample
            and save the report, and it lands here.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/signup">
              Create your free account
            </Link>{" "}
            <Link className="btn alt" href="/login">
              Log in
            </Link>
          </p>
        </div>
      </section>
    );
  }

  const plus = isPlus(entitlements);

  return (
    <section className="mbr">
      <p>
        <Link href="/profile">← My Career</Link>
      </p>
      <h1 style={{ fontSize: "2.1rem", marginTop: 10 }}>📈 My Progress</h1>
      <p className="cite" style={{ maxWidth: 680 }}>
        Your measured record, all laid out — diagnostics and marks, the professional
        record you&apos;re building, and the arc it adds up to.
      </p>

      <section id="my-study" className="mbr-band">
        <h2>📊 My diagnostics</h2>
        <div className="card" style={{ marginTop: 14 }}>
          <span className="status">Diagnostics</span>
          <h3>My diagnostics — Tool Roll history</h3>
          {attempts === null ? (
            <LoadingShape shape="lines" note="Stand by — loading your graded runs…" />
          ) : attempts.length === 0 && localDiags.length === 0 ? (
            <p>
              No diagnostics saved yet — finish any free sample and save the report, or run
              an Exam System set, and it lands here: score, date, and the weakest domain to work
              next.
            </p>
          ) : (
            <>
              {attempts.length > 0 && (
                <ul className="includes" style={{ marginLeft: 18 }}>
                  {attempts.slice(0, 10).map((a) => {
                    const weak = weakestDomain(a);
                    return (
                      <li key={a.id}>
                        <b>
                          {CERTS[a.cert].short} — {MODE_LABEL[a.mode]}: {a.correct}/{a.total} (
                          {a.pct}%)
                        </b>
                        {a.scaledScore !== null && <> · scaled {a.scaledScore}</>}
                        <br />
                        <span className="cite">
                          {new Date(a.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                          {weak && (
                            <>
                              {" "}
                              · Weakest domain: <b>{weak}</b>
                            </>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              {attempts.length > 0 &&
                (() => {
                  // The mode fence (Scenario 1 audit F-1a-V1), as on
                  // My Career: the per-cert "last 3 runs average" is
                  // a measured statistic, so its pool fences to
                  // measured attempts BEFORE the slice — an
                  // inspection walk supplies neither a window slot
                  // nor a row (the canonical predicate of
                  // lib/readiness.server.ts).
                  const lines = CERT_ORDER.filter((c) =>
                    attempts.some((a) => a.cert === c && a.mode !== "inspection"),
                  ).map((c) => {
                    const last3 = attempts
                      .filter((a) => a.cert === c && a.mode !== "inspection")
                      .slice(0, 3);
                    const avg = Math.round(last3.reduce((s, a) => s + a.pct, 0) / last3.length);
                    return `${CERTS[c].short}: last ${last3.length} run${last3.length > 1 ? "s" : ""} average ${avg}%`;
                  });
                  if (lines.length === 0) return null;
                  return (
                    <p className="cite" style={{ marginTop: 10 }}>
                      {lines.join(" · ")}
                    </p>
                  );
                })()}
              {attempts.length > 0 &&
                (() => {
                  // VDOC-1: practice time sums ONLY attempts carrying
                  // a real dwell measurement (migration 0009). When
                  // none do, the figure doesn't print — never an
                  // estimate.
                  const pt = practiceTimeSummary(attempts);
                  if (pt.timedRuns === 0) return null;
                  return (
                    <p style={{ marginTop: 12 }}>
                      ⏱ <b>Practice time in graded runs: {formatDuration(pt.totalSeconds)}</b>{" "}
                      <span className="cite">
                        across {pt.timedRuns} timed run{pt.timedRuns === 1 ? "" : "s"} — measured
                        while a question was on screen; runs graded before timing began
                        aren&apos;t counted.
                      </span>
                    </p>
                  );
                })()}
              {localDiags.length > 0 && (
                <>
                  <p style={{ marginTop: 12 }}>
                    <b>Saved sample reports</b>{" "}
                    <span className="cite">(kept on this device — anyone using this browser can see it; signing out clears it)</span>
                  </p>
                  <ul className="includes" style={{ marginLeft: 18 }}>
                    {localDiags.map((d) => (
                      <li key={d.cert}>
                        <b>
                          {CERTS[d.cert].short} sample: {d.score}/{d.total}
                        </b>
                        <br />
                        <span className="cite">
                          {d.date}
                          {d.weak && (
                            <>
                              {" "}
                              · Weakest domain: <b>{d.weak}</b>
                            </>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </div>

        <DeskMarks attempts={attempts} plus={plus} />

        <MissDeck />
      </section>

      <section id="exam-scores" className="mbr-band">
        <h2>🎯 Exam System scores</h2>
        <p className="cite" style={{ maxWidth: 680 }}>
          Each Exam System&apos;s four exams keep their own record — latest score,
          best score, and attempts — saved on this device when a graded run lands.
        </p>
        {CERT_ORDER.map((c) => (
          <div key={c} style={{ marginTop: 10 }}>
            <h3 style={{ marginBottom: 4 }}>{CERTS[c].short} Exam System</h3>
            <ExamScoreLines cert={c} hideEmpty />
          </div>
        ))}
      </section>

      <section id="professional-record" className="mbr-band">
        <h2>💼 Your professional record</h2>
        <ProfessionalRecord />
        <ResumeVault />
        {/* Interview History (AI Oral Board; D-OB-1, Oct 27, 2026):
            the recordings shelf — beside the resume vault, inside
            the professional record, the design's one home for a
            recording (design §1). The component self-hides when
            signed out. */}
        <InterviewHistory />
      </section>

      <section id="lifetime-arc" className="mbr-band">
        <h2>🧭 The Lifetime Arc — your career, whole</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          My Career is a lifetime surface, not a test-season one: five named
          pieces carry the arc from first application to the senior years.
          Each stands here with its name and its true state — present and
          named, honest about what is still completing.
        </p>
        {/* The five cards ARE doors (Lifetime Arc Doors Cure,
            Oct 30, 2026) — each whole card doors to its piece's own
            face (lib/lifetime-arc.ts is the one source both sides
            read); the honest states ride verbatim. */}
        <div style={{ display: "grid", gap: 10 }}>
          {LIFETIME_ARC_PIECES.map((piece) => (
            <Link
              key={piece.slug}
              className="card linkcard"
              href={lifetimeArcHref(piece)}
              style={{ display: "block", maxWidth: 680 }}
            >
              <h3 style={{ marginTop: 0 }}>{piece.name}</h3>
              <p style={{ marginBottom: 0, color: "var(--slate)" }}>
                {piece.description}
                {piece.cardState ? <> {piece.cardState}</> : null}
              </p>
              <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
                Open {piece.name} →
              </p>
            </Link>
          ))}
        </div>
      </section>
    </section>
  );
}
