"use client";

import { useState } from "react";

/**
 * Grounding — no-data exercise (Mental Health Briefing §6 tool, Stage 2
 * Batch 2). A gentle, optional step-through of the 5-4-3-2-1 senses
 * exercise for general stress management, plus a feet-on-the-floor
 * alternative printed in full. NO DATA AT ALL: no inputs, no storage key,
 * nothing persisted or transmitted — the reader's answers are never typed
 * anywhere; they happen in the room, not on the page. The step position
 * is component state and dies with the page.
 */

const STEPS: { count: string; sense: string; prompt: string }[] = [
  {
    count: "5",
    sense: "things you can see",
    prompt:
      "Look around slowly and name five things — out loud or in your head, either works. Colors count. Small things count.",
  },
  {
    count: "4",
    sense: "things you can hear",
    prompt:
      "Near and far. The building settling, traffic, a radio down the hall — your own breathing counts as one.",
  },
  {
    count: "3",
    sense: "things you can feel",
    prompt:
      "The chair under you. Your boots on the floor. Air moving on your hands, or the weight of your watch.",
  },
  {
    count: "2",
    sense: "things you can smell",
    prompt:
      "Whatever is actually there — coffee, diesel, soap, rain. One smell noticed twice is a complete answer.",
  },
  {
    count: "1",
    sense: "thing you can taste",
    prompt:
      "A sip of something, the last bite, or just the inside of your mouth as it is. That's the finish.",
  },
];

export default function GroundingTool() {
  const [step, setStep] = useState(0); // 0..4 = steps, 5 = done
  const done = step >= STEPS.length;
  const current = done ? null : STEPS[step];

  return (
    <div>
      <section style={{ paddingTop: 0 }}>
        <div className="card" style={{ textAlign: "center" }}>
          {/* CX3c C3: step/done swaps fill this pre-existing status. */}
          <p role="status" className="sr-only">
            {done
              ? "That's the whole exercise. Five, four, three, two, one."
              : current
                ? `Step ${step + 1} of ${STEPS.length}: ${current.count} ${current.sense}. ${current.prompt}`
                : ""}
          </p>
          {!done && current ? (
            <>
              <p style={{ color: "var(--slate)", fontSize: ".9rem", margin: "4px 0" }}>
                Step {step + 1} of {STEPS.length}
              </p>
              <p style={{ fontSize: "3rem", fontWeight: 800, margin: "6px 0 0", lineHeight: 1 }}>
                {current.count}
              </p>
              <p style={{ fontSize: "1.4rem", fontWeight: 700, margin: "4px 0 10px" }}>
                {current.sense}
              </p>
              <p style={{ maxWidth: 520, margin: "0 auto 18px" }}>{current.prompt}</p>
              <div
                aria-hidden="true"
                style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 18 }}
              >
                {STEPS.map((s, i) => (
                  <span
                    key={s.count}
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: i <= step ? "var(--accent, #b3271e)" : "#d5d9df",
                      display: "inline-block",
                    }}
                  />
                ))}
              </div>
              <div className="noprint" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                {step > 0 && (
                  <button type="button" className="btn" onClick={() => setStep(step - 1)}>
                    Back
                  </button>
                )}
                <button type="button" className="btn" onClick={() => setStep(step + 1)}>
                  {step === STEPS.length - 1 ? "Finish" : "Next"}
                </button>
              </div>
            </>
          ) : (
            <>
              <p style={{ fontSize: "1.4rem", fontWeight: 700, margin: "10px 0 8px" }}>
                That&apos;s the whole exercise.
              </p>
              <p style={{ maxWidth: 520, margin: "0 auto 18px" }}>
                Five, four, three, two, one — you&apos;re wherever you are, which was the
                entire idea. Run it again if it was useful, or don&apos;t; both are complete
                endings.
              </p>
              <div className="noprint" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button type="button" className="btn" onClick={() => setStep(0)}>
                  Do it again
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>The exercise, on paper</h2>
          <p>
            <b>5-4-3-2-1:</b> name 5 things you can see · 4 you can hear · 3 you can feel · 2
            you can smell · 1 you can taste. Slowly beats completely — skip a number and keep
            going if one sense isn&apos;t offering much.
          </p>
          <p>
            <b>Feet on the floor</b> (the shorter alternative): press both feet flat. Notice
            the pressure, the temperature through the boot, the edges of the soles. Push down
            a little, hold for a count of five, let go. Ten seconds is a complete rep; three
            reps is the exercise.
          </p>
          <p>
            These are general exercises for ordinary stress, offered plainly — not treatments
            for anything, and no outcome is promised. If an exercise like this isn&apos;t for
            you, that&apos;s a complete answer too; the human doors in this corner are on the{" "}
            <a href="/profession/wellbeing/support-systems">Support Systems</a> page.
          </p>
        </div>
      </section>
    </div>
  );
}
