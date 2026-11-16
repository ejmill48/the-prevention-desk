"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { CERTS } from "@/lib/certs";
import { productBySlug } from "@/lib/products";
import {
  PACE_STANDARD_LINE,
  PLAN_HOW_LINE,
  buildCountdownPlan,
  weakestDomainForCert,
} from "@/lib/countdownPlan";
import { RESET_PRICE_LINE } from "@/lib/second-attempt";
import type { AttemptRecord, CertSlug } from "@/lib/types";

/**
 * THE RETAKER PATHWAY — the member flow (CURE-04, Oct 29, 2026;
 * spec of record: files/Review Panel - Retaker Pathway - Design -
 * 2026-10-28.md, adopted whole at the seat Oct 29, 2026 with the
 * entry ruled as the design's DECLARATION-FREE variant).
 *
 * The variant is the mechanism, not a label: this flow contains no
 * result entry of any kind — no outcome field, no score field, no
 * report form. A member arrives by picking a desk and a date; the
 * debrief is generated from their own MEASURED practice record on
 * the Desk (the same mode-fenced aggregate the readiness surfaces
 * read — inspection walks are field practice, never measurements),
 * and the plan is the profile countdown machinery re-aimed at the
 * date they pick. What the member saves is a DATE (their profile's
 * exam date, with this desk as the one the countdown paces to) —
 * never a result.
 *
 * PUBLICATION HOLD (gate G-04): the pathway's AUTHORED GUIDANCE —
 * the written interpretation that would read the debrief with the
 * member — publishes only on Eric's accuracy pass. Until then the
 * guidance seat in the composition renders as a held card that
 * names the hold. Everything around the seat is machinery and the
 * member's own numbers, and works today. No retake facts (waiting
 * periods, attempt limits, fees) are stated anywhere in this flow:
 * the design states them only as verified, and this pathway prints
 * none.
 *
 * THE RESET PRESENTS, IT DOES NOT SELL HERE: the Retake Reset is
 * the pathway's paid step and prints with its ruled price line
 * (the same constant its public faces carry). No purchase control
 * renders in this flow — the staffed engagement opens on the
 * Second Attempt door, against the result it works on, exactly as
 * that door's build of record holds it.
 */

