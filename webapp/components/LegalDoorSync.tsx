"use client";

import { useEffect } from "react";

/**
 * LegalDoorSync — behavior only, renders nothing (Doors, Not
 * Scrolls conform, Nov 12, 2026). On /legal the instruments are
 * native details doors (app/legal/page.tsx, the roomdoor
 * disclosure form): a fragment arrival — a DoorRow chip or a
 * cross-page /legal#refunds link, of which the estate carries
 * many — opens the instrument door it names, and an opened door
 * closes its siblings wherever the browser does not group
 * details by name natively. No text lives here.
 */
export default function LegalDoorSync() {
  useEffect(() => {
    const doors = () =>
      Array.from(
        document.querySelectorAll<HTMLDetailsElement>("details.legaldoor"),
      );

    const openFromHash = () => {
      const id = window.location.hash.replace(/^#/, "");
      if (!id) return;
      const target = document.getElementById(id);
      if (
        target instanceof HTMLDetailsElement &&
        target.classList.contains("legaldoor")
      ) {
        target.open = true;
        target.scrollIntoView();
      }
    };

    const onToggle = (e: Event) => {
      const t = e.target;
      if (
        t instanceof HTMLDetailsElement &&
        t.classList.contains("legaldoor") &&
        t.open
      ) {
        for (const d of doors()) if (d !== t) d.open = false;
      }
    };

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    document.addEventListener("toggle", onToggle, true);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      document.removeEventListener("toggle", onToggle, true);
    };
  }, []);
  return null;
}
