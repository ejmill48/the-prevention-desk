/**
 * Kids Corner — flat cartoon SVG art (Dev Tranche 1, 2026-10-22).
 *
 * All art here is original, hand-drawn-in-code flat illustration in
 * the Phase 2 palette (firefighter red · friendly yellow/orange ·
 * sky blue · white · soft charcoal). Scenes are decorative carriers
 * for the game's real HTML hotspot buttons (positioned in % over the
 * scene box), so every interactive element is a true button — touch,
 * keyboard, and screen-reader paths come from the DOM, not the SVG.
 * No text is rendered inside any artwork.
 */

import { CHARACTERS } from "@/lib/kids";

const CHARCOAL = "#3B3B3B";

/* ------------------------------------------------------------------ */
/* Host portrait — Design Tranche 3 (Oct 23, 2026).                    */
/* Lessons and stories name a host in their data; this renders that  */
/* host's passed portrait (the Eric-passed flat set in                */
/* public/kids/characters/, referenced as-is — never redrawn) so     */
/* the crew member teaching the page is ON the page. Decorative:     */
/* the host's name is printed beside it in the calling surface. A    */
/* whole-crew host shows all five portraits in a row. An unknown     */
/* host renders nothing rather than a wrong face.                    */
/* ------------------------------------------------------------------ */
export function HostPortrait({ host }: { host: string }) {
  if (host === "The whole crew") {
    return (
      <span className="kids-host-crew" aria-hidden="true">
        {CHARACTERS.map((c) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={c.id}
            className="kids-host-portrait"
            src={c.icon}
            alt=""
            width={48}
            height={48}
          />
        ))}
      </span>
    );
  }
  const character = CHARACTERS.find((c) => c.name === host);
  if (!character) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="kids-host-portrait"
      src={character.icon}
      alt=""
      width={64}
      height={64}
      aria-hidden="true"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Homepage header — the cartoon fire station                          */
/* ------------------------------------------------------------------ */

