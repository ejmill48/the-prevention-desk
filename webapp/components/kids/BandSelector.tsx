"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BAND_C_HONEST_LABEL,
  KIDS_BANDS,
  writeStoredBand,
  type KidsBandId,
  type KidsRoomBandId,
} from "@/lib/kids-bands";
import { useKidsBand } from "@/components/kids/useKidsBand";

/**
 * The grown-up band selector — Junior Fire Academy Stage 1
 * (design §2.1 + §7). This is the selection affordance Stage 2's
 * consent flow will hang from: a grown-up chooses the age band
 * that shapes this device's shelf. It renders ONLY inside
 * grown-up areas (the room's For Grown-ups section and the Parent
 * & Teacher Library) — never on a child surface.
 *
 * What it is not: it is not a consent flow (Stage 2), not a
 * profile (Stage 3), and not a gate. Learning is never gated —
 * the whole room stays open with no band chosen, and choosing one
 * locks nothing. The choice is stored only on this device, as a
 * single band letter; no birth date is asked, ever, and nothing
 * is sent anywhere.
 *
 * Choosing 13–15 does not set a room band: Band D is not in the
 * room (Ruling B-1). It shows the Fire/EMS Cadets bridge
 * information and the door out to the adult side instead.
 */
export default function BandSelector() {
  const { band, loaded, storageError } = useKidsBand();
  const [showBridge, setShowBridge] = useState(false);
  const [writeError, setWriteError] = useState<string | null>(null);

  const choose = (id: KidsBandId) => {
    if (id === "D") {
      setShowBridge(true);
      return;
    }
    setShowBridge(false);
    /* Success only on verified persistence: a failed write is named
       in the alert region below and never shown as chosen. */
    setWriteError(
      writeStoredBand(id as KidsRoomBandId)
        ? null
        : "That choice couldn't be kept on this device, so it has not been chosen. Please try again.",
    );
  };

  const clear = () => {
    setWriteError(
      writeStoredBand(null)
        ? null
        : "That choice couldn't be kept on this device, so the band has not been cleared. Please try again.",
    );
  };

  return (
    <div className="kids-band-selector">
      <h3>🎓 Junior Fire Academy age bands — a grown-up choice</h3>
      <p>
        The Academy has an age band for every young learner. Choosing
        one shapes which doors this device&apos;s room shows first, and
        applies the Academy&apos;s two ages-6-and-up rules (the Call 911
        practice script and Junior Fire Inspector). It never locks the
        room: everything stays open, and you can change or clear the
        band at any time. The choice is kept only on this device — we
        never ask for a birth date, and nothing about your child is
        collected or sent anywhere.
      </p>

      <div className="kids-band-options" role="group" aria-label="Choose an age band for this device">
        {KIDS_BANDS.map((b) => {
          const active = b.inRoom && loaded && band === b.id;
          return (
            <button
              key={b.id}
              type="button"
              className={`kids-band-option${active ? " is-active" : ""}`}
              aria-pressed={b.inRoom ? active : undefined}
              onClick={() => choose(b.id)}
            >
              <span className="kids-band-option-ages">{b.ages}</span>
              <span className="kids-band-option-name">
                Band {b.id} · {b.name}
              </span>
              <span className="kids-band-option-blurb">{b.blurb}</span>
              {active && <span className="kids-band-option-state">✔ Chosen on this device</span>}
            </button>
          );
        })}
      </div>

      {/* Pre-existing alert region: present empty before any tap,
          filled only when a choice could not be verified as kept,
          or when the stored choice could not be read at all. */}
      <p className="kids-band-note-inline" role="alert">
        {writeError ??
          (loaded && storageError
            ? "This device's band choice couldn't be read, so the youngest-band face shows until a grown-up re-chooses a band here."
            : "")}
      </p>

      {loaded && band && !showBridge && (
        <p className="kids-band-current" role="status">
          This device is showing the{" "}
          <b>
            Band {band} · {KIDS_BANDS.find((b) => b.id === band)?.name} (
            {KIDS_BANDS.find((b) => b.id === band)?.ages})
          </b>{" "}
          shelf first.{" "}
          <button type="button" className="kids-band-clear" onClick={clear}>
            Clear the band — show the whole room
          </button>
        </p>
      )}

      {loaded && band === "C" && !showBridge && (
        <p className="kids-band-note-inline" role="note">
          {BAND_C_HONEST_LABEL}
        </p>
      )}

      {showBridge && (
        <div className="kids-band-bridge" role="note">
          <h4>Band D · Fire/EMS Cadets (ages 13–15) — the adult side</h4>
          <p>
            Teenagers are not in Kids Corner, and the Academy keeps no
            junior profile for them. A 13-to-15-year-old learns on the
            Desk&apos;s adult side, with their own teen account — it
            opens at signup, and the parent or guardian they name is
            emailed that it is open, with standing rights to review the
            record or close it. Nothing from any junior profile carries
            over, because junior profiles live only on a family&apos;s
            device and hold nothing a server could hand across.
          </p>
          <p>
            <Link className="kids-btn kids-btn-plain" href="/start-here">
              Go to Start Here — the adult side →
            </Link>{" "}
            <button type="button" className="kids-band-clear" onClick={() => setShowBridge(false)}>
              Back to the bands
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
