import type { Metadata } from "next";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import OralBoardRecorder from "@/components/OralBoardRecorder";

export const metadata: Metadata = {
  title: "Interviews — The Oral Board",
  alternates: { canonical: "/profile/success/interviews" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profile/success/interviews",
    locale: "en_US",
    title: "Interviews — The Oral Board",
    description: "The oral board, prepared like an exam: what panels score, an answer structure that works, question families with an original worked example, and a 12-prompt practice set with a self-scoring rubric.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Interviews — The Oral Board" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Interviews — The Oral Board",
    description: "The oral board, prepared like an exam: what panels score, an answer structure that works, question families with an original worked example, and a 12-prompt practice set with a self-scoring rubric.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Interviews — The Oral Board" }],
  },
  description:
    "The oral board, prepared like an exam: what panels score, an answer structure that works, question families with an original worked example, and a 12-prompt practice set with a self-scoring rubric.",
};

export default function InterviewsPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profile/success">Set Yourself Up for Success</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Interviews</span></li>
        </ol>
      </nav>
      <nav className="tabs" aria-label="Set Yourself Up for Success — pages">
        <Link className="tab" href="/profile/success">Set Up for Success</Link>
        <Link className="tab" href="/profile/success/hiring-road">The Road In</Link>
        <Link className="tab" href="/profile/success/interviews">Interviews</Link>
        <Link className="tab" href="/profile/success/resume">Resume</Link>
        <Link className="tab" href="/profile/success/watch-outs">Watch-Outs</Link>
        <Link className="tab" href="/profile/success/inspector-career">Inspector Careers</Link>
      </nav>
      <p>New to this section? <Link href="/profile/success">Start at the Success home</Link> — it maps the whole road in order.</p>
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🎤 Interviews — The Oral Board</h1>
        <p className="lede">
          The oral board is where the department stops reading your file and meets you. It is
          also the stage strong candidates lose by winging: the board is a scored performance
          with a knowable pattern, and it rewards preparation exactly like an exam does.
        </p>
      </section>
      {/* DoorRow (Organization Pass, Oct 21, 2026): the oral-board page's rooms get named doors (P12 pattern). */}
      <DoorRow
        label="On this page"
        doors={[
          { href: "#what-it-is", label: "What an oral board is" },
          { href: "#scoring", label: "What panels actually score" },
          { href: "#answer-structure", label: "An answer structure that works" },
          { href: "#question-families", label: "Question families" },
          { href: "#prepare", label: "Prepare like it matters" },
          { href: "#day-of", label: "Day of, and after" },
          { href: "#record", label: "Record an answer" },
          { href: "#practice-set", label: "The practice set" },
        ]}
      />
      <section id="what-it-is" style={{ paddingTop: 0 }}>
        <h2>What an oral board is</h2>
        <p>
          In the common pattern, you sit before a panel — typically officers from the
          department, sometimes a chief officer, sometimes an outside rater or HR
          representative — and answer a set of questions, the same core set every
          candidate gets, while the panel scores each answer against a rubric. Sessions often
          run twenty to forty minutes. There may be a scenario question, a writing sample, or a
          follow-up probe; formats vary by department, and your process letter will describe
          yours. What does not vary: the panel is comparing your answers to anchored scoring
          criteria, not to a feeling.
        </p>
      </section>
      <section id="scoring" style={{ paddingTop: 0 }}>
        <h2>What panels actually score</h2>
        <div className="cards">
          <article className="card"><h3>Communication</h3><p>Can you say a clear thing in order, at a length that respects the clock? Rambling reads as unclear thinking; one-word answers read as nothing to score.</p></article>
          <article className="card"><h3>Judgment</h3><p>Do your scenario answers protect life first, follow the chain, and stay inside policy — in that order? Panels listen for priorities, not heroics.</p></article>
          <article className="card"><h3>Motivation &amp; fit</h3><p>Do you know what this job — and this department — actually is? Generic answers (&quot;I like helping people&quot;) score at the floor; specific, researched answers score at the ceiling.</p></article>
          <article className="card"><h3>Ethics &amp; integrity</h3><p>When the story gets uncomfortable, do you shade it or own it? Panels are trained to hear the difference, and they have heard everything.</p></article>
          <article className="card"><h3>Composure</h3><p>The board is mildly stressful on purpose. Steady, organized, and human beats polished and brittle.</p></article>
        </div>
      </section>
      <section id="answer-structure" style={{ paddingTop: 0 }}>
        <h2>An answer structure that works</h2>
        <p>
          For experience and scenario questions, build every answer the same way:{" "}
          <b>Situation</b> — set the scene in two sentences. <b>Reasoning</b> — what
          you considered and why; this is where judgment shows. <b>Outcome</b> — what
          happened, plainly. <b>What you learned</b> — the takeaway you still use.
          Reasoning is the section candidates skip and the section panels pay for.
        </p>
        <article className="card">
          <span className="status">Worked example — original</span>
          <h3>&quot;A coworker is cutting corners on a task you share.&quot;</h3>
          <p>
            <b>Situation:</b> &quot;On a warehouse crew, my partner started skipping the second
            check on outbound pallets to keep our numbers up.&quot; <b>Reasoning:</b> &quot;I
            figured he wasn&apos;t trying to hurt anyone — the quota was real. But a
            missed check is how a wrong pallet ships, and if I saw it and said nothing, it was
            mine too.&quot; <b>Outcome:</b> &quot;I talked to him first, on break, just us:
            told him what I&apos;d noticed and that I wasn&apos;t comfortable signing off on
            unchecked work. He pushed back for a day, then started running the checks —
            and I started double-checking alongside him so the pace didn&apos;t fall on him
            alone.&quot; <b>Learned:</b> &quot;Handle it at the lowest level first, privately,
            and share the cost of doing it right. If it hadn&apos;t stopped, I&apos;d have
            taken it to our lead — that&apos;s what the chain is for.&quot;
          </p>
          <p>
            Notice what the panel hears: life-and-safety instinct translated to their world,
            loyalty aimed at the standard rather than the shortcut, and escalation held in
            reserve — named, not threatened.
          </p>
        </article>
      </section>
      <section id="question-families" style={{ paddingTop: 0 }}>
        <h2>Question families</h2>
        <p>
          Departments write their own questions, and no honest page can give you theirs —
          anyone selling a department&apos;s &quot;real&quot; board questions is selling
          something they shouldn&apos;t have. What travels is the <b>families</b>: motivation,
          preparation, teamwork, conflict, ethics, judgment under pressure, community contact,
          learning from failure, and fit. Every board draws from these; the practice set below
          is written to the families, in the Desk&apos;s own words.
        </p>
      </section>
      <section id="prepare" style={{ paddingTop: 0 }}>
        <h2>Prepare like it matters</h2>
        <p>
          Research the department the way you&apos;d want a candidate to research yours: its
          stations, its call mix, its community, its recent news. Where the department allows
          it, a station visit or ride-along teaches you the culture no website carries —
          ask permission, bring nothing but questions, and be the guest who notices everything
          and presumes nothing. Then practice out loud: answers live in the mouth, not on the
          page. Record yourself; the first honest playback teaches more than ten silent
          re-reads.
        </p>
      </section>
      <section id="day-of" style={{ paddingTop: 0 }}>
        <h2>Day of, and after</h2>
        <p>
          Arrive early, dressed to the standard the department models, with copies of your
          documents and nothing to prove but yourself. Answer the question asked — not
          the one you rehearsed — and when you don&apos;t know, say so and reason out
          loud; panels score honest reasoning over bluffing every time. Afterward: thank the
          panel, write down every question you were asked while it&apos;s fresh (your notes
          are next wave&apos;s training plan), and let the result come when it comes. A list
          position is information, not a verdict on your worth.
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
          The page above says it plainly: record yourself; the first honest playback teaches
          more than ten silent re-reads. This is that recorder, inside your portal. Your
          recordings live on your Interview History shelf in{" "}
          <Link href="/profile#professional-record">My Career</Link> — playback there is
          in-portal only, and coaching, when it runs, reads the transcript you correct: the
          words, never the voice.
        </p>
        <OralBoardRecorder />
      </section>
      <section id="practice-set" tabIndex={-1} style={{ paddingTop: 0 }}>
        <h2>The practice set — original prompts, scored by you</h2>
        <p>
          Work these out loud, timed, on the structure above. These are the Desk&apos;s
          original practice prompts written to the common question families — not any
          department&apos;s actual questions.
        </p>
        <div className="cards">
          <article className="card"><span className="status">Prompt 1 · Why this work?</span><h3>Tell us why you want to be a firefighter with this department.</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 2 · Preparation</span><h3>What have you done to prepare yourself for this job — not the test, the job?</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 3 · Teamwork</span><h3>Tell us about a time you had to work with someone difficult. What did you do?</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 4 · Conflict</span><h3>A coworker is cutting corners on a task you share. Walk us through your response.</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 5 · Ethics</span><h3>You see a crew member take something small from a scene. What do you do?</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 6 · Judgment</span><h3>Tell us about a time you made a mistake at work. How did you handle it?</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 7 · Community</span><h3>A resident is angry about a noise complaint your crew handled. You’re the one at the door. Go.</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 8 · Composure</span><h3>Tell us about the highest-pressure situation you’ve been in. What carried you through it?</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 9 · Learning</span><h3>What’s the hardest feedback you’ve ever received, and what did you do with it?</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 10 · Fit</span><h3>Why this department, specifically — not any department?</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 11 · Service</span><h3>What does public service mean to you, in practice, on an ordinary Tuesday?</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
          <article className="card"><span className="status">Prompt 12 · The closer</span><h3>Is there anything you’d like to add that we haven’t asked about?</h3><p>Answer out loud, on the structure. Two minutes is a long time when you’re talking — practice to the clock.</p></article>
        </div>
        <article className="card" style={{ marginTop: 18 }}>
          <span className="status">Self-scoring rubric</span>
          <h3>Score each answer 1–4</h3>
          <p><b>Structure (1–4):</b> 1 = wanders or truncates · 2 = has a point, no order · 3 = situation → reasoning → outcome, in order · 4 = all four parts, tight, inside two minutes.</p>
          <p><b>Reasoning (1–4):</b> 1 = conclusions only · 2 = one consideration named · 3 = priorities in the right order (people, policy, chain) · 4 = priorities right and the alternative considered out loud.</p>
          <p><b>Specificity (1–4):</b> 1 = could be anyone, anywhere · 2 = a real story, vaguely told · 3 = concrete detail that proves it happened · 4 = concrete, and tied to this department or this job.</p>
          <p><b>Ownership (1–4):</b> 1 = blame travels outward · 2 = mistakes mentioned, minimized · 3 = your part owned plainly · 4 = owned, and the change since is visible.</p>
          <p>Total under 10 on any prompt: rework it before the board. 13–16: board-ready. Re-run your weakest two prompts in a week — spaced reps are the whole game, here as on the written exam.</p>
        </article>
      </section>
    </>
  );
}
