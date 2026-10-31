"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import { activeEntitlements, isPlus, memberLabel, ownsProduct } from "@/lib/entitlements";
import { money, productBySlug } from "@/lib/products";
import type { AttemptRecord, CertSlug } from "@/lib/types";
import BuyButton from "@/components/BuyButton";
import AskTheDesk from "@/components/AskTheDesk";
import MissDeck from "@/components/MissDeck";
import ProfessionalRecord from "@/components/ProfessionalRecord";
import ProfilePhoto from "@/components/ProfilePhoto";
import ResumeVault from "@/components/ResumeVault";
import InterviewHistory from "@/components/InterviewHistory";
import DataExport from "@/components/DataExport";
import VoucherCard from "@/components/VoucherCard";
import ShirtCodeCard from "@/components/ShirtCodeCard";
import { COMPONENT_KINDS, COMPONENT_SPECS, VOUCHER_GRANT_SLUGS } from "@/lib/components";
import TodaysMission from "@/components/TodaysMission";
import NextRepRail from "@/components/NextRepRail";
import CompPersonas from "@/components/CompPersonas";
import ReviewerSection from "@/components/ReviewerSection";
import ProfileDoor from "@/components/kids-consent/ProfileDoor";
import CountdownPlan from "@/components/CountdownPlan";
import { localDayStr } from "@/lib/retention";
import DeskMarks from "@/components/DeskMarks";
import DeleteAccount from "@/components/DeleteAccount";
import LoadingDoor, { LoadingShape } from "@/components/LoadingDoor";
import { studyLinksFor } from "@/lib/library";
import { formatDuration, practiceTimeSummary } from "@/lib/memberdata";

const DEV_GRANTS = ["fi2-guide", "fi2-system", "career-track", "plus-1yr", "all-access"];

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

