import companions from "../data/ibc-companions.json";
import type { IbcCert } from "./ibc";

/**
 * IBC Study Companions — reader data loading (server side).
 * Site-Tree Migration build pass (Oct 21, 2026): the Phase 3 record's
 * §8(h) premise — companion texts living on baked reader pages
 * (fi1-ibc.html / fi2-ibc.html) — was wrong; those pages never existed
 * (migration inventory §1). The value is the two staged companion
 * texts, generated verbatim into data/ibc-companions.json by
 * scripts/build-ibc-reader-data.mjs (provenance:
 * data/ibc-companions-manifest.json — source sha256s, word counts,
 * and the two named scaffolding exclusions).
 *
 * The companions are staged, verification-logged texts (drafted only
 * from facts verified against the 2021 IBC; the Verification Log's
 * named gaps carried — 7 named, #3 resolved in the log, 6 live) —
 * NOT Eric-passed copy. Surfaces must present
 * them with that basis named and never as passed material.
 *
 * Server-side only, like lib/ibc-data.ts: entitled surfaces read a
 * section AFTER the canSystem gate passes, so an unentitled response
 * never serializes companion bytes.
 */

export interface CompanionSection {
  id: string; // "s1".."s11"
  n: number;
  heading: string;
  markdown: string;
}

export interface Companion {
  cert: IbcCert;
  title: string;
  deskLine: string;
  book: string;
  module: string;
  intro: string;
  sections: CompanionSection[];
}

const COMPANIONS = companions as unknown as Record<IbcCert, Companion>;

export function companionFor(cert: IbcCert): Companion {
  return COMPANIONS[cert];
}

export function companionSection(cert: IbcCert, sectionId: string): CompanionSection | undefined {
  return COMPANIONS[cert].sections.find((s) => s.id === sectionId);
}
