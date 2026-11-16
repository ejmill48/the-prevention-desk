import type { Metadata } from "next";
import { Suspense } from "react";
import AcademyGate from "@/components/AcademyGate";

export const metadata: Metadata = {
  title: "HazMat Technician Academy — Module T-1 — The Prevention Desk",
  alternates: { canonical: "/cert/hazmat-technician/module-1" },
  description:
    "HazMat Technician Academy, Module T-1 — Technician Responsibilities and Advanced Hazard Assessment: the fences at its head, the lesson keyed to the Technician bank, its check drawn from the bank, and its exit onto your Academy record. Free to members.",
  robots: { index: false, follow: false },
};

/**
 * HazMat Technician Academy — Module T-1 (Technician Responsibilities and Advanced Hazard Assessment) — the
 * thin shell (Academy Seating Machinery build, Nov 12, 2026;
 * the design of record §4.2, the package shell's form). All
 * of the face's work — the member gate, the Academy's second
 * locked state, the lesson itself — stands in the shared
 * server gate (components/AcademyGate.tsx) behind Suspense;
 * this shell names the module and nothing else. The module's
 * data of record is lib/academy-haztech.ts (converted from
 * Division's authored filing at its carried pin).
 */
export default function HaztechModule1Page() {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <AcademyGate moduleId="haztech-t1" />
      </Suspense>
    </section>
  );
}
