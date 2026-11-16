"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { notebookCounts, notebookNoteForm } from "@/lib/notebook";
import { useNotebookDevice } from "./useNotebookDevice";

/**
 * THE ENTRIES HOME — DEVICE SECTIONS (Eric's ruling, Nov 7, 2026:
 * "BUILD IT — one Entries home in My Career").
 *
 * The device half of /profile/entries: the member's LAB WORK
 * records and their own NOTES, read from the device stores that
 * already hold them. This island READS and organizes — it holds
 * no store of its own, copies nothing out of the stores it reads,
 * and writes nothing. The Notebook's fences stand untouched:
 * notes render as counts and unit groups here; their text lives
 * on the Notebook's own face, and journal links render as a count
 * plus the door to the journal — a link is never its text.
 */

interface RookieStore {
  attempts?: number;
  recallBest?: number;
  drillBest?: number;
}
interface OccupancyStore {
  visits?: number;
  best?: { found: number; total: number };
  last?: { found: number; total: number };
}

function readJson<T>(key: string): T | null {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}

export default function EntriesDevice({ memberKey }: { memberKey: string }) {
  const { data } = useNotebookDevice(memberKey);
  const [lab, setLab] = useState<{ rookie: RookieStore | null; occupancy: OccupancyStore | null } | null>(null);

  useEffect(() => {
    setLab({
      rookie: readJson<RookieStore>("pd_lab_rookie_ladder_v1"),
      occupancy: readJson<OccupancyStore>("pd_lab_occupancy_v1"),
    });
  }, []);

  const counts = data ? notebookCounts(data) : null;
  const byUnit = new Map<string, { count: number; teachBacks: number; latest: string }>();
  if (data) {
    for (const n of data.notes) {
      const g = byUnit.get(n.unit) ?? { count: 0, teachBacks: 0, latest: n.updatedAt };
      g.count += 1;
      if (notebookNoteForm(n) === "teach-back") g.teachBacks += 1;
      if (n.updatedAt > g.latest) g.latest = n.updatedAt;
      byUnit.set(n.unit, g);
    }
  }
  const units = [...byUnit.entries()].sort((a, b) => (a[1].latest < b[1].latest ? 1 : -1));

  return (
    <>
      <section className="card" style={{ marginTop: 18 }}>
        <p className="kicker">🧪 Lab work</p>
        <h2 style={{ marginTop: 4 }}>Your lab work</h2>
        {lab === null ? (
          <p className="cite">Reading this device…</p>
        ) : (
          <>
            <p style={{ margin: "0 0 8px" }}>
              <b>Label the Gear — Ladder, Rookie Runs:</b>{" "}
              {lab.rookie && (lab.rookie.attempts ?? 0) > 0 ? (
                <>
                  {lab.rookie.attempts} run{lab.rookie.attempts === 1 ? "" : "s"}
                  {typeof lab.rookie.recallBest === "number" && <> · best Recall {lab.rookie.recallBest}%</>}
                  {typeof lab.rookie.drillBest === "number" && <> · best Drill {lab.rookie.drillBest}%</>}
                </>
              ) : (
                "no runs yet on this device."
              )}{" "}
              <Link href="/lab/ladder">Open the ladder →</Link>
            </p>
            <p style={{ margin: 0 }}>
              <b>The Occupancy, Worked — Level 1:</b>{" "}
              {lab.occupancy && (lab.occupancy.visits ?? 0) > 0 ? (
                <>
                  {lab.occupancy.visits} visit{lab.occupancy.visits === 1 ? "" : "s"}
                  {lab.occupancy.best && (
                    <> · best {lab.occupancy.best.found} of {lab.occupancy.best.total} findings</>
                  )}
                </>
              ) : (
                "no visits yet on this device."
              )}{" "}
              <Link href="/lab/the-occupancy-worked">Open the Occupancy →</Link>
            </p>
            <p className="cite" style={{ marginTop: 10 }}>
              Lab records live on this device, like your Notebook — they are yours, and they are not
              reported anywhere.
            </p>
          </>
        )}
      </section>

      <section className="card" style={{ marginTop: 18 }}>
        <p className="kicker">📓 My notes</p>
        <h2 style={{ marginTop: 4 }}>Your Notebook, by topic</h2>
        {counts === null ? (
          <p className="cite">Reading this device…</p>
        ) : counts.notes === 0 && counts.links === 0 ? (
          <p style={{ margin: 0 }}>
            Nothing written yet. Your notes gather here by topic as you take them in your units.{" "}
            <Link href="/profile/notebook">Open your Notebook →</Link>
          </p>
        ) : (
          <>
            <p style={{ margin: "0 0 8px" }}>
              {counts.notes} note{counts.notes === 1 ? "" : "s"}
              {counts.teachBacks > 0 && <> · {counts.teachBacks} teach-back{counts.teachBacks === 1 ? "" : "s"}</>}
              {counts.links > 0 && (
                <> · {counts.links} journal link{counts.links === 1 ? "" : "s"} (links point at your journal — they never hold its words)</>
              )}
            </p>
            {units.map(([unit, g]) => (
              <p key={unit} style={{ margin: "0 0 4px" }}>
                · <b>{unit}</b> — {g.count} note{g.count === 1 ? "" : "s"}
                {g.teachBacks > 0 && <> ({g.teachBacks} teach-back{g.teachBacks === 1 ? "" : "s"})</>} · latest{" "}
                {new Date(g.latest).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </p>
            ))}
            <p style={{ marginTop: 10 }}>
              <Link href="/profile/notebook">Open your Notebook — read, add, export →</Link>
            </p>
          </>
        )}
      </section>
    </>
  );
}
