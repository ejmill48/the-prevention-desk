import Link from "next/link";

/**
 * RefundShortForm — THE SHORT FORM OF RECORD (QA Fork 1, seat ruling B,
 * Oct 26, 2026): the refund law's ONE fixed short string, single-sourced.
 *
 * The full refund policy text lives on /legal ONLY. Every other surface
 * that states the formula renders THIS component — the string verbatim,
 * never paraphrased per-surface. If the string ever changes, it changes
 * here, once, and every surface follows. Do not copy this text into a
 * page; import the component.
 *
 * The string states exactly what the law states, no more: the formula
 * (what you paid minus the straight purchase price of what you keep,
 * $0 floor, paid cap) and the one window (a purchase never accessed
 * refunds in full within 7 days of purchase). The windowless exceptions
 * (broken file / double charge) carry no window here — they are stated
 * in the full text on /legal.
 */
export const REFUND_SHORT_FORM_TEXT =
  "Refunds follow one rule: what you paid minus the straight purchase price of what you keep — never less than $0, never more than you paid — and a purchase never accessed refunds in full within 7 days of purchase. The full policy lives on the Legal page.";

export default function RefundShortForm() {
  return (
    <>
      Refunds follow one rule: what you paid minus the straight purchase price of what you keep — never less than $0, never more than you paid — and a purchase never accessed refunds in full within 7 days of purchase. The full policy lives on{" "}
      <Link href="/legal">the Legal page</Link>.
    </>
  );
}
