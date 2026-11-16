"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CERTS } from "@/lib/certs";
import {
  MISS_JOURNAL_CAP_LINE,
  groupMissJournalSessions,
  missJournalDateLabel,
  missJournalPattern,
  missJournalRetryState,
  type MissJournalEntry,
} from "@/lib/miss-journal";
import type { GradeMode } from "@/lib/types";
import MissJournalEntryForm from "@/components/MissJournalEntryForm";

/**
 * The miss journal face's working body (/profile/miss-journal) —
 * the CorrectionTriage division: the server page resolves the
 * session, loads the owner's entries through the seam, derives
 * the item labels + retry re-presentations from the bank, and
 * hands this island the views; the island renders the due-for-
 * retry block, the weekly pattern view, and the sessions, and
 * works the member's acts (add under cap · delete · retry ·
 * erase-all) through /api/miss-journal, refreshing the server
 * read after each.
 *
 * Everything rendered here is the owner's own journal — this
 * component has no path to another member's rows, and nothing
 * it renders is reported, aggregated, or shipped anywhere
 * (privacy absolute, ruling 5).
 */

const MODE_LABEL: Record<GradeMode, string> = {
  sample: "Sample set",
  system: "Exam System",
  sim: "Timed Run",
  simtaste: "Timed Run — taste",
  cite: "Code-Lookup Timed Run",
  inspection: "Walk the Inspection",
};

/** The server-derived re-presentation of a question-attached
 *  entry's item: the stem + options to commit against. The
 *  keyed answer's TEXT rides here too and renders ONLY after
 *  the member commits (the self-check's "without help" is a
 *  study mechanic — nothing is PRESENTED before the commitment:
 *  no key, no explanation, no hint). */
export interface MissJournalRetryItemView {
  label: string;
  stem: string;
  options: string[];
  correctText: string;
}

export interface MissJournalFaceProps {
  entries: MissJournalEntry[];
  /** questionId → the item's short label from the bank. */
  itemLabels: Record<string, string>;
  /** questionId → its retry re-presentation. */
  retryItems: Record<string, MissJournalRetryItemView>;
}

function itemLine(entry: MissJournalEntry, labels: Record<string, string>): string {
  if (entry.itemRef.kind === "topic") return entry.itemRef.text;
  return labels[entry.itemRef.questionId] ?? `Question ${entry.itemRef.questionId}`;
}

export default function MissJournalFace({ entries, itemLabels, retryItems }: MissJournalFaceProps) {
  const due = entries.filter((e) => missJournalRetryState(e) === "due");
  const pattern = missJournalPattern(entries);
  const sessions = groupMissJournalSessions(entries);

  return (
    <>
      {due.length > 0 && (
        <section style={{ paddingTop: 0 }}>
          <h2 style={{ fontSize: "1.4rem", margin: "8px 0" }}>Due for retry — without help</h2>
          <p className="cite">
            Answer from memory first. Nothing is revealed until you commit — then mark it
            honestly: held, or still shaky.
          </p>
          {due.map((e) => (
            <RetryControl
              key={e.id}
              entry={e}
              label={itemLine(e, itemLabels)}
              item={e.itemRef.kind === "question" ? retryItems[e.itemRef.questionId] : undefined}
            />
          ))}
        </section>
      )}

      <section style={{ paddingTop: 0 }}>
        <h2 style={{ fontSize: "1.4rem", margin: "8px 0" }}>This week&rsquo;s pattern</h2>
        {pattern.kind === "empty" ? (
          <p role="status">Not enough entries this week to show a pattern.</p>
        ) : (
          <>
            <p>
              Most frequent cause:{" "}
              <b>
                {pattern.topCauses.map((c) => c.label).join(" and ")}
                {pattern.topCauses.length > 1
                  ? `, ${pattern.topCauses[0].count} each`
                  : ` (${pattern.topCauses[0].count})`}
              </b>
            </p>
            {pattern.topPairs && (
              <p>
                Most frequent mixed-up pair:{" "}
                <b>
                  {pattern.topPairs.map((p) => `${p.a} ↔ ${p.b}`).join(" and ")}
                  {pattern.topPairs.length > 1
                    ? `, ${pattern.topPairs[0].count} each`
                    : ` (${pattern.topPairs[0].count})`}
                </b>
              </p>
            )}
            <p className="cite">
              Counts only, from your own entries of the last seven days. They are never
              stored, reported, or shown to anyone else.
            </p>
          </>
        )}
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2 style={{ fontSize: "1.4rem", margin: "8px 0" }}>Your sessions</h2>
        {sessions.length === 0 && (
          <div className="card">
            <span className="status">No entries yet</span>
            <p style={{ marginTop: 8 }}>
              After a practice set, journal a miss from its review screen — the entry lands
              here, and after two days it comes back as a retry without help.
            </p>
          </div>
        )}
        {sessions.map((s) => (
          <div key={s.sessionId} className="card" style={{ marginTop: 14 }}>
            <span className="status">
              {missJournalDateLabel(s.startedAt)} — {CERTS[s.cert].short} · {MODE_LABEL[s.mode]}
            </span>
            <p style={{ marginTop: 6 }} className="cite">
              {s.standing} of 3 entries in this session
              {s.room === 0 ? " — the set is full." : "."}{" "}
              <Link href={`/profile/miss-journal/card?session=${encodeURIComponent(s.sessionId)}`}>
                Print this session&rsquo;s card →
              </Link>
            </p>
            {s.entries.map((e) => (
              <EntryBlock key={e.id} entry={e} label={itemLine(e, itemLabels)} />
            ))}
            {s.room > 0 ? (
              <AddUnderCap sessionId={s.sessionId} cert={s.cert} mode={s.mode} />
            ) : (
              <p role="status" style={{ marginTop: 10 }}>
                {MISS_JOURNAL_CAP_LINE}
              </p>
            )}
          </div>
        ))}
      </section>

      {entries.length > 0 && <EraseAll count={entries.length} />}
    </>
  );
}

