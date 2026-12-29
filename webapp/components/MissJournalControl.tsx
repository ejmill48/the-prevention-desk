"use client";

import Link from "next/link";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  MISS_JOURNAL_CAP_LINE,
  MISS_JOURNAL_SESSION_CAP,
  type MissJournalEntry,
} from "@/lib/miss-journal";
import type { CertSlug, GradeMode } from "@/lib/types";
import MissJournalEntryForm from "@/components/MissJournalEntryForm";
import { useState } from "react";

/**
 * The miss journal's review-screen surfaces (Hour 111; spec
 * §2.2) — mounted by QuizEngine on the POST-SET REVIEW screen
 * only, exactly where FlagQuestion mounts (D3's discipline: the
 * review screen only, never in-question, never on the results
 * summary):
 *
 *  - MissJournalControl (default): the per-row control, on
 *    MISSED rows only (the mount itself is gated by the row's
 *    wrong state in QuizEngine, and by a signed-in account —
 *    signed-out sample runs show no journal control, the
 *    TutorExplain suppression precedent: there is no account to
 *    hold a journal). The row's standing state after filing is
 *    "Journaled — cause: <label>" with a remove act.
 *  - MissJournalSessionBlock: the one session journal block at
 *    the review's foot — the session's three slots (filled
 *    entries named by cause label · open slots as the remaining
 *    allowance), the cap line when full, and the door into the
 *    journal face. The per-row controls answer to it through the
 *    shared store below: at the cap, a row's control shows the
 *    cap line, not a form.
 *
 * Both read the owner's journal ONCE through a module-level
 * shared store fed by GET /api/miss-journal (the owner's own
 * rows only — the route derives the owner from the session).
 */

/* The shared store ----------------------------------------------------------- */

type JournalStatus = "loading" | "ready" | "unavailable" | "error";

interface JournalStore {
  status: JournalStatus;
  entries: MissJournalEntry[];
}

let store: JournalStore = { status: "loading", entries: [] };
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(next: JournalStore) {
  store = next;
  for (const l of listeners) l();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): JournalStore {
  return store;
}

const SERVER_SNAPSHOT: JournalStore = { status: "loading", entries: [] };
function getServerSnapshot(): JournalStore {
  return SERVER_SNAPSHOT;
}

async function loadJournal(): Promise<void> {
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const res = await fetch("/api/miss-journal");
      if (res.status === 503) {
        emit({ status: "unavailable", entries: [] });
        return;
      }
      if (!res.ok) throw new Error(`journal read failed (${res.status})`);
      const data = (await res.json()) as { entries: MissJournalEntry[] };
      emit({ status: "ready", entries: data.entries });
    } catch {
      emit({ status: "error", entries: [] });
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export function applyCreated(entry: MissJournalEntry) {
  emit({ status: "ready", entries: [...store.entries, entry] });
}

export function applyDeleted(id: string) {
  emit({ status: store.status, entries: store.entries.filter((e) => e.id !== id) });
}

/** Replace one entry in place (a retry append changed it) — the
 *  journal face's acts answer through the same shared store, so
 *  the review controls and the face never disagree. (Exported
 *  with applyCreated/applyDeleted for the journal face,
 *  Website Construction Increment 08.) */
export function applyUpdated(entry: MissJournalEntry) {
  emit({
    status: store.status,
    entries: store.entries.map((e) => (e.id === entry.id ? entry : e)),
  });
}

/** The owner's journal, shared by every journal surface on the
 *  review screen: loaded once, mutated in place by the create /
 *  remove acts so the row controls and the session block never
 *  disagree. */
export function useMissJournal(): JournalStore & {
  sessionEntries: (sessionId: string) => MissJournalEntry[];
} {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => {
    if (snap.status === "loading") void loadJournal();
  }, [snap.status]);
  const sessionEntries = useCallback(
    (sessionId: string) => snap.entries.filter((e) => e.sessionId === sessionId),
    [snap.entries],
  );
  return { ...snap, sessionEntries };
}

/* The row control -------------------------------------------------------------- */

export default function MissJournalControl({
  questionId,
  sessionId,
  cert,
  mode,
}: {
  questionId: string;
  sessionId: string;
  cert: CertSlug;
  mode: GradeMode;
}) {
  const journal = useMissJournal();
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState(false);

  const mine = journal.sessionEntries(sessionId);
  const entry = mine.find(
    (e) => e.itemRef.kind === "question" && e.itemRef.questionId === questionId,
  );
  const atCap = mine.length >= MISS_JOURNAL_SESSION_CAP;

  async function remove() {
    if (!entry) return;
    setRemoving(true);
    try {
      const res = await fetch("/api/miss-journal/entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: entry.id, act: "delete" }),
      });
      if (!res.ok) throw new Error(`journal delete failed (${res.status})`);
      applyDeleted(entry.id);
    } catch {
      /* the standing state stays — the entry still stands */
    } finally {
      setRemoving(false);
    }
  }

  if (journal.status === "unavailable") {
    return (
      <p className="flag-q">
        <span role="status">📓 The journal isn&rsquo;t open yet — nothing can be recorded.</span>
      </p>
    );
  }
  if (journal.status === "loading" || journal.status === "error") {
    return null;
  }

  if (entry) {
    return (
      <p className="flag-q">
        <span role="status">📓 Journaled — cause: {entry.causeLabel}.</span>{" "}
        <button type="button" className="flag-btn" disabled={removing} onClick={remove} aria-busy={removing}>
          {removing ? "Removing…" : "Remove"}
        </button><span role="status" className="sr-only">{removing ? "Removing…" : ""}</span>
      </p>
    );
  }

  if (atCap) {
    return (
      <p className="flag-q" role="status">
        📓 {MISS_JOURNAL_CAP_LINE}
      </p>
    );
  }

  if (!open) {
    return (
      <p className="flag-q">
        <button type="button" className="flag-btn" onClick={() => setOpen(true)}>
          📓 Journal this miss
        </button>
      </p>
    );
  }

  return (
    <div className="flag-q">
      <MissJournalEntryForm
        sessionId={sessionId}
        cert={cert}
        mode={mode}
        questionId={questionId}
        firstEver={journal.entries.length === 0}
        onCreated={(created) => {
          applyCreated(created);
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
    </div>
  );
}

/* The session block -------------------------------------------------------------- */

export function MissJournalSessionBlock({
  sessionId,
}: {
  sessionId: string;
}) {
  const journal = useMissJournal();
  if (journal.status !== "ready") return null;
  const mine = journal.sessionEntries(sessionId);
  const open = MISS_JOURNAL_SESSION_CAP - mine.length;
  return (
    <div className="card" style={{ marginTop: 18 }}>
      <span className="status">📓 Mistake-to-Mastery — this session</span>
      <p style={{ marginTop: 8 }}>
        {mine.length === 0
          ? "No entries yet for this set."
          : mine.map((e) => `Journaled — ${e.causeLabel}`).join(" · ")}
        {open > 0
          ? ` ${open} of ${MISS_JOURNAL_SESSION_CAP} entr${open === 1 ? "y" : "ies"} still open in this session.`
          : ""}
      </p>
      {open === 0 && (
        <p role="status" style={{ marginTop: 6 }}>
          {MISS_JOURNAL_CAP_LINE}
        </p>
      )}
      <p style={{ marginTop: 8 }}>
        <Link href="/profile/miss-journal">Open Mistake-to-Mastery →</Link>
      </p>
    </div>
  );
}
