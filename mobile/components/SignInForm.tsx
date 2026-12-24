import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { supabaseConfigured } from "../lib/config";
import { useJourney } from "../lib/journey";
import { Body, Card, Eyebrow, Muted, PrimaryButton, palette } from "./ui";

/**
 * The sign-in door — and, since the gate build (Dec 6, 2026,
 * Eric's ruling: first open lands on sign-in / create-account, no
 * content before login), the account-creation door beside it. One
 * form, two modes, the estate's two backends: with Supabase
 * configured it is a real Supabase Auth sign-in / sign-up (the
 * same accounts as the web; production confirms a new account by
 * email before its first sign-in); on a dev build it works
 * through the dev seam and says so on its face — the dev store
 * keeps no server password, and this form does not pretend
 * otherwise.
 */
export default function SignInForm() {
  const journey = useJourney();
  const [mode, setMode] = useState<"signin" | "create">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const dev = !supabaseConfigured();

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(null);
    if (mode === "signin") {
      const res = await journey.signIn(email.trim(), password);
      setBusy(false);
      if (res.error) setError(res.error);
      return;
    }
    const res = await journey.signUp(email.trim(), password);
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    if (res.confirmSent) setConfirmSent(true);
    // No confirmSent and no error: the new session is in and the
    // gate lifts on the journey's signed-in transition.
  }

  if (confirmSent) {
    return (
      <Card>
        <Eyebrow>Check your email</Eyebrow>
        <Body>
          We sent a confirmation link to {email.trim()}. Open it to confirm your account,
          then come back here and sign in.
        </Body>
        <Muted>
          Already confirmed, or already have an account? Sign in with the same email and
          password.
        </Muted>
        <PrimaryButton
          label="Back to sign in"
          onPress={() => {
            setConfirmSent(false);
            setMode("signin");
          }}
        />
      </Card>
    );
  }

  return (
    <Card>
      <Eyebrow>{mode === "signin" ? "Members" : "New account"}</Eyebrow>
      <Body>
        {mode === "signin"
          ? "Sign in with the same account you use on the website."
          : "Create your account with an email and a password. We email a confirmation link before your first sign-in."}
      </Body>
      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          accessibilityLabel="Email"
          placeholder="you@station.org"
        />
      </View>
      {!dev && (
        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType={mode === "signin" ? "password" : "newPassword"}
            accessibilityLabel="Password"
            placeholder={mode === "signin" ? "Your password" : "Choose a password"}
          />
        </View>
      )}
      {dev && (
        <Muted>
          Dev build: this works through the local dev seam by email — the dev store keeps
          no server password. Release builds use your real account password.
        </Muted>
      )}
      {error && <Text style={styles.error}>{error}</Text>}
      <PrimaryButton
        label={
          busy
            ? mode === "signin"
              ? "Signing in…"
              : "Creating account…"
            : mode === "signin"
              ? "Sign in"
              : "Create account"
        }
        onPress={submit}
        disabled={busy || email.trim().length === 0 || (!dev && password.length === 0)}
      />
      <Pressable
        onPress={() => {
          setMode(mode === "signin" ? "create" : "signin");
          setError(null);
        }}
        hitSlop={8}
        style={styles.toggleTarget}
        accessibilityRole="button"
        accessibilityLabel={
          mode === "signin" ? "Create an account" : "Sign in to an existing account"
        }
      >
        <Text style={styles.toggle}>
          {mode === "signin"
            ? "New to the Desk? Create an account"
            : "Already have an account? Sign in"}
        </Text>
      </Pressable>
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
    paddingHorizontal: 10,
    paddingVertical: 12,
    minHeight: 48,
    fontSize: 15,
    backgroundColor: "#fff",
    color: palette.ink,
  },
  error: { color: palette.ember, fontSize: 14 },
  toggleTarget: { minHeight: 44, justifyContent: "center" },
  toggle: { color: palette.ember, fontSize: 14, fontWeight: "600", textAlign: "center" },
});
