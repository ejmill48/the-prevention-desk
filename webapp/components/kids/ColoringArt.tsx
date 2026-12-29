/**
 * Kids Corner — coloring sheet line art (Dev Tranche 1, 2026-10-22).
 *
 * Original black-and-white line illustrations, hand-drawn in code as
 * SVG: bold closed outlines, white interiors left open for crayons,
 * pencils, and markers (prompt Phase 4). Drawn at an 800×600 box and
 * printed on US Letter via the print-optimized sheet pages (posters
 * pattern — browser print; no PDF library, per the Phase 1 audit).
 * No watermarks. The only lettering anywhere is the badge's banner,
 * typeset as SVG text (Desk-typeset, not rendered art lettering).
 */

const INK = "#1F2430";
const SW = 7;

function Sheet({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <svg
      viewBox="0 0 800 600"
      role="img"
      aria-label={title}
      className="kids-coloring-art"
      preserveAspectRatio="xMidYMid meet"
    >
      <g fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

function Wheels({ cx1, cx2, cy }: { cx1: number; cx2: number; cy: number }) {
  return (
    <>
      <circle cx={cx1} cy={cy} r="46" fill="#FFFFFF" />
      <circle cx={cx1} cy={cy} r="20" />
      <circle cx={cx2} cy={cy} r="46" fill="#FFFFFF" />
      <circle cx={cx2} cy={cy} r="20" />
    </>
  );
}

function PersonFigure({
  x,
  y,
  scale = 1,
  inspector = false,
  cape = false,
}: {
  x: number;
  y: number;
  scale?: number;
  inspector?: boolean;
  cape?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {cape && <path d="M-12 92 Q-88 150 -70 292 L-18 292 Q-34 190 -12 92 Z" fill="#FFFFFF" />}
      {/* helmet or inspector cap */}
      {inspector ? (
        <>
          <path d="M-48 22 Q0 -28 48 22 L48 34 L-48 34 Z" fill="#FFFFFF" />
          <path d="M-62 34 L62 34 L62 48 L-62 48 Z" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <path d="M-54 28 Q0 -44 54 28 L54 40 L-54 40 Z" fill="#FFFFFF" />
          <path d="M-78 40 L78 40 L78 56 L-78 56 Z" fill="#FFFFFF" />
          <path d="M-18 2 L18 2 L24 34 L-24 34 Z" fill="#FFFFFF" />
        </>
      )}
      {/* head */}
      <circle cx="0" cy="76" r="34" fill="#FFFFFF" />
      <circle cx="-12" cy="72" r="3" fill={INK} stroke="none" />
      <circle cx="12" cy="72" r="3" fill={INK} stroke="none" />
      <path d="M-12 90 Q0 100 12 90" />
      {inspector && (
        <>
          <circle cx="-14" cy="72" r="13" fill="none" />
          <circle cx="14" cy="72" r="13" fill="none" />
          <path d="M-1 72 L1 72" />
        </>
      )}
      {/* coat / uniform */}
      <path d="M-48 116 L48 116 L58 246 L-58 246 Z" fill="#FFFFFF" />
      <path d="M0 116 L0 246 M-56 178 L56 178 M-54 214 L54 214" />
      <path d="M-48 132 L-92 204 L-66 218 L-42 174 M48 132 L92 204 L66 218 L42 174" />
      {/* legs and boots */}
      <path d="M-46 246 L46 246 L48 330 L16 330 L0 268 L-16 330 L-48 330 Z" fill="#FFFFFF" />
      <path d="M-52 330 L20 330 L20 352 L-64 352 L-64 340 Q-64 330 -52 330 Z" fill="#FFFFFF" />
      <path d="M12 330 L52 330 Q64 330 64 340 L64 352 L12 352 Z" fill="#FFFFFF" />
    </g>
  );
}

function SmallFigure({ x, y, scale = 1, child = false }: { x: number; y: number; scale?: number; child?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="0" cy="0" r={child ? 25 : 30} fill="#FFFFFF" />
      <path d="M-34 22 L34 22 L42 118 L-42 118 Z" fill="#FFFFFF" />
      <path d="M-34 42 L-66 92 M34 42 L66 92" />
      <path d="M-38 118 L-38 184 M38 118 L38 184" />
      <path d="M-52 184 L-24 184 M24 184 L52 184" />
    </g>
  );
}

function FireEngine() {
  return (
    <Sheet title="Coloring sheet: a fire engine">
      {/* body + hose bed */}
      <path d="M60 200 L470 200 L470 420 L60 420 Z" fill="#FFFFFF" />
      <path d="M84 224 L446 224" />
      <path d="M84 252 L446 252" />
      <path d="M84 280 L446 280" />
      {/* pump panel */}
      <rect x="300" y="310" width="140" height="86" rx="10" />
      <circle cx="332" cy="340" r="13" />
      <circle cx="372" cy="340" r="13" />
      <circle cx="412" cy="340" r="13" />
      <circle cx="332" cy="374" r="9" />
      <circle cx="372" cy="374" r="9" />
      <circle cx="412" cy="374" r="9" />
      {/* roll-up door */}
      <rect x="96" y="310" width="120" height="86" rx="8" />
      <path d="M96 332 L216 332 M96 354 L216 354 M96 376 L216 376" />
      {/* cab */}
      <path d="M470 420 L470 250 L560 250 L640 330 L700 330 Q730 330 730 380 L730 420" fill="#FFFFFF" />
      <path d="M492 272 L552 272 L612 330 L492 330 Z" fill="#FFFFFF" />
      <path d="M648 348 L716 348 Q722 348 722 380 L722 396 L648 396 Z" fill="#FFFFFF" />
      <path d="M470 396 L730 396" />
      <circle cx="700" cy="352" r="7" fill={INK} stroke="none" />
      {/* light bar + beacon */}
      <rect x="486" y="222" width="90" height="24" rx="10" />
      <path d="M510 222 L510 246 M552 222 L552 246" />
      {/* bumper + ground */}
      <path d="M40 420 L748 420" />
      <path d="M30 500 L770 500" strokeDasharray="26 20" />
      <Wheels cx1={170} cx2={610} cy={452} />
      <path d="M60 420 A46 46 0 0 1 280 420 M500 420 A46 46 0 0 1 720 420" />
    </Sheet>
  );
}

function LadderTruck() {
  return (
    <Sheet title="Coloring sheet: a ladder truck with its ladder raised">
      {/* raised aerial ladder */}
      <path d="M240 250 L640 60" />
      <path d="M268 282 L668 92" />
      <path d="M320 218 L348 250 M400 178 L428 210 M480 138 L508 170 M560 98 L588 130" />
      <path d="M640 60 L690 44 L700 66 L652 84" />
      {/* body */}
      <path d="M60 330 L470 330 L470 450 L60 450 Z" fill="#FFFFFF" />
      <path d="M88 356 L442 356 M88 384 L442 384 M88 412 L442 412" />
      {/* turntable */}
      <path d="M196 330 L316 330 L296 282 L216 282 Z" fill="#FFFFFF" />
      <circle cx="256" cy="306" r="12" />
      {/* cab */}
      <path d="M470 450 L470 330 L556 330 L632 396 L700 396 Q730 396 730 428 L730 450" fill="#FFFFFF" />
      <path d="M492 350 L548 350 L606 396 L492 396 Z" fill="#FFFFFF" />
      <rect x="486" y="306" width="84" height="22" rx="10" />
      {/* outriggers */}
      <path d="M120 450 L120 486 M96 486 L144 486 M660 450 L660 486 M636 486 L684 486" />
      <path d="M40 450 L748 450" />
      <Wheels cx1={180} cx2={600} cy={478} />
      <path d="M70 450 A46 46 0 0 1 290 450 M490 450 A46 46 0 0 1 710 450" />
    </Sheet>
  );
}

function FireStation() {
  return (
    <Sheet title="Coloring sheet: a fire station">
      {/* tower */}
      <rect x="352" y="60" width="96" height="180" fill="#FFFFFF" />
      <path d="M336 64 L400 22 L464 64" />
      <rect x="378" y="96" width="44" height="56" rx="20" fill="#FFFFFF" />
      <path d="M400 96 L400 152 M378 124 L422 124" />
      <circle cx="400" cy="196" r="18" />
      {/* main block + roof */}
      <path d="M110 240 L690 240 L690 500 L110 500 Z" fill="#FFFFFF" />
      <path d="M84 244 L400 150 L716 244" />
      {/* typeset sign (Desk-typeset lettering, not art lettering) */}
      <rect x="286" y="196" width="228" height="40" rx="8" fill="#FFFFFF" />
      <text
        x="400"
        y="225"
        textAnchor="middle"
        fontSize="25"
        fontWeight="700"
        letterSpacing="3"
        fill={INK}
        stroke="none"
        fontFamily="inherit"
      >
        FIRE STATION
      </text>
      {/* bay doors */}
      <rect x="150" y="300" width="150" height="200" fill="#FFFFFF" />
      <rect x="500" y="300" width="150" height="200" fill="#FFFFFF" />
      <path d="M150 350 L300 350 M150 400 L300 400 M150 450 L300 450 M500 350 L650 350 M500 400 L650 400 M500 450 L650 450" />
      <rect x="176" y="316" width="40" height="26" />
      <rect x="234" y="316" width="40" height="26" />
      <rect x="526" y="316" width="40" height="26" />
      <rect x="584" y="316" width="40" height="26" />
      {/* side door + windows */}
      <rect x="356" y="356" width="88" height="144" fill="#FFFFFF" />
      <rect x="372" y="372" width="56" height="52" />
      <circle cx="428" cy="452" r="5" fill={INK} stroke="none" />
      <rect x="150" y="262" width="64" height="20" />
      <rect x="586" y="262" width="64" height="20" />
      {/* flag */}
      <path d="M400 150 L400 84" />
      <path d="M400 84 L448 94 L400 106" fill="#FFFFFF" />
      {/* ground + bushes */}
      <path d="M60 500 L740 500" />
      <path d="M120 500 a22 18 0 0 1 44 0 M636 500 a22 18 0 0 1 44 0" fill="#FFFFFF" />
    </Sheet>
  );
}

function SmokeAlarm() {
  return (
    <Sheet title="Coloring sheet: a smoke alarm">
      {/* sound arcs */}
      <path d="M120 210 a150 150 0 0 1 0 180 M84 168 a210 210 0 0 1 0 264" />
      <path d="M680 210 a150 150 0 0 0 0 180 M716 168 a210 210 0 0 0 0 264" />
      {/* alarm body */}
      <circle cx="400" cy="300" r="155" fill="#FFFFFF" />
      <circle cx="400" cy="300" r="118" />
      {/* grille dots */}
      <g fill={INK} stroke="none">
        <circle cx="352" cy="252" r="8" /><circle cx="400" cy="240" r="8" /><circle cx="448" cy="252" r="8" />
        <circle cx="340" cy="300" r="8" /><circle cx="460" cy="300" r="8" />
        <circle cx="352" cy="348" r="8" /><circle cx="448" cy="348" r="8" />
      </g>
      {/* test button */}
      <circle cx="400" cy="300" r="30" fill="#FFFFFF" />
      {/* little house it guards */}
      <path d="M318 512 L400 452 L482 512" />
      <path d="M338 512 L338 556 L462 556 L462 512" fill="#FFFFFF" />
      <rect x="382" y="508" width="36" height="48" fill="#FFFFFF" />
      {/* stars */}
      <path d="M150 96 l7 16 17 2 -12 12 3 17 -15 -8 -15 8 3 -17 -12 -12 17 -2 Z" fill="#FFFFFF" />
      <path d="M648 84 l6 13 14 2 -10 10 2 14 -12 -7 -12 7 2 -14 -10 -10 14 -2 Z" fill="#FFFFFF" />
    </Sheet>
  );
}

function AcademyBadge() {
  return (
    <Sheet title="Coloring sheet: the Junior Fire Academy badge">
      {/* shield */}
      <path
        d="M400 62 L612 128 L612 300 Q612 452 400 540 Q188 452 188 300 L188 128 Z"
        fill="#FFFFFF"
      />
      <path
        d="M400 92 L582 146 L582 300 Q582 432 400 508 Q218 432 218 300 L218 146 Z"
        fill="#FFFFFF"
      />
      {/* flame */}
      <path
        d="M400 168 Q448 236 448 292 Q448 348 400 356 Q352 348 352 292 Q352 262 372 232 Q376 262 392 268 Q384 214 400 168 Z"
        fill="#FFFFFF"
      />
      <path d="M400 268 Q420 300 420 322 Q420 344 400 348 Q380 344 380 322 Q380 296 400 268 Z" fill="#FFFFFF" />
      {/* stars */}
      <path d="M282 210 l6 13 14 2 -10 10 2 14 -12 -7 -12 7 2 -14 -10 -10 14 -2 Z" fill="#FFFFFF" />
      <path d="M518 210 l6 13 14 2 -10 10 2 14 -12 -7 -12 7 2 -14 -10 -10 14 -2 Z" fill="#FFFFFF" />
      {/* banner with typeset words (Desk-typeset lettering) */}
      <path d="M238 396 L562 396 L586 428 L562 460 L238 460 L214 428 Z" fill="#FFFFFF" />
      <text
        x="400"
        y="438"
        textAnchor="middle"
        fontSize="30"
        fontWeight="700"
        letterSpacing="2"
        fill={INK}
        stroke="none"
        fontFamily="inherit"
      >
        JUNIOR FIRE ACADEMY
      </text>
    </Sheet>
  );
}

function ProtectiveGear() {
  return (
    <Sheet title="Coloring sheet: a firefighter wearing protective gear">
      <circle cx="400" cy="300" r="238" fill="#FFFFFF" />
      <path d="M188 512 Q400 458 612 512" />
      <PersonFigure x={400} y={92} scale={1.18} />
      {/* SCBA cylinder and hose over one shoulder */}
      <rect x="486" y="222" width="42" height="150" rx="21" fill="#FFFFFF" />
      <path d="M486 258 Q572 286 514 354" />
      <circle cx="512" cy="362" r="20" fill="#FFFFFF" />
      <path d="M160 150 l8 18 18 2 -13 13 3 18 -16 -9 -16 9 3 -18 -13 -13 18 -2 Z" fill="#FFFFFF" />
      <path d="M640 150 l8 18 18 2 -13 13 3 18 -16 -9 -16 9 3 -18 -13 -13 18 -2 Z" fill="#FFFFFF" />
    </Sheet>
  );
}

function HelpingFamily() {
  return (
    <Sheet title="Coloring sheet: a firefighter helping a family outside a home">
      {/* house behind the safe outdoor meeting scene */}
      <path d="M66 180 L250 82 L434 180 L434 500 L66 500 Z" fill="#FFFFFF" />
      <path d="M44 184 L250 58 L456 184" />
      <rect x="204" y="330" width="92" height="170" fill="#FFFFFF" />
      <rect x="106" y="230" width="72" height="66" fill="#FFFFFF" />
      <rect x="322" y="230" width="72" height="66" fill="#FFFFFF" />
      {/* firefighter gesturing toward the family and meeting tree */}
      <PersonFigure x={520} y={196} scale={0.92} />
      <path d="M574 302 L646 250" />
      <SmallFigure x={682} y={260} scale={0.82} />
      <SmallFigure x={724} y={316} scale={0.66} child />
      {/* meeting tree */}
      <path d="M92 512 L724 512" strokeDasharray="22 18" />
      <path d="M112 500 L112 420" />
      <circle cx="112" cy="382" r="52" fill="#FFFFFF" />
      <circle cx="76" cy="404" r="34" fill="#FFFFFF" />
      <circle cx="148" cy="404" r="34" fill="#FFFFFF" />
    </Sheet>
  );
}

function FirehouseDog() {
  return (
    <Sheet title="Coloring sheet: Rescue, a big fluffy white firehouse dog">
      <circle cx="400" cy="302" r="238" fill="#FFFFFF" />
      {/* curled tail */}
      <path d="M602 350 Q700 300 662 218 Q636 164 574 196 Q626 214 620 264 Q614 318 552 326" fill="#FFFFFF" />
      {/* fluffy body made of rounded cloud contours */}
      <path d="M218 352 Q168 286 238 238 Q258 174 348 184 Q420 130 500 184 Q590 184 604 262 Q664 306 610 384 Q626 470 520 486 L286 486 Q184 470 204 396 Q196 374 218 352 Z" fill="#FFFFFF" />
      <path d="M250 260 a34 28 0 0 1 58 -18 M282 216 a38 30 0 0 1 62 -12 M492 226 a36 30 0 0 1 50 26 M540 308 a34 28 0 0 1 24 44" />
      {/* upright ears and head */}
      <path d="M304 204 L282 104 L360 158 M496 204 L518 104 L440 158" fill="#FFFFFF" />
      <circle cx="400" cy="236" r="104" fill="#FFFFFF" />
      <path d="M322 190 Q400 142 478 190" />
      <circle cx="356" cy="230" r="8" fill={INK} stroke="none" />
      <circle cx="444" cy="230" r="8" fill={INK} stroke="none" />
      <ellipse cx="400" cy="264" rx="24" ry="17" fill="#FFFFFF" />
      <path d="M376 286 Q400 308 424 286 M400 282 L400 296" />
      <path d="M382 304 Q400 330 418 304 L412 338 Q400 348 388 338 Z" fill="#FFFFFF" />
      {/* bandana and legs/paws */}
      <path d="M318 316 L482 316 L400 398 Z" fill="#FFFFFF" />
      <circle cx="372" cy="344" r="5" fill={INK} stroke="none" />
      <circle cx="404" cy="358" r="5" fill={INK} stroke="none" />
      <circle cx="432" cy="342" r="5" fill={INK} stroke="none" />
      <path d="M282 462 L282 528 Q282 548 306 548 L356 548 L356 486 M444 486 L444 548 L494 548 Q518 548 518 528 L518 462" fill="#FFFFFF" />
      <path d="M292 528 L346 528 M454 528 L508 528" />
      {/* waving raised foreleg */}
      <path d="M520 342 Q602 306 622 238" />
      <ellipse cx="628" cy="224" rx="34" ry="44" fill="#FFFFFF" />
      <path d="M608 204 L606 188 M628 198 L628 180 M648 204 L650 188" />
      <path d="M120 512 Q400 482 680 512" />
    </Sheet>
  );
}

function FireHydrant() {
  return (
    <Sheet title="Coloring sheet: a fire hydrant">
      <path d="M70 516 L730 516" />
      <path d="M104 516 Q130 462 176 516 M624 516 Q650 462 696 516" fill="#FFFFFF" />
      {/* body */}
      <path d="M330 210 L470 210 L486 474 L314 474 Z" fill="#FFFFFF" />
      <path d="M300 474 L500 474 L520 516 L280 516 Z" fill="#FFFFFF" />
      <path d="M314 282 L486 282 M320 398 L480 398" />
      {/* dome and top nut */}
      <path d="M326 212 Q330 118 400 104 Q470 118 474 212" fill="#FFFFFF" />
      <rect x="376" y="62" width="48" height="48" rx="8" fill="#FFFFFF" />
      <circle cx="400" cy="52" r="20" fill="#FFFFFF" />
      {/* side caps and chains */}
      <circle cx="306" cy="330" r="54" fill="#FFFFFF" />
      <circle cx="306" cy="330" r="28" fill="#FFFFFF" />
      <circle cx="494" cy="330" r="54" fill="#FFFFFF" />
      <circle cx="494" cy="330" r="28" fill="#FFFFFF" />
      <path d="M330 382 Q400 432 470 382" strokeDasharray="12 12" />
      <circle cx="400" cy="330" r="34" fill="#FFFFFF" />
      <path d="M386 316 L414 316 M386 344 L414 344 M400 302 L400 358" />
      {/* hose connection bolts */}
      <g fill={INK} stroke="none">
        <circle cx="340" cy="238" r="6" /><circle cx="460" cy="238" r="6" />
        <circle cx="336" cy="448" r="6" /><circle cx="464" cy="448" r="6" />
      </g>
    </Sheet>
  );
}

function HelmetAndBoots() {
  return (
    <Sheet title="Coloring sheet: a firefighter helmet and boots">
      {/* helmet */}
      <path d="M176 236 Q190 82 400 72 Q610 82 624 236" fill="#FFFFFF" />
      <path d="M110 236 L690 236 Q724 236 724 268 Q724 298 676 298 L124 298 Q76 298 76 268 Q76 236 110 236 Z" fill="#FFFFFF" />
      <path d="M400 104 L458 146 L448 226 L352 226 L342 146 Z" fill="#FFFFFF" />
      <path d="M400 132 Q424 164 424 188 Q424 210 400 216 Q376 210 376 188 Q376 164 400 132 Z" fill="#FFFFFF" />
      <path d="M230 236 Q250 150 330 122 M470 122 Q550 150 570 236" />
      {/* pair of boots */}
      <path d="M196 348 L292 348 L292 474 L368 474 Q394 474 394 500 L394 522 L196 522 Z" fill="#FFFFFF" />
      <path d="M430 348 L526 348 L526 474 L602 474 Q628 474 628 500 L628 522 L430 522 Z" fill="#FFFFFF" />
      <path d="M196 394 L292 394 M430 394 L526 394 M196 438 L292 438 M430 438 L526 438" />
      <path d="M214 322 L274 322 L274 348 M456 322 L516 322 L516 348" />
    </Sheet>
  );
}

function HoldingHose() {
  return (
    <Sheet title="Coloring sheet: a firefighter holding a hose">
      <path d="M64 516 L736 516" strokeDasharray="24 18" />
      <PersonFigure x={286} y={104} scale={1.08} />
      {/* arms meet the nozzle; hose is a broad double outline */}
      <path d="M342 258 L522 348 M368 286 L540 374" />
      <path d="M522 348 L584 326 L600 354 L548 382 Z" fill="#FFFFFF" />
      <path d="M548 382 Q500 470 356 486 Q190 504 118 452" />
      <path d="M522 402 Q430 516 238 512 Q116 508 84 462" />
      {/* separate coil on the ground */}
      <circle cx="646" cy="452" r="58" fill="#FFFFFF" />
      <circle cx="646" cy="452" r="34" fill="#FFFFFF" />
      <circle cx="646" cy="452" r="12" fill="#FFFFFF" />
      {/* open droplet shapes, no fire scene */}
      <path d="M626 250 Q650 282 650 304 Q650 326 626 326 Q602 326 602 304 Q602 282 626 250 Z" fill="#FFFFFF" />
      <path d="M688 300 Q706 326 706 344 Q706 362 688 362 Q670 362 670 344 Q670 326 688 300 Z" fill="#FFFFFF" />
    </Sheet>
  );
}

function Ambulance() {
  return (
    <Sheet title="Coloring sheet: an ambulance">
      <path d="M54 200 L470 200 L470 420 L54 420 Z" fill="#FFFFFF" />
      <rect x="92" y="238" width="150" height="112" rx="10" fill="#FFFFFF" />
      <path d="M142 238 L142 350 M192 238 L192 350" />
      {/* heartbeat line, never a Star of Life */}
      <path d="M282 268 L322 268 L340 238 L366 326 L388 268 L438 268" />
      <rect x="282" y="356" width="156" height="34" rx="8" fill="#FFFFFF" />
      {/* cab */}
      <path d="M470 420 L470 250 L560 250 L642 330 L704 330 Q732 330 732 380 L732 420" fill="#FFFFFF" />
      <path d="M494 272 L552 272 L614 330 L494 330 Z" fill="#FFFFFF" />
      <path d="M648 350 L718 350 Q724 350 724 382 L724 398 L648 398 Z" fill="#FFFFFF" />
      <rect x="492" y="218" width="92" height="26" rx="12" fill="#FFFFFF" />
      <path d="M516 218 L516 244 M562 218 L562 244" />
      <path d="M40 420 L748 420 M30 500 L770 500" strokeDasharray="26 20" />
      <Wheels cx1={170} cx2={610} cy={452} />
    </Sheet>
  );
}

function EmtHelping() {
  return (
    <Sheet title="Coloring sheet: an EMT helping someone">
      {/* calm room backdrop */}
      <rect x="70" y="72" width="660" height="388" fill="#FFFFFF" />
      <rect x="104" y="108" width="150" height="112" fill="#FFFFFF" />
      <path d="M104 164 L254 164 M179 108 L179 220" />
      <circle cx="646" cy="150" r="42" fill="#FFFFFF" />
      <path d="M646 150 L646 122 M646 150 L668 164" />
      {/* Medic figure */}
      <PersonFigure x={286} y={150} scale={0.92} inspector />
      {/* medical bag with heartbeat line */}
      <path d="M382 404 L520 404 L532 500 L370 500 Z" fill="#FFFFFF" />
      <path d="M414 404 Q420 356 452 356 Q484 356 490 404" />
      <path d="M402 452 L430 452 L444 426 L462 474 L476 452 L502 452" />
      {/* seated neighbor on a bench */}
      <circle cx="616" cy="252" r="38" fill="#FFFFFF" />
      <path d="M580 292 L650 292 L660 382 L574 382 Z" fill="#FFFFFF" />
      <path d="M582 326 L520 372 M650 326 L696 364" />
      <path d="M590 382 L590 470 L548 470 M642 382 L642 470 L690 470" />
      <path d="M520 470 L716 470" />
      <path d="M92 516 L724 516" strokeDasharray="22 18" />
    </Sheet>
  );
}

function MeetingPlace() {
  return (
    <Sheet title="Coloring sheet: a family meeting place by a tree">
      {/* house at left */}
      <path d="M66 224 L220 126 L374 224 L374 500 L66 500 Z" fill="#FFFFFF" />
      <path d="M44 228 L220 100 L396 228" />
      <rect x="184" y="344" width="76" height="156" fill="#FFFFFF" />
      <rect x="104" y="258" width="62" height="58" fill="#FFFFFF" />
      <rect x="280" y="258" width="62" height="58" fill="#FFFFFF" />
      {/* winding path to the tree */}
      <path d="M286 500 Q420 428 520 452 Q620 474 642 414" />
      <path d="M286 530 Q430 470 548 486" strokeDasharray="16 16" />
      {/* big tree meeting place */}
      <path d="M650 500 L650 332" />
      <path d="M650 386 L584 330 M650 360 L716 306" />
      <circle cx="650" cy="238" r="104" fill="#FFFFFF" />
      <circle cx="574" cy="278" r="58" fill="#FFFFFF" />
      <circle cx="726" cy="278" r="58" fill="#FFFFFF" />
      <circle cx="650" cy="300" r="66" fill="#FFFFFF" />
      {/* family figures arriving at the tree */}
      <SmallFigure x={458} y={308} scale={0.72} />
      <SmallFigure x={526} y={338} scale={0.58} child />
      <SmallFigure x={704} y={352} scale={0.62} child />
      <path d="M56 530 L744 530" />
    </Sheet>
  );
}

function EscapePlan() {
  return (
    <Sheet title="Coloring sheet: a home fire escape plan">
      {/* floor plan */}
      <rect x="92" y="70" width="470" height="420" fill="#FFFFFF" />
      <path d="M92 280 L562 280 M326 70 L326 490 M326 280 L562 280" />
      <path d="M92 490 L562 490" />
      {/* doors shown as gaps and swing arcs */}
      <path d="M252 280 L326 206" />
      <path d="M252 280 A74 74 0 0 1 326 206" strokeDasharray="8 10" />
      <path d="M326 404 L400 330" />
      <path d="M326 404 A74 74 0 0 1 400 330" strokeDasharray="8 10" />
      {/* windows */}
      <path d="M150 70 L270 70 M150 86 L270 86 M420 490 L520 490 M420 474 L520 474" />
      {/* smoke alarms */}
      <circle cx="208" cy="174" r="28" fill="#FFFFFF" />
      <circle cx="444" cy="174" r="28" fill="#FFFFFF" />
      <circle cx="208" cy="386" r="28" fill="#FFFFFF" />
      <circle cx="444" cy="386" r="28" fill="#FFFFFF" />
      <g fill={INK} stroke="none"><circle cx="208" cy="174" r="5" /><circle cx="444" cy="174" r="5" /><circle cx="208" cy="386" r="5" /><circle cx="444" cy="386" r="5" /></g>
      {/* two exit arrows */}
      <path d="M208 280 L208 530 M184 498 L208 530 L232 498" />
      <path d="M444 280 L640 280 L640 420 M608 396 L640 420 L664 396" />
      {/* meeting tree */}
      <path d="M676 492 L676 408" />
      <circle cx="676" cy="348" r="66" fill="#FFFFFF" />
      <circle cx="630" cy="376" r="38" fill="#FFFFFF" />
      <circle cx="722" cy="376" r="38" fill="#FFFFFF" />
      <path d="M606 530 L748 530" />
    </Sheet>
  );
}

function FireInspector() {
  return (
    <Sheet title="Coloring sheet: Inspector Ember with a clipboard">
      <circle cx="400" cy="302" r="238" fill="#FFFFFF" />
      <PersonFigure x={356} y={92} scale={1.12} inspector />
      {/* magnifier in one hand */}
      <circle cx="520" cy="300" r="62" fill="#FFFFFF" />
      <path d="M564 346 L626 408" />
      <circle cx="520" cy="300" r="34" fill="none" />
      {/* clipboard in the other hand */}
      <g transform="rotate(-7 188 330)">
        <rect x="118" y="224" width="142" height="196" rx="12" fill="#FFFFFF" />
        <rect x="164" y="204" width="54" height="34" rx="8" fill="#FFFFFF" />
        <path d="M142 278 L232 278 M142 320 L232 320 M142 362 L202 362" />
        <path d="M146 386 l14 14 l24 -28" />
      </g>
      {/* home outline being inspected */}
      <path d="M584 178 L676 118 L768 178 L768 300 L584 300 Z" fill="#FFFFFF" />
      <path d="M646 300 L646 224 L706 224 L706 300" fill="#FFFFFF" />
      <circle cx="676" cy="164" r="16" fill="#FFFFFF" />
    </Sheet>
  );
}

function FirefighterEquipment() {
  return (
    <Sheet title="Coloring sheet: firefighter equipment in a neat grid">
      <rect x="64" y="54" width="672" height="492" fill="#FFFFFF" />
      <path d="M288 54 L288 546 M512 54 L512 546 M64 300 L736 300" />
      {/* helmet */}
      <path d="M104 204 Q116 104 176 100 Q236 104 248 204" fill="#FFFFFF" />
      <path d="M88 204 L264 204 L264 226 L88 226 Z" fill="#FFFFFF" />
      <path d="M150 126 L202 126 L208 184 L144 184 Z" fill="#FFFFFF" />
      {/* coat */}
      <path d="M338 108 L474 108 L492 258 L320 258 Z" fill="#FFFFFF" />
      <path d="M406 108 L406 258 M330 176 L482 176 M336 218 L476 218" />
      {/* SCBA */}
      <rect x="584" y="92" width="92" height="164" rx="24" fill="#FFFFFF" />
      <rect x="610" y="66" width="40" height="34" rx="8" fill="#FFFFFF" />
      <path d="M584 132 Q548 178 584 224 M676 132 Q712 178 676 224" />
      {/* gloves */}
      <path d="M126 376 Q104 330 142 316 L154 366 L168 322 Q184 306 196 330 L204 380 Q208 430 168 438 Q132 430 126 376 Z" fill="#FFFFFF" />
      <path d="M218 376 Q196 330 234 316 L246 366 L260 322 Q276 306 288 330 L296 380 Q300 430 260 438 Q224 430 218 376 Z" fill="#FFFFFF" />
      {/* hose coil */}
      <circle cx="406" cy="398" r="74" fill="#FFFFFF" />
      <circle cx="406" cy="398" r="46" fill="#FFFFFF" />
      <circle cx="406" cy="398" r="18" fill="#FFFFFF" />
      <path d="M466 452 L528 500" />
      {/* medical bag with heartbeat line */}
      <path d="M566 372 L714 372 L726 486 L554 486 Z" fill="#FFFFFF" />
      <path d="M596 372 Q604 326 640 326 Q676 326 684 372" />
      <path d="M584 430 L616 430 L630 404 L648 456 L662 430 L696 430" />
    </Sheet>
  );
}

function TruckAtStation() {
  return (
    <Sheet title="Coloring sheet: a fire truck at the station">
      {/* station */}
      <path d="M92 196 L708 196 L708 500 L92 500 Z" fill="#FFFFFF" />
      <path d="M66 202 L400 96 L734 202" />
      <rect x="282" y="142" width="236" height="38" rx="8" fill="#FFFFFF" />
      <text x="400" y="168" textAnchor="middle" fontSize="20" fontWeight="700" letterSpacing="1" fill={INK} stroke="none" fontFamily="inherit">FIRE STATION</text>
      <rect x="132" y="238" width="150" height="184" fill="#FFFFFF" />
      <rect x="518" y="238" width="150" height="184" fill="#FFFFFF" />
      <path d="M132 300 L282 300 M132 360 L282 360 M518 300 L668 300 M518 360 L668 360" />
      {/* engine in front */}
      <path d="M162 386 L492 386 L492 500 L162 500 Z" fill="#FFFFFF" />
      <path d="M492 500 L492 402 L560 402 L622 452 L676 452 Q704 452 704 478 L704 500" fill="#FFFFFF" />
      <path d="M512 420 L554 420 L596 452 L512 452 Z" fill="#FFFFFF" />
      <path d="M190 414 L464 414 M190 442 L464 442" />
      <rect x="510" y="376" width="78" height="22" rx="10" fill="#FFFFFF" />
      <path d="M84 500 L748 500" />
      <circle cx="252" cy="506" r="38" fill="#FFFFFF" /><circle cx="252" cy="506" r="16" />
      <circle cx="606" cy="506" r="38" fill="#FFFFFF" /><circle cx="606" cy="506" r="16" />
    </Sheet>
  );
}

function SafetySuperhero() {
  return (
    <Sheet title="Coloring sheet: a fire safety superhero">
      <circle cx="400" cy="300" r="238" fill="#FFFFFF" />
      <PersonFigure x={400} y={86} scale={1.16} cape />
      {/* academy shield on the chest */}
      <path d="M400 236 L446 252 L446 296 Q446 330 400 348 Q354 330 354 296 L354 252 Z" fill="#FFFFFF" />
      <path d="M400 266 Q416 286 416 302 Q416 320 400 324 Q384 320 384 302 Q384 284 400 266 Z" fill="#FFFFFF" />
      {/* stars */}
      <path d="M146 132 l9 20 22 3 -16 15 4 22 -20 -11 -20 11 4 -22 -16 -15 22 -3 Z" fill="#FFFFFF" />
      <path d="M654 132 l9 20 22 3 -16 15 4 22 -20 -11 -20 11 4 -22 -16 -15 22 -3 Z" fill="#FFFFFF" />
      <path d="M176 512 Q400 478 624 512" />
    </Sheet>
  );
}

function AcademyGraduation() {
  return (
    <Sheet title="Coloring sheet: Junior Fire Academy graduation">
      {/* banner */}
      <path d="M104 72 Q400 24 696 72 L696 142 Q400 94 104 142 Z" fill="#FFFFFF" />
      <text x="400" y="112" textAnchor="middle" fontSize="27" fontWeight="700" letterSpacing="2" fill={INK} stroke="none" fontFamily="inherit">JUNIOR FIRE ACADEMY</text>
      <path d="M104 72 L72 176 M696 72 L728 176" />
      <path d="M72 176 l12 28 12 -28 M704 176 l12 28 12 -28" fill="#FFFFFF" />
      {/* crew figures with blank certificates */}
      <PersonFigure x={176} y={190} scale={0.72} />
      <PersonFigure x={624} y={190} scale={0.72} inspector />
      <SmallFigure x={330} y={252} scale={0.78} child />
      <SmallFigure x={472} y={252} scale={0.78} child />
      <rect x="126" y="392" width="92" height="62" fill="#FFFFFF" transform="rotate(-5 172 423)" />
      <rect x="584" y="392" width="92" height="62" fill="#FFFFFF" transform="rotate(5 630 423)" />
      <rect x="282" y="408" width="82" height="56" fill="#FFFFFF" transform="rotate(-4 323 436)" />
      <rect x="438" y="408" width="82" height="56" fill="#FFFFFF" transform="rotate(4 479 436)" />
      {/* Rescue simplified at center front */}
      <circle cx="400" cy="492" r="34" fill="#FFFFFF" />
      <path d="M374 474 L362 438 L394 462 M426 474 L438 438 L406 462" fill="#FFFFFF" />
      <ellipse cx="400" cy="528" rx="58" ry="30" fill="#FFFFFF" />
      <circle cx="388" cy="488" r="3" fill={INK} stroke="none" /><circle cx="412" cy="488" r="3" fill={INK} stroke="none" />
      <ellipse cx="400" cy="500" rx="10" ry="7" fill="#FFFFFF" />
      <path d="M92 548 L708 548" />
    </Sheet>
  );
}

export function ColoringArt({ pageId }: { pageId: string }) {
  switch (pageId) {
    case "fire-engine":
      return <FireEngine />;
    case "ladder-truck":
      return <LadderTruck />;
    case "protective-gear":
      return <ProtectiveGear />;
    case "helping-a-family":
      return <HelpingFamily />;
    case "fire-station":
      return <FireStation />;
    case "firehouse-dog":
      return <FirehouseDog />;
    case "fire-hydrant":
      return <FireHydrant />;
    case "helmet-and-boots":
      return <HelmetAndBoots />;
    case "holding-a-hose":
      return <HoldingHose />;
    case "ambulance":
      return <Ambulance />;
    case "emt-helping":
      return <EmtHelping />;
    case "smoke-alarm":
      return <SmokeAlarm />;
    case "meeting-place":
      return <MeetingPlace />;
    case "escape-plan":
      return <EscapePlan />;
    case "fire-inspector":
      return <FireInspector />;
    case "firefighter-equipment":
      return <FirefighterEquipment />;
    case "truck-at-station":
      return <TruckAtStation />;
    case "safety-superhero":
      return <SafetySuperhero />;
    case "academy-graduation":
      return <AcademyGraduation />;
    case "academy-badge":
    default:
      return <AcademyBadge />;
  }
}
