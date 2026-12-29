"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
  // CX3a A1: a failed load never wears blank/empty — each region
  // keeps its own load-error face with retry, and no editable blank
  // story/goal (or zero-copy) is ever presented on failure.
  const [recordError, setRecordError] = useState(false);
  const [datesError, setDatesError] = useState(false);
  const [appsError, setAppsError] = useState(false);
  // CX3a fail-open cure: per-region read state, independent of
  // whether data was ever loaded. A region whose last read failed
  // (or whose refresh is unresolved) is fenced — no mutation in
  // controls or handlers — until a fresh successful read. Error
  // words clear only on that success, never when retry starts.
  const [recordState, setRecordState] = useState<"loading" | "ready" | "error">("loading");
  const [datesState, setDatesState] = useState<"loading" | "ready" | "error">("loading");
  const [appsState, setAppsState] = useState<"loading" | "ready" | "error">("loading");
  // Typed-but-unsubmitted story/goal edits survive an outage: a
  // healed refresh never overwrites dirty local edits.
  const storyDirtyRef = useRef(false);
  const goalDirtyRef = useRef(false);
  const [loadRound, setLoadRound] = useState(0);
  const [deletingDateId, setDeletingDateId] = useState<string | null>(null);
  const [deletingAppId, setDeletingAppId] = useState<string | null>(null);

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
            if (!storyDirtyRef.current) setStory(data.story);
            if (!goalDirtyRef.current) setGoal(data.goal);
            setSavedGoal(data.goal);
            setRecordError(false);
            setRecordState("ready");
          }
        } else if (!cancelled) { setRecordError(true); setRecordState("error"); }
      } catch {
        if (!cancelled) { setRecordError(true); setRecordState("error"); }
      }
      try {
        const res = await fetch("/api/member/dates");
        if (res.ok) {
          const data = (await res.json()) as { dates: MemberDateEntry[] };
          if (!cancelled) { setDates(data.dates); setDatesError(false); setDatesState("ready"); }
        } else if (!cancelled) { setDatesError(true); setDatesState("error"); }
      } catch {
        if (!cancelled) { setDatesError(true); setDatesState("error"); }
      }
      try {
        const res = await fetch("/api/member/applications");
        if (res.ok) {
          const data = (await res.json()) as { applications: MemberApplicationEntry[] };
          if (!cancelled) { setApplications(data.applications); setAppsError(false); setAppsState("ready"); }
        } else if (!cancelled) { setAppsError(true); setAppsState("error"); }
      } catch {
        if (!cancelled) { setAppsError(true); setAppsState("error"); }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadRound]);

  // Retry refetches every region (shared round): each region the
  // round touches enters fenced loading and exits only on its own
  // successful read — no region silently re-fails open, and error
  // words stay up until that success.
  function retryLoad() {
    setRecordState("loading");
    setDatesState("loading");
    setAppsState("loading");
    setLoadRound((r) => r + 1);
  }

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
    if (!story || recordState !== "ready") return;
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
      storyDirtyRef.current = false;
      setStoryMsg({ ok: true, text: "Saved — your story is up to date." });
    } catch {
      setStoryMsg({ ok: false, text: "That story didn't save — try again." });
    } finally {
      setBusy("");
    }
  }

  async function onSaveGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!goal || recordState !== "ready") return;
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
      goalDirtyRef.current = false;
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
    if (datesState !== "ready") return;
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
    if (datesState !== "ready") return;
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
    if (deletingDateId || datesState !== "ready") return;
    setDeletingDateId(entry.id);
    try {
      const res = await fetch(`/api/member/dates?id=${encodeURIComponent(entry.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("delete failed");
      setDates((prev) => (prev ?? []).filter((d) => d.id !== entry.id));
      // CX3a A4: delete success speaks, in its own region's container.
      if (entry.kind === "certification") setWalletMsg({ ok: true, text: `Removed ${entry.name} from your Cert Wallet.` });
      else setTrainingMsg({ ok: true, text: `Removed ${entry.name} from your training dates.` });
    } catch {
      setWalletMsg({ ok: false, text: "That entry didn't come off — try again." });
    } finally {
      setDeletingDateId(null);
    }
  }

  function startEditApp(a: MemberApplicationEntry) {
    if (appsState !== "ready") return;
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
    if (appsState !== "ready") return;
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
    if (deletingAppId || appsState !== "ready") return;
    setDeletingAppId(a.id);
    try {
      const res = await fetch(`/api/member/applications?id=${encodeURIComponent(a.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("delete failed");
      setApplications((prev) => (prev ?? []).filter((x) => x.id !== a.id));
      if (editingId === a.id) resetAppForm();
      setAppMsg({ ok: true, text: `Removed ${a.department} from your application log.` });
    } catch {
      setAppMsg({ ok: false, text: "That application didn't come off — try again." });
    } finally {
      setDeletingAppId(null);
    }
  }

  const walletEntries = (dates ?? []).filter((d) => d.kind === "certification");
  const trainingEntries = (dates ?? []).filter((d) => d.kind === "training");
  const pace = savedGoal ? goalPaceFact(savedGoal, today) : null;
  const hasNotSelected = (applications ?? []).some((a) => a.status === "not-selected");

  return (
    <>
      {/* Story */}
      <div className="card" style={{ marginTop: 24 }} aria-busy={recordState === "loading"}>
        <span className="status">Your story</span>
        <h3>📖 Your story</h3>
        <p className="cite" style={{ marginTop: 6 }}>
          This is yours. The Desk doesn&apos;t rank, recommend, or judge from it.
        </p>
        <p className={recordError ? "form-error" : undefined} role="alert" style={recordError ? { marginTop: 10 } : { margin: 0 }}>{recordError ? (story === null ? "Your story and goal didn't load — this is not a blank record, and nothing here can overwrite what you saved. Check your connection and try again." : "Your story couldn't refresh — showing your last loaded story, which may be out of date. Saving is paused until it loads again; anything you type here is kept.") : ""}</p>
        {recordError && (
          <p style={{ marginTop: 10 }}>
            <button type="button" className="gbtn alt" disabled={recordState === "loading"} aria-busy={recordState === "loading"} onClick={retryLoad}>Try loading your story again</button>
          </p>
        )}
        {story === null ? (recordError ? null : (
          <div style={{ marginTop: 10 }}>
            <LoadingShape shape="lines" note="Stand by — loading your story…" />
          </div>
        )) : (
          <form aria-label="Your story" onSubmit={onSaveStory} style={{ marginTop: 12 }}>
            {STORY_PROMPTS_DRAFT.map((p) => (
              <div className="field" key={p.key}>
                <label htmlFor={`story-${p.key}`}>
                  {p.label} — {p.prompt}
                </label>
                <textarea
                  id={`story-${p.key}`} name={`story-${p.key}`}
                  value={story[p.key]}
                  onChange={(e) => { storyDirtyRef.current = true; setStory({ ...story, [p.key]: e.target.value }); }}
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
                onChange={(e) => { storyDirtyRef.current = true; setStory({ ...story, serviceType: e.target.value || null }); }}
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
                onChange={(e) => { storyDirtyRef.current = true; setStory({ ...story, serviceYearsBand: e.target.value || null }); }}
              >
                <option value="">Not set</option>
                {SERVICE_YEAR_BANDS_DRAFT.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="form-ok" role="status" style={storyMsg?.ok ? undefined : { margin: 0 }}>{storyMsg?.ok ? storyMsg.text : ""}</p>
            <p className="form-error" role="alert" style={storyMsg && !storyMsg.ok ? undefined : { margin: 0 }}>{storyMsg && !storyMsg.ok ? storyMsg.text : ""}</p>
            <button type="submit" className="gbtn" disabled={busy === "story" || recordState !== "ready"} aria-busy={busy === "story"}>
              {busy === "story" ? "Saving…" : "Save your story"}
            </button><span role="status" className="sr-only">{busy === "story" ? "Saving…" : ""}</span>
          </form>
        )}
      </div>

      {/* Goal */}
      <div className="card" style={{ marginTop: 24 }} aria-busy={recordState === "loading"}>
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
        <p className={recordError ? "form-error" : undefined} role="alert" style={recordError ? { marginTop: 10 } : { margin: 0 }}>{recordError ? (goal === null ? "Your goal didn't load — this is not a blank goal. Try loading it again before changing anything." : "Your goal couldn't refresh — showing your last loaded goal, which may be out of date. Saving is paused until it loads again; anything you type here is kept.") : ""}</p>
        {recordError && (
          <p style={{ marginTop: 10 }}>
            <button type="button" className="gbtn alt" disabled={recordState === "loading"} aria-busy={recordState === "loading"} onClick={retryLoad}>Try loading your goal again</button>
          </p>
        )}
        {goal === null ? (recordError ? null : (
          <div style={{ marginTop: 10 }}>
            <LoadingShape shape="lines" note="Stand by — loading your goal…" />
          </div>
        )) : (
          <form aria-label="Your goal" onSubmit={onSaveGoal} style={{ marginTop: 12 }}>
            <div className="field">
              <label htmlFor="goal-type">Goal type</label>
              <select
                id="goal-type" name="goal-type"
                value={goal.type ?? ""}
                onChange={(e) =>
                  { goalDirtyRef.current = true; setGoal({ ...goal, type: (e.target.value || null) as Goal["type"] }); }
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
                onChange={(e) => { goalDirtyRef.current = true; setGoal({ ...goal, cert: e.target.value || null }); }}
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
                onChange={(e) => { goalDirtyRef.current = true; setGoal({ ...goal, statement: e.target.value }); }}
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
                onChange={(e) => { goalDirtyRef.current = true; setGoal({ ...goal, date: e.target.value || null }); }}
              />
            </div>
            <div className="field">
              <label htmlFor="goal-state">Goal state — declared by you</label>
              <select
                id="goal-state" name="goal-state"
                value={goal.state ?? "working-on-it"}
                onChange={(e) => { goalDirtyRef.current = true; setGoal({ ...goal, state: e.target.value as Goal["state"] }); }}
              >
                {GOAL_STATES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="form-ok" role="status" style={goalMsg?.ok ? undefined : { margin: 0 }}>{goalMsg?.ok ? goalMsg.text : ""}</p>
            <p className="form-error" role="alert" style={goalMsg && !goalMsg.ok ? undefined : { margin: 0 }}>{goalMsg && !goalMsg.ok ? goalMsg.text : ""}</p>
            <button type="submit" className="gbtn" disabled={busy === "goal" || recordState !== "ready"} aria-busy={busy === "goal"}>
              {busy === "goal" ? "Saving…" : "Save your goal"}
            </button><span role="status" className="sr-only">{busy === "goal" ? "Saving…" : ""}</span>
          </form>
        )}
      </div>

      {/* Cert Wallet */}
      <div className="card" style={{ marginTop: 24 }} aria-busy={datesState === "loading"}>
        <span className="status">Cert Wallet</span>
        <h3>🪪 Cert Wallet — your certifications</h3>
        <p className="cite" style={{ marginTop: 6 }}>
          Self-reported — the Desk hasn&apos;t verified these. The Desk tracks and reminds; it
          never certifies.
        </p>
        <p className={datesError ? "form-error" : undefined} role="alert" style={datesError ? { marginTop: 10 } : { margin: 0 }}>{datesError ? (dates === null ? "Your Cert Wallet and training dates didn't load — this does not mean they're empty. Check your connection and try again." : "Your Cert Wallet and training dates couldn't refresh — showing your last loaded list, which may be out of date. Changes are paused until they load again.") : ""}</p>
        {datesError && (
          <p style={{ marginTop: 10 }}>
            <button type="button" className="gbtn alt" disabled={datesState === "loading"} aria-busy={datesState === "loading"} onClick={retryLoad}>Try loading your Cert Wallet again</button>
          </p>
        )}
        {dates !== null && datesState !== "ready" && (
          <p className="cite" style={{ marginTop: 10 }}>Showing your last loaded list — it may be out of date.</p>
        )}
        {dates === null ? (datesError ? null : (
          <div style={{ marginTop: 10 }}>
            <LoadingShape shape="lines" note="Stand by — loading your Cert Wallet…" />
          </div>
        )) : walletEntries.length === 0 ? (
          <p role="status" style={{ marginTop: 10 }}>
            {datesState === "ready"
              ? "No certifications logged yet. Add one below — credential, issuing body, and when your cert expires — and the Desk flags it here as the date approaches."
              : "Your last loaded Cert Wallet had no certifications — it may be out of date, so this does not mean it's empty now."}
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
                    disabled={deletingDateId === entry.id || datesState !== "ready"} aria-busy={deletingDateId === entry.id}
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
          <p className="form-ok" role="status" style={walletMsg?.ok ? undefined : { margin: 0 }}>{walletMsg?.ok ? walletMsg.text : ""}</p>
            <p className="form-error" role="alert" style={walletMsg && !walletMsg.ok ? undefined : { margin: 0 }}>{walletMsg && !walletMsg.ok ? walletMsg.text : ""}</p>
          <button type="submit" className="gbtn" disabled={busy === "wallet" || datesState !== "ready"} aria-busy={busy === "wallet"}>
            {busy === "wallet" ? "Adding…" : "Add to my Cert Wallet"}
          </button><span role="status" className="sr-only">{busy === "wallet" ? "Adding…" : ""}</span>
        </form>

        <h4 style={{ marginTop: 22 }}>Training dates</h4>
        <p className={datesError ? "form-error" : undefined} role="alert" style={datesError ? { marginTop: 6 } : { margin: 0 }}>{datesError ? (dates === null ? "Your training dates didn't load — use the retry above; this does not mean you have none." : "Your training dates couldn't refresh — showing your last loaded list, which may be out of date. Use the retry above.") : ""}</p>
        {datesError && dates === null ? null : dates === null ? (
          <div style={{ marginTop: 6 }}>
            <LoadingShape shape="lines" note="Stand by — loading your training dates…" />
          </div>
        ) : trainingEntries.length === 0 ? (
          <p className="cite" role="status" style={{ marginTop: 6 }}>
            {datesState === "ready"
              ? "No training dates yet. Add a training date you're aiming at — anything within 30 days gets flagged here."
              : "Your last loaded list had no training dates — it may be out of date, so this does not mean you have none now."}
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
                    disabled={deletingDateId === entry.id || datesState !== "ready"} aria-busy={deletingDateId === entry.id}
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
          <p className="form-ok" role="status" style={trainingMsg?.ok ? undefined : { margin: 0 }}>{trainingMsg?.ok ? trainingMsg.text : ""}</p>
          <p className="form-error" role="alert" style={trainingMsg && !trainingMsg.ok ? undefined : { margin: 0 }}>{trainingMsg && !trainingMsg.ok ? trainingMsg.text : ""}</p>
          <button type="submit" className="gbtn" disabled={busy === "training" || datesState !== "ready"} aria-busy={busy === "training"}>
            {busy === "training" ? "Adding…" : "Add a training date"}
          </button><span role="status" className="sr-only">{busy === "training" ? "Adding…" : ""}</span>
        </form>
      </div>

      {/* Applications */}
      <div className="card" style={{ marginTop: 24 }} aria-busy={appsState === "loading"}>
        <span className="status">Applications</span>
        <h3>🗂️ Applications — your application log</h3>
        <p className="cite" style={{ marginTop: 6 }}>
          A private log of your applications — department, stage, and next step. Only you see
          it.
        </p>
        <p className={appsError ? "form-error" : undefined} role="alert" style={appsError ? { marginTop: 10 } : { margin: 0 }}>{appsError ? (applications === null ? "Your application log didn't load — this does not mean it's empty. Check your connection and try again." : "Your application log couldn't refresh — showing your last loaded list, which may be out of date. Changes are paused until it loads again.") : ""}</p>
        {appsError && (
          <p style={{ marginTop: 10 }}>
            <button type="button" className="gbtn alt" disabled={appsState === "loading"} aria-busy={appsState === "loading"} onClick={retryLoad}>Try loading your application log again</button>
          </p>
        )}
        {applications !== null && appsState !== "ready" && (
          <p className="cite" style={{ marginTop: 10 }}>Showing your last loaded list — it may be out of date.</p>
        )}
        {applications === null ? (appsError ? null : (
          <div style={{ marginTop: 10 }}>
            <LoadingShape shape="lines" note="Stand by — loading your application log…" />
          </div>
        )) : applications.length === 0 ? (
          <p role="status" style={{ marginTop: 10 }}>{appsState === "ready" ? "No applications logged yet. Log an application below." : "Your last loaded application log was empty — it may be out of date, so this does not mean it's empty now."}</p>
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
                  disabled={appsState !== "ready"}
                  onClick={() => startEditApp(a)}
                  aria-label={`Edit ${a.department}`}
                >
                  Edit
                </button>{" "}
                <button
                  type="button"
                  className="gbtn alt"
                  disabled={deletingAppId === a.id || appsState !== "ready"} aria-busy={deletingAppId === a.id}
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
          <p className="form-ok" role="status" style={appMsg?.ok ? undefined : { margin: 0 }}>{appMsg?.ok ? appMsg.text : ""}</p>
            <p className="form-error" role="alert" style={appMsg && !appMsg.ok ? undefined : { margin: 0 }}>{appMsg && !appMsg.ok ? appMsg.text : ""}</p>
          <button type="submit" className="gbtn" disabled={busy === "app" || appsState !== "ready"} aria-busy={busy === "app"}>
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
