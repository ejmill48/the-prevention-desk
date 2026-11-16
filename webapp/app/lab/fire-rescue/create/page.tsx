import type { Metadata } from "next";
import Link from "next/link";
import FrCreate from "@/components/FrCreate";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_FR } from "@/lib/launch-state";

export const metadata: Metadata = {
  title: "Fire & Rescue — Create Your Firefighter | The Prevention Desk",
  description:
    "Chapter 0 — The Decision. Create a character record: name, age band, presentation descriptors, a voice set for radio calls, and a starting background — with a recruit uniform and a training record keyed to the Desk's own courses.",
  alternates: { canonical: "/lab/fire-rescue/create" },
  openGraph: {
    title: "Fire & Rescue — Create Your Firefighter | The Prevention Desk",
    description: "Chapter 0 — The Decision: the character record, the recruit uniform, and the training book.",
    url: "/lab/fire-rescue/create",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Fire & Rescue — Create Your Firefighter | The Prevention Desk",
    description: "Chapter 0 — The Decision: name, voice, background, uniform, and a training record on the website's own courses.",
  },
};

export default function FireRescueCreatePage() {
  if (LAUNCH_HIDDEN_FR.has("fire-rescue")) {
    return (
      <main>
        <p className="qotd-domain">The Lab · Fire &amp; Rescue</p>
        <h1>Create your firefighter</h1>
        <p>
          <strong>Still completing — Chapter 0 opens when the game&apos;s review chain agrees and the core site ahead of it finishes.</strong>
        </p>
        <DoorRow
          label="From here"
          doors={[
            { href: "/lab/fire-rescue", label: "The city hub" },
            { href: "/lab", label: "Back to the Lab" },
          ]}
        />
        <p>
          <Link className="btn alt" href="/lab/fire-rescue">Back to the city</Link>
        </p>
      </main>
    );
  }
  return (
    <main>
      <p className="qotd-domain">The Lab · Fire &amp; Rescue · Chapter 0</p>
      <h1>Create your firefighter</h1>
      <FrCreate />
    </main>
  );
}
