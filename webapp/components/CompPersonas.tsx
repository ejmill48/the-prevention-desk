"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import type { CertSlug } from "@/lib/types";

/**
 * Fake candidate personas for the Desk-issued reviewer-comp profiles
 * (Comp Review Program, Oct 26, 2026). Renders ONLY for a comp
 * profile (auth.comp present); every other account sees nothing.
 *
 * A persona is a candidate context — display name, target certs, exam
 * date — saved under the comp profile. "Walk as" writes that context
 * into the live profile (server via /api/dev/comp, locally via
 * updateProfile) so the tester genuinely walks the surfaces as that
 * candidate; the outgoing context is saved back into the persona
 * being left. Personas share the comp account's entitlements and
 * data, are test data by construction, and delete with the profile
 * at the term's end.
 */

interface Persona {
  id: string;
  label: string;
  displayName: string;
  targetCerts: CertSlug[];
  examDate: string | null;
}

interface CompData {
  seat: string;
  state: string;
  expiresAt: string | null;
  activePersonaId: string | null;
  personas: Persona[];
}

export default function CompPersonas() {
  const auth = useAuth();
  const [data, setData] = useState<CompData | null>(null);
  const [label, setLabel] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [certs, setCerts] = useState<CertSlug[]>([]);
  const [examDate, setExamDate] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/dev/comp");
      if (!res.ok) return;
      const json = (await res.json()) as { comp?: CompData | null };
      setData(json.comp ?? null);
    } catch {
      /* the section simply stays hidden */
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async load: every setState runs after an awaited fetch, no synchronous cascading render (rule traces the call, not the await boundary)
    if (auth.comp) void load();
  }, [auth.comp, load]);

  if (!auth.comp || !data) return null;

  async function addPersona(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/dev/comp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "persona-add",
          label,
          displayName,
          targetCerts: certs,
          examDate: examDate || null,
        }),
      });
      if (!res.ok) throw new Error("add failed");
      setLabel("");
      setDisplayName("");
      setCerts([]);
      setExamDate("");
      setMsg("Persona saved. Walk as it any time — your place in each persona is kept.");
      await load();
    } catch {
      setMsg("That didn't save. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  async function walkAs(persona: Persona | null) {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/dev/comp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "persona-switch", personaId: persona?.id ?? null }),
      });
      if (!res.ok) throw new Error("switch failed");
      await auth.updateProfile(
        persona
          ? { displayName: persona.displayName, targetCerts: persona.targetCerts, examDate: persona.examDate }
          : { displayName: data!.seat, targetCerts: [], examDate: null },
      );
      setMsg(
        persona
          ? `You are walking as ${persona.displayName} now — the Desk answers to this candidate's track and exam date.`
          : "You are back to this profile's own identity.",
      );
      await load();
      await auth.refresh();
    } catch {
      setMsg("That switch didn't take. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card" style={{ marginTop: 18 }} aria-label="Reviewer test personas">
      <span className="status">Reviewer tools</span>
      <h3 style={{ marginTop: 8 }}>🎭 Fake candidate personas</h3>
      <p>
        This profile is <b>{data.seat}</b> — a reviewer grant (comp, $0, no charge)
        {data.expiresAt
          ? `, active through ${new Date(data.expiresAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`
          : ""}
        . Create fake candidates under it and walk the Desk as each one — every track
        and surface this grant covers, as a different candidate each time. Personas are
        test data: they share this profile&apos;s library and are deleted with it when
        the term ends.
      </p>
      {data.personas.length > 0 && (
        <ul className="includes" style={{ marginLeft: 18 }}>
          {data.personas.map((p) => (
            <li key={p.id}>
              <b>{p.label}</b> — {p.displayName}
              {p.targetCerts.length > 0 &&
                ` · ${p.targetCerts.map((c) => CERTS[c]?.name ?? c).join(", ")}`}
              {p.examDate && ` · exam ${p.examDate}`}{" "}
              {data.activePersonaId === p.id ? (
                <span className="cite">(walking as this candidate now)</span>
              ) : (
                <button type="button" className="btn ghost" disabled={busy} aria-busy={busy} onClick={() => void walkAs(p)}>
                  Walk as {p.displayName}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {data.activePersonaId && (
        <p>
          <button type="button" className="btn ghost" disabled={busy} aria-busy={busy} onClick={() => void walkAs(null)}>
            Stop walking as a persona
          </button>
        </p>
      )}
      <form aria-label="Add persona" onSubmit={addPersona} style={{ marginTop: 10 }}>
        <p>
          <label>
            Persona label{" "}
            <input type="text" enterKeyHint="next" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Candidate A — first-timer" required />
          </label>{" "}
          <label>
            Candidate name{" "}
            <input type="text" enterKeyHint="next" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="e.g. Alex Candidate" required />
          </label>
        </p>
        <p>
          {CERT_ORDER.map((c) => (
            <label key={c} style={{ marginRight: 10 }}>
              <input
                type="checkbox"
                checked={certs.includes(c)}
                onChange={(e) =>
                  setCerts((prev) => (e.target.checked ? [...prev, c] : prev.filter((x) => x !== c)))
                }
              />{" "}
              {CERTS[c]?.name ?? c}
            </label>
          ))}{" "}
          <label>
            Exam date{" "}
            <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
          </label>
        </p>
        <button type="submit" className="btn" disabled={busy} aria-busy={busy}>
          Add persona
        </button>
        {msg && <p className="cite" style={{ marginTop: 8 }}>{msg}</p>}
      </form>
    </section>
  );
}
