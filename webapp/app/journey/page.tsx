import type { Metadata } from "next";
import Link from "next/link";
import { FI2_M1_LESSONS } from "@/lib/journey-fi2-m1-data";
import { FI2_M2_LESSONS } from "@/lib/journey-fi2-m2-data";
import { FI2_M3_LESSONS } from "@/lib/journey-fi2-m3-data";
import { FI2_M4_LESSONS } from "@/lib/journey-fi2-m4-data";
import { FF1_M1_LESSONS } from "@/lib/journey-ff1-m1-data";
import { FF1_M2_LESSONS } from "@/lib/journey-ff1-m2-data";
import { FF1_M3_LESSONS } from "@/lib/journey-ff1-m3-data";
import { FF1_M4_LESSONS } from "@/lib/journey-ff1-m4-data";
import { FF2_M1_LESSONS } from "@/lib/journey-ff2-m1-data";
import { FF2_M2_LESSONS } from "@/lib/journey-ff2-m2-data";
import { FF2_M3_LESSONS } from "@/lib/journey-ff2-m3-data";
import { FF2_M4_LESSONS } from "@/lib/journey-ff2-m4-data";
import { FI1_M2_LESSONS } from "@/lib/journey-fi1-m2-data";
import { FI1_M1_LESSONS } from "@/lib/journey-fi1-m1-data";
import { FI1_M3_LESSONS } from "@/lib/journey-fi1-m3-data";

export const metadata: Metadata = {
  title: "Journeys — The Prevention Desk",
  alternates: { canonical: "/journey" },
  description:
    "Guided lesson journeys: the Fire Inspector II module journeys and the Integration Pack draft lessons.",
};

/**
 * Journey index (R3-3R cure, Dec 22, 2026): /journey previously
 * 404'd — the module and pack indexes existed but the parent route
 * did not. State lines are read from the lesson data of record so
 * this index cannot drift from the module faces.
 */
const MODULES = [
  {
    href: "/journey/fi2-m1",
    track: "fi2", mark: "FI-II", accent: "var(--c-fi2)",
    name: "Fire Inspector II — Module 1",
    topic: "Complex Means of Egress & Occupant Load Engineering",
    lessons: FI2_M1_LESSONS,
  },
  {
    href: "/journey/fi2-m2",
    track: "fi2", mark: "FI-II", accent: "var(--c-fi2)",
    name: "Fire Inspector II — Module 2",
    topic: "Mixed Occupancies, Construction Types & Fire Barrier Continuity",
    lessons: FI2_M2_LESSONS,
  },
  {
    href: "/journey/fi2-m3",
    track: "fi2", mark: "FI-II", accent: "var(--c-fi2)",
    name: "Fire Inspector II — Module 3",
    topic: "Hazardous Materials Control Areas & MAQs",
    lessons: FI2_M3_LESSONS,
  },
  {
    href: "/journey/fi2-m4",
    track: "fi2", mark: "FI-II", accent: "var(--c-fi2)",
    name: "Fire Inspector II — Module 4",
    topic: "Fire Protection System Acceptance & Witnessing",
    lessons: FI2_M4_LESSONS,
  },
  {
    href: "/journey/ff1-m1",
    track: "ff1", mark: "FF-I", accent: "var(--c-ff1)",
    name: "Firefighter I — Module 1",
    topic: "Safety, Communications, PPE & SCBA",
    lessons: FF1_M1_LESSONS,
  },
  {
    href: "/journey/ff1-m2",
    track: "ff1", mark: "FF-I", accent: "var(--c-ff1)",
    name: "Firefighter I — Module 2",
    topic: "Fire Dynamics, Building Construction, Size-Up & Forcible Entry",
    lessons: FF1_M2_LESSONS,
  },
  {
    href: "/journey/ff1-m3",
    track: "ff1", mark: "FF-I", accent: "var(--c-ff1)",
    name: "Firefighter I — Module 3",
    topic: "Ground Ladders, Search/Rescue, Ventilation & Water Supply",
    lessons: FF1_M3_LESSONS,
  },
  {
    href: "/journey/ff1-m4",
    track: "ff1", mark: "FF-I", accent: "var(--c-ff1)",
    name: "Firefighter I — Module 4",
    topic: "Fire Streams, Attack Lines, Salvage, Overhaul & Capstone",
    lessons: FF1_M4_LESSONS,
  },
  {
    href: "/journey/ff2-m1",
    track: "ff2", mark: "FF-II", accent: "var(--c-ff2)",
    name: "Firefighter II — Module 1",
    topic: "Incident Command Support & Coordinated Interior Attack",
    lessons: FF2_M1_LESSONS,
  },
  {
    href: "/journey/ff2-m2",
    track: "ff2", mark: "FF-II", accent: "var(--c-ff2)",
    name: "Firefighter II — Module 2",
    topic: "Vehicle Extrication & Technical Rescue Support",
    lessons: FF2_M2_LESSONS,
  },
  {
    href: "/journey/ff2-m3",
    track: "ff2", mark: "FF-II", accent: "var(--c-ff2)",
    name: "Firefighter II — Module 3",
    topic: "Flammable Liquids, Class B Foam & Utility Emergencies",
    lessons: FF2_M3_LESSONS,
  },
  {
    href: "/journey/ff2-m4",
    track: "ff2", mark: "FF-II", accent: "var(--c-ff2)",
    name: "Firefighter II — Module 4",
    topic: "Origin/Cause Preservation, Hose Testing & Capstone",
    lessons: FF2_M4_LESSONS,
  },
  {
    href: "/journey/fi1-m1",
    track: "fi1", mark: "FI-I", accent: "var(--c-fi1)",
    name: "Fire Inspector I — Module 1",
    topic: "Code Administration, Legal Authority & Defensible Reports",
    lessons: FI1_M1_LESSONS,
  },
  {
    href: "/journey/fi1-m2",
    track: "fi1", mark: "FI-I", accent: "var(--c-fi1)",
    name: "Fire Inspector I — Module 2",
    topic: "Means of Egress Field Inspection",
    lessons: FI1_M2_LESSONS,
  },
  {
    href: "/journey/fi1-m3",
    track: "fi1", mark: "FI-I", accent: "var(--c-fi1)",
    name: "Fire Inspector I — Module 3",
    topic: "Occupancy Classification, Extinguishers & Sprinkler Field Checks",
    lessons: FI1_M3_LESSONS,
  },
];

