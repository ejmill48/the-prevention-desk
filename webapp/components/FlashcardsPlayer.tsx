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
import { deletterOptionReferences } from "@/lib/option-permutation";
import { useHydrated } from "@/lib/use-hydrated";
import { persistVerified, reconcileUnresolved, type PersistVerdict } from "@/lib/device-stores";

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
 *
 * Increment 18 (accessibility): the card's hidden face is
 * aria-hidden, so the answer is no longer exposed to AT before
 * the flip (backface-visibility is visual only); the card is no
 * longer a div with role="button" swallowing its own content —
 * the Flip card button is the keyboard path, clicking the card
 * remains a pointer shortcut; the stage is a polite live region
 * so advancing/flipping announces the card now showing; focus is
 * managed across the self-unmounting controls (deck pick → stage,
 * flip → Know it, mark → Flip or the completion heading); the
 * smooth scrolls honor prefers-reduced-motion (the CSS kill
 * switch cannot override an explicit JS behavior:"smooth");
 * decorative symbols are aria-hidden. Browser/screen-reader
 * behavior NOT TESTED — headless source checks only.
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

/* Inc372 (second-round / store-wipe cure): the READ is fenced
 * too. A transient getItem throw or unparseable/shape-invalid bytes
 * are NOT an empty store — deriving {} from them and verified-writing
 * it erased both decks. Only a genuinely absent key is valid-empty;
 * uncertain priors block every migration/start/mark/write and surface
 * a warning with retry, raw bytes untouched. */
type LoadResult =
  | { kind: "ok"; store: PileStore; raw: string | null }
  | { kind: "unavailable" }
  | { kind: "invalid"; raw: string };

function isPileStore(v: unknown): v is PileStore {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  return Object.values(v as Record<string, unknown>).every(
    (e) =>
      !!e &&
      typeof e === "object" &&
      !Array.isArray(e) &&
      ["know", "learn"].every((k) => {
        const a = (e as Record<string, unknown>)[k];
        return a === undefined || (Array.isArray(a) && a.every((n) => typeof n === "number"));
      }),
  );
}

function loadStoreResult(): LoadResult {
  /* Inc389 (Inc381 durability, legacy limb): reconcile any
   * unresolved fence BEFORE reading or deriving wasDue/state — a
   * healed retry must recompute from the restored prior, or the
   * due-cleared marker is skipped because the landed-but-unverified
   * bytes already rescheduled the card. An unreconciled fence is
   * unavailable: nothing is read, derived, or overwritten. */
  if (!reconcileUnresolved(LSKEY)) return { kind: "unavailable" };
  let raw: string | null;
  try {
    raw = localStorage.getItem(LSKEY);
  } catch {
    return { kind: "unavailable" };
  }
  if (raw === null) return { kind: "ok", store: {}, raw: null };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPileStore(parsed)) return { kind: "invalid", raw };
    return { kind: "ok", store: parsed, raw };
  } catch {
    return { kind: "invalid", raw };
  }
}

const READ_NOTICE =
  "Your saved flashcard piles could not be read on this device, so nothing was changed — your piles are still stored as they were. Reload this page to retry; if this keeps happening, check this browser's storage settings.";

/* Increment 355 (Inc17/18 cure): piles persist only through the shared
 * verified write — exact-match readback, fail-closed, three-way
 * verdict. A silent drop or throw is never a saved pile. */