function localToday(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function RetakePathwayFlow({
  cert,
  attempts,
  canSystem,
}: {
  cert: CertSlug;
  attempts: AttemptRecord[];
  canSystem: boolean;
}) {
  const info = CERTS[cert];
  const auth = useAuth();
  const profile = auth.profile;
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    // "Today" for the plan, captured after mount (render stays
    // pure) — the profile page's own deferred-capture shape, which
    // the lint posture accepts where a bare in-effect set does not.
    let live = true;
    void Promise.resolve().then(() => {
      if (live) setToday(localToday());
    });
    return () => {
      live = false;
    };
  }, []);

  /* The debrief's measured profile — the member's own graded runs
   * for this desk, aggregated per blueprint domain, weakest first.
   * The mode fence is the readiness pool's own: inspection walks
   * never enter a measured profile. */
  const measured = useMemo(
    () => attempts.filter((a) => a.mode !== "inspection"),
    [attempts],
  );
  const measuredProfile = useMemo(() => {
    const byDomain = new Map<string, { total: number; correct: number }>();
    for (const a of measured) {
      for (const d of a.domainScores) {
        const cur = byDomain.get(d.domain) ?? { total: 0, correct: 0 };
        cur.total += d.total;
        cur.correct += d.correct;
        byDomain.set(d.domain, cur);
      }
    }
    return [...byDomain.entries()]
      .filter(([, v]) => v.total > 0)
      .map(([domain, v]) => ({
        domain,
        pct: Math.round((v.correct / v.total) * 100),
        total: v.total,
      }))
      .sort((a, b) => a.pct - b.pct);
  }, [measured]);

  const weakest = useMemo(
    () => weakestDomainForCert(attempts, cert),
    [attempts, cert],
  );

  const resetProduct = productBySlug("retake-reset");
  const packetName = productBySlug(`${cert}-system`)?.name ?? `${info.short} Exam System`;

  return (
    <div>
      {/* ------------------------- the debrief ------------------------- */}
      <div className="card">
        <h2>Step 1 — Your debrief, from your own measured work</h2>
        {measured.length > 0 ? (
          <>
            <p>
              This reading is built from your graded runs on the Desk for {info.name} —{" "}
              {measured.length} measured {measured.length === 1 ? "run" : "runs"} — and
              from nothing else. Your standing by blueprint domain, weakest first:
            </p>
            <ul>
              {measuredProfile.map((d) => (
                <li key={d.domain}>
                  {d.domain} — {d.pct}% across {d.total} measured questions
                </li>
              ))}
            </ul>
            {weakest ? (
              <p>
                The plan below starts its rotation at <strong>{weakest}</strong> — your
                weakest measured domain — and cycles the blueprint from there.
              </p>
            ) : null}
          </>
        ) : (
          <>
            <p>
              There is no measured work on file for this desk yet, so there is no debrief
              to read — the debrief is built from your graded runs here, and it cannot be
              built from anything else. Run a measured session and this section reads
              your standing by domain, weakest first; until then, the plan below rotates
              the blueprint in order, which is the honest starting point when nothing has
              been measured.
            </p>
            <p>
              <Link href={`/practice/${cert}`}>Start with the free sample for {info.short}</Link>{" "}
              · <Link href={`/cert/${cert}`}>Open the {info.short} desk</Link>
            </p>
          </>
        )}
      </div>

      {/* ------------- the held guidance seat (G-04) ------------- */}
      <div className="card">
        <span className="status">Held — accuracy pass</span>
        <h2>The written guidance stands here</h2>
        <p>
          The debrief above is your numbers. The written guidance that reads them with
          you — what the pattern means for your study, in the Desk&rsquo;s words — is
          authored material, and authored guidance on the Desk publishes only after the
          owner&rsquo;s accuracy pass. That pass has not happened for the pathway yet,
          so this seat stands open and named rather than filled: your numbers stand
          now, the plan below works now, and the guidance joins them when it clears the
          same pass every authored line on the Desk clears.
        </p>
      </div>

      {/* --------------------------- the plan --------------------------- */}
      {today ? (
        <PlanSection
          cert={cert}
          today={today}
          weakestDomain={weakest}
          savedExamDate={profile?.examDate ?? null}
          savedTargetName={
            profile?.targetCerts?.[0] ? CERTS[profile.targetCerts[0]].short : null
          }
          targets={profile?.targetCerts ?? []}
          profileReady={profile !== null && profile !== undefined}
          onSave={async (examDate, targetCerts) => {
            const res = await auth.updateProfile({ examDate, targetCerts });
            return res.error ?? null;
          }}
        />
      ) : null}

      {/* --------------------------- the drills --------------------------- */}
      <div className="card">
        <h2>The work itself — drills</h2>
        {canSystem ? (
          <p>
            Your drills draw from the packet you own, worked through your own misses:{" "}
            <Link href="/flashcards">your Miss Deck</Link> holds every question
            you&rsquo;ve missed on the Desk, scheduled from your own answer history, and
            the <Link href={`/cert/${cert}`}>{packetName}</Link> is where the plan&rsquo;s
            domain work runs. The plan&rsquo;s starting domain is where the drilling
            starts.
          </p>
        ) : (
          <p>
            Drills run on owned material, so this plan names the packet they would draw
            from — <Link href={`/cert/${cert}`}>{packetName}</Link> — rather than
            pretending to run them. The debrief, the dated plan, and the readiness
            reading are yours either way; the drill set joins them when the packet is
            yours.
          </p>
        )}
      </div>

      {/* --------------------- readiness, re-earned --------------------- */}
      <div className="card">
        <h2>Readiness, re-earned</h2>
        <p>
          No new gate is invented here: readiness reads off the same measured runs it
          always did — the standard the plan above paces to. Watch it the way your
          profile already shows it, in{" "}
          <Link href="/profile#my-study">your diagnostics on your profile</Link>, and on
          the <Link href={`/cert/${cert}`}>{info.short} desk</Link>. The exit from this
          pathway is not a date but that reading, back at the level the Desk would have
          wanted before the first sitting — shown against your own earlier work,
          privately, as progress.
        </p>
      </div>

      {/* ---------------------- the Retake Reset step ---------------------- */}
      <div className="card">
        <h2>The pathway&rsquo;s staffed step — the Retake Reset</h2>
        <p>
          Everything above is free, and yours. The Reset is the same road with the Desk
          working it beside you.
        </p>
        <p>{RESET_PRICE_LINE}</p>
        {resetProduct ? (
          <ul>
            {resetProduct.includes.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : null}
        <p>
          Nothing is charged from this page. When you want the staffed version, it opens
          on your desk&rsquo;s{" "}
          <Link href={`/second-attempt/${cert}`}>Second Attempt door</Link>, where the
          engagement begins from the result it works on.
        </p>
      </div>

      {/* --------------------------- the loop --------------------------- */}
      <div className="card">
        <h2>Exam day, again</h2>
        <p>
          The same pre-exam touches as any member — nothing special, nothing somber.
          And afterward, this door is in the same place on your profile, ready to
          re-aim the plan again. Returning here asks nothing of you: no account of the
          day, just a desk and a date when you&rsquo;re ready.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The plan — the profile countdown machinery fed a NEW date, with    */
/* the re-aim saved to the member's profile (the date is the state;   */
/* no result is ever written).                                        */
/* ------------------------------------------------------------------ */

function PlanSection({
  cert,
  today,
  weakestDomain,
  savedExamDate,
  savedTargetName,
  targets,
  profileReady,
  onSave,
}: {
  cert: CertSlug;
  today: string;
  weakestDomain: string | null;
  savedExamDate: string | null;
  savedTargetName: string | null;
  targets: CertSlug[];
  profileReady: boolean;
  onSave: (examDate: string, targetCerts: CertSlug[]) => Promise<string | null>;
}) {
  const info = CERTS[cert];
  const [picked, setPicked] = useState("");
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const plan =
    picked !== ""
      ? buildCountdownPlan({ cert, examDate: picked, today, weakestDomain })
      : null;

  async function save() {
    if (!plan || plan.daysOut < 0) return;
    setSaving(true);
    setSaveMsg(null);
    const reaimed: CertSlug[] = [cert, ...targets.filter((t) => t !== cert)];
    const error = await onSave(picked, reaimed);
    setSaving(false);
    setSaveMsg(
      error
        ? { ok: false, text: error }
        : {
            ok: true,
            text: `Saved — your profile now counts down to ${plan.examLabel} for ${info.short}, and its plan paces to this desk.`,
          },
    );
  }

  return (
    <div className="card">
      <h2>Step 2 — A second-attempt plan, dated</h2>
      <p>
        Pick the date you&rsquo;re aiming at. The plan is the countdown machinery your
        profile already carries, re-aimed: the weak domains in rotation first, measured
        runs reserved for the final stretch.
      </p>
      {savedExamDate ? (
        <p className="cite">
          Your profile currently counts down to {savedExamDate}
          {savedTargetName ? ` for ${savedTargetName}` : ""}. Saving a date below
          re-aims that countdown to this desk and date.
        </p>
      ) : null}
      <label>
        Exam date{" "}
        <input
          type="date"
          value={picked}
          min={today}
          onChange={(e) => {
            setPicked(e.target.value);
            setSaveMsg(null);
          }}
        />
      </label>
      {plan && plan.daysOut < 0 ? (
        <p role="alert">That date has passed — set the next one and the plan re-dates itself.</p>
      ) : null}
      {plan && plan.daysOut >= 0 ? (
        <div>
          <h3>
            {info.short} · {plan.daysOut} {plan.daysOut === 1 ? "day" : "days"} out · exam{" "}
            {plan.examLabel}
          </h3>
          <p className="cite">{PACE_STANDARD_LINE}</p>
          <p>{PLAN_HOW_LINE}</p>
          <p>
            {weakestDomain
              ? `The rotation starts at ${weakestDomain} — your weakest measured domain — and cycles the blueprint from there.`
              : "The rotation takes the blueprint domains in order."}{" "}
            The last three study days before exam eve are measured runs.
          </p>
          <ul>
            {plan.days.slice(0, 14).map((d) => (
              <li key={d.date}>
                <strong>{d.label}</strong> — {d.text}
              </li>
            ))}
          </ul>
          {plan.days.length > 14 ? (
            <p>
              …continuing in the same rotation to {plan.examLabel} — every study day
              dated, exam eve kept light.
            </p>
          ) : null}
          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              className="gbtn"
              disabled={saving || !profileReady}
              onClick={() => void save()}
            >
              {saving ? "Saving…" : "Make this my plan — save the date to my profile"}
            </button>
            {!profileReady ? (
              <p className="cite" style={{ marginTop: 6 }}>
                Stand by — your profile is still loading; the save arms when it lands.
              </p>
            ) : null}
          </div>
          {saveMsg ? (
            <p className={saveMsg.ok ? "form-ok" : "form-error"}>{saveMsg.text}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
