import { renderInlineText } from "@/lib/companion-render";
import { INTRO_TRANSCRIPT_BASIS } from "@/lib/intro-media";

/**
 * THE INTRO WALK-THROUGH PLAYER — the estate's seated-audio
 * form (seating cure, Nov 14, 2026; CD's printed-form ruling
 * governs): the section's face carries the title (the Section
 * head, with the measured duration in it) · ONE line (the
 * narration's own opening) · the player · the duration —
 * nothing more. The full script stands behind ONE door,
 * "Transcript": inside it, the basis statement prints at the
 * head, before the first narration line, then the script
 * whole (direction mark, paragraphs, end mark — the script
 * stands in lib/intron.ts as the QA loop's text of record).
 *
 * The player is the native audio element with its controls
 * (play/pause, seek, speed) at full width — the estate's
 * standing audio element form.
 */
export default function IntroAudioPlayer({
  src,
  duration,
  line,
  direction,
  script,
  end,
  k,
}: {
  src: string;
  /** Measured duration of the seated file, m:ss. */
  duration: string;
  /** The face's one line — verbatim from the script's first paragraph. */
  line: string;
  direction: string;
  script: string[];
  end: string;
  /** Key prefix for rendered inline text. */
  k: string;
}) {
  return (
    <div>
      <p>{renderInlineText(line, `${k}-line`)}</p>
      <audio controls preload="metadata" aria-label="Intro walk-through recording" src={src} style={{ width: "100%" }}>
        Your browser does not support the audio element.
      </audio>
      <p className="labnote">Duration: {duration}</p>
      <details className="word-plus">
        <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
          <h3
            className="wp-word"
            style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}
          >
            Transcript
          </h3>{" "}
          <span className="wp-mark" aria-hidden="true">
            +
          </span>
        </summary>
        <p className="labnote">{INTRO_TRANSCRIPT_BASIS}</p>
        <p className="labnote">{renderInlineText(direction, `${k}-dir`)}</p>
        {script.map((para, i) => (
          <p key={i}>{renderInlineText(para, `${k}-${i}`)}</p>
        ))}
        <p className="labnote">{renderInlineText(end, `${k}-end`)}</p>
      </details>
    </div>
  );
}
