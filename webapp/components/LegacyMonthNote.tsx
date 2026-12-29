/**
 * Increment 88 — legacy month-value visibility.
 *
 * A stored value outside strict YYYY-MM renders blank in a native
 * type="month" control while remaining in state (filed since Inc57).
 * This note makes that state visible without migrating, normalizing,
 * or deleting the member's saved value: it prints the saved value,
 * explains the blank picker, and leaves the choice to re-pick with
 * the member. Renders nothing for empty or strict YYYY-MM values.
 */
export function isLegacyMonthValue(value: string): boolean {
  return value !== "" && !/^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export default function LegacyMonthNote({ value }: { value: string }) {
  if (!isLegacyMonthValue(value)) return null;
  return (
    <p className="field-note">
      Saved value &ldquo;{value}&rdquo; is not in YYYY-MM form, so the month
      picker shows blank. It stays saved as-is until you pick a month here.
    </p>
  );
}
