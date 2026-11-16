import Link from "next/link";
import type { ReactNode } from "react";
import type { CertSlug } from "@/lib/types";

/**
 * "Next on your pathway" — the in-body sibling-door section every desk
 * carries (the static site's NEXTPATH block; the webapp template was
 * missing it, which Fresh-Eyes #2 F2-07 caught on the CFI desk: the
 * homepage's FIRE INSPECTOR button lands on CFI first per Eric's
 * ruling, and FI-I/FI-II must be reachable from the page body, not
 * only from the certbar chrome). Coordinator decision, Oct 19, 2026
 * (Eric's delegation): CFI-first landing unchanged; sibling doors
 * in-body on every desk, CFI's rendered as full doors.
 */
const BODIES: Record<CertSlug, ReactNode> = {
  ff1: (
    <p>
      Firefighter I is the first rung. Next on the pathway:{" "}
      <Link href="/cert/ff2">Firefighter II</Link> — and the recruit stack that academies test
      alongside it: <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> and{" "}
      <Link href="/cert/hazmat-operations">HazMat Operations</Link> (both desks open — their
      paid packets are in build) and <Link href="/cert/emt">NREMT EMT</Link>. Start
      where you are: the Firefighter I sample is free, the Study Guide is $59, the Exam
      System is $109 — start with one packet.
    </p>
  ),
  ff2: (
    <p>
      Firefighter II completes the firefighter ladder&apos;s written rungs — and the operations
      ladder climbs one more: <Link href="/cert/driver-operator">Driver/Operator</Link>, the
      NFPA 1010 apparatus credential (its written bank is banked at the Desk — its
      page carries the products section and the Desk List join). The recruit stack around it:{" "}
      <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> and{" "}
      <Link href="/cert/hazmat-operations">HazMat Operations</Link> (desks open — paid
      packets in build) and <Link href="/cert/emt">NREMT EMT</Link>. Prevention-bound
      after this? The Inspector Pathway opens at{" "}
      <Link href="/cert/fi1">ICC Fire Inspector I</Link>. Its first step is free: the
      15-question FI-I sample — then the $59 Guide when you are ready.
    </p>
  ),
  emt: (
    <p>
      EMT is the gateway rung — and half of the firefighter recruit stack. Firefighter-bound?
      The pathway continues at <Link href="/cert/ff1">Firefighter I</Link>, with{" "}
      <Link href="/cert/hazmat-awareness">HazMat Awareness</Link> and{" "}
      <Link href="/cert/hazmat-operations">HazMat Operations</Link> (desks open — paid
      packets in build). Prevention-bound? The Inspector Pathway opens at{" "}
      <Link href="/cert/fi1">ICC Fire Inspector I</Link> — free sample first, Guide $59 when
      you climb.
    </p>
  ),
  fi1: (
    <p>
      Inspector 1 is the first rung of the inspector ladder — and the prerequisite for the
      next one: <Link href="/cert/fi2">ICC Fire Inspector II</Link>. Beside that ladder stands
      a second credential: the{" "}
      <Link href="/cert/cfi">NFPA Certified Fire Inspector</Link> (NFPA 1030) — separate from
      the ICC rungs, and you can sit it on a high-school diploma. The next step has a price on
      it: the FI-II sample is free, and the FI-II Study Guide is $59 when you climb.
    </p>
  ),
  fi2: (
    <p>
      Inspector 2 is the senior ICC rung — and where the ICC inspector ladder ends. Beside it
      stands a second credential: the{" "}
      <Link href="/cert/cfi">NFPA Certified Fire Inspector</Link> — NFPA&apos;s credential
      under NFPA 1030, practicum and all, separate from the ICC rungs and open on a
      high-school diploma. CFI (1030) prep is open on the CFI page — the CFI packets
      serve the current credential, and pipeline candidates finishing CFI-I too.
    </p>
  ),
  cfi: (
    <p>
      The Certified Fire Inspector (NFPA 1030) is NFPA&apos;s inspector credential — a
      separate credential from the ICC rungs, not the top of their ladder: you can sit it on a
      high-school diploma. Newer inspectors often build the ICC foundation first:{" "}
      <Link className="doorlink" href="/cert/fi1">ICC Fire Inspector I →</Link>{" "}
      <Link className="doorlink" href="/cert/fi2">ICC Fire Inspector II →</Link> Start with
      one packet: the FI-I sample is free and its Study Guide is $59.
    </p>
  ),
};

const HEADINGS: Record<CertSlug, string> = {
  ff1: "🧑‍🚒 Next on your pathway",
  ff2: "🧑‍🚒 Next on your pathway",
  emt: "🚑 Next on your pathway",
  fi1: "🔰 Next on your pathway",
  fi2: "🔰 Next on your pathway",
  cfi: "🔰 Next on your pathway",
};

export default function NextPath({ slug }: { slug: CertSlug }) {
  return (
    <section id="next" style={{ paddingTop: 0 }}>
      <h2>{HEADINGS[slug]}</h2>
      <div className="card">{BODIES[slug]}</div>
    </section>
  );
}
