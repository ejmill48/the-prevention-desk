/**
 * The recorded tutor demo (spec §2.6): visitors get NO live AI — they get
 * this labeled recording of a real tutor exchange shape, built from a real
 * Desk sample question's own rationale. It is static content, clearly
 * labeled as a recording; the live tutor is a member feature that
 * switches on at launch (Gauntlet Runbook §12, F-4 tempered copy).
 *
 * WAYFINDING FORM (Oct 29, 2026 — Main's Charge 2, the Talk to
 * Dispatch page's interior conform under the Simple + Organized
 * law): the pitch stands in one breath, the tiers stand as their
 * own line, and the sample exchange stands BEHIND ITS DOOR — a
 * disclosure door the visitor opens — instead of printing as a
 * transcript wall on the face. The exchange itself is unchanged,
 * word for word, and stays labeled a recording. The account and
 * profile doors close the unit as clean doors. Beside this unit
 * on the homepage, the pricing strip and the crisis lines stand
 * untouched — they are not this component's to move.
 */
export default function TutorDemo() {
  return (
    <section id="tutor-demo">
      <p className="eyebrow">Talk to Dispatch</p>
      <h2>Meet the tutor that reads your runs</h2>
      <p className="lede" style={{ marginBottom: 10 }}>
        Every packet comes with a tutor that teaches only from the Desk&apos;s own questions,
        guides, and glossary — it shows the code section behind every answer wherever a code
        section governs, re-reads your Desk Check after each run, and speaks in pace, never
        promises.
      </p>
      <p style={{ marginBottom: 16 }}>
        Free members get a taste. Owners get a tutor for their exam. PLUS gets the full coach.
      </p>
      <details>
        <summary className="btn alt" style={{ cursor: "pointer" }}>
          ▶ Hear a sample exchange
        </summary>
        <div
          className="tutor-demo"
          aria-label="Recorded example of a tutor conversation"
          style={{ marginTop: 14 }}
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
      </details>
      <p style={{ marginTop: 14 }}>
        The live tutor switches on at launch — until then, the recorded demo and today&apos;s
        explained question are open to everyone.
      </p>
      <p style={{ marginTop: 14 }}>
        <a className="btn" href="/signup">
          Create a free account
        </a>{" "}
        <a className="btn alt" href="/profile#ask-the-desk">
          Members: Talk to Dispatch on your profile →
        </a>
      </p>
    </section>
  );
}
