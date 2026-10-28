"use client";

import { useEffect, useState } from "react";
import {
  KIDS_BAND_EVENT,
  readStoredBand,
  type KidsRoomBandId,
} from "@/lib/kids-bands";

/**
 * Reads this device's grown-up-selected Academy band (Stage 1).
 * The band lives only in this browser's local storage
 * (lib/kids-bands.ts) — the hook makes no network call and reads
 * nothing about any child; it re-reads when the selector changes
 * the selection on the same device.
 */
export function useKidsBand(): {
  band: KidsRoomBandId | null;
  loaded: boolean;
} {
  const [band, setBand] = useState<KidsRoomBandId | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const read = () => {
      setBand(readStoredBand());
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

  return { band, loaded };
}
