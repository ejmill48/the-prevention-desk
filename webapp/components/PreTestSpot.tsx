/**
 * PreTestSpot — the pre-test spot behind every certification door
 * (Eric's direction, Nov 2, 2026, 07:41 PST, via Main: "Tools to
 * front. And protest behind each certification door. Alongside the
 * material we will be teaching." — "protest" reads as pre-test,
 * per the direction's own carried form).
 *
 * PLACEMENT ONLY. The pre-tests are not built — the idea is
 * documented with the Secretary — so the spot renders the Presence
 * Law's honest state: present on the face, named, still
 * completing. No test is wired, no questions are drawn, nothing
 * is scored, and the copy makes no readiness claims. The spot is
 * NOT the Diagnostic product, NOT the Free Section Check, and
 * carries no bank content — those are their own sequenced lines.
 *
 * One component, one form, on all ten cert faces: the six [slug]
 * template desks take it immediately after the #bank section (the
 * census of the areas the bank teaches); the two HazMat desks
 * after their #practice section (the same bank census, standalone
 * form); Driver/Operator after its certification explainer stack
 * (that desk carries no on-face bank section); Fire Officer I
 * after #standing (a reserved desk — its bank is in build — whose
 * spot stands in the same honest state as the desk itself). Every
 * desk's DoorRow carries the matching "#pretest" door, per the
 * DoorRow fragment contract.
 */
export default function PreTestSpot({
  certShort,
  tight = false,
}: {
  certShort: string;
  /** The standalone desks tighten their post-first sections with
   *  paddingTop: 0; the [slug] desks' bank-section rhythm is the
   *  plain section. One prop keeps the form identical otherwise. */
  tight?: boolean;
}) {
  return (
    <section id="pretest" style={tight ? { paddingTop: 0 } : undefined}>
      <h2>📝 The {certShort} pre-test</h2>
      <div className="card" style={{ marginTop: 16 }}>
        <p style={{ marginTop: 0 }}>
          A pre-test over the same sections the material on this desk
          teaches. It shows your weaknesses and strengths for each
          section — where the ground is solid, and where to lean in.
        </p>
        <p style={{ marginBottom: 0 }}>
          <b>Still completing.</b> The {certShort} pre-test is still
          being built. This is its spot — present and named, alongside
          the material it will measure — and it opens here when it is
          finished.
        </p>
      </div>
    </section>
  );
}