export default function JourneyIndexPage() {
  const verified = (state: string) =>
    state.includes("VERIFIED-COMPLETE") ||
    (state.includes("lesson VERIFIED") && !state.includes("NOT VERIFIED"));
  const academies: { mark: string; accent: string; name: string; modules: typeof MODULES }[] = [];
  for (const m of MODULES) {
    const g = academies.find((a) => a.mark === m.mark);
    if (g) g.modules.push(m);
    else academies.push({ mark: m.mark, accent: m.accent, name: m.name.split(" — ")[0], modules: [m] });
  }
  return (
    <div>
      <h1>Journeys</h1>
      <p>
        Guided lesson journeys, module by module. Each card reads its verification state from the
        same lesson data its module face prints — nothing here is dressed past what its record holds.
      </p>
      {academies.map((a) => (
        <section key={a.mark} className="jboard-academy">
          <h2>
            <span className={`jmono t-${a.modules[0].track}`} style={{ background: a.accent }}>{a.mark}</span>
            {a.name}
          </h2>
          <div className="cards">
            {a.modules.map((m) => {
              const total = m.lessons.length;
              const done = m.lessons.filter((l) => verified(l.objectivesState)).length;
              const pct = total ? Math.round((done / total) * 100) : 0;
              return (
                <Link key={m.href} href={m.href} className="card" style={{ borderTopColor: m.accent }}>
                  <div className="jcard-top">
                    <span className={`jmono t-${m.track}`} style={{ background: m.accent }}>{m.mark}</span>
                    <div>
                      <h3>{m.name}</h3>
                      <p>{m.topic}</p>
                    </div>
                  </div>
                  <div className="jbar" role="img" aria-label={`${done} of ${total} lessons verified-complete`}>
                    <div className="jbar-fill" style={{ width: `${pct}%`, background: m.accent }} />
                  </div>
                  <p className="jbar-label">{done} of {total} lessons verified-complete</p>
                  <div className="jchips">
                    {done === total ? (
                      <span className="jchip verified">VERIFIED-COMPLETE</span>
                    ) : (
                      <>
                        {done > 0 && <span className="jchip verified">{done} of {total} VERIFIED-COMPLETE</span>}
                        <span className="jchip">SME-passed</span>
                        <span className="jchip">NOT VERIFIED</span>
                      </>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      <section className="jboard-academy">
        <h2>Integration Pack lessons</h2>
        <div className="cards">
          <Link href="/journey/pack" className="card">
            <h3>Integration Pack lessons (draft)</h3>
            <p>
              42 draft lessons from Integration Packs 1 + 2 — PLI-graded drafts, SME not passed,
              citations unverified, practice only.
            </p>
            <div className="jchips">
              <span className="jchip">draft/not scored</span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
