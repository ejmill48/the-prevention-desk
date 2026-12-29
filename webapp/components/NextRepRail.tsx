"use client";

/**
 * The Next-Rep Rail (book R-7/R-7a) — Blocks 3+4. Mounted on the
 * member's home (My Career, surface "dashboard") and the Library
 * (surface "library", LADDER forms only — the engine enforces).
 * The component fetches its ONE decision from
 * /api/member/rail/evaluate, merging the browser-held MissDeck due
 * count (the deck lives in localStorage; its count is the deck's
 * own). Silent renders nothing. "Not now" writes nothing and is
 * equal-weight with the product door (R-4); "Not for me" writes the
 * permanent dismissal (R-6). A taste pointer carries NO price and NO
 * buy control (T-5).
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { RailDecision } from "@/lib/next-rep-engine";
import { MISS_STORE_KEY, dueCount, type MissStore } from "@/lib/missdeck";
import { PRODUCTS } from "@/lib/products";
import { storeHrefForProduct } from "@/lib/product-groups";

async function postEvent(body: Record<string, unknown>) {
  try {
    await fetch("/api/member/rail", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    });
  } catch {
    /* the rail never breaks the page over its own bookkeeping */
  }
}

function deckDueCount(): number | null {
  try {
    const raw = localStorage.getItem(MISS_STORE_KEY);
    if (!raw) return 0;
    const store = JSON.parse(raw) as MissStore;
    const today = new Date().toLocaleDateString("en-CA");
    return dueCount(store, today);
  } catch {
    return null;
  }
}

export default function NextRepRail({ surface }: { surface: "dashboard" | "library" }) {
  const [decision, setDecision] = useState<RailDecision | null>(null);
  const [gone, setGone] = useState(false);
  const impressed = useRef(false);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const res = await fetch("/api/member/rail/evaluate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ surface, missDueCount: deckDueCount() }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { decision: RailDecision };
        if (live && data.decision) setDecision(data.decision);
      } catch {
        /* silent */
      }
    })();
    return () => {
      live = false;
    };
  }, [surface]);

  useEffect(() => {
    if (!decision || impressed.current) return;
    if (decision.kind === "silent") return;
    impressed.current = true;
    void postEvent({
      type: "impression",
      patternId: decision.kind === "pattern" ? decision.pattern.id : decision.kind === "rep" ? decision.patternId : decision.kind,
      variant: decision.kind === "pattern" ? decision.pattern.variant : "BASE",
      kind: decision.kind === "free" || decision.kind === "rep" ? "free" : "paid",
    });
  }, [decision]);

  if (!decision || decision.kind === "silent" || gone) return null;

  if (decision.kind === "taste") {
    return (
      <section className="card" aria-label="A first taste">
        <p>{decision.label}</p>
        <p className="actions">
          {decision.href ? (
            <Link
              className="btn ghost"
              href={decision.href}
              onClick={() => void postEvent({ type: "click_taste" })}
            >
              Try the sample →
            </Link>
          ) : null}
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              void postEvent({ type: "dismiss_taste" });
              setGone(true);
            }}
          >
            Not now
          </button>
        </p>
      </section>
    );
  }

  if (decision.kind === "rep") {
    return (
      <section className="card" aria-label="Your next rep">
        <p>{decision.text}</p>
        <p className="actions">
          <Link
            className="btn ghost"
            href={decision.href}
            onClick={() => void postEvent({ type: "click_product", patternId: decision.patternId })}
          >
            Open the 2021 IBC Module →
          </Link>
          <button type="button" className="btn ghost" onClick={() => setGone(true)}>
            Not now
          </button>
        </p>
      </section>
    );
  }

  if (decision.kind === "free") {
    return (
      <section className="card" aria-label="Your next free rep">
        <p>
          <strong>Your next rep is free:</strong> {decision.label}
          {decision.dueCount ? ` — ${decision.dueCount} due today` : ""}.
        </p>
        <p className="actions">
          <Link
            className="btn ghost"
            href="/flashcards"
            onClick={() => void postEvent({ type: "click_free_alt" })}
          >
            Open the MissDeck →
          </Link>
        </p>
      </section>
    );
  }

  const { pattern, text } = decision;
  // The "See it →" door targets the product's canonical card
  // (Link Sweep F-4). Since the Nov 2, 2026 reorganization the
  // canonical card stands on the product's group page
  // (/store/<group>#<slug>, lib/product-groups.ts); a target with
  // no group falls back to the groups page itself.
  const targetProduct = PRODUCTS.find((p) => p.slug === pattern.targetSku);
  const targetHref =
    (targetProduct && storeHrefForProduct(targetProduct)) ?? "/store";
  return (
    <section className="card" aria-label="Recommended next step">
      <p>{text}</p>
      <p className="actions">
        <Link
          className="btn"
          href={targetHref}
          onClick={() => void postEvent({ type: "click_product", patternId: pattern.id })}
        >
          See it →
        </Link>
        <button type="button" className="btn ghost" onClick={() => setGone(true)}>
          Not now
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            void postEvent({ type: "dismiss_explicit", patternId: pattern.id, targetSku: pattern.targetSku });
            setGone(true);
          }}
        >
          Not for me
        </button>
      </p>
    </section>
  );
}
