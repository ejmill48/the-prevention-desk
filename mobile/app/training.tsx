import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { lessonItems } from "../lib/quiz";
import { Body, Card, Eyebrow, GhostButton, Muted, PrimaryButton, Screen, Title, palette } from "../components/ui";

/**
 * Training — the Firefighter I lesson (Mobile One-Journey Build).
 *
 * The lesson is the Desk's free worked sample for FF-I: the same
 * fixed fourteen — ff1-143 held out of the app pack per Eric's
 * Nov 3, 2026 ruling (mirror the hold in the app). Each question
 * is answered by the reader first: the tap is marked right or
 * wrong on that question, and only then do the keyed answer, the
 * full explanation, and the citation it was written from show,
 * on that question (the answer-first form, Eric's ruling,
 * Nov 4, 2026). APPLIED items are tagged on their face with the
 * pack's own split stated honestly (2 of these fourteen — the
 * entry credential's sample is fundamentals-weighted by design).
 * The pack is public by design and this lesson is practice,
 * never graded: the marking happens on the reader's own device,
 * nothing is recorded, and no score exists here. The quiz lives
 * in Simulations and grades on the server.
 *
 * Push 1 addition (Line 1, Nov 1, 2026): doors to Station Mode
 * (the crew-room display) and Voice drills (practice only).
 */
export default function TrainingScreen() {
  const items = useMemo(() => lessonItems(), []);
  const [index, setIndex] = useState(0);
  const [read, setRead] = useState<ReadonlySet<number>>(new Set([0]));
  const [answers, setAnswers] = useState<ReadonlyMap<number, number>>(new Map());
  const router = useRouter();
  const item = items[index];
  const chosen = answers.get(index);
  const answered = chosen !== undefined;
  const correct = answered && chosen === item.answerIndex;

  function go(next: number) {
    const clamped = Math.max(0, Math.min(items.length - 1, next));
    setIndex(clamped);
    setRead((prev) => new Set(prev).add(clamped));
  }

  function answer(pick: number) {
    if (answers.has(index)) return;
    setAnswers((prev) => new Map(prev).set(index, pick));
  }

  return (
    <Screen>
      <Title>Firefighter I — the worked sample</Title>
      <Muted>
        SAMPLE. The Desk&apos;s free sample pack for Firefighter I — the same fixed fourteen
        questions every free viewer gets. Answer each question: you&apos;re told right or
        wrong on the spot, and then the explanation and the source it was written from open
        under the question. Of these fourteen, 2 are applied items, tagged APPLIED on their
        face; the rest are the floor every candidate has to stand on.
      </Muted>

      <Card>
        <Eyebrow>
          Question {index + 1} of {items.length}
          {item.applied ? " · APPLIED" : ""}
        </Eyebrow>
        <Muted>{item.domain}</Muted>
        <Body>{item.stem}</Body>
        <View style={styles.options}>
          {item.options.map((o, i) => {
            const isKey = i === item.answerIndex;
            const isPick = answered && i === chosen;
            return (
              <Pressable
                key={i}
                onPress={() => answer(i)}
                disabled={answered}
                style={[
                  styles.option,
                  answered && isKey ? styles.optionKey : null,
                  isPick && !isKey ? styles.optionMiss : null,
                ]}
              >
                <Text style={styles.optionText}>
                  {String.fromCharCode(65 + i)}. {o}
                  {answered && isKey ? "  ✓ keyed answer" : ""}
                  {isPick && !isKey ? "  ✗ your answer" : ""}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {answered ? (
          <>
            <Text style={[styles.verdict, { color: correct ? palette.good : palette.ember }]}>
              {correct ? "✓ Correct." : "✗ Missed — the ✓ marks the keyed answer."}
            </Text>
            <Body>{item.explanation}</Body>
            {item.citation ? <Muted>{item.citation}</Muted> : null}
          </>
        ) : (
          <Muted>Tap your answer — you&apos;re told right or wrong, then the explanation opens.</Muted>
        )}
      </Card>

      <View style={styles.nav}>
        <View style={styles.navBtn}>
          <GhostButton label="← Previous" onPress={() => go(index - 1)} disabled={index === 0} />
        </View>
        <View style={styles.navBtn}>
          <GhostButton
            label="Next →"
            onPress={() => go(index + 1)}
            disabled={index === items.length - 1}
          />
        </View>
      </View>
      <Muted>
        Read {read.size} of {items.length}. When you&apos;ve read the pack, take it closed-book:
        the sample quiz grades on the Desk&apos;s server and the run lands on your record.
      </Muted>
      <PrimaryButton label="Take the sample quiz" onPress={() => router.navigate("/simulations")} />
      <Pressable onPress={() => go(0)}>
        <Text style={styles.link}>Back to question 1</Text>
      </Pressable>

      <Card>
        <Eyebrow>Station Mode + Voice drills</Eyebrow>
        <Body>
          Station Mode is the crew-room display — shared content only, no sign-in, nothing
          saved. Voice drills are practice only, never graded.
        </Body>
        <GhostButton label="Open Station Mode" onPress={() => router.navigate("/station")} />
        <GhostButton label="Voice drills (practice only)" onPress={() => router.navigate("/voice")} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  options: { gap: 6 },
  option: {
    borderColor: palette.line,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  optionKey: { borderColor: palette.good, backgroundColor: "#eef6f0" },
  optionMiss: { borderColor: palette.ember, backgroundColor: "#f9eeec" },
  optionText: { fontSize: 15, lineHeight: 20, color: palette.ink },
  verdict: { fontSize: 15, lineHeight: 20, fontWeight: "700" },
  nav: { flexDirection: "row", gap: 10 },
  navBtn: { flex: 1 },
  link: { color: palette.ember, fontSize: 14, fontWeight: "600", textAlign: "center" },
});
