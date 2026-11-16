import type { ReactNode } from "react";

/**
 * KidsDoor — the Kids Corner door (Doors, Not Scrolls conform,
 * Nov 13, 2026; CD's pattern instrument, Part I). A prose section's
 * headline is its door: a native <details> whose <summary> carries
 * the headline (the section's own H2 words), an optional one-line
 * promise, an optional single state chip, and the chevron — and
 * nothing else. The section's whole content opens beneath its
 * headline, in place. No client JS: the native element is the
 * mechanism (the estate's RoomDoor / word-plus idiom), styled to
 * the room's palette by the .kids-door block in app/globals.css.
 *
 * Fences: presentation only. The caller keeps the section's own
 * classes, id, and aria-label on the door, so every anchor that
 * resolved to the section resolves to the door, and the section's
 * content — every paragraph, card, link, and button — stands
 * verbatim inside. Nothing printable rides behind a KidsDoor:
 * the room's print sheets stand whole on their own faces.
 */
export default function KidsDoor({
  id,
  title,
  promise,
  chip,
  className,
  ariaLabel,
  defaultOpen = false,
  children,
}: {
  id?: string;
  title: ReactNode;
  promise?: ReactNode;
  chip?: ReactNode;
  className?: string;
  ariaLabel?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      id={id}
      className={`kids-door${className ? ` ${className}` : ""}`}
      aria-label={ariaLabel}
      open={defaultOpen || undefined}
    >
      <summary>
        <h2>{title}</h2>
        {promise ? <p className="kids-door-promise">{promise}</p> : null}
        {chip ? <p className="kids-door-chip">{chip}</p> : null}
        <span className="kids-door-chevron" aria-hidden="true">
          ↓
        </span>
      </summary>
      <div className="kids-door-body">{children}</div>
    </details>
  );
}
