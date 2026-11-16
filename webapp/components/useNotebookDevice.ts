"use client";

import { useState, useSyncExternalStore } from "react";
import {
  loadNotebookStore,
  notebookStorageAvailable,
  parseNotebookStoreData,
  readNotebookRaw,
  saveNotebookStore,
  type NotebookStoreData,
} from "@/lib/notebook";

/**
 * The Notebook's device mirror — the estate's T7 cure form (the
 * flashcards/baseline pattern): the stored record is an outside
 * system the render mirrors through useSyncExternalStore (empty
 * on the server and through hydration, applied at the
 * post-hydration re-render); own writes are held in a local
 * override recognized by content, so a sibling mount's write
 * supersedes a stale override on its next render.
 *
 * data answers NULL in exactly one state: the device's storage
 * refuses (disabled, blocked, or full) — the faces' honest
 * no-device-storage state, never an empty-notebook impostor.
 * An absent key is an EMPTY store, not null.
 *
 * commit() re-reads the store fresh at write time and applies
 * the caller's verb to THAT, so two mounts on one face (the
 * goal editor, the Stage 6 panel) can never clobber each other
 * with stale mirrors: every write lands on the freshest record.
 * It answers false when the write did not land — never a fake
 * success.
 */

function subscribeNever(): () => void {
  return () => {};
}

export interface NotebookDevice {
  data: NotebookStoreData | null;
  commit: (fn: (fresh: NotebookStoreData) => NotebookStoreData) => boolean;
}

export function useNotebookDevice(memberKey: string | null): NotebookDevice {
  const raw = useSyncExternalStore(
    subscribeNever,
    () => (memberKey ? readNotebookRaw(memberKey) : null),
    () => null,
  );
  const [available] = useState(() => notebookStorageAvailable());
  const [local, setLocal] = useState<{ raw: string | null; data: NotebookStoreData } | null>(
    null,
  );

  const data: NotebookStoreData | null =
    memberKey === null || !available
      ? null
      : local && local.raw === raw
        ? local.data
        : parseNotebookStoreData(raw);

  function commit(fn: (fresh: NotebookStoreData) => NotebookStoreData): boolean {
    if (!memberKey) return false;
    const fresh = loadNotebookStore(memberKey);
    if (fresh === null) return false;
    const next = fn(fresh);
    if (!saveNotebookStore(memberKey, next)) return false;
    setLocal({ raw: readNotebookRaw(memberKey), data: next });
    return true;
  }

  return { data, commit };
}
