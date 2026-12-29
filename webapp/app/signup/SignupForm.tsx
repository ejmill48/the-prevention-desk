"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import PasswordRevealToggle from "@/components/PasswordRevealToggle";
import ResendConfirmation from "@/components/ResendConfirmation";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import { authHref, safeNext } from "@/lib/returnTo";
import { screenBand, validBirthMonthYear } from "@/lib/teen-account";
import {
  AGE_SCREEN_CONTINUE,
  AGE_SCREEN_HEADING,
  AGE_SCREEN_MONTH_LABEL,
  AGE_SCREEN_PROMPT,
  AGE_SCREEN_REASON,
  AGE_SCREEN_YEAR_LABEL,
  TEEN_OPEN_STATEMENT,
  UNDER13_ACADEMY_LABEL,
  UNDER13_BODY,
  UNDER13_HEADING,
} from "@/lib/teen-account-notice";
import type { CertSlug } from "@/lib/types";

// Teen account model (Nov 1, 2026; spec §3.0): the NEUTRAL age
// screen runs before any data collection — birth month + year,
// no day, no threshold signaled. It routes: under 13 to the
// refusal face (nothing retained), 13–17 to the teen flow (the
// screened month/year becomes the account's age record), 18+ to
// the standard flow with the screened datum DISCARDED (never
// stored, never sent — the band decision is all the form keeps).
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;
type AgeBand = "unknown" | "adult" | "teen" | "under13";

// Wave 1A (G11): in-development desk interests — demand capture for the
// HazMat desks, distinct from cert targets (see SignupForm).
const HAZMAT_INTERESTS = [
  { slug: "hazmat-awareness", label: "HazMat Awareness" },
  { slug: "hazmat-operations", label: "HazMat Operations" },
] as const;

// CFI (NFPA 1030) Bridge (Eric's Bridge posture, Oct 24, 2026): the
// Desk List signup that measures the re-base audience — "tell me when
// 1030 prep opens." Arrives via /signup?interest=cfi-1030 from the
// Bridge and the CFI desk's pipeline note; offered on the form too.
const CFI1030_INTEREST = {
  slug: "cfi-1030",
  label: "CFI (NFPA 1030) prep — tell me when it opens",
} as const;
const DESK_INTERESTS = [...HAZMAT_INTERESTS, CFI1030_INTEREST];

