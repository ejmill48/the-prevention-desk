"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { CERTS } from "@/lib/certs";
import { productBySlug } from "@/lib/products";
import {
  PACE_STANDARD_LINE,
  PLAN_HOW_LINE,
  buildCountdownPlan,
} from "@/lib/countdownPlan";
import {
  CERT_FAMILY,
  CFI_PROGRAM_DOMAINS,
  ICC_PASSING_SCALED,
  NREMT_FEE_PER_ATTEMPT,
  NREMT_PASSING_POINT,
  NREMT_SCORE_CEILING,
  NREMT_SCORE_FLOOR,
  RESPONSE_GUARANTEE_LINE,
  V5_SEAM_SENTENCE,
  diagnose,
  emtReadout,
  iccReadout,
  nfpaReadout,
  suggestDeskDomain,
  v5SeamApplies,
} from "@/lib/second-attempt";
import type { EnteredResult, ResetOffer } from "@/lib/second-attempt";
import type { AttemptRecord, CertSlug } from "@/lib/types";

/**
 * SECOND ATTEMPT — the member half of the rescue door (U10, Oct 27,
 * 2026): result entry → readout → diagnosis → dated plan → drills →
 * the Retake Reset's terms, in one flow, in the member's own record.
 *
 * Discipline carried in the mechanism, not in intentions:
 *   · STATION MODE / SEAL-AND-WIPE: this component holds form state
 *     in React state ONLY. It writes nothing to any device-side
 *     storage — no web storage, no cookies, no device store — so an
 *     entered result exists in exactly two places while it is being
 *     typed (this component's memory) and kept (the member's
 *     server-side record). Sign-out, seal, or a closed tab leaves no
 *     residue on the device to wipe. (Grep-provable: no storage API
 *     is named anywhere in this file.)
 *   · NO UPLOAD, NO FREE-TEXT SCORES: the form is structured fields
 *     keyed to the regulator's report form, validated server-side on
 *     every write by lib/second-attempt.ts's validator.
 *   · THE PRICE IS A PROP: the Reset's offer was computed on the
 *     server from the account's verified entitlements and arrives
 *     finished. There is no field, parameter, or toggle here through
 *     which a different price could be asked for.
 *   · THE RESPONSE IS GUARANTEED, THE OUTCOME IS NOT: the copy rail
 *     stands at the foot of the flow, and no sentence in this file
 *     predicts a score or an outcome.
 */

interface AreaRow {
  area: string;
  pct: string;
  deskDomain: string;
  domainTouched: boolean;
}

