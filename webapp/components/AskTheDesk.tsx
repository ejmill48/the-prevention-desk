"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import { isPlus } from "@/lib/entitlements";
import type { CertSlug } from "@/lib/types";

/**
 * Ask the Desk — the library chat panel (spec §3 Step 6). The tutor
 * teaches only from the Desk's own material, reads the member's own Desk
 * Check, and answers in pace language — never a prediction. All gating is
 * server-side; this panel renders what the routes return, including the
 * fixed refusal and cap messages, verbatim.
 *
 * Tier copy follows the ruling: free members get a taste (5/day), owners
 * get a tutor for their exam (25/day, owned desks), PLUS gets the full
 * coach (150/day, study plans, history).
 */
interface Turn {
  role: "user" | "assistant";
  content: string;
}

interface HistoryConvo {
  id: string;
  certScope: CertSlug | null;
  createdAt: string;
  messages: { role: string; content: string }[];
}

/**
 * GF-2 pre-load (Oct 18, 2026): a Run Autopsy end screen seeds the
 * tutor with the autopsy summary (sessionStorage pd_autopsy_seed).
 * Read once, lazily, by the state initializers below — the panel
 * opens with the cert scoped and the summary in the draft; the member
 * still presses send. Stale seeds (>24h) drop unread.
 */
let autopsySeedCache: { cert: string; text: string } | null | undefined;
function readAutopsySeed(): { cert: string; text: string } | null {
  if (autopsySeedCache !== undefined) return autopsySeedCache;
  autopsySeedCache = null;
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem("pd_autopsy_seed");
    if (!raw) return null;
    sessionStorage.removeItem("pd_autopsy_seed");
    const seed = JSON.parse(raw) as { cert?: string; text?: string; at?: number };
    if (seed.text && seed.at && Date.now() - seed.at < 24 * 60 * 60 * 1000) {
      autopsySeedCache = { cert: seed.cert ?? "", text: seed.text };
    }
  } catch {
    // a bad seed never blocks the panel
  }
  return autopsySeedCache;
}

