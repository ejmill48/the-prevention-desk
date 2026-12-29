import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { EXAM_LABELS, isExamId } from "@/lib/exam-sets";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import SystemExamRun from "@/components/SystemExamRun";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class, mirroring the chooser
 * and the sim/cite faces. Inc225: this face was absent from the
 * isolated tree while the chooser linked all four exam doors to
 * it; the run assembly is the recovered SystemExamRun component. */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/system/[exam]">,
): Promise<Metadata> {
  const { cert, exam } = await props.params;
  if (!isCertSlug(cert) || !isExamId(exam)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  return {
    title: `${pName} — Exam System — ${EXAM_LABELS[exam]} — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}

export default function SystemExamPage(
  props: PageProps<"/practice/[cert]/system/[exam]">,
) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense
        fallback={
          <p role="status" className="lede">
            Hold on — you are being dispatched. Checking your access; your run
            opens next.
          </p>
        }
      >
        <ExamGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function ExamGate({
  params,
}: {
  params: Promise<{ cert: string; exam: string }>;
}) {
  const { cert, exam } = await params;
  if (!isCertSlug(cert) || !isExamId(exam)) notFound();
  return (
    <SystemExamRun cert={cert} exam={exam} backHref={`/practice/${cert}/system`} />
  );
}
