"use client";

import { useState } from "react";

/** Code calculators — math ported 1:1 from the verified static build.
 *  Parity anchors (checked Oct 16): business 150 @ 10,000 sf → 67 occupants,
 *  2 exits, 20.1″ stairs / 13.4″ other · ordinary extinguisher @ 22,500 sf →
 *  15-A total · light sprinkler @ 10,000 sf → 45 heads. */

const OCC_FACTORS: { label: string; factor: number }[] = [
  { label: "Assembly — standing space (5 net)", factor: 5 },
  { label: "Assembly — concentrated, chairs only (7 net)", factor: 7 },
  { label: "Assembly — unconcentrated, tables + chairs (15 net)", factor: 15 },
  { label: "Educational — classroom (20 net)", factor: 20 },
  { label: "Mercantile (60 gross)", factor: 60 },
  { label: "Industrial (100 gross)", factor: 100 },
  { label: "Business (150 gross)", factor: 150 },
  { label: "Residential (200 gross)", factor: 200 },
  { label: "Storage / warehouse (300 gross)", factor: 300 },
];

function occupantLoad(factor: number, area: number, sprinklerVoice: boolean) {
  const load = Math.ceil(area / factor);
  const exits = load <= 500 ? 2 : load <= 1000 ? 3 : 4;
  const stairPer = sprinklerVoice ? 0.2 : 0.3;
  const otherPer = sprinklerVoice ? 0.15 : 0.2;
  return {
    load,
    exits,
    stair: (load * stairPer).toFixed(1),
    other: (load * otherPer).toFixed(1),
  };
}

function extinguisher(hazard: "light" | "ordinary" | "extra", area: number) {
  const perA = { light: 3000, ordinary: 1500, extra: 1000 }[hazard];
  return {
    perA,
    totalA: Math.ceil(area / perA),
    maxAreaPerUnit: 11250,
    unitsByArea: Math.ceil(area / 11250),
    travel: 75,
  };
}

function sprinkler(hazard: "light" | "ordinary" | "extra", area: number) {
  const cov = { light: 225, ordinary: 130, extra: 100 }[hazard];
  const spacing = { light: 15, ordinary: 15, extra: 12 }[hazard];
  return { cov, spacing, heads: Math.ceil(area / cov) };
}

function saveWorksheet(tool: string, summary: string) {
  try {
    localStorage.setItem(
      `pd_calc_${tool}`,
      JSON.stringify({ summary, date: new Date().toISOString().slice(0, 10) }),
    );
  } catch {
    /* private mode — the worksheet just doesn't persist */
  }
}

