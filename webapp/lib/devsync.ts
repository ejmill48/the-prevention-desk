import type { Entitlement } from "./types";

/**
 * DEV ONLY — the merge behind the server→browser entitlement sync
 * (app/api/dev/entitlements + the refresh path in lib/auth.tsx).
 *
 * The browser's local store and the server file store are two dev
 * stores for the same person (the browser row and the /api/dev/register
 * mirror row carry different ids — the deletion code documents the
 * split). Server-side grants land on the mirror id; the session runs
 * under the browser id. Merging adopts server rows the browser doesn't
 * hold yet, re-keyed to the browser's user id (same person — the grant
 * record in the server store keeps the mirror-side trail), and leaves
 * every local row untouched and in place. Rows are matched by
 * entitlement id, which the server store mints at grant time, so a
 * re-sync is a no-op: this function is the sync's idempotence.
 */
export function mergeEntitlements(
  local: Entitlement[],
  remote: Entitlement[],
  localUserId: string,
): Entitlement[] {
  const seen = new Set(local.map((e) => e.id));
  const adopted: Entitlement[] = [];
  for (const row of remote) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    adopted.push(row.userId === localUserId ? row : { ...row, userId: localUserId });
  }
  return adopted.length ? [...local, ...adopted] : local;
}
