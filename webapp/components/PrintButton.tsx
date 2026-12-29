"use client";

/** Print affordance for the one-pager — the page IS the handout. */
export default function PrintButton() {
  return (
    <button type="button" className="btn" onClick={() => window.print()}>
      🖨️ Print this page
    </button>
  );
}
