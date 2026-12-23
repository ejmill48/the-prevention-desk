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
    name: "Fire Inspector II — Module 1",
    topic: "Complex Means of Egress & Occupant Load Engineering",
    lessons: FI2_M1_LESSONS,
  },
  {
    href: "/journey/fi2-m2",
    name: "Fire Inspector II — Module 2",
    topic: "Mixed Occupancies, Construction Types & Fire Barrier Continuity",
    lessons: FI2_M2_LESSONS,
  },
  {
    href: "/journey/fi2-m3",
    name: "Fire Inspector II — Module 3",
    topic: "Hazardous Materials Control Areas & MAQs",
    lessons: FI2_M3_LESSONS,
  },
  {
    href: "/journey/fi2-m4",
    name: "Fire Inspector II — Module 4",
    topic: "Fire Protection System Acceptance & Witnessing",
    lessons: FI2_M4_LESSONS,
  },
  {
    href: "/journey/ff1-m1",
    name: "Firefighter I — Module 1",
    topic: "Safety, Communications, PPE & SCBA",
    lessons: FF1_M1_LESSONS,
  },
  {
    href: "/journey/ff1-m2",
    name: "Firefighter I — Module 2",
    topic: "Fire Dynamics, Building Construction, Size-Up & Forcible Entry",
    lessons: FF1_M2_LESSONS,
  },
  {
    href: "/journey/ff1-m3",
    name: "Firefighter I — Module 3",
    topic: "Ground Ladders, Search/Rescue, Ventilation & Water Supply",
    lessons: FF1_M3_LESSONS,
  },
  {
    href: "/journey/ff1-m4",
    name: "Firefighter I — Module 4",
    topic: "Fire Streams, Attack Lines, Salvage, Overhaul & Capstone",
    lessons: FF1_M4_LESSONS,
  },
  {
    href: "/journey/ff2-m1",
    name: "Firefighter II — Module 1",
    topic: "Incident Command Support & Coordinated Interior Attack",
    lessons: FF2_M1_LESSONS,
  },
  {
    href: "/journey/ff2-m2",
    name: "Firefighter II — Module 2",
    topic: "Vehicle Extrication & Technical Rescue Support",
    lessons: FF2_M2_LESSONS,
  },
  {
    href: "/journey/ff2-m3",
    name: "Firefighter II — Module 3",
    topic: "Flammable Liquids, Class B Foam & Utility Emergencies",
    lessons: FF2_M3_LESSONS,
  },
  {
    href: "/journey/ff2-m4",
    name: "Firefighter II — Module 4",
    topic: "Origin/Cause Preservation, Hose Testing & Capstone",
    lessons: FF2_M4_LESSONS,
  },
  {
    href: "/journey/fi1-m1",
    name: "Fire Inspector I — Module 1",
    topic: "Code Administration, Legal Authority & Defensible Reports",
    lessons: FI1_M1_LESSONS,
  },
  {
    href: "/journey/fi1-m2",
    name: "Fire Inspector I — Module 2",
    topic: "Means of Egress Field Inspection",
    lessons: FI1_M2_LESSONS,
  },
  {
    href: "/journey/fi1-m3",
    name: "Fire Inspector I — Module 3",
    topic: "Occupancy Classification, Extinguishers & Sprinkler Field Checks",
    lessons: FI1_M3_LESSONS,
  },
];

export default function JourneyIndexPage() {
  return (
    <div>
      <h1>Journeys</h1>
      <p>
        Guided lesson journeys, module by module. Each face prints its own verification state —
        nothing here is dressed past what its record holds.
      </p>
      <ol>
        {MODULES.map((m) => (
          <li key={m.href}>
            <h2>
              <Link href={m.href}>{m.name}</Link>
            </h2>
            <p>{m.topic}</p>
            <p>
              {m.lessons.length} lessons · {m.lessons[0]?.objectivesState}
            </p>
          </li>
        ))}
        <li>
          <h2>
            <Link href="/journey/pack">Integration Pack lessons (draft)</Link>
          </h2>
          <p>
            42 draft lessons from Integration Packs 1 + 2 — PLI-graded drafts, SME not passed,
            citations unverified, practice only (not scored).
          </p>
        </li>
      </ol>
    </div>
  );
}
