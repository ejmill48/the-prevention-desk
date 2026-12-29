"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { DailyBoard } from "@/lib/dailyboard-data";

/**
 * The Daily Board (NGR-01) — webapp engine. Same play as the static and
 * app engines (files/site/dailyboard.js): tap 4, submit; a correct group
 * locks and prints its rule; a wrong submission is one mistake; exactly 3
 * of 4 in one group earns the "one away" signal; 4 mistakes end the board
 * and all four rules print. NO timer. NO day-chain counter — this
 * component never touches any day-chain key; local state is only the
 * resumable board state and the archive's attempted/solved marks, under
 * pd_gold_w1_ keys, the same keys the static and app engines use.
 *
 * The server page passes ONLY the boards this account may see: today's
 * board + the starter for every cert (member), and the archive boards
 * only for PLUS. The full bank never serializes to a non-member.
 *
 * State loads lazily: BoardPlay is keyed by cert+board, so React mounts
 * a fresh instance per board whose useState initializers read the saved
 * state — no effect, no cascading render.
 */

const COLORS = ["🟩", "🟦", "🟨", "🟪"];
const BLANK = "⬜";
const MARKS_KEY = "pd_gold_w1_db_marks";
const stateKey = (cert: string, bk: string) => `pd_gold_w1_db_state_${cert}_${bk}`;

function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
function shuffled(items: string[], seedText: string): string[] {
  const a = items.slice();
  let s = hashSeed(seedText) || 1;
  const rnd = () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s = s >>> 0;
    return s / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function lsGet<T>(k: string): T | null {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : null;
  } catch { return null; }
}
function lsSet(k: string, v: unknown) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ }
  snapCache.set(k, JSON.stringify(v));
}
/* SSR-safe localStorage snapshot (the QotdWidget pattern): the server
   snapshot is always null, so the first client render matches the server
   HTML, and the saved state applies on the store's first read. */
const snapCache = new Map<string, string | null>();
function snapFor(k: string): string | null {
  if (!snapCache.has(k)) {
    try { snapCache.set(k, localStorage.getItem(k)); } catch { snapCache.set(k, null); }
  }
  return snapCache.get(k) ?? null;
}
function subscribeStore(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}
const dayStr = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10);

interface Saved { locked: number[]; solveOrder: number[]; mistakes: number; status: string; boardSig: string }
interface Props {
  certOrder: string[];
  certNames: Record<string, string>;
  todayDay: number;
  todayBoards: Record<string, DailyBoard>;
  starters: Record<string, DailyBoard>;
  archive: Record<string, { day: number; board: DailyBoard }[]> | null; // PLUS only
}

const chip = (on: boolean): React.CSSProperties => ({
  minHeight: 48, padding: "10px 14px", borderRadius: 10, fontWeight: 600, cursor: "pointer",
  border: "2px solid var(--ink)", background: on ? "#B3271E" : "#fff", color: on ? "#fff" : "inherit",
  borderColor: on ? "#B3271E" : "var(--ink)",
});

export default function DailyBoardGame({ certOrder, certNames, todayDay, todayBoards, starters, archive }: Props) {
  const [cert, setCert] = useState(certOrder[0]);
  const [view, setView] = useState<"today" | "starter" | "archive">("today");
  const [archiveDay, setArchiveDay] = useState<number | null>(null);
  const [marks, setMarks] = useState<Record<string, string>>(() => lsGet<Record<string, string>>(MARKS_KEY) || {});

  const bk = view === "starter" ? "starter" : `d${view === "archive" && archiveDay !== null ? archiveDay : todayDay}`;
  const board: DailyBoard | null = useMemo(() => {
    if (view === "starter") return starters[cert];
    if (view === "archive") {
      if (!archive || archiveDay === null) return null;
      return archive[cert]?.find((e) => e.day === archiveDay)?.board ?? null;
    }
    return todayBoards[cert];
  }, [view, cert, archiveDay, starters, todayBoards, archive]);

  const title = view === "starter" ? "Starter board" : view === "archive" && archiveDay !== null ? `Board for ${dayStr(archiveDay)}` : `Today's board — ${dayStr(todayDay)}`;

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0" }} role="group" aria-label="Certification">
        {certOrder.map((c) => (
          <button type="button" key={c} style={chip(c === cert)} aria-pressed={c === cert} onClick={() => { setCert(c); setArchiveDay(null); }}>{certNames[c]}</button>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0" }} role="group" aria-label="Board view">
        <button type="button" style={chip(view === "today")} aria-pressed={view === "today"} onClick={() => setView("today")}>Today&apos;s board</button>
        <button type="button" style={chip(view === "starter")} aria-pressed={view === "starter"} onClick={() => setView("starter")}>Starter board</button>
        <button type="button" style={chip(view === "archive")} aria-pressed={view === "archive"} onClick={() => { setView("archive"); setArchiveDay(null); }}>Archive (PLUS)</button>
      </div>

      {view === "archive" && archiveDay === null && (
        !archive ? (
          <div className="locknote">
            🔒 The Daily Line-Up archive is a PLUS shelf: every past board for your certification, playable,
            from the launch day (October 20, 2026) forward. Today&apos;s board and the starter board stay free to members.
          </div>
        ) : (
          <div>
            <p className="lede">Every board day since the launch epoch, newest first. Marks show only on this device — anyone who uses this browser can see and change them, and signing out clears them.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, margin: "14px 0" }}>
              {(archive[cert] || []).map(({ day }) => {
                const m = marks[`${cert}_d${day}`];
                return (
                  <button type="button" key={day} style={{ ...chip(false), textAlign: "left" }} onClick={() => setArchiveDay(day)}>
                    {dayStr(day)}{m === "solved" ? " — solved" : m === "attempted" ? " — attempted" : ""}
                  </button>
                );
              })}
            </div>
          </div>
        )
      )}

      {board && (
        <BoardPlay
          key={`${cert}_${bk}`}
          board={board}
          cert={cert}
          bk={bk}
          title={`${certNames[cert]} — ${title}`}
          onMark={setMarks}
        />
      )}
    </div>
  );
}

