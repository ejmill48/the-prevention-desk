import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { bankFor } from "@/lib/questions";
import { cleanCitation, stripFlagText } from "@/lib/citation";
import { WHYROUND_DATA } from "@/lib/whyround-data";
import QuizEngine from "@/components/QuizEngine";

/**
 * The Why Round (NGR-04, Gold Games W3) — the study set: exactly the 12
 * covered EMT items, solo, with the why layer on every item (answer →
 * Call Your Shot → build the causal chain → why the runner-up fails →
 * reveal with the per-item why readout). The set is member content: the
 * gate runs on the SERVER — a signed-out visitor's response carries the
 * locknote and ZERO set data (the Daily Board gate pattern).
 */
export const metadata: Metadata = {
  title: "The Why Round — EMT study set — The Prevention Desk",
  alternates: { canonical: "/why-rounds" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/why-rounds",
    locale: "en_US",
    title: "The Why Round — EMT study set — The Prevention Desk",
    description: "Twelve EMT questions with a second step: build the causal chain from tiles and name why the runner-up fails, before the reveal. Solo study.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Why Round — EMT study set — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Why Round — EMT study set — The Prevention Desk",
    description: "Twelve EMT questions with a second step: build the causal chain from tiles and name why the runner-up fails, before the reveal. Solo study.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Why Round — EMT study set — The Prevention Desk" }],
  },
  description:
    "Twelve EMT questions with a second step: build the causal chain from tiles and name why the runner-up fails, before the reveal. Solo study.",
};

export default function WhyRoundsPage() {
  return (
    <section>
      <p className="qotd-domain">Play &amp; Practice · The Why Round · NREMT EMT</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🧩 The Why Round — EMT</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        A normal question asks for the answer. A Why Round asks for the <b>reasoning</b>: commit your answer, call
        your shot, then — before anything is revealed — <b>build the causal chain from clause tiles, in order</b>,
        and pick the tile that states <b>why the runner-up answer fails</b>. Every chain here is built from that
        question&apos;s own rationale — nothing invented, nothing extra. Solo study: no timer, no streak, nothing
        ranked.
      </p>
      <Suspense fallback={<p role="status" className="lede">Hold on — checking your access…</p>}>
        <SetGate />
      </Suspense>
    </section>
  );
}

async function SetGate() {
  await connection();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <div className="locknote">
        🔒 The Why Round study set is member content — twelve EMT questions with the full why layer, free with a
        member account. (Four of the twelve also ride the free EMT sample, why layer included.)
        <br />
        <Link className="btn" href="/signup" style={{ marginTop: 12 }}>
          Join free
        </Link>{" "}
        <Link className="btn alt" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>{" "}
        <Link className="btn alt" href="/practice/emt" style={{ marginTop: 12 }}>
          Try the free EMT sample
        </Link>
      </div>
    );
  }

  const bank = bankFor("emt");
  const byId = new Map(bank.map((q) => [q.id, q]));
  const questions = WHYROUND_DATA.order
    .map((id) => byId.get(id))
    .filter((q) => q !== undefined)
    .map((q) => ({
      ...q,
      stem: stripFlagText(q.stem),
      citation: cleanCitation(q.citation),
    }));

  return (
    <QuizEngine
      cert="emt"
      mode="sample"
      title="The Why Round — EMT study set"
      grading="client"
      questions={questions}
      whyData={WHYROUND_DATA.items}
    />
  );
}
