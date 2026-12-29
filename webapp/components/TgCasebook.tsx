"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { TG_CASEBOOK_DATA, type TgCase } from "@/lib/tg-casebook-data";
import {
  tgEmptyBook,
  tgFileEntry,
  tgMarkSolved,
  tgRecomputeBook,
  tgSolveCheck,
  type TgBook,
} from "@/lib/tg-casebook";
import { displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

/**
 * The Casebook (NGR-15) — webapp engine. Same flow as the static and app
 * engines (files/site/tg-casebook.js): solve a case, its blank page
 * opens; write the governing rule in your own words; the deterministic
 * checker files the page as a rule only when the writing carries the
 * rule — otherwise it files as a question, wording preserved, governing
 * rule beside it, flagged checker uncertain when the checker could not
 * confirm it. State is local to this device in v1, under the
 * tg_casebook_v1 key, the same convention as the static and app
 * surfaces. This is a library, not a currency: authoring opens no doors
 * and keeps no tallies.
 */

const STORE_KEY = TG_CASEBOOK_DATA.storageKey;

const snapCache = new Map<string, string | null>();
function snapFor(k: string): string | null {
  if (!snapCache.has(k)) {
    try {
      snapCache.set(k, localStorage.getItem(k));
    } catch {
      snapCache.set(k, null);
    }
  }
  return snapCache.get(k) ?? null;
}
function subscribeStore(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}
/* CX3c C2: persist reports its outcome — the in-memory book must not
   wear saved until reload when the write failed. */
function lsSet(book: TgBook): boolean {
  let ok = true;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(book));
  } catch {
    ok = false;
  }
  snapCache.set(STORE_KEY, JSON.stringify(book));
  return ok;
}

const btn: React.CSSProperties = {
  minHeight: 52, padding: "12px 22px", borderRadius: 10, fontWeight: 700, cursor: "pointer",
  border: "2px solid #B3271E", background: "#B3271E", color: "#fff",
};
const btnAlt: React.CSSProperties = { ...btn, background: "#fff", color: "var(--ink)", borderColor: "var(--ink)" };
const caseBtn: React.CSSProperties = {
  minHeight: 56, padding: "12px 14px", borderRadius: 10, fontWeight: 600, cursor: "pointer",
  border: "2px solid var(--ink)", background: "#fff", textAlign: "left", width: "100%",
  display: "flex", flexDirection: "column", gap: 4,
};
const optBtn = (on: boolean): React.CSSProperties => ({
  minHeight: 52, padding: "12px 14px", borderRadius: 10, fontWeight: 600, cursor: "pointer",
  border: "2px solid var(--ink)", background: on ? "var(--ink)" : "#fff", color: on ? "#F7F4EE" : "inherit",
  textAlign: "left", width: "100%",
});

export default function TgCasebook() {
  const raw = useSyncExternalStore(subscribeStore, () => snapFor(STORE_KEY), () => null);
  const initial = useMemo<TgBook>(() => {
    if (!raw) return tgEmptyBook();
    try {
      const b = JSON.parse(raw) as TgBook;
      // Storage trust: stored verdicts are a cache only — every
      // entry's verdict is recomputed from its stored text on load.
      return b && b.solved && b.entries
        ? tgRecomputeBook(b, TG_CASEBOOK_DATA.cases)
        : tgEmptyBook();
    } catch {
      return tgEmptyBook();
    }
  }, [raw]);
  return <Book key={raw ? "saved" : "fresh"} initial={initial} />;
}