function saveStore(all: PileStore): PersistVerdict {
  return persistVerified(LSKEY, JSON.stringify(all));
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

/* Queue construction shared by a picker start and the derived
 * ?deck= deep-link session: due cards lead, then shuffled fresh;
 * an exhausted deck reshuffles its learning pile, then everything. */
function buildQueue(
  total: number,
  p: FlashcardPileEntry,
  today: string,
): { q: number[]; resumed: boolean; dueLead: number } {
  const dueIdx = dueList(p, today).map((d) => d.idx);
  const doneIdx = new Set([...p.know, ...p.learn]);
  const fresh: number[] = [];
  for (let i = 0; i < total; i++) if (!doneIdx.has(i)) fresh.push(i);
  const resumed = p.know.length + p.learn.length > 0;
  let q = [...dueIdx, ...shuffle(fresh)];
  if (!q.length) {
    if (p.learn.length) q = shuffle(p.learn);
    else q = shuffle(Array.from({ length: total }, (_, i) => i));
  }
  return { q, resumed, dueLead: dueIdx.length };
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
  const hydrated = useHydrated();
  /* The hydrated pile store is derived, not state (Inc193, GitLab
     #15): gated on `hydrated`, so the server/first client render
     still shows the empty picker and localStorage is only read
     after hydration — no hydration mismatch. The RD-2 migration
     runs in the derivation exactly as the old mount effect ran it
     (every deck slug, pre-change saves gain their schedule); the
     write-back stays a true side effect below. The first commit
     (deck start, mark, restart) materializes `storeOverride`,
     which overrides the derivation thereafter. */
  const [storeOverride, setStoreOverride] = useState<PileStore | null>(null);
  const [sessionOverride, setSessionOverride] = useState<Session | null>(null);
  const [finished, setFinished] = useState(false);
  /* Increment 355: truthful save surface — set on any non-VERIFIED_SAVED
   * pile write; the session does not advance past it. */
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  /* The session's "today", minted once by the state initializer and
   * read as a plain value everywhere (the ref it replaces was written
   * only here, at mount, and read during render). */
  const [today] = useState<string>(() => localDayStr(new Date()));
  const deepLinkedRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const doneRef = useRef<HTMLDivElement | null>(null);
  /* Increment 18: focus landings for the self-unmounting
   * Flip / Know-it controls. */
  const flipButtonRef = useRef<HTMLButtonElement | null>(null);
  const knowButtonRef = useRef<HTMLButtonElement | null>(null);

  const derived = useMemo(() => {
    if (!hydrated)
      return { store: {} as PileStore, changed: false, session: null as Session | null, readNotice: null as string | null, raw: null as string | null };
    const loaded = loadStoreResult();
    if (loaded.kind !== "ok")
      return { store: {} as PileStore, changed: false, session: null as Session | null, readNotice: READ_NOTICE, raw: null as string | null };
    const st = loaded.store;
    let changed = false;
    for (const slug of slugs) {
      const p = pilesOf(st, slug);
      if (ensureSchedule(p, today)) {
        st[slug] = p;
        changed = true;
      }
    }
    /* The ?deck= deep link derives its session here too (the old
       mount effect called startDeck, whose setState is the same
       error one hop removed). Queue, resumed/due-lead, and the
       store entry startDeck committed are identical; the
       scroll/focus landing stays an effect below. */
    let session: Session | null = null;
    const want = new URLSearchParams(window.location.search).get("deck");
    if (want && decks[want]) {
      const p = pilesOf(st, want);
      const { q, resumed, dueLead } = buildQueue(decks[want].cards.length, p, today);
      st[want] = p;
      changed = true;
      session = { slug: want, queue: q, i: 0, flipped: false, resumed, dueLead };
    }
    return { store: st, changed, session, readNotice: null as string | null, raw: loaded.raw };
  }, [hydrated, slugs, today, decks]);
  const store: PileStore = storeOverride ?? derived.store;
  const session: Session | null = sessionOverride ?? derived.session;

  const commit = useCallback((next: PileStore, preimage?: string | null): PersistVerdict => {
    /* Expected-preimage fence: re-read before writing; an uncertain
     * or changed prior aborts — never overwrite what we did not read. */
    const reread = loadStoreResult();
    if (reread.kind !== "ok" || (preimage !== undefined && reread.raw !== preimage)) {
      setSaveNotice(READ_NOTICE);
      return "UNKNOWN";
    }
    const verdict = saveStore(next);
    if (verdict === "VERIFIED_SAVED") {
      setStoreOverride(next);
      setSaveNotice(null);
    } else {
      setSaveNotice(
        verdict === "UNKNOWN"
          ? "Your piles could not be verified as saved on this device, so whether that change is recorded is uncertain. Reload this page to see what is actually saved, then try again — the retry reconciles storage first."
          : "Your piles could not be saved on this device (storage unavailable or full), so that change was not recorded. Check this browser's storage settings, then try again.",
      );
    }
    return verdict;
  }, []);

  const startDeck = useCallback(
    (slug: string, queue?: number[]) => {
      const total = decks[slug].cards.length;
      const loaded = loadStoreResult();
      if (loaded.kind !== "ok") { setSaveNotice(READ_NOTICE); return; }
      let st = loaded.store;
      const p = pilesOf(st, slug);
      let resumed = false;
      let dueLead = 0;
      let q = queue;
      if (!q) {
        ({ q, resumed, dueLead } = buildQueue(total, p, today));
      }
      st = { ...st, [slug]: p };
      if (commit(st, loaded.raw) !== "VERIFIED_SAVED") return;
      setSessionOverride({ slug, queue: q, i: 0, flipped: false, resumed, dueLead });
      setFinished(false);
      requestAnimationFrame(() => {
        /* Increment 18: honor reduced motion (JS smooth scroll
         * ignores the CSS kill switch) and move focus to the
         * stage — before, focus stayed on the picker and a
         * keyboard learner tabbed through every remaining deck
         * button to reach Flip. */
        stageRef.current?.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
        stageRef.current?.focus({ preventScroll: true });
      });
    },
    [decks, commit, today],
  );

  /* Migration write-back: the one true side effect of hydration,
     declared before the deep-link effect so a deep-linked start
     reads the migrated store, as the old mount effect ordered it. */
  useEffect(() => {
    /* Verified write-back; on failure the mark/start gates
     * below surface the truth before any advance. */
    if (derived.changed) {
      const reread = loadStoreResult();
      if (reread.kind === "ok" && reread.raw === derived.raw) saveStore(derived.store);
    }
  }, [derived]);

  /* Deep-link landing: scroll + focus the derived session's stage
     once (the session itself is derived above; this is the true
     side effect startDeck's rAF performed). */
  useEffect(() => {
    if (!derived.session || deepLinkedRef.current) return;
    deepLinkedRef.current = true;
    requestAnimationFrame(() => {
      stageRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
      stageRef.current?.focus({ preventScroll: true });
    });
  }, [derived.session]);

  const flip = useCallback(() => {
    if (session && !session.flipped)
      setSessionOverride({ ...session, flipped: true });
    /* Increment 18: Flip unmounts itself; land on Know it. */
    requestAnimationFrame(() => knowButtonRef.current?.focus());
  }, [session]);

  const finish = useCallback(() => {
    setFinished(true);
    requestAnimationFrame(() => {
      doneRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
      /* Increment 18: the mark button unmounted; land on the
       * completion block instead of the page body. */
      doneRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const mark = useCallback(
    (known: boolean) => {
      if (!session) return;
      const idx = session.queue[session.i];
      const loaded = loadStoreResult();
      if (loaded.kind !== "ok") { setSaveNotice(READ_NOTICE); return; }
      const st = loaded.store;
      const p = pilesOf(st, session.slug);
      const wasDue = dueList(p, today).some((e) => e.idx === idx);
      p.know = p.know.filter((i) => i !== idx);
      p.learn = p.learn.filter((i) => i !== idx);
      (known ? p.know : p.learn).push(idx);
      onMark(p, idx, known ? "know" : "learn", today);
      const next = { ...st, [session.slug]: p };
      /* Increment 355: advance/finish and the due-cleared marker happen
       * only on VERIFIED_SAVED; rollback/unknown keep this card. */
      if (commit(next, loaded.raw) !== "VERIFIED_SAVED") return;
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
        setSessionOverride({ ...session, i: session.i + 1 });
        finish();
      } else {
        setSessionOverride({ ...session, i: session.i + 1, flipped: false });
        /* Increment 18: the mark buttons unmount with the flip
         * reset; land on the next card's Flip. */
        requestAnimationFrame(() => flipButtonRef.current?.focus());
      }
    },
    [session, commit, finish, today],
  );

  const restart = useCallback(() => {
    if (!session) return;
    const loaded = loadStoreResult();
    if (loaded.kind !== "ok") { setSaveNotice(READ_NOTICE); return; }
    const st = loaded.store;
    delete st[session.slug];
    if (commit({ ...st }, loaded.raw) !== "VERIFIED_SAVED") return;
    startDeck(session.slug);
  }, [session, commit, startDeck]);

  const reviewLearn = useCallback(() => {
    if (!session) return;
    const loaded = loadStoreResult();
    if (loaded.kind !== "ok") { setSaveNotice(READ_NOTICE); return; }
    const p = pilesOf(loaded.store, session.slug);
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
                {sorted ? (
                  <>
                    {" · "}
                    <span aria-hidden="true">▶</span> in progress — {p.know.length}{" "}
                    known, {p.learn.length} still learning
                  </>
                ) : null}
                {dueN ? (
                  <>
                    {" · "}
                    <span aria-hidden="true">⏰</span> {dueN} due when
                    you&apos;re ready
                  </>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {derived.readNotice !== null && saveNotice === null && (
        <p role="alert">
          <strong>{derived.readNotice}</strong>
        </p>
      )}
      {saveNotice !== null && (
        <p role="alert">
          <strong>{saveNotice}</strong>
        </p>
      )}

      {session && !finished && card && sessionPiles && (
        <div
          className="fc-stage"
          ref={stageRef}
          tabIndex={-1}
          role="group"
          aria-label={`${decks[session.slug].name} flashcard session`}
        >
          <p className="fc-meta">
            <span>
              {decks[session.slug].name}
              {session.dueLead ? (
                <>
                  {" — "}
                  <span aria-hidden="true">⏰</span> starting with{" "}
                  {session.dueLead} due
                </>
              ) : null}
              {session.resumed ? (
                <>
                  {" — "}
                  <span aria-hidden="true">▶</span> picked up where you left
                  off
                </>
              ) : null}
            </span>{" "}
            · <span>Card {session.i + 1} of {session.queue.length}</span>
          </p>
          {/* Increment 18: polite live region over the card face;
              the hidden face is aria-hidden so its text (the
              answer, before the flip) is not exposed to AT. The
              card click is a pointer shortcut only — Flip card
              below is the keyboard/AT path, so the card itself is
              not a button and its content stays readable. */}
          <div aria-live="polite" aria-atomic="true">
            <div className="fc-card" onClick={flip}>
              <div className={session.flipped ? "fc-inner flipped" : "fc-inner"}>
                <div className="fc-face fc-front" aria-hidden={session.flipped}>
                  <span className="fc-domain">{card.d}</span>
                  <p className="fc-q">{renderInlineText(card.q, "fcq")}</p>
                  <p className="fc-hint">
                    Tap the card or use Flip card to see the answer
                  </p>
                </div>
                <div className="fc-face fc-back" aria-hidden={!session.flipped}>
                  <span className="fc-domain">Answer</span>
                  <p className="fc-a">{renderInlineText(card.a, "fca")}</p>
                  <p className="fc-w">{renderInlineText(deletterOptionReferences(card.w), "fcw")}</p>
                  <p className="fc-c">{renderInlineText(card.c, "fcc")}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="fc-controls">
            {!session.flipped ? (
              <button
                type="button"
                className="btn alt"
                ref={flipButtonRef}
                onClick={flip}
              >
                Flip card
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn"
                  ref={knowButtonRef}
                  onClick={() => mark(true)}
                >
                  <span aria-hidden="true">✓</span> Know it
                </button>
                <button type="button" className="btn alt" onClick={() => mark(false)}>
                  <span aria-hidden="true">↻</span> Still learning
                </button>
              </>
            )}
          </div>
          <p className="fc-score" role="status" aria-live="polite">
            Know it: {sessionPiles.know.length} · Still learning:{" "}
            {sessionPiles.learn.length}
            {saveNotice === null ? " · piles saved on this device" : ""}
          </p>
        </div>
      )}

      {session && finished && sessionPiles && (
        <div className="fc-done" ref={doneRef} tabIndex={-1}>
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
  /* The merged marks are derived, not state (Inc190, GitLab #15):
     gated on `hydrated`, so the server/first client render still
     shows the empty strip and localStorage is only read after
     hydration — no hydration mismatch. The effect below keeps
     only the write-back + pd-marks event, the true side effects. */
  const { earned, changed: marksChanged } = useMemo(() => {
    if (!hydrated) return { earned: {} as Record<string, string>, changed: false };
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
    return { earned: merged, changed };
  }, [store, decks, hydrated]);

  useEffect(() => {
    if (!marksChanged) return;
    try {
      localStorage.setItem(MARKS_KEY, JSON.stringify(earned));
      window.dispatchEvent(new Event("pd-marks"));
    } catch {
      /* the strip still renders this session's view */
    }
  }, [earned, marksChanged]);

  return (
    <div className="card" style={{ marginTop: 18 }}>
      <span className="status">Desk Marks</span>
      <h3>
        <span aria-hidden="true">🛡️</span> Your service record at the Desk
      </h3>
      <p style={{ color: "var(--slate)" }}>
        Marks fill in as the work lands and never un-earn. Clear a full deck into the Know pile
        and the Deck Cleared mark lands here.
      </p>
      <ul role="list" className="marks-strip">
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
                loading="lazy"
                decoding="async"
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

/* Increment 18: JS-driven smooth scrolling must check the OS
 * setting itself — the stylesheet's reduced-motion kill switch
 * cannot override an explicit behavior:"smooth". */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
