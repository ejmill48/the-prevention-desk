"use client";

import { Fragment, useCallback } from "react";
import Link from "next/link";
import {
  HostPortrait,
  StoryHeadSpot,
  StorySpot,
  STORY_TURN_SPOTS,
} from "@/components/kids/KidsArt";
import { STORIES, type KidsStory } from "@/lib/kids-stories";
import KidsDoor from "@/components/kids/KidsDoor";

/**
 * Story reader — Safety Stories (prompt Phase 2 card 8 + Phase 21
 * deliverable 7; Dev Stage 4, 2026-10-23).
 *
 * PUBLISHED SURFACE (the Oct 26, 2026 flip; reader conformed
 * Oct 27, 2026, SF-2/G-7): these stories passed the Academy's
 * expert accuracy review and stand published in the data and on
 * the page; no audio exists or is claimed — the Listen
 * button uses the device's own speech synthesis to read the same
 * story text that is printed on screen.
 *
 * A story is read and talked about — never quizzed, never scored.
 * There are no questions and no completion mark: reading a story
 * stores NOTHING (no local storage, no network call), by design.
 * The Talk-together prompt at the end is a conversation starter
 * for the child and their grown-up, with no right answer.
 */
export default function StoryReader({ story }: { story: KidsStory }) {
  const speak = useCallback((text: string) => {
    try {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch {
      /* the story is printed in full on the page */
    }
  }, []);

  const idx = STORIES.findIndex((s) => s.id === story.id);
  const prev = idx > 0 ? STORIES[idx - 1] : null;
  const next = idx >= 0 && idx < STORIES.length - 1 ? STORIES[idx + 1] : null;
  const fullText = `${story.title}. ${story.story.join(" ")}`;
  /* Picture Plan Item 7: the turn spot for this story, if its
     turning-point beat names a crew member with passed art. */
  const turnSpot = STORY_TURN_SPOTS[story.id];

  return (
    <div className="kids-lesson">
      <p className="kids-draft-banner" role="note">
        🎧 Read along on screen, or tap Listen — this story has not
        been recorded yet; the Listen button reads it aloud with your
        device&apos;s voice, the same words you see on the page.
      </p>

      <div className="kids-game-card">
        <p className="kids-game-emoji" aria-hidden="true">{story.hostEmoji}</p>
        <h2>Story {story.number}: {story.title}</h2>
        <div className="kids-host">
          <HostPortrait host={story.host} />
          <p className="kids-game-text">
            With {story.host} · {story.ageGroup}
          </p>
        </div>
        <div className="kids-game-controls">
          <button type="button" className="kids-btn kids-btn-listen" onClick={() => speak(fullText)}>
            🔊 Listen to the story
          </button>
        </div>

        <StoryHeadSpot host={story.host} />

        <div className="kids-lesson-script">
          {story.story.map((para, i) => (
            <Fragment key={i}>
              {turnSpot && turnSpot.beforeParagraph === i && (
                <StorySpot characterId={turnSpot.characterId} />
              )}
              <p>{para}</p>
            </Fragment>
          ))}
        </div>
      </div>

      <div className="kids-game-card">
        <h2>⭐ The safety idea in this story</h2>
        <p className="kids-game-text">{story.idea}</p>

        <div className="kids-lesson-activity">
          <h3>💬 Talk about it together</h3>
          <p>{story.talk}</p>
        </div>

        <p className="kids-game-fineprint">
          Reading a story leaves nothing behind: no finished mark, no
          score, nothing saved or sent. Stories are for reading
          together, as many times as you like.
        </p>

        <div className="kids-game-controls">
          {prev && (
            <Link className="kids-btn kids-btn-plain" href={`/kids-corner/stories/${prev.id}`}>
              ⬅ Story {prev.number}: {prev.title}
            </Link>
          )}
          {next && (
            <Link className="kids-btn kids-btn-plain" href={`/kids-corner/stories/${next.id}`}>
              Story {next.number}: {next.title} ➡
            </Link>
          )}
        </div>
      </div>

      <KidsDoor className="kids-grownups" ariaLabel="For grown-ups: about this story" title="For grown-ups">
        <p>
          <b>What this story teaches:</b> {story.objectives}
        </p>
        <p>
          <b>Sources:</b> {story.sources}
        </p>
        <p>
          <b>Status:</b> Published ({story.version}) — this story has
          passed the program&apos;s expert line-by-line accuracy pass.
          No audio track exists yet or is claimed; the Listen button
          reads the printed story with your device&apos;s own voice.
        </p>
      </KidsDoor>
    </div>
  );
}
