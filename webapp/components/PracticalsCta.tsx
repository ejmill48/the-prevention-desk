"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * The Practicals sections' call to action, state-aware (Fix Loop C, H9):
 * signed-out visitors get the `join` content (the Desk List join);
 * signed-in members get the `member` content instead — they are already
 * on the list. Renders nothing until auth state is known, so it never
 * flashes the wrong state on first paint (FooterJoinLink pattern).
 */
export default function PracticalsCta({
  join,
  member,
}: {
  join: ReactNode;
  member: ReactNode;
}) {
  const { user, ready } = useAuth();
  const hydrated = useHydrated();
  if (!hydrated || !ready) return null;
  return <>{user ? member : join}</>;
}
