/**
 * Training Library — P-0 ENGINE: the six theme skins (spec §4).
 *
 * These are STRUCTURAL skins — palette tokens and layout posture the
 * runners wear via CSS custom properties — not a final dress. Per the
 * executed PC-11 conform, final dress for every academy face is CD's
 * pattern + the Visual Gate (non-builder cold read + Eric's pass);
 * the prompt's §5 interface system is input to CD beside these, and
 * no build takes its final dress from either directly. Populations
 * name a theme; the runner applies its tokens.
 */
import type { ThemeId } from "./types";

export interface ThemeSkin {
  id: ThemeId;
  name: string;
  /** The activity kinds the theme dresses (spec §4). */
  purpose: string;
  bg: string;
  panel: string;
  accent: string;
  secondary: string;
  text: string;
}

export const THEMES: Record<ThemeId, ThemeSkin> = {
  "training-bay": {
    id: "training-bay",
    name: "The Training Bay",
    purpose: "Equipment identification, tool labeling, and practical training.",
    bg: "#23262a",
    panel: "#2e3237",
    accent: "#c1272d",
    secondary: "#d8d5cc",
    text: "#f2f0ea",
  },
  "incident-command": {
    id: "incident-command",
    name: "Incident Command",
    purpose: "Decision scenarios, incident management, and communication.",
    bg: "#0d1b2e",
    panel: "#16283f",
    accent: "#f2a007",
    secondary: "#8a97a5",
    text: "#eef2f6",
  },
  "technical-reference": {
    id: "technical-reference",
    name: "Technical Reference Lab",
    purpose: "SCBA, ladders, nozzles, power tools, and appliances.",
    bg: "#0a1218",
    panel: "#122029",
    accent: "#22b8d8",
    secondary: "#cfd8dc",
    text: "#eef6f8",
  },
  "fireground-simulation": {
    id: "fireground-simulation",
    name: "Fireground Simulation",
    purpose: "Spot-the-error scenes and decision exercises.",
    bg: "#1c1c1e",
    panel: "#28282b",
    accent: "#f26d21",
    secondary: "#ffffff",
    text: "#f5f5f4",
  },
  "examination-room": {
    id: "examination-room",
    name: "Academy Examination Room",
    purpose: "Timed tests and knowledge checks.",
    bg: "#2b2b2e",
    panel: "#36363a",
    accent: "#c1272d",
    secondary: "#ffffff",
    text: "#f4f4f5",
  },
  "field-manual": {
    id: "field-manual",
    name: "Field Manual",
    purpose: "Reference guides, flashcards, and component libraries.",
    bg: "#f5efe2",
    panel: "#fffdf6",
    accent: "#1d2f4e",
    secondary: "#a03a30",
    text: "#23272e",
  },
};

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
