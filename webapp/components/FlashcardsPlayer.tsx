"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MARK_DEFS,
  dueCount,
  dueList,
  ensureSchedule,
  localDayStr,
  marksFromStaticEvidence,
  onMark,
  readStreakRaw,
  type FlashcardPileEntry,
} from "@/lib/retention";
import { renderInlineText } from "@/lib/companion-render";

/**
 * The flashcards engine — the webapp port of the baked site's
 * flashcards.js + RD-2 schedule (files/site/flashcards.js,
 * files/site/retention.js), folded by the Site-Tree Migration build
 * pass (Oct 21, 2026; inventory §4/§5). Behavior is the composed
 * engine's, rule for rule: pick a deck, flip the card, sort Know it /
 * Still learning; due cards lead the next session on the RD-2 ladder
 * (Learn -> +1d -> +3d -> +7d -> graduate); piles persist on this
 * device under the SAME store key and shape the site engine wrote
 * (pd_flashcards_v1), so a member's piles survive the fold. The Desk
 * Marks strip at the foot renders from the same local evidence the
 * site used (diagnostics, streak, piles) into the shared pd_marks_v1
 * record — the profile's DeskMarks reads the same store.
 */

export interface FlashCard {
  d: string;
  q: string;
  a: string;
  w: string;
  c: string;
}

export interface FlashDeck {
  name: string;
  color: string;
  cards: FlashCard[];
}

export type FlashDecks = Record<string, FlashDeck>;

const LSKEY = "pd_flashcards_v1";
const MARKS_KEY = "pd_marks_v1";
const DUE_CLEARED_KEY = "pd_due_cleared_v1";

type PileStore = Record<string, FlashcardPileEntry>;

function loadStore(): PileStore {
  try {
    return (JSON.parse(localStorage.getItem(LSKEY) ?? "{}") as PileStore) || {};
  } catch {
    return {};
  }
}

function saveStore(all: PileStore) {
  try {
    localStorage.setItem(LSKEY, JSON.stringify(all));
  } catch {
    /* storage full/blocked — the session still plays, piles just don't persist */
  }
}

function pilesOf(store: PileStore, slug: string): FlashcardPileEntry {
  const p = store[slug] ?? { know: [], learn: [] };
  return { know: p.know ?? [], learn: p.learn ?? [], due: p.due, stage: p.stage };
}

function shuffle<T>(a: T[]): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface Session {
  slug: string;
  queue: number[];
  i: number;
  flipped: boolean;
  resumed: boolean;
  dueLead: number;
}

