"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  addNotebookJournalLink,
  groupNotebookNotes,
  notebookCounts,
  notebookExportText,
  parseNotebookLink,
  removeNotebookJournalLink,
  removeNotebookNote,
  NOTEBOOK_FENCE_LINE,
  NOTEBOOK_U4_EXPORT_PARAGRAPH,
  type NotebookNote,
} from "@/lib/notebook";
import { useNotebookDevice } from "./useNotebookDevice";

/**
 * THE NOTEBOOK FACE — the member's notes, grouped by unit,
 * beside the miss journal's wall on /profile (its own page, its
 * own store, its own fences — adjacent, never merged). The
 * store is the member's DEVICE (device-first, Eric's ruling,
 * Nov 4, 2026): this face reads and writes the browser's own
 * storage through the device seam; the Desk holds no copy.
 * Editing a prompt's note happens in the unit where the prompt
 * lives (one note stands per prompt, edited in place); here
 * the member reads, deletes, links, and exports.
 *
 * EXPORT IS PRINTABLE-FIRST, FILE-SECOND (the ruling): the
 * print rendering leads (the runsheet species — an off-page
 * document isolated on paper by body.printing-notebook), and
 * the plain-text download follows with the same words.
 *
 * JOURNAL LINKS: a link is a reference to ONE journal entry
 * plus the member's own words typed at their tick — added one
 * at a time through the form below, the only link entry point
 * on this face. The journal's text never enters this store;
 * following a link is a navigation to the journal's own face.
 */

const UNIT_TITLES: Record<string, string> = {
  "intro-1": "Intro 1 — Firefighter I Foundations",
  "intro-2": "Intro 2 — Firefighter II Foundations",
};

function unitTitle(unit: string): string {
  return UNIT_TITLES[unit] ?? unit;
}

function NoteBody({ note }: { note: NotebookNote }) {
  if (note.kind === "draw") {
    return (
      <svg className="i1-draw" viewBox="0 0 600 360" role="img" aria-label="Your drawing note">
        <rect x={40} y={60} width={520} height={240} fill="none" stroke="currentColor" strokeWidth={3} />
        <line x1={380} y1={60} x2={380} y2={230} stroke="currentColor" strokeWidth={3} />
        <line x1={380} y1={270} x2={380} y2={300} stroke="currentColor" strokeWidth={3} />
        {note.body
          .split("\n")
          .filter(Boolean)
          .map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#e2543e" strokeWidth={3} strokeLinecap="round" />
          ))}
      </svg>
    );
  }
  return <p style={{ whiteSpace: "pre-wrap" }}>{note.body}</p>;
}

