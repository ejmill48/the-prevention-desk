"use client";

import { useEffect, useState } from "react";
import {
  daysUntil,
  reminderState,
  todayLocalStr,
  REMINDER_WINDOW_DAYS,
} from "@/lib/memberdata";
import type { MemberDateEntry } from "@/lib/types";

/**
 * VDOC-5 + MDOC-8 — the Training Calendar card: one view over the
 * dates the Desk holds for this member — their exam date (profile)
 * and the career dates they enter here (certifications held +
 * renewal dates, training dates) — with in-product reminders.
 *
 * The honesty rules ride along: member-entered dates are the
 * member's own statements, labeled as such, never verified or
 * asserted by the Desk, and no CE/completion claim ever attaches.
 * Reminders live HERE (in-product) — nothing emails or pushes.
 */
export default function MemberDates({ examDate }: { examDate: string | null }) {
  const [dates, setDates] = useState<MemberDateEntry[] | null>(null);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<MemberDateEntry["kind"]>("certification");
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const today = todayLocalStr();

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/member/dates");
        if (res.ok) {
          const data = (await res.json()) as { dates: MemberDateEntry[] };
          if (!cancelled) setDates(data.dates);
        } else if (!cancelled) {
          setDates([]);
        }
      } catch {
        if (!cancelled) setDates([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/member/dates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, kind, date }),
      });
      const data = (await res.json()) as { entry?: MemberDateEntry; error?: string };
      if (!res.ok || !data.entry) throw new Error(data.error ?? "save failed");
      setDates((prev) =>
        [...(prev ?? []), data.entry!].sort((a, b) => a.date.localeCompare(b.date)),
      );
      setName("");
      setDate("");
      setMsg({ ok: true, text: "Added to your calendar." });
    } catch {
      setMsg({ ok: false, text: "That date didn't save — try again." });
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(entry: MemberDateEntry) {
    setMsg(null);
    try {
      const res = await fetch(`/api/member/dates?id=${encodeURIComponent(entry.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("delete failed");
      setDates((prev) => (prev ?? []).filter((d) => d.id !== entry.id));
    } catch {
      setMsg({ ok: false, text: "That date didn't come off — try again." });
    }
  }

  const fmt = (iso: string) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const upcoming: { label: string; when: string }[] = [];
  if (examDate && reminderState(examDate, today) !== "later") {
    const d = daysUntil(examDate, today);
    upcoming.push({
      label: "Your exam",
      when: d < 0 ? "that date has passed — set the next one above" : d === 0 ? "today" : `in ${d} day${d === 1 ? "" : "s"}`,
    });
  }
  for (const entry of dates ?? []) {
    if (reminderState(entry.date, today) === "soon") {
      const d = daysUntil(entry.date, today);
      upcoming.push({
        label: entry.name,
        when: d === 0 ? "today" : `in ${d} day${d === 1 ? "" : "s"}`,
      });
    }
  }

  return (
    <div className="card">
      <span className="status">Training Calendar</span>
      <h3>📅 My dates</h3>
      {upcoming.length > 0 && (
        <p style={{ marginBottom: 10 }}>
          🔔 <b>Coming up:</b>{" "}
          {upcoming.map((u) => `${u.label} — ${u.when}`).join(" · ")}
        </p>
      )}
      {examDate ? (
        <p>
          🎯 <b>Your exam — {fmt(examDate)}</b>{" "}
          <span className="cite">
            ({daysUntil(examDate, today) >= 0
              ? `${daysUntil(examDate, today)} day${daysUntil(examDate, today) === 1 ? "" : "s"} out`
              : "date passed — update it in Your details"}
            )
          </span>
        </p>
      ) : (
        <p className="cite">Set your exam date in Your details above and it counts down here.</p>
      )}
      {dates === null ? (
        <p role="status" style={{ marginTop: 10 }}>Stand by — loading your dates…</p>
      ) : dates.length === 0 ? (
        <p style={{ marginTop: 10 }}>
          No career dates yet. Add a certification you hold and when it renews, or a training
          date you&apos;re aiming at — anything within {REMINDER_WINDOW_DAYS} days gets flagged
          here.
        </p>
      ) : (
        <ul className="includes" style={{ marginLeft: 18, marginTop: 10 }}>
          {dates.map((entry) => {
            const state = reminderState(entry.date, today);
            const d = daysUntil(entry.date, today);
            return (
              <li key={entry.id}>
                <b>{entry.name}</b>{" "}
                <span className="cite">
                  {entry.kind === "certification" ? "certification renewal" : "training"} ·{" "}
                  {fmt(entry.date)}
                  {state === "soon" && (
                    <>
                      {" "}
                      · 🔔 {d === 0 ? "today" : `in ${d} day${d === 1 ? "" : "s"}`}
                    </>
                  )}
                  {state === "past" && " · that date has passed — renew it or remove it"}
                </span>{" "}
                <button
                  type="button"
                  className="gbtn alt"
                  onClick={() => void onDelete(entry)}
                  aria-label={`Remove ${entry.name}`}
                >
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form aria-label="Add to my calendar" onSubmit={onAdd} style={{ marginTop: 14 }}>
        <div className="field">
          <label htmlFor="mdName">Certification or training</label>
          <input
            id="mdName" name="mdName"
            type="text" enterKeyHint="next"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. NFPA CFI — renewal, or Academy drill night"
            maxLength={80}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="mdKind">Kind</label>
          <select
            id="mdKind" name="mdKind"
            value={kind}
            onChange={(e) => setKind(e.target.value as MemberDateEntry["kind"])}
          >
            <option value="certification">Certification I hold — renewal date</option>
            <option value="training">Training date</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="mdDate">Date</label>
          <input
            id="mdDate" name="mdDate"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        {msg && <p className={msg.ok ? "form-ok" : "form-error"} role={msg.ok ? "status" : "alert"}>{msg.text}</p>}
        <button type="submit" className="gbtn" disabled={busy} aria-busy={busy}>
          {busy ? "Adding…" : "Add to my calendar"}
        </button><span role="status" className="sr-only">{busy ? "Adding…" : ""}</span>
      </form>
      <p className="cite" style={{ marginTop: 12 }}>
        These are dates you enter about yourself. We store what you type and flag it here as it
        approaches — we don&apos;t verify it, and it never becomes a claim about your standing.
      </p>
    </div>
  );
}
