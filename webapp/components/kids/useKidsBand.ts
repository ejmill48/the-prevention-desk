"use client";

import { useEffect, useState } from "react";
import {
  KIDS_BAND_EVENT,
  readStoredBandState,
  type KidsRoomBandId,
} from "@/lib/kids-bands";

/**
 * Reads this device's grown-up-selected Academy band (Stage 1).
 * The band lives only in this browser's local storage
 * (lib/kids-bands.ts) — the hook makes no network call and reads
 * nothing about any child; it re-reads when the selector changes
 * the selection on the same device.
 *
 * `loaded` distinguishes "not read yet" from every known outcome,
 * and `storageError` distinguishes an unreadable/corrupt stored
 * value from a known no-band choice. Child fences use both to
 * fail closed until an older band is actually established.
 */
export function useKidsBand(): {
  band: KidsRoomBandId | null;
  loaded: boolean;
  storageError: boolean;
} {
  const [band, setBand] = useState<KidsRoomBandId | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const read = () => {
      const next = readStoredBandState();
      setBand(next.band);
      setStorageError(next.storageError);
      setLoaded(true);
    };
    read();
    window.addEventListener(KIDS_BAND_EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(KIDS_BAND_EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);

  return { band, loaded, storageError };
}
