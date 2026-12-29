"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";

/**
 * The Desk inbox (Wave 2a) — one thread for every Get Hired letter.
 * Sealed letters show only that a letter exists and the DATE it
 * arrives — no kind, no subject, no body can ride an unrevealed
 * letter (a subject line alone could carry a verdict). Revealed
 * letters render under the Desk letterhead, PRACTICE-labeled, and
 * opening one marks it read.
 */
interface LetterItem {
  id: string; runId: string; revealAt: string; letterDate: string;
  revealed: boolean; read: boolean;
  kind?: string; subject?: string; body?: string;
}

const KIND_LABEL: Record<string, string> = {
  resume_invite: "Letter 1 — you're asked for a resume",
  not_selected: "Letter 1 / decision — not moving forward",
  integrity: "Decision — integrity",
  interview_invite: "Letter 2 — interview invitation",
  offer: "Letter 3 — practice offer",
  terminal: "Decision",
};

export default function InboxPage() {
  const { user, ready } = useAuth();
  // CX3b B1: null = still loading; load failure is its own face.
  const [letters, setLetters] = useState<LetterItem[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [readMsg, setReadMsg] = useState<string | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const openHeadingRef = useRef<HTMLHeadingElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/gethired/inbox");
      if (res.ok) {
        const d = (await res.json()) as { letters: LetterItem[] };
        setLetters(d.letters);
        setLoadError(false);
      } else setLoadError(true);
    } catch { setLoadError(true); }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async load: every setState runs after an awaited fetch, no synchronous cascading render (rule traces the call, not the await boundary)
  useEffect(() => { if (user) void load(); }, [user, load]);

  // CX3b B2: opening a letter moves focus to its heading (announce
  // OR focus — the letter no longer mounts inside a live region).
  useEffect(() => { if (openId) openHeadingRef.current?.focus(); }, [openId]);

  if (!ready) return (<section><h1>📬 Desk Inbox</h1><p className="lede">Stand by — loading your account…</p></section>);
  if (!user) {
    return (
      <section><div className="form-card"><h1>📬 Desk Inbox</h1>
        <p className="lede" style={{ fontSize: "1.02rem" }}>Your letters live in your private account. Log in to read them.</p>
        <p style={{ marginTop: 18 }}><Link className="btn" href="/login">Log in</Link></p></div></section>
    );
  }

  async function openLetter(letter: LetterItem) {
    setOpenId(letter.id);
    if (!letter.read) {
      setReadMsg(null); setReadError(null);
      try {
        const res = await fetch("/api/gethired/inbox/read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ letterId: letter.id }) });
        if (!res.ok) throw new Error("read-mark failed");
        setLetters((prev) => (prev ? prev.map((l) => (l.id === letter.id ? { ...l, read: true } : l)) : prev));
        setReadMsg("Letter marked read.");
      } catch { setReadError("That letter opened, but marking it read didn't land — it may still show as unread."); }
    }
  }

  const open = letters?.find((l) => l.id === openId) ?? null;


  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Desk Inbox</span></li>
        </ol>
      </nav>
      <section>
        <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>📬 Desk Inbox</h1>
        <p className="lede">
          Every Get Hired letter arrives here — and only here. A real email, if you ever opt in,
          only ever says a letter is waiting: no verdict, no band, no offer ever travels by email.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        {/* CX3b successor row11: pre-existing status fills once with
            loading, read confirmation, or genuine-empty — the empty
            card below is plain, never a populated status mount. */}
        <p role="status" style={letters === null && !loadError || readMsg || (letters !== null && letters.length === 0) ? undefined : { margin: 0 }}>{letters === null && !loadError ? "Loading your letters…" : readMsg ?? (letters !== null && letters.length === 0 ? "No letters yet." : "")}</p>
        <p role="alert" style={loadError || readError ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{loadError ? "Your letters couldn't be loaded just now — this is not an empty inbox." : readError ?? ""}</p>
        {loadError && (<p><button type="button" className="btn alt" onClick={() => { setLoadError(false); void load(); }}>Try loading your letters again</button></p>)}
        {letters !== null && letters.length === 0 && (
          <div className="card"><span className="status">No letters yet</span>
            <p style={{ marginTop: 8 }}>No letters yet. Letters arrive the day after you submit a Get Hired application. <Link href="/profile/get-hired">Start a PRACTICE run →</Link></p></div>
        )}
        <ul role="list" style={{ listStyle: "none", padding: 0 }}>
          {(letters ?? []).map((letter) => (
            <li key={letter.id} style={{ marginTop: 10 }}>
              {letter.revealed ? (
                <button type="button" className="gbtn" style={{ width: "100%", textAlign: "left" }} onClick={() => void openLetter(letter)}>
                  {letter.read ? "✉️" : "📩"} <b>{letter.subject}</b> — {KIND_LABEL[letter.kind ?? ""] ?? "Letter"} · arrived {letter.letterDate}
                  {letter.read ? "" : " · unread"}
                </button>
              ) : (
                <div className="card" style={{ padding: "10px 14px" }}>
                  🔒 <b>A letter from the Desk</b> — arrives <b>{letter.letterDate}</b>. Sealed until then: its kind, subject, and verdict travel with the letter, not before it.
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {open && open.revealed && (
        <section style={{ paddingTop: 0 }}>
          <div className="card" style={{ borderWidth: 2 }}>
            <p style={{ letterSpacing: "0.06em", fontSize: ".85rem" }}>
              THE PREVENTION DESK · THE HIRING BOARD — <b>PRACTICE</b>
            </p>
            <h2 ref={openHeadingRef} tabIndex={-1} style={{ fontSize: "1.4rem", margin: "8px 0" }}>{open.subject}</h2>
            <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: "1rem", lineHeight: 1.55 }}>{open.body}</pre>
            <p style={{ marginTop: 14 }}>
              <Link href={`/profile/get-hired/${open.runId}`}>Open the run room →</Link>
            </p>
          </div>
        </section>
      )}
    </>
  );
}