/* One standing entry --------------------------------------------------------- */

function EntryBlock({ entry, label }: { entry: MissJournalEntry; label: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "deleting" | "error">("idle");
  const retryState = missJournalRetryState(entry);

  async function remove() {
    setState("deleting");
    try {
      const res = await fetch("/api/miss-journal/entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: entry.id, act: "delete" }),
      });
      if (!res.ok) throw new Error(`journal delete failed (${res.status})`);
      router.refresh();
    } catch {
      setState("error");
    }
  }

  return (
    <div style={{ borderTop: "1px solid var(--line, #ddd)", paddingTop: 10, marginTop: 10 }}>
      <p>
        <b>{label}</b> — cause: <b>{entry.causeLabel}</b>
      </p>
      <p style={{ marginTop: 4 }}>
        <span className="cite">What I thought:</span> {entry.thought}
      </p>
      {entry.pairA !== null && entry.pairB !== null && (
        <p style={{ marginTop: 4 }}>
          <span className="cite">Mixed up:</span> {entry.pairA} ↔ {entry.pairB}
        </p>
      )}
      <p style={{ marginTop: 4 }}>
        <span className="cite">One thing I&rsquo;ll do differently:</span> {entry.fix}
      </p>
      <p className="cite" style={{ marginTop: 4 }}>
        {retryState === "held"
          ? "Retry held ✓ — out of the due rotation."
          : retryState === "due"
            ? "Due for retry above."
            : `Due for retry ${missJournalDateLabel(entry.retry.dueAt)}.`}
        {entry.retry.history.length > 0
          ? ` ${entry.retry.history.length} retr${entry.retry.history.length === 1 ? "y" : "ies"} so far.`
          : ""}
      </p>
      <p style={{ marginTop: 6 }}>
        <button type="button" className="flag-btn" disabled={state === "deleting"} onClick={remove}>
          {state === "deleting" ? "Deleting…" : "Delete this entry"}
        </button>
        {state === "error" && <span role="alert"> That delete didn&rsquo;t land — try again.</span>}
      </p>
    </div>
  );
}

/* Add under cap ---------------------------------------------------------------- */

function AddUnderCap({
  sessionId,
  cert,
  mode,
}: {
  sessionId: string;
  cert: MissJournalEntry["cert"];
  mode: GradeMode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <p style={{ marginTop: 10 }}>
        <button type="button" className="flag-btn" onClick={() => setOpen(true)}>
          📓 Add an entry to this session
        </button>
      </p>
    );
  }
  return (
    <div style={{ marginTop: 10 }}>
      <MissJournalEntryForm
        sessionId={sessionId}
        cert={cert}
        mode={mode}
        onCreated={() => {
          setOpen(false);
          router.refresh();
        }}
        onCancel={() => setOpen(false)}
      />
    </div>
  );
}

/* The retry self-check ----------------------------------------------------------- */

