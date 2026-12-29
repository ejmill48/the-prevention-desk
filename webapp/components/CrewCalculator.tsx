"use client";

import { useMemo, useState } from "react";
import { money, productBySlug } from "@/lib/products";

/**
 * Crew seat math — pick a headcount, get the cheapest way to cover it from
 * the shelf: crew packs plus single Exam System seats, every figure read
 * from lib/products.ts. Pack sizes are derived, not typed in: a crew
 * pack's list price is its seat count × the solo Exam System price
 * (5-pack list $495 = 5 × $99; 10-pack list $990 = 10 × $99), so if the
 * catalog data changes, the math follows it.
 */
export default function CrewCalculator() {
  const five = productBySlug("crew-5")!;
  const ten = productBySlug("crew-10")!;
  const singlePrice = productBySlug("fi2-system")!.price;
  const fiveSeats = Math.round(five.list! / singlePrice);
  const tenSeats = Math.round(ten.list! / singlePrice);

  const [seats, setSeats] = useState(8);

  const best = useMemo(() => {
    let win: { tens: number; fives: number; singles: number; covered: number; cost: number } | null =
      null;
    for (let tens = 0; tens <= 2; tens++) {
      for (let fives = 0; fives <= 3; fives++) {
        const packSeats = tens * tenSeats + fives * fiveSeats;
        const singles = Math.max(0, seats - packSeats);
        const covered = packSeats + singles;
        const cost = tens * ten.price + fives * five.price + singles * singlePrice;
        if (!win || cost < win.cost || (cost === win.cost && singles < win.singles)) {
          win = { tens, fives, singles, covered, cost };
        }
      }
    }
    return win!;
  }, [seats, five.price, ten.price, fiveSeats, tenSeats, singlePrice]);

  const parts: string[] = [];
  if (best.tens) parts.push(`${best.tens} × ${ten.name}`);
  if (best.fives) parts.push(`${best.fives} × ${five.name}`);
  if (best.singles)
    parts.push(
      `${best.singles} × single Exam System seat${best.singles > 1 ? "s" : ""} (${money(singlePrice)} each)`,
    );
  const soloCost = seats * singlePrice;

  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <span className="status">Crew math</span>
      <h3>How many seats?</h3>
      <p>
        <label htmlFor="crew-seats">
          <b>{seats}</b> seat{seats > 1 ? "s" : ""}
        </label>{" "}
        <input
          id="crew-seats" name="crew-seats"
          type="range"
          min={1}
          max={15}
          value={seats}
          aria-valuetext={`${seats} seat${seats > 1 ? "s" : ""}`}
          onChange={(e) => setSeats(Number(e.target.value))}
          style={{ width: "min(320px, 70%)", verticalAlign: "middle" }}
        />
      </p>
      <p>
        Cheapest cover: <b>{parts.join(" + ")}</b> — <span className="price">{money(best.cost)}</span>{" "}
        {/* Per-seat divides by the seats the cover actually delivers
            (the packs' own seat counts), never the requested count —
            at 8 requested seats the 10-pack is $58.90 a seat, not the
            $73.63 the requested-count division printed (Sweep #2 L4-01). */}
        ({money(best.cost / best.covered)} a seat)
        {best.covered > seats &&
          ` · covers ${best.covered}, so ${best.covered - seats} spare seat${best.covered - seats > 1 ? "s" : ""} for the next hires`}
        {best.cost < soloCost && ` · saves ${money(soloCost - best.cost)} against ${money(soloCost)} solo`}
      </p>
      {seats > 10 && (
        <p className="cite">
          Rosters beyond two packs, purchase orders, or multi-title crews:{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>{" "}
          for a quote.
        </p>
      )}
    </div>
  );
}