export default function NotebookFace({ memberKey }: { memberKey: string }) {
  const { data, commit } = useNotebookDevice(memberKey);
  const [error, setError] = useState<string | null>(null);
  // CX3b B3: delete/add success speaks through a pre-existing status.
  const [notice, setNotice] = useState<string | null>(null);
  const [linkRef, setLinkRef] = useState("");
  const [linkWords, setLinkWords] = useState("");
  const [printing, setPrinting] = useState(false);

  /* The print run (the runsheet species): mounting the print
   * document arms the body class; the effect takes the print
   * and clears both. */
  useEffect(() => {
    if (!printing) return;
    document.body.classList.add("printing-notebook");
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      document.body.classList.remove("printing-notebook");
      window.removeEventListener("afterprint", finish);
      setPrinting(false);
    };
    window.addEventListener("afterprint", finish);
    window.print();
    const t = setTimeout(finish, 1000);
    return () => {
      clearTimeout(t);
      window.removeEventListener("afterprint", finish);
      document.body.classList.remove("printing-notebook");
    };
  }, [printing]);

  if (data === null) {
    return (
      <div className="stack">
        <p className="labnote">{NOTEBOOK_FENCE_LINE}</p>
        <section className="card">
          {/* CX3b B2: full-face replacement takes focus. */}
          <h2 tabIndex={-1} ref={(el) => { el?.focus(); }}>Your Notebook can&apos;t be reached on this device right now.</h2>
          <p>
            Your Notebook lives in this browser&apos;s own storage — never on the Desk&apos;s
            servers — and this browser isn&apos;t allowing storage (it may be off, blocked, or
            full). This face can&apos;t read or save your Notebook until the browser allows
            storage again, and it won&apos;t pretend otherwise.
          </p>
        </section>
      </div>
    );
  }

  const groups = groupNotebookNotes(data.notes);
  const counts = notebookCounts(data);
  const isEmpty = data.notes.length === 0 && data.links.length === 0;

  function removeNote(id: string) {
    setError(null); setNotice(null);
    if (!commit((fresh) => removeNotebookNote(fresh, id))) {
      setError("That note didn't delete — try again.");
    } else setNotice("Note deleted.");
  }

  function removeLink(id: string) {
    setError(null); setNotice(null);
    if (!commit((fresh) => removeNotebookJournalLink(fresh, id))) {
      setError("That link didn't remove — try again.");
    } else setNotice("Link removed.");
  }

  function addLink() {
    setError(null); setNotice(null);
    const parsed = parseNotebookLink({ journalEntryId: linkRef, ownWords: linkWords });
    if (!parsed) {
      setError("That link needs the journal entry's reference — one entry at a time.");
      return;
    }
    const now = new Date().toISOString();
    if (!commit((fresh) => addNotebookJournalLink(fresh, parsed, now).data)) {
      setError("That link didn't save — try again.");
      return;
    }
    setLinkRef("");
    setLinkWords("");
    setNotice("Link added.");
  }

  function download() {
    const blob = new Blob([notebookExportText(data!)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "your-notebook.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="stack">
      <p className="labnote">{NOTEBOOK_FENCE_LINE}</p>
      <p className="labnote" role="alert" style={error ? undefined : { margin: 0 }}>
        {error ?? ""}
      </p>
      {/* CX3b successor rows2/11: one persistent empty/success region,
          filled once — delete-last combines success + empty in this
          single pre-existing status; the empty card below is plain. */}
      <p className="labnote" role="status" style={notice || isEmpty ? undefined : { margin: 0 }}>
        {notice ? (isEmpty ? `${notice} No notes yet.` : notice) : isEmpty ? "No notes yet." : ""}
      </p>

      {isEmpty ? (
        <section className="card">
          <p>
            No notes yet. Your Notebook opens inside your units — Intro 1&apos;s Study Notes
            (Stage 6) is its first surface, and your goal there is its first entry.
          </p>
          <p>
            <Link href="/cert/ff1/intro-1">Open Intro 1 →</Link>
          </p>
        </section>
      ) : (
        <>
          <p className="labnote">
            {counts.notes} note{counts.notes === 1 ? "" : "s"} · {counts.teachBacks} teach-back
            {counts.teachBacks === 1 ? "" : "s"} · {counts.links} journal link
            {counts.links === 1 ? "" : "s"} — all kept on this device.
          </p>
          {groups.map((g) => (
            <section key={g.unit} className="card">
              <h2>{unitTitle(g.unit)}</h2>
              <div className="i1-stack">
                {g.notes.map((n) => (
                  <div key={n.id} className="labcard">
                    <p className="labnote">
                      {n.promptKey} · written {new Date(n.createdAt).toLocaleDateString()}
                      {n.updatedAt !== n.createdAt
                        ? ` · edited ${new Date(n.updatedAt).toLocaleDateString()}`
                        : ""}
                    </p>
                    <NoteBody note={n} />
                    <div className="fc-actions">
                      <button type="button" className="gbtn ghost" onClick={() => removeNote(n.id)}>
                        Delete this note
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </>
      )}

      <section className="card">
        <h2>Linked miss-journal entries</h2>
        <p className="labnote">
          A link is a reference only — the entry itself stays in your miss journal, behind its
          wall, and nothing here copies it. Add a link one entry at a time: the entry&apos;s
          reference, and your own words if you want them.
        </p>
        {data.links.length > 0 ? (
          <div className="i1-stack">
            {data.links.map((l) => (
              <div key={l.id} className="labcard">
                <p className="labnote">
                  journal entry {l.journalEntryId} · linked{" "}
                  {new Date(l.createdAt).toLocaleDateString()}
                </p>
                {l.ownWords ? <p style={{ whiteSpace: "pre-wrap" }}>{l.ownWords}</p> : null}
                <div className="fc-actions">
                  <Link className="gbtn ghost" href="/profile/miss-journal">
                    Open Mistake-to-Mastery →
                  </Link>
                  <button type="button" className="gbtn ghost" onClick={() => removeLink(l.id)}>
                    Remove this link
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
        <div className="i1-stack">
          <label className="labnote">
            Journal entry reference
            <input
              type="text"
              className="i1-notearea"
              value={linkRef}
              maxLength={80}
              onChange={(e) => setLinkRef(e.target.value)}
              aria-label="Journal entry reference"
            />
          </label>
          <label className="labnote">
            Your words on it (optional)
            <textarea
              className="i1-notearea"
              rows={2}
              value={linkWords}
              maxLength={2000}
              onChange={(e) => setLinkWords(e.target.value)}
              aria-label="Your words on the linked entry"
            />
          </label>
          <div className="fc-actions">
            <button type="button" className="gbtn" onClick={addLink}>
              Add this link
            </button>
          </div>
        </div>
      </section>

      {!isEmpty ? (
        <section className="card">
          <h2>Take your Notebook with you</h2>
          <p className="labnote">
            Print first — the Notebook on paper, your words as they stand. The download follows
            with the same words as a plain text file.
          </p>
          {/* The U-4 combined wording's SECONDARY home (ruled
              Nov 5, 2026): paragraph 3 only — the export's own
              paragraph. Paragraphs 1–2 never print here. */}
          <p>{NOTEBOOK_U4_EXPORT_PARAGRAPH}</p>
          <div className="fc-actions">
            <button type="button" className="btn" onClick={() => setPrinting(true)}>
              🖨️ Print your Notebook
            </button>
            <button type="button" className="gbtn" onClick={download}>
              Download a copy (.txt)
            </button>
          </div>
        </section>
      ) : null}

      {printing ? (
        <div className="notebook-doc" aria-hidden="true">
          <h1>Your Notebook</h1>
          <p>{NOTEBOOK_FENCE_LINE}</p>
          {groups.map((g) => (
            <div key={g.unit}>
              <h2>{unitTitle(g.unit)}</h2>
              {g.notes.map((n) => (
                <div key={n.id} className="notebook-doc-entry">
                  <p className="notebook-doc-meta">
                    {n.promptKey} · {new Date(n.createdAt).toLocaleDateString()}
                  </p>
                  <NoteBody note={n} />
                </div>
              ))}
            </div>
          ))}
          {data.links.length > 0 ? (
            <div>
              <h2>Linked miss-journal entries (references only)</h2>
              {data.links.map((l) => (
                <p key={l.id}>
                  journal entry {l.journalEntryId}
                  {l.ownWords ? ` — ${l.ownWords}` : ""}
                </p>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
