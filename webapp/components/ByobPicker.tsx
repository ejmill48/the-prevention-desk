"use client";

import { useMemo, useState } from "react";
import BuyButton from "@/components/BuyButton";
import { money } from "@/lib/products";
import type { Product } from "@/lib/types";

/** Build Your Own Bundle picker — flat prices live in lib/products.ts
 *  (byob-2 = any 2 packets $119, byob-3 = any 3 $169, byob-4 = any 4 $219,
 *  byob-5 = any 5 $269, byob-6 = any 6 $319; tiered extension Oct 17, 2026 —
 *  the more you pick, the more you save). 7+ picks are refused toward
 *  All-Access. The math here must match those constants exactly; the QA
 *  anchors: 2 Systems → $198/$119/save $79 · G+S → $158/$119/$39 ·
 *  3 Systems → $297/$169/$128 · 2G+S → $217/$169/$48 ·
 *  4 Systems → $396/$219/$177 · 2G+2S → $316/$219/$97 ·
 *  5 Systems → $495/$269/$226 · 3G+2S → $375/$269/$106 ·
 *  6 Systems → $594/$319/$275 · 3G+3S → $474/$319/$155.
 *  The figures line carries a running "Your total" from the FIRST pick
 *  (L15-08): the flat price once a tier unlocks, otherwise the singles
 *  total of what's picked — never a dash while anything is selected. */

export interface ByobPacket {
  slug: string;
  certName: string;
  kindLabel: string;
  price: number;
}

const FLAT: Record<number, number> = { 2: 119, 3: 169, 4: 219, 5: 269, 6: 319 };
const MAX_PICKS = 6;

/** The Career Track's exact four packets — at $187 the Track beats the
 *  $219 BYOB-4 flat for these picks, and the picker says so. */
const TRACK_FOUR = ["fi1-guide", "fi1-system", "fi2-guide", "fi2-system"];

export default function ByobPicker({
  packets,
  byCount,
}: {
  packets: ByobPacket[];
  byCount: Record<number, Product>;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const chosen = useMemo(
    () => packets.filter((p) => picked.includes(p.slug)),
    [packets, picked],
  );
  const list = chosen.reduce((a, p) => a + p.price, 0);
  const flat = FLAT[chosen.length] ?? null;
  const product = byCount[chosen.length] ?? null;
  const isTrackFour =
    chosen.length === 4 && TRACK_FOUR.every((s) => picked.includes(s));
  // Fix Loop C (H5 / PR3-1 / PR3-2): honesty flags — exact bundle matches
  // and guide-only baskets whose flat price loses to the singles total.
  const isGuidesPair =
    chosen.length === 2 && picked.includes("fi1-guide") && picked.includes("fi2-guide");
  const isSystemsPair =
    chosen.length === 2 && picked.includes("fi1-system") && picked.includes("fi2-system");
  const guideOnlyLoss =
    chosen.length >= 2 &&
    flat !== null &&
    list - flat < 0 &&
    chosen.every((p) => p.slug.endsWith("-guide"));

  function toggle(slug: string, on: boolean) {
    setNotice(null);
    if (on) {
      if (picked.length >= MAX_PICKS) {
        setNotice(
          "Bundles stop at 6 — All-Access covers all 12 packets for $499.",
        );
        return;
      }
      setPicked([...picked, slug]);
    } else {
      setPicked(picked.filter((s) => s !== slug));
    }
  }

  function defaultMessage(): string {
    if (chosen.length < 2) {
      return `Pick ${2 - chosen.length} more packet${chosen.length === 1 ? "" : "s"} to unlock the flat price.`;
    }
    let msg = `Flat price unlocked: any ${chosen.length} packets for ${money(flat!)}.`;
    if (isGuidesPair) {
      msg +=
        " Heads-up: those two Guides are the Guides Bundle — $98 there beats this $119 flat price, and the $118 singles total too.";
    } else if (isSystemsPair) {
      msg +=
        " Heads-up: those two Exam Systems are the Systems Bundle — the same $119 there, packaged as one purchase.";
    } else if (guideOnlyLoss) {
      msg += ` Honest math: for guide-only picks the singles total (${money(list)}) beats the ${money(flat!)} flat price — buy these as singles, or take a bundle door.`;
    } else if (isTrackFour) {
      msg +=
        " Heads-up: those exact four packets are the Career Track — $187 there beats $219 here.";
    } else if (chosen.length === 3) {
      msg += " Going bigger? The Career Track gets you 4 packets for $187.";
    } else if (chosen.length === 6) {
      msg += " All in? All 12 packets are $499 with All-Access.";
    }
    return msg;
  }

  return (
    <div>
      <div className="byob-grid">
        {packets.map((p) => (
          <label key={p.slug} className="byob-item">
            <input
              type="checkbox"
              checked={picked.includes(p.slug)}
              onChange={(e) => toggle(p.slug, e.target.checked)}
            />
            <span>
              {p.certName}
              <span className="kind">{p.kindLabel}</span>
            </span>
            <span className="amt">{money(p.price)}</span>
          </label>
        ))}
      </div>
      <div className="byob-bar" role="status">
        <span className="msg">{notice ?? defaultMessage()}</span>
        <span className="figures">
          Selected: {chosen.length} · List: {money(list)} · Your total:{" "}
          {money(flat ?? list)}
          {flat ? ` · You save: ${money(Math.max(0, list - flat))}` : ""}
        </span>
        {picked.length > 0 && (
          <button
            type="button"
            className="gbtn alt"
            onClick={() => {
              setPicked([]);
              setNotice(null);
            }}
          >
            Start over
          </button>
        )}
        {/* WEBSITE CONSTRUCTION 2026-12-19 (isolated build fix): the
            byobPicks prop this call passed is not declared by
            BuyButton and nothing in lib/checkout carries bundle
            picks — the prop was a pre-existing type error that
            failed `next build`. The prop pass is removed so the
            build type-checks; the underlying defect (BYOB picks
            computed here never reach checkout) is recorded as a
            REPAIR item in WEBSITE-INVENTORY.md, not silently fixed. */}
        {product && <BuyButton product={product} />}
      </div>
    </div>
  );
}
