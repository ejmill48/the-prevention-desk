"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ExportRequestRecord } from "@/lib/types";

/**
 * The member's data card — RE-SCOPED (Phase 2 Lane C; Eric's Oct 20,
 * 2026 boundary; Account Deletion Spec §4, B-X1).
 *
 * What this card used to do — assemble a downloadable JSON/CSV of the
 * member's data in the browser, including the raw resume doc, saved
 * reviews, practice submissions/verdicts, and the paid Background
 * Packet document — is exactly what the settled boundary withdrew:
 * own-data exit export is a BY-REQUEST right, and the only in-product
 * export the boundary sanctions is the assembled resume DOCUMENT.
 *
 * So the card now does the two lawful things:
 *   (a) it doors to the sanctioned resume export (the document view
 *       at /profile/resume/export — the assembled resume, nothing
 *       else), and
 *   (b) it INITIATES an own-data export request
 *       (POST /api/member/export-request), which records the request
 *       for fulfillment by hand through the HereToHelp path and shows
 *       the member its confirmation state. No file is assembled or
 *       downloaded here.
 *
 * The bank-content fence is unchanged and binds fulfillment too:
 * question text, answer keys, and explanations are the Desk's bank —
 * not member data — by request or otherwise.
 */
export default function DataExport() {
  const [request, setRequest] = useState<ExportRequestRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // CX3b B1: a failed load never wears the not-requested face.
  const [loadError, setLoadError] = useState(false);
  const [loadRound, setLoadRound] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/member/export-request");
        if (res.ok) {
          const data = (await res.json()) as { request: ExportRequestRecord | null };
          if (!cancelled) { setRequest(data.request); setLoadError(false); }
        } else if (!cancelled) setLoadError(true);
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadRound]);

  async function onRequest() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/member/export-request", { method: "POST" });
      const data = (await res.json()) as { request?: ExportRequestRecord; error?: string };
      if (res.ok && data.request) {
        setRequest(data.request);
        setMsg({
          ok: true,
          text: "Request filed. Your export is prepared by hand and sent to your account email — nothing downloads from this page.",
        });
      } else {
        setMsg({
          ok: false,
          text: data.error ?? "That request didn't file — try again, or email HereToHelp@thepreventiondesk.com.",
        });
      }
    } catch {
      setMsg({
        ok: false,
        text: "That request didn't file — try again, or email HereToHelp@thepreventiondesk.com.",
      });
    } finally {
      setBusy(false);
    }
  }

  const requestedOn = request
    ? new Date(request.requestedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="card">
      <span className="status">My data</span>
      <h3>📤 My data — export by request</h3>
      <p>
        Your study record is yours. One thing leaves the Desk right from this page:{" "}
        <b>the resume you built</b> — the assembled document, yours to print or save as a PDF.
        Everything else the Desk holds about you (your profile, what you own, graded-run
        history, practice time, favorites, dates, saved reviews and submissions, your
        professional record — story, goal, Cert Wallet and application log — and your
        profile picture and vault files, which arrive as time-limited download links in
        the same export) is exported{" "}
        <b>by request</b>: file the request here and the export is prepared by hand and sent to
        your account email. Nothing else downloads from a product surface — that&apos;s what
        keeps your record, and the Desk&apos;s bank, from walking away in a file.
      </p>
      <p className="cite" style={{ marginTop: 8 }}>
        Question text, answer keys, and explanations stay out of every export — those are the
        Desk&apos;s bank, not your data, by request or otherwise.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
        <Link className="gbtn" href="/profile/resume/export">
          Export my resume →
        </Link>
        {request ? (
          <span className="gbtn alt" style={{ opacity: 0.75 }}>
            {request.status === "fulfilled"
              ? `Export sent — requested ${requestedOn}`
              : `Export requested ${requestedOn} — being prepared`}
          </span>
        ) : loadError ? (
          <button type="button" className="gbtn alt" onClick={() => { setLoadError(false); setLoaded(false); setLoadRound((r) => r + 1); }}>
            Try checking again
          </button>
        ) : (
          <><button type="button" className="gbtn alt" onClick={() => void onRequest()} disabled={busy || !loaded} aria-busy={busy}>
            {busy ? "Filing…" : "Request my data export"}
          </button><span role="status" className="sr-only">{busy ? "Filing…" : ""}</span></>
        )}
      </div>
      {request && request.status !== "fulfilled" && (
        <p className="cite" style={{ marginTop: 10 }}>
          Your request is on file. It&apos;s fulfilled by hand through HereToHelp — if it
          hasn&apos;t arrived within a few days, write to HereToHelp@thepreventiondesk.com and
          it&apos;ll be chased down.
        </p>
      )}
      <p role="status" style={!loaded ? { marginTop: 10 } : { margin: 0 }}>{!loaded ? "Checking whether you've already filed a request…" : ""}</p>
      <p role="alert" className="form-error" style={loadError ? { marginTop: 10 } : { margin: 0 }}>{loadError ? "We couldn't check whether you've already filed a request — a filed request, if you have one, is still on file. Try checking again before filing another." : ""}</p>
      <p className="form-ok" role="status" style={msg?.ok ? { marginTop: 10 } : { margin: 0 }}>{msg?.ok ? msg.text : ""}</p>
      <p className="form-error" role="alert" style={msg && !msg.ok ? { marginTop: 10 } : { margin: 0 }}>{msg && !msg.ok ? msg.text : ""}</p>
    </div>
  );
}
