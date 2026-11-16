import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import WellbeingDoorSync from "@/components/WellbeingDoorSync";

/**
 * W7 — When a Brother or Sister Is Struggling (Stage 1 test build,
 * D-5, Oct 22, 2026). The bystander page, authored to IA spec §B2 W7
 * under 988/AFSP safe-messaging discipline: no method descriptions,
 * no sensational language, resources stated plainly and early. The
 * one clinical-adjacent claim on the page — that asking directly
 * about suicide does not plant the idea — is AFSP's published claim,
 * verified at authoring (Oct 22, 2026) against AFSP's published
 * guidance, and attributed to it on the page.
 *
 * Standing rule printed on the page: the reader connects, never
 * evaluates risk. TEST ENVIRONMENT ONLY; publication requires
 * Eric's Gate 1 pass (W7 is reviewed with W3, as a pair).
 */
export const metadata: Metadata = {
  title: "When a Brother or Sister Is Struggling",
  alternates: { canonical: "/profession/wellbeing/helping-a-brother" },
  openGraph: {
    title: "When a Brother or Sister Is Struggling",
    description: "The bystander page: noticing the change, starting the conversation, asking the direct question the way 988 and AFSP guidance describes, and connecting them to help — you connect, you don't evaluate.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "When a Brother or Sister Is Struggling" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "When a Brother or Sister Is Struggling",
    description: "The bystander page: noticing the change, starting the conversation, asking the direct question the way 988 and AFSP guidance describes, and connecting them to help — you connect, you don't evaluate.",
    images: ["/og-image.png"],
  },
  description:
    "The bystander page: noticing the change, starting the conversation, asking the direct question the way 988 and AFSP guidance describes, and connecting them to help — you connect, you don't evaluate.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. In crisis, call or text 988 (Suicide & Crisis Lifeline, US) — free, confidential, 24/7. You can also text HOME to 741741 (Crisis Text Line).";

export default function HelpingABrotherPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/profession">The Profession</Link> ›{" "}
          <Link href="/profession/wellbeing">Mental Health Debriefing</Link> ›{" "}
          <span aria-current="page">Brother/Sister</span>
        </p>
      </nav>
      <WellbeingTabs />
      <WellbeingDoorSync />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>
          🤝 When a Brother or Sister Is Struggling
        </h1>
        <p className="lede">
          <b>{FRAMING}</b>
        </p>
        <p>
          This page is for the person who noticed. Its whole method fits in one line:{" "}
          <b>you connect — you don&apos;t evaluate.</b> Nothing here asks you to judge how
          much risk someone is in, and you should not try. Your job is smaller and it is
          enough: notice, ask, listen, and walk them to the people whose work it is.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-helping-a-brother">
          <summary>
            <h2 style={{ margin: 0 }}>Noticing</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            It usually isn&apos;t a dramatic moment. It&apos;s a change from that
            person&apos;s normal, seen from across the bay or across the kitchen table:
            the reliable one getting sloppy, the funny one gone quiet, the steady one
            snapping, someone pulling out of the crew&apos;s life — skipping the meals,
            the workouts, the group chat.{" "}
            <Link href="/profession/wellbeing/job-and-mind">The Job and Your Mind</Link>{" "}
            carries the fuller list; here it is enough to say that a change you can
            describe is a change worth acting on. You do not need to be sure. Noticing
            plus uncertainty is exactly the state this page is written for.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-helping-a-brother">
          <summary>
            <h2 style={{ margin: 0 }}>Starting the conversation</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Private, unhurried, and soon — those three matter more than polish. The
            published guidance from AFSP&apos;s conversation resources comes down to:
            open with care and a plain observation, then listen more than you talk.
            Literal openers, usable exactly as written:
          </p>
          <p>
            <i>
              &quot;You&apos;ve seemed different the last few shifts, and I wanted to ask how
              you&apos;re actually doing.&quot;
            </i>
          </p>
          <p>
            <i>
              &quot;I&apos;ve noticed you&apos;ve gone quiet lately. I&apos;m not going
              anywhere — what&apos;s been going on?&quot;
            </i>
          </p>
          <p>
            What not to say, from the same guidance: don&apos;t debate the value of
            life, don&apos;t minimize what they&apos;re carrying (&quot;others have it
            worse&quot; has never once helped), don&apos;t use guilt — not &quot;think of your
            family&quot; — and don&apos;t build judgment into the question. Let them talk.
            Let silences be silences. You are opening a door, not winning an argument.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-helping-a-brother">
          <summary>
            <h2 style={{ margin: 0 }}>Asking the direct question</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            If what you&apos;re hearing worries you — if suicide is anywhere in the
            picture — ask it directly and plainly: <b>&quot;Are you thinking about
            suicide?&quot;</b> People hesitate because they fear putting the idea in
            someone&apos;s head. That fear is answered in AFSP&apos;s published
            guidance, and the answer is no: asking directly will not put the idea in
            their head or push them into action — and often, they&apos;ll be relieved
            someone cares enough to hear about it, and that someone else said the word
            first. Ask without a verdict folded into the wording — not &quot;you&apos;re not
            thinking of doing something stupid, are you?&quot; — and then listen to the
            answer without flinching from it.
          </p>
          <p>
            Whatever the answer is, your next move is the same, and it is not
            assessment: connect them, below. You are not the person who decides how
            serious it is. Trained people are — and reaching them is a phone call, not
            a judgment call.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <article className="card">
          <h2>Connecting them</h2>
          <p>
            The concrete moves: offer to walk with them to your peer support team — in
            person beats a phone number handed over. Offer to sit with them while they
            call your EAP, or 988. And know this, from the 988 Lifeline&apos;s own
            page for helping someone else: <b>you can call or text 988 yourself</b>,
            about someone you&apos;re worried about, and a counselor will help you
            figure out how to help them. You do not have to carry the figuring-out
            alone either.
          </p>
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}>
            In crisis, call or text <b><a href="tel:988">988</a></b> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7 ·{" "}
            <b>Responder Health</b> — <b><a href="tel:+12532433701">(253) 243-3701</a></b>,
            staffed by first responders · the full set, full-size, is on{" "}
            <Link href="/profession/wellbeing/help-now">Help Now</Link>.
          </p>
          <p>
            <b>If you believe someone is in immediate danger, call 911.</b> Plainly:
            that is the move, ahead of every other consideration on this page.
          </p>
        </article>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-helping-a-brother">
          <summary>
            <h2 style={{ margin: 0 }}>After</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Check back in — the next shift, the next week, after the appointment they
            mentioned. Follow-up is where most of the value is, because it proves the
            first conversation wasn&apos;t an incident. Keep what they told you where
            they told it: in confidence, shared only with the people they choose or
            where safety requires it.
          </p>
          <p>
            And the supporter needs support too — that is not a slogan, it is in the
            988 Lifeline&apos;s own guidance for people helping someone else: supporting
            a person through a difficult time can bring up difficult emotions of your
            own, and reaching out for support yourself is the recommended move. Your
            doors are the same ones: the{" "}
            <Link href="/profession/wellbeing/support-systems">Support Systems</Link>{" "}
            page maps peer support, CISM, EAPs, and chaplains, and every one of them
            counts the person who helped as someone they also serve.
          </p>
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            Sources: 988 Suicide &amp; Crisis Lifeline — Help Someone Else
            (988lifeline.org/help-someone-else) · American Foundation for Suicide
            Prevention, conversation guidance (afsp.org) · IAFF peer-support
            materials (iaff.org/behavioral-health).
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <p>
          This corner is support and resources — not therapy, diagnosis, or medical
          advice. In crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7. You can also text <b>HOME to 741741</b> (Crisis Text Line).
        </p>
      </section>
    </>
  );
}
