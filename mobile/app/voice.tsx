import React, { useEffect, useMemo, useState } from "react";
import { useIsFocused, useRouter } from "expo-router";
import { lessonItems } from "../lib/quiz";
import { Body, Card, Eyebrow, GhostButton, Muted, PrimaryButton, Screen, Title } from "../components/ui";

/**
 * Voice drills — practice only (Push 1, Line 1, Nov 1, 2026).
 *
 * NAMED SUBSET (seat, Nov 1, 2026): text prompts, NO listening — a named
 * divergence from the web scope's Phase A (which adds speech recognition
 * + a deterministic key-fact check). Listening/TTS is a follow-up
 * decision, not a silent cut. Phase B (the Dispatch anchor) is
 * Sitting-gated; the tutor is dark until the Sitting, so nothing here
 * depends on it.
 *
 * What this screen does: it shows a prompt from the FF-I worked sample
 * bank; the member speaks the answer aloud; revealing shows the keyed
 * answer, the explanation, and the citation so the member checks
 * THEMSELVES. What it never does: listen, record, transcribe, score,
 * benchmark, or pass/fail — it cannot grade accent, pitch, or speech
 * disability, because nothing here hears the member. The Oct 30
 * practice-only ruling holds by construction. The app records nothing:
 * `revealed` is UI state only, not a result, and no result is stored.
 */
export default function VoiceDrillsScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const items = useMemo(() => lessonItems(), []);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const item = items[index];

  // BLUR-CLEAR (seat ruling, Dec 22, 2026): the tab shell keeps this
  // screen mounted across tab switches — without this, a revealed
  // keyed answer would sit waiting, a drill session left hanging.
  // On blur the drill resets to the first prompt, unrevealed.
  // unmountOnBlur on the route registration is belt-and-braces.
  useEffect(() => {
    if (!isFocused) {
      setIndex(0);
      setRevealed(false);
    }
  }, [isFocused]);

  function go(next: number) {
    const clamped = Math.max(0, Math.min(items.length - 1, next));
    setIndex(clamped);
    setRevealed(false);
  }

  return (
    <Screen>
      <Title>Voice drills — practice only</Title>
      <Muted>
        Practice only, never graded. Read each prompt aloud, then reveal the keyed answer
        and check yourself. This screen does not listen, does not record, and does not
        score — it cannot grade how you sound, because nothing here hears you.
      </Muted>

      <Card>
        <Eyebrow>
          Prompt {index + 1} of {items.length}
          {item.applied ? " · APPLIED" : ""}
        </Eyebrow>
        <Muted>{item.domain}</Muted>
        <Body>{item.stem}</Body>
        <Muted>Say your answer aloud, then reveal.</Muted>
        {revealed ? (
          <>
            <Body>
              Keyed answer: {String.fromCharCode(65 + item.answerIndex)}.{" "}
              {item.options[item.answerIndex]}
            </Body>
            <Body>{item.explanation}</Body>
            {item.citation ? <Muted>{item.citation}</Muted> : null}
          </>
        ) : (
          <GhostButton label="Reveal the keyed answer" onPress={() => setRevealed(true)} />
        )}
      </Card>

      <GhostButton label="← Previous" onPress={() => go(index - 1)} disabled={index === 0} />
      <GhostButton
        label="Next →"
        onPress={() => go(index + 1)}
        disabled={index === items.length - 1}
      />
      <PrimaryButton label="Back to Training" onPress={() => router.navigate("/training")} />
    </Screen>
  );
}
