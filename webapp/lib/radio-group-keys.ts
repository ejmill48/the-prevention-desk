import type { KeyboardEvent } from "react";

/**
 * The radiogroup keyboard contract (Inc282), shared by every
 * role="radiogroup" in the tree so the widget grammar is whole:
 * Arrow keys move focus between the role="radio" children and
 * check the one landed on (native radio behaviour), wrapping at
 * both ends; Home/End jump to the first/last radio. Roving
 * tabindex lives at each call site: the checked radio (or the
 * first, when none is checked yet) is the group's one tab stop.
 */
export function onRadioGroupKeyDown(e: KeyboardEvent<HTMLElement>) {
  const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
  if (!keys.includes(e.key)) return;
  const radios = Array.from(
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
  ).filter((r) => !r.disabled);
  if (radios.length === 0) return;
  const current = radios.indexOf(document.activeElement as HTMLButtonElement);
  if (current === -1) return;
  e.preventDefault();
  let next: number;
  if (e.key === "Home") next = 0;
  else if (e.key === "End") next = radios.length - 1;
  else if (e.key === "ArrowRight" || e.key === "ArrowDown")
    next = (current + 1) % radios.length;
  else next = (current - 1 + radios.length) % radios.length;
  radios[next].focus();
  radios[next].click();
}
