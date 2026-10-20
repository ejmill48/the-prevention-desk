"use client";

import { useState } from "react";
import {
  MARK_DEFS,
  QOTD_STREAK_KEY,
  QOTD_STREAK_LEGACY_KEY,
  marksFromAttempts,
} from "@/lib/retention";
import { loadSnapshot, snapshotCerts, MISS_STORE_KEY, type MissStore } from "@/lib/missdeck";
import type { AttemptRecord } from "@/lib/types";

/**
 * TDOC-9 (reshaped) — the member's data export card.
 *
 * The file is assembled HERE, in the member's own browser, from two
 * honest halves: the server payload (/api/member/export — profile,
 * entitlements, graded-run history as scores/domains/dates, measured
 * practice time, favorites, member dates) and the stores that live
 * on this device by design (QOTD streak, Miss Deck due state, run
 * autopsy snapshots, device-saved sample reports), plus the member's
 * Desk Marks computed from their attempts.
 *
 * THE BOUNDARY (license law): device stores like the Miss Deck hold
 * question text locally so the member can re-study — the export
 * carries only their DUE STATE and autopsy SUMMARIES (domains,
 * classes, counts, dates). No question stems, no answer keys, no
 * rationales ever enter the file: bank content is not member data,
 * and an export carrying it would be a bank-extraction channel.
 */
export default function DataExport({ attempts }: { attempts: AttemptRecord[] | null }) {
  const [busy, setBusy] = useState<"json" | "csv" | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function readLocal(key: string): unknown {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as unknown) : null;
    } catch {
      return null;
    }
  }

  function deviceHalf() {
    // Miss Deck → due state only (no stems, options, keys, or whys).
    let missDeck: unknown = null;
    const rawStore = readLocal(MISS_STORE_KEY) as MissStore | null;
    if (rawStore && typeof rawStore === "object") {
      missDeck = Object.values(rawStore).map((e) => ({
        cert: e.cert,
        domain: e.domain,
        errorClass: e.cls,
        stage: e.stage,
        due: e.due,
        timesMissed: e.misses,
        lastMissedDay: e.lastDay,
      }));
    }
    // Autopsy snapshots → summaries only (no per-miss text or answers).
    const autopsies = snapshotCerts()
      .map((cert) => {
        const snap = loadSnapshot(cert);
        if (!snap) return null;
        const byDomain: Record<string, number> = {};
        const byClass: Record<string, number> = {};
        for (const m of snap.misses) {
          byDomain[m.domain] = (byDomain[m.domain] ?? 0) + 1;
          byClass[m.cls] = (byClass[m.cls] ?? 0) + 1;
        }
        return {
          cert: snap.certName,
          run: snap.runLabel,
          date: snap.dateStr,
          score: snap.score,
          total: snap.total,
          weakestDomain: snap.weakestDomain,
          missCount: snap.misses.length,
          missesByDomain: byDomain,
          missesByErrorClass: byClass,
          topFixes: snap.fixes.map((f) => f.line),
        };
      })
      .filter(Boolean);
    // Device-saved sample reports (the pd_diag_<cert> diagnostics).
    const sampleReports: unknown[] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("pd_diag_")) {
          const v = readLocal(k);
          if (v && typeof v === "object") {
            sampleReports.push({ cert: k.slice("pd_diag_".length), ...(v as object) });
          }
        }
      }
    } catch {
      // storage unavailable — the server half still exports
    }
    return {
      note: "Stores kept on this device by design, read from this browser at export time.",
      qotdStreak: readLocal(QOTD_STREAK_KEY) ?? readLocal(QOTD_STREAK_LEGACY_KEY),
      missDeckDueState: missDeck,
      runAutopsies: autopsies,
      sampleReports,
    };
  }

  async function fetchServerHalf(): Promise<Record<string, unknown>> {
    const res = await fetch("/api/member/export");
    if (!res.ok) throw new Error("export failed");
    return (await res.json()) as Record<string, unknown>;
  }

  function download(filename: string, text: string, type: string) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onJson() {
    setBusy("json");
    setMsg(null);
    try {
      const server = await fetchServerHalf();
      const markNames = new Map(MARK_DEFS.map((m) => [m.id, m.name]));
      const file = {
        export: "The Prevention Desk — my data",
        ...server,
        deskMarks: (attempts ? marksFromAttempts(attempts) : []).map((m) => ({
          mark: markNames.get(m.id) ?? m.id,
          earnedOn: m.earnedOn,
        })),
        deviceLocal: deviceHalf(),
        neverIncluded:
          "Question text, answer keys, and explanations are the Desk's bank content — not your data — and are never part of this export.",
      };
      download(
        `prevention-desk-my-data-${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify(file, null, 2),
        "application/json",
      );
      setMsg({ ok: true, text: "Your data file is downloading — it's yours, keep it anywhere." });
    } catch {
      setMsg({ ok: false, text: "The export didn't build — try again." });
    } finally {
      setBusy(null);
    }
  }

  async function onCsv() {
    setBusy("csv");
    setMsg(null);
    try {
      const server = await fetchServerHalf();
      const runs = (server.attempts as Record<string, unknown>[]) ?? [];
      const esc = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
      const lines = [
        ["date", "cert", "mode", "total", "correct", "pct", "scaled_score", "duration_seconds", "domains"]
          .map(esc)
          .join(","),
        ...runs.map((r) =>
          [
            r.date,
            r.cert,
            r.mode,
            r.total,
            r.correct,
            r.pct,
            r.scaledScore ?? "",
            r.durationSeconds ?? "",
            ((r.domainScores as { domain: string; pct: number }[]) ?? [])
              .map((d) => `${d.domain}: ${d.pct}%`)
              .join("; "),
          ]
            .map(esc)
            .join(","),
        ),
      ];
      download(
        `prevention-desk-my-runs-${new Date().toISOString().slice(0, 10)}.csv`,
        lines.join("\n"),
        "text/csv",
      );
      setMsg({ ok: true, text: "Your runs spreadsheet is downloading." });
    } catch {
      setMsg({ ok: false, text: "The export didn't build — try again." });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="card">
      <span className="status">My data</span>
      <h3>⬇ Export my data</h3>
      <p>
        Everything the Desk holds about your study — profile, what you own, graded-run history
        with scores and domain breakdowns, practice time, favorites, your calendar dates, Desk
        Marks, and the records kept on this device (streak, Second Look due state, autopsy
        summaries) — in one file that&apos;s yours to keep.
      </p>
      <p className="cite" style={{ marginTop: 8 }}>
        Question text, answer keys, and explanations stay out — those are the Desk&apos;s bank,
        not your data, and no export carries them.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
        <button type="button" className="gbtn" onClick={() => void onJson()} disabled={busy !== null}>
          {busy === "json" ? "Building…" : "Download my data (JSON)"}
        </button>
        <button type="button" className="gbtn alt" onClick={() => void onCsv()} disabled={busy !== null}>
          {busy === "csv" ? "Building…" : "My runs (CSV)"}
        </button>
      </div>
      {msg && (
        <p className={msg.ok ? "form-ok" : "form-error"} style={{ marginTop: 10 }}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
