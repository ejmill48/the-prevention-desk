/**
 * The recorded tutor demo, AS AN ARTIFACT (spec §2.6; form per
 * Eric's owner verdict, Oct 29, 2026, 20:39 PDT — "GET RID OF THE
 * TALKING TO DISPATCH" over the served page's printed pitch +
 * transcript).
 *
 * This is the sample exchange itself — a labeled recording of a
 * real tutor exchange shape, built from a real Desk sample
 * question's own rationale — and it lives ONLY behind the Dispatch
 * door: the signed-out drawer's face (components/HoverTutor.tsx)
 * is its one home. It is never printed on a page: no pitch around
 * it, no transcript in lines on any face a visitor lands on. A
 * visitor reaches it by opening the Dispatch door, the way every
 * Desk content spot is reached — behind its door.
 *
 * The exchange is word for word what the homepage unit carried
 * before the verdict; the verdict changed where it lives, not
 * what it says. Visitors get NO live AI — this recording, clearly
 * labeled, is the whole of the public demo.
 */
export default function TutorDemoRecording() {
  return (
    <div
      className="tutor-demo"
      role="group"
      aria-label="Recorded example of a tutor conversation"
    >
      <p className="tutor-tag">▶ Recording — a sample exchange, not a live chat</p>
      <div className="tutor-turn user">
        <p className="tutor-who">Student</p>
        <p>I keep missing the standpipe question — the one about when a Class I system is required.</p>
      </div>
      <div className="tutor-turn desk">
        <p className="tutor-who">🎓 Talk to Dispatch</p>
        <p>
          That one turns on a single number pair: <b>30 feet / 30 feet</b>. A Class I standpipe
          is required when the highest story&apos;s floor is more than 30 feet above the lowest
          level of fire department vehicle access — or the lowest story is more than 30 feet
          below it. The 25, 40, and 50-foot options are there to catch a guessed number; the
          rule itself protects firefighters from hand-laying hose up multiple floors or down
          into deep basements.
        </p>
        <p className="cite">Reference: 2021 IFC §905.3.1</p>
        <p>
          Your Tool Roll says <b>Close — one domain is dragging</b>, and this is the domain.
          Run the mixed drill on your profile and I&apos;ll re-read it with you.
        </p>
      </div>
      <div className="tutor-turn user">
        <p className="tutor-who">Student</p>
        <p>So will I pass?</p>
      </div>
      <div className="tutor-turn desk">
        <p className="tutor-who">🎓 Talk to Dispatch</p>
        <p>
          I don&apos;t predict outcomes — nobody honest can. What I can tell you is your pace:
          your last three runs average at the line, and one domain is holding you back. Fix the
          domain and the pace takes care of itself. Pace, not a promise.
        </p>
      </div>
    </div>
  );
}
