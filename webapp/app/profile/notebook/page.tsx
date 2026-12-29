import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import NotebookFace from "@/components/NotebookFace";
import { getServerAccess } from "@/lib/entitlements.server";
import { NOTEBOOK_FENCE_LINE, NOTEBOOK_U4_WORDING } from "@/lib/notebook";

/**
 * /profile/notebook — THE NOTEBOOK: the member's own notes,
 * beside the miss journal's wall (the journal stands at
 * /profile/miss-journal, a different record under Hour 111's
 * wall; this page is a DIFFERENT store under its own fences —
 * adjacent, never merged, and the two never copy each other).
 *
 * DEVICE-FIRST (Eric's ruling, Nov 4, 2026): the Notebook lives
 * on the member's device — the Desk holds NO Notebook store,
 * so this shell does exactly two things: it signs the member
 * in (or shows the sign-in face), and it hands the client face
 * the member's own key, which namespaces their record in this
 * browser's storage. No note is read or written server-side;
 * when the device's storage refuses, the face renders its
 * honest no-device-storage state rather than an empty-notebook
 * impostor. (Migration 0066 stands STAGED-NOT-APPLIED,
 * untouched; its disposition is the Launch Sitting's.)
 */

export const metadata: Metadata = {
  title: "Your Notebook · The Prevention Desk",
  description:
    "Your own notes, across units and sessions — never reported, graded only by your own teach-back check on your device, and never merged with your miss journal.",
};

async function Notebook() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <p className="kicker">📓 Notebook</p>
        <h1>Your Notebook is yours alone.</h1>
        <p>
          What you write in your units lives here — your goals, your teach-backs, your drawings —
          persisting across units and sessions. {NOTEBOOK_FENCE_LINE}
        </p>
        <p>Sign in to open it. There is no other reader — no report, no grade, no wall but yours.</p>
        <div className="actions">
          <Link className="btn" href="/login">
            Sign in
          </Link>
          <Link className="btn ghost" href="/register">
            Create free account
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="stack">
      <section className="card">
        <p className="kicker">📓 Notebook</p>
        <h1>Your Notebook</h1>
        <p>Every note you have written, grouped by the unit it belongs to.</p>
      </section>
      {/* The U-4 combined wording (adopted Nov 5, 2026) — its
          PRIMARY home: all three paragraphs, in full, in order,
          on the Notebook home. A separate placement from the
          fence line; the two never merge. */}
      <section className="card">
        <p>{NOTEBOOK_U4_WORDING[0]}</p>
        <p>{NOTEBOOK_U4_WORDING[1]}</p>
        <p>{NOTEBOOK_U4_WORDING[2]}</p>
      </section>
      <NotebookFace memberKey={user.id} />
    </div>
  );
}

export default function NotebookPage() {
  return (
    <div className="mbr">
      <Suspense
        fallback={
          <section className="card">
            <p className="labnote">Opening your Notebook…</p>
          </section>
        }
      >
        <Notebook />
      </Suspense>
    </div>
  );
}
