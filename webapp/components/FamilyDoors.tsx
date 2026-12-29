import Link from "next/link";
import { CERTS } from "@/lib/certs";
import {
  groupBySlug,
  type ProductFamily,
  type ProductGroup,
} from "@/lib/product-groups";

/**
 * THE FAMILY DOORS — the Digital Store's family interiors and
 * the group door card, in one component home (Eric's store
 * ruling, Nov 7, 2026, 12:12 PST: the families move behind
 * their doors). Until this build, the family sections stood ON
 * /store below its doors grid, and the group door card lived in
 * the /store page; the ruling moves each family's section whole
 * onto its own page — /store/firefighter — /store/hazmat —
 * /store/fire-inspector — and /store keeps only its doors.
 * The interiors below are the sections' own bytes (the FF
 * GroupDoorCard interior — the HazMat rung cards with the
 * coming-rung honesty — the Fire Inspector full-name
 * interior), rendered by this one component so the family page
 * cannot drift from what /store carried. statusFor, DoorArrow,
 * and GroupDoorCard moved here whole from the /store page,
 * which imports the card back for its doors grid.
 */

/** The status line each door carries — the cert's org for a cert
 *  group (the wall's own line), the standing line for the rest. */
function statusFor(group: ProductGroup): string {
  if (group.cert) return CERTS[group.cert].org;
  switch (group.slug) {
    case "hazmat-awareness":
      return "NFPA 470 · Chapter 5";
    case "ops":
      return "NFPA 470 · Operations";
    case "technician":
      return "Still completing";
    case "all-access":
      return "Every desk, one pass";
    case "bundles":
      return "Combinations, one purchase";
    case "department":
      return "Crews, cohorts & the hiring process";
    default:
      return "The Prevention Desk";
  }
}

export function DoorArrow() {
  return (
    <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true" focusable="false" style={{ verticalAlign: "middle" }}>
      <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  );
}

/** A group door card — the whole card is the door, in the grid
 *  and inside the FIREFIGHTER family section alike. */
export function GroupDoorCard({ group }: { group: ProductGroup }) {
  return (
    <Link
      className="card linkcard"
      href={`/store/${group.slug}`}
      style={{ display: "block" }}
    >
      <span className="status">{statusFor(group)}</span>
      <h3 style={{ marginTop: 8 }}>{group.label}</h3>
      <p>{group.line}</p>
      <p style={{ marginTop: 10 }}>
        Open {group.fullName} <DoorArrow />
      </p>
    </Link>
  );
}

/** A family's doors page: the family's section, promoted —
 * its eyebrow and lede stand, its h2 becomes the page's h1, its
 * member doors stand in the family's own interior form, and
 * its ruled notes stand at its foot, with the store's back
 * door below. */
export function FamilyDoorsPage({ family: fam }: { family: ProductFamily }) {
  return (
    <>
  <section>
    <p className="eyebrow">Digital Products · Family</p>
    <h1 style={{ fontSize: "2.1rem" }}>{fam.label} family</h1>
    <p className="lede" style={{ maxWidth: 680 }}>
      {fam.sectionLede}
    </p>
    {fam.rungs ? (
      <div className="cards" style={{ marginTop: 20 }}>
        {fam.rungs.map((rung) => {
          const g = groupBySlug(rung.slug)!;
          return rung.comingRung ? (
            <article key={rung.slug} className="card">
              <span className="status">{rung.status}</span>
              <h3 style={{ marginTop: 8 }}>{g.fullName}</h3>
              <p>{rung.line}</p>
              <p>{rung.comingRung}</p>
            </article>
          ) : (
            <Link
              key={rung.slug}
              className="card linkcard"
              href={`/store/${rung.slug}`}
              style={{ display: "block" }}
            >
              <span className="status">{rung.status}</span>
              <h3 style={{ marginTop: 8 }}>{g.fullName}</h3>
              <p>{rung.line}</p>
              <p style={{ marginTop: 10 }}>
                Open {g.fullName} <DoorArrow />
              </p>
            </Link>
          );
        })}
      </div>
    ) : fam.fullNameCards ? (
      /* THE FIRE INSPECTOR INTERIOR (Eric's direct ruling,
         Nov 6, 2026): the family-interior pattern — the
         governing body's eyebrow (ICC · ICC · NFPA), the
         desk's name IN FULL, what's inside in the desk's
         own one line, and its own Open door. The
         three-credential law stands whole: full names on
         every card, each desk's own shelf behind its own
         door. */
      <div className="cards" style={{ marginTop: 20 }}>
        {fam.members.map((slug) => {
          const g = groupBySlug(slug)!;
          return (
            <Link
              key={slug}
              className="card linkcard"
              href={`/store/${g.slug}`}
              style={{ display: "block" }}
            >
              <span className="status">{statusFor(g)}</span>
              <h3 style={{ marginTop: 8 }}>{g.fullName}</h3>
              <p>{g.line}</p>
              <p style={{ marginTop: 10 }}>
                Open {g.fullName} <DoorArrow />
              </p>
            </Link>
          );
        })}
      </div>
    ) : (
      <div className="cards" style={{ marginTop: 20 }}>
        {fam.members.map((slug) => (
          <GroupDoorCard key={slug} group={groupBySlug(slug)!} />
        ))}
      </div>
    )}
    {fam.doorNote && (
      <p className="lede" style={{ maxWidth: 680, marginTop: 16 }}>
        {fam.doorNote}
      </p>
    )}
    {fam.footNote && <p style={{ marginTop: 16 }}>{fam.footNote}</p>}
  </section>
      <p className="cite" style={{ marginTop: 18 }}>
        <Link href="/store">← Back to the Store</Link>
      </p>
    </>
  );
}
