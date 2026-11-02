import React, { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as SecureStore from "expo-secure-store";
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
 *
 * Push 1 addition (Line 1, Nov 1, 2026) — flag/report UX, built to
 * the Stream 2 AI-content-controls proposal's defaults (its 10 seat
 * decisions remain OPEN; rulings adjust this build):
 * - On every tutor output (each dispatch turn bubble + the
 *   explanation block), a quiet "Flag this answer" control. NOT on
 *   the member's own turns, NOT a general feedback button.
 * - Closed reason list (proposal §1, verbatim as proposed) + an
 *   optional free-text note, capped at 280 characters (Push 1
 *   default; the cap value itself is a seat decision).
 * - One flag per output in this session; duplicates collapse (the
 *   server-side intake deduplicates by conversation id + turn
 *   reference when it lands — that dedupe rides the follow-up push).
 * - The flagged output stays visible exactly as served; flagging
 *   does not hide, edit, or delete it. Acknowledgment is plain
 *   words only: "Your report is recorded for review." No outcome
 *   promise, no timeline promise, no reply promise.
 * - Push 1 records the flag LOCALLY in SecureStore (for the
 *   follow-up transmission) and makes NO server call: the server
 *   intake endpoint (Tier 0 intake-only · Tier 1 human
 *   no-action-or-escalate · Tier 2 Eric SME + App service changes +
 *   seat scope/policy) rides a follow-up push (webapp). A flag is
 *   not a tutor turn, not a rating, not a ticket, and consumes no
 *   tutor budget.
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

const FLAG_STORAGE_KEY = "pd.mobile.tutor-flags.v1";
const FLAG_NOTE_MAX = 280;
const FLAG_REASONS = [
  "Wrong or misleading content",
  "Unsafe or harmful advice",
  "Off-topic / not exam prep",
  "Inappropriate language or tone",
  "Privacy concern (the output repeats personal data)",
  "Other (free text explains)",
];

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
  const [flaggedKeys, setFlaggedKeys] = useState<string[]>([]);
  const [flagFormKey, setFlagFormKey] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState("");
  const [flagNote, setFlagNote] = useState("");
  const [flagError, setFlagError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    let live = true;
    setState({ kind: "welcome-loading" });
    setTurns([]);
    setConversationId(undefined);
    setFlaggedKeys([]);
    setFlagFormKey(null);
    setFlagReason("");
    setFlagNote("");
    setFlagError(null);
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

  function flagKeyForTurn(i: number): string {
    return `${questionId ?? "general"}:turn-${i}`;
  }

  function flagKeyForExplanation(): string {
    return `${questionId ?? "general"}:explanation`;
  }

  async function submitFlag(outputKey: string) {
    if (!flagReason) return;
    setFlagError(null);
    const record = {
      outputKey,
      reason: flagReason,
      note: flagNote.trim() ? flagNote.trim() : null,
      at: new Date().toISOString(),
    };
    try {
      const raw = await SecureStore.getItemAsync(FLAG_STORAGE_KEY);
      let list: unknown[] = [];
      try {
        list = raw ? (JSON.parse(raw) as unknown[]) : [];
        if (!Array.isArray(list)) list = [];
      } catch {
        list = [];
      }
      // Collapse duplicates: same output key already recorded.
      if (!list.some((r) => (r as { outputKey?: unknown }).outputKey === outputKey)) {
        list.push(record);
      }
      // Cap the local queue; oldest drops first.
      while (list.length > 100) list.shift();
      await SecureStore.setItemAsync(FLAG_STORAGE_KEY, JSON.stringify(list));
      setFlaggedKeys((prev) => (prev.includes(outputKey) ? prev : [...prev, outputKey]));
      setFlagFormKey(null);
      setFlagReason("");
      setFlagNote("");
    } catch {
      setFlagError("Couldn't save your flag — try again.");
    }
  }

  function renderFlagControl(outputKey: string) {
    if (flaggedKeys.includes(outputKey)) {
      return <Muted>Flagged — thanks. Your report is recorded for review.</Muted>;
    }
    if (flagFormKey === outputKey) {
      return (
        <View style={styles.flagForm}>
          <Muted>Why are you flagging this answer?</Muted>
          {FLAG_REASONS.map((r) => (
            <View key={r}>
              {flagReason === r ? (
                <PrimaryButton label={r} onPress={() => setFlagReason(r)} />
              ) : (
                <GhostButton label={r} onPress={() => setFlagReason(r)} />
              )}
            </View>
          ))}
          <TextInput
            style={styles.flagInput}
            value={flagNote}
            onChangeText={setFlagNote}
            placeholder="Optional note (280 characters max)"
            multiline
            maxLength={FLAG_NOTE_MAX}
          />
          {flagError ? <Muted>{flagError}</Muted> : null}
          <PrimaryButton
            label="Submit flag"
            onPress={() => void submitFlag(outputKey)}
            disabled={!flagReason}
          />
          <GhostButton
            label="Cancel"
            onPress={() => {
              setFlagFormKey(null);
              setFlagReason("");
              setFlagNote("");
              setFlagError(null);
            }}
          />
        </View>
      );
    }
    return <GhostButton label="Flag this answer" onPress={() => setFlagFormKey(outputKey)} />;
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
              {renderFlagControl(flagKeyForExplanation())}
            </View>
          )}
          {state.kind === "note" && <Body>{state.text}</Body>}
          {turns.map((t, i) => (
            <View key={i} style={t.from === "you" ? styles.you : styles.dispatch}>
              <Text style={styles.turnLabel}>{t.from === "you" ? "You" : "Dispatch"}</Text>
              <Body>{t.text}</Body>
              {t.from === "dispatch" && renderFlagControl(flagKeyForTurn(i))}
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
  flagForm: { gap: 8, marginTop: 4 },
  flagInput: {
    borderColor: palette.line,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 15,
    backgroundColor: "#fff",
    color: palette.ink,
    maxHeight: 110,
    minHeight: 60,
  },
});
