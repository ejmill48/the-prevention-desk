
import ProfileDoorLink from "@/components/ProfileDoorLink";
import { CERTS } from "@/lib/certs";
import { deletterOptionReferences } from "@/lib/option-permutation";
import { SAMPLE_AUTOPSIES } from "@/lib/sampleAutopsies";
import type { CertSlug } from "@/lib/types";

/**
 * The published SAMPLE Run Autopsy (COMP2-2): the weak-spot artifact
 * from a real recorded run of the free sample — the same run behind
 * the sample Tool Roll report (SampleReport) — labeled on the
 * artifact itself so a screenshot carries its honesty with it.
 * Renders nothing for certs without a recorded run.
 */
export default function SampleAutopsy({ cert }: { cert: CertSlug }) {
  const a = SAMPLE_AUTOPSIES[cert];
  if (!a) return null;

  const byDomain = new Map<string, typeof a.misses>();
  for (const m of a.misses) {
    const list = byDomain.get(m.domain) ?? [];
    list.push(m);
    byDomain.set(m.domain, list);
  }
  const domains = [...byDomain.entries()].sort((x, y) => y[1].length - x[1].length);

  return (
    <figure
      style={{ gridColumn: "1 / -1", margin: 0 }}
      aria-label={`Sample Run Autopsy for ${CERTS[cert].name} — a sample autopsy from a real run of the free 15-question diagnostic`}
    >
      <div className="card" style={{ border: "2px dashed var(--amber)" }}>
        <span className="status">SAMPLE AUTOPSY</span>
        <h3 style={{ marginTop: 8 }}>🩺 Run Autopsy — your weak-spot report</h3>
        <p className="cite">
          {CERTS[cert].name} · Free sample diagnostic · sample run, {a.runDate} ·{" "}
          {a.score} of {a.total}
        </p>
        <p>
          Every miss from the run, sorted by domain and read by the Desk. A miss is labeled
          only when the run carried the signal — where it didn&apos;t, the Desk says so instead
          of guessing.
        </p>
        <p>
          <b>Miss read:</b> 📕 Knowledge miss × {a.misses.length}
        </p>
        <p>
          <b>Fix 1.</b> Fix the gap — it concentrates in <b>{a.weakest}</b>. These exact
          questions are now in the candidate&apos;s Due at the Desk pile; clearing them there
          is the rep that sticks.{" "}
          <ProfileDoorLink href="/profile#miss-deck">Review the due misses →</ProfileDoorLink>
        </p>
        {domains.map(([domain, ms]) => (
          <div key={domain}>
            <h4>
              {domain} — {ms.length} {ms.length === 1 ? "miss" : "misses"}
            </h4>
            {ms.map((m, i) => (
              <div
                key={i}
                style={{ borderTop: "1px solid #E7E0D2", padding: "10px 0" }}
              >
                <p>
                  <b>{m.stem}</b>
                </p>
                <p>
                  Your answer: {m.yourAnswer} · Correct: <b>{m.correctAnswer}</b>
                </p>
                <p>
                  <span className="autopsy-class">📕 Knowledge miss</span>{" "}
                  <span style={{ color: "var(--slate)" }}>
                    Not known, and not findable in time — this one is learned, not looked up.
                  </span>
                </p>
                <p>
                  {m.citation && <span className="citechip">SOURCE CHECK</span>}{" "}
                  {deletterOptionReferences(m.why)}
                  {m.citation && !m.why.includes(m.citation) ? <i> ({m.citation})</i> : null}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
      <figcaption className="cite" style={{ marginTop: 8 }}>
        A sample Run Autopsy from a real run of the free 15-question diagnostic — the same run
        behind the sample Tool Roll report above. Take the sample and your autopsy is built
        from your answers, miss by miss.
      </figcaption>
    </figure>
  );
}
