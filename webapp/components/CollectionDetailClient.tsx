"use client";

import Link from "next/link";
import { CitationLinks, CodebookNote, DarkChapterNote, certFromQuestionId, codebookLandings, hasCodebookLinks } from "@/components/CitationLinks";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  COLLECTIONS_SEEN_KEY,
  NOTE_POLICY_LINE,
  type CollectionDetail,
  type CollectionItemView,
  type QuestionPointerMeta,
  type ResolvedPointer,
} from "@/lib/collections";

/**
 * FORK-3 — one crew-shared collection, resolved for THIS reader.
 *
 * The server resolves every pointer through the reader's own
 * entitlements before anything renders:
 *  - entitled → the item's doors, exactly as the library renders them;
 *  - not entitled → the pointer, its metadata, and the crew's notes,
 *    with the boundary the server names for that pointer (F-3: PLUS,
 *    a different exam, the Sim gate — never a blanket "yet"), any
 *    honest free door (F-4), and a catalog link. Never an error,
 *    never an excerpt — the response carries no content for an item
 *    the reader doesn't own, so there is nothing here to tease with.
 *
 * Permissions, as ruled: anyone in the crew can add pointers and
 * notes; you edit your own notes and remove your own pointers; the
 * creator renames and deletes the collection. The controls below
 * mirror those server verdicts (isMine / isCreator) — the server
 * re-checks every write regardless.
 */

export interface PickerItem {
  key: string;
  title: string;
}
export interface PickerLab {
  id: string;
  title: string;
}

/** F-6 (fix pass): the shelf's "new since your last visit" marker is
 *  a per-device seen-count map (key in lib/collections.ts); opening
 *  a collection records the count this member has now seen. */
