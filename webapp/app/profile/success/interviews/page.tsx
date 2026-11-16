import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import OneWayRecorder from "@/components/OneWayRecorder";
import OralBoardRecorder from "@/components/OralBoardRecorder";

export const metadata: Metadata = {
  title: "Interviews — The Oral Board",
  alternates: { canonical: "/profile/success/interviews" },
  openGraph: {
    title: "Interviews — The Oral Board",
    description: "The oral board, prepared like an exam: what panels score, an answer structure that works, question families with an original worked example, and a 12-prompt practice set with a self-scoring rubric.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Interviews — The Oral Board" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interviews — The Oral Board",
    description: "The oral board, prepared like an exam: what panels score, an answer structure that works, question families with an original worked example, and a 12-prompt practice set with a self-scoring rubric.",
    images: ["/og-image.png"],
  },
  description:
    "The oral board, prepared like an exam: what panels score, an answer structure that works, question families with an original worked example, and a 12-prompt practice set with a self-scoring rubric.",
};

export default function InterviewsPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        <Link href="/profession">The Profession</Link> ›{" "}
        <Link href="/profile/success">Set Yourself Up for Success</Link> › <span aria-current="page">Interviews</span></p>
      </nav>
      <nav className="tabs" aria-label="Set Yourself Up for Success — pages">
        <Link className="tab" href="/profile/success">Set Up for Success</Link>
        <Link className="tab" href="/profile/success/hiring-road">The Road In</Link>
        <Link className="tab" href="/profile/success/interviews">Interviews</Link>
        <Link className="tab" href="/profile/success/resume">Resume</Link>
        <Link className="tab" href="/profile/success/watch-outs">Watch-Outs</Link>
        <Link className="tab" href="/profile/success/inspector-career">Inspector Careers</Link>
      </nav>
      <p>New to this section? <Link className="ob-doorlink" href="/profile/success">Start at the Success home</Link> — it maps the whole road in order.</p>
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🎤 Interviews — The Oral Board</h1>
        <p className="lede">
          The oral board is where the department stops reading your file and meets you.
          Plenty of strong candidates lose this stage by winging it. Don&apos;t. The board
          scores you against a pattern — and the pattern can be learned, the same way an
          exam can.
        </p>
      </section>
      {/* Anchor slot (Picture Plan Item 1 — CD Treatment Supply Pack #1,
          Oct 30, 2026): one photographic band at the head of this surface,
          21:9, full content width, above all criteria content, with the
          Career Passport emblem as the section mark at the band's
          foot-left. The panel-setting capture is Presented-Imagery Census
          gap #1 (hunt open — free/public-domain channels); until a
          verified capture seats, the band ships Presence-Honest: present,
          marked still completing — never a generated stand-in, never an
          empty hole. Eric's defect-#6 pick landed Oct 30, 2026 —
          Scorecard + Card Deck; the criteria and practice-set
          restructure is the build in this same file, below. */}
      <figure className="ob-anchor">
        <div className="ob-anchor-state">
          <p><strong>Still completing.</strong></p>
          <p>
            A photograph of a real board seats in this band — a panel, a
            table, a candidate across from them. It is being sourced from
            public-domain photography now. Until a verified capture lands,
            the band holds its place honestly. No stand-in.
          </p>
        </div>
        <picture>
          <source
            type="image/webp"
            srcSet="/brand/passport-door-480.webp 480w, /brand/passport-door-768.webp 768w, /brand/passport-door-1024.webp 1024w, /brand/passport-door.webp 1600w"
            sizes="72px"
          />
          <img className="ob-anchor-mark" src="/brand/passport-door.png" alt="Career Passport stage mark — the open door" width={1600} height={1600} />
        </picture>
      </figure>
      {/* DoorRow (Organization Pass, Oct 21, 2026): the oral-board page's rooms get named doors (P12 pattern). */}
      <DoorRow
        label="The oral board rooms"
        doors={[
          { href: "#what-it-is", label: "What an oral board is" },
          { href: "#scoring", label: "What panels actually score" },
          { href: "#answer-structure", label: "An answer structure that works" },
          { href: "#question-families", label: "Question families" },
          { href: "#prepare", label: "Prepare like it matters" },
          { href: "#day-of", label: "Day of, and after" },
          { href: "#record", label: "Record an answer" },
          { href: "#one-way", label: "The recorded one-way interview" },
          { href: "#practice-set", label: "The practice set" },
          { href: "#beat-the-board", label: "Beat the Board — the ladder" },
        ]}
      />
      <section id="what-it-is" style={{ paddingTop: 0 }}>
        <h2>What an oral board is</h2>
        <p>
          You sit in front of a panel. Usually officers from the department — sometimes a
          chief, sometimes an outside rater or someone from HR. They ask every candidate
          the same core questions, and they score each answer against a rubric. Most boards
          run twenty to forty minutes. You might get a scenario question, a writing sample,
          or a follow-up probe. Every department runs it a little differently — your
          process letter spells out yours. One thing never changes: the panel scores your
          answers against set criteria. Not a gut feeling.
        </p>
      </section>
      <section id="scoring" style={{ paddingTop: 0 }}>
        <h2>What panels actually score</h2>
        {/* Defect #6 build (Eric's pick, Oct 30, 2026): the criteria as a
            SCORECARD — one scored row per criterion, its one-line read
            verbatim from the wording-sweep cure, and the panel's
            three-state scale printed on the row (Below · Meets ·
            Stands out, the top state visually distinct). No new copy:
            the rows re-form the cured lines; the scale states are the
            raters' own. The self-scoring scorecard stands with the
            practice set below, where it is used. */}
        <div className="ob-scorecard">
          <article className="ob-sc-row">
            <div className="ob-sc-head"><span className="ob-sc-num">1</span><h3>Communication</h3></div>
            <p className="ob-sc-read">Can you say one clear thing, in order, without running long? Ramble, and the panel hears muddy thinking. Answer in one word, and there&apos;s nothing to score.</p>
            <div className="ob-sc-scale" aria-label="The panel's scale: below, meets, stands out">
              <span className="ob-sc-state">Below</span>
              <span className="ob-sc-state is-meets">Meets</span>
              <span className="ob-sc-state is-stands">Stands out</span>
            </div>
          </article>
          <article className="ob-sc-row">
            <div className="ob-sc-head"><span className="ob-sc-num">2</span><h3>Judgment</h3></div>
            <p className="ob-sc-read">In your scenario answers, what comes first? Life, then the chain of command, then policy — in that order. The panel listens for priorities, not heroics.</p>
            <div className="ob-sc-scale" aria-label="The panel's scale: below, meets, stands out">
              <span className="ob-sc-state">Below</span>
              <span className="ob-sc-state is-meets">Meets</span>
              <span className="ob-sc-state is-stands">Stands out</span>
            </div>
          </article>
          <article className="ob-sc-row">
            <div className="ob-sc-head"><span className="ob-sc-num">3</span><h3>Motivation &amp; fit</h3></div>
            <p className="ob-sc-read">Do you actually know this job — and this department? &quot;I like helping people&quot; scores at the floor. Specific answers — the kind you can only give if you did your homework — score at the top.</p>
            <div className="ob-sc-scale" aria-label="The panel's scale: below, meets, stands out">
              <span className="ob-sc-state">Below</span>
              <span className="ob-sc-state is-meets">Meets</span>
              <span className="ob-sc-state is-stands">Stands out</span>
            </div>
          </article>
          <article className="ob-sc-row">
            <div className="ob-sc-head"><span className="ob-sc-num">4</span><h3>Ethics &amp; integrity</h3></div>
            <p className="ob-sc-read">When a story gets uncomfortable, do you shade it — or own it? Panels are trained to hear the difference. And they&apos;ve heard everything.</p>
            <div className="ob-sc-scale" aria-label="The panel's scale: below, meets, stands out">
              <span className="ob-sc-state">Below</span>
              <span className="ob-sc-state is-meets">Meets</span>
              <span className="ob-sc-state is-stands">Stands out</span>
            </div>
          </article>
          <article className="ob-sc-row">
            <div className="ob-sc-head"><span className="ob-sc-num">5</span><h3>Composure</h3></div>
            <p className="ob-sc-read">The board is a little stressful on purpose. Steady, organized, human — that beats polished and brittle.</p>
            <div className="ob-sc-scale" aria-label="The panel's scale: below, meets, stands out">
              <span className="ob-sc-state">Below</span>
              <span className="ob-sc-state is-meets">Meets</span>
              <span className="ob-sc-state is-stands">Stands out</span>
            </div>
          </article>
        </div>
      </section>
      <section id="answer-structure" style={{ paddingTop: 0 }}>
        <h2>An answer structure that works</h2>
        <p>
          For experience and scenario questions, build every answer the same way:{" "}
          <b>Situation</b> — set the scene in two sentences. <b>Reasoning</b> — what
          you considered and why; this is where judgment shows. <b>Outcome</b> — what
          happened, plainly. <b>What you learned</b> — the takeaway you still use.
          Reasoning is the part candidates skip. It&apos;s also the part panels pay for.
        </p>
        <article className="card">
          <span className="status">Worked example — original</span>
          <h3>&quot;A coworker is cutting corners on a task you share.&quot;</h3>
          <p>
            <b>Situation:</b> &quot;On a warehouse crew, my partner started skipping the second
            check on outbound pallets to keep our numbers up.&quot; </p><p><b>Reasoning:</b> &quot;I
            figured he wasn&apos;t trying to hurt anyone — the quota was real. But a
            missed check is how a wrong pallet ships, and if I saw it and said nothing, it was
            mine too.&quot; </p><p><b>Outcome:</b> &quot;I talked to him first, on break, just us:
            told him what I&apos;d noticed and that I wasn&apos;t comfortable signing off on
            unchecked work. He pushed back for a day, then started running the checks —
            and I started double-checking alongside him so the pace didn&apos;t fall on him
            alone.&quot; </p><p><b>Learned:</b> &quot;Handle it at the lowest level first, privately,
            and share the cost of doing it right. If it hadn&apos;t stopped, I&apos;d have
            taken it to our lead — that&apos;s what the chain is for.&quot;
          </p>
          <p>
            Notice what the panel hears. Safety first, said in words their world uses.
            Loyalty points at the standard, not the shortcut. And escalation stays in
            reserve — named, not threatened.
          </p>
        </article>
      </section>
      <section id="question-families" style={{ paddingTop: 0 }}>
        <h2>Question families</h2>
        <p>
          Every department writes its own questions. No honest page can give you theirs —
          and anyone selling a department&apos;s &quot;real&quot; questions is selling
          something they shouldn&apos;t have. What travels from board to board is the{" "}
          <b>families</b>: motivation, preparation, teamwork, conflict, ethics, judgment
          under pressure, community contact, learning from failure, and fit. Every board
          pulls from these. The practice set below is written to the families, in the
          Desk&apos;s own words.
        </p>
      </section>
      <section id="prepare" style={{ paddingTop: 0 }}>
        <h2>Prepare like it matters</h2>
        <p>
          Research the department the way you&apos;d want a candidate to research yours.
          Its stations. Its call mix. Its community. Its recent news. If the department
          allows it, visit a station or ride along — that&apos;s where you learn the
          culture no website carries. Ask permission. Bring questions, nothing else.
          Notice everything; presume nothing. Then practice out loud. Answers live in the
          mouth, not on the page. Record yourself — the first honest playback teaches more
          than ten silent re-reads.
        </p>
      </section>
      <section id="day-of" style={{ paddingTop: 0 }}>
        <h2>Day of, and after</h2>
        <p>
          Arrive early. Dress to the standard the department sets. Bring copies of your
          documents — and nothing to prove but yourself. Answer the question they asked,
          not the one you rehearsed. Don&apos;t know? Say so, and reason out loud. Panels
          score honest reasoning over a bluff every time. Afterward, thank the panel. Then
          write down every question while it&apos;s fresh — those notes are your training
          plan for the next round. And let the result come when it comes. A spot on the
          list is information, not a verdict on your worth.
        </p>
      </section>
      {/* Recorded practice (AI Oral Board, practice door; D-OB-1,
          Oct 27, 2026): the recorded mode beside the text practice
          set. The component carries the whole flow — consent gate
          before the microphone exists, the question spoken and
          shown, in-browser recording, hear-yourself-first playback,
          on-device transcription, the correction step, and the
          save to the Interview History shelf in My Career. */}
      <section id="record" style={{ paddingTop: 0 }}>
        <h2>Record an answer — hear yourself, in your own words</h2>
        <p>
          This is the recorder, inside your portal. Record an answer, hear yourself back,
          fix the transcript. Your recordings live on your Interview History shelf in{" "}
          <Link className="ob-doorlink" href="/profile#professional-record">My Career</Link>. Playback stays inside
          the portal. And coaching, when it runs, reads the transcript you correct — the
          words, never the voice.
        </p>
        <OralBoardRecorder />
      </section>
      {/* The recorded one-way interview (A2 build, Oct 31, 2026):
          the stage named as a stage, plus its prep form. The copy
          carries R&I's brief provenance discipline — documented
          stage (the NTN pre-recorded interview), details set by
          the vendor and the posting, nothing taught as universal.
          The form component carries the fixture/gate posture. */}
      <section id="one-way" style={{ paddingTop: 0 }}>
        <h2>The recorded one-way interview — a stage of its own</h2>
        <p>
          Some processes now put a camera where the first panel used to be. Before any
          live board, the posting routes you to a testing vendor&apos;s{" "}
          <b>pre-recorded online interview</b>: the National Testing Network&apos;s is
          the documented form — roughly fifteen minutes in total, recorded, with the
          recording kept valid for a year. One department&apos;s published version runs
          five questions at two minutes each; another runs six questions. The details —
          question count, window, whether a retake exists — are set by the vendor and
          the department. Your posting tells you whether your process uses it.
        </p>
        <p>
          What does not vary is the shape, and the shape is what preparation has to
          change for. There is no panel in the room and no reaction to read. There is
          no follow-up question to rescue a thin answer, and no probe to tell you which
          joint was weak. Each answer is one fixed window — when it closes, the answer
          is whatever you said inside it — and the recording is scored later, by raters
          who never met you. Candidates prepare for the conversation and walk into a
          form instead. Prepare for the form: answers built to land inside two
          minutes, closings that stand without being asked for, and the steadiness to
          talk to a lens the way you would talk to a person.
        </p>
        <OneWayRecorder />
      </section>
      <section id="practice-set" style={{ paddingTop: 0 }}>
        <h2>The practice set — original prompts, scored by you</h2>
        <p>
          Work these out loud, timed, on the structure above. These are the Desk&apos;s
          original practice prompts written to the common question families — not any
          department&apos;s actual questions. Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.
        </p>
        {/* Defect #6 build (Eric's pick, Oct 30, 2026): the practice
            set as a CARD DECK — one question per card, worked in order.
            Every prompt is the frozen text verbatim; all twelve cards
            stand in document order (scroll or swipe — nothing is gated
            behind a gesture; the next card peeks as the deck's cue). */}
        <div className="ob-deck" aria-label="The practice set — a deck of twelve prompt cards">
          <article className="ob-deck-card"><span className="status">Prompt 1 · Why this work?</span><h3>Tell us why you want to be a firefighter with this department.</h3><span className="ob-deck-pos">Card 1 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 2 · Preparation</span><h3>What have you done to prepare yourself for this job — not the test, the job?</h3><span className="ob-deck-pos">Card 2 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 3 · Teamwork</span><h3>Tell us about a time you had to work with someone difficult. What did you do?</h3><span className="ob-deck-pos">Card 3 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 4 · Conflict</span><h3>A coworker is cutting corners on a task you share. Walk us through your response.</h3><span className="ob-deck-pos">Card 4 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 5 · Ethics</span><h3>You see a crew member take something small from a scene. What do you do?</h3><span className="ob-deck-pos">Card 5 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 6 · Judgment</span><h3>Tell us about a time you made a mistake at work. How did you handle it?</h3><span className="ob-deck-pos">Card 6 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 7 · Community</span><h3>A resident is angry about a noise complaint your crew handled. You’re the one at the door. Go.</h3><span className="ob-deck-pos">Card 7 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 8 · Composure</span><h3>Tell us about the highest-pressure situation you’ve been in. What carried you through it?</h3><span className="ob-deck-pos">Card 8 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 9 · Learning</span><h3>What’s the hardest feedback you’ve ever received, and what did you do with it?</h3><span className="ob-deck-pos">Card 9 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 10 · Fit</span><h3>Why this department, specifically — not any department?</h3><span className="ob-deck-pos">Card 10 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 11 · Service</span><h3>What does public service mean to you, in practice, on an ordinary Tuesday?</h3><span className="ob-deck-pos">Card 11 of 12</span></article>
          <article className="ob-deck-card"><span className="status">Prompt 12 · The closer</span><h3>Is there anything you’d like to add that we haven’t asked about?</h3><span className="ob-deck-pos">Card 12 of 12</span></article>
        </div>
        <article className="card" style={{ marginTop: 18 }}>
          <span className="status">Self-scoring rubric</span>
          <h3>Score each answer 1–4</h3>
          {/* Defect #6 build: the rubric in its native shape — a
              scorecard grid. Rows are the four dimensions, columns the
              1–4 scale; every cell is the existing anchor text verbatim,
              split only at its own separators. Nothing reworded. */}
          <div className="ob-rubric-wrap">
            <table className="ob-rubric" aria-label="Self-scoring rubric — four dimensions, each scored 1 to 4">
              <thead>
                <tr><th scope="col"><span className="ob-rb-blank">Dimension</span></th><th scope="col">1</th><th scope="col">2</th><th scope="col">3</th><th scope="col">4</th></tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Structure</th>
                  <td>wanders or quits early</td>
                  <td>has a point, no order</td>
                  <td>situation → reasoning → outcome, in order</td>
                  <td className="is-top">all four parts, tight, inside two minutes.</td>
                </tr>
                <tr>
                  <th scope="row">Reasoning</th>
                  <td>conclusions only</td>
                  <td>one consideration named</td>
                  <td>priorities in the right order (people, chain, policy)</td>
                  <td className="is-top">priorities right and the alternative considered out loud.</td>
                </tr>
                <tr>
                  <th scope="row">Specificity</th>
                  <td>could be anyone, anywhere</td>
                  <td>a real story, vaguely told</td>
                  <td>concrete detail that proves it happened</td>
                  <td className="is-top">concrete, and tied to this department or this job.</td>
                </tr>
                <tr>
                  <th scope="row">Ownership</th>
                  <td>blame travels outward</td>
                  <td>mistakes mentioned, minimized</td>
                  <td>your part owned plainly</td>
                  <td className="is-top">owned, and the change since is visible.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>Total under 10 on any prompt: rework it before the board. 13–16: board-ready. Re-run your weakest two prompts in a week — spaced reps are the whole game, here as on the written exam.</p>
        </article>
      </section>

      <section id="beat-the-board" style={{ paddingTop: 0 }}>
        <h2>🥊 Beat the Board — the oral-board ladder</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          One board question, three rungs. Rung 1: the plain ask. Rung 2: a
          probe at the weakest joint of your answer. Rung 3: the curveball.
          Beat the Board builds on the practice on this page. It scores your
          structure and your composure — never your accent, your pitch, or how
          you speak.
        </p>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          <strong>The ladder stands in its own room.</strong>{" "}
          <Link className="ob-doorlink" href="/profile/success/interviews/beat-the-board">Climb Beat the Board</Link>{" "}
          — members climb fixture boards there today, against a scripted
          panel. The authored question sets take the Desk&apos;s accuracy
          pass before they load, exactly as this section promised while
          the ladder was in build.
        </p>
      </section>
    </>
  );
}
