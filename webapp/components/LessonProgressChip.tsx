"use client";

import { useEffect, useState } from "react";
import { finalizedLessons, loadPracticeState } from "@/lib/practice-state";

/**
 * Lesson completion chip — Website Construction Increment 10.
 *
 * Shows this device's real practice-store state for one lesson:
 * finalized (with attempt count and the once-only credit it carries)
 * or not finalized. It renders a neutral loading line until mounted
 * because the server has no device state; it never presents an
 * account record, a server verification, or a credential.
 */
export default function LessonProgressChip({ lessonId }: { lessonId: string }) {
  const [mounted, setMounted] = useState(false);
  const [record, setRecord] = useState<{ credit: number; attempts: number } | null>(null);

  useEffect(() => {
    const load = () => {
      setRecord(finalizedLessons(loadPracticeState()).get(lessonId) ?? null);
      setMounted(true);
    };
    load();
    window.addEventListener("pd-practice-state", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("pd-practice-state", load);
      window.removeEventListener("storage", load);
    };
  }, [lessonId]);

  if (!mounted) {
    return <span className="chip">Practice state: reading this device…</span>;
  }
  return record ? (
    <span className="chip">
      Finalized on this device · {record.attempts} attempt{record.attempts === 1 ? "" : "s"} · {record.credit} XP
    </span>
  ) : (
    <span className="chip">Not finalized on this device yet</span>
  );
}
