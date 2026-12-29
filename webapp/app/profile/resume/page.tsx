"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import LoadingDoor from "@/components/LoadingDoor";
import LegacyMonthNote from "@/components/LegacyMonthNote";
import {
  EMPTY_RESUME_DOC,
  RESUME_RUBRIC,
  type CareerReviewRecord,
  type ResumeDoc,
  type SelfRating,
} from "@/lib/career";

/**
 * The Resume Builder (Career Path Deep Build, 2026-10-19) — My Career's
 * 📄 Resume Builder door, made real:
 *   (a) a guided outline (sections + prompts from the published rubric),
 *   (b) TURN IT IN — the document saves into the member's private
 *       account space, theirs alone, and
 *   (c) TIPS AND ADVICE — the E5(c) structured self-check against the
 *       published rubric, plus the E5(b) review, AI where a provider
 *       serves and honestly labeled either way.
 *
 * Privacy lines print on the surface because they're the product:
 * only the member can open their document; nobody reads it unless
 * they ask for a review; a review never predicts a hiring outcome.
 */
export default function ResumeBuilderPage() {
  const { user, ready } = useAuth();
  const [doc, setDoc] = useState<ResumeDoc | null>(null);
  // F-W3 cure (Error Hunt Lane 3, Oct 22, 2026): a FAILED load is a
  // distinct state from "no resume yet" — the API returns 200 with
  // the empty document for a member who never saved, so a non-OK
  // response or a thrown fetch means the saved document could not be
  // read. The old code rendered the empty document on any failure and
  // a later save overwrote the stored resume with the blank one. Now
  // the editor (and every save path inside it) stays unreachable
  // until a load succeeds; the failure renders its own panel + retry.
  const [loadError, setLoadError] = useState(false);
  const [loadRound, setLoadRound] = useState(0);
  const [reviews, setReviews] = useState<CareerReviewRecord[]>([]);
  // CX3b B1: reviews load failure gets its own face (sharpening 1).
  const [reviewsError, setReviewsError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [reviewMsg, setReviewMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    /* CX3b successor row9: document and review transports are
       decoupled — a rejected/failed review GET can never replace a
       successfully loaded editor with the document failed-load panel,
       and a document failure never masquerades as a review failure. */
    void (async () => {
      try {
        const docRes = await fetch("/api/career/resume");
        if (docRes.ok) {
          const data = (await docRes.json()) as { doc: ResumeDoc };
          if (!cancelled) {
            setDoc(data.doc);
            setLoadError(false);
          }
        } else if (!cancelled) setLoadError(true);
      } catch {
        if (!cancelled) setLoadError(true);
      }
    })();
    void (async () => {
      try {
        const revRes = await fetch("/api/career/resume/review");
        if (revRes.ok) {
          const data = (await revRes.json()) as { reviews: CareerReviewRecord[] };
          if (!cancelled) { setReviews(data.reviews); setReviewsError(false); }
        } else if (!cancelled) setReviewsError(true);
      } catch {
        if (!cancelled) setReviewsError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, loadRound]);

  if (!ready) {
    // O1-20: holding skeleton of this door (title, what the Builder
    // is, the document's shape), not a bare loading line. The
    // signed-out door below is unchanged.
    //
    // R-3 cure (Button-Up Wave 2, Workstream A, 2026-10-21): same
    // defect class as N-02 — this first paint IS the signed-out
    // visitor's door. The page is a client component, so the
    // server-rendered HTML is this branch alone — a visitor whose
    // session check never resolves was stranded on the skeleton: no
    // explanation beyond the lede, no sign-in route, no guidance
    // links. The skeleton therefore carries the same door the
    // resolved signed-out branch below renders — the Builder
    // explained in that branch's own fuller words, the sign-in
    // route, and the public-guidance card — every line copied
    // verbatim from that branch; no new copy. Once auth resolves,
    // members pass through to the branches below exactly as
    // before; no resolved branch changes.
    return (
      <>
        <LoadingDoor
          title="📄 Resume Builder"
          lede="Build your fire-service resume on the published rubric, turn it in to your own private account space, and get tips and advice back. Free for members; the document is yours alone."
          note="Stand by — loading your account…"
          shape="document"
        />
        <section style={{ paddingTop: 0 }}>
          <div className="form-card">
            <p style={{ fontSize: "1.02rem" }}>
              Build your fire-service resume on the published rubric, turn it in to your own
              private account space, and get tips and advice back — a structured self-check,
              plus an Automated rubric review when you ask for one. Free for members; the document is yours
              alone.
            </p>
            <p style={{ marginTop: 18 }}>
              <Link className="btn" href="/signup">Create your free account</Link>{" "}
              <Link className="btn alt" href="/login">Log in</Link>
            </p>
          </div>
          <div className="card" style={{ marginTop: 24 }}>
            <h2 className="card-heading">The guidance is public today</h2>
            <p className="sample-cta">
              <Link href="/profile/success/resume">📄 Resume &amp; the Application Packet →</Link>
            </p>
            <p className="sample-cta">
              <Link href="/profile/success/hiring-road">🛣️ The Road In →</Link>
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
          <h1>📄 Resume Builder</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            Build your fire-service resume on the published rubric, turn it in to your own
            private account space, and get tips and advice back — a structured self-check,
            plus an Automated rubric review when you ask for one. Free for members; the document is yours
            alone.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/signup">Create your free account</Link>{" "}
            <Link className="btn alt" href="/login">Log in</Link>
          </p>
        </div>
        <div className="card" style={{ marginTop: 24 }}>
          <h2 className="card-heading">The guidance is public today</h2>
          <p className="sample-cta">
            <Link href="/profile/success/resume">📄 Resume &amp; the Application Packet →</Link>
          </p>
          <p className="sample-cta">
            <Link href="/profile/success/hiring-road">🛣️ The Road In →</Link>
          </p>
        </div>
      </section>
    );
  }

  /* CX3b successor row9: one stable pre-existing review alert,
     present empty in the loading and failed-load faces and retained
     (same key/position) into the editor, filled once on review
     failure — never a populated mount, never a second live surface. */
  const reviewsAlert = (
    <p key="reviews-alert" role="alert" style={reviewsError ? { color: "var(--bad, #8c2b1d)", marginTop: 16 } : { margin: 0 }}>{reviewsError ? "Your saved reviews couldn't be loaded just now — that doesn't mean you have none, and your document is unaffected." : ""}</p>
  );

  if (!doc && loadError) {
    // F-W3 cure: the load FAILED — say so, and never present the
    // empty document in its place. Nothing here can save, so the
    // stored resume cannot be overwritten from this state.
    return (
      <>
      {reviewsAlert}
      <section>
        <div className="form-card">
          <h1>📄 Resume Builder</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            Your saved resume couldn&apos;t be loaded just now — a connection or server
            hiccup, not an empty resume. Your document is still saved in your account;
            nothing here has changed it.
          </p>
          <p style={{ marginTop: 18 }}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setLoadError(false);
                setLoadRound((r) => r + 1);
              }}
            >
              Try loading it again
            </button>{" "}
            <Link className="btn alt" href="/profile">Back to My Career</Link>
          </p>
        </div>
      </section>
      </>
    );
  }

  if (!doc) {
    // O1-20, second state: same holding skeleton while the member's
    // saved document loads.
    return (
      <>
      {reviewsAlert}
      <LoadingDoor
        title="📄 Resume Builder"
        lede="Build your fire-service resume on the published rubric, turn it in to your own private account space, and get tips and advice back. Free for members; the document is yours alone."
        note="Loading your document…"
        shape="document"
      />
      </>
    );
  }

  const o = doc.outline;
  const setOutline = (patch: Partial<ResumeDoc["outline"]>) =>
    setDoc({ ...doc, outline: { ...o, ...patch } });
  const setRating = (rubricId: string, rating: SelfRating) =>
    setDoc({
      ...doc,
      selfCheck: { ...doc.selfCheck, ratings: { ...doc.selfCheck.ratings, [rubricId]: rating } },
    });

  async function onSave(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/career/resume", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc }),
      });
      const data = (await res.json()) as { doc?: ResumeDoc; error?: string };
      if (res.ok && data.doc) {
        setDoc(data.doc);
        setMsg({ ok: true, text: "Turned in — saved to your account. Only you can open it." });
      } else {
        setMsg({ ok: false, text: data.error ?? "That didn't save — try again." });
      }
    } catch {
      setMsg({ ok: false, text: "That didn't save — try again." });
    }
    setBusy(false);
  }

  async function onReview() {
    setReviewBusy(true);
    setReviewMsg(null);
    try {
      // The review reads the SAVED document — save first so what is
      // reviewed is exactly what sits in the member's account.
      const saveRes = await fetch("/api/career/resume", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc }),
      });
      if (!saveRes.ok) {
        setReviewMsg({ ok: false, text: "Save failed — the review needs your document saved first." });
        setReviewBusy(false);
        return;
      }
      const res = await fetch("/api/career/resume/review", { method: "POST" });
      const data = (await res.json()) as { review?: CareerReviewRecord; error?: string };
      if (res.ok && data.review) {
        setReviews((prev) => [data.review!, ...prev]);
        setReviewMsg({ ok: true, text: "Review's in — it's saved below, in your record only." });
      } else {
        setReviewMsg({ ok: false, text: data.error ?? "The review didn't run — try again." });
      }
    } catch {
      setReviewMsg({ ok: false, text: "The review didn't run — try again." });
    }
    setReviewBusy(false);
  }

  async function onDelete() {
    setBusy(true);
    try {
      const res = await fetch("/api/career/resume", { method: "DELETE" });
      if (res.ok) {
        setDoc(EMPTY_RESUME_DOC);
        setConfirmDelete(false);
        setMsg({ ok: true, text: "Removed. Your saved resume document is gone from your account." });
      } else {
        setMsg({ ok: false, text: "That didn't remove — try again." });
      }
    } catch {
      setMsg({ ok: false, text: "That didn't remove — try again." });
    }
    setBusy(false);
  }

  const inputRow = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    opts?: { placeholder?: string; type?: string; autoComplete?: string; inputMode?: "numeric" | "decimal" | "tel" | "email"; autoCapitalize?: string; spellCheck?: boolean; autoCorrect?: string },
  ) => (
    <div className="field">
      <label>
        {label}
        <input
          type={opts?.type ?? "text"}
          enterKeyHint={opts?.type === "date" || opts?.type === "month" ? undefined : "next"}
          autoComplete={opts?.autoComplete} inputMode={opts?.inputMode} autoCapitalize={opts?.autoCapitalize} spellCheck={opts?.spellCheck} autoCorrect={opts?.autoCorrect}
          value={value}
          placeholder={opts?.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
      {opts?.type === "month" && <LegacyMonthNote value={value} />}
    </div>
  );

  return (
    <>
      {reviewsAlert}
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Resume Builder</span></li>
        </ol>
      </nav>
      <section>
        <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>📄 Resume Builder</h1>
        <p className="lede">
          Built on the published rubric — certifications presented like evidence, experience in
          department language, titles you actually earned. Fill the outline in, turn it in,
          then work the self-check and ask for a review.
        </p>
        <p style={{ color: "var(--slate)", maxWidth: 720 }}>
          <b>Your document. Only you can open it.</b> It lives in your account, nobody else can
          see it, and nobody reads it unless you ask for a review below. It is never used for
          anything but your own feedback.
        </p>
      </section>

      <form aria-label="Resume Builder" onSubmit={onSave}>
        <section style={{ paddingTop: 0 }}>
          <h2>1 · The outline</h2>
          <div className="card">
            <span className="status">Contact</span>
            {inputRow("Full name", o.fullName, (v) => setOutline({ fullName: v }), { autoComplete: "name" })}
            {inputRow("City, State", o.cityState, (v) => setOutline({ cityState: v }), { placeholder: "City, State", autoComplete: "off" })}
            {inputRow("Phone", o.phone, (v) => setOutline({ phone: v }), { type: "tel", autoComplete: "tel", inputMode: "tel" })}
            {inputRow("Email", o.email, (v) => setOutline({ email: v }), { type: "email", autoComplete: "email", inputMode: "email", autoCapitalize: "none", spellCheck: false, autoCorrect: "off" })}
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">Certifications — first, like evidence</span>
            <p className="cite">
              Issuing body, credential number, expiry. Current first; nothing expired presented
              as current. The background investigation will compare this page against your
              wallet cards.
            </p>
            {o.certifications.map((c, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {inputRow("Certification", c.name, (v) =>
                  setOutline({ certifications: o.certifications.map((x, j) => (j === i ? { ...x, name: v } : x)) }))}
                {inputRow("Issuing body", c.issuer, (v) =>
                  setOutline({ certifications: o.certifications.map((x, j) => (j === i ? { ...x, issuer: v } : x)) }),
                  { placeholder: "e.g. National Registry of EMTs" })}
                {inputRow("Credential number", c.number, (v) =>
                  setOutline({ certifications: o.certifications.map((x, j) => (j === i ? { ...x, number: v } : x)) }),
                  { autoComplete: "off", autoCapitalize: "none", spellCheck: false, autoCorrect: "off" })}
                {inputRow("Expiry (YYYY-MM)", c.expiry, (v) =>
                  setOutline({ certifications: o.certifications.map((x, j) => (j === i ? { ...x, expiry: v } : x)) }),
                  { placeholder: "2028-03 — or “does not expire”", autoCapitalize: "none", spellCheck: false, autoCorrect: "off" })}
                <button type="button" className="gbtn alt" onClick={() =>
                  setOutline({ certifications: o.certifications.filter((_, j) => j !== i) })}>
                  Remove certification
                </button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                setOutline({ certifications: [...o.certifications, { name: "", issuer: "", number: "", expiry: "" }] })}>
                + Add a certification
              </button>
            </p>
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">Experience — in department language</span>
            <p className="cite">
              Roles you actually held, the apparatus and call types you actually worked,
              quantified where you honestly can. One line per fact; the board will walk this
              section line by line.
            </p>
            {o.experience.map((j, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {inputRow("Title actually held", j.title, (v) =>
                  setOutline({ experience: o.experience.map((x, k) => (k === i ? { ...x, title: v } : x)) }))}
                {inputRow("Department / organization", j.org, (v) =>
                  setOutline({ experience: o.experience.map((x, k) => (k === i ? { ...x, org: v } : x)) }))}
                {inputRow("Start (YYYY-MM)", j.start, (v) =>
                  setOutline({ experience: o.experience.map((x, k) => (k === i ? { ...x, start: v } : x)) }), { type: "month" })}
                {inputRow("End (YYYY-MM, or “present”)", j.end, (v) =>
                  setOutline({ experience: o.experience.map((x, k) => (k === i ? { ...x, end: v } : x)) }),
                  { placeholder: "2028-03 — or “present”", autoCapitalize: "none", spellCheck: false, autoCorrect: "off" })}
                <div className="field">
                  <label>
                    The work — one fact per line
                    <textarea rows={4} value={j.bullets} onChange={(e) =>
                      setOutline({ experience: o.experience.map((x, k) => (k === i ? { ...x, bullets: e.target.value } : x)) })}
                      placeholder={"Engine and aid car rotations; ~900 calls a year\nTaught 2 community CPR classes"} />
                  </label>
                </div>
                <button type="button" className="gbtn alt" onClick={() =>
                  setOutline({ experience: o.experience.filter((_, k) => k !== i) })}>
                  Remove role
                </button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                setOutline({ experience: [...o.experience, { title: "", org: "", start: "", end: "", bullets: "" }] })}>
                + Add a role
              </button>
            </p>
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">Education &amp; training — actually held</span>
            {o.education.map((ed, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {inputRow("Credential", ed.credential, (v) =>
                  setOutline({ education: o.education.map((x, k) => (k === i ? { ...x, credential: v } : x)) }),
                  { placeholder: "e.g. AAS, Fire Science" })}
                {inputRow("School / academy", ed.school, (v) =>
                  setOutline({ education: o.education.map((x, k) => (k === i ? { ...x, school: v } : x)) }))}
                {inputRow("Year", ed.year, (v) =>
                  setOutline({ education: o.education.map((x, k) => (k === i ? { ...x, year: v } : x)) }), { inputMode: "numeric" })}
                <button type="button" className="gbtn alt" onClick={() =>
                  setOutline({ education: o.education.filter((_, k) => k !== i) })}>
                  Remove entry
                </button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                setOutline({ education: [...o.education, { school: "", credential: "", year: "" }] })}>
                + Add education
              </button>
            </p>
            <div className="field">
              <label>
                Training actually completed (in-progress labeled as such)
                <textarea rows={3} value={o.training} onChange={(e) => setOutline({ training: e.target.value })} />
              </label>
            </div>
            <div className="field">
              <label>
                Skills &amp; apparatus
                <textarea rows={3} value={o.skills} onChange={(e) => setOutline({ skills: e.target.value })} />
              </label>
            </div>
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">Or paste a draft</span>
            <p className="cite">
              Already have a resume? Paste the text here instead — the review reads the paste
              when one exists, and the outline otherwise. Plain text only; the same privacy
              rules apply.
            </p>
            <div className="field">
              <label>
                Your resume, as text
                <textarea rows={10} value={doc.draftText} onChange={(e) =>
                  setDoc({ ...doc, draftText: e.target.value })} />
              </label>
            </div>
          </div>

          <p style={{ marginTop: 18 }}>
            <button type="submit" className="btn" disabled={busy} aria-busy={busy}>
              {busy ? "Saving…" : "Turn it in — save to my account"}
            </button><span role="status" className="sr-only">{busy ? "Saving…" : ""}</span>{" "}
            {doc.updatedAt && (
              <span className="cite">Last saved <time dateTime={doc.updatedAt}>{new Date(doc.updatedAt).toLocaleString()}</time>.</span>
            )}
          </p>
          <p role="status" style={msg?.ok ? { color: "var(--ok, #2F6B2F)" } : { margin: 0 }}>{msg?.ok ? msg.text : ""}</p>
          <p role="alert" style={msg && !msg.ok ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{msg && !msg.ok ? msg.text : ""}</p>
          <p>
            <Link className="gbtn" href="/profile/resume/export">
              📄 Export my resume — print / save as PDF →
            </Link>{" "}
            <span className="cite">
              The one document that leaves the Desk: the assembled resume, as a clean document.
            </span>
          </p>
          <p>
            {!confirmDelete ? (
              <button type="button" className="gbtn alt" onClick={() => setConfirmDelete(true)}>
                Remove my saved resume
              </button>
            ) : (
              <>
                <button type="button" className="gbtn" onClick={onDelete} disabled={busy} aria-busy={busy}>
                  Yes — remove it for good
                </button>{" "}
                <button type="button" className="gbtn alt" onClick={() => setConfirmDelete(false)}>
                  Keep it
                </button>
              </>
            )}
          </p>
        </section>
      </form>

      <section style={{ paddingTop: 0 }}>
        <h2>2 · The self-check — the published rubric, worked by you</h2>
        <p style={{ maxWidth: 760 }}>
          Six items. For each: what panels and readers actually look for, a strong and a weak
          example (both invented practice candidates — never a real member&apos;s resume), and
          your own private rating. Your ratings and fix-list save with your document when you
          turn it in above.
        </p>
        {RESUME_RUBRIC.map((item, n) => (
          <div className="card" key={item.id} style={{ marginTop: 16 }}>
            <span className="status">Rubric {n + 1} of 6</span>
            <h3>{item.title}</h3>
            <p>{item.lookFor}</p>
            <p style={{ marginTop: 8 }}>
              <b>Strong looks like:</b> {item.goodExample}
            </p>
            <p style={{ marginTop: 6 }}>
              <b>Weak looks like:</b> {item.weakExample}
            </p>
            <fieldset style={{ marginTop: 10, border: 0, padding: 0 }}>
              <legend className="cite">Your rating — private, saved to your record:</legend>
              {(["have", "partial", "missing"] as SelfRating[]).map((r) => (
                <label key={r} style={{ marginRight: 16 }}>
                  <input
                    type="radio"
                    name={`rating-${item.id}`}
                    checked={doc.selfCheck.ratings[item.id] === r}
                    onChange={() => setRating(item.id, r)}
                  />{" "}
                  {r === "have" ? "Have it" : r === "partial" ? "Partial" : "Missing"}
                </label>
              ))}
            </fieldset>
          </div>
        ))}
        <div className="card" style={{ marginTop: 16 }}>
          <span className="status">Your fix-list, in your words</span>
          <div className="field">
            <label>
              What you&apos;re fixing before the next wave
              <textarea
                rows={4}
                value={doc.selfCheck.fixList}
                onChange={(e) =>
                  setDoc({ ...doc, selfCheck: { ...doc.selfCheck, fixList: e.target.value } })}
                placeholder="e.g. Add credential numbers and expiries to both certs; cut page 2 down."
              />
            </label>
          </div>
          <p>
            <button type="button" className="btn alt" onClick={() => onSave()} disabled={busy} aria-busy={busy}>
              Save my self-check
            </button>
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>3 · Ask for a review</h2>
        <div className="card">
          <span className="status">Read this first — plain words</span>
          <p>
            When you ask, your saved resume text is sent to the review provider for this one
            review, and the findings come back here and are saved in your record so you can
            re-read them. Your text is processed for your feedback only — never shared, never
            used to train anything for anyone else, never read by another member. The review is
            grounded in the same published rubric as the self-check above: it comments on your
            own words, quotes them back as evidence, and it <b>never predicts a hiring
            outcome</b> — no review can honestly do that.
          </p>
          <p style={{ marginTop: 8 }}>
            <b>The honest ceiling:</b> a rubric review is excellent at rubric compliance —
            missing numbers, expired dates, unquantified experience — and mediocre at judgment.
            It is the rubric at scale, not a chief&apos;s eye. Weigh it that way.
          </p>
          <p style={{ marginTop: 14 }}>
            <button type="button" className="btn" onClick={onReview} disabled={reviewBusy} aria-busy={reviewBusy}>
              {reviewBusy ? "Reviewing…" : "Review my saved resume"}
            </button><span role="status" className="sr-only">{reviewBusy ? "Reviewing…" : ""}</span>
          </p>
          <p role="status" style={reviewMsg?.ok ? { color: "var(--ok, #2F6B2F)" } : { margin: 0 }}>{reviewMsg?.ok ? reviewMsg.text : ""}</p>
          <p role="alert" style={reviewMsg && !reviewMsg.ok ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{reviewMsg && !reviewMsg.ok ? reviewMsg.text : ""}</p>
        </div>

        {reviewsError && (<p style={{ marginTop: 8 }}><button type="button" className="gbtn alt" onClick={() => { setReviewsError(false); setLoadRound((r) => r + 1); }}>Try loading your reviews again</button></p>)}
        {reviews.map((rev) => (
          <div className="card" key={rev.id} style={{ marginTop: 16 }}>
            <span className="status">
              {"Automated rubric review"} ·{" "}
              <time dateTime={rev.createdAt}>{new Date(rev.createdAt).toLocaleString()}</time> · reviewed your{" "}
              {rev.source === "draft" ? "pasted draft" : "outline"}
            </span>
            {rev.findings.length === 0 && (
              <p style={{ marginTop: 8 }}>
                Nothing flagged against the rubric — which means the checks passed, not that a
                panel will agree. The self-check above is still worth a pass.
              </p>
            )}
            {rev.findings.map((f, i) => {
              const item = RESUME_RUBRIC.find((r) => r.id === f.rubricId);
              return (
                <div key={i} style={{ marginTop: 10 }}>
                  <p>
                    <b>{f.kind === "strength" ? "✓ Strength" : "✎ Fix"} — {item?.title ?? f.rubricId}:</b>{" "}
                    {f.text}
                  </p>
                  {f.quote && (
                    <blockquote style={{ margin: "6px 0 0 14px", color: "var(--slate)" }}>
                      “{f.quote}”
                    </blockquote>
                  )}
                  {f.section && <p className="cite">Section checked: {f.section}</p>}
                </div>
              );
            })}
            {rev.dropped > 0 && (
              <p className="cite" style={{ marginTop: 8 }}>
                {rev.dropped} suggested finding(s) were discarded for failing the grounding
                rules — a review only prints what it can tie to your own text and the rubric.
              </p>
            )}
          </div>
        ))}
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Keep going</h2>
        <p className="sample-cta">
          <Link href="/profile/practice-application">📝 Practice application — judged &amp; corrected →</Link>
        </p>
        <p className="sample-cta">
          <Link href="/profile/success/resume">📄 Resume &amp; the Application Packet →</Link>
        </p>
        <p className="sample-cta">
          <Link href="/profile">👤 Back to My Career →</Link>
        </p>
      </section>
    </>
  );
}
