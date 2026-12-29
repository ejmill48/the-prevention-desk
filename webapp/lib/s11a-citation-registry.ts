import registryJson from "@/data/canonical/s11a-citation-registry.json";

/**
 * Session 11A citation registry (Increment 200, Dec 26, 2026).
 *
 * The Dec 19 recovered binding kept each s11a item's `citation_id`
 * and dropped the registry that resolves it, so the 44 IDs resolved
 * nowhere in tree (citation-debt census R3). The registry was
 * recovered Dec 26 from the Session 11A unified tracks zip
 * (provenance in the JSON) and is bound here beside the recovered
 * layer, records verbatim.
 *
 * Posture is unchanged by binding: all 44 records are
 * verification_status UNVERIFIED / evidence_label UNVERIFIED,
 * chapter-grain shared pins (4 per track), DEV_ONLY_UNVERIFIED.
 * Resolution proves a pin exists and is checkable; it does not
 * prove the section supports any given item, seat anything, or
 * upgrade SME (0/152 isolated). PLI verification of the 44 records
 * remains the open debt.
 */

export type S11aCitationRecord = {
  track_id: string;
  source_file: string;
  source_bytes: number;
  source_sha256: string;
  item_reference_count: number;
  lesson_reference_count: number;
  citation_id: string;
  authority_body: string;
  document_title: string;
  edition: string;
  section_ref: string;
  verification_status: string;
  evidence_label: string;
  verification_note: string;
};

export const S11A_CITATION_REGISTRY_STATUS =
  "BOUND_DEV_ONLY_UNVERIFIED_NOT_SEATED" as const;

export const s11aCitationRecords: S11aCitationRecord[] =
  registryJson.records as S11aCitationRecord[];

const byId = new Map(s11aCitationRecords.map((r) => [r.citation_id, r]));

/** Resolve an s11a item's citation_id to its registry record. */
export function resolveS11aCitation(
  citationId: string,
): S11aCitationRecord | undefined {
  return byId.get(citationId);
}

/**
 * Display form of a resolved registry pin (Increment 201). The
 * UNVERIFIED fence travels with the pin on every face: a seated
 * s11a item shows its chapter-grain registry citation labeled as
 * unverified, never as a verified section cite. PLI verification
 * of the 44 records is what removes the label, not display.
 */
export function formatS11aCitation(record: S11aCitationRecord): string {
  return `${record.document_title} (${record.edition}), ${record.section_ref} [UNVERIFIED — chapter-grain registry pin ${record.citation_id}, PLI verification owed]`;
}

/** Resolve + format in one step; undefined when the ID dangles. */
export function s11aCitationDisplay(citationId: string): string | undefined {
  const record = resolveS11aCitation(citationId);
  return record ? formatS11aCitation(record) : undefined;
}
