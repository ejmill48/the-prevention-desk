"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  APPLICATION_STATUSES,
  GOAL_CERTS,
  GOAL_STATES,
  GOAL_TYPES,
  KNOWN_CREDENTIALS,
  SERVICE_TYPES_DRAFT,
  SERVICE_YEAR_BANDS_DRAFT,
  STORY_PROMPTS_DRAFT,
  applicationStatusLabel,
  credentialLabel,
  goalPaceFact,
  walletState,
  type Goal,
  type Story,
} from "@/lib/career-record";
import { CERTS } from "@/lib/certs";
import type { CertSlug } from "@/lib/types";
import { daysUntil, reminderState, todayLocalStr } from "@/lib/memberdata";
import type { MemberApplicationEntry, MemberDateEntry } from "@/lib/types";
import { LoadingShape } from "@/components/LoadingDoor";

/**
 * Professional Record (Package 5 P2; Profile Enrichment Exploration
 * E2/E3/E6/E7(a)) — the member's story, goal, Cert Wallet, training
 * dates, and application log, in one private section placed after
 * the service record (DeskMarks) per the plug-in contract.
 *
 * Honesty posture, printed on the blocks and kept in the styling:
 *  - Story and goal are the member's own words and declared states,
 *    labeled as declared — never Desk-measured, never in Desk Marks
 *    styling.
 *  - Wallet entries are SELF-REPORTED on every entry. The list is a
 *    plain log — no seal, no badge, no credential-card styling —
 *    because a wallet that looks like an issued credential would
 *    imply a verification the Desk has not done.
 *  - "Not selected" is a neutral state in the application log.
 *  - Everything here is private row data under ED-10 separation:
 *    it is read by no entitlement gate, Bridge, or department view.
 */
