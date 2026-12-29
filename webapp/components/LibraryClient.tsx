"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import { activeEntitlements, isPlus } from "@/lib/entitlements";
import {
  filterLibrary,
  itemAccess,
  type LibraryItem,
  type LibraryItemType,
} from "@/lib/library";
import { formatReviewDate } from "@/lib/reviewed";
import { useHydrated } from "@/lib/use-hydrated";
import { LoadingShape } from "@/components/LoadingDoor";
import type { CertSlug } from "@/lib/types";

/**
 * VDOC-2 — the /library client: smart search + certification/topic
 * filtering + private favorites over the account library.
 *
 * Favorites persist per account server-side (/api/member/favorites,
 * migration 0009) — they follow the member across devices, and a
 * star the server didn't keep is never shown as saved: a failed
 * write reverts the star and says so.
 */
export default function LibraryClient({ items }: { items: LibraryItem[] }) {
  const { user, entitlements, ready } = useAuth();
  const [query, setQuery] = useState("");
  const [cert, setCert] = useState<CertSlug | "all">("all");
  const [type, setType] = useState<LibraryItemType | "all">("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(new Set());
  const [favError, setFavError] = useState<string | null>(null);
  // CX3a A1: favorites load failure never wears un-favorited — the
  // stars' state is unknown (disabled, labelled unknown) until a
  // successful load, and the failure speaks in the alert container.
  const [favState, setFavState] = useState<"loading" | "ready" | "error">("loading");
  const [favRound, setFavRound] = useState(0);
  // Increment 44: hydration gate (lib/use-hydrated) — the skeleton
  // is the hydration render even if auth resolves first (React
  // #418 on this boundary, intermittent before the cure).
  const hydrated = useHydrated();

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/member/favorites");
        if (res.ok) {
          const data = (await res.json()) as { favorites: string[] };
          if (!cancelled) { setFavorites(new Set(data.favorites)); setFavState("ready"); setFavError(null); }
        } else if (!cancelled) {
          setFavState("error");
          setFavError("Your favorites didn't load — the stars below don't show your saved favorites yet, and this does not mean you have none. Try loading them again.");
        }
      } catch {
        if (!cancelled) {
          setFavState("error");
          setFavError("Your favorites didn't load — the stars below don't show your saved favorites yet, and this does not mean you have none. Try loading them again.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, favRound]);

  const ownedSlugs = useMemo(
    () => new Set(activeEntitlements(entitlements).map((e) => e.productSlug)),
    [entitlements],
  );
  const plus = isPlus(entitlements);
  const types = useMemo(
    () => [...new Set(items.map((i) => i.type))].sort(),
    [items],
  );
  const shown = useMemo(
    () => filterLibrary(items, favorites, { query, cert, type, favoritesOnly }),
    [items, favorites, query, cert, type, favoritesOnly],
  );

  async function toggleFavorite(item: LibraryItem) {
    setFavError(null);
    const isFav = favorites.has(item.key);
    const next = new Set(favorites);
    if (isFav) next.delete(item.key);
    else next.add(item.key);
    setFavorites(next);
    try {
      const res = isFav
        ? await fetch(`/api/member/favorites?key=${encodeURIComponent(item.key)}`, {
            method: "DELETE",
          })
        : await fetch("/api/member/favorites", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key: item.key }),
          });
      if (!res.ok) throw new Error("save failed");
      const data = (await res.json()) as { favorites: string[] };
      setFavorites(new Set(data.favorites));
    } catch {
      setFavorites(favorites);
      setFavError("That favorite didn't save — check your connection and try again.");
    }
  }

  // AV-8 / O1-20: shaped skeleton under the page's own header (search
  // field + shelf cards), not a bare loading line.
  if (!hydrated || !ready)
    return <LoadingShape shape="library" note="Stand by — loading your library…" />;

  if (!user) {
    return (
      <div className="form-card">
        <p className="lede" style={{ fontSize: "1.02rem" }}>
          Your library lives in your account. A free account opens the member shelf — every
          desk&apos;s 15-question sample, the calculators, the Lab — and keeps everything you
          buy in one place, labeled clearly, free or paid.
        </p>
        <p style={{ marginTop: 18 }}>
          <Link className="btn" href="/signup">
            Create your free account
          </Link>{" "}
          <Link className="btn alt" href="/login">
            Log in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="field" role="search" aria-label="Search your library">
          <label htmlFor="libSearch">Search your library</label>
          <input
            id="libSearch" name="libSearch"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try a certification, a topic (occupant load), or a tool…"
          />
        </div>
        <div className="cert-checks" role="group" aria-label="Filter by certification">
          <button
            type="button"
            className={cert === "all" ? "gbtn" : "gbtn alt"} aria-pressed={cert === "all"}
            onClick={() => setCert("all")}
          >
            All certifications
          </button>
          {CERT_ORDER.map((slug) => (
            <button
              key={slug}
              type="button"
              className={cert === slug ? "gbtn" : "gbtn alt"} aria-pressed={cert === slug}
              onClick={() => setCert(slug)}
            >
              <span className="cert-dot" style={{ background: CERTS[slug].accent }} />{" "}
              {CERTS[slug].short}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 12 }}>
          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="libType">Kind</label>
            <select
              id="libType" name="libType"
              value={type}
              onChange={(e) => setType(e.target.value as LibraryItemType | "all")}
            >
              <option value="all">Everything</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <label className="cert-check" style={{ alignSelf: "end" }}>
            <input
              type="checkbox"
              checked={favoritesOnly}
              onChange={(e) => setFavoritesOnly(e.target.checked)}
            />
            ★ Favorites only
          </label>
        </div>
        <p className="cite" role="status" style={{ marginTop: 10 }}>
          {/* Nothing-Broken Lane 2 cure (Oct 28, 2026) — F-RE-1: the bare
              display count ("73 of 73 items") read as an ownership count to
              members who own little or nothing. The line now carries the
              member's own count first, computed with the same itemAccess
              predicate the cards label themselves with, so the header and
              the per-item labels can never disagree. */}
          {items.filter((i) => itemAccess(i, ownedSlugs, plus, entitlements).has).length}{" "}
          yours · {shown.length} of {items.length} shown ·{" "}
          {favState === "ready"
            ? `${favorites.size} favorite${favorites.size === 1 ? "" : "s"}`
            : "favorites unknown"}
        </p>
        <p className={favError ? "form-error" : undefined} role="alert" style={favError ? undefined : { margin: 0 }}>
          {favError ?? ""}
        </p>
        {favState === "error" && (
          <p style={{ marginTop: 8 }}>
            <button type="button" className="gbtn alt" onClick={() => { setFavState("loading"); setFavError(null); setFavRound((r) => r + 1); }}>Try loading your favorites again</button>
          </p>
        )}
      </div>

      {shown.length === 0 ? (
        <div className="card">
          <p role="status">
            {favoritesOnly && favState !== "ready"
              ? "Your favorites haven't loaded, so this list can't show them yet — this does not mean you have none."
              : favoritesOnly && !query
                ? "No favorites yet — star anything in your library and it pins here."
                : "Nothing in your library matches that search. Try a certification name, a topic, or clear the filters."}
          </p>
        </div>
      ) : (
        <div className="cards">
          {shown.map((item) => {
            const access = itemAccess(item, ownedSlugs, plus, entitlements);
            const isFav = favorites.has(item.key);
            const reviewDate = item.bankReview ? formatReviewDate(item.bankReview.date) : null;
            return (
              <article key={item.key} className="card">
                <span className="status">
                  {item.type}
                  {item.cert ? ` · ${CERTS[item.cert].short}` : ""}
                </span>
                <h3 style={{ fontSize: "1.08rem" }}>{item.title}</h3>
                <p className="cite">
                  {access.has
                    ? access.via && access.via !== "PLUS"
                      ? `✅ Yours — via ${access.via}`
                      : access.via === "PLUS"
                        ? "⭐ Yours — with PLUS"
                        : item.access === "member"
                          ? "✅ On your member shelf"
                          : "✅ Owned"
                    : item.access === "plus"
                      ? "⭐ Opens with PLUS"
                      : item.access === "member"
                        ? "Member shelf"
                        : "Not yet yours"}
                </p>
                {reviewDate && (
                  <p className="cite">Question bank last reviewed {reviewDate}.</p>
                )}
                <div
                  style={{
                    display: "flex",
                    gap: 12,
                    alignItems: "center",
                    flexWrap: "wrap",
                    marginTop: 10,
                  }}
                >
                  {access.has ? (
                    item.doors.map((d) => (
                      <Link key={d.href + d.label} href={d.href}>
                        {d.label}
                      </Link>
                    ))
                  ) : (
                    <Link href={item.catalogHref}>See it in the catalog →</Link>
                  )}
                  <button
                    type="button"
                    className="gbtn alt"
                    aria-pressed={favState === "ready" ? isFav : undefined}
                    aria-label={favState !== "ready" ? `Favorite state unknown for ${item.title} — your favorites haven't loaded` : isFav ? `Remove ${item.title} from favorites` : `Favorite ${item.title}`}
                    disabled={favState !== "ready"}
                    onClick={() => void toggleFavorite(item)}
                  >
                    {favState !== "ready" ? "☆ Favorites unknown" : isFav ? "★ Favorited" : "☆ Favorite"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
