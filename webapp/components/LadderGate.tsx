"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";
import { purchaseGate } from "@/lib/library";
import type { Product } from "@/lib/types";

/**
 * Owner-ladder visibility gate (Pricing Simplification Move 2,
 * Oct 28, 2026 — Money's program, Eric's adoption): a ladder rung's
 * card renders ONLY for an account the ladder belongs to — the
 * prerequisite guide's owner (purchaseGate "open") or the rung's
 * own holder (gate "owned"). Everyone else — signed-out visitors
 * included — never meets the rung, its price, or a lock-note
 * teasing it: the "ladder-locked" verdict hides the card whole.
 * The verdict is lib/library's purchaseGate, the same one
 * components/BuyButton.tsx draws, so a card and its buy control
 * can never disagree. While auth resolves, nothing renders — a
 * rung never flashes to a non-owner (BuyButton's own wait state
 * is the house precedent).
 */
export default function LadderGate({
  product,
  children,
}: {
  product: Product;
  children: ReactNode;
}) {
  const { entitlements, ready } = useAuth();
  const hydrated = useHydrated();
  if (!hydrated || !ready) return null;
  if (purchaseGate(entitlements, product).state === "ladder-locked") return null;
  return <>{children}</>;
}
