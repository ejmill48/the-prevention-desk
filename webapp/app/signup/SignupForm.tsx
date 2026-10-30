"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ResendConfirmation from "@/components/ResendConfirmation";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import { authHref, safeNext } from "@/lib/returnTo";
import type { CertSlug } from "@/lib/types";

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
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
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

  function toggleTarget(slug: CertSlug) {
    setTargets((t) => (t.includes(slug) ? t.filter((s) => s !== slug) : [...t, slug]));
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
    setBusy(true);
    const res = await signUp(email, password, displayName, targets, interests.length ? interests.join(",") : null, examDate || null);
    setBusy(false);
    if (res.error) {
      setError(res.error);
    } else if (res.alreadyRegistered) {
      setAlreadyEmail(email.trim().toLowerCase());
    } else if (res.needsConfirmation) {
      // B4: account created, nobody signed in yet. Say exactly what
      // happens next instead of landing on a profile that evaporates.
      setConfirmEmail(email.trim().toLowerCase());
    } else {
      router.push(next ?? "/profile");
    }
  }

  if (confirmEmail) {
    return (
      <section>
        <div className="form-card">
          <h1>Check your email to finish</h1>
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
          <h1>You already have an account</h1>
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
              Sprint Challenge card on <Link href="/products">Products</Link> and it records to your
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

  return (
    <section>
      <form className="form-card" onSubmit={onSubmit}>
        <h1>Create your free account</h1>
        <p className="lede" style={{ fontSize: "1rem" }}>
          Welcome to The Prevention Desk — we&apos;re here to train, advance, and learn. An email and a password — that&apos;s the whole signup. A free account saves your
          progress, opens the member starter library, and keeps your daily-question streak. Paid
          content stays clearly labeled and locked until you own it.
        </p>
        <p>
          Accounts are for adults (18+). Kids Corner is free, needs no account, and collects
          no information from children.
        </p>
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input
            id="name"
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            autoComplete="name"
            placeholder="e.g. Alex Carter"
          />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="At least 8 characters"
          />
        </div>
        <div className="field">
          <label htmlFor="confirm">Confirm password</label>
          <input
            id="confirm"
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            placeholder="Same password again"
          />
        </div>
        <div className="field">
          <label>Which exam are you taking?</label>
          <p className="cite" style={{ margin: "0 0 8px" }}>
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
        </div>
        <div className="field">
          <label htmlFor="examDate">When is your exam? (optional)</label>
          <input
            id="examDate"
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
          />
          <p className="cite" style={{ margin: "8px 0 0" }}>
            Set the date and the first thing on your profile is a study plan counted down to
            it — the blueprint domains in rotation, measured runs in the final days, every day
            dated. No date yet? Leave it blank and set it on your profile later.
          </p>
        </div>
        <div className="field">
          <label>Waiting on a desk that&apos;s still building?</label>
          {fromInterest && (
            <p className="cite" style={{ margin: "0 0 8px" }}>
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
          <p className="cite" style={{ margin: "8px 0 0" }}>
            No products exist for these desks yet — checking one just puts you on the launch
            notice for that desk. Nothing to buy, nothing charged.
          </p>
        </div>
        <div className="field">
          <label>Sprint Challenge waitlist</label>
          {fromSprint && (
            <p className="cite" style={{ margin: "0 0 8px" }}>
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
          <p className="cite" style={{ margin: "8px 0 0" }}>
            The Sprint Challenge is not on sale yet and joining charges nothing — it records your
            interest on your account, and cohort dates are announced to the waitlist and the
            Desk List first.
          </p>
        </div>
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
          <label>Join The Team</label>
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
        {error && (<p ref={errorRef} tabIndex={-1} role="alert" aria-live="assertive" className="form-error">{error}</p>)}
        <div style={{ marginTop: 20 }}>
          <button type="submit" className="btn" disabled={busy}>
            {busy ? "Creating…" : "Create my free account"}
          </button>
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
