import React, { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import {
  ApiError,
  fetchTutorWelcome,
  tutorChat,
  tutorExplain,
} from "../lib/api";
import { Body, Eyebrow, GhostButton, Muted, PrimaryButton, palette } from "./ui";

/**
 * Talk to Dispatch, in-app (Mobile One-Journey Build, Oct 27, 2026).
 *
 * The sheet wires the door and nothing more: it renders the
 * server's welcome, the server's explanation, and the server's
 * replies — verbatim. Caps, tier gates, the budget, the citation
 * validator, and the tutor's launch bar all live server-side
 * (lib/tutor/service.ts); when Dispatch declines, is dark, or
 * refuses, the sheet shows the server's own words in its own
 * framing. Nothing here invents an answer, softens a refusal, or
 * caches a reply as if it were fresh.
 */

type SheetState =
  | { kind: "welcome-loading" }
  | { kind: "ready"; welcome: string }
  | { kind: "explain-loading" }
  | { kind: "explained"; text: string; citation: string | null; scopeLine?: string }
  | { kind: "note"; text: string };

interface Turn {
  from: "you" | "dispatch";
  text: string;
}

export default function TutorSheet({
  visible,
  questionId,
  onClose,
}: {
  visible: boolean;
  questionId: string | null;
  onClose: () => void;
}) {
  const [state, setState] = useState<SheetState>({ kind: "welcome-loading" });
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!visible) return;
    let live = true;
    setState({ kind: "welcome-loading" });
    setTurns([]);
    setConversationId(undefined);
    (async () => {
      try {
        const w = await fetchTutorWelcome();
        if (!live) return;
        if (questionId) {
          setState({ kind: "explain-loading" });
          try {
            const ex = await tutorExplain(questionId);
            if (!live) return;
            setState({
              kind: "explained",
              text: ex.explanation,
              citation: ex.citation ?? null,
              scopeLine: ex.scopeLine,
            });
          } catch (e) {
            if (!live) return;
            setState({ kind: "note", text: noteFor(e, w.welcome) });
          }
        } else {
          setState({ kind: "ready", welcome: w.welcome });
        }
      } catch (e) {
        if (!live) return;
        setState({ kind: "note", text: noteFor(e, null) });
      }
    })();
    return () => {
      live = false;
    };
  }, [visible, questionId]);

  function noteFor(e: unknown, welcome: string | null): string {
    if (e instanceof ApiError) {
      if (e.kind === "session-expired") return "Sign in to talk to Dispatch about a question.";
      if (e.kind === "offline")
        return "Dispatch can't be reached right now — check the connection and try again.";
      return e.serverError ?? welcome ?? "Talk to Dispatch is unavailable right now.";
    }
    return "Talk to Dispatch is unavailable right now.";
  }

  async function send() {
    const message = draft.trim();
    if (!message || sending) return;
    setSending(true);
    setDraft("");
    setTurns((t) => [...t, { from: "you", text: message }]);
    try {
      const res = await tutorChat({
        cert: "ff1",
        message,
        questionId: questionId ?? undefined,
        conversationId,
      });
      if (res.conversationId) setConversationId(res.conversationId);
      setTurns((t) => [...t, { from: "dispatch", text: res.reply }]);
    } catch (e) {
      setTurns((t) => [...t, { from: "dispatch", text: noteFor(e, null) }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.sheet}>
        <View style={styles.head}>
          <Eyebrow>Talk to Dispatch</Eyebrow>
          <GhostButton label="Close" onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          {state.kind === "welcome-loading" && <Muted>Calling Dispatch…</Muted>}
          {state.kind === "explain-loading" && <Muted>Dispatch is pulling the explanation…</Muted>}
          {state.kind === "ready" && <Body>{state.welcome}</Body>}
          {state.kind === "explained" && (
            <View style={styles.block}>
              {state.text.split("\n\n").map((para, i) => (
                <Body key={i}>{para}</Body>
              ))}
              {state.citation && <Muted>Reference: {state.citation}</Muted>}
              {state.scopeLine && <Muted>{state.scopeLine}</Muted>}
            </View>
          )}
          {state.kind === "note" && <Body>{state.text}</Body>}
          {turns.map((t, i) => (
            <View key={i} style={t.from === "you" ? styles.you : styles.dispatch}>
              <Text style={styles.turnLabel}>{t.from === "you" ? "You" : "Dispatch"}</Text>
              <Body>{t.text}</Body>
            </View>
          ))}
        </ScrollView>
        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            placeholder="Ask Dispatch…"
            multiline
          />
          <PrimaryButton label={sending ? "…" : "Send"} onPress={send} disabled={sending} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: palette.paper, paddingTop: 48 },
  head: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  content: { padding: 16, gap: 12 },
  block: { gap: 8 },
  you: { alignSelf: "flex-end", maxWidth: "88%", gap: 2 },
  dispatch: { alignSelf: "flex-start", maxWidth: "92%", gap: 2 },
  turnLabel: { fontSize: 11, fontWeight: "700", color: palette.muted },
  composer: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    alignItems: "flex-end",
    borderTopColor: palette.line,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    borderColor: palette.line,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 15,
    backgroundColor: "#fff",
    color: palette.ink,
    maxHeight: 110,
  },
});
