import type { Metadata } from "next";
import Link from "next/link";
import FrHub from "@/components/FrHub";
import DoorRow from "@/components/DoorRow";
import { LAUNCH_HIDDEN_FR } from "@/lib/launch-state";

export const metadata: Metadata = {
  title: "Fire & Rescue — The City Hub | The Prevention Desk",
  description:
    "Fire & Rescue, Ring 1: Station 1 and its first-due. Create your firefighter, stand at Station 1, and train on the Desk's own courses — the game's training is the website's training.",
  alternates: { canonical: "/lab/fire-rescue" },
  openGraph: {
    title: "Fire & Rescue — The City Hub | The Prevention Desk",
    description:
      "Ring 1: Station 1 and its first-due. A character record, a station, and training keyed to the Desk's own material.",
    url: "/lab/fire-rescue",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Fire & Rescue — The City Hub | The Prevention Desk",
    description: "Ring 1: Station 1 and its first-due — creation, the station, and training on the website's own courses.",
  },
};

export default function FireRescuePage() {
  if (LAUNCH_HIDDEN_FR.has("fire-rescue")) {
    return (
      <main>
        <p className="qotd-domain">The Lab · Fire &amp; Rescue</p>
        <h1>Fire &amp; Rescue</h1>
        <p>
          <strong>Still completing — opens when its review chain agrees and the core site ahead of it finishes.</strong>
        </p>
        <DoorRow
          label="From here"
          doors={[
            { href: "/lab", label: "Back to the Lab" },
            { href: "/cert/ff1", label: "Firefighter I desk" },
          ]}
        />
        <p>
          <Link className="btn alt" href="/lab">Back to the Lab</Link>
        </p>
      </main>
    );
  }
  return (
    <main>
      <p className="qotd-domain">The Lab · Fire &amp; Rescue</p>
      <h1>Fire &amp; Rescue</h1>
      <FrHub />
    </main>
  );
}