export default function FlashcardsPlayer({
  decks,
  plus,
  deckTag = "free deck",
}: {
  decks: FlashDecks;
  plus: boolean;
  /** The picker's per-deck noun ("44 cards · free deck"). The /flashcards
   *  starter decks are free for members, so that is the default; gated
   *  surfaces that mount this player (the IBC Module decks) pass their
   *  own noun so the chip never misdescribes the deck's terms. */
  deckTag?: string;
}) {
  const slugs = useMemo(() => Object.keys(decks), [decks]);
  const [store, setStore] = useState<PileStore>({});
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [finished, setFinished] = useState(false);
  /* The session's "today", minted once by the state initializer and
   * read as a plain value everywhere (the ref it replaces was written
   * only here, at mount, and read during render). */
  const [today] = useState<string>(() => localDayStr(new Date()));
  const deepLinkedRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const doneRef = useRef<HTMLDivElement | null>(null);

  const commit = useCallback((next: PileStore) => {
    saveStore(next);
    setStore(next);
  }, []);

  const startDeck = useCallback(
    (slug: string, queue?: number[]) => {
      const total = decks[slug].cards.length;
      let st = loadStore();
      const p = pilesOf(st, slug);
      let resumed = false;
      let dueLead = 0;
      let q = queue;
      if (!q) {
        const dueIdx = dueList(p, today).map((d) => d.idx);
        const doneIdx = new Set([...p.know, ...p.learn]);
        const fresh: number[] = [];
        for (let i = 0; i < total; i++) if (!doneIdx.has(i)) fresh.push(i);
        resumed = p.know.length + p.learn.length > 0;
        q = [...dueIdx, ...shuffle(fresh)];
        if (!q.length) {
          if (p.learn.length) q = shuffle(p.learn);
          else q = shuffle(Array.from({ length: total }, (_, i) => i));
        }
        dueLead = dueIdx.length;
      }
      st = { ...st, [slug]: p };
      commit(st);
      setSession({ slug, queue: q, i: 0, flipped: false, resumed, dueLead });
      setFinished(false);
      requestAnimationFrame(() =>
        stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    },
    [decks, commit, today],
  );

  // Hydrate: load piles, run the RD-2 migration the site picker ran on
  // every render (pre-change saves gain their schedule), honor the
  // ?deck= deep link once.
  useEffect(() => {
    const st = loadStore();
    let changed = false;
    for (const slug of slugs) {
      const p = pilesOf(st, slug);
      if (ensureSchedule(p, today)) {
        st[slug] = p;
        changed = true;
      }
    }
    if (changed) saveStore(st);
    setStore(st);
    setHydrated(true);
    if (!deepLinkedRef.current) {
      deepLinkedRef.current = true;
      const want = new URLSearchParams(window.location.search).get("deck");
      if (want && decks[want]) startDeck(want);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slugs]);

  const flip = useCallback(() => {
    setSession((s) => (s && !s.flipped ? { ...s, flipped: true } : s));
  }, []);

  const finish = useCallback(() => {
    setFinished(true);
    requestAnimationFrame(() =>
      doneRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }, []);

  const mark = useCallback(
    (known: boolean) => {
      if (!session) return;
      const idx = session.queue[session.i];
      const st = loadStore();
      const p = pilesOf(st, session.slug);
      const wasDue = dueList(p, today).some((e) => e.idx === idx);
      p.know = p.know.filter((i) => i !== idx);
      p.learn = p.learn.filter((i) => i !== idx);
      (known ? p.know : p.learn).push(idx);
      onMark(p, idx, known ? "know" : "learn", today);
      const next = { ...st, [session.slug]: p };
      commit(next);
      // RD-1 completion marker: a due card was just reviewed and
      // today's due queue is now empty (keyed to today, so a stale
      // marker can never match).
      if (wasDue && dueCount(next, today) === 0) {
        try {
          localStorage.setItem(DUE_CLEARED_KEY, today);
        } catch {
          /* marker is best-effort */
        }
      }
      if (session.i + 1 >= session.queue.length) {
        setSession({ ...session, i: session.i + 1 });
        finish();
      } else {
        setSession({ ...session, i: session.i + 1, flipped: false });
      }
    },
    [session, commit, finish, today],
  );

  const restart = useCallback(() => {
    if (!session) return;
    const st = loadStore();
    delete st[session.slug];
    commit({ ...st });
    startDeck(session.slug);
  }, [session, commit, startDeck]);

  const reviewLearn = useCallback(() => {
    if (!session) return;
    const p = pilesOf(loadStore(), session.slug);
    if (p.learn.length) startDeck(session.slug, shuffle(p.learn));
  }, [session, startDeck]);

  const card =
    session && session.i < session.queue.length
      ? decks[session.slug].cards[session.queue[session.i]]
      : null;
  const sessionPiles = session ? pilesOf(store, session.slug) : null;

  return (
    <>
      <div className="fc-picker">
        {slugs.map((slug) => {
          const d = decks[slug];
          const p = pilesOf(store, slug);
          const sorted = p.know.length + p.learn.length;
          const dueN = hydrated ? dueList(p, today).length : 0;
          return (
            <button
              key={slug}
              type="button"
              className="fc-pick"
              style={{ borderTopColor: d.color }}
              onClick={() => startDeck(slug)}
            >
              <b>{d.name}</b>
              <span>
                {d.cards.length} cards · {deckTag}
                {sorted
                  ? ` · ▶ in progress — ${p.know.length} known, ${p.learn.length} still learning`
                  : ""}
                {dueN ? ` · ⏰ ${dueN} due when you're ready` : ""}
              </span>
            </button>
          );
        })}
      </div>

      {session && !finished && card && sessionPiles && (
        <div className="fc-stage" ref={stageRef}>
          <p className="fc-meta">
            <span>
              {decks[session.slug].name}
              {session.dueLead ? ` — ⏰ starting with ${session.dueLead} due` : ""}
              {session.resumed ? " — ▶ picked up where you left off" : ""}
            </span>{" "}
            · <span>Card {session.i + 1} of {session.queue.length}</span>
          </p>
          <div
            className="fc-card"
            tabIndex={0}
            role="button"
            aria-label="Flashcard. Press Enter to flip the card."
            onClick={flip}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                flip();
              }
            }}
          >
            <div className={session.flipped ? "fc-inner flipped" : "fc-inner"}>
              <div className="fc-face fc-front">
                <span className="fc-domain">{card.d}</span>
                <p className="fc-q">{renderInlineText(card.q, "fcq")}</p>
                <p className="fc-hint">Tap the card or hit Flip to see the answer</p>
              </div>
              <div className="fc-face fc-back">
                <span className="fc-domain">Answer</span>
                <p className="fc-a">{renderInlineText(card.a, "fca")}</p>
                <p className="fc-w">{renderInlineText(card.w, "fcw")}</p>
                <p className="fc-c">{renderInlineText(card.c, "fcc")}</p>
              </div>
            </div>
          </div>
          <div className="fc-controls">
            {!session.flipped ? (
              <button type="button" className="btn alt" onClick={flip}>
                Flip card
              </button>
            ) : (
              <>
                <button type="button" className="btn" onClick={() => mark(true)}>
                  ✓ Know it
                </button>
                <button type="button" className="btn alt" onClick={() => mark(false)}>
                  ↻ Still learning
                </button>
              </>
            )}
          </div>
          <p className="fc-score" role="status" aria-live="polite">
            ✓ Know it: {sessionPiles.know.length} · ↻ Still learning: {sessionPiles.learn.length} ·
            💾 piles saved on this device
          </p>
        </div>
      )}

      {session && finished && sessionPiles && (
        <div className="fc-done" ref={doneRef}>
          <h3>Deck complete</h3>
          <p role="status" aria-live="polite">
            Deck progress saved: {sessionPiles.know.length} of {decks[session.slug].cards.length}{" "}
            known, {sessionPiles.learn.length} still learning. The learning pile is where the
            points are — it will be waiting right here next time you open this deck.
          </p>
          <p>
            <button type="button" className="btn" onClick={restart}>
              Restart this deck
            </button>{" "}
            {sessionPiles.learn.length > 0 && (
              <button type="button" className="btn alt" onClick={reviewLearn}>
                Review the Still-learning pile
              </button>
            )}
          </p>
        </div>
      )}

      <FlashcardsMarks store={store} plus={plus} decks={decks} hydrated={hydrated} />
    </>
  );
}

