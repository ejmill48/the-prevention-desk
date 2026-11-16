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
import { LoadingShape } from "@/components/LoadingDoor";
import type { CertSlug } from "@/lib/types";

/**
 * DOORS CONFORM (Nov 12, 2026 — Eric's sweep order; CD's Doors, Not
 * Scrolls instrument, Part I): the shelf's default face is a MENU of
 * doors — the member's favorites first, one door per certification,
 * then the cross-cert rooms below — and each room's holdings stand
 * behind its door, at the same destinations as the flat shelf gave.
 * The flat card list survives only as the answer to an act the member
 * took: a search, a kind filter, or the favorites-only pin. The
 * groups partition the catalog exactly — the cert rooms by the item's
 * cert, the cross-cert rooms by kind — so every holding stands behind
 * exactly one door: cert rooms hold 75 of the 108, the cross-cert
 * rooms the remaining 33 (Tools 7 · Bundles 9 · PLUS/membership/
 * archive 5 · modules/crew/cohort 5 · companion & specialist
 * packets 7, at the Nov 12, 2026 census of buildLibraryCatalog).
 */
type CrossGroupKey = "tools" | "bundles" | "plus" | "modules" | "paths";
type ShelfView = "menu" | "fav" | CrossGroupKey;

const CROSS_GROUPS: {
  key: CrossGroupKey;
  headline: string;
  promise: string;
  match: (item: LibraryItem) => boolean;
}[] = [
  {
    key: "tools",
    headline: "Desk tools — the member shelf",
    promise: "Calculators, the Lab, the Daily Size-Up and the rest of the shelf.",
    match: (i) => i.cert === null && i.type === "Tool",
  },
  {
    key: "bundles",
    headline: "Bundles & the All-Access Pass",
    promise: "One purchase, several rooms — every bundle and the pass.",
    match: (i) => i.cert === null && i.type === "Bundle",
  },
  {
    key: "plus",
    headline: "PLUS & the Training Division",
    promise: "The PLUS terms, the membership and the QOTD archive.",
    match: (i) =>
      i.cert === null &&
      (i.type === "PLUS" || i.type === "Membership" || i.key === "plus:qotd-archive"),
  },
  {
    key: "modules",
    headline: "Trainers, crews & the Sprint",
    promise: "The interactive trainers, the crew packs and the cohort seat.",
    match: (i) =>
      i.cert === null &&
      (i.type === "Training module" || i.type === "Crew pack" || i.type === "Cohort"),
  },
  {
    key: "paths",
    headline: "Companion & specialist paths",
    promise: "The Pre-Academy and Pre-EMT companions, CFPS and Driver/Operator.",
    match: (i) => i.cert === null && i.type === "Study packet",
  },
];

/** A cert door's one-line promise, derived from the room's actual
 *  contents so it can never promise what the room does not hold. */
