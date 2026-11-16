import Link from "next/link";
import { stepFacesFor } from "@/lib/step-faces";

/**
 * components/StepFaces.tsx — THE STEP FACES MENU
 * (Doors, Not Scrolls — limb 2, built Nov 12, 2026).
 *
 * The track's ten step faces in the condensed form of record
 * (Division's supply, 7140ab90): each step stands as a door —
 * headline · one line · one action — in CD's menu form (a
 * stack of doors; the whole index on the face; the content
 * staged behind each door, nothing deleted). Copy and
 * per-track instantiation live in lib/step-faces.ts.
 *
 * A withheld track renders nothing: the HazMat Technician
 * desk is dormant by ruling, and its step copy stages in the
 * data module only, behind the same gate as its pre-test.
 */
export default function StepFaces({ track }: { track: string }) {
  const t = stepFacesFor(track);
  if (!t || t.withheld) return null;
  return (
    <>
      <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>{t.doorName}</h3>
      <p style={{ maxWidth: 680, margin: "0 0 4px" }}>{t.identity}</p>
      <div className="cards" style={{ marginTop: 16 }}>
        {t.steps.map((s) => (
          <article key={s.headline} className="card">
            <h3 style={{ fontSize: "1.05rem" }}>{s.headline}</h3>
            <p>{s.line}</p>
            {s.formatLine ? <p>{s.formatLine}</p> : null}
            <p>
              <Link className="doorlink" href={s.href}>
                {s.action} →
              </Link>
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