export default function SignupForm() {
  const { signUp, mode } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const fromInterest = (() => {
    const p = params.get("interest");
    return p && DESK_INTERESTS.some((h) => h.slug === p) ? p : null;
  })();
  // Sprint Challenge waitlist (L6A-F-08 cure): the Products Sprint
  // card's join door lands here with ?interest=sprint — the Sprint box
  // below starts checked, and the sprint-waitlist token rides the
  // account's interest record when the account is created.
  const fromSprint = params.get("interest") === "sprint";
  const SPRINT_TOKEN = "sprint-waitlist";
  // Return intent (Tier Funnel A1): a buy surface's account gate lands
  // here with ?next=<buy page>; once the account exists the buyer resumes
  // there. safeNext keeps the target on-site.
  const next = safeNext(params.get("next"));
  // The age screen's state. birthMonth/birthYear hold the
  // screened values ONLY while the band is teen (the teen flow's
  // age record); on the adult route they are cleared the moment
  // the band resolves, so the datum is never in the submitted
  // form's state at all.
  const [band, setBand] = useState<AgeBand>("unknown");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  // Set on the dev path when the teen signup notification has
  // been recorded: the account is OPEN (it was live from
  // creation) and the parent has been told — or the telling
  // failed and was recorded, which the face states honestly.
  const [teenOpen, setTeenOpen] = useState<{ email: string; notified: boolean } | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [targets, setTargets] = useState<CertSlug[]>([]);
  // COMP2-1: exam-date-first — the date is asked at join, and the
  // first thing on the new member's profile is a day-by-day countdown
  // plan built around it. Optional: no date, no plan — the profile
  // still invites one.
  const [examDate, setExamDate] = useState("");
  // The interest arrives via /signup?interest=hazmat-awareness|
  // hazmat-operations from the HazMat pages' join links and pre-checks
  // the matching box below; the boxes are offered on the form itself too.
  const [interests, setInterests] = useState<string[]>(() =>
    fromInterest ? [fromInterest] : fromSprint ? [SPRINT_TOKEN] : [],
  );

  function toggleInterest(slug: string) {
    setInterests((t) => (t.includes(slug) ? t.filter((s) => s !== slug) : [...t, slug]));
  }

  const [error, setError] = useState<string | null>(null);
  // CURE-11: J1 gate-3 error presentation — focus management so the error
  // is presented to the user who caused it (scroll + focus + alert role),
  // replacing the previous soft helper line with no scroll/focus/highlight.
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ block: "center" });
      errorRef.current.focus();
    }
  }, [error]);
  const [busy, setBusy] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  // TS-L3-01: set when the submitted email already has an account —
  // the page shows that truth (with login/reset actions) instead of
  // the confirmation state, which would promise an email never sent.
  const [alreadyEmail, setAlreadyEmail] = useState<string | null>(null);
  // CX3a A3: a full-face replacement announces once — focus to the
  // new heading plus title update, never both focus and status.
  const faceHeadingRef = useRef<HTMLHeadingElement>(null);
  const faceTitle = teenOpen
    ? "Your account is open — The Prevention Desk"
    : confirmEmail
      ? band === "teen"
        ? "One step finishes your account — The Prevention Desk"
        : "Check your email to finish — The Prevention Desk"
      : alreadyEmail
        ? "You already have an account — The Prevention Desk"
        : band === "under13"
          ? `${UNDER13_HEADING} — The Prevention Desk`
          : null;
  useEffect(() => {
    if (faceTitle) {
      document.title = faceTitle;
      faceHeadingRef.current?.focus();
    }
  }, [faceTitle]);

  function toggleTarget(slug: CertSlug) {
    setTargets((t) => (t.includes(slug) ? t.filter((s) => s !== slug) : [...t, slug]));
  }

  function onAgeContinue(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const m = Number.parseInt(birthMonth, 10);
    const y = Number.parseInt(birthYear, 10);
    const now = new Date();
    if (!validBirthMonthYear(m, y, now)) {
      setError("That month and year don't work together — check them and try again.");
      return;
    }
    const routed = screenBand(m, y, now);
    if (routed === "adult") {
      // The datum is discarded on the adult route (§3.0): the
      // form keeps only the band it resolved.
      setBirthMonth("");
      setBirthYear("");
    }
    setBand(routed);
  }

  async function startTeenNotification(): Promise<"notified" | "notice-failed" | "already-active" | "failed"> {
    try {
      const res = await fetch("/api/teen-account", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "start-notification",
          parentEmail: parentEmail.trim().toLowerCase(),
          birthMonth: Number.parseInt(birthMonth, 10),
          birthYear: Number.parseInt(birthYear, 10),
        }),
      });
      const data = (await res.json()) as { state?: string };
      if (res.ok && data.state === "notified") return "notified";
      if (res.ok && data.state === "notice-failed") return "notice-failed";
      if (res.ok && data.state === "already-active") return "already-active";
      return "failed";
    } catch {
      return "failed";
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Pick a password of at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    if (targets.length === 0 && interests.length === 0) {
      setError("Pick the exam you're working toward — or an in-development desk to hear about at launch. You can change it any time on your profile.");
      return;
    }
    if (band === "teen" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parentEmail.trim())) {
      setError("Add your parent's or guardian's email — we email them to tell them this account is open, and that email carries the link to the account's record.");
      return;
    }
    setBusy(true);
    const res = await signUp(email, password, displayName, targets, interests.length ? interests.join(",") : null, examDate || null);
    if (res.error) {
      setBusy(false);
      setError(res.error);
    } else if (res.alreadyRegistered) {
      setBusy(false);
      setAlreadyEmail(email.trim().toLowerCase());
    } else if (res.needsConfirmation) {
      setBusy(false);
      // B4: account created, nobody signed in yet. Say exactly what
      // happens next instead of landing on a profile that evaporates.
      // For a teen, the signup notification binds when the
      // account's setup completes with its first session (the
      // route binds the notification to the signed-in account);
      // the confirm face below states that sequence plainly.
      setConfirmEmail(email.trim().toLowerCase());
    } else if (band === "teen") {
      // Signed in immediately (dev mode): record the notification
      // now — the account is LIVE already, and the open face
      // replaces the profile landing so the telling is stated.
      const started = await startTeenNotification();
      setBusy(false);
      if (started === "notified" || started === "notice-failed") {
        setTeenOpen({ email: email.trim().toLowerCase(), notified: started === "notified" });
      } else if (started === "already-active") {
        router.push(next ?? "/profile");
      } else {
        setError(
          "Your account was created and is open, but we couldn't record the note to your parent just now. Write us at HereToHelp@thepreventiondesk.com and we'll send it by hand.",
        );
      }
    } else {
      setBusy(false);
      router.push(next ?? "/profile");
    }
  }

  if (teenOpen) {
    return (
      <section>
        <div className="form-card">
          <h1 ref={faceHeadingRef} tabIndex={-1}>Your account is open</h1>
          <p className="lede" style={{ fontSize: "1rem" }}>
            {TEEN_OPEN_STATEMENT}
          </p>
          {teenOpen.notified ? (
            <p style={{ marginTop: 12 }}>
              We emailed the parent or guardian address you gave to tell them{" "}
              <b>{teenOpen.email}</b> is open. That email carries their manage link — they can
              review the account&apos;s record, download it in full, or close the account at
              any time. Nothing waits on them: sign in and start studying.
            </p>
          ) : (
            <p style={{ marginTop: 12 }}>
              Your account <b>{teenOpen.email}</b> is open and you can sign in now. The email
              to your parent or guardian didn&apos;t go out just now — we&apos;ve recorded
              that, and it doesn&apos;t hold your account back. Please tell them the account
              is open, and if the email doesn&apos;t reach them, write us at
              HereToHelp@thepreventiondesk.com.
            </p>
          )}
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href={authHref("/login", next)}>
              Go to log in
            </Link>
          </p>
        </div>
      </section>
    );
  }

  if (confirmEmail && band === "teen") {
    return (
      <section>
        <div className="form-card">
          <h1 ref={faceHeadingRef} tabIndex={-1}>One step finishes your account</h1>
          <p className="lede" style={{ fontSize: "1rem" }}>
            Your teen account is created. <b>Confirm your email:</b> we sent a confirmation
            link to <b>{confirmEmail}</b>; click it, then log in — your account is open from
            that moment, and signing in completes the account&apos;s setup, which includes
            telling your parent or guardian that it is open.
          </p>
          <p style={{ marginTop: 12 }}>{TEEN_OPEN_STATEMENT}</p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href={authHref("/login", next)}>
              Go to log in
            </Link>
          </p>
          <p className="cite" style={{ marginTop: 16 }}>
            No email in a few minutes? Check spam — or resend it:
          </p>
          <ResendConfirmation email={confirmEmail} />
          <p className="cite" style={{ marginTop: 16 }}>
            If anything about the setup doesn&apos;t complete when you log in, write us at
            HereToHelp@thepreventiondesk.com and we&apos;ll finish it by hand.
          </p>
        </div>
      </section>
    );
  }

  if (confirmEmail) {
    return (
      <section>
        <div className="form-card">
          <h1 ref={faceHeadingRef} tabIndex={-1}>Check your email to finish</h1>
          <p className="lede" style={{ fontSize: "1rem" }}>
            Your account is created — one step left. We sent a confirmation link to{" "}
            <b>{confirmEmail}</b>. Click it and it brings you straight back here, to this
            site, with your email confirmed — then log in: your name and your exam are
            already on your profile, saved from this form.
          </p>
          <p style={{ marginTop: 12 }}>
            🎓 After you log in, Talk to Dispatch — the Desk&apos;s tutor — appears on your profile.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href={authHref("/login", next)}>
              Go to log in
            </Link>
            {next && (
              <>
                {" "}
                — after logging in you&apos;ll come right back to what you were buying.
              </>
            )}
          </p>
          {interests.includes(SPRINT_TOKEN) && (
            <p style={{ marginTop: 14 }}>
              <b>You&apos;re on the Sprint Challenge waitlist.</b> Your Sprint Challenge interest was
              recorded with this signup — confirm your email and it stays on your account.
              Cohort dates are announced to the waitlist and the Desk List first.
            </p>
          )}
          <p className="cite" style={{ marginTop: 16 }}>
            No email in a few minutes? Check spam — or resend it:
          </p>
          <ResendConfirmation email={confirmEmail} />
          <p className="cite" style={{ marginTop: 16 }}>
            Still nothing? Write us at HereToHelp@thepreventiondesk.com and we&apos;ll sort it
            out.
          </p>
        </div>
      </section>
    );
  }

  if (alreadyEmail) {
    return (
      <section>
        <div className="form-card">
          <h1 ref={faceHeadingRef} tabIndex={-1}>You already have an account</h1>
          <p className="lede" style={{ fontSize: "1rem" }}>
            <b>{alreadyEmail}</b> already has an account — so no new account was created, and no
            confirmation email was sent. Log in with your password
            {next ? ", and you'll come right back to what you were buying" : ""} — or reset your
            password if you&apos;ve forgotten it.
          </p>
          <p style={{ marginTop: 12 }}>
            🎓 After you log in, Talk to Dispatch — the Desk&apos;s tutor — appears on your profile.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href={authHref("/login", next)}>
              Go to log in
            </Link>
          </p>
          {interests.includes(SPRINT_TOKEN) && (
            <p className="cite" style={{ marginTop: 16 }}>
              Joining the Sprint Challenge waitlist from here? Your Sprint Challenge interest wasn&apos;t recorded
              — no new account was created. Log in, then tap “Join the Sprint Challenge waitlist” on the
              Sprint Challenge card in <Link href="/store/department#sprint-waitlist">the Digital Store</Link> and it records to your
              account.
            </p>
          )}
          <p className="cite" style={{ marginTop: 16 }}>
            Forgot your password? <Link href="/forgot-password">Reset it here</Link>.
          </p>
          <p className="cite" style={{ marginTop: 16 }}>
            Signed up before but never clicked the confirmation link? Resend it:
          </p>
          <ResendConfirmation email={alreadyEmail} />
        </div>
      </section>
    );
  }

  if (band === "unknown") {
    return (
      <section>
        <form aria-label="Before we start" className="form-card" onSubmit={onAgeContinue}>
          <h1>{AGE_SCREEN_HEADING}</h1>
          <p className="lede" style={{ fontSize: "1rem" }}>
            {AGE_SCREEN_PROMPT}
          </p>
          <p>{AGE_SCREEN_REASON}</p>
          <div className="field">
            <label htmlFor="birthMonth">{AGE_SCREEN_MONTH_LABEL}</label>
            <select
              id="birthMonth"
              name="birthMonth"
              required
              value={birthMonth}
              onChange={(e) => setBirthMonth(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "signup-error" : undefined}
            >
              <option value="">Pick the month</option>
              {MONTH_NAMES.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="birthYear">{AGE_SCREEN_YEAR_LABEL}</label>
            <input
              id="birthYear"
              name="birthYear"
              type="number" enterKeyHint="go"
              required
              inputMode="numeric"
              value={birthYear}
              onChange={(e) => setBirthYear(e.target.value)}
              placeholder="e.g. 2009"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "signup-error" : undefined}
            />
          </div>
          <p id="signup-error" ref={errorRef} tabIndex={-1} role="alert" aria-live="assertive" className={error ? "form-error" : undefined} style={error ? undefined : { margin: 0 }}>{error ?? ""}</p>
          <div style={{ marginTop: 20 }}>
            <button type="submit" className="btn">
              {AGE_SCREEN_CONTINUE}
            </button>
          </div>
        </form>
      </section>
    );
  }

  if (band === "under13") {
    return (
      <section>
        <div className="form-card">
          <h1 ref={faceHeadingRef} tabIndex={-1}>{UNDER13_HEADING}</h1>
          <p className="lede" style={{ fontSize: "1rem" }}>
            {UNDER13_BODY}
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/junior-fire-academy">
              {UNDER13_ACADEMY_LABEL}
            </Link>
          </p>
        </div>
      </section>
    );
  }

  return (
    <section>
      <form aria-label="Create your free account" className="form-card" onSubmit={onSubmit}>
        <h1>Create your free account</h1>
        <p className="lede" style={{ fontSize: "1rem" }}>
          Welcome to The Prevention Desk — we&apos;re here to train, advance, and learn. An email and a password — that&apos;s the whole signup. A free account saves your
          progress, opens the member starter library, and keeps your daily-question streak. Paid
          content stays clearly labeled and locked until you own it.
        </p>
        {band === "teen" ? (
          <p>{TEEN_OPEN_STATEMENT}</p>
        ) : (
          <p>
            Accounts are for adults (18+). Kids Corner is free, needs no account, and collects
            no information from children.
          </p>
        )}
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input
            id="name"
            name="name"
            type="text" enterKeyHint="next"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            autoComplete="name"
            placeholder="e.g. Alex Carter"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "signup-error" : undefined}
          />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email" enterKeyHint="next"
            inputMode="email" autoCapitalize="none" spellCheck={false} autoCorrect="off"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "signup-error" : undefined}
          />
        </div>
        {band === "teen" && (
          <div className="field">
            <label htmlFor="parentEmail">Parent or guardian email</label>
            <input
              id="parentEmail"
              name="parentEmail"
              type="email" enterKeyHint="next"
              inputMode="email" autoCapitalize="none" spellCheck={false} autoCorrect="off"
              required
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
              autoComplete="email"
              placeholder="parent@example.com"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "signup-error" : undefined}
            />
            <p className="cite" style={{ margin: "8px 0 0" }}>
              The notification goes here — to them, not to you. It tells them the account is
              open and carries their manage link: they can review the account&apos;s record,
              download it in full, or close the account at any time. It isn&apos;t an
              approval — the account opens either way.
            </p>
          </div>
        )}
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"} enterKeyHint="next"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "signup-error" : undefined}
          />
        </div>
        <div className="field">
          <label htmlFor="confirm">Confirm password</label>
          <input
            id="confirm"
            name="confirm"
            type={showPassword ? "text" : "password"} enterKeyHint="next"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            placeholder="Same password again"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "signup-error" : undefined}
          />
        </div>
        <PasswordRevealToggle shown={showPassword} onToggle={() => setShowPassword((s) => !s)} controls="password confirm" />
        <fieldset className="field" aria-describedby="signup-exam-hint" aria-invalid={error ? true : undefined} aria-errormessage={error ? "signup-error" : undefined}>
          <legend>Which exam are you taking?</legend>
          <p className="cite" id="signup-exam-hint" style={{ margin: "5px 0 8px" }}>
            One question, on purpose — so your library, your emails, and your study plan match
            your exam. Pick every one you&apos;re working toward.
          </p>
          <div className="cert-checks">
            {CERT_ORDER.map((slug) => (
              <label key={slug} className="cert-check" htmlFor={`target-${slug}`}>
                <input
                  id={`target-${slug}`}
                  name="targets"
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
          <label htmlFor="examDate">When is your exam? (optional)</label>
          <input
            id="examDate"
            name="examDate"
            aria-describedby="signup-exam-date-hint"
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
          />
          <p className="cite" id="signup-exam-date-hint" style={{ margin: "8px 0 0" }}>
            Set the date and the first thing on your profile is a study plan counted down to
            it — the blueprint domains in rotation, measured runs in the final days, every day
            dated. No date yet? Leave it blank and set it on your profile later.
          </p>
        </div>
        <fieldset className="field" aria-describedby="signup-desk-hint">
          <legend>Waiting on a desk that&apos;s still building?</legend>
          {fromInterest && (
            <p className="cite" style={{ margin: "5px 0 8px" }}>
              You came from the{" "}
              {fromInterest === "hazmat-awareness" ? "HazMat Awareness" : "HazMat Operations"}{" "}
              desk — we&apos;ve noted your interest below; it counts as your pick.
            </p>
          )}
          <div className="cert-checks">
            {DESK_INTERESTS.map((h) => (
              <label key={h.slug} className="cert-check" htmlFor={`interest-${h.slug}`}>
                <input
                  id={`interest-${h.slug}`}
                  name="interests"
                  type="checkbox"
                  checked={interests.includes(h.slug)}
                  onChange={() => toggleInterest(h.slug)}
                />
                {h.label}
              </label>
            ))}
          </div>
          <p className="cite" id="signup-desk-hint" style={{ margin: "8px 0 0" }}>
            No products exist for these desks yet — checking one just puts you on the launch
            notice for that desk. Nothing to buy, nothing charged.
          </p>
        </fieldset>
        <fieldset className="field" aria-describedby="signup-sprint-hint">
          <legend>Sprint Challenge waitlist</legend>
          {fromSprint && (
            <p className="cite" style={{ margin: "5px 0 8px" }}>
              You came from the Sprint Challenge card — the box below is already checked.
              Creating your account records your Sprint Challenge interest; that record is the waitlist.
            </p>
          )}
          <div className="cert-checks">
            <label className="cert-check" htmlFor={`interest-${SPRINT_TOKEN}`}>
              <input
                id={`interest-${SPRINT_TOKEN}`}
                name="interests"
                type="checkbox"
                checked={interests.includes(SPRINT_TOKEN)}
                onChange={() => toggleInterest(SPRINT_TOKEN)}
              />
              FI-II Sprint Challenge — 8-week cohort, first cohort forms at 10 seats
            </label>
          </div>
          <p className="cite" id="signup-sprint-hint" style={{ margin: "8px 0 0" }}>
            The Sprint Challenge is not on sale yet and joining charges nothing — it records your
            interest on your account, and cohort dates are announced to the waitlist and the
            Desk List first.
          </p>
        </fieldset>
        {/* Sign-up membership option (Eric's ruling via the seat,
            Oct 29, 2026): "When they sign up for an account there
            will be an option to promote and be a paid member." The
            option promotes PLUS under the Join The Team framing and
            doors into the membership area (/membership), where PLUS
            is explained and the membership sign-up completes. An
            option, never a wall: no input, nothing required — the
            free account below completes exactly as before whether
            the member takes the detour or never looks at it. No
            prices print here (the signup surface prints none);
            prices live on /membership and /pricing. */}
        <div className="field" data-testid="signup-membership-option">
          <p className="field-label">Join The Team</p>
          <p className="cite" style={{ margin: "0 0 8px" }}>
            Your account is free, and it stays free. When you want more, PLUS — the
            Desk&apos;s paid membership — has its own area: what it carries, the terms, and
            the sign-up, all explained in one place. Look any time; your free account is
            complete either way.
          </p>
          <Link
            href="/membership"
            style={{ color: "var(--ember)", fontWeight: 700, textDecoration: "none" }}
          >
            Enter the Membership Area →
          </Link>
        </div>
        <p id="signup-error" ref={errorRef} tabIndex={-1} role="alert" aria-live="assertive" className={error ? "form-error" : undefined} style={error ? undefined : { margin: 0 }}>{error ?? ""}</p>
        <div style={{ marginTop: 20 }}>
          <button type="submit" className="btn" disabled={busy} aria-busy={busy}>
            {busy ? "Creating…" : "Create my free account"}
          </button><span role="status" className="sr-only">{busy ? "Creating…" : ""}</span>
        </div>
        <noscript>
          <p className="cite" style={{ marginTop: 16 }}>
            This form needs JavaScript turned on to create your account — signup runs in your
            browser so your password never travels as a plain page post.
          </p>
        </noscript>
        <p className="cite" style={{ marginTop: 16 }}>
          Already have an account? <Link href={authHref("/login", next)}>Log in</Link>.
          {mode === "supabase" &&
            " Your password is hashed by our auth provider — nobody, including us, can read it."}
          {mode === "dev" &&
            " Dev mode: this account is stored in this browser only, until accounts activate at launch."}
        </p>
      </form>
    </section>
  );
}