function certPromise(certItems: LibraryItem[]): string {
  const base = "Everything for this exam — guides, systems, decks, the sample and the desk";
  return certItems.some((i) => i.type === "Diagnostic") ? `${base}, plus the Gauge.` : `${base}.`;
}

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

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/member/favorites");
        if (res.ok) {
          const data = (await res.json()) as { favorites: string[] };
          if (!cancelled) setFavorites(new Set(data.favorites));
        }
      } catch {
        // favorites stay empty this view; the stars still work on click
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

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
  // Doors conform: the shelf's stepped view — "menu" (the door index)
  // or one cross-cert room. A cert room rides the cert filter itself
  // (the door sets it; the back door clears it), so the chips and the
  // doors are one mechanism, never two.
  const [view, setView] = useState<ShelfView>("menu");
  const filtering = query.trim() !== "" || type !== "all" || favoritesOnly;
  const yoursOf = (list: LibraryItem[]) =>
    list.filter((i) => itemAccess(i, ownedSlugs, plus, entitlements).has).length;
  const favItems = useMemo(
    () => items.filter((i) => favorites.has(i.key)),
    [items, favorites],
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
  if (!ready) return <LoadingShape shape="library" note="Stand by — loading your library…" />;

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

  /** One holding's card — the flat shelf's exact card, unchanged, now
   *  drawn by the filtered list and by every room behind its door. */
  function renderCard(item: LibraryItem) {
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
        {reviewDate && <p className="cite">Question bank last reviewed {reviewDate}.</p>}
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
            aria-pressed={isFav}
            aria-label={isFav ? `Remove ${item.title} from favorites` : `Favorite ${item.title}`}
            onClick={() => void toggleFavorite(item)}
          >
            {isFav ? "★ Favorited" : "☆ Favorite"}
          </button>
        </div>
      </article>
    );
  }

  /** A room behind its door: the back door, the room's headline, its
   *  count line (holdings · yours — a chip's facts, never a sentence
   *  of state narration), then the room's cards in catalog order. */
  function renderRoom(headline: string, roomItems: LibraryItem[], onBack: () => void) {
    return (
      <div>
        <button type="button" className="libback" onClick={onBack}>
          ← All of My Library
        </button>
        <h2 style={{ fontSize: "1.7rem", margin: "8px 0 4px" }}>{headline}</h2>
        <p className="cite" style={{ marginBottom: 14 }}>
          {roomItems.length} item{roomItems.length === 1 ? "" : "s"} · {yoursOf(roomItems)}{" "}
          yours
        </p>
        {roomItems.length === 0 ? (
          <div className="card">
            <p>No favorites yet — star anything in your library and it pins here.</p>
          </div>
        ) : (
          <div className="cards">{roomItems.map(renderCard)}</div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="field">
          <label htmlFor="libSearch">Search your library</label>
          <input
            id="libSearch"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setView("menu");
            }}
            placeholder="Try a certification, a topic (occupant load), or a tool…"
          />
        </div>
        <div className="cert-checks" role="group" aria-label="Filter by certification">
          <button
            type="button"
            className={cert === "all" ? "gbtn" : "gbtn alt"}
            onClick={() => {
              setCert("all");
              setView("menu");
            }}
          >
            All certifications
          </button>
          {CERT_ORDER.map((slug) => (
            <button
              key={slug}
              type="button"
              className={cert === slug ? "gbtn" : "gbtn alt"}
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
              id="libType"
              value={type}
              onChange={(e) => {
                setType(e.target.value as LibraryItemType | "all");
                setView("menu");
              }}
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
              onChange={(e) => {
                setFavoritesOnly(e.target.checked);
                setView("menu");
              }}
            />
            ★ Favorites only
          </label>
        </div>
        <p className="cite" style={{ marginTop: 10 }}>
          {/* Nothing-Broken Lane 2 cure (Oct 28, 2026) — F-RE-1: the bare
              display count ("73 of 73 items") read as an ownership count to
              members who own little or nothing. The line now carries the
              member's own count first, computed with the same itemAccess
              predicate the cards label themselves with, so the header and
              the per-item labels can never disagree. */}
          {items.filter((i) => itemAccess(i, ownedSlugs, plus, entitlements).has).length}{" "}
          yours ·{" "}
          {filtering ? (
            <>
              {shown.length} of {items.length} shown
            </>
          ) : (
            <>{items.length} in your library</>
          )}{" "}
          · {favorites.size} favorite
          {favorites.size === 1 ? "" : "s"}
        </p>
        {favError && (
          <p className="form-error" role="alert">
            {favError}
          </p>
        )}
      </div>

      {filtering ? (
        shown.length === 0 ? (
          <div className="card">
            <p>
              {favoritesOnly && !query
                ? "No favorites yet — star anything in your library and it pins here."
                : "Nothing in your library matches that search. Try a certification name, a topic, or clear the filters."}
            </p>
          </div>
        ) : (
          <div className="cards">{shown.map(renderCard)}</div>
        )
      ) : cert !== "all" ? (
        renderRoom(CERTS[cert].name, shown, () => setCert("all"))
      ) : view === "fav" ? (
        renderRoom("★ Your favorites", favItems, () => setView("menu"))
      ) : view !== "menu" ? (
        (() => {
          const group = CROSS_GROUPS.find((g) => g.key === view);
          if (!group) return null;
          return renderRoom(group.headline, items.filter(group.match), () => setView("menu"));
        })()
      ) : (
        <div className="libmenu">
          {favorites.size > 0 && (
            <button type="button" className="libdoor" onClick={() => setView("fav")}>
              <span className="libdoor-main">
                <b>★ Your favorites</b>
                <span>The shelf you pinned for yourself.</span>
              </span>
              <span className="libdoor-chip">{favItems.length} pinned</span>
              <span className="libdoor-chev" aria-hidden="true">
                ›
              </span>
            </button>
          )}
          <p className="libkicker">Your certifications</p>
          {CERT_ORDER.map((slug) => {
            const group = items.filter((i) => i.cert === slug);
            return (
              <button
                type="button"
                className="libdoor"
                key={slug}
                onClick={() => setCert(slug)}
              >
                <span className="libdoor-main">
                  <b>
                    <span className="cert-dot" style={{ background: CERTS[slug].accent }} />{" "}
                    {CERTS[slug].name}
                  </b>
                  <span>{certPromise(group)}</span>
                </span>
                <span className="libdoor-chip">
                  {yoursOf(group)} of {group.length} yours
                </span>
                <span className="libdoor-chev" aria-hidden="true">
                  ›
                </span>
              </button>
            );
          })}
          <p className="libkicker">Across the Desk</p>
          {CROSS_GROUPS.map((g) => {
            const group = items.filter(g.match);
            return (
              <button
                type="button"
                className="libdoor"
                key={g.key}
                onClick={() => setView(g.key)}
              >
                <span className="libdoor-main">
                  <b>{g.headline}</b>
                  <span>{g.promise}</span>
                </span>
                <span className="libdoor-chip">
                  {yoursOf(group)} of {group.length} yours
                </span>
                <span className="libdoor-chev" aria-hidden="true">
                  ›
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
