import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { collectionVisibleTo, questionPointerMeta } from "@/lib/collections.server";
import { CERTS } from "@/lib/certs";
import { bankFor, timedBank } from "@/lib/questions";
import type { QuestionPointerMeta } from "@/lib/collections";
import type { CertSlug, Question } from "@/lib/types";

/**
 * Find-a-question for the add-pointer picker (FORK-3 FIX PASS F-1).
 *
 *   GET /api/member/collections/{id}/questions?q=egress
 *     → { questions: QuestionPointerMeta[] }   (max 25)
 *
 * The panel's #1 adoption killer was adding a question pointer by
 * typing a raw bank ID from memory. This route lets a crew member
 * FIND the question (by ID fragment, domain, subsection, or
 * citation text) and pick it. It returns the pointer-safe metadata
 * DTO and nothing else — id / cert / domain / subsection / cleaned
 * citation, the exact fields a collection read already exposes for
 * a question pointer. Stems, options, and explanations are content:
 * they are never read into this response, for any reader.
 *
 * Gating mirrors the rest of the surface: signed-out → 401; not a
 * current member of this collection's crew → 404 (existence
 * withheld). The search universe is every bank the pointer
 * allowlist accepts (per-cert banks + the timed bank), deduped.
 */

const MAX_RESULTS = 25;

let metaIndex: QuestionPointerMeta[] | null = null;

/** Metadata-only index over every addable question, built once.
 *  Built from questionPointerMeta() itself, so the search can only
 *  ever surface what a collection read may carry. */
function questionMetaIndex(): QuestionPointerMeta[] {
  if (metaIndex) return metaIndex;
  const seen = new Set<string>();
  const out: QuestionPointerMeta[] = [];
  const push = (q: Question) => {
    if (seen.has(q.id)) return;
    seen.add(q.id);
    const meta = questionPointerMeta(q.id);
    if (meta) out.push(meta);
  };
  for (const cert of Object.keys(CERTS) as CertSlug[]) bankFor(cert).forEach(push);
  timedBank().forEach(push);
  metaIndex = out;
  return out;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to search questions." }, { status: 401 });
  }
  const { id } = await params;
  if (!(await collectionVisibleTo(access.user, id))) {
    return NextResponse.json({ error: "That collection isn't available." }, { status: 404 });
  }
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().toLowerCase();
  if (q.length < 2) {
    return NextResponse.json({ questions: [] });
  }
  const hits = questionMetaIndex()
    .filter(
      (m) =>
        m.id.toLowerCase().includes(q) ||
        m.domain.toLowerCase().includes(q) ||
        (m.subsection ?? "").toLowerCase().includes(q) ||
        (m.citation ?? "").toLowerCase().includes(q),
    )
    .slice(0, MAX_RESULTS);
  return NextResponse.json({ questions: hits });
}
