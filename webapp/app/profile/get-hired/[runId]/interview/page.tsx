import { Suspense } from "react";
import type { Metadata } from "next";
import InterviewClient from "./interview-client";

/* LS-2 title cure (Oct 23, 2026): page-specific title instead of the
   site-wide default. */
export const metadata: Metadata = {
  title: "Get Hired — Panel Interview — The Prevention Desk",
};

/** Server shell: params are read inside the Suspense boundary
 *  (Next 16 Cache Components — a client hook reading URL data at the
 *  page root blocks prerendering; the documented pattern is to pass
 *  the params promise behind Suspense). */
export default function Page(props: PageProps<"/profile/get-hired/[runId]/interview">) {
  return (
    <Suspense fallback={<section><h1>Panel Interview</h1><p role="status" className="lede">Loading…</p></section>}>
      <Inner params={props.params} />
    </Suspense>
  );
}
async function Inner({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <InterviewClient runId={runId} />;
}
