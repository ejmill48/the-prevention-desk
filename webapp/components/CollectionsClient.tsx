"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";
import { LoadingShape } from "@/components/LoadingDoor";
import {
  COLLECTIONS_SEEN_KEY,
  type CollectionSummary,
  type CrewView,
} from "@/lib/collections";

/**
 * FORK-3 — the Collections shelf on /library: the member's crews and
 * the collections shared inside them. Data comes from
 * /api/member/collections, which lists ONLY crews the member
 * currently belongs to — there is no browse, no public list, and no
 * share link anywhere in this surface, by the ruling.
 *
 * A collection here is pointers + notes the crew saved together.
 * Opening one resolves every pointer against the READER's own
 * account (see CollectionDetailClient) — the shelf itself carries
 * titles and counts only.
 */
export default function CollectionsClient() {
  const { user, ready } = useAuth();
  const [crews, setCrews] = useState<CrewView[]>([]);
  const [collections, setCollections] = useState<CollectionSummary[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState<string | null>(null);
  // CX3a A1/A4: load failure is its own face (never the empty card),
  // and a create confirmation speaks in a pre-existing status.
  const [loadFailed, setLoadFailed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  // F-6: per-collection count of pointers added since this member
  // last opened that collection (per-device seen map).
  const [newCounts, setNewCounts] = useState<Record<string, number>>({});

  const applyData = useCallback(
    (data: { crews: CrewView[]; collections: CollectionSummary[] }) => {
      setCrews(data.crews);
      setCollections(data.collections);
      setError(null);
      setLoadFailed(false);
      try {
        const raw = localStorage.getItem(COLLECTIONS_SEEN_KEY);
        if (raw === null) {
          // First shelf load on this device: take the current
          // counts as the baseline silently — a marker is for
          // growth after a member has a baseline, not first sight.
          const map: Record<string, number> = {};
          for (const c of data.collections) map[c.id] = c.itemCount;
          localStorage.setItem(COLLECTIONS_SEEN_KEY, JSON.stringify(map));
          setNewCounts({});
        } else {
          const map = JSON.parse(raw) as Record<string, number>;
          const next: Record<string, number> = {};
          for (const c of data.collections) {
            const seen = map[c.id] ?? 0;
            if (c.itemCount > seen) next[c.id] = c.itemCount - seen;
          }
          setNewCounts(next);
        }
      } catch {
        setNewCounts({});
      }
    },
    [],
  );

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/member/collections");
      if (!res.ok) throw new Error("load failed");
      const data = (await res.json()) as { crews: CrewView[]; collections: CollectionSummary[] };
      applyData(data);
    } catch {
      setLoadFailed(true);
      setError("Your crew collections didn't load — this does not mean you have none. Check your connection and try again.");
    } finally {
      setLoaded(true);
    }
  }, [applyData]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/member/collections");
        if (!res.ok) throw new Error("load failed");
        const data = (await res.json()) as {
          crews: CrewView[];
          collections: CollectionSummary[];
        };
        if (!cancelled) applyData(data);
      } catch {
        if (!cancelled) {
          setLoadFailed(true);
          setError("Your crew collections didn't load — this does not mean you have none. Check your connection and try again.");
        }
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, applyData]);

  const hydrated = useHydrated();
  // CX3a A2: no blank region. The skeleton is the hydration render
  // (LibraryClient's ordering, React #418 fence kept); signed-out is
  // a named face, never loading and never blank.
  if (!hydrated || !ready)
    return <LoadingShape shape="cards" note="Stand by — loading your crew collections…" />;
  if (!user) {
    return (
      <div className="card">
        <p>Crew collections live in your account. Log in above to see what your crew saved.</p>
      </div>
    );
  }
  if (!loaded) {
    return (
      <div className="card" aria-busy="true">
        <p role="status">Stand by — loading your crew collections…</p>
      </div>
    );
  }

  async function create(crewId: string) {
    const title = (newTitle[crewId] ?? "").trim();
    if (!title) return;
    setCreating(crewId);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/member/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ crewId, title }),
      });
      if (!res.ok) throw new Error("create failed");
      setNewTitle((m) => ({ ...m, [crewId]: "" }));
      await load();
      setNotice(`Collection "${title}" created.`);
    } catch {
      setError("That collection didn't save — try again.");
    } finally {
      setCreating(null);
    }
  }

  return (
    <div>
      <p className={error ? "form-error" : undefined} role="alert" style={error ? undefined : { margin: 0 }}>
        {error ?? ""}
      </p>
      <p role="status" style={notice ? { marginBottom: 14 } : { margin: 0 }}>{notice ?? ""}</p>
      {loadFailed && crews.length === 0 ? (
        <div className="card">
          <p>Your crew collections are not shown because they didn&apos;t load — not because there are none.</p>
          <p style={{ marginTop: 10 }}>
            <button type="button" className="gbtn alt" onClick={() => { setError(null); setLoadFailed(false); setLoaded(false); void load(); }}>Try loading your crew collections again</button>
          </p>
        </div>
      ) : crews.length === 0 ? (
        <div className="card">
          <p role="status">
            Collections live inside a Crew. When a Crew pack&apos;s seats are assigned, your crew
            appears here — and anything your crew saves together (pointers to Desk items, with
            your own notes on them) is shared with your crewmates here, and with nobody else.
          </p>
        </div>
      ) : (
        crews.map((crew) => (
          <div key={crew.id} style={{ marginBottom: 22 }}>
            <p className="cite" style={{ marginBottom: 10 }}>
              Your crew · {crew.members.length} member{crew.members.length === 1 ? "" : "s"}:{" "}
              {crew.members.map((m) => (m.isYou ? `${m.name} (you)` : m.name)).join(" · ")}
            </p>
            {collections.filter((c) => c.crewId === crew.id).length === 0 ? (
              <div className="card">
                <p role="status">No collections yet — start one below and save the first pointer.</p>
              </div>
            ) : (
              <div className="cards">
                {collections
                  .filter((c) => c.crewId === crew.id)
                  .map((c) => (
                    <article key={c.id} className="card">
                      <span className="status">Crew collection</span>
                      <h3 style={{ fontSize: "1.08rem" }}>{c.title}</h3>
                      <p className="cite">
                        {c.itemCount} saved pointer{c.itemCount === 1 ? "" : "s"} · started by{" "}
                        {c.creatorName}
                      </p>
                      {newCounts[c.id] ? (
                        <p className="cite" role="status">
                          ● {newCounts[c.id]} new pointer{newCounts[c.id] === 1 ? "" : "s"}{" "}
                          since your last visit
                        </p>
                      ) : null}
                      <div style={{ marginTop: 10 }}>
                        <Link href={`/library/collections/${c.id}`}>Open the collection →</Link>
                      </div>
                    </article>
                  ))}
              </div>
            )}
            <div className="card" style={{ marginTop: 14 }}>
              <form aria-label="New collection for this crew"
                onSubmit={(e) => {
                  e.preventDefault();
                  void create(crew.id);
                }}
              >
                <div className="field">
                  <label htmlFor={`newcol-${crew.id}`}>New collection for this crew</label>
                  <input
                    id={`newcol-${crew.id}`} name={`newcol-${crew.id}`}
                    type="text"
                    enterKeyHint="go" value={newTitle[crew.id] ?? ""}
                    onChange={(e) => setNewTitle((m) => ({ ...m, [crew.id]: e.target.value }))}
                    placeholder="Name it for what you're drilling — e.g. Week 3: egress"
                    maxLength={80}
                  />
                </div>
                <button
                  type="submit"
                  className="gbtn"
                  disabled={creating === crew.id || !(newTitle[crew.id] ?? "").trim()}
                 aria-busy={creating === crew.id}>
                  {creating === crew.id ? "Saving…" : "Create collection"}
                </button><span role="status" className="sr-only">{creating === crew.id ? "Saving…" : ""}</span>
              </form>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
