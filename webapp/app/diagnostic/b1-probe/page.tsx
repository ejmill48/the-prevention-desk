import type { Metadata } from "next";
import B1Probe from "@/components/B1Probe";

/**
 * The B1 probe (Eric's posture, Oct 29, 2026: a small bonus item on
 * the inspector side — "a little bonus item, not a main thing — to
 * test the need"; keying RULED at the seat as G-23: BOTH IRC editions,
 * 2021 + 2024, the pick at the door, the Diagnostic's code-year
 * pattern). A bonus DOOR, not a desk: it lives in the diagnostic
 * family beside /diagnostic/mini, and the doors into it stand on the
 * three inspector desks. There is no B1 desk, no B1 product, no
 * price, and no checkout — the full B1 bank does not exist (R&I
 * census, Oct 29, 2026: BANKED 0 · GAP-9), and this page says so by
 * carrying a taste and nothing more.
 *
 * Gate posture: unlike the mini (a ruled public exception in
 * GATE_PUBLIC_PATHS), the probe is NOT gate-public — it rides the
 * estate's normal gate/member posture, like the rest of the
 * diagnostic family. Indexing follows the family's posture (noindex).
 * Uptake is instrumented server-side (lib/b1-probe.server.ts): doors
 * opened · sets started · sets finished, tallied for the Secretary.
 */
export const metadata: Metadata = {
  title: "The B1 Taste — Fifteen IRC Questions — The Prevention Desk",
  description:
    "A bonus taste on the inspector side: fifteen code-fact questions from the International Residential Code, keyed to your pick of the 2021 or 2024 IRC, timed at the B1 exam's own pace, with every answer worked and cited from your edition.",
  robots: { index: false, follow: false },
};

export default function B1ProbePage() {
  return (
    <section>
      <p className="qotd-domain">Residential Building Inspector (ICC B1) · A Bonus Taste on the Inspector Side</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>The B1 Taste — Fifteen Questions from the IRC</h1>
      <B1Probe />
    </section>
  );
}
