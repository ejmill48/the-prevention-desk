import React, { type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

/**
 * Shared primitives for the journey screens — the web design tokens
 * translated, not transplanted (Architecture Recommendation, Phase
 * 3): bone paper, charcoal ink, the Desk's ember red as the single
 * accent. Deliberately small; a real design pass is its own charge.
 */

export const palette = {
  paper: "#f7f3ec",
  ink: "#1d2129",
  ember: "#b3352b",
  muted: "#5c6270",
  card: "#fffdf8",
  line: "#ddd5c6",
  good: "#20603c",
};

export function Screen({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent}>
      {children}
    </ScrollView>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Body({ children }: { children: ReactNode }) {
  return <Text style={styles.body}>{children}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, disabled ? styles.buttonDisabled : null]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.ghostButton, disabled ? styles.buttonDisabled : null]}
    >
      <Text style={styles.ghostButtonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.paper },
  screenContent: { padding: 16, gap: 14, paddingBottom: 40 },
  card: {
    backgroundColor: palette.card,
    borderColor: palette.line,
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    gap: 8,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: palette.ember,
  },
  title: { fontSize: 20, fontWeight: "700", color: palette.ink },
  body: { fontSize: 15, lineHeight: 21, color: palette.ink },
  muted: { fontSize: 13, lineHeight: 18, color: palette.muted },
  button: {
    backgroundColor: palette.ember,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  ghostButton: {
    borderColor: palette.ink,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 11,
    alignItems: "center",
  },
  ghostButtonText: { color: palette.ink, fontSize: 15, fontWeight: "600" },
});