export default function AskTheDesk() {
  const { user, entitlements } = useAuth();
  const plus = isPlus(entitlements);
  const [cert, setCert] = useState<CertSlug | "">(
    () => (readAutopsySeed()?.cert as CertSlug | "") ?? "",
  );
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState(() => readAutopsySeed()?.text ?? "");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(() =>
    readAutopsySeed() ? "Loaded from your Run Autopsy — edit it or just press send." : null,
  );
  const [usage, setUsage] = useState<{ used: number; cap: number } | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryConvo[] | null>(null);
  const [plan, setPlan] = useState<string | null>(null);
  const [planBusy, setPlanBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!plus) return;
    let live = true;
    void (async () => {
      try {
        const res = await fetch("/api/tutor/history");
        if (res.ok && live) {
          const data = (await res.json()) as { conversations: HistoryConvo[] };
          setHistory(data.conversations);
        }
      } catch {
        // history is a PLUS convenience — failing to load it never blocks chat
      }
    })();
    return () => {
      live = false;
    };
  }, [plus]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [turns]);

  if (!user) return null;

  async function send() {
    const message = draft.trim();
    if (!message || busy) return;
    setBusy(true);
    setNote(null);
    setTurns((t) => [...t, { role: "user", content: message }]);
    setDraft("");
    try {
      const res = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message,
          cert: cert || undefined,
          conversationId: conversationId ?? undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        conversationId?: string;
        usage?: { used: number; cap: number };
      };
      if (data.conversationId) setConversationId(data.conversationId);
      if (data.usage) setUsage(data.usage);
      if (res.status === 200 && data.reply) {
        setTurns((t) => [...t, { role: "assistant", content: data.reply! }]);
      } else {
        setNote(data.error ?? "The tutor is unavailable right now — your results are saved.");
      }
    } catch {
      setNote("The tutor is unavailable right now — your results are saved.");
    } finally {
      setBusy(false);
    }
  }

  async function buildPlan() {
    if (!cert || planBusy) return;
    setPlanBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/tutor/plan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cert }),
      });
      const data = (await res.json().catch(() => ({}))) as { plan?: string; error?: string };
      if (res.status === 200 && data.plan) setPlan(data.plan);
      else setNote(data.error ?? "The study-plan desk is unavailable right now.");
    } catch {
      setNote("The study-plan desk is unavailable right now.");
    } finally {
      setPlanBusy(false);
    }
  }

  function openConvo(c: HistoryConvo) {
    setConversationId(c.id);
    setCert(c.certScope ?? "");
    setTurns(
      c.messages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    );
  }

  return (
    <div className="card tutor-panel" style={{ marginTop: 24 }}>
      <span className="status">Ask the Desk</span>
      <h3>🎓 Your tutor — grounded in the Desk&apos;s own material</h3>
      <p>
        Ask about a question you missed, a code section you&apos;re hunting, or your Desk Check.
        The tutor teaches from the Desk&apos;s questions, guides, and glossary only — it shows its
        citations, it never predicts your result, and it isn&apos;t an authority having
        jurisdiction.{" "}
        {plus
          ? "PLUS coach: 150 messages a day, a fresh study plan daily, and your history below."
          : "Free members get a taste. Owners get a tutor for their exam. PLUS gets the full coach."}
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
        <label>
          Desk{" "}
          <select
            value={cert}
            onChange={(e) => {
              setCert(e.target.value as CertSlug | "");
              setConversationId(null);
              setTurns([]);
            }}
          >
            <option value="">Any desk</option>
            {CERT_ORDER.map((c) => (
              <option key={c} value={c}>
                {CERTS[c].name}
              </option>
            ))}
          </select>
        </label>
        {usage && (
          <span className="cite" aria-live="polite">
            Tutor messages today: {usage.used} / {usage.cap} (resets midnight Pacific)
          </span>
        )}
      </div>

      <div className="tutor-log" ref={logRef} aria-live="polite">
        {turns.length === 0 && (
          <p style={{ color: "var(--slate)" }}>
            Try: “Why did I miss the question on standpipe hose connections?” or “How is my Desk
            Check looking?”
          </p>
        )}
        {turns.map((t, i) => (
          <div key={i} className={t.role === "user" ? "tutor-turn user" : "tutor-turn desk"}>
            <p className="tutor-who">{t.role === "user" ? "You" : "🎓 Ask the Desk"}</p>
            {t.content.split("\n\n").map((para, j) => (
              <p key={j}>{para}</p>
            ))}
          </div>
        ))}
      </div>
      {note && <p className="form-error">{note}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        style={{ display: "flex", gap: 8, marginTop: 10 }}
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask the Desk…"
          maxLength={2000}
          aria-label="Ask the Desk"
          style={{ flex: 1 }}
        />
        <button type="submit" className="gbtn" disabled={busy || !draft.trim()}>
          {busy ? "Thinking…" : "Ask"}
        </button>
      </form>

      {plus && (
        <div style={{ marginTop: 16 }}>
          <button
            type="button"
            className="gbtn alt"
            onClick={() => void buildPlan()}
            disabled={!cert || planBusy}
          >
            {planBusy ? "Building your plan…" : "🗓 Build today's study plan"}
          </button>{" "}
          <span className="cite">{cert ? "One fresh plan per day, from your Desk Check." : "Pick a desk first."}</span>
          {plan && (
            <div className="tutor-plan">
              {plan.split("\n\n").map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}
          {history !== null && history.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <h4>Your past conversations</h4>
              <ul className="tutor-history">
                {history.map((c) => (
                  <li key={c.id}>
                    <button type="button" className="gbtn alt" onClick={() => openConvo(c)}>
                      {c.certScope ? CERTS[c.certScope].short : "Any desk"} ·{" "}
                      {new Date(c.createdAt).toLocaleDateString()} · {c.messages.length} messages
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