export default function ProfessionalRecord() {
  const today = todayLocalStr();
  const [story, setStory] = useState<Story | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [savedGoal, setSavedGoal] = useState<Goal | null>(null);
  const [dates, setDates] = useState<MemberDateEntry[] | null>(null);
  const [applications, setApplications] = useState<MemberApplicationEntry[] | null>(null);

  const [storyMsg, setStoryMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [goalMsg, setGoalMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [walletMsg, setWalletMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [trainingMsg, setTrainingMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [appMsg, setAppMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState("");

  // Wallet add form
  const [credKey, setCredKey] = useState("nfpa-cfi-1030");
  const [credName, setCredName] = useState("");
  const [issuer, setIssuer] = useState("");
  const [credentialNumber, setCredentialNumber] = useState("");
  const [issuedDate, setIssuedDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");

  // Training add form
  const [trainingName, setTrainingName] = useState("");
  const [trainingDate, setTrainingDate] = useState("");

  // Application form (add + edit share one form)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [appliedDate, setAppliedDate] = useState("");
  const [appStatus, setAppStatus] = useState("applied");
  const [nextStep, setNextStep] = useState("");
  const [appNotes, setAppNotes] = useState("");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/member/record");
        if (res.ok) {
          const data = (await res.json()) as { story: Story; goal: Goal };
          if (!cancelled) {
            setStory(data.story);
            setGoal(data.goal);
            setSavedGoal(data.goal);
          }
        } else if (!cancelled) {
          setStory({ started: "", now: "", headed: "", why: "", serviceType: null, serviceYearsBand: null });
          setGoal({ type: null, cert: null, statement: "", date: null, state: null });
        }
      } catch {
        if (!cancelled) {
          setStory({ started: "", now: "", headed: "", why: "", serviceType: null, serviceYearsBand: null });
          setGoal({ type: null, cert: null, statement: "", date: null, state: null });
        }
      }
      try {
        const res = await fetch("/api/member/dates");
        if (res.ok) {
          const data = (await res.json()) as { dates: MemberDateEntry[] };
          if (!cancelled) setDates(data.dates);
        } else if (!cancelled) setDates([]);
      } catch {
        if (!cancelled) setDates([]);
      }
      try {
        const res = await fetch("/api/member/applications");
        if (res.ok) {
          const data = (await res.json()) as { applications: MemberApplicationEntry[] };
          if (!cancelled) setApplications(data.applications);
        } else if (!cancelled) setApplications([]);
      } catch {
        if (!cancelled) setApplications([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const fmt = (iso: string) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  const fmtMonth = (iso: string) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  async function onSaveStory(e: React.FormEvent) {
    e.preventDefault();
    if (!story) return;
    setBusy("story");
    setStoryMsg(null);
    try {
      const res = await fetch("/api/member/record", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ story }),
      });
      const data = (await res.json()) as { story?: Story; error?: string };
      if (!res.ok || !data.story) throw new Error(data.error ?? "save failed");
      setStory(data.story);
      setStoryMsg({ ok: true, text: "Saved — your story is up to date." });
    } catch {
      setStoryMsg({ ok: false, text: "That story didn't save — try again." });
    } finally {
      setBusy("");
    }
  }

  async function onSaveGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!goal) return;
    setBusy("goal");
    setGoalMsg(null);
    try {
      const res = await fetch("/api/member/record", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal }),
      });
      const data = (await res.json()) as { goal?: Goal; error?: string };
      if (!res.ok || !data.goal) throw new Error(data.error ?? "save failed");
      setGoal(data.goal);
      setSavedGoal(data.goal);
      setGoalMsg({ ok: true, text: "Saved — your goal is up to date." });
    } catch {
      setGoalMsg({ ok: false, text: "That goal didn't save — try again." });
    } finally {
      setBusy("");
    }
  }

  async function onAddCredential(e: React.FormEvent) {
    e.preventDefault();
    setBusy("wallet");
    setWalletMsg(null);
    try {
      const res = await fetch("/api/member/dates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentialKey: credKey,
          name: credName,
          issuer,
          credentialNumber,
          issuedDate: issuedDate || undefined,
          kind: "certification",
          date: expiryDate,
        }),
      });
      const data = (await res.json()) as { entry?: MemberDateEntry; error?: string };
      if (!res.ok || !data.entry) throw new Error(data.error ?? "save failed");
      setDates((prev) => [...(prev ?? []), data.entry!].sort((a, b) => a.date.localeCompare(b.date)));
      setCredName("");
      setIssuer("");
      setCredentialNumber("");
      setIssuedDate("");
      setExpiryDate("");
      setWalletMsg({ ok: true, text: "Added to your Cert Wallet." });
    } catch {
      setWalletMsg({ ok: false, text: "That credential didn't save — try again." });
    } finally {
      setBusy("");
    }
  }

  async function onAddTraining(e: React.FormEvent) {
    e.preventDefault();
    setBusy("training");
    setTrainingMsg(null);
    try {
      const res = await fetch("/api/member/dates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trainingName, kind: "training", date: trainingDate }),
      });
      const data = (await res.json()) as { entry?: MemberDateEntry; error?: string };
      if (!res.ok || !data.entry) throw new Error(data.error ?? "save failed");
      setDates((prev) => [...(prev ?? []), data.entry!].sort((a, b) => a.date.localeCompare(b.date)));
      setTrainingName("");
      setTrainingDate("");
      setTrainingMsg({ ok: true, text: "Added to your training dates." });
    } catch {
      setTrainingMsg({ ok: false, text: "That date didn't save — try again." });
    } finally {
      setBusy("");
    }
  }

  async function onDeleteDate(entry: MemberDateEntry) {
    try {
      const res = await fetch(`/api/member/dates?id=${encodeURIComponent(entry.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("delete failed");
      setDates((prev) => (prev ?? []).filter((d) => d.id !== entry.id));
    } catch {
      setWalletMsg({ ok: false, text: "That entry didn't come off — try again." });
    }
  }

  function startEditApp(a: MemberApplicationEntry) {
    setEditingId(a.id);
    setDepartment(a.department);
    setPosition(a.position);
    setAppliedDate(a.appliedDate ?? "");
    setAppStatus(a.status);
    setNextStep(a.nextStep);
    setAppNotes(a.notes);
    setAppMsg(null);
  }

  function resetAppForm() {
    setEditingId(null);
    setDepartment("");
    setPosition("");
    setAppliedDate("");
    setAppStatus("applied");
    setNextStep("");
    setAppNotes("");
  }

  async function onSaveApplication(e: React.FormEvent) {
    e.preventDefault();
    setBusy("app");
    setAppMsg(null);
    const payload = {
      department,
      position,
      appliedDate: appliedDate || null,
      status: appStatus,
      nextStep,
      notes: appNotes,
    };
    try {
      const res = await fetch("/api/member/applications", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...payload } : payload),
      });
      const data = (await res.json()) as { entry?: MemberApplicationEntry; error?: string };
      if (!res.ok || !data.entry) throw new Error(data.error ?? "save failed");
      setApplications((prev) => {
        const rest = (prev ?? []).filter((a) => a.id !== data.entry!.id);
        return [...rest, data.entry!];
      });
      resetAppForm();
      setAppMsg({ ok: true, text: "Saved — your application log is up to date." });
    } catch {
      setAppMsg({ ok: false, text: "That application didn't save — try again." });
    } finally {
      setBusy("");
    }
  }

  async function onDeleteApplication(a: MemberApplicationEntry) {
    try {
      const res = await fetch(`/api/member/applications?id=${encodeURIComponent(a.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("delete failed");
      setApplications((prev) => (prev ?? []).filter((x) => x.id !== a.id));
      if (editingId === a.id) resetAppForm();
    } catch {
      setAppMsg({ ok: false, text: "That application didn't come off — try again." });
    }
  }

  const walletEntries = (dates ?? []).filter((d) => d.kind === "certification");
  const trainingEntries = (dates ?? []).filter((d) => d.kind === "training");
  const pace = savedGoal ? goalPaceFact(savedGoal, today) : null;
  const hasNotSelected = (applications ?? []).some((a) => a.status === "not-selected");

  return (
    <>
      {/* Story */}
      <div className="card" style={{ marginTop: 24 }}>
        <span className="status">Your story</span>
        <h3>📖 Your story</h3>
        <p className="cite" style={{ marginTop: 6 }}>
          This is yours. The Desk doesn&apos;t rank, recommend, or judge from it.
        </p>
        {story === null ? (
          <div style={{ marginTop: 10 }}>
            <LoadingShape shape="lines" note="Stand by — loading your story…" />
          </div>
        ) : (
          <form aria-label="Your story" onSubmit={onSaveStory} style={{ marginTop: 12 }}>
            {STORY_PROMPTS_DRAFT.map((p) => (
              <div className="field" key={p.key}>
                <label htmlFor={`story-${p.key}`}>
                  {p.label} — {p.prompt}
                </label>
                <textarea
                  id={`story-${p.key}`} name={`story-${p.key}`}
                  value={story[p.key]}
                  onChange={(e) => setStory({ ...story, [p.key]: e.target.value })}
                  maxLength={280}
                  rows={2}
                />
              </div>
            ))}
            <div className="field">
              <label htmlFor="story-service-type">Service type</label>
              <select
                id="story-service-type" name="story-service-type"
                value={story.serviceType ?? ""}
                onChange={(e) => setStory({ ...story, serviceType: e.target.value || null })}
              >
                <option value="">Not set</option>
                {SERVICE_TYPES_DRAFT.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="story-years-band">Years in service</label>
              <select
                id="story-years-band" name="story-years-band"
                value={story.serviceYearsBand ?? ""}
                onChange={(e) => setStory({ ...story, serviceYearsBand: e.target.value || null })}
              >
                <option value="">Not set</option>
                {SERVICE_YEAR_BANDS_DRAFT.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
            {storyMsg && <p className={storyMsg.ok ? "form-ok" : "form-error"} role={storyMsg.ok ? "status" : "alert"}>{storyMsg.text}</p>}
            <button type="submit" className="gbtn" disabled={busy === "story"} aria-busy={busy === "story"}>
              {busy === "story" ? "Saving…" : "Save your story"}
            </button><span role="status" className="sr-only">{busy === "story" ? "Saving…" : ""}</span>
          </form>
        )}
      </div>

      {/* Goal */}
      <div className="card" style={{ marginTop: 24 }}>
        <span className="status">Your goal</span>
        <h3>🎯 Your goal</h3>
        <p className="cite" style={{ marginTop: 6 }}>
          Your goal, in your words — declared by you. The Desk prints the date count only.
        </p>
        {savedGoal?.state === "reached" && (
          <p style={{ marginTop: 10 }}>
            Goal reached —{" "}
            {[savedGoal.statement || GOAL_TYPES.find((t) => t.value === savedGoal.type)?.label || "Your goal",
              savedGoal.cert && savedGoal.cert in CERTS
                ? CERTS[savedGoal.cert as CertSlug].short
                : null,
              savedGoal.date ? fmtMonth(savedGoal.date) : null]
              .filter(Boolean)
              .join(", ")}{" "}
            · declared by you
          </p>
        )}
        {pace && savedGoal?.state !== "reached" && <p style={{ marginTop: 10 }}>{pace}</p>}
        {goal === null ? (
          <div style={{ marginTop: 10 }}>
            <LoadingShape shape="lines" note="Stand by — loading your goal…" />
          </div>
        ) : (
          <form aria-label="Your goal" onSubmit={onSaveGoal} style={{ marginTop: 12 }}>
            <div className="field">
              <label htmlFor="goal-type">Goal type</label>
              <select
                id="goal-type" name="goal-type"
                value={goal.type ?? ""}
                onChange={(e) =>
                  setGoal({ ...goal, type: (e.target.value || null) as Goal["type"] })
                }
              >
                <option value="">Not set</option>
                {GOAL_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="goal-cert">Linked certification</label>
              <select
                id="goal-cert" name="goal-cert"
                value={goal.cert ?? ""}
                onChange={(e) => setGoal({ ...goal, cert: e.target.value || null })}
              >
                <option value="">None</option>
                {GOAL_CERTS.map((slug) => (
                  <option key={slug} value={slug}>
                    {CERTS[slug as CertSlug].short}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="goal-statement">Your goal, in your words</label>
              <input
                id="goal-statement" name="goal-statement"
                type="text" enterKeyHint="next"
                value={goal.statement}
                onChange={(e) => setGoal({ ...goal, statement: e.target.value })}
                maxLength={140}
                placeholder="e.g. Pass FI-II by March"
              />
            </div>
            <div className="field">
              <label htmlFor="goal-date">Goal date</label>
              <input
                id="goal-date" name="goal-date"
                type="date"
                value={goal.date ?? ""}
                onChange={(e) => setGoal({ ...goal, date: e.target.value || null })}
              />
            </div>
            <div className="field">
              <label htmlFor="goal-state">Goal state — declared by you</label>
              <select
                id="goal-state" name="goal-state"
                value={goal.state ?? "working-on-it"}
                onChange={(e) => setGoal({ ...goal, state: e.target.value as Goal["state"] })}
              >
                {GOAL_STATES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            {goalMsg && <p className={goalMsg.ok ? "form-ok" : "form-error"} role={goalMsg.ok ? "status" : "alert"}>{goalMsg.text}</p>}
            <button type="submit" className="gbtn" disabled={busy === "goal"} aria-busy={busy === "goal"}>
              {busy === "goal" ? "Saving…" : "Save your goal"}
            </button><span role="status" className="sr-only">{busy === "goal" ? "Saving…" : ""}</span>
          </form>
        )}
      </div>

      {/* Cert Wallet */}
      <div className="card" style={{ marginTop: 24 }}>
        <span className="status">Cert Wallet</span>
        <h3>🪪 Cert Wallet — your certifications</h3>
        <p className="cite" style={{ marginTop: 6 }}>
          Self-reported — the Desk hasn&apos;t verified these. The Desk tracks and reminds; it
          never certifies.
        </p>
        {dates === null ? (
          <div style={{ marginTop: 10 }}>
            <LoadingShape shape="lines" note="Stand by — loading your Cert Wallet…" />
          </div>
        ) : walletEntries.length === 0 ? (
          <p style={{ marginTop: 10 }}>
            No certifications logged yet. Add one below — credential, issuing body, and when
            your cert expires — and the Desk flags it here as the date approaches.
          </p>
        ) : (
          <ul className="includes" style={{ marginLeft: 18, marginTop: 10 }}>
            {walletEntries.map((entry) => {
              const state = walletState(entry.date, today);
              const label = credentialLabel(entry.credentialKey);
              return (
                <li key={entry.id}>
                  <b>{entry.name}</b> <span className="cite">Self-reported</span>
                  <br />
                  <span className="cite">
                    {label && label !== entry.name ? `${label} · ` : ""}
                    {entry.issuer ? `Issued by ${entry.issuer} · ` : ""}
                    {entry.credentialNumber ? `Credential number ${entry.credentialNumber} · ` : ""}
                    {entry.issuedDate ? `Issued ${fmt(entry.issuedDate)} · ` : ""}
                    Cert expiry: expires {fmt(entry.date)}
                  </span>{" "}
                  <span className="status">
                    {state === "current"
                      ? "Current"
                      : state === "expiring"
                        ? "Expiring within 90 days"
                        : "Lapsed"}
                  </span>{" "}
                  <button
                    type="button"
                    className="gbtn alt"
                    onClick={() => void onDeleteDate(entry)}
                    aria-label={`Remove ${entry.name}`}
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <form aria-label="Add a credential" onSubmit={onAddCredential} style={{ marginTop: 14 }}>
          <div className="field">
            <label htmlFor="wallet-credential">Credential</label>
            <select
              id="wallet-credential" name="wallet-credential"
              value={credKey}
              onChange={(e) => setCredKey(e.target.value)}
            >
              {KNOWN_CREDENTIALS.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="wallet-name">Credential name (for “Other”, or to name it your way)</label>
            <input
              id="wallet-name" name="wallet-name"
              type="text" enterKeyHint="next"
              value={credName}
              onChange={(e) => setCredName(e.target.value)}
              maxLength={80}
              placeholder={credKey === "other" ? "Name the credential" : "Optional — the list name is used if blank"}
            />
          </div>
          <div className="field">
            <label htmlFor="wallet-issuer">Issuing body</label>
            <input
              id="wallet-issuer" name="wallet-issuer"
              type="text" enterKeyHint="next"
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              maxLength={80}
            />
          </div>
          <div className="field">
            <label htmlFor="wallet-number">Credential number</label>
            <input
              id="wallet-number" name="wallet-number"
              type="text" enterKeyHint="next"
              autoComplete="off" autoCapitalize="none" spellCheck={false} autoCorrect="off"
              value={credentialNumber}
              onChange={(e) => setCredentialNumber(e.target.value)}
              maxLength={64}
            />
          </div>
          <div className="field">
            <label htmlFor="wallet-issued">Issued date</label>
            <input
              id="wallet-issued" name="wallet-issued"
              type="date"
              value={issuedDate}
              onChange={(e) => setIssuedDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="wallet-expiry">Expiry date — when your cert expires</label>
            <input
              id="wallet-expiry" name="wallet-expiry"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              required
            />
          </div>
          {walletMsg && <p className={walletMsg.ok ? "form-ok" : "form-error"} role={walletMsg.ok ? "status" : "alert"}>{walletMsg.text}</p>}
          <button type="submit" className="gbtn" disabled={busy === "wallet"} aria-busy={busy === "wallet"}>
            {busy === "wallet" ? "Adding…" : "Add to my Cert Wallet"}
          </button><span role="status" className="sr-only">{busy === "wallet" ? "Adding…" : ""}</span>
        </form>

        <h4 style={{ marginTop: 22 }}>Training dates</h4>
        {dates === null ? null : trainingEntries.length === 0 ? (
          <p className="cite" style={{ marginTop: 6 }}>
            No training dates yet. Add a training date you&apos;re aiming at — anything within
            30 days gets flagged here.
          </p>
        ) : (
          <ul className="includes" style={{ marginLeft: 18, marginTop: 8 }}>
            {trainingEntries.map((entry) => {
              const state = reminderState(entry.date, today);
              const d = daysUntil(entry.date, today);
              return (
                <li key={entry.id}>
                  <b>{entry.name}</b>{" "}
                  <span className="cite">
                    training · {fmt(entry.date)}
                    {state === "soon" && (
                      <> · 🔔 {d === 0 ? "today" : `in ${d} day${d === 1 ? "" : "s"}`}</>
                    )}
                    {state === "past" && " · that date has passed"}
                  </span>{" "}
                  <button
                    type="button"
                    className="gbtn alt"
                    onClick={() => void onDeleteDate(entry)}
                    aria-label={`Remove ${entry.name}`}
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <form aria-label="Add a training date" onSubmit={onAddTraining} style={{ marginTop: 12 }}>
          <div className="field">
            <label htmlFor="training-name">Training date</label>
            <input
              id="training-name" name="training-name"
              type="text" enterKeyHint="next"
              value={trainingName}
              onChange={(e) => setTrainingName(e.target.value)}
              maxLength={80}
              placeholder="e.g. Academy drill night"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="training-date">Date</label>
            <input
              id="training-date" name="training-date"
              type="date"
              value={trainingDate}
              onChange={(e) => setTrainingDate(e.target.value)}
              required
            />
          </div>
          {trainingMsg && (
            <p className={trainingMsg.ok ? "form-ok" : "form-error"} role={trainingMsg.ok ? "status" : "alert"}>{trainingMsg.text}</p>
          )}
          <button type="submit" className="gbtn" disabled={busy === "training"} aria-busy={busy === "training"}>
            {busy === "training" ? "Adding…" : "Add a training date"}
          </button><span role="status" className="sr-only">{busy === "training" ? "Adding…" : ""}</span>
        </form>
      </div>

      {/* Applications */}
      <div className="card" style={{ marginTop: 24 }}>
        <span className="status">Applications</span>
        <h3>🗂️ Applications — your application log</h3>
        <p className="cite" style={{ marginTop: 6 }}>
          A private log of your applications — department, stage, and next step. Only you see
          it.
        </p>
        {applications === null ? (
          <div style={{ marginTop: 10 }}>
            <LoadingShape shape="lines" note="Stand by — loading your application log…" />
          </div>
        ) : applications.length === 0 ? (
          <p style={{ marginTop: 10 }}>No applications logged yet. Log an application below.</p>
        ) : (
          <ul className="includes" style={{ marginLeft: 18, marginTop: 10 }}>
            {applications.map((a) => (
              <li key={a.id}>
                <b>{a.department}</b>
                {a.position ? ` — ${a.position}` : ""}
                <br />
                <span className="cite">
                  Status: {applicationStatusLabel(a.status)}
                  {a.appliedDate ? ` · Applied ${fmt(a.appliedDate)}` : ""}
                  {a.nextStep ? ` · Next step: ${a.nextStep}` : ""}
                </span>
                {a.notes && (
                  <>
                    <br />
                    <span className="cite">Private notes: {a.notes}</span>
                  </>
                )}{" "}
                <button
                  type="button"
                  className="gbtn alt"
                  onClick={() => startEditApp(a)}
                  aria-label={`Edit ${a.department}`}
                >
                  Edit
                </button>{" "}
                <button
                  type="button"
                  className="gbtn alt"
                  onClick={() => void onDeleteApplication(a)}
                  aria-label={`Remove ${a.department}`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        {hasNotSelected && (
          <p className="cite" style={{ marginTop: 10 }}>
            A not-selected row closes that run — the road continues.{" "}
            <Link href="/profile/success/hiring-road">The Road In — next steps →</Link>
          </p>
        )}
        <form aria-label="Application log entry" onSubmit={onSaveApplication} style={{ marginTop: 14 }}>
          <h4>{editingId ? "Edit this application" : "Log an application"}</h4>
          <div className="field">
            <label htmlFor="app-department">Department</label>
            <input
              id="app-department" name="app-department"
              type="text" enterKeyHint="next"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              maxLength={120}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="app-position">Position</label>
            <input
              id="app-position" name="app-position"
              type="text" enterKeyHint="next"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              maxLength={120}
            />
          </div>
          <div className="field">
            <label htmlFor="app-applied-date">Applied date</label>
            <input
              id="app-applied-date" name="app-applied-date"
              type="date"
              value={appliedDate}
              onChange={(e) => setAppliedDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="app-status">Status</label>
            <select
              id="app-status" name="app-status"
              value={appStatus}
              onChange={(e) => setAppStatus(e.target.value)}
            >
              {APPLICATION_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="app-next-step">Next step</label>
            <input
              id="app-next-step" name="app-next-step"
              type="text" enterKeyHint="next"
              value={nextStep}
              onChange={(e) => setNextStep(e.target.value)}
              maxLength={140}
              placeholder="e.g. Panel prep — Thursday"
            />
          </div>
          <div className="field">
            <label htmlFor="app-notes">Private notes</label>
            <textarea
              id="app-notes" name="app-notes"
              value={appNotes}
              onChange={(e) => setAppNotes(e.target.value)}
              maxLength={1000}
              rows={3}
            />
          </div>
          {appMsg && <p className={appMsg.ok ? "form-ok" : "form-error"} role={appMsg.ok ? "status" : "alert"}>{appMsg.text}</p>}
          <button type="submit" className="gbtn" disabled={busy === "app"} aria-busy={busy === "app"}>
            {busy === "app" ? "Saving…" : editingId ? "Save this application" : "Log an application"}
          </button><span role="status" className="sr-only">{busy === "app" ? "Saving…" : ""}</span>
          {editingId && (
            <button
              type="button"
              className="gbtn alt"
              onClick={resetAppForm}
              style={{ marginLeft: 10 }}
            >
              Cancel edit
            </button>
          )}
        </form>
      </div>
    </>
  );
}
