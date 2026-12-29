"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import LoadingDoor from "@/components/LoadingDoor";
import LegacyMonthNote from "@/components/LegacyMonthNote";
import {
  DISCLOSURE_AREAS,
  EMPTY_PACKET,
  PACKET_DOCUMENTS,
  PACKET_SECTIONS,
  type PacketDoc,
  type PacketFinding,
  type PacketReport,
} from "@/lib/packet";

/**
 * The Background Packet Builder (2026-10-19) — My Career's Application
 * Support door for the REAL packet. A private organizer: the member
 * walks their personal-history packet section by section, with the
 * guidance printed beside the fields, and runs deterministic checks —
 * completeness, timeline reconciliation, disclosure pairing, and (at
 * their request, in the check call) cross-checks against their own
 * resume and practice application.
 *
 * The spine, printed on the surface: disclosure beats discovery. The
 * fences print too: this is NOT a background investigation, NOT legal
 * advice, and NO department outcome is promised or implied. There is
 * no score, no band, no readiness grade — preparation state only.
 *
 * PRIVACY (§3 posture): the draft lives on this device until the
 * member taps Save; the saved document lives only in their private
 * account; it is never scored, never shared, and never shown to the
 * game or any department. The builder never asks for Social Security
 * numbers, license numbers, or account numbers.
 */

interface CheckResult {
  report: PacketReport;
  cross: PacketFinding[];
  worksheet: string;
}

const SEVERITY_ORDER: { key: PacketFinding["severity"]; label: string }[] = [
  { key: "fix", label: "FIX BEFORE YOU FILE" },
  { key: "explain", label: "EXPLAIN IT FIRST" },
  { key: "check", label: "CHECK THIS" },
];