function markCollectionSeen(collectionId: string, itemCount: number) {
  try {
    const raw = localStorage.getItem(COLLECTIONS_SEEN_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    map[collectionId] = itemCount;
    localStorage.setItem(COLLECTIONS_SEEN_KEY, JSON.stringify(map));
  } catch {
    /* storage unavailable (private mode) — the marker just won't persist */
  }
}

/** A-1 (fix pass): the access label, rendered from via + accessShape
 *  with LibraryClient's EXACT label set for library pointers, so the
 *  same item is labeled the same way in My Library and in a
 *  collection. Lab/question pointers (accessShape null) keep the
 *  plain Yours / Not yet yours pair. */
function accessLabel(r: ResolvedPointer): string {
  if (r.accessShape !== null) {
    if (r.hasAccess) {
      if (r.via && r.via !== "PLUS") return `✅ Yours — via ${r.via}`;
      if (r.via === "PLUS") return "⭐ Yours — with PLUS";
      return r.accessShape === "member" ? "✅ On your member shelf" : "✅ Owned";
    }
    if (r.accessShape === "plus") return "⭐ Opens with PLUS";
    // Member items are always entitled server-side today, so this
    // branch is parity-only — LibraryClient's word for the state.
    if (r.accessShape === "member") return "Member shelf";
    return "Not yet yours";
  }
  return r.hasAccess
    ? r.via
      ? `✅ Yours — via ${r.via}`
      : "✅ Yours"
    : "Not yet yours";
}

export default function CollectionDetailClient({
  collectionId,
  catalog,
  labs,
}: {
  collectionId: string;
  catalog: PickerItem[];
  labs: PickerLab[];
}) {
  const router = useRouter();
  const [detail, setDetail] = useState<CollectionDetail | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "signedout" | "error">(
    "loading",
  );
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Add-pointer picker state
  const [pickKind, setPickKind] = useState<"library" | "lab" | "question">("library");
  const [pickValue, setPickValue] = useState("");
  const [pickNote, setPickNote] = useState("");
  const [adding, setAdding] = useState(false);

  // F-1: find-a-question state (search + pick, never a typed raw ID)
  const [qQuery, setQQuery] = useState("");
  const [qResults, setQResults] = useState<QuestionPointerMeta[]>([]);
  const [qPicked, setQPicked] = useState<QuestionPointerMeta | null>(null);
  const [qSearching, setQSearching] = useState(false);
  // CX3a A1: search failure is its own line — prior results are
  // preserved and marked stale, never silently emptied into
  // "No questions match that".
  const [qError, setQError] = useState(false);

  // Per-item note editing
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});
  const [savingNote, setSavingNote] = useState<string | null>(null);

  // A-2: destructive actions arm first, then confirm; pending state
  // per action so a double-click can never fire two writes.
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Rename
  const [renameTitle, setRenameTitle] = useState("");
  const [renaming, setRenaming] = useState(false);

  const applyDetail = useCallback(
    (collection: CollectionDetail) => {
      setDetail(collection);
      setRenameTitle(collection.title);
      markCollectionSeen(collectionId, collection.items.length);
      setState("ready");
    },
    [collectionId],
  );

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/member/collections/${collectionId}`);
      if (res.status === 401) return setState("signedout");
      if (res.status === 404) return setState("missing");
      if (!res.ok) throw new Error("load failed");
      const data = (await res.json()) as { collection: CollectionDetail };
      applyDetail(data.collection);
    } catch {
      setState("error");
    }
  }, [collectionId, applyDetail]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`/api/member/collections/${collectionId}`);
        if (cancelled) return;
        if (res.status === 401) return setState("signedout");
        if (res.status === 404) return setState("missing");
        if (!res.ok) throw new Error("load failed");
        const data = (await res.json()) as { collection: CollectionDetail };
        if (cancelled) return;
        applyDetail(data.collection);
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [collectionId, applyDetail]);

  // F-1: debounced question search — metadata only, from the
  // crew-gated search route; results are picked, never typed.
  // Visibility is derived at render (visibleQResults below), so the
  // effect itself only ever fetches.
  useEffect(() => {
    if (pickKind !== "question" || qPicked || qQuery.trim().length < 2) return;
    let cancelled = false;
    const t = setTimeout(() => {
      setQSearching(true);
      void (async () => {
        try {
          const res = await fetch(
            `/api/member/collections/${collectionId}/questions?q=${encodeURIComponent(qQuery.trim())}`,
          );
          if (!res.ok) throw new Error("search failed");
          const data = (await res.json()) as { questions: QuestionPointerMeta[] };
          if (!cancelled) { setQResults(data.questions); setQError(false); }
        } catch {
          if (!cancelled) setQError(true);
        } finally {
          if (!cancelled) setQSearching(false);
        }
      })();
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [pickKind, qPicked, qQuery, collectionId]);

  const visibleQResults =
    pickKind === "question" && !qPicked && qQuery.trim().length >= 2 ? qResults : [];

  if (state !== "ready" || !detail) {
    // CX3a A2/A5: the status and alert containers pre-exist across
    // every pre-ready face and fill on transition; the region
    // carries busy while loading; load failure offers retry.
    const loadFailed = state === "error" || (state === "ready" && !detail);
    return (
      <div className="card" aria-busy={state === "loading"}>
        <p role="status" style={state === "loading" ? undefined : { margin: 0 }}>{state === "loading" ? "Stand by — loading the collection…" : ""}</p>
        <p className={loadFailed ? "form-error" : undefined} role="alert" style={loadFailed ? undefined : { margin: 0 }}>{loadFailed ? "The collection didn't load — check your connection and try again. This does not mean the collection is gone." : ""}</p>
        {loadFailed && (
          <p style={{ marginTop: 10 }}>
            <button type="button" className="gbtn alt" onClick={() => { setState("loading"); void load(); }}>Try loading the collection again</button>
          </p>
        )}
        {state === "signedout" && (
          <div className="locknote">
            🔒 Crew collections live in your account. Log in to see what your crew saved.
            <br />
            <Link className="btn" href="/login" style={{ marginTop: 12 }}>
              Log in
            </Link>
          </div>
        )}
        {state === "missing" && (
          <div className="locknote">
            This collection isn&apos;t available to your account. Collections are shared only inside
            one crew — if a crewmate sent you this address, ask them which crew it lives in.
            <br />
            <Link className="btn alt" href="/library" style={{ marginTop: 12 }}>
              Back to My Library
            </Link>
          </div>
        )}
      </div>
    );
  }

  const pointerToAdd =
    pickKind === "question" ? (qPicked ? `question:${qPicked.id}` : "") : pickValue;

  async function addPointer() {
    if (!pointerToAdd || adding) return;
    setAdding(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/member/collections/${collectionId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pointer: pointerToAdd,
          ...(pickNote.trim() ? { note: pickNote.trim() } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        created?: boolean;
      };
      if (!res.ok) {
        throw new Error(data.error ?? "add failed");
      }
      if (data.created === false) {
        // A-5: the pointer was already in the collection. The
        // server kept the first saver's entry and note untouched —
        // say so, and DON'T clear the note box: the member's words
        // were not saved, and silently discarding them is the bug.
        setNotice(
          "Already in this collection — your note wasn't added. A pointer's note belongs to the member who saved it, so your note text is still in the box below if you want to keep it.",
        );
        await load();
        return;
      }
      setPickNote("");
      setPickValue("");
      setQPicked(null);
      setQQuery("");
      setQResults([]);
      setQError(false);
      await load();
      setNotice("Pointer added to this collection.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "That pointer didn't save — try again.");
    } finally {
      setAdding(false);
    }
  }

  async function saveNote(item: CollectionItemView) {
    const draft = noteDraft[item.id];
    // A-4: no draft, or a draft identical to the saved note, is not
    // a save — the button is disabled in that state too.
    if (draft === undefined || draft === (item.note ?? "")) return;
    setSavingNote(item.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/member/collections/${collectionId}/items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: draft }),
      });
      if (!res.ok) {
        // Surface the server's words — above all the FORK-3-A
        // screen's, which tells the member what was blocked and why.
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "That note didn't save — try again.");
      }
      // A-4: clear the draft on success. The note paragraph renders
      // only when no draft exists — leaving the draft in place made
      // the just-saved note vanish from the form teammates see.
      setNoteDraft((m) => {
        const next = { ...m };
        delete next[item.id];
        return next;
      });
      await load();
      setNotice("Your note is saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "That note didn't save — try again.");
    } finally {
      setSavingNote(null);
    }
  }

  function cancelNoteEdit(item: CollectionItemView) {
    setNoteDraft((m) => {
      const next = { ...m };
      delete next[item.id];
      return next;
    });
  }

  async function removePointer(item: CollectionItemView) {
    if (removingId) return;
    setRemovingId(item.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/member/collections/${collectionId}/items/${item.id}`, {
        method: "DELETE",
      });
      // A-2: a 404 here means the entry is already gone (e.g. the
      // first of two clicks removed it) — that IS the end state the
      // member asked for, not an error to report.
      if (!res.ok && res.status !== 404) throw new Error("remove failed");
      setConfirmRemoveId(null);
      setNoteDraft((m) => {
        const next = { ...m };
        delete next[item.id];
        return next;
      });
      await load();
      setNotice("Pointer removed from this collection.");
    } catch {
      setError("That removal didn't save — try again.");
    } finally {
      setRemovingId(null);
    }
  }

  async function rename() {
    if (!renameTitle.trim() || renameTitle.trim() === detail!.title) return;
    setRenaming(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/member/collections/${collectionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: renameTitle.trim() }),
      });
      if (!res.ok) throw new Error("rename failed");
      await load();
      setNotice("Collection renamed.");
    } catch {
      setError("That rename didn't save — try again.");
    } finally {
      setRenaming(false);
    }
  }

  async function deleteCollection() {
    if (deleting) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/member/collections/${collectionId}`, { method: "DELETE" });
      // A-2: 404 = already deleted (a double-click's second call) —
      // the end state the creator asked for; go to the shelf.
      if (!res.ok && res.status !== 404) throw new Error("delete failed");
      router.push("/library");
    } catch {
      setError("That delete didn't save — try again.");
      setDeleting(false);
    }
  }

  // F4 family flag: dark readout cards explain themselves only when a
  // sibling card in this collection carries a chip.
  const familyLinks = detail.items.some((it) =>
    hasCodebookLinks(it.resolved.questionMeta?.citation),
  );

  return (
    <div>
      {/* Nothing-Broken Lane 2 cure (Oct 28, 2026): the detail view never
          printed the collection's own title as text — it reached the page
          only inside the creator's rename field, so two collections in one
          crew were indistinguishable on their own pages. The title is the
          member's own data (the shelf lists collections by it); print it
          as the section heading. */}
      <h2 style={{ fontSize: "1.5rem", marginBottom: 8 }}>{detail.title}</h2>
      <p className="cite" style={{ marginBottom: 14 }}>
        Shared with your crew only — {detail.crew.members.length} member
        {detail.crew.members.length === 1 ? "" : "s"}:{" "}
        {detail.crew.members.map((m) => (m.isYou ? `${m.name} (you)` : m.name)).join(" · ")}.
        Started by {detail.creatorName}. A pointer opens only what your own account covers —
        your crewmates&apos; saves never lend you their access, and yours never lends them yours.
      </p>
      <p className={error ? "form-error" : undefined} role="alert" style={error ? undefined : { margin: 0 }}>
        {error ?? ""}
      </p>
      <p role="status" style={notice ? { marginBottom: 14 } : { margin: 0 }}>
        {notice ?? ""}
      </p>

      {detail.items.length === 0 ? (
        <div className="card">
          <p role="status">Nothing saved yet — add the first pointer below.</p>
        </div>
      ) : (
        <>
        {familyLinks ? (
          <CodebookNote landings={codebookLandings(detail.items.map((it) => it.resolved.questionMeta?.citation))} />
        ) : null}
        <div className="cards">
          {detail.items.map((item) => {
            const r = item.resolved;
            const draft = noteDraft[item.id];
            return (
              <article key={item.id} className="card">
                <span className="status">{r.pointer.itemType === "question" ? "Question" : r.pointer.itemType === "lab" ? "Lab activity" : "Library item"}{r.tierLabel ? ` · ${r.tierLabel}` : ""}</span>
                <h3 style={{ fontSize: "1.08rem" }}>{r.title}</h3>
                {r.detail && <p className="cite">{r.detail}</p>}
                {r.questionMeta?.citation && (
                  <p className="cite">
                    Citation: {r.questionMeta.citation}
                    <CitationLinks citation={r.questionMeta.citation} variant="inline" accentCert={r.pointer.itemType === "question" ? certFromQuestionId(r.pointer.itemRef) : null} />
                  </p>
                )}
                {r.questionMeta?.citation && !hasCodebookLinks(r.questionMeta.citation) && familyLinks ? (
                  <DarkChapterNote />
                ) : null}
                <p className="cite">{accessLabel(r)}</p>
                <div
                  style={{
                    display: "flex",
                    gap: 12,
                    alignItems: "center",
                    flexWrap: "wrap",
                    marginTop: 10,
                  }}
                >
                  {r.hasAccess ? (
                    r.doors.map((d) => (
                      <Link key={d.href + d.label} href={d.href}>
                        {d.label}
                      </Link>
                    ))
                  ) : (
                    <>
                      {/* F-3: name the actual boundary (composed
                          server-side); F-4: a non-store door rides
                          alongside the catalog link where one
                          exists, so the store is never the only
                          action on a crewmate's save. */}
                      <span>
                        A teammate saved this.{" "}
                        {r.boundary ?? "Your account doesn't cover this one."}
                      </span>
                      {r.sampleDoor && (
                        <Link href={r.sampleDoor.href}>{r.sampleDoor.label}</Link>
                      )}
                      <Link href={r.catalogHref}>See it in the catalog →</Link>
                    </>
                  )}
                </div>
                {item.note !== null && draft === undefined && (
                  <p style={{ marginTop: 12 }}>
                    📝 {item.note}
                    <br />
                    <span className="cite">— {item.addedByName}</span>
                  </p>
                )}
                {item.isMine && (
                  <div style={{ marginTop: 12 }}>
                    <div className="field">
                      <label htmlFor={`note-${item.id}`}>
                        {item.note ? "Edit your note" : "Add your note"}
                      </label>
                      <textarea
                        id={`note-${item.id}`} name={`note-${item.id}`}
                        rows={2}
                        maxLength={1000}
                        value={draft ?? item.note ?? ""}
                        onChange={(e) =>
                          setNoteDraft((m) => ({ ...m, [item.id]: e.target.value }))
                        }
                        placeholder="Your note for the crew — what to watch for, why it matters…"
                      />
                      {/* FORK-3-A: the stated policy, at the editor
                          where the member is writing — the norm
                          behind the save screen. */}
                      <p className="cite">{NOTE_POLICY_LINE}</p>
                    </div>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="gbtn"
                        disabled={
                          draft === undefined ||
                          draft === (item.note ?? "") ||
                          savingNote === item.id
                        }
                        onClick={() => void saveNote(item)}
                       aria-busy={savingNote === item.id}>
                        {savingNote === item.id ? "Saving…" : "Save note"}
                      </button><span role="status" className="sr-only">{savingNote === item.id ? "Saving…" : ""}</span>
                      {draft !== undefined && (
                        <button
                          type="button"
                          className="gbtn alt"
                          disabled={savingNote === item.id}
                          onClick={() => cancelNoteEdit(item)}
                        >
                          Cancel edit
                        </button>
                      )}
                      {confirmRemoveId === item.id ? (
                        <>
                          <button
                            type="button"
                            className="gbtn alt"
                            disabled={removingId === item.id}
                            onClick={() => void removePointer(item)}
                           aria-busy={removingId === item.id}>
                            {removingId === item.id ? "Removing…" : "Remove it — confirm"}
                          </button><span role="status" className="sr-only">{removingId === item.id ? "Removing…" : ""}</span>
                          <button
                            type="button"
                            className="gbtn alt"
                            disabled={removingId === item.id}
                            onClick={() => setConfirmRemoveId(null)}
                          >
                            Keep it
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="gbtn alt"
                          disabled={removingId === item.id}
                          onClick={() => setConfirmRemoveId(item.id)}
                        >
                          Remove my pointer
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {!item.isMine && (
                  <p className="cite" style={{ marginTop: 10 }}>
                    Saved by {item.addedByName}
                  </p>
                )}
              </article>
            );
          })}
        </div>
        </>
      )}

      <div className="card" style={{ marginTop: 20 }}>
        <h3 style={{ fontSize: "1.1rem", marginBottom: 10 }}>Add a pointer</h3>
        <form aria-label="Add a pointer"
          onSubmit={(e) => {
            e.preventDefault();
            void addPointer();
          }}
        >
          <div className="field">
            <label htmlFor="pickKind">Kind</label>
            <select
              id="pickKind" name="pickKind"
              value={pickKind}
              onChange={(e) => {
                setPickKind(e.target.value as typeof pickKind);
                setPickValue("");
              }}
            >
              <option value="library">Library item</option>
              <option value="lab">Training Lab activity</option>
              <option value="question">Question (find it)</option>
            </select>
          </div>
          {pickKind === "library" && (
            <div className="field">
              <label htmlFor="pickLib">Item</label>
              <select
                id="pickLib" name="pickLib"
                value={pickValue}
                onChange={(e) => setPickValue(e.target.value)}
              >
                <option value="">Choose an item…</option>
                {catalog.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}
          {pickKind === "lab" && (
            <div className="field">
              <label htmlFor="pickLab">Activity</label>
              <select id="pickLab" name="pickLab" value={pickValue} onChange={(e) => setPickValue(e.target.value)}>
                <option value="">Choose an activity…</option>
                {labs.map((l) => (
                  <option key={l.id} value={`lab:${l.id}`}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>
          )}
          {pickKind === "question" &&
            (qPicked ? (
              <div className="field">
                <p className="field-label">Question</p>
                <p style={{ marginTop: 4 }}>
                  <strong>{qPicked.id}</strong>
                  <span className="cite">
                    {" "}
                    — {[qPicked.domain, qPicked.subsection].filter(Boolean).join(" · ")}
                    {qPicked.citation ? ` · ${qPicked.citation}` : ""}
                  </span>{" "}
                  <button
                    type="button"
                    className="gbtn alt"
                    onClick={() => {
                      setQPicked(null);
                      setQQuery("");
                    }}
                  >
                    Change
                  </button>
                </p>
              </div>
            ) : (
              <div className="field" role="search" aria-label="Find the question" aria-busy={qSearching}>
                <label htmlFor="pickQ">Find the question</label>
                <input
                  id="pickQ" name="pickQ"
                  type="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  value={qQuery}
                  onChange={(e) => setQQuery(e.target.value)}
                  onKeyDown={(e) => {
                    // Enter picks the first result rather than
                    // submitting a half-made choice (A-3: the form
                    // submits only a picked pointer).
                    if (e.key === "Enter" && visibleQResults.length > 0) {
                      e.preventDefault();
                      setQPicked(visibleQResults[0]);
                      setQResults([]);
                    }
                  }}
                  placeholder="Search by topic, domain, citation, or ID — e.g. egress"
                />
                <p className="cite" role="status" style={qSearching ? undefined : { margin: 0 }}>{qSearching ? "Searching…" : ""}</p>
                <p className={qError ? "form-error" : undefined} role="alert" style={qError ? undefined : { margin: 0 }}>{qError ? (visibleQResults.length > 0 ? "That search didn't go through — the results below are from your earlier search and may be stale. Try again." : "That search didn't go through — this does not mean no questions match. Try again.") : ""}</p>
                {!qSearching && !qError && qQuery.trim().length >= 2 && visibleQResults.length === 0 && (
                  <p className="cite" role="status">No questions match that — try a topic word or the ID.</p>
                )}
                {visibleQResults.length > 0 && (
                  <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
                    {visibleQResults.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className="gbtn alt"
                        style={{ textAlign: "left" }}
                        onClick={() => {
                          setQPicked(m);
                          setQResults([]);
                        }}
                      >
                        {m.id} — {[m.domain, m.subsection].filter(Boolean).join(" · ")}
                        {m.citation ? ` · ${m.citation}` : ""}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          <div className="field">
            <label htmlFor="pickNote">Your note (optional)</label>
            <textarea
              id="pickNote" name="pickNote"
              rows={2}
              maxLength={1000}
              value={pickNote}
              onChange={(e) => setPickNote(e.target.value)}
              placeholder="Why this one's worth the crew's time…"
            />
            {/* FORK-3-A: the stated policy, at the editor. */}
            <p className="cite">{NOTE_POLICY_LINE}</p>
          </div>
          <button type="submit" className="gbtn" disabled={!pointerToAdd || adding} aria-busy={adding}>
            {adding ? "Saving…" : "Add to the collection"}
          </button><span role="status" className="sr-only">{adding ? "Saving…" : ""}</span>
        </form>
        <p className="cite" style={{ marginTop: 10 }}>
          A pointer is a saved place, not the content — each crewmate opens it through their own
          account.
        </p>
      </div>

      {detail.isCreator && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: "1.1rem", marginBottom: 10 }}>Collection settings</h3>
          <form aria-label="Collection settings"
            onSubmit={(e) => {
              e.preventDefault();
              void rename();
            }}
          >
            <div className="field">
              <label htmlFor="renameCol">Title</label>
              <input
                id="renameCol" name="renameCol"
                type="text"
                maxLength={80}
                enterKeyHint="go" value={renameTitle}
                onChange={(e) => setRenameTitle(e.target.value)}
              />
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="submit"
                className="gbtn"
                disabled={renaming || !renameTitle.trim() || renameTitle.trim() === detail.title}
               aria-busy={renaming}>
                {renaming ? "Saving…" : "Rename"}
              </button><span role="status" className="sr-only">{renaming ? "Saving…" : ""}</span>
              {confirmDelete ? (
                <>
                  <button
                    type="button"
                    className="gbtn alt"
                    disabled={deleting}
                    onClick={() => void deleteCollection()}
                   aria-busy={deleting}>
                    {deleting ? "Deleting…" : "Delete for the whole crew — confirm"}
                  </button><span role="status" className="sr-only">{deleting ? "Deleting…" : ""}</span>
                  <button
                    type="button"
                    className="gbtn alt"
                    disabled={deleting} aria-busy={deleting}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Keep the collection
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="gbtn alt"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete this collection
                </button>
              )}
            </div>
          </form>
          <p className="cite" style={{ marginTop: 10 }}>
            Deleting removes the collection and its pointers for the whole crew. Your crewmates&apos;
            own accounts and purchases are never touched.
          </p>
        </div>
      )}
    </div>
  );
}
