import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ApiError, gradeSample, type GradeResult } from "../lib/api";
import { gradePayload, quizQuestions } from "../lib/quiz";
import { useJourney } from "../lib/journey";
import TutorSheet from "../components/TutorSheet";
import { Body, Card, Eyebrow, GhostButton, Muted, PrimaryButton, Screen, Title, palette } from "../components/ui";

/**
 * Simulations — the FF-I sample quiz (Mobile One-Journey Build).
 *
 * The player holds questions WITHOUT keys (lib/quiz.ts strips them
 * at the boundary) and grades nothing itself: on submit, the picks
 * go to POST /api/grade and the result screen renders the server's
 * response object verbatim — its score, its domain split, its
 * per-question review. A miss offers "Explain this with Dispatch"
 * — the demo slice's step: the tutor sheet opens on that question
 * and Talk to Dispatch walks it back (or declines, in its own
 * words — the sheet renders the server's answer either way).
 *
 * Signed-in runs are recorded by the server and land on the
 * member's record — the same attempt the website profile shows.
 */

type Phase =
  | { kind: "intro" }
  | { kind: "playing" }
  | { kind: "submitting" }
  | { kind: "results"; result: GradeResult }
  | { kind: "failed"; text: string };

export default function SimulationsScreen() {
  const journey = useJourney();
  const questions = useMemo(() => quizQuestions(), []);
  const [phase, setPhase] = useState<Phase>({ kind: "intro" });
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<Map<string, number>>(new Map());
  const [tutorFor, setTutorFor] = useState<string | null>(null);

  const question = questions[index];

  function pick(option: number) {
    setPicks((prev) => new Map(prev).set(question.id, option));
  }

  async function submit() {
    setPhase({ kind: "submitting" });
    try {
      const result = await gradeSample("ff1", gradePayload(picks));
      setPhase({ kind: "results", result });
      // The run is on the server now; re-read the spine so Home
      // and Profile show the same progress the website shows.
      void journey.refreshSpine();
    } catch (e) {
      setPhase({
        kind: "failed",
        text:
          e instanceof ApiError
            ? e.kind === "offline"
              ? "The Desk couldn't be reached — your answers are still here; submit again when you're back."
              : (e.serverError ?? "Grading didn't complete.")
            : "Grading didn't complete.",
      });
    }
  }

  if (phase.kind === "results") {
    const r = phase.result;
    return (
      <Screen>
        <Title>Your run — graded by the Desk</Title>
        <Card>
          <Eyebrow>Firefighter I · Sample</Eyebrow>
          <Body>
            {r.correct} of {r.total} — {Math.round(r.pct)}%. Graded on the Desk&apos;s server;
            this is the same result your website profile shows.
          </Body>
          {r.domains.map((d) => (
            <Muted key={d.domain}>
              {d.domain}: {d.correct}/{d.total}
            </Muted>
          ))}
        </Card>
        {r.review.map((item, i) => {
          const q = questions.find((x) => x.id === item.questionId);
          return (
            <Card key={item.questionId}>
              <Eyebrow>
                {i + 1}. {item.correct ? "Correct" : item.chosen === null ? "Not answered" : "Missed"}
              </Eyebrow>
              {q ? <Body>{q.stem}</Body> : null}
              <Muted>
                {item.chosen !== null
                  ? `Your answer: ${String.fromCharCode(65 + item.chosen)}`
                  : "Your answer: —"}
                {" · "}Keyed answer: {String.fromCharCode(65 + item.correctIndex)}
              </Muted>
              <Body>{item.explanation}</Body>
              {!item.correct && (
                <PrimaryButton
                  label="Explain this with Dispatch"
                  onPress={() => setTutorFor(item.questionId)}
                />
              )}
            </Card>
          );
        })}
        <GhostButton
          label="Take it again"
          onPress={() => {
            setPicks(new Map());
            setIndex(0);
            setPhase({ kind: "intro" });
          }}
        />
        <TutorSheet
          visible={tutorFor !== null}
          questionId={tutorFor}
          onClose={() => setTutorFor(null)}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>Firefighter I — sample quiz</Title>
      {phase.kind === "intro" && (
        <Card>
          <Body>
            The same fixed fourteen as the lesson, closed-book. Answer here; the Desk&apos;s
            server grades the run — the app never grades locally — and a signed-in run lands on
            your record, here and on the website.
          </Body>
          <Muted>
            The sample pack is 15 questions. The Firefighter I sample currently serves 14 — one
            question is held back.
          </Muted>
          {journey.status !== "signed-in" && (
            <Muted>
              You&apos;re not signed in: the run will grade, but there&apos;s no record to land
              on. Sign in on the Home tab first if you want it kept.
            </Muted>
          )}
          <PrimaryButton label="Start the quiz" onPress={() => setPhase({ kind: "playing" })} />
        </Card>
      )}

      {(phase.kind === "playing" || phase.kind === "submitting") && (
        <>
          <Card>
            <Eyebrow>
              Question {index + 1} of {questions.length} · {picks.size} answered
            </Eyebrow>
            <Body>{question.stem}</Body>
            <View style={styles.options}>
              {question.options.map((o, i) => (
                <Pressable
                  key={i}
                  onPress={() => pick(i)}
                  style={[styles.option, picks.get(question.id) === i ? styles.optionPicked : null]}
                >
                  <Text style={styles.optionText}>
                    {String.fromCharCode(65 + i)}. {o}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Card>
          <View style={styles.nav}>
            <View style={styles.navBtn}>
              <GhostButton
                label="← Previous"
                onPress={() => setIndex(Math.max(0, index - 1))}
                disabled={index === 0}
              />
            </View>
            <View style={styles.navBtn}>
              <GhostButton
                label="Next →"
                onPress={() => setIndex(Math.min(questions.length - 1, index + 1))}
                disabled={index === questions.length - 1}
              />
            </View>
          </View>
          <PrimaryButton
            label={phase.kind === "submitting" ? "Grading…" : "Submit for grading"}
            onPress={() => void submit()}
            disabled={phase.kind === "submitting" || picks.size === 0}
          />
        </>
      )}

      {phase.kind === "failed" && (
        <Card>
          <Body>{phase.text}</Body>
          <PrimaryButton label="Back to the quiz" onPress={() => setPhase({ kind: "playing" })} />
        </Card>
      )}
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
  optionPicked: { borderColor: palette.ember, backgroundColor: "#fbeeea" },
  optionText: { fontSize: 15, lineHeight: 20, color: palette.ink },
  nav: { flexDirection: "row", gap: 10 },
  navBtn: { flex: 1 },
  error: { color: palette.ember, fontSize: 14 },
});
