// Hand-drawn, state-driven SVG scenes for the three glasshouse rooms.
// Every scene re-renders from game state: steam vents, gears turn, the
// sunbeam swings and the dome opens as puzzles are solved.

export function gearPath(cx, cy, r, teeth) {
  const inner = r * 0.78;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const pts = [
      [a, inner], [a + step * 0.28, inner], [a + step * 0.38, r],
      [a + step * 0.62, r], [a + step * 0.72, inner], [a + step, inner],
    ];
    for (const [ang, rad] of pts) {
      const x = (cx + Math.cos(ang) * rad).toFixed(1);
      const y = (cy + Math.sin(ang) * rad).toFixed(1);
      d += (d === '' ? `M${x} ${y}` : `L${x} ${y}`);
    }
  }
  return d + 'Z';
}

export function gearSVG(cx, cy, r, teeth, fill, cls = '') {
  return `<g class="${cls}">
    <path d="${gearPath(cx, cy, r, teeth)}" fill="${fill}" stroke="#6b4f1d" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.34}" fill="#f7e3ac" stroke="#6b4f1d" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.13}" fill="#6b4f1d"/>
    ${[0, 60, 120, 180, 240, 300].map((deg) => {
      const a = (deg * Math.PI) / 180;
      return `<circle cx="${(cx + Math.cos(a) * r * 0.56).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 0.56).toFixed(1)}" r="${r * 0.1}" fill="#8a6d2f"/>`;
    }).join('')}
  </g>`;
}

function defs() {
  return `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8fd0f2"/><stop offset=".55" stop-color="#cdeffd"/>
      <stop offset="1" stop-color="#fdf6d8"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d9c49a"/><stop offset="1" stop-color="#b09468"/>
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f2cd72"/><stop offset="1" stop-color="#c08a2d"/>
    </linearGradient>
    <linearGradient id="boiler" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7a8b99"/><stop offset=".5" stop-color="#c7d3dc"/><stop offset="1" stop-color="#66788a"/>
    </linearGradient>
    <radialGradient id="sun" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff7cc"/><stop offset=".6" stop-color="#ffd968"/><stop offset="1" stop-color="#ffd968" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
}

// Glass panes + arched ribs shared by every room; `domeOpen` lifts the hatch.
function glasshouse(domeOpen = false) {
  let panes = '';
  for (let x = 0; x <= 1200; x += 150) panes += `<line x1="${x}" y1="0" x2="${x}" y2="500" stroke="#5b7a5e" stroke-width="5" opacity=".55"/>`;
  for (let y = 90; y <= 500; y += 103) panes += `<line x1="0" y1="${y}" x2="1200" y2="${y}" stroke="#5b7a5e" stroke-width="5" opacity=".45"/>`;
  const hatch = domeOpen
    ? `<g transform="rotate(-38 600 60)"><path d="M470 120 Q600 10 730 120 L700 150 Q600 60 500 150 Z" fill="#bfe9f7" stroke="#14532d" stroke-width="7"/></g>
       <path d="M500 150 Q600 60 700 150" fill="none" stroke="#ffd968" stroke-width="10"/>`
    : `<path d="M470 120 Q600 10 730 120 L700 150 Q600 60 500 150 Z" fill="#a8dcf0" stroke="#14532d" stroke-width="7" opacity=".9"/>`;
  return `<rect width="1200" height="620" fill="url(#sky)"/>
    <circle cx="1050" cy="90" r="120" fill="url(#sun)"/>
    <circle cx="1050" cy="90" r="42" fill="#ffdf6b" stroke="#e8a81c" stroke-width="4"/>
    ${panes}
    <path d="M0 210 Q600 -90 1200 210" fill="none" stroke="#3c5a34" stroke-width="12"/>
    <path d="M0 300 Q600 20 1200 300" fill="none" stroke="#3c5a34" stroke-width="8" opacity=".7"/>
    ${hatch}
    <rect y="500" width="1200" height="120" fill="url(#floor)"/>
    ${[0, 200, 400, 600, 800, 1000].map((x) => `<line x1="${x}" y1="620" x2="${x + 90}" y2="500" stroke="#8a7350" stroke-width="4"/>`).join('')}
    <line x1="0" y1="500" x2="1200" y2="500" stroke="#6b4f1d" stroke-width="6"/>`;
}

function palm(x, y, s, hue = '#2e8b3a') {
  let fronds = '';
  for (let i = 0; i < 7; i++) {
    const a = -160 + i * 26;
    fronds += `<path d="M0 0 Q ${Math.cos(a * Math.PI / 180) * 90 * s} ${Math.sin(a * Math.PI / 180) * 70 * s - 30 * s} ${Math.cos(a * Math.PI / 180) * 165 * s} ${Math.sin(a * Math.PI / 180) * 95 * s + 42 * s}" fill="none" stroke="${hue}" stroke-width="${13 * s}" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${x} ${y})">
    <path d="M-8 0 Q 4 ${-120 * s} 0 ${-235 * s}" fill="none" stroke="#7a5a33" stroke-width="${17 * s}" stroke-linecap="round"/>
    <g transform="translate(0 ${-240 * s})"><g class="sway">${fronds}
      <circle cx="-14" cy="12" r="${13 * s}" fill="#8a6d2f"/><circle cx="16" cy="14" r="${12 * s}" fill="#a37c2c"/></g>
    </g>
    <path d="M-42 6 L42 6 L32 58 L-32 58 Z" fill="#b85c38" stroke="#7a3a20" stroke-width="4"/>
    <rect x="-46" y="-6" width="92" height="16" rx="5" fill="#d1704a" stroke="#7a3a20" stroke-width="3"/>
  </g>`;
}

function fern(x, y, s, color = '#3fa34d') {
  let leaves = '';
  for (let i = 0; i < 9; i++) {
    const a = (-170 + i * 20) * Math.PI / 180;
    leaves += `<path d="M0 0 Q ${Math.cos(a) * 55 * s} ${Math.sin(a) * 55 * s - 18 * s} ${Math.cos(a) * 95 * s} ${Math.sin(a) * 80 * s + 16 * s}" fill="none" stroke="${color}" stroke-width="${6 * s}" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${x} ${y})"><g class="sway">${leaves}</g></g>`;
}

