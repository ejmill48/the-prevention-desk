/**
 * Wellbeing device-store primitives — CX3c source-audit cure
 * (Dec 29, 2026; Slappy2 09:00 source-grade assurance return on
 * Inc437/Inc439/Inc449).
 *
 * The Mental Health Briefing tools (Shift Recovery, Stress
 * Reflection, Support Plan) each hand-rolled the same storage
 * logic, and the audit found the same three defects in all of
 * them:
 *
 *  1. Loads tested `!raw` rather than null, so existing
 *     empty-string bytes were described as "no saved plan"; and
 *     any JSON value that parsed — primitives and arrays such as
 *     `[]` or `0` — was accepted and blank-rendered as "saved".
 *     A stored JSON `null` fell through field access with a
 *     TypeError and was classified as a blocked read instead of
 *     a corrupt save.
 *  2. Save/clear claims rested on a non-throwing setItem /
 *     removeItem alone — no readback — so a silent drop (the
 *     storage accepts the call and keeps nothing) still wore
 *     "saved" / "erased" on the face.
 *
 * These primitives are the single shape the three tools now
 * share:
 *  - readStoredObject distinguishes, exactly: missing key
 *    ("none") · unreadable storage ("blocked") · bytes that are
 *    not a plain JSON object — invalid JSON, JSON null,
 *    primitives, arrays, empty-string bytes ("corrupt") · a
 *    plain object ("object"). Loads never write, so stored
 *    bytes are preserved whatever the classification.
 *  - writeVerified / clearVerified claim success only on an
 *    exact readback: the stored bytes equal the payload after
 *    a write, and the key reads back absent after a clear. A
 *    silent drop, a torn write, or a readback failure all
 *    return false and the caller withdraws the claim in the
 *    same act — the Notebook silent-drop rule, applied to the
 *    wellbeing family.
 *
 * Schema-compatible: the stored payload shapes are unchanged;
 * only the classification and the claim discipline moved.
 */

export type StoredLoad =
  | { kind: "none" }
  | { kind: "blocked" }
  | { kind: "corrupt" }
  | { kind: "object"; value: Record<string, unknown> };

export function readStoredObject(storage: Storage, key: string): StoredLoad {
  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch {
    return { kind: "blocked" };
  }
  if (raw === null) return { kind: "none" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { kind: "corrupt" };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { kind: "corrupt" };
  }
  return { kind: "object", value: parsed as Record<string, unknown> };
}

/** Write and prove it: true only when the readback is the exact
 *  payload string. */
export function writeVerified(
  storage: Storage,
  key: string,
  payload: string,
): boolean {
  try {
    storage.setItem(key, payload);
  } catch {
    return false;
  }
  try {
    return storage.getItem(key) === payload;
  } catch {
    return false;
  }
}

/** Clear and prove it: true only when the key reads back absent. */
export function clearVerified(storage: Storage, key: string): boolean {
  try {
    storage.removeItem(key);
  } catch {
    return false;
  }
  try {
    return storage.getItem(key) === null;
  } catch {
    return false;
  }
}
