import { connection } from "next/server";
import { qotdToday } from "@/lib/questions";
import { cleanCitation, stripFlagText } from "@/lib/citation";
import { bankLabel } from "@/lib/certs";
import QotdWidget from "./QotdWidget";

/**
 * The ONE Question of the Day for the whole Desk (Eric's ruling, Oct 16,
 * 2026): a single daily question drawn from any certification's bank — the
 * same question on every surface, labeled with its home bank. It resolves
 * at request time (await connection()) while the rest of the page stays
 * prerendered — the Cache Components pattern. Wrap in <Suspense> at the
 * call site.
 */
export default async function QotdSection() {
  await connection();
  const raw = qotdToday();
  const question = { ...raw, stem: stripFlagText(raw.stem), citation: cleanCitation(raw.citation) };
  const label = `❓ The Daily Size-Up — from the ${bankLabel(raw.cert)} bank`;
  return (
    <QotdWidget
      question={question}
      label={label}
    />
  );
}

export function QotdFallback() {
  return (
    <div className="qotd" aria-busy="true">
      <p className="qotd-label">❓ The Daily Size-Up</p>
      <p className="qotd-stem" role="status">Stand by — pulling today&apos;s question from the bank…</p>
    </div>
  );
}