/**
 * The Desk Marks strip — RD-3 from this device's local evidence, the
 * site's strip ported: diagnostics (First Rep), the QOTD streak
 * (7-Day Streak), and the piles themselves (Deck Cleared). Merges
 * into the shared pd_marks_v1 record (first-earned date wins, never
 * un-earns) and renders with the locked emblem cuts, dark variants
 * on this carbon ground (the DeskMarks component's R-2 rule).
 */
function FlashcardsMarks({
  store,
  plus,
  decks,
  hydrated,
}: {
  store: PileStore;
  plus: boolean;
  decks: FlashDecks;
  hydrated: boolean;
}) {
  const [earned, setEarned] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!hydrated) return;
    const today = localDayStr(new Date());
    let merged: Record<string, string> = {};
    try {
      merged = (JSON.parse(localStorage.getItem(MARKS_KEY) ?? "{}") as Record<string, string>) || {};
    } catch {
      merged = {};
    }
    const diags: { date?: string }[] = [];
    for (const s of ["fi2", "fi1", "cfi", "ff1", "ff2", "emt"]) {
      try {
        const v = localStorage.getItem(`pd_diag_${s}`);
        if (v) diags.push(JSON.parse(v) as { date?: string });
      } catch {
        /* a corrupt diag record simply isn't evidence */
      }
    }
    let streak: { streak?: number } | null = null;
    try {
      const raw = readStreakRaw(localStorage);
      if (raw) streak = JSON.parse(raw) as { streak?: number };
    } catch {
      streak = null;
    }
    const deckTotals = Object.fromEntries(
      Object.entries(decks).map(([slug, d]) => [slug, d.cards.length]),
    );
    let changed = false;
    for (const mk of marksFromStaticEvidence({
      diags,
      streak,
      piles: store,
      deckTotals,
      today,
    })) {
      if (!merged[mk.id]) {
        merged[mk.id] = mk.earnedOn;
        changed = true;
      }
    }
    if (changed) {
      try {
        localStorage.setItem(MARKS_KEY, JSON.stringify(merged));
        window.dispatchEvent(new Event("pd-marks"));
      } catch {
        /* the strip still renders this session's view */
      }
    }
    setEarned(merged);
  }, [store, decks, hydrated]);

  return (
    <div className="card" style={{ marginTop: 18 }}>
      <span className="status">Desk Marks</span>
      <h3>🛡️ Your service record at the Desk</h3>
      <p style={{ color: "var(--slate)" }}>
        Marks fill in as the work lands and never un-earn. Clear a full deck into the Know pile
        and the Deck Cleared mark lands here.
      </p>
      <ul className="marks-strip">
        {MARK_DEFS.map((def) => {
          const on = earned[def.id];
          const lockedTeaser = !on && def.plus && !plus;
          return (
            <li key={def.id} className={on ? "dmark earned" : "dmark"}>
              {/* eslint-disable-next-line @next/next/no-img-element -- locked emblem-cut master at fixed 34px duty (DeskMarks pattern) */}
              <img
                src="/brand/emblem-tools-dark.svg"
                width={34}
                height={34}
                alt=""
                aria-hidden="true"
                style={on ? undefined : { opacity: 0.35, filter: "grayscale(1)" }}
              />
              <span className="mark-name">
                {lockedTeaser ? "🔒 " : ""}
                {def.name}
              </span>
              <span className="mark-cap">
                {on
                  ? `Earned ${new Date(`${on}T12:00:00`).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}`
                  : def.caption}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
