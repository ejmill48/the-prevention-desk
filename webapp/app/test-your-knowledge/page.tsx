import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "TEST YOUR KNOWLEDGE — The Prevention Desk",
  description: "Practice, diagnostics, labs, and calculators — the Desk's existing tools, in one place.",
  alternates: { canonical: "/test-your-knowledge" },
};

/* Doors branch 7 (Eric, Nov 2): the TEST YOUR KNOWLEDGE door index.
   No new tool is introduced on this page — every door below opens an
   existing tool route, verified on main. The tools also keep their
   existing doors elsewhere on the front page; whether those doors
   should stand down is a landing question for App/QA, not decided
   here. */
export default function TestYourKnowledgePage() {
  return (
    <section>
      <p className="eyebrow">The tools, in one place</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🧠 TEST YOUR KNOWLEDGE</h1>
      <p className="lede">
        Practice, diagnostics, labs, and calculators — the tools the Desk
        already runs, gathered behind one door. Nothing here is a new tool,
        and nothing here predicts any exam result.
      </p>
      <h2>Practice, by desk</h2>
      <p>
        Each desk&apos;s free sample practice grades on the spot and shows a
        per-domain score at the end:
      </p>
      <div className="doorgrid">
        <Link className="door" href="/practice/ff1"><b>Firefighter I — pre-test</b><span>The free sample practice for this desk.</span></Link>
        <Link className="door" href="/practice/emt"><b>EMT — pre-test</b><span>The free sample practice for this desk.</span></Link>
        <Link className="door" href="/practice/ff2"><b>Firefighter II — pre-test</b><span>The free sample practice for this desk.</span></Link>
        <Link className="door" href="/practice/fi1"><b>Fire Inspector I — pre-test</b><span>The free sample practice for this desk.</span></Link>
        <Link className="door" href="/practice/fi2"><b>Fire Inspector II — pre-test</b><span>The free sample practice for this desk.</span></Link>
        <Link className="door" href="/practice/cfi"><b>Certified Fire Inspector — pre-test</b><span>The free sample practice for this desk.</span></Link>
      </div>
      <h2>Diagnostics</h2>
      <div className="doorgrid">
        <Link className="door" href="/diagnostic"><b>Fire Inspector I Readiness Check</b><span>The enrolled diagnostic program, with its per-domain report.</span></Link>
        <Link className="door" href="/diagnostic/mini"><b>The 10-Question Mini-Check</b><span>The free first step, open to anyone.</span></Link>
      </div>
      <p className="fine">
        A dedicated diagnostic report for desks other than Fire Inspector I,
        beyond the sample&apos;s per-domain score, is still completing — it is
        not claimed here.
      </p>
      <h2>More tools</h2>
      <div className="doorgrid">
        <Link className="door" href="/calculators"><b>🧮 Run the Numbers</b><span>Code calculators for the math the exams actually test.</span></Link>
        <Link className="door" href="/lab"><b>🧪 Training Lab</b><span>Hands-on drills, keyed to the certification you are studying for.</span></Link>
        <Link className="door" href="/flashcards"><b>🃏 Flashcards</b><span>Starter decks, one per track — flip them right here.</span></Link>
        <Link className="door" href="/practicals"><b>🧰 Practicals</b><span>Skill sheets for the hands-on stations, station by station.</span></Link>
      </div>
    </section>
  );
}
