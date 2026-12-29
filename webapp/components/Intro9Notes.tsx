"use client";

import { NOTEBOOK_FENCE_LINE } from "@/lib/notebook";
import { INTRO9_NOTE_PROMPTS } from "@/lib/intro9";
import { NotebookPromptEditor } from "./Intro1Notes";

/**
 * INTRO 9 (BRIDGE), §5 — the self-check panel, the
 * Notebook's bridge surface. Form of record: the intro
 * family's orientation self-check panel
 * (components/Intro8Notes.tsx) — the one-line fence
 * LEADS, and every editor is the family's single-prompt
 * editor (NotebookPromptEditor), which derives its note
 * and its unavailable state from the Notebook's device
 * store (lib/notebook.ts — device-first by Eric's ruling,
 * Nov 4, 2026: the Desk holds no Notebook store) under
 * this unit's slug and the member's key. The four prompts
 * are the draft's self-check questions verbatim — the
 * draft authors no separate prompt set; its instruction
 * is to answer these questions, in the member's own
 * notebook. The unit's own fence (the draft's §5 heading
 * line) prints at the section's head in the unit face,
 * at its authored locus. The fences are the family's: the
 * store is separate from the miss journal's in every
 * particular, and nothing here reads or writes a journal
 * row.
 */
export default function Intro9Notes({
  unit,
  memberKey,
  signedIn,
}: {
  unit: string;
  memberKey: string | null;
  signedIn: boolean;
}) {
  return (
    <div>
      <p className="labnote">{NOTEBOOK_FENCE_LINE}</p>
      <div className="i1-stack">
        {INTRO9_NOTE_PROMPTS.map((prompt) => (
          <NotebookPromptEditor
            key={prompt.key}
            prompt={prompt}
            unit={unit}
            memberKey={memberKey}
            signedIn={signedIn}
          />
        ))}
      </div>
    </div>
  );
}
