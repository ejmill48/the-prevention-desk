import Link from "next/link";

/**
 * StoreEntryForm — THE ENTRY FORM OF RECORD (Eric's final
 * correction, Oct 29, 2026, 20:42 PDT; supersedes all "two
 * boxes" wording for the product doors):
 *   · DIGITAL PRODUCTS — a clickable LINK, not a box.
 *   · MERCHANDISE — a separate clickable LINK, not a box.
 *   · MENTAL HEALTH DEBRIEFING — a clickable BOX, the special
 *     one: the whole card doors to /profession/wellbeing, and
 *     its label is the name of record, verbatim. (A deliberate
 *     reversal of the Oct 28 bottom-link placement — Eric
 *     wanted it in a special box "because it helped with the
 *     layout." The removed footer pair + homepage bottom link
 *     stay removed; this box is their ruled replacement, built
 *     at the /products turn.)
 * No smaller/generic Products box exists anywhere in this form.
 *
 * ONE component, no invented strips (the DoorRow rule): the
 * form leads /products — the figure-free index (C-1) organizes
 * behind the DIGITAL PRODUCTS door — and it is the Station
 * Store hub's entry presentation, seated in the shelves' slot
 * (the hub's composition stands untouched: header · Join The
 * Team · this form · the wear rail · gift door · bundles strip
 * · Find the Stores last). Each link keeps the target its
 * surface's wiring carries today; the caller passes them.
 * The two links print as links — large anchor text, no card,
 * no button chrome. The box alone is a card.
 *
 * NOV 2, 2026 CONFORM (Eric's word, 07:29 PST, on the card under
 * /products: "Mental health debriefing is the name and it
 * shouldn't be under products. It should be on the front page at
 * the bottom with a door to the resources."): the Debriefing box
 * comes OFF /products — that caller passes showDebriefing={false}
 * — and the name's front-page home is the Debriefing DOOR at the
 * bottom of the homepage. The box itself stands in this component
 * for the Station Store hub's entry presentation, whose
 * composition is a separate record, untouched by this conform.
 */
export default function StoreEntryForm({
  digitalHref,
  digitalLine,
  merchandiseHref,
  merchandiseLine,
  showDebriefing = true,
}: {
  digitalHref: string;
  digitalLine: string;
  merchandiseHref: string;
  merchandiseLine: string;
  showDebriefing?: boolean;
}) {
  const doorStyle = {
    fontSize: "1.35rem",
    fontWeight: 800,
    color: "var(--ember)",
    textDecoration: "none",
    letterSpacing: "0.01em",
  } as const;
  const lineStyle = {
    marginTop: 8,
    color: "var(--slate)",
    maxWidth: 300,
  } as const;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
        gap: 18,
        alignItems: "start",
      }}
    >
      <div>
        <p style={{ margin: 0 }}>
          <Link href={digitalHref} style={doorStyle}>
            DIGITAL PRODUCTS →
          </Link>
        </p>
        <p style={lineStyle}>{digitalLine}</p>
      </div>
      <div>
        <p style={{ margin: 0 }}>
          {merchandiseHref.startsWith("http") ? (
            <a href={merchandiseHref} style={doorStyle}>
              MERCHANDISE →
            </a>
          ) : (
            <Link href={merchandiseHref} style={doorStyle}>
              MERCHANDISE →
            </Link>
          )}
        </p>
        <p style={lineStyle}>{merchandiseLine}</p>
      </div>
      {showDebriefing && (
        <Link
          className="card linkcard"
          href="/profession/wellbeing"
          style={{ display: "block" }}
        >
          <span className="status">The Corner</span>
          <h3 style={{ marginTop: 8 }}>Mental Health Debriefing</h3>
          <p>
            Support and resources, gathered for first responders and the people
            who love them — the real lines and the real help, in one quiet
            place.
          </p>
          <p style={{ marginTop: 10, color: "var(--ember)", fontWeight: 700 }}>
            Open the Corner →
          </p>
        </Link>
      )}
    </div>
  );
}