export default function ProfilePage() {
  const auth = useAuth();
  const { user, profile, entitlements, ready, mode } = auth;
  const [name, setName] = useState("");
  const [targets, setTargets] = useState<CertSlug[]>([]);
  const [examDate, setExamDate] = useState("");
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [attempts, setAttempts] = useState<AttemptRecord[] | null>(null);
  const [localDiags, setLocalDiags] = useState<LocalDiag[]>([]);

  // Sync the form from the loaded profile (React's adjust-during-render
  // pattern: keyed on the profile's id + updatedAt, so it re-syncs only
  // when the stored profile actually changes).
  const [formKey, setFormKey] = useState<string | null>(null);
  if (profile && formKey !== `${profile.id}:${profile.updatedAt}`) {
    setFormKey(`${profile.id}:${profile.updatedAt}`);
    setName(profile.displayName);
    setTargets(profile.targetCerts);
    setExamDate(profile.examDate ?? "");
  }

  // B2: the diagnostics this page displays come from the server-side
  // attempts store (graded system/sim runs) plus the sample reports the
  // practice engine saved on this device (pd_diag_<cert>). The server
  // rows are the record; the device rows are labeled as what they are.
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

  // "Now" for the exam countdown, captured on mount (render stays pure).
  const [todayMs, setTodayMs] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    void Promise.resolve().then(() => {
      if (live) setTodayMs(Date.now());
    });
    return () => {
      live = false;
    };
  }, []);

  // F-2 (Tutor Fault Diagnostic, Oct 21, 2026): the /profile#ask-the-desk
  // deep link cannot land on first load. This page renders its
  // LoadingDoor skeleton while auth resolves (the !ready branch below),
  // and the <div id="ask-the-desk"> exists only in the signed-in branch,
  // so the browser's load-time fragment scroll finds no target, lands at
  // the top, and stays there. Once auth is ready AND a signed-in member
  // is the branch rendering, this effect runs after that commit — the
  // target now exists — and scrolls to the fragment itself. Keyed on
  // userId (not the user object) so a later auth-object refresh cannot
  // yank a member who has scrolled elsewhere back down the page. The
  // hashchange listener (the StudioClient pattern) covers the fragment
  // being set while this page is already open. Any other fragment, no
  // fragment, and the visitor door (no userId — the section does not
  // exist in that branch) change nothing; the skeleton still paints
  // first, exactly as the O1-A LoadingDoor cure left it.
  useEffect(() => {
    if (!ready || !userId) return;
    const scrollToAskTheDesk = () => {
      if (window.location.hash !== "#ask-the-desk") return;
      document.getElementById("ask-the-desk")?.scrollIntoView();
    };
    scrollToAskTheDesk();
    window.addEventListener("hashchange", scrollToAskTheDesk);
    return () => window.removeEventListener("hashchange", scrollToAskTheDesk);
  }, [ready, userId]);

  if (!ready) {
    // O1-20: holding skeleton of the career home (title, what the
    // hub is, the profile head + door-card shape), not a bare
    // loading line. The signed-out door below is unchanged.
    //
    // R-3 cure (Button-Up Wave 2, Workstream A, 2026-10-21): same
    // defect class as N-02 — this first paint IS the signed-out
    // visitor's door. The page is a client component, so the
    // server-rendered HTML is this branch alone — a visitor whose
    // session check never resolves was stranded on the skeleton: no
    // explanation beyond the lede, no sign-in route, no link onward.
    // The skeleton therefore carries the same door the resolved
    // signed-out branch below renders — the visitor explanation,
    // the tutor note, the sign-in route, and the career-support
    // card with its public guidance links — every line copied
    // verbatim from that branch; no new copy. Once auth resolves,
    // members pass through to the branches below exactly as
    // before; no resolved branch changes.
    return (
      <>
        <LoadingDoor
          title="👤 My Career"
          lede="Your record home at the Desk — your profile, your library, the career tools, your dates, and your diagnostics, kept in one place."
          note="Stand by — loading your profile…"
          shape="hub"
        />
        <section style={{ paddingTop: 0 }}>
          <div className="form-card">
            <p className="lede" style={{ fontSize: "1.02rem" }}>
              You&apos;re browsing as a visitor. A free account saves your progress, opens the member
              starter library, and keeps everything you buy in one library — labeled clearly, free
              or paid.
            </p>
            <p style={{ marginTop: 12 }}>
              🎓 Talk to Dispatch — the Desk&apos;s tutor — appears on this page after you log in.
              While you&apos;re browsing as a visitor, it isn&apos;t here at all.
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
          <div className="card" style={{ marginTop: 24 }}>
            <h3>📄 Career support lives here</h3>
            <p style={{ marginTop: 6 }}>
              Resume Builder and Application Support live in this hub for members — build
              your resume on the published rubric, turn it in, and ask for a review; run a
              full practice application and get it judged and corrected. The guidance pages
              are public today:
            </p>
            <p className="sample-cta">
              <Link href="/profile/success/resume">📄 Resume &amp; the Application Packet →</Link>
            </p>
            <p className="sample-cta">
              <Link href="/profile/success/interviews">🎤 Interviews — the Oral Board →</Link>
            </p>
          </div>
        </section>
      </>
    );
  }

  if (!user) {
    return (
      <section>
        <div className="form-card">
          <h1>👤 My Career</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            You&apos;re browsing as a visitor. A free account saves your progress, opens the member
            starter library, and keeps everything you buy in one library — labeled clearly, free
            or paid.
          </p>
          <p style={{ marginTop: 12 }}>
            🎓 Talk to Dispatch — the Desk&apos;s tutor — appears on this page after you log in.
            While you&apos;re browsing as a visitor, it isn&apos;t here at all.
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
        <div className="card" style={{ marginTop: 24 }}>
          <h3>📄 Career support lives here</h3>
          <p style={{ marginTop: 6 }}>
            Resume Builder and Application Support live in this hub for members — build
            your resume on the published rubric, turn it in, and ask for a review; run a
            full practice application and get it judged and corrected. The guidance pages
            are public today:
          </p>
          <p className="sample-cta">
            <Link href="/profile/success/resume">📄 Resume &amp; the Application Packet →</Link>
          </p>
          <p className="sample-cta">
            <Link href="/profile/success/interviews">🎤 Interviews — the Oral Board →</Link>
          </p>
        </div>
      </section>
    );
  }

  const label = memberLabel(entitlements);
  const plus = isPlus(entitlements);
  const owned = activeEntitlements(entitlements);
  const plusEnt = owned.find((e) => productBySlug(e.productSlug)?.kind === "plus_term");
  const initials = (profile?.displayName || user.email)
    .split(/\s+|@/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]!.toUpperCase())
    .join("");

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    const res = await auth.updateProfile({
      displayName: name,
      targetCerts: targets,
      examDate: examDate || null,
    });
    setSaving(false);
    setSaveMsg(
      res.error ? { ok: false, text: res.error } : { ok: true, text: "Saved — your profile is up to date." },
    );
  }

  function toggleTarget(slug: CertSlug) {
    setTargets((t) => (t.includes(slug) ? t.filter((s) => s !== slug) : [...t, slug]));
  }

  return (
    <section>
      <div className="profile-head">
        <ProfilePhoto initials={initials} />
        <div>
          <h1 style={{ fontSize: "2.1rem" }}>{profile?.displayName || user.email}</h1>
          <p className="cite" style={{ marginTop: 2 }}>
            {user.email}
            {profile?.createdAt &&
              ` · Member since ${new Date(profile.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}`}
          </p>
        </div>
        <span className={plus ? "badge plus" : label === "PAID MEMBER" ? "badge paid" : "badge"} style={{ marginLeft: "auto" }}>
          {plus ? "⭐ Paid Member — PLUS" : label === "PAID MEMBER" ? "Paid Member" : "Free Member"}
        </span>
      </div>

      {/* E3 (Oct 19, 2026): Log out moved here from the header — the
          state-aware header control is the door in; this is the door
          out, on the member home itself. */}
      <p style={{ marginTop: 8, textAlign: "right" }}>
        <button type="button" className="nav-linklike" onClick={() => void auth.signOut()}>
          Log out
        </button>
      </p>

      <p className="tierline">
        {plus ? (
          <>
            ⭐ Member status: <b>PAID MEMBER — PLUS</b>
            {plusEnt?.expiresAt &&
              ` · PLUS active through ${new Date(plusEnt.expiresAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · rate locked`}
          </>
        ) : label === "PAID MEMBER" ? (
          <>
            🔓 Member status: <b>PAID MEMBER</b> — you own training packets. Add PLUS for the Exam
            Sim and the PLUS games in the Desk app.
          </>
        ) : (
          <>
            🔓 Member status: <b>FREE MEMBER</b> — starter library, samples, games, and the daily
            question are yours. Paid content stays locked until you own it or join PLUS.
          </>
        )}
      </p>

      {/* Junior Fire Academy parent consent (Stage 2, Oct 26, 2026):
          the account-surface door of design §3.2 step 7 — a signed-in
          parent reaches their consent record from their account. The
          door is static; the record lives on /junior-fire-academy. */}
      <ProfileDoor />

      {profile?.examDate &&
        todayMs !== null &&
        (() => {
          const exam = new Date(`${profile.examDate}T12:00:00`);
          const days = Math.ceil((exam.getTime() - todayMs) / 86_400_000);
          const when = exam.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          });
          const targetName = targets[0] ? CERTS[targets[0]].short : "Your exam";
          return (
            <p className="tierline" style={{ marginTop: 12 }}>
              ⏳ <b>
                {targetName} — {when}
              </b>{" "}
              ·{" "}
              {days > 1
                ? `${days} days out. The Tool Roll below shows where the next study hour goes.`
                : days === 1
                  ? "tomorrow. One light review pass, then rest — the work is done."
                  : days === 0
                    ? "today. Walk in ready."
                    : "that date has passed — set the next one below when you're ready."}
            </p>
          );
        })()}

      {/* COMP2-1 finish: the dated, day-by-day countdown plan — the
          first thing under the countdown line, at join and at every
          first run. Renders from the SAVED date + first target cert;
          the builder (lib/countdownPlan) states what the published
          pace covers by when, never a predicted score. */}
      <CountdownPlan
        cert={targets[0] ?? null}
        examDate={profile?.examDate ?? null}
        attempts={attempts}
        today={todayMs !== null ? localDayStr(new Date(todayMs)) : null}
      />

      {/* CURE-04 (Oct 29, 2026): the Retaker Pathway's door — the
          Panel design's declaration-free variant, adopted at the
          seat: a quiet door on the profile, reachable at any time,
          that asks for no result. The pathway builds its debrief
          from the member's own measured work and re-aims the
          countdown above at a date the member picks. */}
      <div className="card" style={{ marginTop: 24 }}>
        <span className="status">Second attempt — free for members</span>
        <h3>🔁 Re-aim my plan</h3>
        <p>
          Sitting an exam again — or aiming the same plan at a new date? The retaker
          pathway rebuilds it from your own measured work: a debrief read off your
          practice record, and this countdown re-aimed at the day you pick. It asks for
          no result: you pick the desk and the date.
        </p>
        <p className="sample-cta">
          <Link href="/profile/retake">🔁 Re-aim my plan →</Link>
        </p>
      </div>

      <nav aria-label="My Career sections" className="pickrow" style={{ marginTop: 20 }}>
        <Link className="chip" href="#my-library">
          📚 My Library
        </Link>
        <Link className="chip" href="#resume-builder">
          📄 Resume Builder
        </Link>
        <Link className="chip" href="#application-support">
          🎤 Application Support
        </Link>
        <Link className="chip" href="#my-record">
          👤 My Record
        </Link>
        <Link className="chip" href="#my-study">
          📊 My Study
        </Link>
        <Link className="chip" href="#professional-record">
          💼 Your professional record
        </Link>
        <Link className="chip" href="#lifetime-arc">
          🛤️ The Lifetime Arc
        </Link>
        <Link className="chip" href="#my-dates">
          🗓️ Dates &amp; my data
        </Link>
        <Link className="chip" href="#ask-the-desk">
          🎓 Talk to Dispatch
        </Link>
      </nav>

      <TodaysMission attempts={attempts} examDate={profile?.examDate ?? null} plus={plus} />
      {/* Next-Rep Rail (Block 4 mount): the book's "dashboard" surface
          is this page — the member's career home. The rail renders at
          most one guarded recommendation and stays silent otherwise. */}
      <NextRepRail surface="dashboard" />
      <section id="my-library">
        <h2>📚 My Library</h2>
        <div className="card">
          <span className="status">My Library</span>
          <h3>
            📚 My Library — licensed to{" "}
            {profile?.displayName ? `${profile.displayName} (${user.email})` : user.email}
          </h3>
          <p className="cite" style={{ marginBottom: 10 }}>
            Everything here opens only in your account, for your study alone.
          </p>
          {owned.length === 0 ? (
            <p>
              Nothing purchased yet — and that&apos;s fine. Your free shelf below is already
              yours: every 15-question sample, the games, and the daily question. Anything you
              buy lands here — packets permanently, PLUS for its term — with a door straight
              into it.
            </p>
          ) : (
            <ul className="includes" style={{ marginLeft: 18 }}>
              {owned.map((e) => {
                const p = productBySlug(e.productSlug);
                return (
                  <li key={e.id}>
                    <b>{p?.name ?? e.productSlug}</b>
                    <br />
                    <span className="cite">
                      {`Granted ${new Date(e.startsAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · `}
                      {e.expiresAt
                        ? `Active through ${new Date(e.expiresAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`
                        : "Owned — never expires"}
                      {e.source === "promo" && " · granted in dev mode"}
                      {e.source === "admin" &&
                        (auth.comp
                          ? " · reviewer grant — comp ($0, no charge)"
                          : " · owner grant — comp ($0, no charge)")}
                    </span>
                    {studyLinksFor(e.productSlug).map((l) => (
                      <span key={l.href + l.label}>
                        <br />
                        <Link href={l.href}>{l.label}</Link>
                      </span>
                    ))}
                  </li>
                );
              })}
            </ul>
          )}
          {(plus || ownsProduct(owned, "all-access")) && (
            <p style={{ marginTop: 12 }}>
              ⭐ <b>Your PLUS Bay:</b>{" "}
              <Link href="/practice/fi2/sim">Timed Run</Link> ·{" "}
              <Link href="/qotd/archive">Daily Size-Up archive</Link>
            </p>
          )}
          <p style={{ marginTop: 12 }}>
            <Link href="/library">
              Open your full library — search, filters, and favorites →
            </Link>
            <br />
            <Link href="/products">Browse the catalog →</Link>
          </p>
        </div>
        {/* Reviewer-comp profiles only (renders null for everyone
            else): the fake-persona tools live with the library they
            walk, under the same honest comp label. */}
        <CompPersonas />
        {/* Reviewer-comp profiles only: the First Seven reviewer desk
            — consent first, then the lifecycle instruments, the
            public review, and the bug-note channel. */}
        <ReviewerSection />
      </section>

      <div className="cards" style={{ marginTop: 24 }}>
        <section className="card" id="resume-builder">
          <span className="status">Free for members — live</span>
          <h3>📄 Resume Builder</h3>
          <p>
            Build your fire-service resume on the Desk&apos;s published rubric — a guided
            outline, turned in to your own private account space — then work the
            structured self-check and ask for a review: tips and advice grounded in the
            rubric and your own words, never a hiring prediction. (The resume vault is
            live in Your professional record below: store the finished resume file —
            PDF or DOCX — with your cover letters and certificate copies. Your papers,
            held privately; the Desk doesn&apos;t read them.)
          </p>
          <p className="sample-cta">
            <Link href="/profile/resume">📄 Open the Resume Builder →</Link>
          </p>
          <p className="sample-cta">
            <Link href="/profile/success/resume">📄 Resume &amp; the Application Packet →</Link>
          </p>
        </section>

        <section className="card" id="application-support">
          <span className="status">Free for members — live</span>
          <h3>🎤 Application Support</h3>
          <p>
            The practice application is live: a full fire-service application, judged and
            corrected field by field, with a practice verdict — missed the list, on the
            waitlist, or you got an interview. Your private application tracker —
            department, stage, dates, next step — is live in Your professional record
            below. The process guidance is live today:
          </p>
          <p className="sample-cta">
            <Link href="/get-hired">🚪 Get Hired — the whole hiring run, door by door →</Link>
          </p>
          <p className="sample-cta">
            <Link href="/profile/practice-application">📝 Practice application — judged &amp; corrected →</Link>
          </p>
          <p className="sample-cta">
            <Link href="/profile/background-packet">🗂️ Background Packet Builder — the real packet, organized →</Link>
          </p>
          <p className="sample-cta">
            <Link href="/profile/success/interviews">🎤 Interviews — the Oral Board →</Link>
          </p>
          <p className="sample-cta">
            <Link href="/profile/success/hiring-road">🛣️ The Road In →</Link>
          </p>
        </section>
      </div>

      {VOUCHER_GRANT_SLUGS.some((slug) => ownsProduct(owned, slug)) && (
        <div style={{ marginTop: 24 }}>
          <VoucherCard />
        </div>
      )}

      {COMPONENT_KINDS.some((kind) =>
        COMPONENT_SPECS[kind].grantingSlugs.some((slug) => ownsProduct(owned, slug)),
      ) && (
        <div style={{ marginTop: 24 }}>
          <ShirtCodeCard />
        </div>
      )}

      <section id="my-study">
        <h2>📊 My Study</h2>
      <div className="cards" style={{ marginTop: 24 }}>
        <div className="card">
          <span className="status">Free shelf — yours</span>
          <h3>Start studying — free</h3>
          <p>Every desk&apos;s 15-question sample, playable now. Finish one and save the report —
            it lands in your diagnostics below.</p>
          <ul className="includes" style={{ marginLeft: 18, marginTop: 10 }}>
            {CERT_ORDER.map((c) => (
              <li key={c}>
                <Link href={`/practice/${c}`}>
                  {CERTS[c].short} — free 15-question sample →
                </Link>
              </li>
            ))}
            <li>
              <Link href="/calculators">Code calculators →</Link>
            </li>
            <li>
              <Link href="/qotd">Today&apos;s Daily Size-Up →</Link>
            </li>
          </ul>
        </div>

        <div className="card">
          <span className="status">Diagnostics</span>
          <h3>My diagnostics — Tool Roll history</h3>
          {attempts === null ? (
            <LoadingShape shape="lines" note="Stand by — loading your graded runs…" />
          ) : attempts.length === 0 && localDiags.length === 0 ? (
            <p>
              No diagnostics saved yet — finish any free sample above and save the report, or run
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
                  // The mode fence (Scenario 1 audit F-1a-V1): the
                  // per-cert "last 3 runs average" is a measured
                  // statistic, so its pool fences to measured attempts
                  // BEFORE the slice — an inspection walk is field
                  // practice, not a run, and supplies neither a window
                  // slot nor a row (the canonical predicate of
                  // lib/readiness.server.ts). A cert with no measured
                  // run prints no average; its walks still list in the
                  // Tool Roll history above, on their own surface.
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
                  // VDOC-1: practice time sums ONLY attempts carrying a
                  // real dwell measurement (migration 0009). When none
                  // do, the figure doesn't print — never an estimate.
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
      </div>

        <DeskMarks attempts={attempts} plus={plus} />

        <MissDeck />
      </section>

      <section id="professional-record">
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

      {/* Lifetime Arc (Queue Item 4, Oct 31, 2026; S-1 §7, placed state):
          #lifetime-arc immediately after #professional-record — five
          named cards in the TD "Named on This Shelf" posture (present
          + named + honest state; unbuilt entries carry no link). No
          face stands on this base for any of the five (zero
          lifetime-arc files on catchup), so no card links anywhere;
          at landing onto the current tree App decides linkage to the
          Phase 3 faces there. ARC-8 is HELD, not buildable, and its
          card carries its gate failure as its named held condition.
          FR2-1 slogan excluded (internal-only coinage). ARC-10's
          binding condition honored in copy: no percentage, no
          fraction, no stage-count score renders in this section. */}
      <section id="lifetime-arc">
        <h2>🛤️ The Lifetime Arc</h2>
        <p>
          Five named limbs of the career arc, placed here in their honest
          states.
        </p>
        <div style={{ display: "grid", gap: 10 }}>
          <article className="card" style={{ maxWidth: 760 }}>
            <h3 style={{ marginTop: 0 }}>Career Map (ARC-10)</h3>
            <p style={{ marginBottom: 0 }}>
              The arc as a view over your own record: stages behind you
              filled with your record&apos;s facts, your current stage lit,
              stages ahead shown as doors with their kits. This view never
              renders a percentage, a fraction, or a stage-count score.
            </p>
          </article>
          <article className="card" style={{ maxWidth: 760 }}>
            <h3 style={{ marginTop: 0 }}>Stage-Transition Kits (ARC-5)</h3>
            <p style={{ marginBottom: 0 }}>
              A kit for every stage boundary: the boundary&apos;s honest
              briefing, its task set, and the next stage&apos;s doors,
              assembled from material the Desk already owns. Kits are free
              to members. K-2 Candidate→Academy builds first; kits build
              one per stage-wave, never as a slate.
            </p>
          </article>
          <article className="card" style={{ maxWidth: 760 }}>
            <h3 style={{ marginTop: 0 }}>Communication Line (ARC-9)</h3>
            <p style={{ marginBottom: 0 }}>
              The career-long communication skill, module by module, each
              built from scored artifacts — a transmission, a report
              paragraph, a panel answer — never vibes. The candidate module
              builds first. The officer span belongs to Officer Development
              and is handed there, not duplicated here.
            </p>
          </article>
          <article className="card" style={{ maxWidth: 760 }}>
            <h3 style={{ marginTop: 0 }}>Translation Studio (ARC-7)</h3>
            <p style={{ marginBottom: 0 }}>
              Second-career translation for the retirement stage: your own
              record rendered into civilian language, plus a
              benefits-literacy pointer page. Benefits content is pointers
              only, forever — the Desk holds no license, gives no advice,
              runs no numbers; it routes you to your pension board, union,
              or authority with good questions. Builds last among these
              limbs.
            </p>
          </article>
          <article className="card" style={{ maxWidth: 760 }}>
            <h3 style={{ marginTop: 0 }}>Mentor Loop (ARC-8) — HELD, not building</h3>
            <p style={{ marginBottom: 0 }}>
              Held, with its gate failure as its named condition: 0 of 4
              triggers met — first revenue, not yet; a real cohort asking,
              no evidence; named moderation capacity, nobody named; Eric
              un-parks, not asked, not granted. No mentor loop builds
              until the gate passes.
            </p>
          </article>
        </div>
      </section>

      <section id="my-record">
        <h2>👤 My Record</h2>
        <form className="card" onSubmit={onSave}>
          <span className="status">My Profile — account settings</span>
          <h3>Your details</h3>
          <div className="field">
            <label htmlFor="displayName">Your name</label>
            <input
              id="displayName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Carter"
              autoComplete="name"
            />
          </div>
          <div className="field">
            <label>Certifications I&apos;m working toward</label>
            <div className="cert-checks">
              {CERT_ORDER.map((slug) => (
                <label key={slug} className="cert-check">
                  <input
                    type="checkbox"
                    checked={targets.includes(slug)}
                    onChange={() => toggleTarget(slug)}
                  />
                  <span className="cert-dot" style={{ background: CERTS[slug].accent }} />
                  {CERTS[slug].short}
                </label>
              ))}
            </div>
          </div>
          <div className="field">
            <label htmlFor="examDate">My next exam date</label>
            <input
              id="examDate"
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
            />
            <p className="cite" style={{ marginTop: 4 }}>
              Optional — set it and your profile counts down and paces to the day.
            </p>
          </div>
          {saveMsg && <p className={saveMsg.ok ? "form-ok" : "form-error"}>{saveMsg.text}</p>}
          <div style={{ marginTop: 16 }}>
            <button type="submit" className="gbtn" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      <section id="my-dates">
        <h2>🗓️ Dates &amp; my data</h2>
      <div className="cards" style={{ marginTop: 24 }}>
        <DataExport />
      </div>
      </section>

      <div id="ask-the-desk">
        <AskTheDesk />
      </div>

      {/* The SocialFollow section that stood here is STOOD DOWN
          (Oct 29, 2026) — a settlement-scope act: under Eric's
          settlement via the seat (Oct 29, 2026, 00:48 EDT: "The
          social media is on footer only main page"), the Desk's
          social row lives in the footer on the main page only, and
          renders on no other page. The component stays in the tree
          (components/SocialFollow.tsx), mounted only by
          FooterChrome on "/". */}

      {!plus && (
        <div className="card" style={{ borderTop: "8px solid var(--amber)", marginTop: 24 }}>
          <span className="status">Upgrade</span>
          <h3>You&apos;re a {label === "PAID MEMBER" ? "packet owner" : "Free Member"} — go PLUS</h3>
          <p>
            PLUS unlocks the PLUS games (Lookup Racer in the Desk app, plus the Training Lab&apos;s word games — two fire-code crosswords and a daily word search — same PLUS account), the
            puzzle and <Link href="/qotd/archive">Daily Size-Up archives</Link>, and the full FI-II Exam Bank flashcard deck.
            Pick a term; the rate is locked for the whole term.
          </p>
          <div className="cards" style={{ marginTop: 16 }}>
            {(["plus-3mo", "plus-6mo", "plus-1yr"] as const).map((slug) => {
              const p = productBySlug(slug)!;
              return (
                <div key={slug} className="card acc-ff1">
                  <h3 style={{ fontSize: "1.05rem" }}>{p.name.replace("Prevention Desk PLUS — ", "")}</h3>
                  <p>
                    <span className="price">{money(p.price)}</span>
                  </p>
                  <div style={{ marginTop: 10 }}>
                    <BuyButton product={p} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="cite" style={{ marginTop: 14 }}>
            <b>Licensed to you alone.</b> Your purchase is for one person&apos;s study — it lands
          in your account library for online study only. No downloads, no sharing, no shared
          logins. (Crew packs: one seat per person, as labeled.)
          </p>
        </div>
      )}

      {mode === "dev" && (
        <div className="card" style={{ marginTop: 24, borderTopColor: "var(--slate)" }}>
          <span className="status">Dev tools — not in production</span>
          <h3>Simulate purchases</h3>
          <p>
            Dev mode only: grant yourself products to watch the FREE → PAID label flip and the
            paid practice gates open. Server-side checks read the same state, so the demo is
            honest.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
            {DEV_GRANTS.map((slug) => (
              <button
                key={slug}
                type="button"
                className="gbtn alt"
                onClick={() => void auth.simulatePurchase(slug)}
              >
                Grant {slug}
              </button>
            ))}
            <button type="button" className="gbtn alt" onClick={() => void auth.clearEntitlements()}>
              Clear all entitlements
            </button>
          </div>
        </div>
      )}

      <DeleteAccount />
    </section>
  );
}
