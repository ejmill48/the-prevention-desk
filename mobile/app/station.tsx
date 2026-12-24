import React, { useEffect, useMemo, useState } from "react";
import { useIsFocused, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { fetchQotdToday, type QotdToday } from "../lib/api";
import { lessonItems } from "../lib/quiz";
import { Body, Card, Eyebrow, GhostButton, Muted, PrimaryButton, Screen, Title } from "../components/ui";

/**
 * Station Mode — the crew-room display (Push 1, Line 1, Nov 1, 2026).
 *
 * The spec's shared-device posture, presentation + hygiene limbs only:
 * - SHARED / FREE content only: the day's Question (the shared QOTD pick,
 *   same daily-session source as Home) + a rotating drill card from the
 *   free practice banks (the FF-I worked sample stems). PLUS, archive,
 *   and member material NEVER render here. A member's own record is made
 *   on their own device/account, never on the station screen.
 * - NO sign-in, NO persistence, NO recording: posture state is component
 *   state only. This screen imports no journey, no spine, no member
 *   record — by construction it cannot show member data. No SecureStore
 *   key is created for the posture (there is no house session to key in
 *   Push 1); nothing is written to any store, no attempts, no names.
 *   Leaving the mode unmounts it, which IS the clear: exit and idle
 *   both return to Home and the posture state is gone.
 * - Drill cards show PROMPTS only, never answers: a crew-room display
 *   sparks discussion; it is not a grading surface and records nothing.
 * - NOT in Push 1 (named, not silently cut): the platform limbs —
 *   downloaded-content local store, background sync, Phase 9 offline
 *   architecture (outcomes are server-authoritative, never decided
 *   offline). Officer-run sessions are a separate face and are not here.
 * - Idle: 5 minutes without interaction (advance or reveal resets the
 *   timer) returns to Home. Auto-advance cycles drill cards every 20s.
 */
const AUTO_ADVANCE_MS = 20000;
const IDLE_MS = 5 * 60 * 1000;

export default function StationScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const [qotd, setQotd] = useState<QotdToday | null>(null);
  const [qotdError, setQotdError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [drillIndex, setDrillIndex] = useState(0);
  const drills = useMemo(() => lessonItems(), []);

  useEffect(() => {
    if (!isFocused) return;
    let live = true;
    fetchQotdToday()
      .then((q) => {
        if (live) setQotd(q);
      })
      .catch(() => {
        if (live) setQotdError("Today's question couldn't be loaded.");
      });
    return () => {
      live = false;
    };
  }, [isFocused]);

  // BLUR-CLEAR (seat ruling, Dec 22, 2026): the tab shell keeps this
  // screen mounted across tab switches, so leaving must clear the
  // posture explicitly — the documented contract ("leaving the mode
  // unmounts it, which IS the clear") is enforced here, not assumed
  // from unmount. On blur: every piece of posture state resets and,
  // with the timers gated on isFocused below, no timer keeps running
  // while the mode is hidden. unmountOnBlur on the route registration
  // is belt-and-braces for shells that honor it.
  useEffect(() => {
    if (!isFocused) {
      setRevealed(false);
      setDrillIndex(0);
      setQotd(null);
      setQotdError(null);
    }
  }, [isFocused]);

  // Auto-advance the drill card; resets on every manual advance (the
  // drillIndex dependency), so interaction restarts the cycle.
  // Focus-gated: never runs while the mode is hidden.
  useEffect(() => {
    if (!isFocused) return;
    const t = setTimeout(() => {
      setDrillIndex((i) => (i + 1) % drills.length);
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(t);
  }, [isFocused, drillIndex, drills.length]);

  // Idle timeout; resets on any interaction tracked here (advance or
  // reveal), then returns to Home. Focus-gated like the auto-advance.
  useEffect(() => {
    if (!isFocused) return;
    const t = setTimeout(() => {
      router.navigate("/");
    }, IDLE_MS);
    return () => clearTimeout(t);
  }, [isFocused, drillIndex, revealed, router]);

  const drill = drills[drillIndex];

  function nextCard() {
    setDrillIndex((i) => (i + 1) % drills.length);
  }

  function exit() {
    router.navigate("/");
  }

  return (
    <Screen>
      <Title>Station Mode</Title>
      <Muted>
        The crew-room display — shared content only. No sign-in, nothing saved, nothing
        recorded. Returns to Home after 5 minutes without interaction.
      </Muted>

      <Card>
        <Eyebrow>Today&apos;s Question{qotd ? ` · Day ${qotd.day}` : ""}</Eyebrow>
        {qotd ? (
          <View style={styles.block}>
            <Muted>{qotd.item.cn}</Muted>
            <Text style={styles.question}>{qotd.item.q}</Text>
            {qotd.item.o.map((o, i) => (
              <Text key={i} style={styles.option}>
                {String.fromCharCode(65 + i)}. {o}
              </Text>
            ))}
            {revealed ? (
              <View style={styles.block}>
                <Body>{qotd.item.n}</Body>
                {qotd.item.cite ? <Muted>{qotd.item.cite}</Muted> : null}
              </View>
            ) : (
              <GhostButton label="Reveal the answer" onPress={() => setRevealed(true)} />
            )}
          </View>
        ) : (
          <Muted>{qotdError ?? "Loading today's question…"}</Muted>
        )}
      </Card>

      <Card>
        <Eyebrow>
          Drill card · {drillIndex + 1} of {drills.length}
        </Eyebrow>
        <Muted>{drill.domain}</Muted>
        <Text style={styles.question}>{drill.stem}</Text>
        <Muted>Say it aloud, crew-room style. Prompts only — no answers, no scores.</Muted>
        <GhostButton label="Next card" onPress={nextCard} />
      </Card>

      <PrimaryButton label="Exit Station Mode" onPress={exit} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { gap: 8 },
  question: { fontSize: 22, lineHeight: 28, color: "#1d2129" },
  option: { fontSize: 19, lineHeight: 26, color: "#1d2129" },
});
