import { Suspense } from "react";
import type { Metadata } from "next";
import PathClient from "./path-client";

/* LS-2 title cure (Oct 23, 2026): page-specific title instead of the
   site-wide default. */
export const metadata: Metadata = {
  title: "Get Hired — Choose Your Path — The Prevention Desk",
};

/** Server shell: params are read inside the Suspense boundary
 *  (Next 16 Cache Components — a client hook reading URL data at the
 *  page root blocks prerendering; the documented pattern is to pass
 *  the params promise behind Suspense). */
export default function Page(props: PageProps<"/profile/get-hired/[runId]/path">) {
  return (
    <Suspense fallback={<section><h1>Choose your path</h1><p role="status" className="lede">Loading…</p></section>}>
      <Inner params={props.params} />
    </Suspense>
  );
}
async function Inner({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <PathClient runId={runId} />;
}