function flowers(x, y, colors) {
  return colors.map((c, i) => {
    const fx = x + (i % 4) * 34 - 50;
    const fy = y - Math.floor(i / 4) * 30;
    return `<g transform="translate(${fx} ${fy})">
      <line x1="0" y1="0" x2="0" y2="34" stroke="#2e8b3a" stroke-width="5"/>
      ${[0, 72, 144, 216, 288].map((d) => `<circle cx="${(Math.cos(d * Math.PI / 180) * 11).toFixed(1)}" cy="${(Math.sin(d * Math.PI / 180) * 11).toFixed(1)}" r="9" fill="${c}"/>`).join('')}
      <circle r="6" fill="#ffd968"/></g>`;
  }).join('');
}

function label(x, y, text) {
  return `<g><rect x="${x - text.length * 6.4 - 12}" y="${y - 21}" width="${text.length * 12.8 + 24}" height="34" rx="9" fill="#14532d" stroke="#d9a441" stroke-width="3"/>
  <text x="${x}" y="${y + 3}" text-anchor="middle" font-size="21" font-weight="bold" fill="#fffbe8" font-family="Georgia,serif">${text}</text></g>`;
}

/* ---------------- Palm Court ---------------- */
export function palmCourt(s) {
  const shears = s.inv.includes('shears') || s.flags.vineCut ? '' : `
    <g transform="translate(215 452) rotate(-18)">
      <circle cx="-16" cy="16" r="11" fill="none" stroke="#c0392b" stroke-width="7"/>
      <circle cx="16" cy="16" r="11" fill="none" stroke="#c0392b" stroke-width="7"/>
      <path d="M-10 8 L26 -52 L12 -56 L-2 2 Z" fill="#cfd8dc" stroke="#607d8b" stroke-width="3"/>
      <path d="M10 8 L-26 -52 L-12 -56 L2 2 Z" fill="#eceff1" stroke="#607d8b" stroke-width="3"/>
      <circle r="6" fill="#d9a441" stroke="#6b4f1d" stroke-width="3"/>
    </g>`;
  const safeDoor = s.flags.safeOpen
    ? `<g transform="rotate(-24 905 400)"><rect x="905" y="330" width="130" height="140" rx="12" fill="#37503c" stroke="#d9a441" stroke-width="6"/></g>
       <rect x="918" y="352" width="92" height="96" fill="#10281a"/>
       ${s.inv.includes('prism') || s.inv.includes('splitter') || s.flags.beamPlaced ? '' : '<path d="M964 378 L990 428 L938 428 Z" fill="#b3e5fc" stroke="#0288d1" stroke-width="4"/><path d="M964 378 L964 428" stroke="#0288d1" stroke-width="3"/>'}
       <text x="964" y="322" text-anchor="middle" font-size="24" fill="#14532d" font-weight="bold">OPEN</text>`
    : `<rect x="905" y="330" width="130" height="140" rx="12" fill="#2e4a34" stroke="#d9a441" stroke-width="6"/>
       <rect x="932" y="352" width="76" height="34" rx="6" fill="#10281a"/>
       <text x="970" y="379" text-anchor="middle" font-size="24" fill="#7dff9a" font-family="monospace">• • • •</text>
       ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${934 + (i % 3) * 26}" y="${396 + Math.floor(i / 3) * 22}" width="20" height="16" rx="4" fill="url(#brass)" stroke="#6b4f1d" stroke-width="2"/>`).join('')}
       <circle cx="1018" cy="400" r="11" fill="url(#brass)" stroke="#6b4f1d" stroke-width="3"/>`;
  return `<svg viewBox="0 0 1200 620" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Palm Court">
  ${defs()}${glasshouse(s.flags.domeOpen)}
  ${palm(120, 500, 1.05)}${palm(1085, 505, 0.92, '#35a04a')}${palm(620, 512, 0.62, '#43b04f')}
  ${fern(430, 540, 1)}${fern(760, 548, 0.9)}${fern(300, 560, 0.8, '#57b95e')}
  ${flowers(520, 520, ['#ef6aa5', '#ff8a5c', '#c77dff', '#ff5d8f', '#ffb703', '#ef6aa5', '#ff8a5c', '#c77dff'])}
  ${flowers(150, 575, ['#ff5d8f', '#ffb703', '#ef6aa5', '#ff8a5c'])}
  <!-- potting bench with shears -->
  <g>
    <rect x="120" y="462" width="240" height="20" rx="5" fill="#8a5a33" stroke="#5d3d20" stroke-width="4"/>
    <rect x="140" y="482" width="18" height="66" fill="#6e4726"/><rect x="322" y="482" width="18" height="66" fill="#6e4726"/>
    <path d="M150 462 L168 420 L196 420 L212 462 Z" fill="#b85c38" stroke="#7a3a20" stroke-width="3"/>
    ${fern(181, 424, 0.45)}
    <rect x="282" y="432" width="52" height="30" rx="6" fill="#4a90a4" stroke="#2c5a68" stroke-width="3"/>
    <path d="M334 438 Q362 424 366 406" fill="none" stroke="#2c5a68" stroke-width="7" stroke-linecap="round"/>
    ${shears}
  </g>
  ${label(240, 396, 'Potting bench')}
  <!-- almanac lectern -->
  <g>
    <path d="M470 548 L492 452 L514 548 Z" fill="#6e4726"/>
    <g transform="translate(492 430) rotate(-7)">
      <path d="M-62 -34 Q-30 -48 0 -34 L0 38 Q-30 24 -62 38 Z" fill="#fff8dc" stroke="#8a6d2f" stroke-width="4"/>
      <path d="M62 -34 Q30 -48 0 -34 L0 38 Q30 24 62 38 Z" fill="#fffdf2" stroke="#8a6d2f" stroke-width="4"/>
      <text x="0" y="-8" text-anchor="middle" font-size="19" font-weight="bold" fill="#14532d">ALMANAC</text>
      <text x="-31" y="16" text-anchor="middle" font-size="17" fill="#8a5a00">3 · 7</text>
      <text x="31" y="16" text-anchor="middle" font-size="17" fill="#8a5a00">1 · 9</text>
    </g>
  </g>
  ${label(492, 366, 'Gardener’s almanac')}
  <!-- keypad safe on a stone plinth -->
  <rect x="888" y="470" width="164" height="78" fill="#9aa5a1" stroke="#5f6d68" stroke-width="4"/>
  ${safeDoor}
  ${label(970, 292, 'Keypad safe 🔒')}
  <!-- orchids: three, in plain sight -->
  ${flowers(830, 545, ['#e040fb', '#ba68c8', '#e040fb'])}
  <text x="830" y="600" text-anchor="middle" font-size="18" font-style="italic" fill="#5a3d6e">three orchids</text>
  </svg>`;
}

/* ---------------- Boiler & Gears ---------------- */
export function boilerRoom(s) {
  const steam = s.flags.steamVented ? '' : `
    ${[0, 1, 2, 3].map((i) => `<circle class="steam-puff" style="animation-delay:${i * 0.65}s" cx="${352 + i * 14}" cy="205" r="${26 + i * 7}" fill="#ffffff" opacity=".8"/>`).join('')}
    <path d="M330 250 Q300 180 350 130" fill="none" stroke="#ffffff" stroke-width="16" stroke-linecap="round" opacity=".65"/>`;
  const vine = s.flags.vineCut ? `
    <path d="M470 470 Q520 520 590 505" fill="none" stroke="#2e8b3a" stroke-width="9" stroke-linecap="round"/>
    ${fern(545, 522, 0.55)}` : `
    <path d="M455 300 Q560 250 545 360 Q535 445 460 430 Q400 418 430 350 Q455 295 520 320" fill="none" stroke="#1e7a3c" stroke-width="15" stroke-linecap="round"/>
    <path d="M470 470 Q430 380 500 330" fill="none" stroke="#2e8b3a" stroke-width="11" stroke-linecap="round"/>
    ${fern(520, 330, 0.7)}${fern(440, 420, 0.6, '#43b04f')}
    <circle cx="512" cy="300" r="13" fill="#ef6aa5"/><circle cx="448" cy="392" r="11" fill="#ff8a5c"/>`;
  const gaugeAngle = s.flags.steamVented ? -55 : 58;
  const hatch = s.flags.steamVented
    ? `<rect x="195" y="392" width="112" height="82" rx="10" fill="#263238" stroke="#37474f" stroke-width="4"/>
       <g transform="rotate(-58 195 474)"><rect x="185" y="385" width="130" height="95" rx="14" fill="#78909c" stroke="#37474f" stroke-width="5"/><circle cx="300" cy="432" r="10" fill="url(#brass)"/></g>
       ${s.inv.includes('oil') || s.flags.crankOiled ? '' : `<g transform="translate(250 442)"><path d="M-20 26 L-14 -8 L14 -8 L20 26 Z" fill="#c0392b" stroke="#7b241c" stroke-width="3"/><path d="M8 -8 L30 -34" stroke="#7b241c" stroke-width="7" stroke-linecap="round"/><rect x="-14" y="-20" width="28" height="13" rx="4" fill="url(#brass)"/></g>`}`
    : `<rect x="185" y="385" width="130" height="95" rx="14" fill="#546e7a" stroke="#37474f" stroke-width="5"/>
       <circle cx="250" cy="432" r="17" fill="none" stroke="url(#brass)" stroke-width="8"/>
       <text x="250" y="372" text-anchor="middle" font-size="20" font-weight="bold" fill="#8a2b1d">SEALED BY STEAM</text>`;
  const fitted = s.flags.gearFitted
    ? gearSVG(880, 330, 74, 12, 'url(#brass)', s.flags.machineOn ? 'gear-spin' : '')
    : `<circle cx="880" cy="330" r="66" fill="none" stroke="#e07b2a" stroke-width="6" stroke-dasharray="12 10"/>
       <circle cx="880" cy="330" r="17" fill="#90a4ae" stroke="#455a64" stroke-width="5"/>
       <text x="880" y="252" text-anchor="middle" font-size="34" font-weight="bold" fill="#c25e10">12 ?</text>`;
  const crankOil = s.flags.crankOiled
    ? '<circle cx="1052" cy="470" r="9" fill="#ffd968"/><circle cx="1078" cy="492" r="7" fill="#ffd968"/>'
    : '<text x="1062" y="428" text-anchor="middle" font-size="19" font-weight="bold" fill="#8a2b1d">RUSTED!</text>';
  return `<svg viewBox="0 0 1200 620" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Boiler and Gears">
  ${defs()}${glasshouse(s.flags.domeOpen)}
  ${fern(80, 560, 0.9)}${fern(1140, 565, 0.85)}
  <!-- boiler -->
  <g>
    <rect x="120" y="215" width="300" height="285" rx="46" fill="url(#boiler)" stroke="#455a64" stroke-width="6"/>
    <rect x="205" y="120" width="64" height="110" fill="#78909c" stroke="#455a64" stroke-width="5"/>
    <rect x="192" y="104" width="90" height="24" rx="8" fill="#546e7a" stroke="#37474f" stroke-width="4"/>
    ${[255, 320, 500 - 15].map((y) => `<line x1="126" y1="${y}" x2="414" y2="${y}" stroke="#546e7a" stroke-width="7"/>`).join('')}
    ${[160, 220, 280, 340, 390].map((x) => `<circle cx="${x}" cy="242" r="7" fill="#37474f"/>`).join('')}
    <circle cx="270" cy="320" r="42" fill="#ff7043" stroke="#bf360c" stroke-width="6"/>
    <circle cx="270" cy="320" r="26" fill="#ffb74d"/>
    <text x="270" y="330" text-anchor="middle" font-size="26">🔥</text>
    ${hatch}
  </g>
  ${steam}
  ${label(270, 84, 'Clockwork boiler')}
  <!-- pressure gauge -->
  <g transform="translate(520 168)">
    <circle r="62" fill="#fffdf2" stroke="#6b4f1d" stroke-width="8"/>
    <path d="M-44 30 A54 54 0 0 1 -8 -53" fill="none" stroke="#43a047" stroke-width="13"/>
    <path d="M14 -52 A54 54 0 0 1 46 26" fill="none" stroke="#e53935" stroke-width="13"/>
    <line x1="0" y1="0" x2="0" y2="-44" stroke="#c62828" stroke-width="7" stroke-linecap="round" transform="rotate(${gaugeAngle})"/>
    <circle r="9" fill="#6b4f1d"/>
    <text y="42" text-anchor="middle" font-size="17" font-weight="bold" fill="#4a3a12">${s.flags.steamVented ? 'SAFE' : 'DANGER'}</text>
  </g>
  <!-- red valve wheel + vine -->
  <g>
    <rect x="462" y="352" width="34" height="130" fill="#78909c" stroke="#455a64" stroke-width="4"/>
    <g transform="translate(479 330)">
      <circle r="72" fill="none" stroke="#c62828" stroke-width="17"/>
      ${[0, 60, 120].map((d) => `<line x1="${-66 * Math.cos(d * Math.PI / 180)}" y1="${-66 * Math.sin(d * Math.PI / 180)}" x2="${66 * Math.cos(d * Math.PI / 180)}" y2="${66 * Math.sin(d * Math.PI / 180)}" stroke="#c62828" stroke-width="13"/>`).join('')}
      <circle r="19" fill="url(#brass)" stroke="#6b4f1d" stroke-width="4"/>
    </g>
    ${vine}
  </g>
  ${label(479, 222, s.flags.vineCut ? 'Steam valve' : 'Vine-strangled valve')}
  <!-- gear train -->
  <rect x="640" y="180" width="420" height="330" rx="20" fill="rgba(255,253,242,.72)" stroke="#8a6d2f" stroke-width="5"/>
  ${gearSVG(745, 300, 88, 16, '#c98f3d', s.flags.machineOn ? 'gear-spin-rev' : '')}
  ${fitted}
  ${gearSVG(985, 430, 62, 10, '#a87b34', s.flags.machineOn ? 'gear-spin' : '')}
  ${gearSVG(700, 452, 48, 9, '#d9a441', s.flags.machineOn ? 'gear-spin' : '')}
  ${label(850, 150, s.flags.machineOn ? 'Gear train — turning!' : 'Gear train — one missing')}
  <!-- crank -->
  <g>
    <rect x="1018" y="478" width="88" height="52" rx="10" fill="#546e7a" stroke="#37474f" stroke-width="4"/>
    <path d="M1062 478 L1062 440 L1112 440" fill="none" stroke="#8a5a33" stroke-width="15" stroke-linecap="round"/>
    <rect x="1096" y="420" width="34" height="42" rx="9" fill="#b85c38" stroke="#7a3a20" stroke-width="3"/>
    ${crankOil}
  </g>
  ${label(1062, 540, 'Hand crank')}
  ${flowers(600, 560, ['#ffb703', '#ef6aa5', '#ff8a5c', '#c77dff'])}
  </svg>`;
}

/* ---------------- Dome Gallery ---------------- */
export function domeGallery(s) {
  const beam = s.flags.machineOn ? `
    <polygon class="sunbeam" points="1018,96 1052,120 700,470 640,430" fill="#ffe082" opacity=".75"/>
    ${s.flags.beamPlaced ? `<polygon class="sunbeam" points="668,448 700,472 520,540 492,512" fill="#ffd54f" opacity=".9"/>
      <circle cx="505" cy="525" r="30" fill="url(#sun)"/>` : ''}` : `
    <polygon points="1018,96 1044,116 900,300 868,278" fill="#ffe082" opacity=".35"/>
    <text x="930" y="330" text-anchor="middle" font-size="19" font-style="italic" fill="#8a5a00">the beam misses…</text>`;
  const wax = s.flags.waxMelted
    ? `<rect x="428" y="492" width="150" height="66" rx="10" fill="#6e4726" stroke="#4a2f16" stroke-width="4"/>
       <path d="M428 492 L503 448 L578 492" fill="#8a5a33" stroke="#4a2f16" stroke-width="4"/>
       ${s.inv.includes('greatkey') ? '' : `<g transform="translate(503 500) rotate(24)"><circle cx="-34" cy="0" r="17" fill="none" stroke="#d9a441" stroke-width="9"/><rect x="-18" y="-6" width="72" height="12" fill="#d9a441"/><rect x="38" y="4" width="12" height="22" fill="#d9a441"/><rect x="18" y="4" width="12" height="16" fill="#d9a441"/></g>`}
       <text x="503" y="588" text-anchor="middle" font-size="19" font-weight="bold" fill="#14532d">WAX MELTED!</text>`
    : `<rect x="428" y="492" width="150" height="66" rx="10" fill="#6e4726" stroke="#4a2f16" stroke-width="4"/>
       <path d="M428 492 L503 452 L578 492" fill="#8a5a33" stroke="#4a2f16" stroke-width="4"/>
       <circle cx="503" cy="505" r="27" fill="#c62828" stroke="#7f1414" stroke-width="4"/>
       <text x="503" y="514" text-anchor="middle" font-size="24">🗝</text>
       <path d="M478 492 q6 26 -2 40 M528 492 q-6 26 2 40" stroke="#e57373" stroke-width="8" fill="none" stroke-linecap="round"/>
       <text x="503" y="588" text-anchor="middle" font-size="18" font-style="italic" fill="#7f1414">wax-sealed key box</text>`;
  const splitter = s.flags.beamPlaced ? `
    <g transform="translate(668 448)">
      <circle r="34" fill="#b3e5fc" stroke="#8a6d2f" stroke-width="7" opacity=".92"/>
      <path d="M0 -30 L26 20 L-26 20 Z" fill="#e1f5fe" stroke="#0288d1" stroke-width="4"/>
    </g>` : `
    <rect x="636" y="452" width="64" height="96" fill="#9aa5a1" stroke="#5f6d68" stroke-width="4"/>
    <path d="M626 452 L668 420 L710 452 Z" fill="#b0beb8" stroke="#5f6d68" stroke-width="4"/>`;
  const clockHands = s.flags.domeOpen ? 'rotate(0 250 300)' : `rotate(${-40 + s.flags.windTurns * 45} 250 300)`;
  const chimeDrawer = (s.inv.includes('mirror') || s.inv.includes('splitter') || s.flags.beamPlaced)
    ? '<rect x="846" y="470" width="150" height="52" rx="8" fill="#8a5a33" stroke="#4a2f16" stroke-width="4"/><text x="921" y="503" text-anchor="middle" font-size="18" fill="#fffbe8">drawer open</text>'
    : '<rect x="846" y="470" width="150" height="52" rx="8" fill="#6e4726" stroke="#4a2f16" stroke-width="4"/><circle cx="921" cy="496" r="9" fill="url(#brass)"/>';
  return `<svg viewBox="0 0 1200 620" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Dome Gallery">
  ${defs()}${glasshouse(s.flags.domeOpen)}
  ${beam}
  ${palm(90, 512, 0.8)}${fern(1130, 560, 0.9)}${fern(360, 562, 0.75)}
  ${flowers(1120, 520, ['#c77dff', '#ef6aa5', '#ffb703', '#ff8a5c'])}
  <!-- dome clock with winding socket -->
  <g>
    <rect x="160" y="430" width="180" height="118" rx="12" fill="#6e4726" stroke="#4a2f16" stroke-width="5"/>
    <circle cx="250" cy="300" r="118" fill="#fffdf2" stroke="#8a6d2f" stroke-width="12"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return `<line x1="${250 + Math.cos(a) * 92}" y1="${300 + Math.sin(a) * 92}" x2="${250 + Math.cos(a) * 106}" y2="${300 + Math.sin(a) * 106}" stroke="#14532d" stroke-width="6"/>`;
    }).join('')}
    <g transform="${clockHands}"><line x1="250" y1="300" x2="250" y2="222" stroke="#14532d" stroke-width="10" stroke-linecap="round"/></g>
    <line x1="250" y1="300" x2="312" y2="332" stroke="#8a5a00" stroke-width="8" stroke-linecap="round"/>
    <circle cx="250" cy="300" r="14" fill="url(#brass)" stroke="#6b4f1d" stroke-width="4"/>
    <rect x="232" y="384" width="36" height="36" rx="7" fill="#10281a" stroke="#d9a441" stroke-width="4"/>
    <text x="250" y="410" text-anchor="middle" font-size="24" fill="#ffd968">🗝</text>
    <text x="250" y="486" text-anchor="middle" font-size="20" font-weight="bold" fill="#fffbe8">${s.flags.domeOpen ? 'DOME OPEN!' : `winds: ${s.flags.windTurns} / 3`}</text>
    ${gearSVG(150, 470, 40, 10, '#c98f3d', s.flags.machineOn ? 'gear-spin' : '')}
    ${gearSVG(352, 470, 40, 10, '#c98f3d', s.flags.machineOn ? 'gear-spin-rev' : '')}
  </g>
  ${label(250, 150, 'Dome clock 🔔')}
  <!-- pedestal + wax box -->
  ${splitter}
  ${label(668, 392, s.flags.beamPlaced ? 'Sunbeam splitter' : 'Empty pedestal')}
  ${wax}
  <!-- wind chimes -->
  <g>
    <line x1="800" y1="120" x2="1040" y2="120" stroke="#6e4726" stroke-width="10" stroke-linecap="round"/>
    ${[['☀️', '#ffd968', 838], ['🍃', '#a8e063', 902], ['💧', '#8fd0f2', 966], ['🔔', '#f2c48d', 1030]].map(([icon, color, x]) => `
      <g class="sway"><line x1="${x}" y1="120" x2="${x}" y2="196" stroke="#8a6d2f" stroke-width="4"/>
      <rect x="${x - 27}" y="196" width="54" height="118" rx="16" fill="${color}" stroke="#6b4f1d" stroke-width="4" opacity=".92"/>
      <text x="${x}" y="268" text-anchor="middle" font-size="38">${icon}</text></g>`).join('')}
    ${chimeDrawer}
  </g>
  ${label(921, 84, 'Wind chimes 🎐')}
  <!-- hatch ladder -->
  <g opacity="${s.flags.domeOpen ? 1 : 0.45}">
    ${[0, 1, 2, 3, 4].map((i) => `<line x1="566" y1="${170 + i * 44}" x2="634" y2="${170 + i * 44}" stroke="#8a5a33" stroke-width="11" stroke-linecap="round"/>`).join('')}
    <line x1="566" y1="150" x2="566" y2="380" stroke="#6e4726" stroke-width="12" stroke-linecap="round"/>
    <line x1="634" y1="150" x2="634" y2="380" stroke="#6e4726" stroke-width="12" stroke-linecap="round"/>
  </g>
  ${label(600, 412, s.flags.domeOpen ? '⬆ ESCAPE HATCH ⬆' : 'Dome hatch (sealed)')}
  </svg>`;
}

export const SCENES = { palm: palmCourt, boiler: boilerRoom, dome: domeGallery };
export const ROOM_NAMES = {
  palm: '🌴 Palm Court — orchids, ferns and one great palm',
  boiler: '⚙️ Boiler & Gears — the haywire irrigation machine',
  dome: '🔔 Dome Gallery — chimes, clock and the way out',
};

// Small banner art for intro / win cards (reuses the palm court at dawn).
export function bannerArt(escaped) {
  const s = {
    inv: [], flags: {
      vineCut: escaped, steamVented: escaped, safeOpen: escaped, gearFitted: escaped,
      crankOiled: escaped, machineOn: escaped, beamPlaced: escaped, waxMelted: escaped,
      domeOpen: escaped, windTurns: escaped ? 3 : 0,
    },
  };
  return `<svg viewBox="0 80 1200 340" preserveAspectRatio="xMidYMid slice">${defs()}${glasshouse(escaped)}
    ${palm(180, 520, 1.1)}${palm(1010, 525, 1, '#35a04a')}${palm(600, 540, 0.7, '#43b04f')}
    ${gearSVG(600, 255, 80, 12, 'url(#brass)', 'gear-spin')}
    ${flowers(400, 545, ['#ef6aa5', '#ffb703', '#c77dff', '#ff8a5c', '#ff5d8f', '#ffb703', '#ef6aa5', '#c77dff'])}
    ${flowers(820, 545, ['#ff8a5c', '#c77dff', '#ef6aa5', '#ffb703'])}
    ${fern(300, 575, 1)}${fern(900, 575, 1)}
  </svg>`;
}
