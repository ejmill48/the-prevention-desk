/**
 * Kids Corner — virtual fire station tour art (prompt Phase 7;
 * Dev Tranche 3, 2026-10-23).
 *
 * Seven simple flat scenes, hand-drawn in code in the room's
 * palette, one per tour area. Scenes are decorative carriers for
 * the tour's real HTML hotspot buttons (positioned in % over the
 * scene box in StationTour), so every clickable object is a true
 * button. No text is rendered inside any artwork. The three drawn
 * objects in each scene sit at the LEFT / CENTER / RIGHT zones the
 * tour data names (hotspots: left 6–30%, center 38–62%, right
 * 70–94%, all 30–78% vertically).
 */

const CHARCOAL = "#3B3B3B";

function Room({ floor, children }: { floor: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 800 500" className="kids-room-scene" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="500" fill="#FFF6E9" />
      <rect y="440" width="800" height="60" fill={floor} />
      {children}
    </svg>
  );
}

/* Apparatus Bay — engine (L) · hose coil (C) · ladder (R) */
function BayScene() {
  return (
    <Room floor="#A7B0BA">
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="30" y="120" width="740" height="320" fill="#F3D9C8" />
        <line x1="30" y1="200" x2="770" y2="200" />
        <line x1="30" y1="280" x2="770" y2="280" />
        <line x1="30" y1="360" x2="770" y2="360" />
      </g>
      {/* engine */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="58" y="252" width="168" height="86" rx="8" fill="#E63946" />
        <path d="M226 276 L258 276 L276 304 L276 338 L226 338 Z" fill="#E63946" />
        <rect x="232" y="284" width="28" height="20" fill="#BDE7FF" />
        <rect x="76" y="266" width="58" height="30" fill="#BDE7FF" />
        <rect x="132" y="226" width="64" height="20" rx="6" fill="#FFD23F" />
        <circle cx="112" cy="344" r="20" fill="#3B3B3B" />
        <circle cx="112" cy="344" r="8" fill="#E8E8E8" />
        <circle cx="238" cy="344" r="20" fill="#3B3B3B" />
        <circle cx="238" cy="344" r="8" fill="#E8E8E8" />
      </g>
      {/* hose coil on a wall hook, nozzle resting on the floor */}
      <rect x="384" y="206" width="32" height="18" rx="4" fill="#8A5A33" stroke={CHARCOAL} strokeWidth="4" />
      <g fill="none">
        <circle cx="400" cy="292" r="58" stroke="#2F9E44" strokeWidth="17" />
        <circle cx="400" cy="292" r="30" stroke="#2F9E44" strokeWidth="13" />
      </g>
      <rect x="448" y="374" width="22" height="18" rx="4" fill="#5A626B" stroke={CHARCOAL} strokeWidth="4" />
      <path d="M470 376 L508 383 L470 392 Z" fill="#C0C8D0" stroke={CHARCOAL} strokeWidth="4" />
      {/* ladder leaning */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <line x1="586" y1="392" x2="688" y2="176" />
        <line x1="634" y1="392" x2="736" y2="176" />
      </g>
      <g stroke={CHARCOAL} strokeWidth="4">
        <line x1="606" y1="338" x2="654" y2="338" />
        <line x1="624" y1="298" x2="672" y2="298" />
        <line x1="642" y1="258" x2="690" y2="258" />
        <line x1="660" y1="218" x2="708" y2="218" />
      </g>
    </Room>
  );
}

/* Training Room — lesson screen (L) · practice kit (C) · map table (R) */
function TrainingScene() {
  return (
    <Room floor="#C89B6A">
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="52" y="196" width="164" height="110" fill="#3E7C59" />
        <rect x="52" y="196" width="164" height="110" fill="none" stroke="#8A5A33" strokeWidth="7" />
        <line x1="134" y1="306" x2="134" y2="356" />
        <line x1="96" y1="356" x2="172" y2="356" />
      </g>
      <g stroke="#FFFFFF" strokeWidth="4" fill="none" opacity="0.9">
        <path d="M84 268 L116 224 L140 252 L156 236 L184 268 Z" />
        <circle cx="176" cy="222" r="9" />
      </g>
      {/* first-aid practice kit, resting on the floor */}
      <g transform="translate(0 72)">
        <g stroke={CHARCOAL} strokeWidth="5">
          <rect x="330" y="268" width="140" height="92" rx="10" fill="#E63946" />
          <path d="M372 268 L372 246 Q400 232 428 246 L428 268" fill="none" />
        </g>
        <path d="M352 316 L378 316 L388 298 L400 330 L410 316 L448 316" fill="none" stroke="#FFFFFF" strokeWidth="6" />
      </g>
      {/* practice table with a model house */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="566" y="284" width="180" height="14" fill="#8A5A33" />
        <line x1="586" y1="298" x2="586" y2="436" />
        <line x1="726" y1="298" x2="726" y2="436" />
        <rect x="608" y="236" width="104" height="48" fill="#FFFFFF" />
        <path d="M598 240 L660 202 L722 240 Z" fill="#E8EEF2" />
        <rect x="648" y="256" width="24" height="28" fill="#C0C8D0" strokeWidth="4" />
        <rect x="618" y="248" width="18" height="16" fill="#FFF3BF" strokeWidth="4" />
        <rect x="684" y="248" width="18" height="16" fill="#FFF3BF" strokeWidth="4" />
      </g>
    </Room>
  );
}

/* Gear Room — turnout coat (L) · air pack (C) · helmet (R) */
function GearScene() {
  return (
    <Room floor="#A7B0BA">
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="52" y="150" width="696" height="14" fill="#8A5A33" />
      </g>
      {/* coat + pants on a hook */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <path d="M104 164 L168 164 L186 226 L164 236 L164 300 L108 300 L108 236 L86 226 Z" fill="#3B3B66" />
        <rect x="108" y="368" width="24" height="66" fill="#3B3B66" />
        <rect x="140" y="368" width="24" height="66" fill="#3B3B66" />
        <rect x="108" y="300" width="56" height="68" fill="#3B3B66" />
      </g>
      <g stroke="#FFD23F" strokeWidth="7">
        <line x1="88" y1="262" x2="184" y2="262" />
        <line x1="108" y1="330" x2="164" y2="330" />
        <line x1="108" y1="410" x2="132" y2="410" />
        <line x1="140" y1="410" x2="164" y2="410" />
      </g>
      {/* air pack: cylinder + hose + mask */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="372" y="196" width="56" height="150" rx="24" fill="#C0C8D0" />
        <rect x="388" y="176" width="24" height="22" fill="#5B5B66" />
        <path d="M428 226 C470 250 470 300 442 330" fill="none" />
        <ellipse cx="438" cy="352" rx="30" ry="36" fill="#FFD23F" />
        <ellipse cx="438" cy="344" rx="17" ry="13" fill="#BDE7FF" />
      </g>
      {/* helmet on a shelf peg */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <path d="M592 300 Q592 224 656 224 Q720 224 720 300 Z" fill="#E63946" />
        <path d="M570 300 L742 300 L742 318 Q656 336 570 318 Z" fill="#E63946" />
        <path d="M632 236 L680 236 L672 282 L640 282 Z" fill="#FFD23F" />
        <rect x="584" y="392" width="144" height="12" fill="#8A5A33" />
      </g>
    </Room>
  );
}

/* Prevention Office — alarm display (L) · clipboard (C) · magnifier (R) */
function PreventionScene() {
  return (
    <Room floor="#C89B6A">
      {/* smoke alarm on a display stand */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <circle cx="140" cy="262" r="52" fill="#FFFFFF" />
        <circle cx="140" cy="262" r="22" fill="#E8E8E8" />
        <circle cx="140" cy="262" r="6" fill="#E63946" stroke="none" />
        <line x1="140" y1="314" x2="140" y2="392" />
        <line x1="104" y1="392" x2="176" y2="392" />
      </g>
      {/* clipboard with checklist (ticks, no lettering) */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="338" y="196" width="124" height="168" rx="10" fill="#C97B4A" />
        <rect x="352" y="214" width="96" height="136" fill="#FFFFFF" />
        <rect x="378" y="186" width="44" height="20" rx="6" fill="#5B5B66" />
      </g>
      <g stroke="#2E9E4F" strokeWidth="6" fill="none" strokeLinecap="round">
        <path d="M366 248 L378 260 L398 238" />
        <path d="M366 292 L378 304 L398 282" />
        <path d="M366 336 L378 348 L398 326" />
      </g>
      <g stroke="#A7B0BA" strokeWidth="6" strokeLinecap="round">
        <line x1="408" y1="250" x2="436" y2="250" />
        <line x1="408" y1="294" x2="436" y2="294" />
        <line x1="408" y1="338" x2="436" y2="338" />
      </g>
      {/* magnifier */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <circle cx="636" cy="268" r="62" fill="#BDE7FF" fillOpacity="0.55" />
        <line x1="682" y1="316" x2="728" y2="382" strokeWidth="16" strokeLinecap="round" />
      </g>
    </Room>
  );
}

/* EMS Room — medical bag (L) · stretcher (C) · heart monitor picture (R) */
function EmsScene() {
  return (
    <Room floor="#DDEBF5">
      {/* medical bag */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="66" y="276" width="150" height="98" rx="10" fill="#E63946" />
        <path d="M104 276 L104 252 Q141 236 178 252 L178 276" fill="none" />
      </g>
      <path d="M88 326 L116 326 L127 306 L140 344 L151 326 L194 326" fill="none" stroke="#FFFFFF" strokeWidth="6" />
      {/* stretcher */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="330" y="290" width="180" height="22" rx="10" fill="#FFB300" />
        <rect x="344" y="264" width="120" height="26" rx="12" fill="#FFFFFF" />
        <line x1="356" y1="312" x2="336" y2="368" />
        <line x1="484" y1="312" x2="504" y2="368" />
        <circle cx="332" cy="380" r="13" />
        <circle cx="508" cy="380" r="13" />
      </g>
      {/* heart monitor picture in a frame */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="592" y="206" width="150" height="112" fill="#2E2E38" />
      </g>
      <path d="M606 262 L640 262 L652 238 L668 284 L680 262 L728 262" fill="none" stroke="#7BC96F" strokeWidth="6" />
    </Room>
  );
}

/* Station Kitchen — stove (L) · crew table (C) · smoke alarm (R-top) */
function StationKitchenScene() {
  return (
    <Room floor="#E8B06F">
      {/* stove */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="66" y="266" width="150" height="14" fill="#3B3B3B" />
        <circle cx="100" cy="273" r="11" fill="#5B5B66" />
        <circle cx="182" cy="273" r="11" fill="#5B5B66" />
        <rect x="74" y="294" width="134" height="106" fill="#5B5B66" />
        <rect x="92" y="312" width="98" height="54" fill="#2E2E38" />
        <rect x="74" y="282" width="134" height="10" fill="#C0C8D0" />
        <rect x="118" y="222" width="46" height="44" rx="6" fill="#C0C8D0" />
        <path d="M126 222 Q141 202 156 222" fill="none" />
      </g>
      {/* crew table with bowls */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="330" y="300" width="190" height="14" fill="#8A5A33" />
        <line x1="350" y1="314" x2="350" y2="400" />
        <line x1="500" y1="314" x2="500" y2="400" />
        <path d="M368 276 L416 276 Q410 300 392 300 Q374 300 368 276 Z" fill="#4ECDC4" />
        <path d="M440 276 L488 276 Q482 300 464 300 Q446 300 440 276 Z" fill="#FF6B6B" />
      </g>
      {/* smoke alarm on the wall */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <circle cx="656" cy="252" r="46" fill="#FFFFFF" />
        <circle cx="656" cy="252" r="19" fill="#E8E8E8" />
        <circle cx="656" cy="252" r="5" fill="#E63946" stroke="none" />
      </g>
    </Room>
  );
}

/* Dispatch Room — map board (L) · headset & phone (C) · radio (R) */
function DispatchScene() {
  return (
    <Room floor="#D8DCE3">
      {/* big map board with roads and a star */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="52" y="196" width="170" height="150" fill="#DFF3FF" />
      </g>
      <g stroke="#A7B0BA" strokeWidth="5" fill="none">
        <path d="M66 246 L208 246 M66 300 L208 300 M104 210 L104 332 M160 210 L160 332" />
      </g>
      <path d="M137 262 L146 278 L164 279 L151 290 L155 307 L137 298 L120 307 L124 290 L110 279 L128 278 Z" fill="#FFB300" stroke={CHARCOAL} strokeWidth="3" />
      {/* headset on its stand + phone base */}
      <g stroke={CHARCOAL} strokeWidth="5" fill="none">
        <path d="M352 300 Q352 226 400 226 Q448 226 448 300" strokeWidth="12" />
        <path d="M448 296 Q448 330 414 336" strokeWidth="8" />
      </g>
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="338" y="292" width="26" height="44" rx="10" fill="#3B3B3B" />
        <rect x="436" y="292" width="26" height="44" rx="10" fill="#3B3B3B" />
        <circle cx="410" cy="340" r="8" fill="#E63946" stroke="none" />
        <rect x="352" y="368" width="96" height="34" rx="8" fill="#5B5B66" />
        <circle cx="372" cy="385" r="6" fill="#FFD23F" stroke="none" />
        <circle cx="396" cy="385" r="6" fill="#FFD23F" stroke="none" />
        <circle cx="420" cy="385" r="6" fill="#FFD23F" stroke="none" />
      </g>
      {/* radio with antenna */}
      <g stroke={CHARCOAL} strokeWidth="5">
        <rect x="612" y="262" width="76" height="128" rx="10" fill="#3B3B3B" />
        <line x1="668" y1="262" x2="700" y2="176" />
        <circle cx="702" cy="172" r="7" fill="#E63946" stroke="none" />
        <rect x="626" y="282" width="48" height="34" fill="#BDE7FF" />
      </g>
      <g stroke="#A7B0BA" strokeWidth="4" strokeLinecap="round">
        <line x1="626" y1="336" x2="674" y2="336" />
        <line x1="626" y1="350" x2="674" y2="350" />
        <line x1="626" y1="364" x2="674" y2="364" />
      </g>
    </Room>
  );
}

export function TourScene({ areaId }: { areaId: string }) {
  switch (areaId) {
    case "apparatus-bay":
      return <BayScene />;
    case "training-room":
      return <TrainingScene />;
    case "gear-room":
      return <GearScene />;
    case "prevention-office":
      return <PreventionScene />;
    case "ems-room":
      return <EmsScene />;
    case "station-kitchen":
      return <StationKitchenScene />;
    default:
      return <DispatchScene />;
  }
}