function BoardPlay({ board, cert, bk, title, onMark }: {
  board: DailyBoard;
  cert: string;
  bk: string;
  title: string;
  onMark: (m: Record<string, string>) => void;
}) {
  const boardSig = String(hashSeed(board.groups.map((g) => g.t).join("|")));
  const savedRaw = useSyncExternalStore(subscribeStore, () => snapFor(stateKey(cert, bk)), () => null);
  const saved: Saved | null = useMemo(() => {
    if (!savedRaw) return null;
    try {
      const s = JSON.parse(savedRaw) as Saved;
      return s && s.boardSig === boardSig ? s : null;
    } catch { return null; }
  }, [savedRaw, boardSig]);
  // The inner board mounts fresh once the saved snapshot lands (its state
  // initializers read `saved`), so a resumed board renders exactly once
  // with the saved state — no effect, no hydration mismatch.
  return (
    <BoardPlayInner
      key={saved ? `saved_${boardSig}` : `fresh_${boardSig}`}
      board={board} cert={cert} bk={bk} title={title} onMark={onMark} saved={saved} boardSig={boardSig}
    />
  );
}

function BoardPlayInner({ board, cert, bk, title, onMark, saved, boardSig }: {
  board: DailyBoard;
  cert: string;
  bk: string;
  title: string;
  onMark: (m: Record<string, string>) => void;
  saved: Saved | null;
  boardSig: string;
}) {
  const [sel, setSel] = useState<string[]>([]);
  const [locked, setLocked] = useState<number[]>(saved?.locked || []);
  const [solveOrder, setSolveOrder] = useState<number[]>(saved?.solveOrder || []);
  const [mistakes, setMistakes] = useState(saved?.mistakes || 0);
  const [status, setStatus] = useState<"playing" | "won" | "lost">((saved?.status as "playing" | "won" | "lost") || "playing");
  const [msg, setMsg] = useState("");
  const [shared, setShared] = useState(false);
  const [shareFailed, setShareFailed] = useState(false);

  function persist(next: { locked: number[]; solveOrder: number[]; mistakes: number; status: string }) {
    lsSet(stateKey(cert, bk), { ...next, boardSig });
    if (next.status === "won" || next.status === "lost") {
      const m = { ...(lsGet<Record<string, string>>(MARKS_KEY) || {}) };
      const k = `${cert}_${bk}`;
      if (next.status === "won") m[k] = "solved";
      else if (m[k] !== "solved") m[k] = "attempted";
      lsSet(MARKS_KEY, m);
      onMark(m);
    }
  }

  function submit() {
    if (status !== "playing" || sel.length !== board.groups[0].items.length) return;
    const groupOf = (item: string) => board.groups.findIndex((g) => g.items.includes(item));
    const target = groupOf(sel[0]);
    const exact = sel.every((it) => groupOf(it) === target) && !locked.includes(target);
    if (exact) {
      const nl = [...locked, target];
      const ns = [...solveOrder, target];
      const won = nl.length === board.groups.length;
      setLocked(nl); setSolveOrder(ns); setSel([]);
      setStatus(won ? "won" : "playing");
      setMsg((won ? "Board complete — every group found. " : "Locked. ") + board.groups[target].r);
      persist({ locked: nl, solveOrder: ns, mistakes, status: won ? "won" : "playing" });
      return;
    }
    const nm = mistakes + 1;
    setMistakes(nm);
    let best = 0;
    board.groups.forEach((g, gi) => {
      if (locked.includes(gi)) return;
      best = Math.max(best, sel.filter((it) => groupOf(it) === gi).length);
    });
    if (nm >= 4) {
      setStatus("lost"); setSel([]);
      setMsg("That is the fourth mistake — the board ends here. All four rules are printed below; the missed category is the study note.");
      persist({ locked, solveOrder, mistakes: nm, status: "lost" });
    } else if (best === board.groups[0].items.length - 1) {
      setMsg("One away — three of those four belong together. One does not.");
      persist({ locked, solveOrder, mistakes: nm, status: "playing" });
    } else {
      setMsg(`Not a group. That is mistake ${nm} of 4.`);
      persist({ locked, solveOrder, mistakes: nm, status: "playing" });
    }
  }

  async function shareBoard() {
    try {
      if (!navigator.clipboard) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(shareText());
      setShared(true);
      setShareFailed(false);
    } catch {
      setShared(false);
      setShareFailed(true);
    }
  }

  function shareText(): string {
    const rows: string[] = [];
    solveOrder.forEach((_, i) => rows.push(COLORS[i % 4].repeat(4)));
    for (let r = solveOrder.length; r < board.groups.length; r++) rows.push(BLANK.repeat(4));
    const date = bk === "starter" ? "Starter board" : dayStr(parseInt(bk.slice(1), 10));
    const certName = title.split(" — ")[0];
    return `🧩 The Daily Line-Up — ${certName} — ${date}\n${rows.join("\n")}${mistakes > 0 ? `\n${"✖".repeat(mistakes)}` : ""}`;
  }

  return (
    <div>
      <h3 style={{ marginTop: 18 }}>{title}</h3>
      <p className="lede">
        Tap {board.groups[0].items.length} items that belong together, then submit. A correct group locks and
        prints its rule. Four mistakes end the board. No clock — the board waits for you.
      </p>
      {solveOrder.map((gi, i) => (
        <div key={gi} style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "12px 14px", margin: "10px 0", background: "#F7F4EE" }}>
          <p>{COLORS[i % 4].repeat(4)} <b>{board.groups[gi].t}</b></p>
          <p>{board.groups[gi].items.join(" · ")}</p>
          <p>{board.groups[gi].r} <span style={{ color: "var(--slate)", fontSize: ".88em" }}>{board.groups[gi].cite}</span></p>
        </div>
      ))}
      {status === "lost" && board.groups.map((g, gi) => (
        locked.includes(gi) ? null : (
          <div key={gi} style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "12px 14px", margin: "10px 0", background: "#F7F4EE" }}>
            <p>{BLANK.repeat(4)} <b>{g.t}</b></p>
            <p>{g.items.join(" · ")}</p>
            <p>{g.r} <span style={{ color: "var(--slate)", fontSize: ".88em" }}>{g.cite}</span></p>
          </div>
        )
      ))}
      {status === "playing" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, margin: "16px 0" }}>
            {shuffled(board.groups.flatMap((g, gi) => (locked.includes(gi) ? [] : g.items)), `${cert}_${bk}`).map((it) => {
              const on = sel.includes(it);
              return (
                <button type="button" key={it} aria-pressed={on} onClick={() => {
                  setSel((s) => (s.includes(it) ? s.filter((x) => x !== it) : s.length < board.groups[0].items.length ? [...s, it] : s));
                }} style={{ minHeight: 52, padding: 12, borderRadius: 10, border: "2px solid var(--ink)", fontWeight: 600, cursor: "pointer", background: on ? "var(--ink)" : "#fff", color: on ? "#F7F4EE" : "inherit" }}>
                  {it}
                </button>
              );
            })}
          </div>
          <p>
            <button type="button" onClick={submit} disabled={sel.length !== board.groups[0].items.length}
              style={{ minHeight: 52, padding: "12px 22px", borderRadius: 10, border: "2px solid #B3271E", background: "#B3271E", color: "#fff", fontWeight: 700, cursor: "pointer", opacity: sel.length === board.groups[0].items.length ? 1 : 0.45 }}>
              Submit these {board.groups[0].items.length}
            </button>{" "}
            <span role="status" aria-live="polite">Mistakes: {mistakes > 0 ? "✖".repeat(mistakes) : "—"} ({mistakes} of 4)</span>
          </p>
        </>
      )}
      {status !== "playing" && (
        <p>
          <button type="button" onClick={shareBoard}
            style={{ minHeight: 52, padding: "12px 22px", borderRadius: 10, border: "2px solid #B3271E", background: "#B3271E", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
            {shared ? "Copied — paste it anywhere" : "Share this board"}
          </button>{" "}
          <button type="button" onClick={() => { try { localStorage.removeItem(stateKey(cert, bk)); } catch { /* noop */ } setLocked([]); setSolveOrder([]); setMistakes(0); setStatus("playing"); setSel([]); setMsg(""); setShared(false); setShareFailed(false); }}
            style={chip(false)}>
            Clear &amp; replay
          </button>
        </p>
      )}
      <p role="status" aria-live="polite" style={shareFailed ? undefined : { margin: 0 }}>{shareFailed ? "Copy failed — this browser would not write to the clipboard. Nothing was copied; try again, or share the board another way." : ""}</p>
      <p role="status" aria-live="polite" style={msg ? undefined : { margin: 0 }}>{msg ?? ""}</p>
      {status === "won" && <p>Solved. This board is marked solved in your archive.</p>}
    </div>
  );
}
