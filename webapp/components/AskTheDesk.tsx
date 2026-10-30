"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import { isPaidMember, isPlus } from "@/lib/entitlements";
import { editionStorageKey } from "@/lib/memberdata";
import { AHJ_DISCLAIMER } from "@/lib/tutor/guard";
import type { AnswerSource } from "@/lib/tutor/scope-line";
import type { CertSlug, ExamEdition } from "@/lib/types";

/**
 * Ask the Desk — the library chat panel (spec §3 Step 6). The tutor
 * teaches only from the Desk's own material, reads the member's own Desk
 * Check, and answers in pace language — never a prediction. All gating is
 * server-side; this panel renders what the routes return, including the
 * fixed refusal and cap messages, verbatim.
 *
 * THE TWO SCOPES (Eric's ruling, Oct 21, 2026, 15:14 PDT, door amended
 * 15:17 PDT): Dispatch carries a STUDY scope and a labeled SITE-HELP
 * scope, kept visibly separate — separate turn lists, separate
 * conversations, and every site-help answer rendered under its own
 * "🧭 Site help" label with the site-map scope line. Site help (where
 * things live, answered from the site map only) is open to every
 * signed-in member; study help is members-only — packet owners get a
 * tutor for their exam (25/day, owned desks), PLUS gets the full coach
 * (150/day, study plans, history). A free member is GREETED, not
 * refused, and the greeting itself varies by member status (15:21
 * PDT amendment): GET /api/tutor/welcome composes the caller's own
 * variant server-side — free · packet owner · PLUS · crew seat ·
 * crew pack — and it opens the caller's default thread below. If a
 * free member asks a study question anyway, the server declines
 * with the greeting's framing — a door with a welcome, not a wall.
 * This panel only mirrors the boundary (toggle default + copy);
 * enforcement is server-side.
 *
 * STAND-UP POSTURE (Oct 29, 2026): until the Launch Sitting, the
 * tutor stands present-but-disabled (lib/tutor/standup.ts). The
 * welcome response carries the posture (`live`) from the same
 * switch the model endpoints enforce; while it reads disabled this
 * panel renders its real header — name, ground rules, the caller's
 * tier line — over an honest still-completing state with doors to
 * the recorded demo and today's explained question, and offers NO
 * composer, NO scope doors, and makes NO model call: the full
 * surface below (scopes, log, composer, plan, history) ships in
 * the tree and renders the moment the sitting flips the switch.
 * A welcome that fails to load fails CLOSED to the same state —
 * the face and the endpoints can never disagree.
 */
type DispatchScope = "study" | "site-help";

interface Turn {
  role: "user" | "assistant";
  content: string;
  /** FORK-2 chrome: the composed scope line + citation chips the
   *  server resolved for this answer (live turns only — history rows
   *  don't carry them). */
  scopeLine?: string;
  sources?: AnswerSource[];
  /** "site-help" when the server answered in the site-help scope —
   *  rendered under the 🧭 Site help label, never as a study answer. */
  answerKind?: "site-help";
}

/** The NFPA LiNK entry point — the chips' SECONDARY link, plainly
 *  labelled, rendered under the Desk chip, never primary (FORK-2
 *  item 3, D-3). No section deep-link is fabricated: none exists
 *  outside LiNK itself. */
const NFPA_LINK_HOME = "https://link.nfpa.org";

/**
 * FORK-2 item (3): citation chips. The Desk's own source item is the
 * primary route; under an NFPA chip only, a subordinate line offers
 * the LiNK entry point, labelled with its access requirement.
 */
export function SourceChips({ sources }: { sources: AnswerSource[] }) {
  if (sources.length === 0) return null;
  return (
    <div className="tutor-sources">
      {sources.map((s) => (
        <span key={s.questionId} className="tutor-source">
          <a className="tutor-chip" href={`/source/${s.questionId}`}>
            📖 Desk source{s.citation ? <> · {s.citation}</> : null}
            {s.edition ? <> · {s.edition}</> : null}
          </a>
          {s.nfpa && (
            <a
              className="tutor-linknote"
              href={NFPA_LINK_HOME}
              target="_blank"
              rel="noreferrer"
            >
              or verify in NFPA LiNK — requires NFPA LiNK access
            </a>
          )}
        </span>
      ))}
    </div>
  );
}

