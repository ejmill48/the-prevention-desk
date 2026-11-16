"use client";
/**
 * components/FrCreate.tsx — FIRE & RESCUE: THE CREATION FACE
 * (Stage 2, Nov 10, 2026). Chapter 0 — The Decision (GDD §4).
 *
 * The face is HONEST about what it creates: a character RECORD —
 * name · age band · presentation descriptors · voice set ·
 * starting background — plus the recruit uniform state issued at
 * creation and the §16-keyed training state the service seats.
 * It creates NO rendered body, and says so on its face (GDD §14).
 *
 * Presentation descriptor families render ONLY when their
 * registry carries options (lib/fr-character.ts — the registries
 * stand EMPTY in Stage 2, awaiting Eric's naming pass / CD art
 * direction); with empty registries the face names the seat
 * instead of inventing values.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FR_AGE_BANDS,
  FR_BACKGROUNDS,
  FR_PRESENTATION_OPTIONS,
  FR_VOICE_SETS,
  frPlateDescriptor,
  type FrCharacter,
} from "@/lib/fr-character";

const FAMILIES = [
  { key: "face", label: "Face" },
  { key: "hair", label: "Hair / facial hair" },
  { key: "skinTone", label: "Skin tone" },
  { key: "build", label: "Build" },
] as const;

export default function FrCreate() {
  const [name, setName] = useState("");
  const [ageBand, setAgeBand] = useState("");
  const [voiceSet, setVoiceSet] = useState("");
  const [background, setBackground] = useState("");
  const [existing, setExisting] = useState<FrCharacter | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/member/fire-rescue")
      .then((r) => (r.ok ? r.json() : { character: null }))
      .then((j) => {
        if (!live) return;
        const c = (j as { character?: FrCharacter | null }).character ?? null;
        setExisting(c);
        if (c) {
          setName(c.name);
          setAgeBand(c.ageBand ?? "");
          setVoiceSet(c.voiceSet ?? "");
          setBackground(c.startingBackground ?? "");
        }
        setLoaded(true);
      })
      .catch(() => {
        if (live) setLoaded(true);
      });
    return () => {
      live = false;
    };
  }, []);

  async function save() {
    if (name.trim() === "") {
      setMsg("A character starts with a name — add one and save again.");
      return;
    }
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/member/fire-rescue", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          character: {
            name,
            ageBand: ageBand || null,
            voiceSet: voiceSet || null,
            startingBackground: background || null,
            uniform: { state: "recruit" },
          },
        }),
      });
      const j = (await res.json().catch(() => ({}))) as { character?: FrCharacter; error?: string };
      if (res.ok && j.character) {
        setExisting(j.character);
        setMsg(`Saved. ${frPlateDescriptor(j.character)} — your recruit stands at Chapter 0: The Decision.`);
      } else {
        setMsg(j.error ?? "The save did not land — nothing was recorded. Try again.");
      }
    } catch {
      setMsg("The save did not land — nothing was recorded. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <p className="lede">
        This creates a character <strong>record</strong>: a name, an age band, presentation descriptors, a voice set for
        radio calls, and a starting background — with a recruit uniform issued and a training record opened against the
        Desk&apos;s own courses. It does not create a rendered person; on the web, a character is the record, the
        uniform, and the plate description below.
      </p>

      {loaded && existing ? (
        <div className="card" style={{ marginBottom: 16 }}>
          <strong>Your firefighter:</strong> {frPlateDescriptor(existing)}
          <div style={{ marginTop: 6 }}>
            Chapter {existing.career.chapter} · Uniform: {existing.uniform.state === "recruit" ? "Recruit" : "None issued"} ·
            Training record: {existing.training.length} keyed tracks standing at not-started.
          </div>
        </div>
      ) : null}

      <div className="field">
        <label htmlFor="fr-name">Name</label>
        <input id="fr-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Your firefighter's name" />
      </div>
      <div className="field">
        <label htmlFor="fr-age">Age band</label>
        <select id="fr-age" value={ageBand} onChange={(e) => setAgeBand(e.target.value)}>
          <option value="">Choose an age band…</option>
          {FR_AGE_BANDS.map((b) => (
            <option key={b.value} value={b.value}>{b.label}</option>
          ))}
        </select>
      </div>

      {FAMILIES.map((f) => {
        const options = FR_PRESENTATION_OPTIONS[f.key];
        if (options.length === 0) {
          return (
            <div className="field" key={f.key}>
              <label>{f.label}</label>
              <p style={{ margin: 0 }}>
                Presentation descriptors for {f.label.toLowerCase()} are set when the game&apos;s art direction lands —
                the record carries the seat for them now, and no values are invented in the meantime.
              </p>
            </div>
          );
        }
        return (
          <div className="field" key={f.key}>
            <label>{f.label}</label>
            <p style={{ margin: 0 }}>{options.length} options stand of record.</p>
          </div>
        );
      })}

      <div className="field">
        <label htmlFor="fr-voice">Voice set — how your firefighter sounds on the radio</label>
        <select id="fr-voice" value={voiceSet} onChange={(e) => setVoiceSet(e.target.value)}>
          <option value="">Choose a voice set…</option>
          {FR_VOICE_SETS.map((v) => (
            <option key={v.value} value={v.value}>{v.label}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="fr-bg">Starting background — shapes the story and starting skills, never the exam answers</label>
        <select id="fr-bg" value={background} onChange={(e) => setBackground(e.target.value)}>
          <option value="">Choose a starting background…</option>
          {FR_BACKGROUNDS.map((b) => (
            <option key={b.value} value={b.value}>{b.label}</option>
          ))}
        </select>
      </div>

      <button className="btn" onClick={save} disabled={saving}>
        {saving ? "Saving…" : existing ? "Update my firefighter" : "Create my firefighter"}
      </button>
      {msg ? <p role="status" style={{ marginTop: 12 }}>{msg}</p> : null}
      <p style={{ marginTop: 16 }}>
        <Link className="btn alt" href="/lab/fire-rescue">Back to the city</Link>
      </p>
    </div>
  );
}