function Book({ initial }: { initial: TgBook }) {
  const [book, setBook] = useState<TgBook>(initial);
  const [view, setView] = useState<string>("home");
  const [picked, setPicked] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState("");
  const [saveFailed, setSaveFailed] = useState(false);
  const saveAlert = (
    <p role="alert" style={{ color: "#B3271E", fontWeight: 600, maxWidth: 680 }}>
      {saveFailed
        ? "Your Casebook could not be saved on this device — what you see stands for this visit only and will not be here when you come back."
        : ""}
    </p>
  );

  const cases = TG_CASEBOOK_DATA.cases;
  const open = cases.find((c) => c.id === view) || null;

  function persist(next: TgBook) {
    setBook(next);
    setSaveFailed(!lsSet(next));
  }
  function go(id: string, entryText: string) {
    setView(id);
    setPicked(null);
    setNote("");
    setDraft(entryText);
  }

  if (!open) {
    const filed = cases.filter((c) => book.entries[c.id]);
    const anySolved = Object.keys(book.solved).length > 0;
    return (
      <div>
        <h2 className="sub-heading" style={{ margin: "10px 0 6px" }}>My Casebook</h2>
        {saveAlert}
        <p style={{ maxWidth: 680, borderLeft: "4px solid #B3271E", padding: "8px 12px", background: "#F7F4EE", fontWeight: 600 }}>
          {TG_CASEBOOK_DATA.gradeLine}
        </p>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Your Casebook lives on this device; the checker runs here, on your words. Anyone who uses this browser can see and change it — signing out clears it.
        </p>
        {filed.length === 0 && !anySolved && (
          <div style={{ border: "2px dashed #5A6570", borderRadius: 10, padding: "14px 16px", margin: "14px 0", maxWidth: 680, background: "#fff" }}>
            <p><b>Your Casebook is an empty field guide.</b></p>
            <p>
              That is how it is supposed to start. Solve a case below and its blank page opens —
              then the page fills with the rule you write in your own words, checked against the
              case&apos;s cited governing rule before it can file as a rule.
            </p>
          </div>
        )}
        <h3 className="minor-heading" style={{ margin: "20px 0 8px" }}>Cases</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, margin: "12px 0", maxWidth: 760 }}>
          {cases.map((c) => {
            const e = book.entries[c.id];
            const badge = e
              ? e.kind === "rule"
                ? "Filed as a rule"
                : e.uncertain
                  ? "Filed as a question — checker uncertain"
                  : "Filed as a question"
              : book.solved[c.id]
                ? "Solved — its blank page is open"
                : "Not solved yet";
            return (
              <button type="button" key={c.id} style={caseBtn} onClick={() => go(c.id, e ? e.text : "")}>
                <span style={{ fontSize: ".82em", fontWeight: 700, color: "#B3271E", textTransform: "uppercase", letterSpacing: ".04em" }}>{c.deskName}</span>
                <span>{c.stem}</span>
                <span style={{ color: "var(--slate)", fontSize: ".9em", fontWeight: 400 }}>{badge}</span>
              </button>
            );
          })}
        </div>
        {filed.length > 0 && (
          <>
            <h3 className="minor-heading" style={{ margin: "20px 0 8px" }}>Filed pages</h3>
            {filed.map((c) => {
              const e = book.entries[c.id];
              return e.kind === "rule" ? (
                <div key={c.id} style={{ border: "2px solid #B3271E", borderRadius: 10, padding: "12px 14px", margin: "12px 0", background: "#F7F4EE", maxWidth: 760 }}>
                  <p style={{ fontWeight: 700, margin: "0 0 6px" }}>Rule — {c.deskName}</p>
                  <p>{e.text}</p>
                  <p style={{ color: "var(--slate)", fontSize: ".88em" }}>{c.citation}</p>
                  <p><button type="button" style={btnAlt} onClick={() => go(c.id, e.text)}>Open the case</button></p>
                </div>
              ) : (
                <div key={c.id} style={{ border: "2px dashed var(--ink)", borderRadius: 10, padding: "12px 14px", margin: "12px 0", background: "#fff", maxWidth: 760 }}>
                  <p style={{ fontWeight: 700, margin: "0 0 6px" }}>
                    Question — {c.deskName}
                    {e.uncertain ? <> · <span style={{ color: "#B3271E" }}>checker uncertain</span></> : null}
                  </p>
                  <p>{e.text}</p>
                  <p><b>Governing rule:</b> {c.rule} <span style={{ color: "var(--slate)", fontSize: ".88em" }}>{c.citation}</span></p>
                  <p><button type="button" style={btnAlt} onClick={() => go(c.id, e.text)}>Open the case to revise</button></p>
                </div>
              );
            })}
          </>
        )}
      </div>
    );
  }

  const c: TgCase = open;
  const solved = !!book.solved[c.id];
  const entry = book.entries[c.id] || null;
  return (
    <div>
      <p><button type="button" style={btnAlt} onClick={() => go("home", "")}>← Back to my Casebook</button></p>
      <h2 className="sub-heading" style={{ margin: "10px 0 6px" }}>{c.deskName} — a case</h2>
      {saveAlert}
      {/* CX3c C3: the Correct verdict fills this pre-existing status. */}
      <p role="status" className="sr-only">
        {solved && !entry ? `Correct — ${c.options[c.key]}` : ""}
      </p>
      <p style={{ fontWeight: 600, maxWidth: 720 }}>{c.stem}</p>
      {!solved && (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, margin: "14px 0", maxWidth: 720 }}>
            {/* Increment 205: deterministic display permutation; the
                pick stays in original option index space. */}
            {displayPermutation(`casebook:${c.id}`, c.options.length).map((oi, di) => (
              <button type="button" key={oi} style={optBtn(picked === oi)} aria-pressed={picked === oi} onClick={() => setPicked(oi)}>{"ABCD"[di]}. {c.options[oi]}</button>
            ))}
          </div>
          <p>
            <button type="button"
              style={{ ...btn, opacity: picked === null ? 0.45 : 1 }}
              disabled={picked === null}
              onClick={() => {
                if (picked === null) return;
                if (tgSolveCheck(c, picked)) {
                  persist(tgMarkSolved(book, c.id));
                  setNote("");
                } else {
                  setNote("Not the key. Read the stem once more and try another option.");
                }
              }}
            >
              Answer this case
            </button>
          </p>
          <p role="status" aria-live="polite" style={note ? { fontWeight: 600 } : { margin: 0 }}>{note ?? ""}</p>
          <p style={{ color: "var(--slate)", maxWidth: 680 }}>
            Answer correctly and this case&apos;s blank page opens. A wrong answer costs nothing —
            read the stem again and try another option.
          </p>
        </>
      )}
      {solved && !entry && (
        <>
          <p style={{ fontWeight: 600 }}>Correct — {c.options[c.key]}</p>
          <p style={{ color: "var(--slate)", maxWidth: 680 }}>Why it keys: {remapOptionLetters(c.rationale, displayPermutation(`casebook:${c.id}`, c.options.length))}</p>
          <div style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "14px 16px", margin: "14px 0", background: "#F7F4EE", maxWidth: 760 }}>
            <p>
              <b>The blank page.</b> Write the one rule this case turns on, in your own words — the
              rule that separates the key from the traps. At save, the checker compares your
              writing against the governing rule:
            </p>
            <p style={{ color: "var(--slate)", fontSize: ".88em" }}>{c.citation}</p>
            <label style={{ display: "block", fontWeight: 700, margin: "10px 0 6px" }} htmlFor="cb-text">Your rule, in your own words</label>
            <textarea
              id="cb-text" name="cb-text" rows={4} value={draft} onChange={(ev) => setDraft(ev.target.value)}
              style={{ width: "100%", boxSizing: "border-box", font: "inherit", padding: 12, border: "2px solid var(--ink)", borderRadius: 10, background: "#fff" }}
            />
            <p>
              <button type="button"
                style={btn}
                onClick={() => {
                  if (!draft.trim()) {
                    setNote("Write the rule first — an empty page cannot file.");
                    return;
                  }
                  const out = tgFileEntry(book, c, draft);
                  persist(out.book);
                  setDraft(out.entry.text);
                }}
              >
                Save this page
              </button>
            </p>
            <p role="status" aria-live="polite" style={note ? { fontWeight: 600 } : { margin: 0 }}>{note ?? ""}</p>
            <p style={{ color: "var(--slate)" }}>
              If the writing carries the rule, it files as a rule. If it flips the rule, or the
              checker cannot confirm it, it files as a question — your wording kept exactly as
              written, with the governing rule beside it.
            </p>
          </div>
        </>
      )}
      {solved && entry && (
        <>
          {entry.kind === "rule" ? (
            <div style={{ border: "2px solid #B3271E", borderRadius: 10, padding: "12px 14px", margin: "12px 0", background: "#F7F4EE", maxWidth: 760 }}>
              <p style={{ fontWeight: 700, margin: "0 0 6px" }}>Filed as a rule</p>
              <p>{entry.text}</p>
              <p style={{ color: "var(--slate)", fontSize: ".88em" }}>{c.citation}</p>
            </div>
          ) : (
            <div style={{ border: "2px dashed var(--ink)", borderRadius: 10, padding: "12px 14px", margin: "12px 0", background: "#fff", maxWidth: 760 }}>
              <p style={{ fontWeight: 700, margin: "0 0 6px" }}>
                Filed as a question
                {entry.uncertain ? <> · <span style={{ color: "#B3271E" }}>checker uncertain</span></> : null}
              </p>
              <p>{entry.text}</p>
              <p><b>Governing rule:</b> {c.rule} <span style={{ color: "var(--slate)", fontSize: ".88em" }}>{c.citation}</span></p>
              <p style={{ color: "var(--slate)" }}>
                {entry.verdict === "divergent"
                  ? "Your wording flips the governing rule, so this page files as a question, not a rule. Revise it below and re-save — the checker runs again on the new wording."
                  : "The checker could not confirm this wording against the governing rule, so it files as a question — flagged checker uncertain, never rewritten for you. Revise it below and re-save, or leave it as an honest open question."}
              </p>
            </div>
          )}
          <div style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "14px 16px", margin: "14px 0", background: "#F7F4EE", maxWidth: 760 }}>
            <label style={{ display: "block", fontWeight: 700, margin: "10px 0 6px" }} htmlFor="cb-text">Revise your rule, in your own words</label>
            <textarea
              id="cb-text" name="cb-text" rows={4} value={draft} onChange={(ev) => setDraft(ev.target.value)}
              style={{ width: "100%", boxSizing: "border-box", font: "inherit", padding: 12, border: "2px solid var(--ink)", borderRadius: 10, background: "#fff" }}
            />
            <p>
              <button type="button"
                style={btn}
                onClick={() => {
                  if (!draft.trim()) {
                    setNote("Write the rule first — an empty page cannot file.");
                    return;
                  }
                  const out = tgFileEntry(book, c, draft);
                  persist(out.book);
                  setDraft(out.entry.text);
                }}
              >
                Re-save this page
              </button>
            </p>
            <p role="status" aria-live="polite" style={note ? { fontWeight: 600 } : { margin: 0 }}>{note ?? ""}</p>
          </div>
          <p style={{ color: "var(--slate)", maxWidth: 680 }}>Why the case keys the way it does: {remapOptionLetters(c.rationale, displayPermutation(`casebook:${c.id}`, c.options.length))}</p>
        </>
      )}
    </div>
  );
}
