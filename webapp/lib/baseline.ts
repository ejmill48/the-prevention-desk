import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { sanitizeBaselineAnswers, sanitizeBaselines } from "./memberdata";
import type { BaselineUnitSlug } from "./types";

/**
 * The baseline record's client machinery (Baseline Pair, Nov 14,
 * 2026) — shared by the five Intro units, the way lib/notebook.ts
 * is their shared Notebook store.
 *
 * The record's home is the member's account (migration 0074,
 * /api/member/baselines — "the baseline follows the member"). The
 * device copy (localStorage pd_introN_v1, the standing key and
 * shape) is the mirror and the anonymous fallback:
 *
 * - Signed out: device-local only — reads and writes exactly as
 *   the units always behaved.
 * - Signed in: on mount the account record is fetched and merged
 *   with the device's per slot (the Exam-Edition Tab's carry-up
 *   discipline): a slot the device holds an answer for carries
 *   the device's answer up; a slot the device holds nothing for
 *   takes the account's. The merged record becomes the mirror,
 *   and is saved up whenever it differs from the account's — so
 *   answers typed on any device, signed in or out, are never
 *   lost, and a member who answered elsewhere sees them here.
 * - Writes land in state + the device mirror on every keystroke
 *   (the standing behavior), and save to the account debounced.
 *   A failed save is silent: the mirror stands, and the next
 *   signed-in mount's merge carries it up.
 *
 * The read keeps the estate's T7 cure form: the device record is
 * an outside system the render mirrors through
 * useSyncExternalStore (empty on the server and through
 * hydration), applied at the post-hydration re-render; own writes
 * ride a local override and are recognized by content.
 */

function subscribeNever(): () => void {
  return () => {};
}

/** The standing parse, count-generalized: the stored shape is
 *  { baseline: string[] }; anything else reads as no baseline. */
export function parseBaselineRecord(raw: string | null, count: number): string[] {
  try {
    const parsed = JSON.parse(raw ?? "") as { baseline?: string[] };
    if (Array.isArray(parsed.baseline)) {
      return Array.from({ length: count }, (_, i) => parsed.baseline?.[i] ?? "");
    }
  } catch {
    /* no baseline stands */
  }
  return Array.from({ length: count }, () => "");
}

function isAnswered(v: string): boolean {
  return v.trim() !== "";
}

function answersEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

/** The carry-up merge, per slot: the device's answer carries up
 *  where it stands; the account's answer fills the slots the
 *  device holds nothing for. */
export function mergeBaselineAnswers(server: string[], local: string[]): string[] {
  return local.map((v, i) => (isAnswered(v) ? v : (server[i] ?? "")));
}

function writeDevice(lsKey: string, next: string[]): void {
  try {
    window.localStorage.setItem(lsKey, JSON.stringify({ baseline: next }));
  } catch {
    /* device-local only */
  }
}

function saveUp(unit: BaselineUnitSlug, next: string[]): void {
  void fetch("/api/member/baselines", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ unit, answers: next }),
  }).catch(() => {
    // save failed — the device mirror stands and the next
    // signed-in mount's merge carries it up
  });
}

export function useBaseline({
  unit,
  lsKey,
  count,
  signedIn,
}: {
  unit: BaselineUnitSlug;
  lsKey: string;
  count: number;
  signedIn: boolean;
}): [string[], (i: number, v: string) => void] {
  const rawDevice = useSyncExternalStore(
    subscribeNever,
    () => window.localStorage.getItem(lsKey),
    () => null,
  );
  const [override, setOverride] = useState<string[] | null>(null);
  const baseline = override ?? parseBaselineRecord(rawDevice, count);

  /* The freshest record, for the mount merge to read whenever
   * the account fetch settles (the member may type first). */
  const latestRef = useRef(baseline);
  useEffect(() => {
    latestRef.current = baseline;
  });

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* First signed-in read: fetch the account record, merge the
   * device's answers into it, and settle both stores on the
   * merged record. Runs once per mount (and once more if the
   * face gains a session after mounting). */
  const mergedRef = useRef(false);
  useEffect(() => {
    if (!signedIn || mergedRef.current) return;
    mergedRef.current = true;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/member/baselines");
        if (!res.ok || cancelled) return; // signed out — the device record stands
        const data = (await res.json()) as { baselines?: unknown };
        const serverAll = sanitizeBaselines(data.baselines);
        const server = sanitizeBaselineAnswers(unit, serverAll[unit] ?? []) ?? [];
        if (cancelled) return;
        const local = latestRef.current;
        const merged = mergeBaselineAnswers(server, local);
        setOverride(merged);
        if (!answersEqual(merged, local)) writeDevice(lsKey, merged);
        const serverHas = serverAll[unit] !== undefined;
        const mergedHasAnswers = merged.some(isAnswered);
        if (!answersEqual(merged, server) && (serverHas || mergedHasAnswers)) {
          saveUp(unit, merged);
        }
      } catch {
        // offline / route unavailable — the device record stands
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [signedIn, unit, lsKey]);

  /* A pending debounced save dies with the face; the device
   * mirror already holds the tail, and the next signed-in
   * mount's merge carries it up. */
  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  function setBaselineAt(i: number, v: string) {
    const next = [...baseline];
    next[i] = v;
    setOverride(next);
    writeDevice(lsKey, next);
    if (signedIn) {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => saveUp(unit, next), 900);
    }
  }

  return [baseline, setBaselineAt];
}
