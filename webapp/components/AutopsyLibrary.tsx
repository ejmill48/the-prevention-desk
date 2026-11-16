"use client";

import { useEffect, useState } from "react";
import RunAutopsy from "@/components/RunAutopsy";
import {
  loadSnapshot,
  snapshotCerts,
  type AutopsySnapshot,
} from "@/lib/missdeck";

/**
 * THE AUTOPSY LIBRARY — the client island of /profile/autopsy
 * (Eric's ruling, Nov 7, 2026, 12:24 PST: Autopsy gets its own
 * page behind the badge door). The member's saved Run Autopsy
 * snapshots live on their device (pd_autopsy_<cert>, the
 * missdeck store — one snapshot per cert, the latest graded
 * run's); this island reads them through the record's own seam
 * (snapshotCerts + loadSnapshot, the MissDeck read path) and
 * lists them in the MissDeck shelf's own row form, each row
 * opening its autopsy in place — the RunAutopsy artifact
 * itself, full, exactly as it renders on the run end screens
 * and in the deck. The Oct 20 boundary stands untouched: the
 * autopsy is an in-portal artifact only, rendered in full on
 * screen, with no print/save affordance anywhere on this face.
 */
export default function AutopsyLibrary() {
  const [snaps, setSnaps] = useState<string[] | null>(null);
  const [openSnap, setOpenSnap] = useState<{ cert: string; snap: AutopsySnapshot } | null>(null);

  useEffect(() => {
    setSnaps(snapshotCerts());
  }, []);

  if (snaps === null) {
    return (
      <div className="card" style={{ marginTop: 18 }}>
        <p style={{ color: "var(--slate)" }}>Opening your autopsies…</p>
      </div>
    );
  }

  return (
    <div className="card" style={{ marginTop: 18 }}>
      <span className="status">Run Autopsy · weak-spot reports</span>
      <h3>🩺 My run autopsies</h3>
      {snaps.length === 0 ? (
        <p style={{ color: "var(--slate)" }}>
          No autopsies yet — finish any graded run and its Run Autopsy saves here, to read in
          your account.
        </p>
      ) : (
        snaps.map((sl) => {
          const s = loadSnapshot(sl);
          if (!s) return null;
          return (
            <p key={sl}>
              🩺 <b>{s.certName}</b> — {s.runLabel} · {s.score} / {s.total} · {s.misses.length}{" "}
              {s.misses.length === 1 ? "miss" : "misses"} · {s.dateStr} ·{" "}
              <a
                href="#autopsy-open"
                onClick={(ev) => {
                  ev.preventDefault();
                  setOpenSnap({ cert: sl, snap: s });
                }}
              >
                Open the autopsy →
              </a>
            </p>
          );
        })
      )}
      {openSnap && (
        <div id="autopsy-open">
          <RunAutopsy snap={openSnap.snap} full cert={openSnap.cert} tutorHref="/profile#ask-the-desk" />
        </div>
      )}
    </div>
  );
}
