import PreTest from "@/components/PreTest";
import { toPublicSet } from "@/lib/questions";
import { isPretestServedTrack, pretestDraw, pretestTerms } from "@/lib/pretest";
import type { PretestTrack } from "@/lib/types";

/**
 * PreTestSpot — the pre-test spot behind every certification door
 * (Eric's direction, Nov 2, 2026, 07:41 PST, via Main: "Tools to
 * front. And protest behind each certification door. Alongside the
 * material we will be teaching." — "protest" reads as pre-test,
 * per the direction's own carried form).
 *
 * PLACEMENT, THEN THE STEP (Pre-Test Step build, Nov 11, 2026 —
 * the cure for QA's Completeness Census headline #1: the
 * pre-test step worked NOWHERE, all ten doors carrying this
 * spot's identical withheld face). As placed Nov 2, the spot
 * rendered the Presence Law's honest state: present on the
 * face, named, still completing. The build gives the spot its
 * step, in the one mechanism (lib/pretest.ts): when a seat
 * passes its track and the track's door stands SERVED in the
 * track table, the spot renders the working pre-test — ten
 * questions drawn from that track's own bank, graded on the
 * server, read back by section with the door onward. Where no
 * track is passed — or the door stands withheld by ruling —
 * the spot renders the withheld face below, byte for byte the
 * face it has always rendered: HazMat Technician's seat
 * passes no track, and its door keeps its withheld form whole
 * until that door opens on its own act. Fire Officer I's seat
 * stood in that posture until Nov 12, 2026, when its door
 * opened on its own act (Eric's SME pass, PLI's fact-grain
 * half discharged by its pre-test grade) and its seat began
 * passing the track. The spot is NOT the Diagnostic product, NOT the
 * Free Section Check — those are their own sequenced lines.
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
export default function PreTestSpot(
  props: {
    certShort: string;
    /** The standalone desks tighten their post-first sections with
     *  paddingTop: 0; the [slug] desks' bank-section rhythm is the
     *  plain section. One prop keeps the form identical otherwise. */
    tight?: boolean;
  } & (
    | { track?: undefined; nextHref?: undefined; nextLabel?: undefined }
    | { track: PretestTrack; nextHref: string; nextLabel: string }
  ),
) {
  const { certShort, tight = false } = props;

  if (props.track && isPretestServedTrack(props.track)) {
    const terms = pretestTerms(props.track);
    return (
      <section id="pretest" style={tight ? { paddingTop: 0 } : undefined}>
        <h2>📝 The {certShort} pre-test</h2>
        <div className="card" style={{ marginTop: 16 }}>
          <p style={{ marginTop: 0, marginBottom: 0 }}>
            A pre-test over the same sections the material on this desk
            teaches. It shows your weaknesses and strengths for each
            section — where the ground is solid, and where to lean in.
          </p>
        </div>
        <PreTest
          track={props.track}
          certShort={certShort}
          questions={toPublicSet(pretestDraw(props.track))}
          population={terms.population}
          bankSize={terms.bankSize}
          domainCount={terms.domains}
          nextHref={props.nextHref}
          nextLabel={props.nextLabel}
        />
      </section>
    );
  }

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
          <b>Still completing</b> — the {certShort} pre-test opens here
          when it is finished.
        </p>
      </div>
    </section>
  );
}