function RetryControl({
  entry,
  label,
  item,
}: {
  entry: MissJournalEntry;
  label: string;
  item?: MissJournalRetryItemView;
}) {
  const router = useRouter();
  const [stage, setStage] = useState<"prompt" | "revealed" | "saving" | "error">("prompt");
  const [pick, setPick] = useState<number | null>(null);
  const [memoryFix, setMemoryFix] = useState("");

  const canCommit = item ? pick !== null : memoryFix.trim() !== "";

  async function mark(held: boolean) {
    setStage("saving");
    try {
      const res = await fetch("/api/miss-journal/entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: entry.id, act: "retry", held }),
      });
      if (!res.ok) throw new Error(`retry append failed (${res.status})`);
      router.refresh();
    } catch {
      setStage("error");
    }
  }

  return (
    <div className="card" style={{ marginTop: 12 }}>
      <span className="status">Retry — {label}</span>
      {item ? (
        <>
          <p style={{ marginTop: 8 }}>{item.stem}</p>
          <div role="radiogroup" aria-label="Your answer, from memory" style={{ marginTop: 6 }}>
            {item.options.map((opt, i) => (
              <p key={i}>
                <button
                  type="button"
                  className="flag-btn"
                  role="radio"
                  aria-checked={pick === i}
                  disabled={stage !== "prompt"}
                  onClick={() => setPick(i)}
                >
                  {pick === i ? "✓ " : ""}
                  {String.fromCharCode(65 + i)}. {opt}
                </button>
              </p>
            ))}
          </div>
        </>
      ) : (
        <>
          <p style={{ marginTop: 8 }}>
            <span className="cite">What you thought:</span> {entry.thought}
          </p>
          <div className="field" style={{ marginTop: 8 }}>
            <label>
              State your fix from memory{" "}
              <input
                type="text"
                value={memoryFix}
                disabled={stage !== "prompt"}
                onChange={(e) => setMemoryFix(e.target.value)}
              />
            </label>
          </div>
        </>
      )}

      {stage === "prompt" && (
        <p style={{ marginTop: 8 }}>
          <button type="button" className="flag-btn" disabled={!canCommit} onClick={() => setStage("revealed")}>
            Commit — reveal
          </button>
        </p>
      )}

      {stage !== "prompt" && (
        <>
          <p style={{ marginTop: 10 }} role="status">
            {item ? (
              <>
                The keyed answer: <b>{item.correctText}</b>
                {pick !== null && (
                  <> — your pick: {item.options[pick] ?? ""}.</>
                )}
              </>
            ) : (
              <>
                Your recorded fix: <b>{entry.fix}</b>
              </>
            )}
          </p>
          <p style={{ marginTop: 8 }}>
            <button type="button" className="flag-btn" disabled={stage === "saving"} onClick={() => void mark(true)}>
              Held — got it
            </button>{" "}
            <button type="button" className="flag-btn" disabled={stage === "saving"} onClick={() => void mark(false)}>
              Still shaky
            </button>
            {stage === "error" && (
              <span role="alert"> That mark didn&rsquo;t record — try again.</span>
            )}
          </p>
        </>
      )}
    </div>
  );
}

/* Erase the whole journal --------------------------------------------------------- */

function EraseAll({ count }: { count: number }) {
  const router = useRouter();
  const [armed, setArmed] = useState(false);
  const [typed, setTyped] = useState("");
  const [state, setState] = useState<"idle" | "erasing" | "error">("idle");

  async function erase() {
    setState("erasing");
    try {
      const res = await fetch("/api/miss-journal/entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ act: "delete-all" }),
      });
      if (!res.ok) throw new Error(`delete-all failed (${res.status})`);
      router.refresh();
    } catch {
      setState("error");
    }
  }

  return (
    <section style={{ paddingTop: 0 }}>
      <h2 style={{ fontSize: "1.4rem", margin: "8px 0" }}>Erase the journal</h2>
      {!armed ? (
        <>
          <p>
            Your journal is yours — delete a single entry above, or erase the whole book.
            Erasing is immediate and keeps no copy.
          </p>
          <p style={{ marginTop: 8 }}>
            <button type="button" className="flag-btn" onClick={() => setArmed(true)}>
              Erase all {count} entries…
            </button>
          </p>
        </>
      ) : (
        <>
          <p role="alert">
            This erases all {count} entries, permanently. Type DELETE to confirm.
          </p>
          <p style={{ marginTop: 8 }}>
            <input
              type="text"
              value={typed}
              aria-label="Type DELETE to confirm erasing the whole journal"
              onChange={(e) => setTyped(e.target.value)}
            />{" "}
            <button
              type="button"
              className="flag-btn"
              disabled={typed !== "DELETE" || state === "erasing"}
              onClick={erase}
            >
              {state === "erasing" ? "Erasing…" : "Erase the whole journal"}
            </button>{" "}
            <button type="button" className="flag-btn" onClick={() => setArmed(false)}>
              Keep it
            </button>
            {state === "error" && <span role="alert"> That erase didn&rsquo;t land — try again.</span>}
          </p>
        </>
      )}
    </section>
  );
}