export function StationScene() {
  return (
    <svg
      viewBox="0 0 1200 420"
      role="img"
      aria-label="A cartoon fire station with a fire truck parked outside on a sunny day"
      className="kids-station-scene"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect x="0" y="0" width="1200" height="420" fill="#BDE7FF" />
      <circle cx="1060" cy="70" r="42" fill="#FFD23F" stroke={CHARCOAL} strokeWidth="5" />
      <g fill="#FFFFFF" stroke={CHARCOAL} strokeWidth="4">
        <ellipse cx="220" cy="70" rx="70" ry="26" />
        <ellipse cx="270" cy="58" rx="52" ry="24" />
        <ellipse cx="880" cy="120" rx="60" ry="22" />
        <ellipse cx="925" cy="110" rx="44" ry="20" />
      </g>
      {/* station building */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="330" y="140" width="440" height="220" fill="#FFF6E9" />
        <path d="M310 145 L550 60 L790 145 Z" fill="#E63946" />
        <rect x="520" y="86" width="60" height="60" fill="#FFF6E9" />
        <circle cx="550" cy="112" r="14" fill="#FFD23F" />
        {/* bay doors */}
        <rect x="360" y="235" width="130" height="125" fill="#E63946" />
        <rect x="610" y="235" width="130" height="125" fill="#E63946" />
        <g stroke="#FFF6E9" strokeWidth="4">
          <line x1="360" y1="266" x2="490" y2="266" />
          <line x1="360" y1="297" x2="490" y2="297" />
          <line x1="360" y1="328" x2="490" y2="328" />
          <line x1="610" y1="266" x2="740" y2="266" />
          <line x1="610" y1="297" x2="740" y2="297" />
          <line x1="610" y1="328" x2="740" y2="328" />
        </g>
        <rect x="512" y="180" width="76" height="55" fill="#BDE7FF" />
        <line x1="550" y1="180" x2="550" y2="235" stroke={CHARCOAL} strokeWidth="4" />
      </g>
      {/* trees */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="238" y="290" width="16" height="70" fill="#8A5A33" />
        <circle cx="246" cy="262" r="46" fill="#7BC96F" />
        <rect x="838" y="290" width="16" height="70" fill="#8A5A33" />
        <circle cx="846" cy="262" r="46" fill="#7BC96F" />
      </g>
      {/* ground + road */}
      <rect x="0" y="360" width="1200" height="60" fill="#7BC96F" />
      <rect x="0" y="378" width="1200" height="42" fill="#5B5B66" />
      <g stroke="#FFD23F" strokeWidth="6" strokeDasharray="46 30">
        <line x1="0" y1="399" x2="1200" y2="399" />
      </g>
      {/* the truck (CSS drives it gently across the header; reduced-motion stills it) */}
      <g className="kids-truck-drive" stroke={CHARCOAL} strokeWidth="5">
        <rect x="60" y="300" width="150" height="62" rx="8" fill="#E63946" />
        <path d="M210 318 L246 318 L262 340 L262 362 L210 362 Z" fill="#E63946" />
        <rect x="216" y="324" width="26" height="18" fill="#BDE7FF" />
        <rect x="76" y="312" width="52" height="26" fill="#BDE7FF" />
        <rect x="52" y="330" width="10" height="20" fill="#FFD23F" />
        <circle cx="105" cy="366" r="17" fill="#3B3B3B" />
        <circle cx="105" cy="366" r="7" fill="#E8E8E8" />
        <circle cx="222" cy="366" r="17" fill="#3B3B3B" />
        <circle cx="222" cy="366" r="7" fill="#E8E8E8" />
        <rect x="128" y="282" width="58" height="18" rx="6" fill="#FFD23F" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Game rooms — Spot the Fire Hazard scenes (viewBox 800×500)          */
/* ------------------------------------------------------------------ */

function AlarmDecoy({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g stroke={CHARCOAL} strokeWidth="4">
      <circle cx={cx} cy={cy} r="24" fill="#FFFFFF" />
      <circle cx={cx} cy={cy} r="10" fill="#E8E8E8" />
      <circle cx={cx} cy={cy} r="3" fill="#E63946" stroke="none" />
    </g>
  );
}

function KitchenScene() {
  return (
    <svg viewBox="0 0 800 500" className="kids-room-scene" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="500" fill="#FFF6E9" />
      <rect y="450" width="800" height="50" fill="#E8B06F" />
      <AlarmDecoy cx={120} cy={45} />
      {/* top cabinets */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="30" y="70" width="740" height="80" fill="#F4A950" />
        <line x1="215" y1="70" x2="215" y2="150" />
        <line x1="400" y1="70" x2="400" y2="150" />
        <line x1="585" y1="70" x2="585" y2="150" />
        <circle cx="200" cy="112" r="5" fill={CHARCOAL} />
        <circle cx="385" cy="112" r="5" fill={CHARCOAL} />
        <circle cx="570" cy="112" r="5" fill={CHARCOAL} />
        <circle cx="700" cy="112" r="5" fill={CHARCOAL} />
      </g>
      {/* window over the sink */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="55" y="185" width="150" height="118" fill="#BDE7FF" />
        <circle cx="95" cy="220" r="16" fill="#FFD23F" />
        <line x1="130" y1="185" x2="130" y2="303" />
        <line x1="55" y1="244" x2="205" y2="244" />
      </g>
      {/* counter run */}
      <rect x="25" y="335" width="750" height="16" fill="#8A5A33" />
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="25" y="351" width="750" height="112" fill="#D97B3F" />
        <line x1="215" y1="351" x2="215" y2="463" />
        <line x1="500" y1="351" x2="500" y2="463" />
        <line x1="640" y1="351" x2="640" y2="463" />
      </g>
      {/* sink + faucet */}
      <g stroke={CHARCOAL} strokeWidth="4" fill="none">
        <path d="M120 335 L120 310 Q120 292 142 292 L168 292" />
        <rect x="92" y="330" width="110" height="10" fill="#C0C8D0" stroke={CHARCOAL} />
      </g>
      {/* stove with burners, oven, and THE TOWEL draped on it */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="330" y="298" width="150" height="14" fill="#3B3B3B" />
        <circle cx="362" cy="305" r="10" fill="#5B5B66" />
        <circle cx="448" cy="305" r="10" fill="#5B5B66" />
        <rect x="338" y="352" width="134" height="100" fill="#5B5B66" />
        <rect x="356" y="372" width="98" height="52" fill="#2E2E38" />
        <rect x="338" y="338" width="134" height="10" fill="#C0C8D0" />
      </g>
      {/* towel hazard — striped towel hanging over the oven handle */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <path d="M386 344 L424 344 L424 402 Q405 412 386 402 Z" fill="#7ED0FF" />
        <line x1="386" y1="366" x2="424" y2="366" stroke="#FFFFFF" strokeWidth="6" />
        <line x1="386" y1="384" x2="424" y2="384" stroke="#FFFFFF" strokeWidth="6" />
      </g>
      {/* fruit bowl decoy */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <circle cx="288" cy="306" r="13" fill="#E63946" />
        <circle cx="308" cy="298" r="13" fill="#FFB300" />
        <circle cx="322" cy="308" r="13" fill="#7BC96F" />
        <path d="M262 318 L338 318 Q330 342 300 342 Q270 342 262 318 Z" fill="#4ECDC4" />
      </g>
      {/* matches + lighter hazard on the counter */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="176" y="308" width="58" height="24" fill="#E63946" />
        <rect x="186" y="314" width="38" height="12" fill="#FFFFFF" />
        <g stroke="#8A5A33" strokeWidth="4">
          <line x1="238" y1="332" x2="252" y2="306" />
          <line x1="246" y1="332" x2="262" y2="308" />
        </g>
        <circle cx="253" cy="304" r="5" fill="#E63946" stroke="none" />
        <circle cx="263" cy="306" r="5" fill="#E63946" stroke="none" />
        <rect x="150" y="298" width="15" height="34" rx="4" fill="#FFD23F" />
      </g>
      {/* toaster + FRAYED CORD hazard */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="500" y="290" width="70" height="46" rx="8" fill="#C0C8D0" />
        <rect x="512" y="284" width="46" height="10" rx="4" fill="#3B3B3B" />
        <line x1="570" y1="302" x2="582" y2="302" />
      </g>
      <path d="M570 318 C600 342 586 378 606 396" fill="none" stroke={CHARCOAL} strokeWidth="5" />
      <g stroke="#FFB300" strokeWidth="4" strokeLinecap="round">
        <line x1="584" y1="352" x2="574" y2="342" />
        <line x1="592" y1="358" x2="592" y2="344" />
        <line x1="600" y1="352" x2="608" y2="342" />
      </g>
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="598" y="392" width="26" height="34" fill="#FFFFFF" />
        <line x1="611" y1="400" x2="611" y2="408" />
        <line x1="611" y1="412" x2="611" y2="420" />
      </g>
      {/* fridge */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="688" y="180" width="88" height="272" rx="8" fill="#BFE3F0" />
        <line x1="688" y1="262" x2="776" y2="262" />
        <line x1="700" y1="216" x2="700" y2="246" />
        <line x1="700" y1="282" x2="700" y2="322" />
      </g>
    </svg>
  );
}

function LivingRoomScene() {
  return (
    <svg viewBox="0 0 800 500" className="kids-room-scene" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="500" fill="#EAF6FF" />
      <rect y="450" width="800" height="50" fill="#C89B6A" />
      <AlarmDecoy cx={400} cy={45} />
      {/* curtain + candle hazard (left of the fireplace mantel run) */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <path d="M205 60 L285 60 L278 300 Q262 282 246 300 Q230 282 214 300 Z" fill="#FF8FA3" />
        <rect x="196" y="48" width="98" height="12" fill="#8A5A33" />
      </g>
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="224" y="162" width="16" height="38" fill="#FFFFFF" />
        <path d="M232 138 Q244 152 232 160 Q220 152 232 138 Z" fill="#FFB300" />
      </g>
      {/* fireplace with CLOSED SCREEN decoy */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="35" y="215" width="170" height="237" fill="#C1553B" />
        <rect x="25" y="198" width="190" height="17" fill="#8A5A33" />
        <rect x="70" y="300" width="100" height="152" fill="#2E2E38" />
        <path d="M120 440 Q100 400 120 372 Q140 400 120 440 Z" fill="#FF7B33" />
        <path d="M120 440 Q110 414 120 396 Q130 414 120 440 Z" fill="#FFD23F" />
        <rect x="62" y="292" width="116" height="160" fill="#FFD23F" fillOpacity="0.14" />
        <g stroke="#FFD23F" strokeWidth="2">
          <line x1="62" y1="332" x2="178" y2="332" />
          <line x1="62" y1="372" x2="178" y2="372" />
          <line x1="62" y1="412" x2="178" y2="412" />
          <line x1="91" y1="292" x2="91" y2="452" />
          <line x1="120" y1="292" x2="120" y2="452" />
          <line x1="149" y1="292" x2="149" y2="452" />
        </g>
      </g>
      {/* rug + sofa */}
      <ellipse cx="450" cy="466" rx="185" ry="20" fill="#FFE29A" stroke={CHARCOAL} strokeWidth="4" />
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="300" y="268" width="300" height="76" rx="18" fill="#4ECDC4" />
        <rect x="284" y="322" width="332" height="56" rx="16" fill="#3FBFB4" />
        <rect x="284" y="300" width="44" height="96" rx="16" fill="#4ECDC4" />
        <rect x="572" y="300" width="44" height="96" rx="16" fill="#4ECDC4" />
        <line x1="450" y1="268" x2="450" y2="344" />
        <line x1="306" y1="396" x2="306" y2="420" />
        <line x1="594" y1="396" x2="594" y2="420" />
      </g>
      {/* space heater + BLANKET hazard */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="622" y="348" width="72" height="100" rx="8" fill="#5B5B66" />
        <g stroke="#FFB300" strokeWidth="4">
          <line x1="634" y1="372" x2="682" y2="372" />
          <line x1="634" y1="392" x2="682" y2="392" />
          <line x1="634" y1="412" x2="682" y2="412" />
        </g>
        <path d="M600 322 L664 322 L664 402 Q632 416 600 402 Z" fill="#B388FF" />
        <line x1="600" y1="352" x2="664" y2="352" stroke="#FFFFFF" strokeWidth="6" />
      </g>
      {/* front door BLOCKED BY BOXES hazard */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="716" y="128" width="80" height="324" fill="#8A5A33" />
        <rect x="730" y="150" width="52" height="70" fill="#BDE7FF" />
        <circle cx="730" cy="300" r="6" fill="#FFD23F" />
        <rect x="700" y="392" width="92" height="58" fill="#FFD23F" />
        <rect x="716" y="344" width="66" height="50" fill="#FF6B6B" />
        <circle cx="748" cy="330" r="14" fill="#4ECDC4" />
      </g>
    </svg>
  );
}

function BedroomScene() {
  return (
    <svg viewBox="0 0 800 500" className="kids-room-scene" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="500" fill="#F3EFFF" />
      <rect y="450" width="800" height="50" fill="#C89B6A" />
      {/* MISSING smoke alarm — dashed empty ceiling spot (hazard) */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="388" y="14" width="24" height="10" fill="#C0C8D0" />
        <circle cx="400" cy="48" r="24" fill="#FFFFFF" fillOpacity="0.45" strokeDasharray="7 7" />
      </g>
      {/* nightstand + lamp decoy */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="42" y="342" width="62" height="92" fill="#C97B4A" />
        <line x1="42" y1="388" x2="104" y2="388" />
        <path d="M58 342 L62 300 L88 300 L92 342 Z" fill="#5B5B66" />
        <path d="M52 300 L98 300 L86 258 L64 258 Z" fill="#FFD23F" />
      </g>
      {/* bed with teddy decoy */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="108" y="228" width="26" height="196" fill="#8A5A33" />
        <rect x="134" y="318" width="304" height="58" rx="10" fill="#DFF3FF" />
        <rect x="134" y="318" width="196" height="58" rx="10" fill="#FF8FA3" />
        <rect x="148" y="282" width="94" height="42" rx="12" fill="#FFFFFF" />
        <rect x="134" y="376" width="304" height="14" fill="#8A5A33" />
        <line x1="160" y1="390" x2="160" y2="424" />
        <line x1="412" y1="390" x2="412" y2="424" />
      </g>
      <g stroke={CHARCOAL} strokeWidth="4">
        <circle cx="272" cy="252" r="17" fill="#C98A5A" />
        <circle cx="257" cy="238" r="8" fill="#C98A5A" />
        <circle cx="287" cy="238" r="8" fill="#C98A5A" />
        <ellipse cx="272" cy="288" rx="20" ry="24" fill="#C98A5A" />
        <ellipse cx="272" cy="292" rx="10" ry="13" fill="#EBD3AE" />
      </g>
      {/* rug with CORD UNDER IT hazard */}
      <rect x="300" y="424" width="232" height="46" rx="12" fill="#BDE7FF" stroke={CHARCOAL} strokeWidth="4" />
      <path d="M772 396 C700 420 620 438 556 444" fill="none" stroke={CHARCOAL} strokeWidth="5" />
      <path d="M532 446 L300 446" fill="none" stroke={CHARCOAL} strokeWidth="5" strokeDasharray="10 12" opacity="0.55" />
      <g stroke="#FFB300" strokeWidth="4" strokeLinecap="round">
        <line x1="540" y1="436" x2="530" y2="426" />
        <line x1="548" y1="442" x2="548" y2="428" />
        <line x1="556" y1="436" x2="564" y2="426" />
      </g>
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="764" y="378" width="26" height="34" fill="#FFFFFF" />
        <line x1="777" y1="386" x2="777" y2="394" />
        <line x1="777" y1="398" x2="777" y2="406" />
      </g>
      {/* window BLOCKED BY DRESSER hazard */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="566" y="94" width="158" height="204" fill="#BDE7FF" />
        <line x1="645" y1="94" x2="645" y2="298" />
        <line x1="566" y1="196" x2="724" y2="196" />
        <rect x="548" y="298" width="186" height="152" fill="#C97B4A" />
        <line x1="548" y1="348" x2="734" y2="348" />
        <line x1="548" y1="398" x2="734" y2="398" />
        <circle cx="641" cy="324" r="5" fill={CHARCOAL} />
        <circle cx="641" cy="374" r="5" fill={CHARCOAL} />
        <circle cx="641" cy="424" r="5" fill={CHARCOAL} />
      </g>
      {/* plain poster shape (no text in art) */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="180" y="80" width="110" height="84" fill="#FFE29A" />
        <path d="M196 148 L228 108 L252 132 L264 118 L276 148 Z" fill="#7BC96F" />
        <circle cx="262" cy="100" r="9" fill="#FFB300" />
      </g>
    </svg>
  );
}

function GarageScene() {
  return (
    <svg viewBox="0 0 800 500" className="kids-room-scene" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="500" fill="#EFF3E6" />
      <rect y="450" width="800" height="50" fill="#A7B0BA" />
      {/* big garage door (vehicle door) */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="36" y="86" width="300" height="364" fill="#C0C8D0" />
        <line x1="36" y1="177" x2="336" y2="177" />
        <line x1="36" y1="268" x2="336" y2="268" />
        <line x1="36" y1="359" x2="336" y2="359" />
        <rect x="76" y="112" width="52" height="40" fill="#BDE7FF" />
        <rect x="160" y="112" width="52" height="40" fill="#BDE7FF" />
        <rect x="244" y="112" width="52" height="40" fill="#BDE7FF" />
      </g>
      {/* shelf with neat boxes and jars */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="368" y="96" width="200" height="12" fill="#8A5A33" />
        <rect x="382" y="58" width="44" height="38" fill="#FFD23F" />
        <rect x="438" y="66" width="30" height="30" fill="#BFE3F0" />
        <rect x="478" y="52" width="52" height="44" fill="#FF6B6B" />
        <rect x="540" y="66" width="24" height="30" fill="#BFE3F0" />
      </g>
      {/* coiled garden hose decoy on a wall hook */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <circle cx="416" cy="162" r="42" fill="none" stroke="#2E9E4F" strokeWidth="10" />
        <circle cx="416" cy="162" r="22" fill="none" stroke="#2E9E4F" strokeWidth="8" />
        <rect x="408" y="106" width="16" height="16" fill="#8A5A33" />
      </g>
      {/* workbench */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="360" y="300" width="200" height="14" fill="#8A5A33" />
        <rect x="376" y="314" width="14" height="136" fill="#8A5A33" />
        <rect x="530" y="314" width="14" height="136" fill="#8A5A33" />
        <rect x="392" y="262" width="34" height="38" rx="6" fill="#E63946" />
        <rect x="452" y="270" width="52" height="30" rx="6" fill="#FFD23F" />
      </g>
      {/* HURT CORD hazard — outlet, drooping frayed cord, floor charger */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="576" y="248" width="26" height="34" fill="#FFFFFF" />
        <line x1="589" y1="256" x2="589" y2="264" />
        <line x1="589" y1="268" x2="589" y2="276" />
      </g>
      <path d="M589 282 C560 320 596 372 566 408" fill="none" stroke={CHARCOAL} strokeWidth="5" />
      <g stroke="#FFB300" strokeWidth="4" strokeLinecap="round">
        <line x1="574" y1="344" x2="564" y2="334" />
        <line x1="582" y1="350" x2="582" y2="336" />
        <line x1="590" y1="344" x2="598" y2="334" />
      </g>
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="528" y="410" width="58" height="28" rx="6" fill="#5B5B66" />
        <circle cx="572" cy="424" r="5" fill="#E63946" stroke="none" />
      </g>
      {/* water heater */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="632" y="206" width="78" height="244" rx="16" fill="#BFE3F0" />
        <rect x="656" y="182" width="30" height="26" fill="#5B5B66" />
        <rect x="650" y="392" width="42" height="34" fill="#2E2E38" />
        <path d="M671 420 Q662 406 671 396 Q680 406 671 420 Z" fill="#FFB300" stroke="none" />
      </g>
      {/* CANS hazard at the water heater's base */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="566" y="398" width="24" height="50" rx="4" fill="#E63946" />
        <rect x="594" y="386" width="24" height="62" rx="4" fill="#FFB300" />
        <rect x="572" y="410" width="12" height="14" fill="#FFFFFF" />
        <rect x="600" y="398" width="12" height="14" fill="#FFFFFF" />
      </g>
      {/* side door BLOCKED BY BOXES hazard */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="716" y="128" width="80" height="322" fill="#8A5A33" />
        <rect x="730" y="150" width="52" height="70" fill="#BDE7FF" />
        <circle cx="730" cy="300" r="6" fill="#FFD23F" />
        <rect x="700" y="392" width="92" height="58" fill="#FFD23F" />
        <rect x="716" y="344" width="66" height="50" fill="#FF6B6B" />
      </g>
      {/* bicycle + helmet decoy */}
      <g stroke={CHARCOAL} strokeWidth="4" fill="none">
        <circle cx="98" cy="404" r="34" />
        <circle cx="206" cy="404" r="34" />
        <path d="M98 404 L146 348 L206 404 L128 404 L168 348 M146 348 L138 338 M168 348 L196 338" />
      </g>
      <g stroke={CHARCOAL} strokeWidth="4">
        <path d="M182 338 Q196 318 212 338 Z" fill="#FFD23F" />
        <line x1="180" y1="338" x2="214" y2="338" />
      </g>
    </svg>
  );
}

function ClassroomScene() {
  return (
    <svg viewBox="0 0 800 500" className="kids-room-scene" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="500" fill="#FFF9E8" />
      <rect y="450" width="800" height="50" fill="#C89B6A" />
      <AlarmDecoy cx={400} cy={45} />
      {/* chalkboard with chalk drawings (no lettering in art) */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="56" y="56" width="374" height="170" fill="#3E7C59" />
        <rect x="56" y="56" width="374" height="170" fill="none" stroke="#8A5A33" strokeWidth="8" />
      </g>
      <g stroke="#FFFFFF" strokeWidth="4" fill="none" opacity="0.9">
        <circle cx="120" cy="106" r="20" />
        <path d="M196 168 L196 118 L244 118 L244 168 Z M220 168 L220 140 L236 140 L236 168" />
        <path d="M300 160 Q330 120 360 160 Q388 128 404 160" />
        <circle cx="330" cy="92" r="10" />
      </g>
      {/* teacher desk + lamp */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="84" y="336" width="200" height="14" fill="#8A5A33" />
        <rect x="96" y="350" width="176" height="100" fill="#C97B4A" />
        <line x1="184" y1="350" x2="184" y2="450" />
        <rect x="120" y="300" width="52" height="36" fill="#FF6B6B" />
        <rect x="196" y="306" width="40" height="30" fill="#BFE3F0" />
      </g>
      <g stroke={CHARCOAL} strokeWidth="4">
        <path d="M252 336 L258 306 L272 306 L278 336 Z" fill="#5B5B66" />
        <path d="M246 306 L284 306 L272 272 L258 272 Z" fill="#FFD23F" />
      </g>
      {/* HURT CORD hazard — lamp cord down the desk and across the floor */}
      <path d="M266 336 C286 380 306 402 330 424" fill="none" stroke={CHARCOAL} strokeWidth="5" />
      <g stroke="#FFB300" strokeWidth="4" strokeLinecap="round">
        <line x1="302" y1="392" x2="292" y2="382" />
        <line x1="310" y1="398" x2="310" y2="384" />
        <line x1="318" y1="392" x2="326" y2="382" />
      </g>
      <path d="M330 424 L356 440" fill="none" stroke={CHARCOAL} strokeWidth="5" />
      {/* student desks */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="392" y="338" width="96" height="12" fill="#F4A950" />
        <rect x="402" y="350" width="10" height="84" fill="#8A5A33" />
        <rect x="468" y="350" width="10" height="84" fill="#8A5A33" />
        <rect x="516" y="338" width="96" height="12" fill="#F4A950" />
        <rect x="526" y="350" width="10" height="84" fill="#8A5A33" />
        <rect x="592" y="350" width="10" height="84" fill="#8A5A33" />
        <rect x="416" y="306" width="44" height="32" rx="6" fill="#4ECDC4" />
        <rect x="540" y="306" width="44" height="32" rx="6" fill="#B388FF" />
      </g>
      {/* window + radiator with PAPER ART hazard hanging over it */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="462" y="64" width="184" height="176" fill="#BDE7FF" />
        <line x1="554" y1="64" x2="554" y2="240" />
        <line x1="462" y1="152" x2="646" y2="152" />
        <circle cx="508" cy="104" r="16" fill="#FFD23F" />
      </g>
      <line x1="486" y1="186" x2="622" y2="186" stroke={CHARCOAL} strokeWidth="3" />
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="496" y="188" width="34" height="66" fill="#FF8FA3" />
        <rect x="540" y="188" width="34" height="74" fill="#FFE29A" />
        <rect x="584" y="188" width="30" height="60" fill="#7ED0FF" />
      </g>
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="484" y="252" width="140" height="64" rx="8" fill="#C0C8D0" />
        <line x1="508" y1="252" x2="508" y2="316" />
        <line x1="532" y1="252" x2="532" y2="316" />
        <line x1="556" y1="252" x2="556" y2="316" />
        <line x1="580" y1="252" x2="580" y2="316" />
        <line x1="604" y1="252" x2="604" y2="316" />
      </g>
      {/* class plant decoy on its stand */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="652" y="240" width="44" height="10" fill="#8A5A33" />
        <line x1="660" y1="250" x2="660" y2="300" />
        <line x1="688" y1="250" x2="688" y2="300" />
        <path d="M658 240 L690 240 L684 210 L664 210 Z" fill="#C1553B" />
      </g>
      <g stroke="#2E9E4F" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M674 210 Q660 186 646 190" />
        <path d="M674 210 Q674 182 688 178" />
        <path d="M674 210 Q692 192 702 198" />
      </g>
      {/* classroom door BLOCKED BY BACKPACKS + BOXES hazard */}
      <g stroke={CHARCOAL} strokeWidth="4">
        <rect x="716" y="108" width="78" height="342" fill="#8A5A33" />
        <rect x="729" y="128" width="52" height="66" fill="#BDE7FF" />
        <circle cx="730" cy="290" r="6" fill="#FFD23F" />
        <rect x="700" y="398" width="90" height="52" fill="#FFD23F" />
        <path d="M716 356 L752 356 L758 398 L710 398 Z" fill="#4ECDC4" />
        <path d="M724 356 Q734 336 744 356" fill="none" />
        <rect x="752" y="368" width="38" height="30" fill="#FF6B6B" />
      </g>
    </svg>
  );
}

export function RoomScene({ roomId }: { roomId: string }) {
  if (roomId === "kitchen") return <KitchenScene />;
  if (roomId === "living-room") return <LivingRoomScene />;
  if (roomId === "garage") return <GarageScene />;
  if (roomId === "classroom") return <ClassroomScene />;
  return <BedroomScene />;
}

/* ------------------------------------------------------------------ */
/* Story spots — Picture Plan Item 7 (Oct 31, 2026), Supply Pack #1  */
/* §7 placement: one spot illustration at each story's head and one  */
/* at its turn, from the passed character art exactly as built —     */
/* never redrawn, never a stand-in. The head spot is the story's     */
/* host, the crew member the byline names as presenting the story.   */
/* The turn spot seats the crew member the story's own turning-      */
/* point beat names as its actor. A beat whose actor has no passed   */
/* art (an unnamed grown-up) gets no spot — the spot is skipped,     */
/* not invented. Placement lives here, beside the art, so the        */
/* passed story data in lib/kids-stories.ts is never touched.        */
/* ------------------------------------------------------------------ */

/** Turn spots by story id: the character seated, and the index of
 *  the story paragraph the spot stands before (the turn beat). */
export const STORY_TURN_SPOTS: Record<
  string,
  { characterId: string; beforeParagraph: number }
> = {
  /* ¶2: the Rookie knows the chirp's meaning and tells a grown-up. */
  "story-1": { characterId: "rookie", beforeParagraph: 1 },
  /* ¶3: the Rookie remembers the rule and stops his hand. */
  "story-2": { characterId: "rookie", beforeParagraph: 2 },
  /* ¶5: the practice run — "Rescue ran beside him." */
  "story-3": { characterId: "rescue", beforeParagraph: 4 },
  /* ¶3: the Rookie finds the matches down low and tells Blaze. */
  "story-4": { characterId: "rookie", beforeParagraph: 2 },
  /* ¶2: the kit comes out and the checking begins, Max leading. */
  "story-5": { characterId: "medic-max", beforeParagraph: 1 },
  /* Stories 6–9 (Oct 31, 2026 implementation; CD drafts of record,
     Eric's SME pass the same day) take this record's same form. */
  /* ¶5: the Rookie practices the words on the toy phone. */
  "story-6": { characterId: "rookie", beforeParagraph: 4 },
  /* ¶3: the lights blink and the Rookie reaches for the family's
     battery light — his prepared job. (Rescue's ¶4 comfort beat is
     named, not seated: one turn spot per story, and ¶3 is the
     turn.) */
  "story-7": { characterId: "rookie", beforeParagraph: 2 },
  /* ¶4: Blaze delivers the never-hide rule — the story's heart,
     from the host himself (Story 5's host-at-turn precedent).
     June has no passed art; no crew member stands in for her. */
  "story-8": { characterId: "captain-blaze", beforeParagraph: 3 },
  /* ¶3: Max checks June and names the heartbeat line on his bag —
     his portrait carries that very bag (Story 5's logic). */
  "story-9": { characterId: "medic-max", beforeParagraph: 2 },
};

/** One story spot: the character's passed full-body portrait,
 *  shown whole (never cropped), with the registry's own accessible
 *  description of the artwork. An unknown id renders nothing
 *  rather than a wrong face. */
export function StorySpot({ characterId }: { characterId: string }) {
  const character = CHARACTERS.find((c) => c.id === characterId);
  if (!character) return null;
  return (
    <figure className="kids-story-spot">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={character.art} alt={character.artDescription} />
    </figure>
  );
}

/** The head spot: the story's host, resolved by the host name the
 *  story data carries — the same lookup HostPortrait makes. */
export function StoryHeadSpot({ host }: { host: string }) {
  const character = CHARACTERS.find((c) => c.name === host);
  if (!character) return null;
  return <StorySpot characterId={character.id} />;
}
