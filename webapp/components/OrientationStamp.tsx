"use client";

/**
 * The Early Training completion stamp (package §5.1: completion is
 * the sprint's first recorded event; audit F-08). Reads the stamp
 * from /api/diagnostic/orientation and sets it on the candidate's
 * word — the module is reading, so the honest record is the
 * candidate's own attestation, labeled as such in copy.
 *
 * ROUTE-EXPLICIT (audit SF-2, Oct 26, 2026): the component takes
 * its page's route edition and passes it on every call — a stamp
 * shown or set here is always THIS route's enrolment's stamp.
 */
import { useEffect, useState } from "react";

export default function OrientationStamp({ edition }: { edition: 2021 | 2024 }) {
  const [stampedAt, setStampedAt] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch(`/api/diagnostic/orientation?edition=${edition}`)
      .then((r) => (r.ok ? r.json() : { orientationCompletedAt: null }))
      .then((j: { orientationCompletedAt?: string | null }) => {
        if (live) setStampedAt(j.orientationCompletedAt ?? null);
      })
      .catch(() => {
        if (live) setStampedAt(null);
      });
    return () => {
      live = false;
    };
  }, [edition]);

  async function stamp() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/diagnostic/orientation?edition=${edition}`, { method: "POST" });
      const j = (await res.json().catch(() => ({}))) as {
        orientationCompletedAt?: string | null;
        error?: string;
      };
      if (!res.ok) throw new Error(j.error ?? "Could not record it — try again.");
      setStampedAt(j.orientationCompletedAt ?? new Date().toISOString());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not record it — try again.");
    } finally {
      setBusy(false);
    }
  }

  if (stampedAt === undefined) return <p role="status">Checking your Early Training record…</p>;
  if (stampedAt) {
    return (
      <p>
        <strong>Recorded — Early Training complete</strong> (
        <time dateTime={stampedAt}>{new Date(stampedAt).toLocaleDateString()}</time>). That stamp is the sprint&apos;s first
        recorded event, and the drill stack reads it.
      </p>
    );
  }
  return (
    <div>
      <p>
        Worked through the whole module — the class, the practice, the layout, and
        test day? Stamp it. The stamp is the sprint&apos;s first
        recorded event — your own attestation that the map is built, and the drill stack
        reads it.
      </p>
      <button type="button" onClick={() => void stamp()} disabled={busy} aria-busy={busy}>
        {busy ? "Recording…" : "Mark Early Training complete"}
      </button><span role="status" className="sr-only">{busy ? "Recording…" : ""}</span>
      <p role="alert" style={error ? undefined : { margin: 0 }}>{error ?? ""}</p>
    </div>
  );
}
