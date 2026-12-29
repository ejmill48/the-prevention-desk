"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { isCornerPath } from "@/lib/corner";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * The footer's "Join free" link, auth-aware like JoinFreeBand: it renders
 * only for signed-out visitors — nothing for signed-in members (who
 * already see "Log out" in the header) and nothing until auth state is
 * known, so it never flashes at a member on first paint. Corner
 * stand-down (Sweep #2 L6-01, the FC-08 standard): never rendered on
 * Mental Health Briefing routes, suppressed here in render code as well
 * as by its FooterChrome parent.
 */
export default function FooterJoinLink() {
  const { user, ready } = useAuth();
  const pathname = usePathname();
  const hydrated = useHydrated();
  if (!hydrated || !ready || user) return null;
  if (isCornerPath(pathname)) return null;
  return <Link href="/signup">Join free</Link>;
}
