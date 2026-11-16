"use client";

import { Fragment } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { INTRO5_NOTE_PROMPTS, STAGE6_FENCE } from "@/lib/intro5";
import { NOTEBOOK_FENCE_LINE } from "@/lib/notebook";
import { NotebookPromptEditor } from "./Intro1Notes";

/**
 * I-5 (MICRO), Stage 6 — the Study Notes panel, the Notebook's
 * fifth-unit surface. Form of record: Intros 1 + 2 + 3 + 4's
 * Stage 6 panels (components/Intro1Notes.tsx ·
 * Intro2Notes.tsx · Intro3Notes.tsx · Intro4Notes.tsx) — the
 * one-line fence LEADS, the unit's fence paragraph prints
 * whole below the first editor, and every editor is the
 * family's single-prompt editor (NotebookPromptEditor),
 * which derives its note and its unavailable state from the
 * Notebook's device store (lib/notebook.ts — device-first
 * by Eric's ruling, Nov 4, 2026: the Desk holds no Notebook
 * store) under this unit's slug and the member's key. The
 * fences are the family's: the store is separate from the
 * miss journal's in every particular, and nothing here reads
 * or writes a journal row.
 */
export default function Intro5Notes({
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
        {INTRO5_NOTE_PROMPTS.map((prompt, i) => (
          <Fragment key={prompt.key}>
            <NotebookPromptEditor
              prompt={prompt}
              unit={unit}
              memberKey={memberKey}
              signedIn={signedIn}
            />
            {i === 0 ? (
              <p className="labnote">{renderInlineText(STAGE6_FENCE, "s6-fence")}</p>
            ) : null}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
