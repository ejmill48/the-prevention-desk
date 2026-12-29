import Link from "next/link";
import type { CSSProperties } from "react";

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
 *
 * PRESENTATION — THE WORD-AND-PLUS COLLAPSE (Eric's pattern ruling,
 * Nov 7, 2026; CD's pattern form of the same date): the component
 * renders as a native <details> whose collapsed face is the block's
 * plain name and an ember plus — "Refunds +" — and whose expanded
 * state carries the string above verbatim and whole, its Legal-page
 * link inside it exactly as before. The collapse lives here, in the
 * component, so every rendering surface follows at once (the
 * single-source law); the pattern changes presentation only, never
 * the policy's words. The .word-plus treatment stands in globals.css.
 *
 * THE PRINT EXCEPTION (pattern form §7, CD, Nov 7, 2026; the
 * mechanism as ruled by PLI's Rider 3, same date): the collapse
 * is an interactive-reading form — a plus is a door only where a
 * tap exists. A surface whose purpose is the policy on paper (a
 * print-intent surface) is a class exception: it passes
 * `expanded`, and the component renders the SAME native details
 * in its open state — the block stands expanded in full, on the
 * surface and in print, and the reader may still collapse it.
 * The exception governs the default and the print, nothing more:
 * one component, one string, no second copy anywhere. The words
 * never change; only the default lifts, and only on print-intent
 * surfaces.
 */
export const REFUND_SHORT_FORM_TEXT =
  "Refunds follow one rule: what you paid minus the straight purchase price of what you keep — never less than $0, never more than you paid — and a purchase never accessed refunds in full within 7 days of purchase. The full policy lives on the Legal page.";

export default function RefundShortForm({
  className,
  style,
  expanded = false,
}: {
  className?: string;
  style?: CSSProperties;
  /** Print-intent surfaces only (pattern form §7; PLI Rider 3):
   *  render the same details in its native open state — expanded
   *  by default and in print; the reader may still collapse it. */
  expanded?: boolean;
}) {
  return (
    <details
      className={className ? `word-plus ${className}` : "word-plus"}
      style={style}
      open={expanded}
    >
      <summary>
        <span className="wp-word">Refunds</span>{" "}
        <span className="wp-mark" aria-hidden="true">
          +
        </span>
      </summary>
      <span className="wp-body">
        Refunds follow one rule: what you paid minus the straight purchase price of what you keep — never less than $0, never more than you paid — and a purchase never accessed refunds in full within 7 days of purchase. The full policy lives on{" "}
        <Link href="/legal">the Legal page</Link>.
      </span>
    </details>
  );
}