export default function BackgroundPacketPage() {
  const { user, ready } = useAuth();
  const [owned, setOwned] = useState<boolean | null>(null);
  // CX3b B1: a failed ownership check is its own state — it never
  // wears the not-owned face (which carries the buy ask).
  const [loadError, setLoadError] = useState(false);
  const [loadRound, setLoadRound] = useState(0);
  const [doc, setDoc] = useState<PacketDoc>(EMPTY_PACKET);
  const [busy, setBusy] = useState(false);
  const [checkBusy, setCheckBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/career/background-packet");
        if (!cancelled && res.ok) {
          const data = (await res.json()) as { owned: boolean; doc: PacketDoc | null };
          setOwned(data.owned);
          if (data.owned && data.doc) setDoc(data.doc);
        } else if (!cancelled) {
          setLoadError(true);
        }
      } catch {
        if (!cancelled) setLoadError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, loadRound]);

  if (!ready) {
    // O1-20: holding skeleton of this door (title, what the Builder
    // is, the packet's section shape), not a bare loading line. The
    // signed-out door below is unchanged.
    //
    // N-02 cure (Fix Lane C, 2026-10-21): this first paint IS the
    // signed-out visitor's door. The page is a client component, so
    // the server-rendered HTML is this branch alone — a visitor whose
    // session check never resolves (no JS, a hung auth call, a
    // crawler or panel snapshot) was stranded on the skeleton: no
    // explanation beyond the lede, no sign-in route, no link to the
    // read-only sample (Finalization Audit N-02, census row 75). The
    // skeleton therefore carries the same door the resolved
    // signed-out branch below renders — the Builder explained in the
    // non-owner branch's own words, the sign-in route, and the
    // public-guidance card with the sample link — every line copied
    // verbatim from those branches. (Door-price consistency cure,
    // Oct 30, 2026: the $45 price and the founding stack now stand in
    // BOTH this skeleton and the resolved signed-out branch, added to
    // the pair together so the twin discipline holds — the price
    // prints at the Builder's own door in every state.)
    // Once auth resolves, members pass through to the branches below
    // exactly as before; no resolved branch changes.
    return (
      <>
        <LoadingDoor
          title="🗂️ Background Packet Builder"
          lede="Organize your real personal-history packet — section by section, in your private account — before a department ever asks for it. Members sign in to open it."
          note="Stand by — loading your account…"
          shape="sections"
        />
        <section style={{ paddingTop: 0 }}>
          <div className="form-card">
            <p style={{ fontSize: "1.02rem" }}>
              The real personal-history packet is where candidacies quietly end — on
              inconsistency, not history. This builder walks you through the whole packet
              section by section — identity, residences, employment, education,
              certifications, references, disclosures — checks it for completeness and for
              dates and facts that don&apos;t reconcile, and assembles your worksheet in
              your private record, to work from on screen.
            </p>
            <p style={{ marginTop: 18 }}>
              <span className="price">$45</span>
            </p>
            <p style={{ marginTop: 18 }}>
              <Link className="btn" href="/login">Log in</Link>{" "}
              <Link className="btn alt" href="/signup">Create your free account</Link>
            </p>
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
          </div>
          <div className="card" style={{ marginTop: 24 }}>
            <h2 className="card-heading">The stage guidance is public today</h2>
            <p className="sample-cta">
              <Link href="/profile/background-packet/sample">🗂️ See a completed sample packet — the worked example →</Link>
            </p>
            <p className="sample-cta">
              <Link href="/profile/success/hiring-road/background-investigation">🕵️ The Background room →</Link>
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
          <h1>🗂️ Background Packet Builder</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            Organize your real personal-history packet — section by section, in your private
            account — before a department ever asks for it. Members sign in to open it.
          </p>
          {/* Door-price consistency cure (Oct 30, 2026): this signed-out
              face is the Builder's own door — the destination every
              wayfinding door sends a prospective buyer to — and it
              printed no price while the Background room's door printed
              ($45). The price now stands here in the plain form, once,
              exactly as on the non-owner face below, and the founding
              stack stands with it (QA-17 scope: the stack prints
              exactly where buyer prices print). The !ready skeleton
              above carries the identical lines, verbatim. */}
          <p style={{ marginTop: 18 }}>
            <span className="price">$45</span>
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/login">Log in</Link>{" "}
            <Link className="btn alt" href="/signup">Create your free account</Link>
          </p>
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
        </div>
        <div className="card" style={{ marginTop: 24 }}>
          <h2 className="card-heading">The stage guidance is public today</h2>
          <p className="sample-cta">
            <Link href="/profile/background-packet/sample">🗂️ See a completed sample packet — the worked example →</Link>
          </p>
          <p className="sample-cta">
            <Link href="/profile/success/hiring-road/background-investigation">🕵️ The Background room →</Link>
          </p>
          <p className="sample-cta">
            <Link href="/profile/success/hiring-road">🛣️ The Road In →</Link>
          </p>
        </div>
      </section>
    );
  }

  /* CX3b successor row10: one stable pre-existing access alert,
     present empty in the loading render and retained (same
     key/position) across load-failed, not-owned and owned faces,
     filled once on failure. Copy/retry/grants-nothing wording
     unchanged; never both announce and focus, never a second alert. */
  const accessAlert = (
    <p key="access-alert" role="alert" className={owned === null && loadError ? "lede" : undefined} style={owned === null && loadError ? { fontSize: "1.02rem" } : { margin: 0 }}>{owned === null && loadError ? "We couldn't check your packet access just now — a connection or server hiccup. That says nothing about whether the Builder is yours: nothing is granted and nothing is denied by a failed check." : ""}</p>
  );

  if (owned === null && loadError) {
    // CX3b B1: load-failed face — grants nothing, denies nothing,
    // shows no packet content and no buy ask; retry recovers.
    return (
      <>
      {accessAlert}
      <section>
        <div className="form-card">
          <h1>🗂️ Background Packet Builder</h1>
          <p style={{ marginTop: 18 }}>
            <button type="button" className="btn" onClick={() => { setLoadError(false); setLoadRound((r) => r + 1); }}>
              Try checking again
            </button>
          </p>
        </div>
      </section>
      </>
    );
  }

  if (owned === null) {
    // O1-20, second state: same holding skeleton while the member's
    // packet access resolves.
    return (
      <>
      {accessAlert}
      <LoadingDoor
        title="🗂️ Background Packet Builder"
        lede="Your real personal-history packet, organized section by section — the spine of the whole stage: disclosure beats discovery."
        note="Loading your packet…"
        shape="sections"
      />
      </>
    );
  }

  if (owned === false) {
    return (
      <>
        {accessAlert}
        <nav aria-label="Breadcrumb">
          <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
            <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
            <li><span aria-current="page">Background Packet Builder</span></li>
          </ol>
        </nav>
        <section>
          <div className="form-card">
            <span className="status">Career tool</span>
            <h1 style={{ fontSize: "2.2rem", margin: "8px 0" }}>🗂️ Background Packet Builder</h1>
            <p className="lede" style={{ fontSize: "1.02rem" }}>
              The real personal-history packet is where candidacies quietly end — on
              inconsistency, not history. This builder walks you through the whole packet
              section by section — identity, residences, employment, education,
              certifications, references, disclosures — checks it for completeness and for
              dates and facts that don&apos;t reconcile, and assembles your worksheet in
              your private record, to work from on screen.
            </p>
            <p style={{ marginTop: 12 }}>
              <b>The spine: disclosure beats discovery.</b> A fact you surface, with its
              explanation, is a conversation. The same fact found first by an investigator
              is a credibility problem.
            </p>
            <p style={{ marginTop: 12 }}>
              <b>What it is not:</b> it is not a background investigation, not legal advice,
              and no department outcome is promised or implied. Departments decide; we
              organize.
            </p>
            <p style={{ marginTop: 12 }}>
              We never ask for Social Security numbers, license numbers, or account numbers.
              A preparation tool doesn&apos;t need them — those belong on the department&apos;s
              own form, and nowhere else.
            </p>
            <p style={{ marginTop: 18 }}>
              <span className="price">$45</span>{" "}
              <Link className="btn" href="/store/department#career-tools">Get the Background Packet Builder →</Link>
            </p>
            {/* QA-17 founding-line scope conform (Eric's ruling,
                Oct 29, 2026): the founding stack prints exactly
                where buyer prices print — this face prints the
                $45 buyer price, so the stack stands here, verbatim
                as on /pricing (label · founding line · founder
                definition). No price figure is created or changed. */}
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
          </div>
        </section>
      </>
    );
  }

  const d = doc;
  const set = (patch: Partial<PacketDoc>) => setDoc({ ...d, ...patch });

  const text = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    opts?: { placeholder?: string; type?: string; autoComplete?: string; inputMode?: "numeric" | "decimal" | "tel" | "email"; autoCapitalize?: string; spellCheck?: boolean; autoCorrect?: string },
  ) => (
    <div className="field">
      <label>
        {label}
        <input enterKeyHint={opts?.type === "date" || opts?.type === "month" ? undefined : "next"} type={opts?.type ?? "text"} autoComplete={opts?.autoComplete} inputMode={opts?.inputMode} autoCapitalize={opts?.autoCapitalize} spellCheck={opts?.spellCheck} autoCorrect={opts?.autoCorrect} value={value} placeholder={opts?.placeholder}
          onChange={(e) => onChange(e.target.value)} />
      </label>
      {opts?.type === "month" && <LegacyMonthNote value={value} />}
    </div>
  );

  const area = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    opts?: { placeholder?: string; rows?: number },
  ) => (
    <div className="field">
      <label>
        {label}
        <textarea rows={opts?.rows ?? 3} value={value} placeholder={opts?.placeholder}
          onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );

  async function onSave() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/career/background-packet", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc }),
      });
      const data = (await res.json()) as { doc?: PacketDoc; error?: string };
      if (res.ok && data.doc) {
        setDoc(data.doc);
        setMsg({ ok: true, text: "Saved — in your private account, and nowhere else." });
      } else {
        setMsg({ ok: false, text: data.error ?? "That didn't save — try again." });
      }
    } catch {
      setMsg({ ok: false, text: "That didn't save — try again." });
    }
    setBusy(false);
  }

  async function onCheck() {
    setCheckBusy(true);
    setMsg(null);
    try {
      // The checks run over the CURRENT form state — unsaved edits
      // included — by posting the document with the request.
      const res = await fetch("/api/career/background-packet/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc }),
      });
      const data = (await res.json()) as Partial<CheckResult> & { error?: string };
      if (res.ok && data.report && data.worksheet !== undefined) {
        setResult({ report: data.report, cross: data.cross ?? [], worksheet: data.worksheet });
        setMsg({ ok: true, text: "Checks ran — your findings and worksheet are below." });
      } else {
        setMsg({ ok: false, text: data.error ?? "The checks didn't run — try again." });
      }
    } catch {
      setMsg({ ok: false, text: "The checks didn't run — try again." });
    }
    setCheckBusy(false);
  }

  async function onDelete() {
    if (!window.confirm("Delete your saved background packet? This removes the document from your account entirely.")) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/career/background-packet", { method: "DELETE" });
      if (res.ok) {
        setDoc(EMPTY_PACKET);
        setResult(null);
        setMsg({ ok: true, text: "Deleted. Your saved packet is gone from your account." });
      } else {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setMsg({ ok: false, text: data.error ?? "That didn't delete — try again." });
      }
    } catch {
      setMsg({ ok: false, text: "That didn't delete — try again." });
    }
    setBusy(false);
  }

  const sectionBody = (id: string) => {
    switch (id) {
      case "identity":
        return (
          <>
            {text("Full legal name", d.identity.legalName, (v) => set({ identity: { ...d.identity, legalName: v } }), { autoComplete: "name" })}
            {text("Other names used (maiden, prior, nicknames on records)", d.identity.otherNames, (v) => set({ identity: { ...d.identity, otherNames: v } }), { autoComplete: "off" })}
            {text("Email", d.identity.email, (v) => set({ identity: { ...d.identity, email: v } }), { type: "email", autoComplete: "email", inputMode: "email", autoCapitalize: "none", spellCheck: false, autoCorrect: "off" })}
            {text("Phone", d.identity.phone, (v) => set({ identity: { ...d.identity, phone: v } }), { type: "tel", autoComplete: "tel", inputMode: "tel" })}
            {text("City", d.identity.city, (v) => set({ identity: { ...d.identity, city: v } }), { autoComplete: "address-level2" })}
            {text("State", d.identity.state, (v) => set({ identity: { ...d.identity, state: v } }), { autoComplete: "address-level1" })}
            {text("Date of birth", d.identity.dob, (v) => set({ identity: { ...d.identity, dob: v } }), { type: "date", autoComplete: "bday" })}
          </>
        );
      case "residences":
        return (
          <>
            {d.residences.map((r, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {text("Address", r.address, (v) =>
                  set({ residences: d.residences.map((x, j) => (j === i ? { ...x, address: v } : x)) }), { autoComplete: "off" })}
                {text("City", r.city, (v) =>
                  set({ residences: d.residences.map((x, j) => (j === i ? { ...x, city: v } : x)) }), { autoComplete: "off" })}
                {text("State", r.state, (v) =>
                  set({ residences: d.residences.map((x, j) => (j === i ? { ...x, state: v } : x)) }), { autoComplete: "off" })}
                {text("From (YYYY-MM)", r.from, (v) =>
                  set({ residences: d.residences.map((x, j) => (j === i ? { ...x, from: v } : x)) }), { type: "month" })}
                {text("To (YYYY-MM)", r.to, (v) =>
                  set({ residences: d.residences.map((x, j) => (j === i ? { ...x, to: v } : x)) }), { type: "month" })}
                <label style={{ display: "block" }}>
                  <input type="checkbox" checked={r.current}
                    onChange={(e) => set({ residences: d.residences.map((x, j) => (j === i ? { ...x, current: e.target.checked } : x)) })} />{" "}
                  I live here now
                </label>
                {text("Note (a short stay, school housing, an overlap during a move — say what it was)", r.note, (v) =>
                  set({ residences: d.residences.map((x, j) => (j === i ? { ...x, note: v } : x)) }))}
                <button type="button" className="gbtn alt" onClick={() =>
                  set({ residences: d.residences.filter((_, j) => j !== i) })}>Remove residence</button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                set({ residences: [...d.residences, { address: "", city: "", state: "", from: "", to: "", current: false, note: "" }] })}>
                + Add a residence
              </button>
            </p>
          </>
        );
      case "employment":
        return (
          <>
            {d.jobs.map((j, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {text("Employer", j.employer, (v) =>
                  set({ jobs: d.jobs.map((x, k) => (k === i ? { ...x, employer: v } : x)) }))}
                {text("Title", j.title, (v) =>
                  set({ jobs: d.jobs.map((x, k) => (k === i ? { ...x, title: v } : x)) }))}
                {text("Supervisor", j.supervisor, (v) =>
                  set({ jobs: d.jobs.map((x, k) => (k === i ? { ...x, supervisor: v } : x)) }))}
                {text("Start (YYYY-MM)", j.start, (v) =>
                  set({ jobs: d.jobs.map((x, k) => (k === i ? { ...x, start: v } : x)) }), { type: "month" })}
                {text("End (YYYY-MM)", j.end, (v) =>
                  set({ jobs: d.jobs.map((x, k) => (k === i ? { ...x, end: v } : x)) }), { type: "month" })}
                <label style={{ display: "block" }}>
                  <input type="checkbox" checked={j.current}
                    onChange={(e) => set({ jobs: d.jobs.map((x, k) => (k === i ? { ...x, current: e.target.checked } : x)) })} />{" "}
                  I currently work here
                </label>
                {text("Reason for leaving", j.reason, (v) =>
                  set({ jobs: d.jobs.map((x, k) => (k === i ? { ...x, reason: v } : x)) }))}
                <button type="button" className="gbtn alt" onClick={() =>
                  set({ jobs: d.jobs.filter((_, k) => k !== i) })}>Remove job</button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                set({ jobs: [...d.jobs, { employer: "", title: "", supervisor: "", start: "", end: "", current: false, reason: "" }] })}>
                + Add a job
              </button>
            </p>
          </>
        );
      case "education":
        return (
          <>
            {d.education.map((e2, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {text("School / program", e2.school, (v) =>
                  set({ education: d.education.map((x, k) => (k === i ? { ...x, school: v } : x)) }))}
                {text("Credential", e2.credential, (v) =>
                  set({ education: d.education.map((x, k) => (k === i ? { ...x, credential: v } : x)) }),
                  { placeholder: "e.g. AAS Fire Science, High school diploma" })}
                {text("Start year", e2.startYear, (v) =>
                  set({ education: d.education.map((x, k) => (k === i ? { ...x, startYear: v } : x)) }), { placeholder: "2022", inputMode: "numeric" })}
                {text("End year (expected finish year if still in progress)", e2.endYear, (v) =>
                  set({ education: d.education.map((x, k) => (k === i ? { ...x, endYear: v } : x)) }), { placeholder: "2024", inputMode: "numeric" })}
                <label style={{ display: "block" }}>
                  <input type="checkbox" checked={e2.completed}
                    onChange={(e) => set({ education: d.education.map((x, k) => (k === i ? { ...x, completed: e.target.checked } : x)) })} />{" "}
                  Completed
                </label>
                <button type="button" className="gbtn alt" onClick={() =>
                  set({ education: d.education.filter((_, k) => k !== i) })}>Remove education</button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                set({ education: [...d.education, { school: "", credential: "", startYear: "", endYear: "", completed: false }] })}>
                + Add education
              </button>
            </p>
          </>
        );
      case "certifications":
        return (
          <>
            <label style={{ display: "block", marginTop: 8 }}>
              <input type="checkbox" checked={d.certsNone}
                onChange={(e) => set({ certsNone: e.target.checked })} />{" "}
              I don&apos;t hold any certifications yet
            </label>
            {d.certifications.map((c, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {text("Certification", c.name, (v) =>
                  set({ certifications: d.certifications.map((x, k) => (k === i ? { ...x, name: v } : x)) }))}
                {text("Issuing body", c.issuer, (v) =>
                  set({ certifications: d.certifications.map((x, k) => (k === i ? { ...x, issuer: v } : x)) }))}
                {text("Credential number", c.number, (v) =>
                  set({ certifications: d.certifications.map((x, k) => (k === i ? { ...x, number: v } : x)) }),
                  { autoComplete: "off", autoCapitalize: "none", spellCheck: false, autoCorrect: "off" })}
                {text("Expiry (YYYY-MM)", c.expiry, (v) =>
                  set({ certifications: d.certifications.map((x, k) => (k === i ? { ...x, expiry: v } : x)) }), { type: "month" })}
                <button type="button" className="gbtn alt" onClick={() =>
                  set({ certifications: d.certifications.filter((_, k) => k !== i) })}>Remove certification</button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                set({ certifications: [...d.certifications, { name: "", issuer: "", number: "", expiry: "" }] })}>
                + Add a certification
              </button>
            </p>
          </>
        );
      case "references":
        return (
          <>
            {d.references.map((r, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                {text("Name", r.name, (v) =>
                  set({ references: d.references.map((x, k) => (k === i ? { ...x, name: v } : x)) }), { autoComplete: "off" })}
                {text("Relationship", r.relationship, (v) =>
                  set({ references: d.references.map((x, k) => (k === i ? { ...x, relationship: v } : x)) }),
                  { placeholder: "e.g. Shift captain, FTO, instructor" })}
                {text("Years known", r.yearsKnown, (v) =>
                  set({ references: d.references.map((x, k) => (k === i ? { ...x, yearsKnown: v } : x)) }), { inputMode: "numeric" })}
                {text("Phone", r.phone, (v) =>
                  set({ references: d.references.map((x, k) => (k === i ? { ...x, phone: v } : x)) }), { type: "tel", autoComplete: "off", inputMode: "tel" })}
                {text("Email", r.email, (v) =>
                  set({ references: d.references.map((x, k) => (k === i ? { ...x, email: v } : x)) }), { type: "email", autoComplete: "off", inputMode: "email", autoCapitalize: "none", spellCheck: false, autoCorrect: "off" })}
                <button type="button" className="gbtn alt" onClick={() =>
                  set({ references: d.references.filter((_, k) => k !== i) })}>Remove reference</button>
              </div>
            ))}
            <p style={{ marginTop: 12 }}>
              <button type="button" className="gbtn" onClick={() =>
                set({ references: [...d.references, { name: "", relationship: "", yearsKnown: "", phone: "", email: "" }] })}>
                + Add a reference
              </button>
            </p>
          </>
        );
      case "disclosures":
        return (
          <>
            {DISCLOSURE_AREAS.map((a) => {
              const entry =
                d.disclosures.find((x) => x.area === a.id) ??
                { area: a.id, state: "unanswered" as const, summary: "", explanation: "" };
              const setEntry = (patch: Partial<typeof entry>) =>
                set({
                  disclosures: d.disclosures.some((x) => x.area === a.id)
                    ? d.disclosures.map((x) => (x.area === a.id ? { ...x, ...patch } : x))
                    : [...d.disclosures, { ...entry, ...patch }],
                });
              return (
                <div key={a.id} style={{ marginTop: 14 }}>
                  <h4 style={{ marginBottom: 6 }}>{a.title}</h4>
                  <p className="cite">{a.prompt}</p>
                  <p className="cite" style={{ marginTop: 4 }}>{a.guidance}</p>
                  <div className="field">
                    <label>
                      Your answer
                      <select
                        value={entry.state}
                        onChange={(e) =>
                          setEntry({ state: e.target.value as typeof entry.state })}
                      >
                        <option value="unanswered">— unanswered —</option>
                        <option value="none">None — nothing to disclose</option>
                        <option value="disclosed">Disclosed — explained below</option>
                      </select>
                    </label>
                  </div>
                  {entry.state === "disclosed" && (
                    <>
                      {area("Summary — what it is, briefly", entry.summary, (v) => setEntry({ summary: v }), { rows: 2 })}
                      {area("Explanation — what happened, what's different now, who can confirm it", entry.explanation, (v) => setEntry({ explanation: v }), { rows: 4 })}
                    </>
                  )}
                </div>
              );
            })}
          </>
        );
      case "other":
        return (
          <>
            {area("Anything else an investigator should hear from you first", d.otherInfo, (v) =>
              set({ otherInfo: v }), { rows: 5 })}
            <label style={{ display: "block", marginTop: 8 }}>
              <input type="checkbox" checked={d.nothingFurther}
                onChange={(e) => set({ nothingFurther: e.target.checked })} />{" "}
              Nothing further — I have nothing else to add here
            </label>
          </>
        );
      case "documents":
        return (
          <>
            <p className="cite">
              Gathered means you have it in hand — copies stay with you. Documents are never
              uploaded to the Desk.
            </p>
            {PACKET_DOCUMENTS.map((docItem) => (
              <div key={docItem.id} style={{ marginTop: 10 }}>
                <label style={{ display: "block" }}>
                  <input type="checkbox" checked={d.documents[docItem.id] === true}
                    onChange={(e) => set({ documents: { ...d.documents, [docItem.id]: e.target.checked } })} />{" "}
                  <b>{docItem.label}</b>
                </label>
                {docItem.note && <p className="cite" style={{ marginLeft: 24 }}>{docItem.note}</p>}
              </div>
            ))}
          </>
        );
      default:
        return null;
    }
  };

  const findings = result ? [...result.report.findings, ...result.cross] : [];

  return (
    <>
      {accessAlert}
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Background Packet Builder</span></li>
        </ol>
      </nav>
      <section>
        <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>🗂️ Background Packet Builder</h1>
        <p className="lede">
          Your real personal-history packet, organized section by section — the spine of the
          whole stage: <b>disclosure beats discovery.</b>
        </p>
        <div className="card" style={{ marginTop: 14 }}>
          <span className="status">Private by design</span>
          <p style={{ marginTop: 8 }}>
            This draft stays on your device until you tap Save. Saved, it lives only in your
            private account — never scored, never shared, and never shown to the game or to
            any department. We never ask for Social Security numbers, license numbers, or
            account numbers.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        {PACKET_SECTIONS.map((s, idx) => (
          <div className="card" key={s.id} style={idx > 0 ? { marginTop: 18 } : undefined}>
            <span className="status">{s.kicker}</span>
            <h3 style={{ marginTop: 8 }}>{s.title}</h3>
            {s.guidance.map((g, i) => (
              <p key={i} className="cite" style={{ marginTop: 6 }}>{g}</p>
            ))}
            <div style={{ marginTop: 10 }}>{sectionBody(s.id)}</div>
          </div>
        ))}
      </section>

      <div
        style={{
          position: "sticky",
          bottom: 0,
          background: "var(--paper, #fff)",
          borderTop: "2px solid var(--line, #ddd)",
          padding: "12px 0",
          zIndex: 5,
        }}
      >
        <p style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: 0 }}>
          <button type="button" className="btn" disabled={busy} onClick={() => void onSave()} aria-busy={busy}>
            {busy ? "Working…" : "Save packet"}
          </button><span role="status" className="sr-only">{busy ? "Working…" : ""}</span>
          <button type="button" className="btn alt" disabled={checkBusy} onClick={() => void onCheck()} aria-busy={checkBusy}>
            {checkBusy ? "Checking…" : "Run the checks"}
          </button><span role="status" className="sr-only">{checkBusy ? "Checking…" : ""}</span>
          <button type="button" className="gbtn alt" disabled={busy} aria-busy={busy} onClick={() => void onDelete()}>
            Delete packet
          </button>
        </p>
        <p role="status" style={msg?.ok ? { marginTop: 8, color: "var(--ok, #2F6B2F)" } : { margin: 0 }}>
          {msg?.ok ? msg.text : ""}
        </p>
        <p role="alert" style={msg && !msg.ok ? { marginTop: 8, color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>
          {msg && !msg.ok ? msg.text : ""}
        </p>
      </div>

      {result && (
        <section style={{ paddingTop: 24 }} aria-live="polite">
          <div className="card" style={{ borderWidth: 2 }}>
            <span className="status">Before you file — preparation findings</span>
            <h2 style={{ fontSize: "1.8rem", margin: "8px 0" }}>
              {result.report.completeness.complete} of {result.report.completeness.total} sections complete
            </h2>
            <p style={{ color: "var(--slate)", maxWidth: 720 }}>
              Completeness is a count of sections accounted for — present, or explicitly
              answered “none.” It is not a score and not a prediction about any process.
              The document checklist is tracked separately, below.
            </p>
            <ul style={{ marginLeft: 18, marginTop: 10 }}>
              {result.report.sections.map((s) => (
                <li key={s.section} style={{ marginTop: 4 }}>
                  <b>{PACKET_SECTIONS.find((x) => x.id === s.section)?.title ?? s.section}:</b>{" "}
                  {s.state === "complete"
                    ? "complete"
                    : s.state === "started"
                      ? "started — not yet complete"
                      : "not yet started"}
                  {s.state !== "complete" && s.missing.length > 0 && (
                    <> — missing: {s.missing.join(", ")}</>
                  )}
                </li>
              ))}
            </ul>
            {SEVERITY_ORDER.map(({ key, label }) => {
              const group = findings.filter((f) => f.severity === key);
              if (group.length === 0) return null;
              return (
                <div key={key} style={{ marginTop: 16 }}>
                  <h3>{label}</h3>
                  <ul style={{ marginLeft: 18 }}>
                    {group.map((f, i) => (
                      <li key={i} style={{ marginTop: 6 }}>{f.text}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
            {findings.length === 0 && (
              <p style={{ marginTop: 12 }}>
                No findings — every section is accounted for and nothing contradicts anything
                else we could check. That is the shape a packet should be in before it files.
                It still isn&apos;t a promise about any real process: every department runs
                its own.
              </p>
            )}
          </div>

          <div className="card" style={{ marginTop: 18 }}>
            <span className="status">Your packet worksheet</span>
            <p className="cite" style={{ marginTop: 6 }}>
              Your own answers, assembled in packet order, with the findings as a before-you-file
              list. It renders from your data, in your browser — and it stays here, in your
              account, to work from on screen. (Boundary, Oct 20, 2026: everything but the
              member-built resume stays in-portal, so the worksheet has no print path.)
            </p>
            <pre style={{ whiteSpace: "pre-wrap", marginTop: 12, fontSize: ".92rem" }}>
              {result.worksheet}
            </pre>
          </div>
        </section>
      )}

      <section style={{ paddingTop: 24 }}>
        <p style={{ color: "var(--slate)", maxWidth: 720 }}>
          <b>Departments decide; we organize.</b> This builder prepares your packet — it is
          not a background investigation, not legal advice, and no department outcome is
          promised or implied. Questions about a specific record belong to a lawyer in your
          jurisdiction.
        </p>
        <p className="sample-cta">
          <Link href="/profile/practice-application">📝 Practice application — judged &amp; corrected →</Link>
        </p>
        <p className="sample-cta">
          <Link href="/profile/success/hiring-road/background-investigation">🕵️ The Background room →</Link>
        </p>
        <p className="sample-cta">
          <Link href="/profile">👤 Back to My Career →</Link>
        </p>
      </section>
    </>
  );
}
