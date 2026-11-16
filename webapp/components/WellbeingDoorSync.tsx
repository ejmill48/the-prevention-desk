"use client";

import { useEffect } from "react";

/**
 * WellbeingDoorSync — behavior only, renders nothing (Doors, Not
 * Scrolls word-wall conform, Nov 13, 2026; the LegalDoorSync form
 * carried to the wellbeing family). On the Mental Health Debriefing
 * faces the section stacks are native details doors
 * (app/profession/wellbeing/**, the roomdoor disclosure form): a
 * fragment arrival — e.g. the hub's link to
 * /profession/wellbeing/job-and-mind#sleep — opens the section door
 * it names, and an opened door closes its siblings wherever the
 * browser does not group details by name natively. No text lives
 * here.
 */
export default function WellbeingDoorSync() {
  useEffect(() => {
    const doors = () =>
      Array.from(
        document.querySelectorAll<HTMLDetailsElement>("details.wbdoor"),
      );

    const openFromHash = () => {
      const id = window.location.hash.replace(/^#/, "");
      if (!id) return;
      const target = document.getElementById(id);
      if (
        target instanceof HTMLDetailsElement &&
        target.classList.contains("wbdoor")
      ) {
        target.open = true;
        target.scrollIntoView();
      }
    };

    const onToggle = (e: Event) => {
      const t = e.target;
      if (
        t instanceof HTMLDetailsElement &&
        t.classList.contains("wbdoor") &&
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
