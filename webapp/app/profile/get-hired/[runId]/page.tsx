import { Suspense } from "react";
import type { Metadata } from "next";
import RunRoomClient from "./run-room-client";

/* LS-2 title cure (Oct 23, 2026): page-specific title instead of the
   site-wide default. */
export const metadata: Metadata = {
  title: "Get Hired — The Run Room — The Prevention Desk",
};

/** Server shell: params are read inside the Suspense boundary
 *  (Next 16 Cache Components — a client hook reading URL data at the
 *  page root blocks prerendering; the documented pattern is to pass
 *  the params promise behind Suspense). Mirrors the interview page's
 *  shell in this folder. */
export default function Page(props: PageProps<"/profile/get-hired/[runId]">) {
  return (
    <Suspense fallback={<section><h1>Get Hired — the run room</h1><p className="lede">Loading…</p></section>}>
      <Inner params={props.params} />
    </Suspense>
  );
}
async function Inner({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  // Hop-3 preservation cure (Dec 26, 2026): the keyed remount forces a
  // full client-state reset whenever the run changes — the next-loop
  // hop reuses this route with a new runId, and without the key the
  // previous run's component state (answers, loaded flag) survives
  // into the new run's room.
  return <RunRoomClient key={runId} runId={runId} />;
}
