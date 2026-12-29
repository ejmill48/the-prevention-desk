import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS } from "@/lib/certs";
import { cleanCitation, stripFlagText } from "@/lib/citation";
import { getServerAccess } from "@/lib/entitlements.server";
import { questionById } from "@/lib/questions";
import { questionType } from "@/lib/tei";
import { explainEntitled, type TutorRuntime } from "@/lib/tutor/service";
import DispatchDoor from "@/components/DispatchDoor";
import { editionOfCitation } from "@/lib/tutor/scope-line";
import { resolveScope } from "@/lib/tutor/usage";

/**
 * The Desk's own source item — the PRIMARY destination of a Dispatch
 * citation chip (FORK-2 item 3, D-3; Eric's ruling, Oct 21, 2026).
 *
 * A chip is a promise: "check my source." This page is that check,
 * and it re-runs the explain surface's entitlement rule server-side
 * (explainEntitled, spec §2.6) before any item content renders:
 * entitled readers see the item itself — stem, options with the key
 * marked, the Desk's rationale, the citation. Everyone else gets a
 * door that names the desk and the citation and nothing else: no
 * stem, no options, no rationale ever renders for a non-entitled
 * recipient (the H-7 proof obligation). The item is shown AS
 * AUTHORED — the tutor's dual-unit rendering is the tutor's layer,
 * and a source viewer stays faithful to the source.
 */
export function generateMetadata() {
  return {
    title: "Desk source item — The Prevention Desk",
    robots: { index: false, follow: false },
  };
}

export default function SourceItemPage(props: {
  params: Promise<{ questionId: string }>;
}) {
  return (
    <section>
      <Suspense
        fallback={
          <p role="status" className="lede">Hold on — pulling the Desk&apos;s source item and checking your access.</p>
        }
      >
        <SourceGate params={props.params} />
      </Suspense>
      {/* FORK-7 W-4: Library item page door — this page is where a
          Dispatch citation chip lands; the door back into Dispatch
          closes the loop (brief: files/FORK-7 Dispatch Doors - Build
          Brief - 2026-10-21.md). One instance, foot of the page,
          covering every branch the gate renders. */}
      <DispatchDoor />
    </section>
  );
}

async function SourceGate({ params }: { params: Promise<{ questionId: string }> }) {
  await connection();
  const { questionId } = await params;
  const question = questionById(questionId);
  // Inc224: a held-from-seating item (ff2-099, uncited pending PLI)
  // has no source page — it is in custody, not seated, and this
  // face serves seated items only.
  if (!question || !cleanCitation(question.citation)) notFound();
  const cert = CERTS[question.cert];
  const citation = cleanCitation(question.citation);
  const { edition } = editionOfCitation(citation);
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <>
        <p className="qotd-domain">{cert.name} · Desk source item</p>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>A Dispatch source item</h1>
        <p className="lede">
          Talk to Dispatch cited one of the Desk&apos;s own practice questions
          {citation ? (
            <>
              {" "}
              — <b>{citation}</b>
            </>
          ) : null}
          {edition ? <> ({edition})</> : null}. The item itself is member content, checked on the
          server like everything the Desk sells.
        </p>
        <div className="locknote">
          🔒 Sign in to open this source item.{" "}
          <Link href="/login">Sign in</Link> — free members can open every sample item; packet
          items open for the desk&apos;s owners and for members whose entitlement includes
          that desk&apos;s Exam System.
        </div>
      </>
    );
  }

  const rt = { access, scope: resolveScope(access) } as TutorRuntime;
  if (!explainEntitled(rt, question.id)) {
    return (
      <>
        <p className="qotd-domain">{cert.name} · Desk source item</p>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>This item lives in the packet</h1>
        <p className="lede">
          The citation behind that answer is{" "}
          {citation ? <b>{citation}</b> : "a Desk source item"}
          {edition ? <> ({edition})</> : null}, and the question itself is part of the{" "}
          {cert.productName ?? cert.name} material — it opens for that desk&apos;s owners and for
          members whose entitlement includes that desk&apos;s Exam System (and, for sample
          items, for every signed-in member).
        </p>
        <div className="locknote">
          🔒 Your account doesn&apos;t carry this desk yet.{" "}
          <Link href={`/cert/${question.cert}`}>See the {cert.name} desk →</Link>
        </div>
      </>
    );
  }

  const type = questionType(question);
  const correct = new Set<number>(
    type === "multi"
      ? (question.answerIndices ?? [])
      : type === "order"
        ? []
        : [question.answerIndex],
  );
  return (
    <>
      <p className="qotd-domain">
        {cert.name} · Desk source item · {question.domain}
      </p>
      <h1 style={{ fontSize: "1.6rem", margin: "8px 0 10px" }}>
        The question behind the citation
      </h1>
      <p className="lede" style={{ maxWidth: 720 }}>
        {stripFlagText(question.stem)}
      </p>
      <ol className="source-options">
        {question.options.map((option, i) => (
          <li key={i} className={correct.has(i) ? "source-correct" : undefined}>
            {stripFlagText(option)}
            {correct.has(i) ? <b> ✓ — the key</b> : null}
          </li>
        ))}
      </ol>
      {type === "order" && question.correctOrder ? (
        <p>
          Correct order:{" "}
          {question.correctOrder.map((idx) => question.options[idx]).join(" → ")}
        </p>
      ) : null}
      <h2 style={{ fontSize: "1.15rem" }}>Why — the Desk&apos;s rationale</h2>
      <p style={{ maxWidth: 720 }}>{stripFlagText(question.explanation)}</p>
      {citation && (
        <p className="cite">
          Reference: {citation}
          {edition ? <> · {edition}</> : null}
        </p>
      )}
      <p className="cite" style={{ maxWidth: 720 }}>
        This is the Desk&apos;s own source item for that answer — the primary check. For the code
        text itself, read your own code book; on a real building, the authority having
        jurisdiction&apos;s reading governs.
      </p>
      <p>
        <Link href={`/cert/${question.cert}`}>Back to the {cert.name} desk →</Link>
      </p>
    </>
  );
}