function localToday(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Fires at local midnight so a page left open across the day
 *  boundary re-reads today. */
function subscribeClock(onChange: () => void): () => void {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const t = setTimeout(onChange, midnight.getTime() - now.getTime());
  return () => clearTimeout(t);
}

function latestOf(results: EnteredResult[]): EnteredResult | null {
  if (results.length === 0) return null;
  return [...results].sort((a, b) =>
    a.examDate !== b.examDate
      ? a.examDate < b.examDate
        ? 1
        : -1
      : a.enteredAt < b.enteredAt
        ? 1
        : -1,
  )[0];
}

export default function SecondAttemptFlow({
  cert,
  initialResults,
  attempts,
  offer,
  isPlusMember,
  canSystem,
}: {
  cert: CertSlug;
  initialResults: EnteredResult[];
  attempts: AttemptRecord[];
  offer: ResetOffer;
  isPlusMember: boolean;
  canSystem: boolean;
}) {
  const family = CERT_FAMILY[cert];
  const info = CERTS[cert];
  const [results, setResults] = useState<EnteredResult[]>(initialResults);
  // The clock is an external store (estate hydration-read conform,
  // Inc233): server snapshot null so the prerender carries no date,
  // the client reads its own local today after hydration.
  const today = useSyncExternalStore(subscribeClock, localToday, () => null);

  const certResults = useMemo(
    () => results.filter((r) => r.cert === cert),
    [results, cert],
  );
  const latest = useMemo(() => latestOf(certResults), [certResults]);

  /* ---------------- entry form state ---------------- */
  const [outcome, setOutcome] = useState<"fail" | "pass">("fail");
  const [examDate, setExamDate] = useState("");
  const [scaledScore, setScaledScore] = useState("");
  const [attemptNumber, setAttemptNumber] = useState("");
  const [edition, setEdition] = useState("2024");
  const [authorizationDate, setAuthorizationDate] = useState("");
  const [areaRows, setAreaRows] = useState<AreaRow[]>([
    { area: "", pct: "", deskDomain: info.domains[0], domainTouched: false },
  ]);
  const [relativeMarks, setRelativeMarks] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit() {
    setFormError(null);
    const payload: Record<string, unknown> = { cert, outcome, examDate };
    if (family === "nremt") {
      payload.attemptNumber = Number(attemptNumber);
      payload.scaledScore = scaledScore === "" ? null : Number(scaledScore);
    } else if (family === "icc") {
      payload.edition = edition;
      payload.scaledScore = outcome === "fail" ? Number(scaledScore) : null;
      payload.areas = areaRows
        .filter((r) => r.area.trim() !== "")
        .map((r) => ({ area: r.area.trim(), pctCorrect: Number(r.pct), deskDomain: r.deskDomain }));
    } else if (family === "nfpa") {
      payload.attemptNumber = Number(attemptNumber);
      payload.authorizationDate = authorizationDate;
      payload.relative = Object.entries(relativeMarks)
        .filter(([, standing]) => standing !== "")
        .map(([domain, standing]) => ({ domain, standing }));
    } else {
      payload.attemptNumber = attemptNumber === "" ? null : Number(attemptNumber);
    }
    setSaving(true);
    try {
      const res = await fetch("/api/second-attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { result?: EnteredResult; error?: string };
      if (!res.ok || !data.result) {
        setFormError(data.error ?? "That entry couldn't be saved. Nothing was recorded.");
        return;
      }
      setResults((prev) => [...prev, data.result as EnteredResult]);
      setExamDate("");
      setScaledScore("");
      setAttemptNumber("");
      setAuthorizationDate("");
      setAreaRows([{ area: "", pct: "", deskDomain: info.domains[0], domainTouched: false }]);
      setRelativeMarks({});
    } catch {
      setFormError("That entry couldn't be saved. Nothing was recorded — check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  /* ---------------- derived readouts ---------------- */
  const emt = latest ? emtReadout(latest) : null;
  const icc = useMemo(
    () => (family === "icc" ? iccReadout(certResults) : null),
    [family, certResults],
  );
  const nfpa = latest ? nfpaReadout(latest) : null;
  const diagnosis = useMemo(
    () => diagnose(cert, certResults, attempts),
    [cert, certResults, attempts],
  );

  /* Measured domain profile from the member's own measured runs —
   * the Desk's own measurement, kept visibly separate from anything
   * entered: an entered result never masquerades as a measurement.
   * The mode fence (Scenario 1 audit F-1a-N2): inspection walks are
   * field practice, not measurements, so a walk's domains never
   * enter this profile — the fence sits at the pool, exactly as in
   * lib/readiness.server.ts, so the section's "measured" label below
   * is literally true. */
  const measuredProfile = useMemo(() => {
    const byDomain = new Map<string, { total: number; correct: number }>();
    for (const a of attempts) {
      if (a.mode === "inspection") continue;
      for (const d of a.domainScores) {
        const cur = byDomain.get(d.domain) ?? { total: 0, correct: 0 };
        cur.total += d.total;
        cur.correct += d.correct;
        byDomain.set(d.domain, cur);
      }
    }
    return [...byDomain.entries()]
      .filter(([, v]) => v.total > 0)
      .map(([domain, v]) => ({ domain, pct: Math.round((v.correct / v.total) * 100), total: v.total }))
      .sort((a, b) => a.pct - b.pct);
  }, [attempts]);

  const resetProduct = productBySlug("retake-reset");
  const packetName = productBySlug(`${cert}-system`)?.name ?? `${info.short} Exam System`;

  return (
    <div>
      {/* ------------------------- entry ------------------------- */}
      <div className="card">
        <h2>Enter your result</h2>
        <p>
          Copy it from your score report, in the shape the report prints it. Structured
          fields only — there&rsquo;s no upload and no free-text score claim, because the
          readout is only worth what the entry honestly is. It saves to your record, and
          only your record: no one else&rsquo;s account, no cohort, no department, and no
          public page can read it.
        </p>
        <div>
          <label>
            Outcome{" "}
            <select value={outcome} onChange={(e) => setOutcome(e.target.value as "fail" | "pass")}>
              <option value="fail">Didn&rsquo;t pass</option>
              <option value="pass">Passed</option>
            </select>
          </label>{" "}
          <label>
            Exam date{" "}
            <input
              type="date"
              value={examDate}
              max={today ?? undefined}
              onChange={(e) => setExamDate(e.target.value)}
            />
          </label>
        </div>

        {family === "nremt" ? (
          <div>
            <label>
              Attempt number (of six){" "}
              <input
                type="number"
                min={1}
                max={6}
                value={attemptNumber}
                onChange={(e) => setAttemptNumber(e.target.value)}
              />
            </label>{" "}
            <label>
              Scaled score, as printed{" "}
              <input
                type="number"
                min={NREMT_SCORE_FLOOR}
                max={NREMT_SCORE_CEILING}
                value={scaledScore}
                onChange={(e) => setScaledScore(e.target.value)}
              />
            </label>
            <p>
              The {NREMT_PASSING_POINT} passing point is the whole readout: your report
              shows how far, and the Desk&rsquo;s own measurement — below — says where.
            </p>
          </div>
        ) : null}

        {family === "icc" ? (
          <div>
            <label>
              Code edition, as printed{" "}
              <select value={edition} onChange={(e) => setEdition(e.target.value)}>
                <option value="2021">2021</option>
                <option value="2024">2024</option>
              </select>
            </label>{" "}
            {outcome === "fail" ? (
              <label>
                Scaled score, as printed ({ICC_PASSING_SCALED} passes){" "}
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={scaledScore}
                  onChange={(e) => setScaledScore(e.target.value)}
                />
              </label>
            ) : null}
            <p>
              Now the Diagnostic Report&rsquo;s content areas, copied exactly as printed —
              the percentage of correct answers per area. For each area, confirm which Desk
              blueprint domain your drills should come from: the match is yours, and the
              readout shows it as yours.
            </p>
            {areaRows.map((row, i) => (
              <div key={i}>
                <label>
                  Content area{" "}
                  <input
                    type="text"
                    value={row.area}
                    placeholder="As printed on your report"
                    onChange={(e) => {
                      const v = e.target.value;
                      setAreaRows((prev) =>
                        prev.map((r, j) =>
                          j === i
                            ? { ...r, area: v, deskDomain: r.domainTouched ? r.deskDomain : suggestDeskDomain(cert, v) }
                            : r,
                        ),
                      );
                    }}
                  />
                </label>{" "}
                <label>
                  % correct{" "}
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={row.pct}
                    onChange={(e) => {
                      const v = e.target.value;
                      setAreaRows((prev) => prev.map((r, j) => (j === i ? { ...r, pct: v } : r)));
                    }}
                  />
                </label>{" "}
                <label>
                  Drills from{" "}
                  <select
                    value={row.deskDomain}
                    onChange={(e) => {
                      const v = e.target.value;
                      setAreaRows((prev) =>
                        prev.map((r, j) => (j === i ? { ...r, deskDomain: v, domainTouched: true } : r)),
                      );
                    }}
                  >
                    {info.domains.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>{" "}
                {areaRows.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setAreaRows((prev) => prev.filter((_, j) => j !== i))}
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setAreaRows((prev) => [
                  ...prev,
                  { area: "", pct: "", deskDomain: info.domains[0], domainTouched: false },
                ])
              }
            >
              Add a content area
            </button>
          </div>
        ) : null}

        {family === "nfpa" ? (
          <div>
            <label>
              Attempt number (of three){" "}
              <input
                type="number"
                min={1}
                max={3}
                value={attemptNumber}
                onChange={(e) => setAttemptNumber(e.target.value)}
              />
            </label>{" "}
            <label>
              Original authorization date{" "}
              <input
                type="date"
                value={authorizationDate}
                max={today ?? undefined}
                onChange={(e) => setAuthorizationDate(e.target.value)}
              />
            </label>
            <p>
              NFPA discloses no score — so there is no score field here. What the diagnostic
              report gives you is the infographic: each domain against your others. The
              domains below are the legacy CFI-I program&rsquo;s (CFI-I Program Overview 2025).
              Mark
              each domain as you read it; leave a domain unmarked if the infographic
              doesn&rsquo;t speak to it. It renders below labeled relative, because
              relative is all it is.
            </p>
            {CFI_PROGRAM_DOMAINS.map((d) => (
              <div key={d.name}>
                <label>
                  {d.name} ({d.weightPct}%){" "}
                  <select
                    value={relativeMarks[d.name] ?? ""}
                    onChange={(e) =>
                      setRelativeMarks((prev) => ({ ...prev, [d.name]: e.target.value }))
                    }
                  >
                    <option value="">Unmarked</option>
                    <option value="ahead">Ahead of my other domains</option>
                    <option value="middle">Among my other domains</option>
                    <option value="behind">Behind my other domains</option>
                  </select>
                </label>
              </div>
            ))}
          </div>
        ) : null}

        {family === "local" ? (
          <div>
            <label>
              Attempt number, if you track it{" "}
              <input
                type="number"
                min={1}
                max={12}
                value={attemptNumber}
                onChange={(e) => setAttemptNumber(e.target.value)}
              />
            </label>
            <p>
              No score field: your authority&rsquo;s report form is its own, and the Desk
              doesn&rsquo;t invent one for it. The diagnosis below runs on your measured
              work here, which the Desk can stand behind.
            </p>
          </div>
        ) : null}

        {formError ? <p role="alert">{formError}</p> : null}
        <button type="button" onClick={submit} disabled={saving || examDate === ""} aria-busy={saving}>
          {saving ? "Saving…" : "Save to my record"}
        </button>
        <span role="status" className="sr-only">{saving ? "Saving…" : ""}</span>
      </div>

      {/* ------------------- your entered results ------------------- */}
      {certResults.length > 0 ? (
        <div className="card">
          <h2>Your entered results — {info.short}</h2>
          <ul>
            {[...certResults]
              .sort((a, b) => (a.examDate < b.examDate ? 1 : -1))
              .map((r, i) => (
                <li key={`${r.enteredAt}-${i}`}>
                  {r.examDate} — {r.outcome === "fail" ? "didn't pass" : "passed"}
                  {r.scaledScore !== null ? ` · scaled score ${r.scaledScore}, as entered` : ""}
                  {r.attemptNumber !== null ? ` · attempt ${r.attemptNumber}` : ""}
                </li>
              ))}
          </ul>
          <p>Only you see this list. It is read from your record, to your account, and nowhere else.</p>
        </div>
      ) : null}

      {/* ------------------------- readout ------------------------- */}
      {latest && latest.outcome === "pass" ? (
        <div className="card">
          <h2>You passed — that&rsquo;s the whole readout</h2>
          <p>
            The road back ends at the result you wanted, and this door has nothing to sell
            you off the back of it: the Retake Reset is for a failed attempt, so no offer
            renders here. Your entered result stays in your record. If a next credential
            is ahead, its desk is where the work continues.
          </p>
        </div>
      ) : null}

      {latest && latest.outcome === "fail" ? (
        <div className="card">
          <h2>The readout — {info.short}, {latest.examDate}</h2>

          {emt ? (
            <div>
              <p>
                <strong>Distance:</strong> your scaled score of {latest.scaledScore} sits{" "}
                {emt.distancePoints} points below the {NREMT_PASSING_POINT} passing point
                ({NREMT_PASSING_POINT} − {latest.scaledScore} = {emt.distancePoints}).
                That is the whole of what your report measures — how far, not where.
              </p>
              <div aria-hidden="true" style={{ position: "relative", height: 12, background: "#eee", margin: "12px 0" }}>
                <div
                  style={{
                    position: "absolute",
                    left: `${(((latest.scaledScore ?? 100) - 100) / (1500 - 100)) * 100}%`,
                    width: 3,
                    top: 0,
                    bottom: 0,
                    background: "#111",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: `${((950 - 100) / (1500 - 100)) * 100}%`,
                    width: 3,
                    top: 0,
                    bottom: 0,
                    background: "#B7A848",
                  }}
                />
              </div>
              <p>
                Your score (dark mark) against the {NREMT_PASSING_POINT} passing point (gold
                mark), on the 100–1500 scale.
              </p>
              <p>
                <strong>The clock:</strong> NREMT permits a retest 15 days after the exam
                date — {latest.examDate} + 15 days = <strong>{emt.earliestRetestDate}</strong>,
                your earliest retest date. You can reapply and repay as soon as results
                post; the fee is ${NREMT_FEE_PER_ATTEMPT} per attempt.
              </p>
              <p>
                <strong>Chances:</strong> this was attempt {emt.attemptsUsed} of six —{" "}
                {emt.attemptsRemaining} {emt.attemptsRemaining === 1 ? "chance remains" : "chances remain"}{" "}
                under the current application.
              </p>
              {emt.remediationRequired && !emt.ceilingReached ? (
                <p>
                  <strong>Before the next attempt:</strong> after three failures, NREMT
                  requires remedial education uploaded with the fourth attempt&rsquo;s
                  application — a 20-credit NCCP component, a state- or CAPCE-approved
                  refresher, or 20 credits of state-approved education. That requirement
                  is NREMT&rsquo;s, and it gates the application itself: plan for it
                  first, then for the date.
                </p>
              ) : null}
              {emt.ceilingReached ? (
                <p>
                  <strong>That was the sixth chance</strong> under the current rules, so
                  this readout carries no retake plan: what a further attempt requires is
                  set by NREMT&rsquo;s current candidate handbook, and that document —
                  not this page — is the authority for your next step.
                </p>
              ) : null}
            </div>
          ) : null}

          {family === "icc" && icc ? (
            <div>
              {latest.scaledScore !== null ? (
                <p>
                  <strong>Scaled score:</strong> {latest.scaledScore}, as printed —{" "}
                  {ICC_PASSING_SCALED} passes. ICC grades the exam as a whole; the score
                  says how the whole went, and the Diagnostic Report says where.
                </p>
              ) : null}
              {icc.areasRanked.length > 0 ? (
                <div>
                  <p>
                    <strong>Your content areas, as printed on your Diagnostic Report</strong>{" "}
                    (weakest first — percentages are the report&rsquo;s own, rendered
                    exactly as you entered them):
                  </p>
                  {icc.areasRanked.map((a) => (
                    <div key={a.area} style={{ margin: "8px 0" }}>
                      <div>
                        {a.area} — {a.pctCorrect}% correct, as printed
                      </div>
                      <div aria-hidden="true" style={{ height: 10, background: "#eee" }}>
                        <div style={{ height: 10, width: `${a.pctCorrect}%`, background: "#111" }} />
                      </div>
                      <div>Drills from: {a.deskDomain} — your match.</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>
                  No content areas entered yet. Add the Diagnostic Report&rsquo;s areas
                  above and the diagnosis runs on them directly — until then it runs on
                  your measured work below.
                </p>
              )}
              <p>
                <strong>The clock:</strong> ICC sets no mandatory waiting period before a
                retake — the retake date below is your choice, not a regulator&rsquo;s
                permission. The cap is the count: six attempts in any six-month period.{" "}
                {icc.attemptsInWindow} of your entered attempts fall inside the six months
                ending {latest.examDate}
                {icc.capReached
                  ? " — that is the cap reached: after six attempts, registration reopens six months from the first attempt in the window."
                  : "."}{" "}
                A fee is charged at every attempt, and ICC itself advises taking time to
                study the approved references before sitting again.
              </p>
            </div>
          ) : null}

          {family === "nfpa" && nfpa ? (
            <div>
              <p>
                <strong>Attempts:</strong> this was attempt {nfpa.attemptsUsed} of three
                inside the window that opened with your {latest.authorizationDate}{" "}
                authorization — {nfpa.attemptsRemaining}{" "}
                {nfpa.attemptsRemaining === 1 ? "attempt remains" : "attempts remain"}, and
                the window closes {nfpa.windowEnd}. Each retest takes its own application
                and fee; after the third attempt, or the window&rsquo;s close, a new
                program application starts eligibility again. The attempt cap, the window,
                and that restart are the legacy CFI-I program&rsquo;s rules (CFI-I Candidate
                Handbook 2025).
              </p>
              {latest.relative.length > 0 ? (
                <div>
                  <p>
                    <strong>Your domains, as you read them off the infographic</strong> —
                    relative to each other, which is all the report claims:
                  </p>
                  <ul>
                    {latest.relative.map((m) => (
                      <li key={m.domain}>
                        {m.domain} —{" "}
                        {m.standing === "ahead"
                          ? "ahead of my other domains"
                          : m.standing === "behind"
                            ? "behind my other domains"
                            : "among my other domains"}
                      </li>
                    ))}
                  </ul>
                  {nfpa.behindDomains.length > 0 ? (
                    <p>
                      Behind your others: {nfpa.behindDomains.join(" · ")}. That is a
                      direction, not a diagnosis — the diagnosis below comes from the
                      Desk&rsquo;s own measurement, and the relative reading stands beside
                      it as your report&rsquo;s context, labeled relative.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {family === "local" ? (
            <p>
              Your authority&rsquo;s report is the record of the attempt; this readout adds
              nothing to it and invents nothing under it. The diagnosis below runs on your
              measured work on the Desk — the numbers the Desk can stand behind.
            </p>
          ) : null}
        </div>
      ) : null}

      {/* ------------------------ diagnosis ------------------------ */}
      {latest && latest.outcome === "fail" ? (
        <div className="card">
          <h2>The diagnosis</h2>
          {diagnosis.basis === "entered-areas" && diagnosis.enteredArea ? (
            <p>
              Your report carries the diagnosis itself:{" "}
              <strong>{diagnosis.enteredArea.area}</strong> is where the marks went —{" "}
              {diagnosis.enteredArea.pctCorrect}% correct, as printed. The plan below starts
              its rotation at <strong>{diagnosis.enteredArea.deskDomain}</strong>, the Desk
              domain you matched it to, and the drills draw from there first.
            </p>
          ) : diagnosis.basis === "measured-attempts" ? (
            <p>
              Your report says how far. The Desk&rsquo;s diagnostic says where — and yours
              is already measured: across your runs here,{" "}
              <strong>{diagnosis.weakestDomain}</strong> is your weakest domain, so the plan
              starts there.
            </p>
          ) : (
            <p>
              Your report says how far. The Desk&rsquo;s diagnostic says where — and that
              measurement hasn&rsquo;t been taken yet. Run a measured session and the plan
              rebuilds around its weakest domain; until then the plan rotates the blueprint
              in order, which is the honest starting point when nothing has been measured.
              {cert === "fi1" ? (
                <>
                  {" "}
                  The measurement for this desk is the{" "}
                  <Link href="/diagnostic">Fire Inspector I Readiness Check</Link> — or start
                  with the free <Link href="/diagnostic/mini">10-Question Mini-Check</Link>.
                </>
              ) : (
                <>
                  {" "}
                  Your measured runs live with the packet:{" "}
                  <Link href={`/cert/${cert}`}>{packetName}</Link>.
                </>
              )}
            </p>
          )}
          {measuredProfile.length > 0 ? (
            <div>
              <p>
                <strong>Your measured profile on the Desk</strong> (your measured runs
                only — nothing you entered above is mixed into this):
              </p>
              <ul>
                {measuredProfile.map((d) => (
                  <li key={d.domain}>
                    {d.domain} — {d.pct}% across {d.total} measured questions
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* --------------------------- plan --------------------------- */}
      {latest && latest.outcome === "fail" && today ? (
        <PlanSection
          cert={cert}
          today={today}
          earliestRetestDate={emt ? emt.earliestRetestDate : null}
          ceilingReached={emt ? emt.ceilingReached : false}
          windowEnd={nfpa ? nfpa.windowEnd : null}
          weakestDomain={diagnosis.weakestDomain}
          basis={diagnosis.basis}
        />
      ) : null}

      {/* -------------------------- drills -------------------------- */}
      {latest && latest.outcome === "fail" ? (
        <div className="card">
          <h2>Targeted drills</h2>
          {canSystem ? (
            <p>
              Your drills draw from the packet you own, worked through your own misses:{" "}
              <Link href="/flashcards">your Miss Deck</Link> holds every question you&rsquo;ve
              missed on the Desk, scheduled by FSRS-6 from your own answer history, and the{" "}
              <Link href={`/cert/${cert}`}>{packetName}</Link> is where the plan&rsquo;s
              domain work runs. The plan&rsquo;s starting domain is where the drilling
              starts.
            </p>
          ) : (
            <p>
              Drills run on owned material, so this plan names the packet they would draw
              from — <Link href={`/cert/${cert}`}>{packetName}</Link> — rather than
              pretending to run them. The readout, the diagnosis, and the dated plan above
              are yours either way; the drill set joins them when the packet is yours.
            </p>
          )}
        </div>
      ) : null}

      {/* ---------------------- the Reset offer ---------------------- */}
      {latest && latest.outcome === "fail" ? (
        <div className="card">
          <h2>The Retake Reset — the road, staffed</h2>
          <p>
            Everything above is free, and yours. The Reset is the same road with the Desk
            staffing it: the readout, the diagnosis, the dated plan, and the drill set,
            assembled as one engagement against the result you&rsquo;ve entered.
          </p>
          <p>
            <strong>Your price: ${offer.price}.</strong> {offer.basis}
          </p>
          {/* QA-17 founding-line scope conform (Eric's ruling,
              Oct 29, 2026): the founding stack prints exactly
              where buyer prices print — this card prints the
              Reset's buyer price, so the stack stands here,
              verbatim as on /pricing (label · founding line ·
              founder definition). No price figure is created
              or changed. */}
          <p style={{ maxWidth: 680, marginTop: 14, marginBottom: 0 }}>
            <b>First-Due Pricing</b>
          </p>
          <p style={{ maxWidth: 680, marginTop: 4 }}>
            <b>
              Founding prices — for the founders who join now and grow with us. When
              prices step up, founders keep theirs.
            </b>
          </p>
          <p style={{ maxWidth: 680, marginTop: 8, color: "var(--slate)" }}>
            A founder is a customer whose first completed purchase lands in the founding
            window. The window opens at launch and closes at the earlier of 30 calendar
            days after launch or the 150th completed order in the window. Founder status
            is permanent once earned.
          </p>
          {resetProduct ? (
            <ul>
              {resetProduct.includes.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : null}
          <p>
            The price above is computed from your account each time this page loads — it
            isn&rsquo;t a code, it can&rsquo;t be typed in, and no discount code applies to
            the Reset: the owner price exists because the mechanism verified the packet,
            and for no other reason. It can be bought once per attempt — a new entered
            result opens a new Reset, because a new attempt is a new road. Enrollment opens
            inside this flow when the door opens; nothing is charged from this page today.
          </p>
          {v5SeamApplies(isPlusMember, latest) ? (
            <div>
              <p>
                <strong>{V5_SEAM_SENTENCE}</strong>
              </p>
              <p>
                You hold PLUS, and this failed result is now on file in your record — it is
                the report a V5 claim rests on. The extension itself is claimed at term
                end, once, under the clause&rsquo;s own controls (exam date + 30 days,
                capped at 90 extra days, void if the booking it rests on is cancelled).
                The Reset never extends a term, and a term never includes the Reset.
              </p>
            </div>
          ) : null}
          <p>{RESPONSE_GUARANTEE_LINE}</p>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The dated plan — the countdown machinery fed a RETAKE date         */
/* ------------------------------------------------------------------ */

function PlanSection({
  cert,
  today,
  earliestRetestDate,
  ceilingReached,
  windowEnd,
  weakestDomain,
  basis,
}: {
  cert: CertSlug;
  today: string;
  earliestRetestDate: string | null;
  ceilingReached: boolean;
  windowEnd: string | null;
  weakestDomain: string | null;
  basis: string;
}) {
  const [retakeDate, setRetakeDate] = useState("");
  if (ceilingReached) return null;

  const tooEarly = earliestRetestDate !== null && retakeDate !== "" && retakeDate < earliestRetestDate;
  const pastWindow = windowEnd !== null && retakeDate !== "" && retakeDate > windowEnd;
  const plan =
    retakeDate !== "" && !tooEarly
      ? buildCountdownPlan({ cert, examDate: retakeDate, today, weakestDomain })
      : null;

  return (
    <div className="card">
      <h2>Your dated retake plan</h2>
      <p>
        Pick the retake date — yours to choose
        {earliestRetestDate ? (
          <>
            {" "}
            from <strong>{earliestRetestDate}</strong>, the earliest date your regulator
            permits
          </>
        ) : null}
        {windowEnd ? (
          <>
            {" "}
            inside your window, which closes <strong>{windowEnd}</strong>
          </>
        ) : null}
        . The only clock in this plan is your regulator&rsquo;s window, stated as fact —
        nothing here counts down to anything else.
      </p>
      <label>
        Retake date{" "}
        <input
          type="date"
          value={retakeDate}
          min={earliestRetestDate ?? today}
          onChange={(e) => setRetakeDate(e.target.value)}
        />
      </label>
      {tooEarly ? (
        <p role="alert">
          That date is before {earliestRetestDate} — a sitting you can&rsquo;t book yet. The
          plan builds from the earliest permitted date forward.
        </p>
      ) : null}
      {pastWindow ? (
        <p role="alert">
          That date is past your window&rsquo;s close ({windowEnd}). A sitting there runs
          under a new application — the plan below is dated as you set it, but the window
          fact stands above it.
        </p>
      ) : null}
      {plan && plan.daysOut >= 0 ? (
        <div>
          <h3>
            Retake {plan.examLabel} · {plan.daysOut} {plan.daysOut === 1 ? "day" : "days"}{" "}
            out
          </h3>
          <p className="cite">{PACE_STANDARD_LINE}</p>
          <p>{PLAN_HOW_LINE}</p>
          <p>
            {basis === "entered-areas" && weakestDomain
              ? `The rotation starts at ${weakestDomain} — the Desk domain matched to your weakest printed content area — and cycles the blueprint from there.`
              : basis === "measured-attempts" && weakestDomain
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
            <p>…continuing in the same rotation to {plan.examLabel} — every study day dated, exam eve kept light.</p>
          ) : null}
        </div>
      ) : plan && plan.daysOut < 0 ? (
        <p>That date has passed — set the next one and the plan re-dates itself.</p>
      ) : null}
    </div>
  );
}