export default function Calculators() {
  const [occFactor, setOccFactor] = useState(150);
  const [occArea, setOccArea] = useState(10000);
  const [occSpr, setOccSpr] = useState(false);
  const [extHaz, setExtHaz] = useState<"light" | "ordinary" | "extra">("ordinary");
  const [extArea, setExtArea] = useState(22500);
  const [sprHaz, setSprHaz] = useState<"light" | "ordinary" | "extra">("light");
  const [sprArea, setSprArea] = useState(10000);
  const [saved, setSaved] = useState<string | null>(null);

  const occ = occupantLoad(occFactor, occArea || 0, occSpr);
  const ext = extinguisher(extHaz, extArea || 0);
  const spr = sprinkler(sprHaz, sprArea || 0);

  return (
    <div className="calc-grid">
      <article className="card acc-fi1">
        <span className="status">2021 IFC Ch. 10</span>
        <h3>👥 Occupant Load &amp; Exits</h3>
        <div className="field">
          <label htmlFor="occ-use">Occupancy / use (Table 1004.5)</label>
          <select
            id="occ-use" name="occ-use"
            value={occFactor}
            onChange={(e) => setOccFactor(Number(e.target.value))}
          >
            {OCC_FACTORS.map((f) => (
              <option key={f.label} value={f.factor}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="occ-area">Floor area (sq ft)</label>
          <input
            id="occ-area" name="occ-area"
            type="number" enterKeyHint="done"
            inputMode="decimal"
            step="any"
            min={0}
            value={occArea}
            onChange={(e) => setOccArea(Number(e.target.value))}
          />
        </div>
        <div className="field">
          <label>
            <input
              type="checkbox"
              checked={occSpr}
              onChange={(e) => setOccSpr(e.target.checked)}
            />{" "}
            Sprinklered + emergency voice/alarm (§1005.3 width reduction)
          </label>
        </div>
        <div className="calc-out">
          Occupant load: <span className="big">{occ.load.toLocaleString()}</span>
          <br />
          Required exits: <span className="big">{occ.exits}</span> · Egress width — stairs:{" "}
          {occ.stair}″ · other components: {occ.other}″
          <br />
          <span className="citechip">CODE CHECK · IFC Table 1004.5 · §1006.3 · §1005.3</span>
          <p style={{ marginTop: 10 }}>
            <button
              type="button"
              className="gbtn"
              onClick={() => {
                saveWorksheet(
                  "occ",
                  `Occupant load ${occ.load} · ${occ.exits} exits · stairs ${occ.stair}″ / other ${occ.other}″ (${occArea} sf)`,
                );
                setSaved("occ");
              }}
            >
              {saved === "occ" ? "✓ Saved to my worksheets" : "💾 Save worksheet"}
            </button>
          </p>
        </div>
      </article>

      <article className="card acc-fi2">
        <span className="status">NFPA 10 · IFC §906</span>
        <h3>🧯 Extinguisher Sizing — Class A</h3>
        <div className="field">
          <label htmlFor="ext-haz">Hazard classification</label>
          <select
            id="ext-haz" name="ext-haz"
            value={extHaz}
            onChange={(e) => setExtHaz(e.target.value as typeof extHaz)}
          >
            <option value="light">Light hazard</option>
            <option value="ordinary">Ordinary hazard</option>
            <option value="extra">Extra hazard</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="ext-area">Floor area (sq ft)</label>
          <input
            id="ext-area" name="ext-area"
            type="number" enterKeyHint="done"
            inputMode="decimal"
            step="any"
            min={0}
            value={extArea}
            onChange={(e) => setExtArea(Number(e.target.value))}
          />
        </div>
        <div className="calc-out">
          Minimum total rating: <span className="big">{ext.totalA}-A</span>
          <br />
          Per-unit coverage: {ext.perA.toLocaleString()} sf per A · Max{" "}
          {ext.maxAreaPerUnit.toLocaleString()} sf per extinguisher (so at least{" "}
          {ext.unitsByArea} unit{ext.unitsByArea === 1 ? "" : "s"} by area) · Max travel distance:{" "}
          {ext.travel} ft
          <br />
          <span className="citechip">CODE CHECK · NFPA 10 Ch. 6 · IFC §906</span>
          <p style={{ marginTop: 10 }}>
            <button
              type="button"
              className="gbtn"
              onClick={() => {
                saveWorksheet(
                  "ext",
                  `Extinguishers: ${ext.totalA}-A total · ${extHaz} hazard · ${extArea} sf`,
                );
                setSaved("ext");
              }}
            >
              {saved === "ext" ? "✓ Saved to my worksheets" : "💾 Save worksheet"}
            </button>
          </p>
        </div>
      </article>

      <article className="card acc-cfi">
        <span className="status">NFPA 13</span>
        <h3>💧 Sprinkler Coverage</h3>
        <div className="field">
          <label htmlFor="spr-haz">Hazard classification</label>
          <select
            id="spr-haz" name="spr-haz"
            value={sprHaz}
            onChange={(e) => setSprHaz(e.target.value as typeof sprHaz)}
          >
            <option value="light">Light hazard</option>
            <option value="ordinary">Ordinary hazard</option>
            <option value="extra">Extra hazard</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="spr-area">Floor area (sq ft)</label>
          <input
            id="spr-area" name="spr-area"
            type="number" enterKeyHint="done"
            inputMode="decimal"
            step="any"
            min={0}
            value={sprArea}
            onChange={(e) => setSprArea(Number(e.target.value))}
          />
        </div>
        <div className="calc-out">
          Sprinklers required: <span className="big">{spr.heads}</span>
          <br />
          Max coverage per sprinkler: {spr.cov} sf · Max spacing: {spr.spacing} ft
          <br />
          <span className="citechip">CODE CHECK · NFPA 13 coverage &amp; spacing tables</span>
          <p style={{ marginTop: 10 }}>
            <button
              type="button"
              className="gbtn"
              onClick={() => {
                saveWorksheet(
                  "spr",
                  `Sprinklers: ${spr.heads} heads · ${sprHaz} hazard · ${sprArea} sf`,
                );
                setSaved("spr");
              }}
            >
              {saved === "spr" ? "✓ Saved to my worksheets" : "💾 Save worksheet"}
            </button>
          </p>
        </div>
      </article>
    </div>
  );
}
