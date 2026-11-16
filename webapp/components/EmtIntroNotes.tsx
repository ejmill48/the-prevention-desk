"use client";

import { NOTEBOOK_FENCE_LINE } from "@/lib/notebook";
import { EMT_INTRO_NOTE_PROMPTS } from "@/lib/emt-intro";
import { NotebookPromptEditor } from "./Intro1Notes";

/**
 * EMT INTRO (STEP 0), §6 — the knowledge-check panel,
 * the Notebook's EMT surface. Form of record: the
 * intro family's §6 panels (components/Intro8Notes.tsx
 * and its twins) — the one-line fence LEADS, and every
 * editor is the family's single-prompt editor
 * (NotebookPromptEditor), which derives its note and
 * its unavailable state from the Notebook's device
 * store (lib/notebook.ts — device-first by Eric's
 * ruling, Nov 4, 2026: the Desk holds no Notebook
 * store) under this unit's slug and the member's key.
 * The five check prompts are the draft's §6 questions
 * verbatim — the draft authors no separate prompt set;
 * its instruction is to answer these, in the member's
 * own Notebook — and the sixth is §5's teach-back,
 * carried verbatim. The unit's own fence (the draft's
 * §6 heading line) prints at the section's head in the
 * unit face, at its authored locus. The fences are
 * the family's: the store is separate from the miss
 * journal's in every particular, and nothing here
 * reads or writes a journal row.
 */
export default function EmtIntroNotes({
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
        {EMT_INTRO_NOTE_PROMPTS.map((prompt) => (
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
