import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { supabaseConfigured } from "../lib/config";
import { useJourney } from "../lib/journey";
import { Body, Card, Eyebrow, Muted, PrimaryButton, palette } from "./ui";

/**
 * The sign-in door. One form, the estate's two backends: with
 * Supabase configured it is a real Supabase Auth sign-in (the same
 * accounts as the web); on a dev build it signs in through the dev
 * seam and says so on its face — the dev store keeps no server
 * password, and this form does not pretend otherwise.
 */
export default function SignInForm() {
  const journey = useJourney();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const dev = !supabaseConfigured();

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await journey.signIn(email.trim(), password);
    setBusy(false);
    if (res.error) setError(res.error);
  }

  return (
    <Card>
      <Eyebrow>Members</Eyebrow>
      <Body>Sign in with the same account you use on the website.</Body>
      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          accessibilityLabel="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          placeholder="you@station.org"
        />
      </View>
      {!dev && (
        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            accessibilityLabel="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType="password"
            placeholder="Your password"
          />
        </View>
      )}
      {dev && (
        <Muted>
          Dev build: this signs in through the local dev seam by email — the dev store keeps
          no server password. Release builds use your real account password.
        </Muted>
      )}
      {error && <Text style={styles.error}>{error}</Text>}
      <PrimaryButton
        label={busy ? "Signing in…" : "Sign in"}
        onPress={submit}
        disabled={busy || email.trim().length === 0}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  field: { gap: 4 },
  label: { fontSize: 13, fontWeight: "600", color: palette.ink },
  input: {
    borderColor: palette.line,
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 48,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 15,
    backgroundColor: "#fff",
    color: palette.ink,
  },
  error: { color: palette.ember, fontSize: 14 },
});
