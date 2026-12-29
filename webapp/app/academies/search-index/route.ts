import { buildLearnerSearchIndex } from "@/lib/learner-search-index";

/**
 * The learner search index (Increment 20): seated stems/objectives
 * only, built from the bound readers in lib/learner-search-index.ts.
 * Behind the site gate like every academy surface (proxy.ts exempts
 * nothing here). The handler reads no request/runtime data, so
 * under Cache Components it prerenders at build time: the index
 * changes only when bound content changes, which is a build event
 * in this tree. (Route segment config `dynamic` is incompatible
 * with cacheComponents in Next 16 — build-verified.)
 */
export function GET() {
  return Response.json(buildLearnerSearchIndex());
}
