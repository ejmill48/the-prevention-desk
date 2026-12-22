import { CERTS } from "@/lib/certs";
import type { Product } from "@/lib/types";

/**
 * THE CARD'S THREE ANSWERS (Wayfinding Conformance — the
 * ChatGPT-direction reconciliation's Class-1 lines, folded into
 * the acceptance test by CD, Nov 26, 2026): every product card
 * on the Buy door's faces answers in plain words — what it is
 * (the catalog blurb, the card's standing purpose line) · who
 * it's for (this source) · what's included (lib/includes-lines'
 * one-sentence includes line, the estate's ruled form). The
 * keyed edition prints from lib/desk-facts' keyingFor, the same
 * words the cert faces carry.
 *
 * The who line derives from the product's own facts — its cert
 * of record, or its kind's standing audience — never from
 * per-product invention. A product whose audience neither its
 * cert nor its kind states plainly carries no who line rather
 * than a guessed one.
 */
export function whoLineFor(p: Product): string | null {
  if (p.cert) return `For ${CERTS[p.cert].name} candidates.`;
  switch (p.kind) {
    case "plus_term":
      return "For candidates on any desk — PLUS is one membership across every desk.";
    case "bundle":
      // The one cert-less bundle of record is the All-Access
      // Pass, whose confer set spans every track.
      return "For candidates studying across desks — one pass, every track.";
    case "crew":
      return "For departments and crews training together — one seat per person.";
    case "td_membership":
      return "For departments and their training officers.";
    case "bureau":
      return "For a department buying seats for its own people.";
    default:
      return null;
  }
}
