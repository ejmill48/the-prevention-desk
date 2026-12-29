"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import {
  activeEntitlements,
  isPlus,
  memberAccessClass,
  ownsProduct,
} from "@/lib/entitlements";
import { money, productBySlug } from "@/lib/products";
import type { AttemptRecord, CertSlug } from "@/lib/types";
import BuyButton from "@/components/BuyButton";
import MissDeck from "@/components/MissDeck";
import ProfessionalRecord from "@/components/ProfessionalRecord";
import ProfessionalCard from "@/components/ProfessionalCard";
import ResumeVault from "@/components/ResumeVault";
import InterviewHistory from "@/components/InterviewHistory";
import DataExport from "@/components/DataExport";
import VoucherCard from "@/components/VoucherCard";
import ShirtCodeCard from "@/components/ShirtCodeCard";
import { COMPONENT_KINDS, COMPONENT_SPECS, VOUCHER_GRANT_SLUGS } from "@/lib/components";
import TodaysMission from "@/components/TodaysMission";
import NextRepRail from "@/components/NextRepRail";
import { PassMomentDashboard } from "@/components/PassMoment";
import CompPersonas from "@/components/CompPersonas";
import ReviewerSection from "@/components/ReviewerSection";
import ProfileDoor from "@/components/kids-consent/ProfileDoor";
import CountdownPlan from "@/components/CountdownPlan";
import { localDayStr } from "@/lib/retention";
import { LIFETIME_ARC_PIECES, lifetimeArcHref } from "@/lib/lifetime-arc";
import DeskMarks from "@/components/DeskMarks";
import DeleteAccount from "@/components/DeleteAccount";
import TeenPrivacyPanel from "@/components/teen-account/TeenPrivacyPanel";
import LoadingDoor, { LoadingShape } from "@/components/LoadingDoor";
import { formatDuration, practiceTimeSummary } from "@/lib/memberdata";
import { MISS_STORE_KEY, dueCount, type MissStore } from "@/lib/missdeck";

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
  // CX3b B1: attempts load failure never wears the zero face.
  const [attemptsError, setAttemptsError] = useState(false);
  const [attemptsRound, setAttemptsRound] = useState(0);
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
          if (!cancelled) { setAttempts(data.attempts); setAttemptsError(false); }
        } else if (!cancelled) {
          setAttemptsError(true);
        }
      } catch {
        if (!cancelled) setAttemptsError(true);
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
  }, [userId, attemptsRound]);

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

  // PHASE 3 (Oct 30, 2026): the dashboard composition's MissDeck due
  // count, read exactly as NextRepRail reads it (the deck lives in
  // localStorage; its count is the deck's own) — null until read,
  // and the Continue card prints the line only on a real count.
  const [missDue, setMissDue] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    void Promise.resolve().then(() => {
      if (!live) return;
      try {
        const raw = localStorage.getItem(MISS_STORE_KEY);
        if (!raw) {
          setMissDue(0);
          return;
        }
        const store = JSON.parse(raw) as MissStore;
        setMissDue(dueCount(store, new Date().toLocaleDateString("en-CA")));
      } catch {
        if (live) setMissDue(null);
      }
    });
    return () => {
      live = false;
    };
  }, [userId]);

  // The F-2 fragment-scroll effect that served the #ask-the-desk
  // embed stood here until Nov 2, 2026: the embed mount is off this
  // page under Eric's My Career direction (Talk to Dispatch appears
  // once — the compact Dispatch door), so the effect's target no
  // longer exists and the effect is removed with the mount. The
  // estate's other #ask-the-desk doors are J-8's remaining
  // inventory, untouched by this build.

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
    //
    // §1a cure (My Career Option A lane, Oct 30, 2026): the loading
    // lede below is neutral. The five-noun promise it used to carry
    // ("your profile, your library, the career tools, your dates,
    // and your diagnostics, kept in one place") is member-true
    // only — a not-yet-known reader is not promised it before the
    // branch resolves; the signed-out door below already names,
    // honestly, what a free account opens.
    return (
      <>
        <LoadingDoor
          title="👤 My Career"
          lede="Your record home at the Desk."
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
              🎓 Talk to Dispatch — the Desk&apos;s tutor — has one door everywhere at
              the Desk: the Dispatch button at the bottom left.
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
            <h2 className="card-heading">📄 Career support lives here</h2>
            <p style={{ marginTop: 6 }}>
              Resume Builder and Application Support live in this hub for members — a free
              account opens them: build your resume on the published rubric, turn it in,
              and ask for a review; run a full practice application and get it judged and
              corrected. The guidance pages are public:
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

  // Teen account model (Nov 1, 2026; spec §4) — defense in depth
  // behind the sign-in refusal: a SUSPENDED (revoked/closed)
  // account's session sees the closed statement, never a standard
  // profile. There is no pending face — a teen account is live
  // from signup (Eric's recalibration), so a teen session simply
  // renders its profile. The server seam zeroes what a suspended
  // account could reach either way — this face is the honest
  // surface for it.
  if (user && auth.accountKind === "suspended") {
    return (
      <section>
        <div className="form-card">
          <h1>👤 My Career</h1>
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
      <section>
        <div className="form-card">
          <h1>👤 My Career</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            You&apos;re browsing as a visitor. A free account saves your progress, opens the member
            starter library, and keeps everything you buy in one library — labeled clearly, free
            or paid.
          </p>
          <p style={{ marginTop: 12 }}>
            🎓 Talk to Dispatch — the Desk&apos;s tutor — has one door everywhere at
            the Desk: the Dispatch button at the bottom left.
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
          <h2 className="card-heading">📄 Career support lives here</h2>
          <p style={{ marginTop: 6 }}>
            Resume Builder and Application Support live in this hub for members — a free
            account opens them: build your resume on the published rubric, turn it in,
            and ask for a review; run a full practice application and get it judged and
            corrected. The guidance pages are public:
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

  const accessClass = memberAccessClass(entitlements, new Date(), { ownerComp: auth.ownerComp });
  const plus = isPlus(entitlements);
  const owned = activeEntitlements(entitlements);
  // PHASE 3: the Continue card's last activity — the most recent
  // graded attempt by its own timestamp (order-independent).
  const lastAttempt =
    attempts && attempts.length > 0
      ? attempts.reduce((a, b) => (a.createdAt >= b.createdAt ? a : b))
      : null;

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
            {/* THE MEMBER-HOME RESTRUCTURE (Eric's order, Nov 8, 2026,
          16:40 PST; door map retention-passed by Main in PLI's
          place, same date): the Welcome Back row stands at the
          top right, above the badge — its heading, its Continue
          action, and Log out. Below the badge, Today's Mission
          leads (the Dashboard Principle: the next useful action
          is the most visible thing on the face), then the seven
          topic doors with their subtopics printed, then the
          rooms on this page carrying every block whole. The
          Phase 3 composition's cards all stand, re-roomed; the
          chip nav is retired — the door set replaces its form,
          every destination retained. Nothing is lost. */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 14, flexWrap: "wrap" }}>
        <h2 style={{ margin: 0, marginRight: "auto" }}>👋 Welcome Back</h2>
        <Link
          href={
            lastAttempt
              ? `/practice/${lastAttempt.cert}`
              : `/practice/${targets[0] ?? "ff1"}`
          }
        >
          {lastAttempt
            ? `Continue ${CERTS[lastAttempt.cert].short} →`
            : "Start with a free sample →"}
        </Link>
        <button type="button" className="nav-linklike" onClick={() => void auth.signOut()}>
          Log out
        </button>
      </div>

{/* THE BADGE IS A DOOR (Eric, Nov 7, 2026, 11:49 PST;
          CD's pattern, same date): the professional card is the
          door to the Professional Home at /profile/entries. The
          card lives in components/ProfessionalCard.tsx — one
          component, two seats: here as the door, and at the head
          of the Professional Home itself. Its contents stand
          exactly as built (the Nov 6 badge, refined Nov 7). */}
      <ProfessionalCard door />

      {/* R-D1 (Nov 5, 2026, the Dashboard Principle cures): the
          member-status tierline that stood here — member status,
          PLUS expiry / rate-lock, the PLUS upsell clause — stands
          below the composition now, under Today's Mission,
          verbatim. The head above (photo · name · badge) is the
          whole status block at the top of this face; the Continue
          card is the first thing under it. */}

      <div id="todays-mission">
        <TodaysMission attempts={attempts} examDate={profile?.examDate ?? null} plus={plus} />
      </div>
      {/* R-D1 (Nov 5, 2026, the Dashboard Principle cures): the
          member-status tierline stands here now — below the
          composition, the demoted Size-Up, and Today's Mission —
          moved verbatim from its old seat under the head, so no
          status detail and no PLUS upsell clause stands ahead of
          the Continue card's action again, for any member class. */}
      {/* The member-status tierline stood here (R-D1's seat) until
          Nov 6, 2026 — it is folded into the identity badge at the
          head of this face (Eric's badge ruling); its status facts
          ride the badge's status line, and its PLUS upsell clause
          and free-class explainer are struck as filler. */}
      {/* Next-Rep Rail (Block 4 mount): the book's "dashboard" surface
          is this page — the member's career home. The rail renders at
          most one guarded recommendation and stays silent otherwise. */}
      <NextRepRail surface="dashboard" />
      {/* The Pass Moment (Nov 6, 2026): the dashboard's quiet card.
          The Dashboard Principle governs its placement absolutely —
          it mounts BELOW the Continue card and the Next-Rep Rail
          (the page's next-action surfaces), styled plainer than
          both, and yields any layout contest: it shows the freshest
          banked milestone the member has not yet seen, or nothing.
          It reads the attempt record's facts (forms banked,
          sections covered), never a score. */}
      <PassMomentDashboard memberId={userId ?? null} attempts={attempts} />
      {/* PHASE 3 — THE DASHBOARD COMPOSITION (Oct 30, 2026, Master
          Directive Phase 3): Phase 2 §1.9 draws this face's one new
          composition — "a single personalized dashboard face —
          Welcome Back · Continue Learning · My Certifications ·
          Practice · Flashcards · Games & Challenges · My Progress ·
          Explore More Training, composed of what the member owns, is
          studying, or is authorized for — built as a recomposition
          of /profile, proposing no new route and no new name." It
          stands here, first under the member's status line, in the
          sitemap's order, every card a door onto an existing face
          (0 new routes); the sections below keep their standing
          order and content — the composition re-sequences what the
          chip row flattens (the My Career exploration's §6 point).
          Naming follows D-4's held state: the face keeps its
          standing name (My Career); no "Training Hub" name prints
          here. The Continue card is that exploration's §1b card —
          last in-progress activity + MissDeck due count + today's
          Mission door, one button — built inside this composition,
          as the exploration prescribed (never standalone). The Arc
          shelf below is untouched: this composition stands on the
          Lifetime Arc Doors Cure lane's landed bytes and composes
          around its doors. */}
      {/* Restructured Nov 8, 2026 (the member-home restructure):
          the Phase 3 composition above is history — its cards
          stand re-roomed behind this door set. */}
      <section id="welcome-back" aria-label="Welcome Back — your doors">
        <div className="cards" style={{ marginTop: 16 }}>
          <Link className="card linkcard" href="#my-study" style={{ display: "block" }}>
            <span className="status">Start here</span>
            <h3>📊 My Study</h3>
            <p>Pick up where you left off · MissDeck due today · your countdown plan · start studying — free · Mistake-to-Mastery · my notebook.</p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Enter the room ↓
            </p>
          </Link>

          <Link className="card linkcard" href="#room-practice" style={{ display: "block" }}>
            <span className="status">Practice & play</span>
            <h3>🎮 Practice & Play</h3>
            <p>Practice · flashcards · games & challenges · the Daily Size-Up.</p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Enter the room ↓
            </p>
          </Link>

          <Link className="card linkcard" href="#room-progress" style={{ display: "block" }}>
            <span className="status">Progress</span>
            <h3>📈 My Progress</h3>
            <p>My Progress · my diagnostics — Tool Roll history · study topics.</p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Enter the room ↓
            </p>
          </Link>

          <Link className="card linkcard" href="#room-library" style={{ display: "block" }}>
            <span className="status">Library</span>
            <h3>📚 My Library</h3>
            <p>What you own & study · my library · explore more training · your EMT voucher.</p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Enter the room ↓
            </p>
          </Link>

          <Link className="card linkcard" href="#room-career" style={{ display: "block" }}>
            <span className="status">Career</span>
            <h3>💼 Career</h3>
            <p>Career support · your professional record · the Lifetime Arc · field training · re-aim my plan.</p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Enter the room ↓
            </p>
          </Link>

{/* MENTAL HEALTH DEBRIEFING — a standing door in this
              set (CD's Placement Ruling, Nov 8, 2026, on Eric's
              direction — "a better more seen spot"): the corner's
              own device, name, line, and foot, in the door set's
              grammar, at the set's closing seat — in the member's
              path on every visit. The Dashboard Principle is
              respected: the Continue card above stays the first
              screen's sole next action; this door stands among
              the doors, not above the action. Not composed of
              ownership — it stands for every member. Crisis
              content is untouched; placement only. */}
          <Link className="card linkcard" href="/profession/wellbeing" style={{ display: "block" }}>
            <span className="status">Wellbeing</span>
            {/* THE DEBRIEFING MARK at full size (Eric's ruling,
                Nov 8, 2026, 09:35 PST -- "Use my file as-is"):
                his supplied head mark IS the corner's mark; it
                carries this door card at full size (CD's Head
                Mark Record), seated untouched from his seated
                file. The heart glyph retires from this card. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- the Debriefing mark, door duty */}
            <img
              src="/brand/corner-head-mark-680.webp"
              srcSet="/brand/corner-head-mark-340.webp 340w, /brand/corner-head-mark-680.webp 680w"
              sizes="(max-width: 640px) 92vw, 340px"
              alt="The Debriefing mark -- a head in profile filled with the words of hard calls: stress, burnout, anxiety, grief, and the way through."
              loading="lazy"
              decoding="async"
              style={{ display: "block", width: "100%", height: "auto", borderRadius: 10, margin: "10px 0 12px" }}
            />
            <h3>Mental Health Debriefing</h3>
            <p>
              Peer support, debriefing after hard calls, and the crisis lines — a
              quiet corner.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open the corner →
            </p>
          </Link>
          <Link className="card linkcard" href="#room-record" style={{ display: "block" }}>
            <span className="status">Account</span>
            <h3>👤 My Record & Dates</h3>
            <p>Your details · your exam date · dates & my data · PLUS · your account.</p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Enter the room ↓
            </p>
          </Link>
        </div>
      </section>

<section id="my-study" tabIndex={-1}>
        <h2>📊 My Study</h2>
      <div className="cards" style={{ marginTop: 24 }}>
<div className="card">
            <span className="status">Continue Learning</span>
            {/* R-D2 + R-D3 (Nov 5, 2026, the Dashboard Principle
                cures): inside this card the CTA leads and the
                last-run line follows it as context; when MissDeck
                cards are due, the due line takes the headline
                below — it stood mid-card, between the statistic
                and the CTA, before. The Today's Mission anchor
                that stood at this card's foot is out: the Mission
                stands below the doors as its own section, and
                this CTA is the first screen's sole next action. */}
            {missDue !== null && missDue > 0 ? (
              <h3>
                🃏 MissDeck: <b>{missDue} due today</b> —{" "}
                <Link href="#my-study">run them in My Study ↓</Link>
              </h3>
            ) : (
              <h3>⏵ Pick up where you left off</h3>
            )}
            {/* CX3b successor row8: permanent empty alert+status channels,
                filled once — graded-runs failure is an alert, never polite
                status; loading/true-empty fill the pre-existing status. */}
            <p role="alert" style={attempts === null && attemptsError ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{attempts === null && attemptsError ? "Your graded runs couldn't be loaded just now — that doesn't mean you have none." : ""}</p>
            <p role="status" style={!lastAttempt && ((attempts === null && !attemptsError) || attempts !== null) ? undefined : { margin: 0 }}>{lastAttempt ? "" : attempts === null ? (attemptsError ? "" : "Loading your graded runs…") : "No graded runs yet — your first sample is free, and it lands in your diagnostics the moment you save the report."}</p>
            {lastAttempt ? (
              <p>
                Last run:{" "}
                <b>
                  {CERTS[lastAttempt.cert].short} — {MODE_LABEL[lastAttempt.mode]}:{" "}
                  {lastAttempt.correct}/{lastAttempt.total} ({lastAttempt.pct}%)
                </b>{" "}
                ·{" "}
                <time dateTime={lastAttempt.createdAt}>{new Date(lastAttempt.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}</time>
              </p>
            ) : null}
          </div>

          
        <div className="card">
          <span className="status">Free shelf — yours</span>
          <h3>Start studying — free</h3>
          <p>Every desk&apos;s free sample, playable now. Finish one and save the report —
            it lands in your diagnostics below.</p>
          <ul className="includes" style={{ marginLeft: 18, marginTop: 10 }}>
            {CERT_ORDER.map((c) => (
              <li key={c}>
                <Link href={`/practice/${c}`}>
                  {CERTS[c].short} — free sample →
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
          <span className="status">📓 Mistake-to-Mastery</span>
          <h3>Mistake-to-Mastery</h3>
          <p>Your private journal of practice misses — what you thought, where it went
            sideways, one thing to do differently. It is yours alone: never reported,
            never shown to anyone.</p>
          <p style={{ marginTop: 10 }}>
            <Link href="/profile/miss-journal">Open Mistake-to-Mastery →</Link>
          </p>
        </div>

        <div className="card">
          <span className="status">📓 Notebook</span>
          <h3>My notebook</h3>
          <p>Your own notes from inside your units — goals, teach-backs, drawings — persisting
            across units and sessions. A different record from your miss journal, under its own
            fences: never reported, graded only by your own teach-back check on your device, and the two never merge.</p>
          <p style={{ marginTop: 10 }}>
            <Link href="/profile/notebook">Open your notebook →</Link>
          </p>
        </div>

        
      </div>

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
                {targetName} — <time dateTime={profile.examDate}>{when}</time>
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

      
        <DeskMarks attempts={attempts} plus={plus} />

        <MissDeck />
      </section>

            <section id="room-practice" tabIndex={-1}>
        <h2>🎮 Practice &amp; Play</h2>
        <div className="cards" style={{ marginTop: 24 }}>
<Link className="card linkcard" href="/profile/practice" style={{ display: "block" }}>
            <span className="status">Practice</span>
            <h3>✍️ Practice</h3>
            <p>
              Every desk&apos;s practice, laid out by certification — the
              free samples and the full Exam Systems in your library, every
              question with the why, cited to the code.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open Practice →
            </p>
          </Link>

<Link className="card linkcard" href="/flashcards" style={{ display: "block" }}>
            <span className="status">Flashcards</span>
            <h3>🗂️ Flashcards</h3>
            <p>
              The full-deck study surface — flip, sort, and drill the terms until
              they&apos;re reflexes.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open Flashcards →
            </p>
          </Link>

<Link className="card linkcard" href="/lab" style={{ display: "block" }}>
            <span className="status">Games &amp; Challenges</span>
            <h3>🎮 Games &amp; Challenges</h3>
            <p>
              The Training Lab — word games, the Casebook, the ERG chase, and the rest
              of the lab bench, all in one room.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open the Training Lab →
            </p>
          </Link>

{/* R-D3 (Nov 5, 2026, the Dashboard Principle cures): the
          Daily Size-Up card stands here, below the nine doors —
          demoted out of the Welcome Back peer grid (its J-6 seat
          was second in the grid, beside Continue Learning) so the
          Continue card's CTA is the first screen's sole next
          action. The J-6 record below travels with the card as its
          history; that record's rider line on the QOTD card's
          placement is superseded for this card by this move. */}
      {/* J-6 (Eric's ruling, CEO seat, Oct 30, 2026, 22:26 PDT):
          ALL THREE dashboard cards the Every Click map named are
          added to this composition — the QOTD card (here, after
          Continue Learning: the day's second act), the
          honest-state Tutor card (after Flashcards, the
          directive's §4 order), and the Study Topics door (after
          Games & Challenges, before My Progress). Placements
          follow the Master Directive's §4 card-list order against
          the composition's standing sequence; no card renames or
          re-destinations an existing one, and the visitor branch
          is untouched. The three ride the Phase 3 wave's
          re-composition to production.
          RIDER (Nov 2, 2026, Eric's My Career direction): the
          honest-state Tutor card named above is REMOVED under
          that direction — Talk to Dispatch appears once on this
          page, as the compact Dispatch door (the layout's
          circular button) — and the composition's list-cards
          stand as doors, each leading to the page where its
          section is all laid out. The QOTD card and the Study
          Topics door's placement stand as placed here. */}
      <div className="card" style={{ marginTop: 24 }}>
        <span className="status">Question of the Day</span>
        <h3>❓ The Daily Size-Up</h3>
        <p>
          One question a day — the answer, the why, and the citation. Two
          minutes, and the streak is yours.
        </p>
        <p className="sample-cta">
          <Link href="/qotd">Answer today&apos;s Daily Size-Up →</Link>
        </p>
      </div>
        </div>
      </section>

      <section id="room-progress" tabIndex={-1}>
        <h2>📈 My Progress</h2>
        <div className="cards" style={{ marginTop: 24 }}>
<Link className="card linkcard" href="/profile/progress" style={{ display: "block" }}>
            <span className="status">My Progress</span>
            <h3>📈 My Progress</h3>
            <p>
              Your measured record, all laid out — your diagnostics and marks, your
              Desk Marks and MissDeck, the professional record you&apos;re building,
              and the Lifetime Arc.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open My Progress →
            </p>
          </Link>

<Link className="card linkcard" href="/profile/study-topics" style={{ display: "block" }}>
            <span className="status">Study Topics</span>
            <h3>📖 Study Topics</h3>
            <p>
              The topics live on your desks — every chapter and drill for your exam,
              organized by the blueprint. This door lines the desks up, with the
              study plans where they stand.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open Study Topics →
            </p>
          </Link>

<div className="card">
          <span className="status">Diagnostics</span>
          <h3>My diagnostics — Tool Roll history</h3>
          {/* CX3b successor row8: permanent empty alert+status channels
              pre-exist the loading render and fill once; failure and
              true-empty stay distinct, reset/retry preserved below. */}
          <p role="alert" style={attempts === null && attemptsError ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{attempts === null && attemptsError ? "Your diagnostics couldn't be loaded just now — this is not an empty record, and nothing saved has been lost by a failed load." : ""}</p>
          <p role="status" style={attempts !== null && attempts.length === 0 && localDiags.length === 0 ? undefined : { margin: 0 }}>{attempts !== null && attempts.length === 0 && localDiags.length === 0 ? "No diagnostics saved yet — finish any free sample above and save the report, or run an Exam System set, and it lands here: score, date, and the weakest domain to work next." : ""}</p>
          {attempts === null && attemptsError ? (
            <>
              <p style={{ marginTop: 8 }}>
                <button type="button" className="gbtn alt" onClick={() => { setAttemptsError(false); setAttemptsRound((r) => r + 1); }}>
                  Try loading your diagnostics again
                </button>
              </p>
            </>
          ) : attempts === null ? (
            <LoadingShape shape="lines" note="Stand by — loading your graded runs…" />
          ) : attempts.length === 0 && localDiags.length === 0 ? null : (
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
                          <time dateTime={a.createdAt}>{new Date(a.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}</time>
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
      </section>

      <section id="room-library" tabIndex={-1}>
        <h2>📚 My Library</h2>
        <div className="cards" style={{ marginTop: 24 }}>
<Link className="card linkcard" href="/profile/own-study" style={{ display: "block" }}>
            <span className="status">My Certifications</span>
            <h3>🎖️ What you own &amp; study</h3>
            <p>
              Your working shelf, all laid out: the certifications you&apos;re aiming
              at, and everything you own — each packet with its study doors, so you
              can go straight into the work.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open your shelf →
            </p>
          </Link>

<Link className="card linkcard" href="/library" style={{ display: "block" }}>
            <span className="status">My Library</span>
            <h3>📚 My Library</h3>
            <p>
              Your library itself — everything your account holds, shelved by
              certification with what&apos;s yours marked: owned packets, the free
              member shelf, and PLUS, searchable, with your favorites pinned.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open My Library →
            </p>
          </Link>

<Link className="card linkcard" href="/store" style={{ display: "block" }}>
            <span className="status">Explore More Training</span>
            <h3>🧭 Explore More Training</h3>
            <p>
              The whole store, organized — every packet, system, and membership the
              Desk offers, by certification and family.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open the store →
            </p>
          </Link>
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

      {/* The My Library SECTION stood here until Nov 2, 2026 — the
          raw grant-row list Eric struck in his My Career direction
          ("My library should be another door on there that takes
          you to a page with your library"). It is off this page;
          the library lives behind the My Library door (the Welcome
          Back grid) on /library, laid out as a library, and what
          the member owns with its study doors is laid out on
          /profile/own-study. The two reviewer-comp mounts that
          stood inside the section stay mounted at this spot —
          they render null for everyone but reviewer-comp profiles
          and are record tools, not library list content. */}
      {/* Reviewer-comp profiles only (renders null for everyone
          else): the fake-persona tools live with the library they
          walk, under the same honest comp label. */}
      <CompPersonas />
      {/* Reviewer-comp profiles only: the First Seven reviewer desk
          — consent first, then the lifecycle instruments, the
          public review, and the bug-note channel. */}
      <ReviewerSection />

      {/* The Resume Builder + Application Support cards stood here
          until Nov 2, 2026 — the career-support cluster Eric's
          direction puts behind ONE door ("Your resume and
          application support and anything to do with that should
          be behind a door"). Both cards are off this page; the
          whole cluster is laid out on /profile/career-support,
          behind the Career Support door in the Welcome Back grid.
          The faces themselves are untouched. */}
      </section>

      <section id="room-career" tabIndex={-1}>
        <h2>💼 Career</h2>
        <div className="cards" style={{ marginTop: 24 }}>
<Link className="card linkcard" href="/profile/career-support" style={{ display: "block" }}>
            <span className="status">Career Support</span>
            <h3>📄 Career Support</h3>
            <p>
              Resume help and application support in one room — the Resume Builder,
              the packet and interview guidance, and the practice application that
              judges and corrects your work.
            </p>
            <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
              Open Career Support →
            </p>
          </Link>
        </div>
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

      <section id="lifetime-arc">
        <h2>🧭 The Lifetime Arc — your career, whole</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          My Career is a lifetime surface, not a test-season one: five named
          pieces carry the arc from first application to the senior years.
        </p>
        {/* The five cards ARE doors (Lifetime Arc Doors Cure,
            Oct 30, 2026): Entry 1438 filed the unlinked shelf
            presences as a defect under Entry 1429(22)'s adoption —
            shelf cards are clickable doors under the Presence Law +
            the whole-card rule. Each whole card doors to its piece's
            own face (lib/lifetime-arc.ts is the one source both
            sides read); the honest states ride verbatim, Mentor
            Loop's hold named on its face. */}
        <div style={{ display: "grid", gap: 10 }}>
          {LIFETIME_ARC_PIECES.map((piece) => (
            <Link
              key={piece.slug}
              className="card linkcard"
              href={lifetimeArcHref(piece)}
              style={{ display: "block", maxWidth: 680 }}
            >
              <h3 style={{ marginTop: 0 }}>{piece.name}</h3>
              <p style={{ marginBottom: 0, color: "var(--slate)" }}>{piece.description}</p>
              <p style={{ marginTop: 10, marginBottom: 0, color: "var(--ember)", fontWeight: 700 }}>
                Open {piece.name} →
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section id="field-training">
        <h2>🚒 Field Training — you passed. Now the street.</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Eleven paired topics that set the exam answer you already gave —
          the key, unchanged — beside what current research and practice
          literature say the street does with the same knowledge. It opens
          on your own recorded pass.
        </p>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>The eleven pairings</h3>
          <p style={{ color: "var(--slate)" }}>
            Door control · coordinated ventilation · search isolation ·
            transitional attack · streams · the board · oxygen · reading
            smoke · the first five minutes · benchmarks · your
            department&apos;s way. Recognition and judgment from the
            research — never technique, which belongs to your supervised
            training.
          </p>
          <Link className="btn" href="/field-training">
            Enter Field Training →
          </Link>
        </article>
      </section>

            </section>

      <section id="room-record" tabIndex={-1}>
        <h2>👤 My Record &amp; Dates</h2>
{/* Junior Fire Academy parent consent (Stage 2, Oct 26, 2026):
          the account-surface door of design §3.2 step 7 — a signed-in
          parent reaches their consent record from their account. The
          door is static; the record lives on /junior-fire-academy. */}
      <ProfileDoor />

      <section id="my-record">
        <h2>👤 My Record</h2>
        <form aria-label="Your details" className="card" onSubmit={onSave}>
          <span className="status">My Profile — account settings</span>
          <h3>Your details</h3>
          <div className="field">
            <label htmlFor="displayName">Your name</label>
            <input
              id="displayName" name="displayName"
              type="text" enterKeyHint="next"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Carter"
              autoComplete="name"
            />
          </div>
          <fieldset className="field">
            <legend>Certifications I&apos;m working toward</legend>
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
          </fieldset>
          <div className="field">
            <label htmlFor="examDate">My next exam date</label>
            <input
              id="examDate" name="examDate"
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
            />
            <p className="cite" style={{ marginTop: 4 }}>
              Optional — set it and your profile counts down and paces to the day.
            </p>
          </div>
          <p className="form-ok" role="status" style={saveMsg?.ok ? undefined : { margin: 0 }}>{saveMsg?.ok ? saveMsg.text : ""}</p>
          <p className="form-error" role="alert" style={saveMsg && !saveMsg.ok ? undefined : { margin: 0 }}>{saveMsg && !saveMsg.ok ? saveMsg.text : ""}</p>
          <div style={{ marginTop: 16 }}>
            <button type="submit" className="gbtn" disabled={saving} aria-busy={saving}>
              {saving ? "Saving…" : "Save changes"}
            </button><span role="status" className="sr-only">{saving ? "Saving…" : ""}</span>
          </div>
        </form>
      </section>

      <section id="my-dates">
        <h2>🗓️ Dates &amp; my data</h2>
      <div className="cards" style={{ marginTop: 24 }}>
        <DataExport />
      </div>
      </section>

      {!plus && (
        <div className="card" style={{ borderTop: "8px solid var(--amber)", marginTop: 24 }}>
          <span className="status">Upgrade</span>
          <h3>You&apos;re {accessClass === "paid" ? "a packet owner" : accessClass === "granted" ? "a granted member" : accessClass === "owner" ? "the owner" : "a Free Member"} — go PLUS</h3>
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
            <b>Licensed to you alone.</b>{" "}
            <Link href="/legal#terms">The full terms →</Link>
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

      {/* The #ask-the-desk embed (the AskTheDesk mount) stood here
          until Nov 2, 2026. It is off this page under Eric's My
          Career direction: while the tutor is dark it rendered
          nothing, and at the stand-up flip it would have rendered
          the full tutor surface on this page — a second, card-form
          Talk to Dispatch against "just the one we talked about."
          The compact Dispatch door (the layout's circular button,
          opening the Dispatch chat box) is this page's one Dispatch
          presence. The AskTheDesk COMPONENT is not deleted — its
          code and live branch remain in the tree (it is the chat
          box's own hosted surface); only this page's mount is
          removed. */}

      {/* The SocialFollow section that stood here is STOOD DOWN
          (Oct 29, 2026) — a settlement-scope act: under Eric's
          settlement via the seat (Oct 29, 2026, 00:48 EDT: "The
          social media is on footer only main page"), the Desk's
          social row lives in the footer on the main page only, and
          renders on no other page. The component stays in the tree
          (components/SocialFollow.tsx), mounted only by
          FooterChrome on "/". */}

      {/* ANNEX #12 limb (6)+(7): the teen's own privacy path —
          renders only for a teen-kind session (the panel also
          self-guards on its self-view read). */}
      <TeenPrivacyPanel enabled={auth.accountKind === "teen"} />

      <DeleteAccount />      </section>

    </section>
  );
}
