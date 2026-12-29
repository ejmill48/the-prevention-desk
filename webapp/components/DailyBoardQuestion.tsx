import { connection } from "next/server";
import Link from "next/link";
import { qotdToday } from "@/lib/questions";
import { stripFlagText } from "@/lib/citation";
import { bankLabel } from "@/lib/certs";
import { displayPermutation } from "@/lib/option-permutation";

/**
 * The Daily Board's Today's Question panel (Three Features Web Scope
 * §1, Nov 1, 2026) — the day's Daily Size-Up item rendered on the
 * Board. It reads the SAME daily-session selection the /qotd face
 * uses — lib/questions.qotdToday(), the one function QotdSection
 * reads — so the Board and the Size-Up can never disagree about
 * today's question: one question, one day-key, no second system.
 *
 * The panel's exposure matches the /qotd face's public exposure
 * exactly, no more: domain, stem, and the options as a read-only
 * list. The graded act stays on the QOTD face (its gate-at-submit
 * posture is untouched — this panel carries no answer control, and
 * neither the answer key, the explanation, nor the citation is
 * rendered or serialized here); the panel doors to /qotd for the
 * submit act. Resolves at request time under <Suspense>, the
 * QotdSection pattern.
 */
export default async function DailyBoardQuestion() {
  await connection();
  const raw = qotdToday();
  const label = `❓ The Daily Size-Up — from the ${bankLabel(raw.cert)} bank`;
  return (
    <div className="qotd">
      <p className="qotd-label">{label}</p>
      <p className="qotd-domain">{raw.domain}</p>
      <p className="qotd-stem">{stripFlagText(raw.stem)}</p>
      <ol style={{ margin: "10px 0 0", paddingLeft: 22, display: "grid", gap: 6 }}>
        {displayPermutation(`qotd:${raw.id}`, raw.options.length).map((i, di) => (
          <li key={di}>
            <b>{String.fromCharCode(65 + di)}.</b> {raw.options[i]}
          </li>
        ))}
      </ol>
      <p style={{ marginTop: 14 }}>
        One question a day for the whole Desk — the same question here, on the Size-Up,
        and everywhere the Desk opens today.{" "}
        <Link className="btn" href="/qotd">
          Answer it on the Daily Size-Up →
        </Link>
      </p>
    </div>
  );
}
