import type { ReactNode } from "react";

/**
 * Practice-item inline bold (Increment 114, Dec 25, 2026).
 *
 * Bound practice text renders as plain JSX text in the canonical
 * lesson reader and the remediation panel. Exactly one string in
 * the recovered banks carries markdown bold — orig:HMO-Q46's stem
 * ("Operations **Mission-Specific** competencies") — and it reached
 * the face with the asterisks literal. This renders **bold** pairs
 * as <strong>, words unchanged, and nothing else: single asterisks
 * (multiplication, footnotes), backticks, and every other character
 * pass through untouched, so no other bound item's face changes.
 * Presentation only — bank bytes, keys, and scoring are untouched.
 * Client-safe (no fs), unlike lib/canonical.ts's server renderer.
 */
export function renderPracticeInline(text: string): ReactNode {
  const parts = text.split(/(\*\*.+?\*\*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  );
}