interface HistoryConvo {
  id: string;
  certScope: CertSlug | null;
  createdAt: string;
  messages: { role: string; kind?: string; content: string }[];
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

/**
 * The Dispatch welcome, STRUCTURED (design pass, Eric, Oct 23, 2026).
 * The welcome texts are Eric's ruled words, composed server-side in
 * lib/tutor/welcome.ts — this renderer changes NO words. It gives the
 * text shape: sentences become short paragraphs, and a " · "-separated
 * feature run becomes a real list (a colon lead-in stays a lead-in).
 * The guard against false positives is deliberate: a run only becomes
 * a list with 3+ segments whose tail is mostly long segments — a desk
 * list ("Firefighter I · NREMT EMT · …") is short-segment prose and
 * renders as the sentence it is.
 */
function WelcomeBody({ text }: { text: string }) {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  return (
    <>
      {sentences.map((sentence, i) => {
        if (sentence.includes(" · ")) {
          const parts = sentence.split(" · ").map((p) => p.trim()).filter(Boolean);
          const tail = parts.slice(1);
          const longTail = tail.filter((p) => p.length >= 35).length;
          if (parts.length >= 3 && longTail >= Math.ceil(tail.length / 2)) {
            const colonAt = parts[0].indexOf(": ");
            const lead = colonAt >= 0 ? parts[0].slice(0, colonAt + 1) : null;
            const items =
              colonAt >= 0 ? [parts[0].slice(colonAt + 2), ...tail] : parts;
            return (
              <Fragment key={i}>
                {lead && <p>{lead}</p>}
                <ul className="tutor-list">
                  {items.map((item, j) => (
                    <li key={j}>{item}</li>
                  ))}
                </ul>
              </Fragment>
            );
          }
        }
        return <p key={i}>{sentence}</p>;
      })}
    </>
  );
}

export default function AskTheDesk() {
  const { user, entitlements } = useAuth();
  const plus = isPlus(entitlements);
  /** Mirror of the server's study entitlement (owners + PLUS) — used
   *  only for the toggle default and copy; the server enforces. */
  const paid = isPaidMember(entitlements);
  const [scopeChoice, setScopeChoice] = useState<DispatchScope | null>(null);
  /** The caller's Dispatch welcome — composed SERVER-side from their
   *  actual member status (GET /api/tutor/welcome; one variant per
   *  real status — free · owner · PLUS · crew seat · crew pack).
   *  The panel renders it verbatim as the opening word of the
   *  caller's default thread; it never invents a status locally. */
  const [welcome, setWelcome] = useState<{
    status: string;
    text: string;
    defaultScope: DispatchScope;
  } | null>(null);
  /** The tutor's public posture, read off the welcome response —
   *  the same switch the model endpoints enforce (lib/tutor/
   *  standup.ts). null = not yet read; the panel holds at a stand-by
   *  line until it resolves, and a failed read fails closed
   *  (false): the disabled face is the honest pre-launch state. */
  const [live, setLive] = useState<boolean | null>(null);
  const scope: DispatchScope =
    scopeChoice ?? welcome?.defaultScope ?? (paid ? "study" : "site-help");
  /** F-7 seam cure (Strand F, Oct 23, 2026): for a free member the
   *  study scope is LOCKED — the tier strip above already says so,
   *  and the composer now agrees with it: the desk picker, the input
   *  and Ask all disable in that state, and the reason renders
   *  inline where the member would type, instead of the composer
   *  silently accepting a question the tier refuses (whose only
   *  answer then read as a backend failure). The server still
   *  enforces the tier on its side; this is the face agreeing with
   *  the rule. */
  const studyLocked = scope === "study" && !paid;
  const [cert, setCert] = useState<CertSlug | "">(
    () => (readAutopsySeed()?.cert as CertSlug | "") ?? "",
  );
  // The two scopes keep separate turn lists and separate server
  // conversations — separation is structural here, not cosmetic.
  const [turnsByScope, setTurnsByScope] = useState<Record<DispatchScope, Turn[]>>({
    study: [],
    "site-help": [],
  });
  const turns = turnsByScope[scope];
  const pushTurn = (s: DispatchScope, t: Turn) =>
    setTurnsByScope((prev) => ({ ...prev, [s]: [...prev[s], t] }));
  const [draft, setDraft] = useState(() => readAutopsySeed()?.text ?? "");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(() =>
    readAutopsySeed() ? "Loaded from your Run Autopsy — edit it or just press send." : null,
  );
  const [usage, setUsage] = useState<{ used: number; cap: number } | null>(null);
  // FORK-1 (Oct 21, 2026): Dispatch's edition ask, when the last reply
  // carried one — rendered as year buttons under the log. The ask text
  // itself is in the reply; these are just the one-tap answers.
  const [editionAsk, setEditionAsk] = useState<{
    cert: CertSlug;
    options: ExamEdition[];
  } | null>(null);
  const [convoByScope, setConvoByScope] = useState<Record<DispatchScope, string | null>>({
    study: null,
    "site-help": null,
  });
  const [history, setHistory] = useState<HistoryConvo[] | null>(null);
  const [plan, setPlan] = useState<{ text: string; scopeLine?: string } | null>(null);
  const [planBusy, setPlanBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  const userId = user?.id ?? null;
  useEffect(() => {
    if (!userId) return;
    let live = true;
    void (async () => {
      try {
        const res = await fetch("/api/tutor/welcome");
        if (res.ok && live) {
          const data = (await res.json()) as {
            status: string;
            welcome: string;
            defaultScope: DispatchScope;
            live?: boolean;
          };
          setWelcome({
            status: data.status,
            text: data.welcome,
            defaultScope: data.defaultScope,
          });
          setLive(data.live === true);
        } else if (live) {
          // The posture rides this response; a non-OK read fails
          // closed to the disabled face (stand-up posture note).
          setLive(false);
        }
      } catch {
        // the welcome is Dispatch's opening courtesy — failing to
        // load it never blocks the panel or either scope; the
        // posture read fails closed to the disabled face instead.
        if (live) setLive(false);
      }
    })();
    return () => {
      live = false;
    };
  }, [userId]);

  useEffect(() => {
    // History is part of the live surface: while the stand-up
    // posture holds (or is still resolving), the panel renders no
    // history and makes no history call.
    if (!plus || live !== true) return;
    let mounted = true;
    void (async () => {
      try {
        const res = await fetch("/api/tutor/history");
        if (res.ok && mounted) {
          const data = (await res.json()) as { conversations: HistoryConvo[] };
          setHistory(data.conversations);
        }
      } catch {
        // history is a PLUS convenience — failing to load it never blocks chat
      }
    })();
    return () => {
      mounted = false;
    };
  }, [plus, live]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [turns]);

  if (!user) return null;

  async function send(text?: string) {
    const message = (text ?? draft).trim();
    if (!message || busy) return;
    // F-7: a locked study scope never sends (the composer disables
    // in that state; this guard keeps the state honest in code).
    if (scope === "study" && !paid) return;
    const sentScope = scope;
    setBusy(true);
    setNote(null);
    pushTurn(sentScope, { role: "user", content: message });
    setDraft("");
    try {
      const res = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message,
          scope: sentScope,
          cert: sentScope === "study" ? cert || undefined : undefined,
          conversationId: convoByScope[sentScope] ?? undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        conversationId?: string;
        usage?: { used: number; cap: number };
        editionAsk?: { cert: CertSlug; options: ExamEdition[] };
        editionDeclared?: { cert: CertSlug; edition: ExamEdition };
        scopeLine?: string;
        sources?: AnswerSource[];
        answerKind?: "site-help";
      };
      if (data.conversationId) {
        const cid = data.conversationId;
        setConvoByScope((prev) => ({ ...prev, [sentScope]: cid }));
      }
      if (data.usage) setUsage(data.usage);
      setEditionAsk(data.editionAsk ?? null);
      if (data.editionDeclared) {
        // Mirror the capture into the device pick, the way the
        // Exam-Edition Tab's own chooser does, so every surface on this
        // device reads the same declaration.
        try {
          localStorage.setItem(
            editionStorageKey(data.editionDeclared.cert),
            data.editionDeclared.edition,
          );
        } catch {
          // a device that refuses storage never blocks the chat
        }
        setEditionAsk(null);
      }
      if (res.status === 200 && data.reply) {
        pushTurn(sentScope, {
          role: "assistant",
          content: data.reply!,
          scopeLine: data.scopeLine,
          sources: data.sources,
          answerKind: data.answerKind,
        });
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
      const data = (await res.json().catch(() => ({}))) as {
        plan?: string;
        error?: string;
        scopeLine?: string;
      };
      if (res.status === 200 && data.plan)
        setPlan({ text: data.plan, scopeLine: data.scopeLine });
      else setNote(data.error ?? "The study-plan desk is unavailable right now.");
    } catch {
      setNote("The study-plan desk is unavailable right now.");
    } finally {
      setPlanBusy(false);
    }
  }

  function openConvo(c: HistoryConvo) {
    // A history thread belongs to the scope its messages were logged
    // under — a site-help thread reopens in the site-help scope,
    // under its own labels, never poured into the study list.
    const isSite = c.messages.some((m) => m.kind === "sitehelp");
    const target: DispatchScope = isSite ? "site-help" : "study";
    setScopeChoice(target);
    setConvoByScope((prev) => ({ ...prev, [target]: c.id }));
    setEditionAsk(null);
    setCert(c.certScope ?? "");
    setTurnsByScope((prev) => ({
      ...prev,
      [target]: c.messages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
          answerKind:
            m.kind === "sitehelp" ? ("site-help" as const) : undefined,
        })),
    }));
  }

  return (
    <div className="card tutor-panel" style={{ marginTop: 24 }}>
      <span className="status">Talk to Dispatch</span>
      <h3>🎓 Your tutor — grounded in the Desk&apos;s own material</h3>
      {/* Structured header (design pass, Eric, Oct 23, 2026): the same
          words, given shape — a one-line lede, the four ground rules
          as a scannable checklist, and the caller's tier line as its
          own callout strip, instead of one unbroken paragraph. */}
      <p className="tutor-lede">
        Ask about a question you missed, a code section you&apos;re hunting, or your Tool Roll.
      </p>
      <ul className="tutor-rules" aria-label="How Dispatch works">
        <li>Teaches from the Desk&apos;s questions, guides, and glossary only</li>
        <li>Shows its citations</li>
        <li>Never predicts your result</li>
        <li>Isn&apos;t an authority having jurisdiction</li>
      </ul>
      <p className="tutor-tier">
        {plus
          ? "PLUS coach: 150 messages a day, a fresh study plan daily, and your history below."
          : paid
            ? "Packet owner: study help for your exam on the desks you own — and site help for anything with a door."
            : "Free member: Dispatch can help you navigate the site — ask where anything lives. Study help unlocks when you promote."}
      </p>
      {live !== true ? (
        live === false ? (
          // THE STAND-UP FACE (Oct 29, 2026): the tutor's real
          // header stands — name, ground rules, the caller's own
          // tier line above — and under it the honest Presence-Law
          // state, with the two public doors that stay open to
          // everyone. No composer, no scope doors, no model call:
          // a face that is present and clickable, and says plainly
          // that it is still completing.
          <div style={{ marginTop: 16 }}>
            <p className="tutor-locknote">
              🔒 <b>Still completing.</b> Talk to Dispatch stands here in its full
              form — the teaching switches on at launch. Until then, the recorded
              demo and today&apos;s explained question are open to everyone.
            </p>
            <p className="tutor-door-actions">
              <Link className="btn" href="/#tutor-demo">
                ▶ Hear the recorded demo
              </Link>{" "}
              <Link className="btn alt" href="/qotd">
                Today&apos;s explained question →
              </Link>
            </p>
          </div>
        ) : (
          <p className="cite" aria-live="polite" style={{ marginTop: 16 }}>
            Stand by — Dispatch is checking in…
          </p>
        )
      ) : (
        <>
      {/* The two scopes, labeled at the door — switching scopes
          switches the thread AND the server conversation; the two
          never share a list. */}
      <div
        role="group"
        aria-label="Dispatch scope"
        style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}
      >
        <button
          type="button"
          className={scope === "study" ? "gbtn" : "gbtn alt"}
          aria-pressed={scope === "study"}
          onClick={() => {
            setScopeChoice("study");
            setEditionAsk(null);
          }}
        >
          🎓 Study help
        </button>
        <button
          type="button"
          className={scope === "site-help" ? "gbtn" : "gbtn alt"}
          aria-pressed={scope === "site-help"}
          onClick={() => {
            setScopeChoice("site-help");
            setEditionAsk(null);
          }}
        >
          🧭 Site help
        </button>
      </div>
      <p className="tutor-scope-note">
        {scope === "site-help"
          ? "Site help answers from the Desk's site map — where things live, never study material."
          : studyLocked
            ? "Study help teaches from the Desk's own material, with citations — locked on a free account; it unlocks when you promote."
            : "Study help teaches from the Desk's own material, with citations."}
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
        {scope === "study" && (
          <label>
            Desk{" "}
            <select
              disabled={studyLocked}
              value={cert}
              onChange={(e) => {
                setCert(e.target.value as CertSlug | "");
                setConvoByScope((prev) => ({ ...prev, study: null }));
                setEditionAsk(null);
                setTurnsByScope((prev) => ({ ...prev, study: [] }));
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
        )}
        {usage && (
          <span className="cite" aria-live="polite">
            Tutor messages today: {usage.used} / {usage.cap} (resets midnight Pacific)
          </span>
        )}
      </div>

      <div className="tutor-log" ref={logRef} aria-live="polite">
        {/* The Dispatch welcome — the caller's own status variant,
            served by /api/tutor/welcome, opening their default
            thread: site help for a free member (Eric's greeting),
            study help for member statuses. */}
        {welcome && scope === welcome.defaultScope && (
          <div className="tutor-turn desk">
            <p className="tutor-who">
              {welcome.defaultScope === "site-help"
                ? "🧭 Site help — Talk to Dispatch"
                : "🎓 Talk to Dispatch"}
            </p>
            <WelcomeBody text={welcome.text} />
          </div>
        )}
        {turns.length === 0 &&
          (studyLocked ? (
            <p className="tutor-locknote">
              🔒 Study help is locked on a free account — it unlocks when you promote (own a
              packet or join PLUS). Site help is open: ask where anything lives.{" "}
              <a href="/products">See the packets and PLUS →</a>
            </p>
          ) : (
            <p style={{ color: "var(--slate)" }}>
              {scope === "site-help"
                ? "Try: “Where is my Tool Roll?” or “Where do the flashcards live?”"
                : "Try: “Why did I miss the question on standpipe hose connections?” or “How is my Tool Roll looking?”"}
            </p>
          ))}
        {turns.map((t, i) => (
          <div key={i} className={t.role === "user" ? "tutor-turn user" : "tutor-turn desk"}>
            <p className="tutor-who">
              {t.role === "user"
                ? "You"
                : t.answerKind === "site-help"
                  ? "🧭 Site help — Talk to Dispatch"
                  : "🎓 Talk to Dispatch"}
            </p>
            {t.content.split("\n\n").map((para, j) => (
              <p key={j}>{para}</p>
            ))}
            {t.role === "assistant" && t.sources && <SourceChips sources={t.sources} />}
            {t.role === "assistant" && t.scopeLine && (
              <p className="tutor-scope">{t.scopeLine}</p>
            )}
          </div>
        ))}
      </div>
      {note && <p className="form-error">{note}</p>}
      {editionAsk && (
        <div
          role="group"
          aria-label="Which edition are you working off of?"
          style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}
        >
          {editionAsk.options.map((edition) => (
            <button
              key={edition}
              type="button"
              className="gbtn alt"
              disabled={busy}
              onClick={() => void send(`${edition} edition`)}
            >
              {edition} edition
            </button>
          ))}
        </div>
      )}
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
          placeholder={studyLocked ? "Study help unlocks when you promote" : "Talk to Dispatch…"}
          maxLength={2000}
          aria-label="Talk to Dispatch"
          disabled={studyLocked}
          style={{ flex: 1 }}
        />
        <button type="submit" className="gbtn" disabled={busy || !draft.trim() || studyLocked}>
          {busy ? "Thinking…" : "Ask"}
        </button>
      </form>
      {/* FORK-2 item (2), D-5/H-9: the AHJ disclaimer, PINNED under the
          input — always visible while the panel is open, not attached
          to answers conditionally. */}
      <p className="tutor-disclaimer">{AHJ_DISCLAIMER}</p>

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
          <span className="cite">{cert ? "One fresh plan per day, from your Tool Roll." : "Pick a desk first."}</span>
          {plan && (
            <div className="tutor-plan">
              {plan.text.split("\n\n").map((para, i) => (
                <p key={i}>{para}</p>
              ))}
              {plan.scopeLine && <p className="tutor-scope">{plan.scopeLine}</p>}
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
        </>
      )}
    </div>
  );
}
