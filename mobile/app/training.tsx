import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { lessonItems } from "../lib/quiz";
import { Body, Card, Eyebrow, GhostButton, Muted, PrimaryButton, Screen, Title, palette } from "../components/ui";

/**
 * Training — the Firefighter I lesson (Mobile One-Journey Build).
 *
 * The lesson is the Desk's free worked sample for FF-I: the same
 * fixed fourteen the app prints whole — ff1-143 held out of the
 * app pack per Eric's Nov 3, 2026 ruling (mirror the hold in the
 * app) — each question with its keyed answer, full explanation,
 * and the citation it was written from, APPLIED items tagged on
 * their face with the pack's own split stated honestly (2 of
 * these fourteen — the entry credential's sample is
 * fundamentals-weighted by design). Read openly, no answering
 * first: that is the worked sample's purpose on every surface.
 * The quiz lives in Simulations and grades on the server.
 *
 * Push 1 addition (Line 1, Nov 1, 2026): doors to Station Mode
 * (the crew-room display) and Voice drills (practice only).
 */
export default function TrainingScreen() {
  const items = useMemo(() => lessonItems(), []);
  const [index, setIndex] = useState(0);
  const [read, setRead] = useState<ReadonlySet<number>>(new Set([0]));
  const router = useRouter();
  const item = items[index];

  function go(next: number) {
    const clamped = Math.max(0, Math.min(items.length - 1, next));
    setIndex(clamped);
    setRead((prev) => new Set(prev).add(clamped));
  }

  return (
    <Screen>
      <Title>Firefighter I — the worked sample</Title>
      <Muted>
        SAMPLE. The Desk&apos;s free sample pack for Firefighter I — the same fixed fourteen
        questions every free viewer gets, worked in full. Of these fourteen, 2 are applied items,
        tagged APPLIED on their face; the rest are the floor every candidate has to stand on.
      </Muted>

      <Card>
        <Eyebrow>
          Question {index + 1} of {items.length}
          {item.applied ? " · APPLIED" : ""}
        </Eyebrow>
        <Muted>{item.domain}</Muted>
        <Body>{item.stem}</Body>
        <View style={styles.options}>
          {item.options.map((o, i) => (
            <View key={i} style={[styles.option, i === item.answerIndex ? styles.optionKey : null]}>
              <Text style={styles.optionText}>
                {String.fromCharCode(65 + i)}. {o}
                {i === item.answerIndex ? "  ✓ keyed answer" : ""}
              </Text>
            </View>
          ))}
        </View>
        <Body>{item.explanation}</Body>
        {item.citation ? <Muted>{item.citation}</Muted> : null}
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
      <PrimaryButton label="Take the sample quiz" onPress={() => router.push("/simulations")} />
      <Pressable onPress={() => go(0)}>
        <Text style={styles.link}>Back to question 1</Text>
      </Pressable>

      <Card>
        <Eyebrow>Station Mode + Voice drills</Eyebrow>
        <Body>
          Station Mode is the crew-room display — shared content only, no sign-in, nothing
          saved. Voice drills are practice only, never graded.
        </Body>
        <GhostButton label="Open Station Mode" onPress={() => router.push("/station")} />
        <GhostButton label="Voice drills (practice only)" onPress={() => router.push("/voice")} />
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
  optionText: { fontSize: 15, lineHeight: 20, color: palette.ink },
  nav: { flexDirection: "row", gap: 10 },
  navBtn: { flex: 1 },
  link: { color: palette.ember, fontSize: 14, fontWeight: "600", textAlign: "center" },
});
