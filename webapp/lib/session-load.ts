/**
 * The session-load envelope (Error Hunt F-W1 cure, Oct 22, 2026).
 *
 * The Supabase branch of lib/auth.tsx's refresh() used to be a bare
 * `await (await loadSupabaseBackend()).getSession()` with NO
 * try/catch. If it rejected — the classic trigger is the dynamic
 * import's chunk failing on a stale tab right after a deploy; a
 * throwing SDK getSession() is the other — the rejection escaped the
 * mount effect, `setReady(true)` never ran, and EVERY ready-gated
 * surface froze forever: a signed-in payer staring at a blank app,
 * no error, no retry, only a console unhandled rejection.
 *
 * This envelope is the seam the provider now loads through. It NEVER
 * throws: a rejection comes back as `{ ok: false, errorName }` (the
 * error's class name only — a name cannot carry member content, a
 * message could carry a URL), and the provider degrades to the
 * defined posture for that outcome: signed-out state, `ready` still
 * set, and the session-error notice with its retry (lib/auth.tsx).
 * A later successful load returns `{ ok: true, value }` and the
 * provider clears the error state — recovery is the same call.
 *
 * Dependency-free and generic on purpose: the provider passes its
 * real loader (dynamic import + getSession) as the thunk, and the
 * fault-injection exercise (scripts/hardening-session-load.mjs)
 * drives THIS function with rejecting/resolving thunks — the exact
 * code path the provider runs, no test double of the logic itself.
 */
export type SessionLoadOutcome<T> =
  | { ok: true; value: T }
  | { ok: false; errorName: string };

export async function attemptSessionLoad<T>(
  load: () => Promise<T>,
): Promise<SessionLoadOutcome<T>> {
  try {
    return { ok: true, value: await load() };
  } catch (e) {
    return {
      ok: false,
      errorName: e instanceof Error ? e.name || "Error" : "NonErrorThrow",
    };
  }
}
